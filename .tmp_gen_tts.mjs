import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const outDir = '/tmp/cbds_tts';
fs.mkdirSync(outDir, { recursive: true });

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const chapters = [
  {
    id: '00_intro',
    text: '¿Por qué inscribirte con nosotros? En el Colegio de Bachilleres de Saltillo, Instituto Eficiencia Comercial, te ofrecemos lo que más valoran las familias: formación, seguimiento y tranquilidad.',
  },
  {
    id: '01_seguimiento',
    text: 'Atención y seguimiento escolar. Estamos al pendiente de la asistencia, el comportamiento y el progreso de tus hijos. Además, desde nuestra aplicación puedes consultar en tiempo real la hora de llegada y salida.',
  },
  {
    id: '02_plataforma',
    text: 'Clases todos los días en plataforma educativa, publicadas por maestras y maestros para repasar a cualquier hora. Y para tu mayor confianza, nuestro personal docente es noventa por ciento femenino.',
  },
  {
    id: '03_nivelacion',
    text: 'Ingreso sin examen de admisión. Todos los alumnos participan en un curso de nivelación las primeras tres semanas de agosto, en modalidad presencial o en línea.',
  },
  {
    id: '04_dos_anos',
    text: 'Bachillerato completo en solo dos años, con validez oficial incorporado a la SEP Coahuila, para que tus hijos concluyan su preparatoria de forma exitosa.',
  },
  {
    id: '05_certificados',
    text: 'Hasta cinco certificados al terminar: su certificado de preparatoria y cuatro especialidades técnicas de gran demanda laboral, entre siete opciones como captura de datos, inglés, contabilidad, cómputo, minisplit, belleza y asistente educativo.',
  },
  {
    id: '06_cierre',
    text: 'Inscripciones abiertas en Saltillo, en Zaragoza ciento dos, zona centro. ¡Inscríbete hoy mismo o escríbenos por WhatsApp!',
  },
];

for (const ch of chapters) {
  console.log('Generating TTS for', ch.id);
  const res = await ttsAi.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: ch.text,
            speechMetadata: {
              style: 'Warm, clear, trustworthy Mexican Spanish narrator speaking at a natural, welcoming pace for parents and students',
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = res.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error(`No audio returned for ${ch.id}: ${JSON.stringify(res)}`);
  }
  const wavBuffer = Buffer.from(base64Audio, 'base64');
  const outPath = path.join(outDir, `${ch.id}.wav`);
  fs.writeFileSync(outPath, wavBuffer);
  console.log('Saved', outPath, wavBuffer.length, 'bytes');
}
