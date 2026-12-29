import fs from 'node:fs';
import path from 'node:path';
import type { Express, Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const MODEL_NAME = 'gemini-helium';
const MAX_TEXT_CHARS = 90000;
const MAX_PDF_BYTES = 8 * 1024 * 1024; // 8 MB

let cachedAiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error('El servicio de análisis automático no está configurado en el servidor.');
  }
  if (!cachedAiClient) {
    cachedAiClient = new GoogleGenAI({
      apiKey: apiKey.trim(),
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAiClient;
}

let cachedFirebaseApiKey: string | null = null;
function getFirebaseWebApiKey(): string {
  if (cachedFirebaseApiKey !== null) return cachedFirebaseApiKey;
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { apiKey?: string };
    cachedFirebaseApiKey = String(cfg.apiKey || '').trim();
  } catch {
    cachedFirebaseApiKey = '';
  }
  return cachedFirebaseApiKey;
}

async function verifyFirebaseUser(req: Request): Promise<{ uid: string; email: string } | null> {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const idToken = header.slice(7).trim();
  if (!idToken || idToken.length < 20) return null;

  const apiKey = getFirebaseWebApiKey();
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.localId || !user.emailVerified) return null;
    return { uid: user.localId, email: String(user.email || '') };
  } catch {
    return null;
  }
}

function clampText(val: unknown, max = MAX_TEXT_CHARS): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, max);
}

function computeVerdict(score: number): 'cumple' | 'parcial' | 'no_cumple' {
  if (score >= 85) return 'cumple';
  if (score >= 65) return 'parcial';
  return 'no_cumple';
}

function safeJsonParse<T>(raw: string | undefined): T {
  if (!raw) throw new Error('La respuesta de análisis llegó vacía.');
  const trimmed = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(trimmed) as T;
}

function normalizeStrList(val: unknown, maxItems = 40, maxLen = 220): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim().slice(0, maxLen))
    .slice(0, maxItems);
}

export function registerAcademicAiRoutes(app: Express): void {
  // 1) Extract readable text from an uploaded PDF using multimodal document reading
  app.post('/api/academic/extract-pdf', async (req: Request, res: Response) => {
    const user = await verifyFirebaseUser(req);
    if (!user) {
      res.status(401).json({ error: 'Inicia sesión con tu cuenta verificada para procesar archivos PDF.' });
      return;
    }

    const base64Input = typeof req.body?.base64Data === 'string' ? req.body.base64Data : '';
    const rawBase64 = base64Input.includes(',') ? base64Input.split(',')[1] : base64Input;
    if (!rawBase64) {
      res.status(400).json({ error: 'No se recibió contenido PDF.' });
      return;
    }

    const pdfBuf = Buffer.from(rawBase64, 'base64');
    if (pdfBuf.length === 0 || pdfBuf.length > MAX_PDF_BYTES) {
      res.status(400).json({ error: 'El PDF excede el límite máximo de 8 MB.' });
      return;
    }
    if (pdfBuf.length < 4 || pdfBuf.subarray(0, 4).toString('ascii') !== '%PDF') {
      res.status(400).json({ error: 'El archivo no parece ser un PDF válido.' });
      return;
    }

    try {
      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction:
          'Extrae TODO el texto útil de este documento académico en español respetando títulos, unidades, progresiones, temas, subtemas, fechas, ejercicios y actividades. No inventes contenido ni agregues comentarios introductorios; devuelve únicamente el texto extraído ordenado y legible.',
        input: [
          {
            type: 'document',
            mime_type: 'application/pdf',
            data: rawBase64,
          },
          {
            type: 'text',
            text: 'Extrae el contenido completo de este documento académico.',
          },
        ],
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const text = clampText(interaction.output_text, 400000);
      if (!text || text.length < 10) {
        res.status(422).json({ error: 'No se encontró texto legible dentro del PDF.' });
        return;
      }

      res.json({ text });
    } catch (err) {
      console.error('extract-pdf error:', err);
      res.status(502).json({
        error:
          err instanceof Error
            ? `No se pudo leer el PDF: ${err.message}`
            : 'No se pudo procesar el archivo PDF.',
      });
    }
  });

  // 1b) Extract readable text from a photographed planning or daily class (camera upload)
  app.post('/api/academic/extract-image', async (req: Request, res: Response) => {
    const user = await verifyFirebaseUser(req);
    if (!user) {
      res.status(401).json({ error: 'Inicia sesión con tu cuenta verificada para leer fotografías.' });
      return;
    }

    const base64Input = typeof req.body?.base64Data === 'string' ? req.body.base64Data : '';
    const mimeMatch = base64Input.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,/i);
    const mimeType = mimeMatch ? mimeMatch[1].toLowerCase().replace('image/jpg', 'image/jpeg') : 'image/jpeg';
    const rawBase64 = base64Input.includes(',') ? base64Input.split(',')[1] : base64Input;
    if (!rawBase64) {
      res.status(400).json({ error: 'No se recibió contenido de imagen.' });
      return;
    }
    const imgBuf = Buffer.from(rawBase64, 'base64');
    if (imgBuf.length === 0 || imgBuf.length > MAX_PDF_BYTES) {
      res.status(400).json({ error: 'La fotografía excede el límite máximo de 8 MB.' });
      return;
    }

    try {
      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction:
          'Transcribe TODO el texto legible de esta fotografía de una planeación didáctica o clase diaria en español (impresa o escrita a mano), respetando títulos, fechas, temas, ejercicios y actividades. No inventes contenido ni agregues comentarios; devuelve únicamente el texto transcrito.',
        input: [
          {
            type: 'image',
            mime_type: mimeType as 'image/jpeg' | 'image/png' | 'image/webp',
            data: rawBase64,
          },
          {
            type: 'text',
            text: 'Transcribe el contenido completo visible en esta imagen.',
          },
        ],
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const text = clampText(interaction.output_text, 200000);
      if (!text || text.length < 5) {
        res.status(422).json({ error: 'No se encontró texto legible en la fotografía.' });
        return;
      }

      res.json({ text });
    } catch (err) {
      console.error('extract-image error:', err);
      res.status(502).json({
        error:
          err instanceof Error
            ? `No se pudo leer la fotografía: ${err.message}`
            : 'No se pudo procesar la fotografía.',
      });
    }
  });

  // 2) Extract key topics / progressions from an official Study Program
  app.post('/api/academic/extract-topics', async (req: Request, res: Response) => {
    const user = await verifyFirebaseUser(req);
    if (!user) {
      res.status(401).json({ error: 'Sesión verificada requerida.' });
      return;
    }

    const programText = clampText(req.body?.programText);
    const subject = clampText(req.body?.subject, 120);
    if (programText.length < 20) {
      res.status(400).json({ error: 'El texto del programa de estudios es demasiado corto.' });
      return;
    }

    try {
      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction:
          'Eres un coordinador académico experto en la Nueva Escuela Mexicana (MCCEMS) y planes de bachillerato en México. Extrae una lista concisa y ordenada de los temas, subtemas o progresiones de aprendizaje principales del programa proporcionado (máximo 40 elementos).',
        input: `Materia: ${subject || 'Sin especificar'}\n\nPROGRAMA DE ESTUDIOS:\n${programText}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              topics: {
                type: 'array',
                items: { type: 'string' },
                description: 'Lista ordenada de temas, unidades o progresiones principales.',
              },
            },
            required: ['topics'],
          },
        },
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const parsed = safeJsonParse<{ topics?: string[] }>(interaction.output_text);
      res.json({ topics: normalizeStrList(parsed.topics, 60, 180) });
    } catch (err) {
      console.error('extract-topics error:', err);
      res.status(502).json({
        error:
          err instanceof Error
            ? `No se pudieron extraer los temas: ${err.message}`
            : 'No se pudieron extraer los temas del programa.',
      });
    }
  });

  // 3) Compare PLANEACIÓN vs PROGRAMA DE ESTUDIOS
  app.post('/api/academic/analyze-planning', async (req: Request, res: Response) => {
    const user = await verifyFirebaseUser(req);
    if (!user) {
      res.status(401).json({ error: 'Sesión verificada requerida.' });
      return;
    }

    const programText = clampText(req.body?.programText);
    const planningText = clampText(req.body?.planningText);
    const subject = clampText(req.body?.subject, 120);
    const periodType = clampText(req.body?.periodType, 30) || 'semanal';
    const periodLabel = clampText(req.body?.periodLabel, 120);
    const dateFrom = clampText(req.body?.dateFrom, 20);
    const dateTo = clampText(req.body?.dateTo, 20);
    const expectedWeeklyClasses = Math.max(0, Math.min(30, Number(req.body?.expectedWeeklyClasses) || 0));
    const scheduleDays = normalizeStrList(req.body?.scheduleDays, 7, 16);
    const topicsHint = normalizeStrList(req.body?.topicsSummary, 60, 180);

    if (programText.length < 20) {
      res.status(400).json({ error: 'El programa oficial asignado no contiene suficiente texto.' });
      return;
    }
    if (planningText.length < 20) {
      res.status(400).json({ error: 'La planeación subida es demasiado corta para evaluarse.' });
      return;
    }

    try {
      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction:
          'Eres un evaluador académico estricto pero justo de bachillerato (Nueva Escuela Mexicana / MCCEMS). Compara la PLANEACIÓN del docente contra: (1) el PROGRAMA DE ESTUDIOS oficial y (2) los TIEMPOS destinados para planear (fechas, días de clase y sesiones por semana). Evalúa de 0 a 100 la coincidencia temática y la congruencia de tiempos considerando que el docente puede usar sinónimos válidos o abarcar solo la parte correspondiente al periodo (si la planeación es diaria/semanal/mensual, evalúa que sus temas SÍ pertenezcan al programa, estén en secuencia lógica, los tiempos alcancen para cubrirlos y tengan ejercicios/actividades; no penalices por no incluir todo el semestre en una sola semana). Si es semestral, exige cobertura amplia y calendarización realista. En summary comienza siempre indicando "Cumple con el X%..." y especifica claramente en qué NO cumple (temas faltantes, errores de tiempos/fechas/secuencia, ausencia de ejercicios o actividades). En outOfOrderNotes detalla observaciones sobre tiempos, fechas o secuencia. Responde únicamente en español y con JSON válido según el esquema.',
        input: [
          `Materia: ${subject || 'No especificada'}`,
          `Tipo de planeación: ${periodType}`,
          `Periodo reportado: ${periodLabel || 'No especificado'}`,
          dateFrom && dateTo ? `Rango de fechas planeado: del ${dateFrom} al ${dateTo}` : '',
          expectedWeeklyClasses > 0
            ? `Sesiones semanales destinadas: ${expectedWeeklyClasses}${scheduleDays.length > 0 ? ` (${scheduleDays.join(', ')})` : ''}`
            : '',
          topicsHint.length > 0 ? `Temas/progresiones clave del programa:\n- ${topicsHint.join('\n- ')}` : '',
          `\n=== PROGRAMA DE ESTUDIOS OFICIAL ===\n${programText}`,
          `\n=== PLANEACIÓN DEL DOCENTE ===\n${planningText}`,
        ]
          .filter(Boolean)
          .join('\n'),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              score: {
                type: 'integer',
                description: 'Porcentaje entero de coincidencia y cumplimiento de 0 a 100.',
              },
              summary: {
                type: 'string',
                description: 'Dictamen ejecutivo claro de 2 a 4 oraciones que inicie con "Cumple con el X%" y detalle en qué NO cumple.',
              },
              coveredTopics: {
                type: 'array',
                items: { type: 'string' },
                description: 'Temas o progresiones del programa que SÍ coinciden en la planeación.',
              },
              missingTopics: {
                type: 'array',
                items: { type: 'string' },
                description: 'Temas relevantes faltantes o pendientes por cubrir.',
              },
              outOfOrderNotes: {
                type: 'string',
                description: 'Observaciones sobre secuencia lógica, fechas o temas ajenos al programa.',
              },
              hasExercises: {
                type: 'boolean',
                description: 'True si la planeación incluye ejercicios, problemas o cuestionarios.',
              },
              hasActivities: {
                type: 'boolean',
                description: 'True si la planeación incluye actividades didácticas, tareas o proyectos.',
              },
              recommendations: {
                type: 'array',
                items: { type: 'string' },
                description: 'Recomendaciones concretas para el docente (máximo 6).',
              },
            },
            required: [
              'score',
              'summary',
              'coveredTopics',
              'missingTopics',
              'outOfOrderNotes',
              'hasExercises',
              'hasActivities',
              'recommendations',
            ],
          },
        },
        generation_config: { thinking_level: 'medium' },
        store: false,
      });

      const parsed = safeJsonParse<{
        score?: number;
        summary?: string;
        coveredTopics?: string[];
        missingTopics?: string[];
        outOfOrderNotes?: string;
        hasExercises?: boolean;
        hasActivities?: boolean;
        recommendations?: string[];
      }>(interaction.output_text);

      const score = Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0)));
      res.json({
        score,
        verdict: computeVerdict(score),
        summary: clampText(parsed.summary, 1800) || 'Análisis completado.',
        coveredTopics: normalizeStrList(parsed.coveredTopics, 40, 200),
        missingTopics: normalizeStrList(parsed.missingTopics, 40, 200),
        outOfOrderNotes: clampText(parsed.outOfOrderNotes, 900),
        hasExercises: Boolean(parsed.hasExercises),
        hasActivities: Boolean(parsed.hasActivities),
        recommendations: normalizeStrList(parsed.recommendations, 12, 220),
        analyzedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error('analyze-planning error:', err);
      res.status(502).json({
        error:
          err instanceof Error
            ? `Error al analizar planeación: ${err.message}`
            : 'No se pudo completar el análisis automático de la planeación.',
      });
    }
  });

  // 4) Compare CLASE DIARIA vs PLANEACIÓN (and Programa context)
  app.post('/api/academic/analyze-class', async (req: Request, res: Response) => {
    const user = await verifyFirebaseUser(req);
    if (!user) {
      res.status(401).json({ error: 'Sesión verificada requerida.' });
      return;
    }

    const classText = clampText(req.body?.classText);
    const planningText = clampText(req.body?.planningText);
    const programText = clampText(req.body?.programText, 30000);
    const subject = clampText(req.body?.subject, 120);
    const classDate = clampText(req.body?.classDate, 20);
    const title = clampText(req.body?.title, 180);

    if (classText.length < 20) {
      res.status(400).json({ error: 'La clase diaria no tiene suficiente texto para evaluarse.' });
      return;
    }
    if (planningText.length < 20 && programText.length < 20) {
      res.status(400).json({
        error: 'Se requiere una planeación vinculada (o programa de estudios) para comparar la clase.',
      });
      return;
    }

    try {
      const ai = getAiClient();
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction:
          'Eres un supervisor académico de bachillerato. Evalúa la CLASE DIARIA desarrollada por el docente comparándola principalmente contra su PLANEACIÓN correspondiente para esa fecha o semana (y apóyate en el programa oficial si existe). Determina de 0 a 100 el porcentaje de coincidencia: ¿abordó el tema planeado?, ¿el nivel de explicación sirve para que un alumno repase solo?, ¿incluye ejercicios y actividades prácticas acordes a lo planeado? En summary comienza siempre indicando "Cumple con el X%..." y especifica claramente en qué NO cumple (puntos planeados omitidos, falta de explicación clara, ejercicios o actividades). Responde únicamente en español y en JSON válido.',
        input: [
          `Materia: ${subject || 'No especificada'}`,
          `Fecha de la clase: ${classDate || 'No especificada'}`,
          `Título reportado: ${title || 'Sin título'}`,
          planningText ? `\n=== PLANEACIÓN DE REFERENCIA ===\n${planningText}` : '',
          programText ? `\n=== CONTEXTO DEL PROGRAMA OFICIAL ===\n${programText}` : '',
          `\n=== CLASE DIARIA DESARROLLADA ===\n${classText}`,
        ]
          .filter(Boolean)
          .join('\n'),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              score: {
                type: 'integer',
                description: 'Porcentaje entero de coincidencia de 0 a 100.',
              },
              summary: {
                type: 'string',
                description: 'Dictamen claro de 2 a 4 oraciones que inicie con "Cumple con el X%", especifique en qué NO cumple y evalúe utilidad para repaso del alumno.',
              },
              matchedTopics: {
                type: 'array',
                items: { type: 'string' },
                description: 'Temas o subtemas planeados que SÍ se desarrollaron en la clase.',
              },
              missingTopics: {
                type: 'array',
                items: { type: 'string' },
                description: 'Puntos planeados que NO aparecieron o quedaron incompletos en la clase.',
              },
              hasExercises: {
                type: 'boolean',
                description: 'True si la clase incluye ejercicios o ejemplos resueltos.',
              },
              hasActivities: {
                type: 'boolean',
                description: 'True si la clase incluye actividades, preguntas o tarea de repaso.',
              },
              recommendations: {
                type: 'array',
                items: { type: 'string' },
                description: 'Sugerencias concretas para mejorar la clase (máximo 6).',
              },
            },
            required: [
              'score',
              'summary',
              'matchedTopics',
              'missingTopics',
              'hasExercises',
              'hasActivities',
              'recommendations',
            ],
          },
        },
        generation_config: { thinking_level: 'medium' },
        store: false,
      });

      const parsed = safeJsonParse<{
        score?: number;
        summary?: string;
        matchedTopics?: string[];
        missingTopics?: string[];
        hasExercises?: boolean;
        hasActivities?: boolean;
        recommendations?: string[];
      }>(interaction.output_text);

      const score = Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0)));
      res.json({
        score,
        verdict: computeVerdict(score),
        summary: clampText(parsed.summary, 1800) || 'Análisis completado.',
        matchedTopics: normalizeStrList(parsed.matchedTopics, 40, 200),
        missingTopics: normalizeStrList(parsed.missingTopics, 40, 200),
        hasExercises: Boolean(parsed.hasExercises),
        hasActivities: Boolean(parsed.hasActivities),
        recommendations: normalizeStrList(parsed.recommendations, 12, 220),
        analyzedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error('analyze-class error:', err);
      res.status(502).json({
        error:
          err instanceof Error
            ? `Error al analizar clase diaria: ${err.message}`
            : 'No se pudo completar el análisis automático de la clase diaria.',
      });
    }
  });
}
