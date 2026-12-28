import type {
  AcademicPeriodType,
  ClassAiResult,
  PlanningAiResult,
} from './academicService';

const STOPWORDS = new Set([
  'a', 'al', 'algo', 'algunas', 'algunos', 'ante', 'antes', 'aqui', 'asi', 'aun',
  'bajo', 'bien', 'cada', 'casi', 'como', 'con', 'contra', 'cual', 'cuando', 'de',
  'del', 'desde', 'donde', 'dos', 'durante', 'e', 'el', 'ella', 'ellas', 'ellos',
  'en', 'entre', 'era', 'es', 'esa', 'esas', 'ese', 'eso', 'esos', 'esta', 'estas',
  'este', 'esto', 'estos', 'fue', 'fueron', 'ha', 'han', 'hasta', 'hay', 'la', 'las',
  'le', 'les', 'lo', 'los', 'mas', 'me', 'mi', 'mismo', 'muy', 'ni', 'no', 'nos',
  'nuestro', 'o', 'otra', 'otras', 'otro', 'otros', 'para', 'pero', 'por', 'porque',
  'puede', 'pueden', 'que', 'quien', 'se', 'sea', 'segun', 'ser', 'si', 'sin',
  'sobre', 'solo', 'son', 'su', 'sus', 'tal', 'tambien', 'tan', 'tanto', 'te',
  'tema', 'temas', 'tener', 'tiene', 'tienen', 'todo', 'todos', 'tras', 'tu', 'tus',
  'un', 'una', 'unas', 'uno', 'unos', 'usted', 'ustedes', 'y', 'ya', 'pag', 'pagina',
  'sep', 'dgb', 'mccems', 'uac', 'semestre', 'ciclo', 'escolar', 'modulo', 'bloque',
]);

const EXERCISE_KEYWORDS = [
  'ejercicio', 'ejercicios', 'problema', 'problemas', 'ejemplo', 'ejemplos',
  'practica', 'practicas', 'cuestionario', 'reactivo', 'reactivos', 'resuelve',
  'resolver', 'resueltos', 'evaluacion', 'rubrica', 'lista de cotejo', 'examen',
  'prueba', 'taller', 'calcula', 'calculo', 'demostracion', 'caso practico',
  'guia de observacion', 'producto esperado', 'evidencia',
];

const ACTIVITY_KEYWORDS = [
  'actividad', 'actividades', 'tarea', 'tareas', 'proyecto', 'investigacion',
  'equipo', 'equipos', 'mapa conceptual', 'mapa mental', 'cuadro', 'resumen',
  'exposicion', 'debate', 'lectura', 'foro', 'infografia', 'ensayo', 'reporte',
  'inicio', 'desarrollo', 'cierre', 'apertura', 'secuencia didactica', 'dinamica',
  'participacion', 'sesion', 'plenaria', 'reflexion', 'retroalimentacion',
];

const TIME_KEYWORDS = [
  'min', 'minuto', 'minutos', 'hora', 'horas', 'sesion', 'sesiones', 'semana',
  'semanal', 'fecha', 'dia', 'dias', 'lunes', 'martes', 'miercoles', 'jueves',
  'viernes', 'sabado', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'parcial',
  'bloque', 'duracion', 'tiempo', 'horario', 'cronograma',
];

function stripAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function tokenize(text: string): string[] {
  return stripAccents(text)
    .replace(/[^a-z0-9\s]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w));
}

function containsAnyKeyword(normalizedText: string, keywords: string[]): boolean {
  return keywords.some((kw) => normalizedText.includes(kw));
}

function computeVerdict(score: number): 'cumple' | 'parcial' | 'no_cumple' {
  if (score >= 85) return 'cumple';
  if (score >= 65) return 'parcial';
  return 'no_cumple';
}

function cleanLine(line: string): string {
  return line
    .replace(/\s+/g, ' ')
    .replace(/^[\s•\-*·\d.)]+/, '')
    .trim();
}

/**
 * Extracts main topics / progresiones directly from program text (no backend required).
 */
export function extractProgramTopicsLocally(programText: string): string[] {
  const rawLines = programText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 12 && l.length <= 180);

  const prioritized: string[] = [];
  const secondary: string[] = [];
  const seen = new Set<string>();

  const pushUnique = (target: string[], raw: string) => {
    const cleaned = cleanLine(raw).slice(0, 175);
    if (cleaned.length < 10) return;
    const key = stripAccents(cleaned).slice(0, 60);
    if (seen.has(key)) return;
    seen.add(key);
    target.push(cleaned);
  };

  for (const line of rawLines) {
    const norm = stripAccents(line);
    if (
      /^(progresion|unidad|bloque|tema|subtema|aprendizaje|modulo|contenido|eje|categoria|meta)\b/.test(norm) ||
      /progresion\s+\d+/.test(norm) ||
      /unidad\s+\d+/.test(norm) ||
      /bloque\s+[ivx\d]+/.test(norm) ||
      /^\d+[.)]\s+[a-zA-ZÁÉÍÓÚÑáéíóúñ]/.test(line)
    ) {
      pushUnique(prioritized, line);
    } else if (/^[A-ZÁÉÍÓÚÑ][^a-z]{4,}$/.test(line) && line.length <= 90) {
      pushUnique(secondary, line);
    }
    if (prioritized.length >= 35) break;
  }

  const combined = [...prioritized, ...secondary].slice(0, 30);
  if (combined.length > 0) return combined;

  // Fallback: top distinctive multi-word lines or frequent keywords
  const freq = new Map<string, number>();
  for (const tok of tokenize(programText)) {
    freq.set(tok, (freq.get(tok) || 0) + 1);
  }
  return Array.from(freq.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 18)
    .map(([word]) => word.charAt(0).toUpperCase() + word.slice(1));
}

function matchTopics(
  candidateTopics: string[],
  targetTextNormalized: string,
  targetTokens: Set<string>
): { matched: string[]; missing: string[] } {
  const matched: string[] = [];
  const missing: string[] = [];

  for (const topic of candidateTopics) {
    const normTopic = stripAccents(topic);
    const topicTokens = tokenize(topic);
    if (topicTokens.length === 0) continue;

    if (normTopic.length >= 6 && targetTextNormalized.includes(normTopic)) {
      matched.push(topic);
      continue;
    }

    let hits = 0;
    for (const tok of topicTokens) {
      const stem = tok.slice(0, Math.min(6, tok.length));
      if (targetTokens.has(tok) || targetTextNormalized.includes(stem)) {
        hits += 1;
      }
    }
    const ratio = hits / topicTokens.length;
    if (ratio >= 0.45 || (topicTokens.length <= 2 && hits >= 1)) {
      matched.push(topic);
    } else {
      missing.push(topic);
    }
  }

  return { matched, missing };
}

function computeDateDays(dateFrom?: string, dateTo?: string): number {
  if (!dateFrom || !dateTo) return 0;
  const start = Date.parse(`${dateFrom}T00:00:00Z`);
  const end = Date.parse(`${dateTo}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return 0;
  return Math.round((end - start) / 86400000) + 1;
}

function buildLocalSummary(
  target: string,
  score: number,
  missingTopics: string[],
  timeNotes: string,
  hasExercises: boolean,
  hasActivities: boolean
): string {
  const unmet: string[] = [];
  if (missingTopics.length > 0) {
    const shown = missingTopics.slice(0, 5).join(', ');
    const extra = missingTopics.length > 5 ? ` y ${missingTopics.length - 5} más` : '';
    unmet.push(`temas o puntos faltantes (${shown}${extra})`);
  }
  if (timeNotes) {
    unmet.push(`tiempos/secuencia (${timeNotes})`);
  }
  if (!hasExercises) {
    unmet.push('falta de ejercicios o ejemplos prácticos');
  }
  if (!hasActivities) {
    unmet.push('falta de actividades didácticas o tareas');
  }
  const missingPct = Math.max(0, 100 - score);
  if (unmet.length === 0) {
    return `Cumple con el ${score}% frente a ${target}. Se cubrieron adecuadamente los contenidos, la estructura didáctica y los tiempos revisados.`;
  }
  return `Cumple con el ${score}% frente a ${target} (falta ${missingPct}%). No cumple en: ${unmet.join('; ')}.`;
}

/**
 * Deterministic client-side evaluation of a lesson planning vs official SEP program
 * and scheduled dates/sessions. Used automatically when /api/academic/* is unavailable
 * (e.g. static hosting on Hostinger).
 */
export function evaluatePlanningLocally(input: {
  programText: string;
  planningText: string;
  subject: string;
  periodType: AcademicPeriodType;
  periodLabel: string;
  dateFrom?: string;
  dateTo?: string;
  expectedWeeklyClasses?: number;
  scheduleDays?: string[];
  topicsSummary: string[];
}): PlanningAiResult {
  const planNorm = stripAccents(input.planningText || '');
  const planTokens = new Set(tokenize(input.planningText || ''));
  const progTokens = tokenize(input.programText || '');

  const topics =
    input.topicsSummary && input.topicsSummary.length > 0
      ? input.topicsSummary.slice(0, 28)
      : extractProgramTopicsLocally(input.programText || '');

  const { matched, missing } = matchTopics(topics, planNorm, planTokens);

  // Also calculate direct vocabulary overlap against the official program
  const progFreq = new Map<string, number>();
  for (const tok of progTokens) {
    progFreq.set(tok, (progFreq.get(tok) || 0) + 1);
  }
  const topProgWords = Array.from(progFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 40)
    .map(([w]) => w);

  let vocabHits = 0;
  for (const w of topProgWords) {
    const stem = w.slice(0, Math.min(6, w.length));
    if (planTokens.has(w) || planNorm.includes(stem)) vocabHits += 1;
  }
  const vocabRatio = topProgWords.length > 0 ? vocabHits / topProgWords.length : 0.5;

  // Topic score adapted to period type (do not penalize a weekly plan for not covering the whole semester)
  const rawTopicRatio =
    topics.length > 0 ? matched.length / topics.length : vocabRatio;
  const expectedRatioByPeriod: Record<AcademicPeriodType, number> = {
    diaria: 0.12,
    semanal: 0.25,
    mensual: 0.5,
    semestral: 0.85,
  };
  const targetRatio = expectedRatioByPeriod[input.periodType] ?? 0.35;
  const adjustedTopicScore = Math.min(1, rawTopicRatio / targetRatio);
  const contentScore = Math.round((adjustedTopicScore * 0.6 + Math.min(1, vocabRatio / 0.55) * 0.4) * 55);

  // Time & schedule alignment (20 pts)
  const daysSpan = computeDateDays(input.dateFrom, input.dateTo);
  const mentionsTime = containsAnyKeyword(planNorm, TIME_KEYWORDS);
  const timeIssues: string[] = [];
  let timeScore = 10;

  if (daysSpan <= 0) {
    timeIssues.push('rango de fechas inválido o incompleto');
    timeScore = 4;
  } else {
    if (input.periodType === 'semanal' && daysSpan > 12) {
      timeIssues.push(`el rango (${daysSpan} días) es muy largo para una planeación semanal`);
      timeScore = 10;
    } else if (input.periodType === 'diaria' && daysSpan > 3) {
      timeIssues.push(`el rango (${daysSpan} días) excede una planeación diaria`);
      timeScore = 10;
    } else {
      timeScore += 5;
    }
  }
  if (mentionsTime) {
    timeScore += 5;
  } else {
    timeIssues.push('no se especifican tiempos, duración o distribución por sesión');
  }
  if ((input.expectedWeeklyClasses || 0) > 0 && daysSpan >= 7 && !mentionsTime) {
    timeIssues.push(`conviene desglosar las ${input.expectedWeeklyClasses} sesiones semanales`);
  }
  const timeNotes = timeIssues.join('; ');

  // Exercises & activities (12 + 13 = 25 pts)
  const hasExercises = containsAnyKeyword(planNorm, EXERCISE_KEYWORDS);
  const hasActivities = containsAnyKeyword(planNorm, ACTIVITY_KEYWORDS);
  const structureScore = (hasExercises ? 12 : 0) + (hasActivities ? 13 : 0);

  // Depth check (penalize very short uploads)
  const wordCount = (input.planningText || '').trim().split(/\s+/).filter(Boolean).length;
  const depthPenalty = wordCount < 40 ? 25 : wordCount < 90 ? 12 : 0;

  const score = Math.max(0, Math.min(100, contentScore + Math.min(20, timeScore) + structureScore - depthPenalty));
  const verdict = computeVerdict(score);

  const recommendations: string[] = [];
  if (missing.length > 0) {
    recommendations.push(
      `Incorpora o vincula los temas faltantes del programa: ${missing.slice(0, 4).join(', ')}.`
    );
  }
  if (!hasExercises) {
    recommendations.push('Agrega ejercicios, problemas resueltos o criterios de evaluación concretos.');
  }
  if (!hasActivities) {
    recommendations.push('Incluye actividades didácticas estructuradas en inicio, desarrollo y cierre.');
  }
  if (timeNotes) {
    recommendations.push(`Ajusta los tiempos y fechas de la planeación: ${timeNotes}.`);
  }
  if (wordCount < 90) {
    recommendations.push('Amplía el desarrollo de la planeación para detallar mejor cada sesión.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Mantén el desglose por sesiones y verifica su aplicación en las clases diarias.');
  }

  return {
    score,
    verdict,
    summary: buildLocalSummary(
      'el programa de estudios y los tiempos destinados',
      score,
      missing,
      timeNotes,
      hasExercises,
      hasActivities
    ),
    coveredTopics: matched.slice(0, 25),
    missingTopics: missing.slice(0, 25),
    outOfOrderNotes: timeNotes,
    hasExercises,
    hasActivities,
    recommendations: recommendations.slice(0, 6),
    analyzedAt: new Date().toISOString(),
  };
}

/**
 * Deterministic client-side evaluation of a daily class vs linked planning / program.
 */
export function evaluateClassLocally(input: {
  classText: string;
  planningText: string;
  programText: string;
  subject: string;
  classDate: string;
  title: string;
}): ClassAiResult {
  const refText = (input.planningText || '').trim() || (input.programText || '').trim();
  const clsNorm = stripAccents(`${input.title || ''}\n${input.classText || ''}`);
  const clsTokens = new Set(tokenize(`${input.title || ''}\n${input.classText || ''}`));

  const refTopics = extractProgramTopicsLocally(refText).slice(0, 20);
  const { matched, missing } = matchTopics(refTopics, clsNorm, clsTokens);

  const refFreq = new Map<string, number>();
  for (const tok of tokenize(refText)) {
    refFreq.set(tok, (refFreq.get(tok) || 0) + 1);
  }
  const topRefWords = Array.from(refFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 35)
    .map(([w]) => w);

  let hits = 0;
  for (const w of topRefWords) {
    const stem = w.slice(0, Math.min(6, w.length));
    if (clsTokens.has(w) || clsNorm.includes(stem)) hits += 1;
  }
  const vocabRatio = topRefWords.length > 0 ? hits / topRefWords.length : 0.5;
  const topicRatio = refTopics.length > 0 ? Math.min(1, (matched.length / refTopics.length) / 0.3) : vocabRatio;

  const contentScore = Math.round((topicRatio * 0.55 + Math.min(1, vocabRatio / 0.5) * 0.45) * 65);
  const hasExercises = containsAnyKeyword(clsNorm, EXERCISE_KEYWORDS);
  const hasActivities = containsAnyKeyword(clsNorm, ACTIVITY_KEYWORDS);
  const structureScore = (hasExercises ? 18 : 0) + (hasActivities ? 17 : 0);

  const wordCount = (input.classText || '').trim().split(/\s+/).filter(Boolean).length;
  const depthPenalty = wordCount < 35 ? 25 : wordCount < 75 ? 10 : 0;

  const score = Math.max(0, Math.min(100, contentScore + structureScore - depthPenalty));
  const verdict = computeVerdict(score);

  const recommendations: string[] = [];
  if (missing.length > 0) {
    recommendations.push(
      `Desarrolla los puntos planeados pendientes: ${missing.slice(0, 4).join(', ')}.`
    );
  }
  if (!hasExercises) {
    recommendations.push('Incluye ejercicios o ejemplos resueltos para que el alumno pueda repasar solo.');
  }
  if (!hasActivities) {
    recommendations.push('Agrega preguntas de repaso o una actividad práctica acorde al tema del día.');
  }
  if (wordCount < 75) {
    recommendations.push('Amplía la explicación del tema para que la clase sea útil como guía de estudio.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Buen desarrollo de la clase diaria; continúa enlazándola con tu planeación.');
  }

  return {
    score,
    verdict,
    summary: buildLocalSummary(
      'lo planeado',
      score,
      missing,
      '',
      hasExercises,
      hasActivities
    ),
    matchedTopics: matched.slice(0, 20),
    missingTopics: missing.slice(0, 20),
    hasExercises,
    hasActivities,
    recommendations: recommendations.slice(0, 6),
    analyzedAt: new Date().toISOString(),
  };
}
