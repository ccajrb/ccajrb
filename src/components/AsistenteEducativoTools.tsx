import React, { useState } from 'react';
import { Baby, CheckSquare, Utensils, AlertCircle, Sparkles } from 'lucide-react';

interface AgeGuide {
  id: string;
  label: string;
  motorGrueso: string;
  motorFino: string;
  lenguaje: string;
  social: string;
  alimentacion: string;
  actividad: string;
  alerta: string;
}

const AGE_GUIDES: AgeGuide[] = [
  {
    id: '0-3',
    label: '0 – 3 meses',
    motorGrueso: 'Levanta brevemente la cabeza boca abajo (tummy time).',
    motorFino: 'Reflejo palmar; abre poco a poco los puños.',
    lenguaje: 'Reacciona a voces suaves y sonríe socialmente hacia el mes 2.',
    social: 'Busca el rostro del cuidador y se calma con voz y contacto.',
    alimentacion: 'Lactancia materna exclusiva (o fórmula indicada). Sin agua ni papillas.',
    actividad: 'Tarjetas de alto contraste blanco/negro a 25 cm y canciones de cuna.',
    alerta: 'No reacciona a ruidos fuertes o no sigue el rostro con la mirada.',
  },
  {
    id: '4-6',
    label: '4 – 6 meses',
    motorGrueso: 'Control cefálico firme y comienza a rodar (boca abajo ↔ arriba).',
    motorFino: 'Alcanza objetos con ambas manos y los lleva a la boca.',
    lenguaje: 'Ríe a carcajadas y emite balbuceos variados.',
    social: 'Disfruta juego frente al espejo y reconoce personas cercanas.',
    alimentacion: 'Al cumplir 6 m y mostrar 4 señales de madurez: iniciar puré liso sin sal/azúcar.',
    actividad: 'Sonajas suaves, pañuelos de seda y tummy time con juguete llamativo.',
    alerta: 'Rigidez o flacidez marcada; no sostiene la cabeza hacia los 5–6 meses.',
  },
  {
    id: '7-9',
    label: '7 – 9 meses',
    motorGrueso: 'Sedestación estable sin apoyo; inicia arrastre o gateo.',
    motorFino: 'Pasa objetos de una mano a otra; ensaya pinza inferior.',
    lenguaje: 'Balbuceo silábico ("ma-ma", "pa-pa") y responde a su nombre.',
    social: 'Aparece ansiedad ante extraños (símbolo de apego saludable).',
    alimentacion: 'Textura machacada / triturada suave; presentación segura de alimentos blandos.',
    actividad: 'Juego de escondite (permanencia del objeto) y obstáculos de cojines.',
    alerta: 'No logra mantenerse sentado con apoyo ni busca objetos caídos.',
  },
  {
    id: '10-12',
    label: '10 – 12 meses',
    motorGrueso: 'Se pone de pie sujetándose y da pasos laterales.',
    motorFino: 'Pinza superior índice-pulgar precisa; mete y saca piezas.',
    lenguaje: 'Primeras palabras con sentido y comprende "no" o "ven".',
    social: 'Señala con el dedo para compartir interés y dice adiós con la mano.',
    alimentacion: 'Picado fino y trozos blandos pequeños; vaso abierto pequeño.',
    actividad: 'Bandeja de bloques grandes, canciones con gestos y cuentos de cartón.',
    alerta: 'Ausencia de señalamiento, sonrisa social o respuesta a su nombre.',
  },
  {
    id: '1-2',
    label: '1 – 2 años',
    motorGrueso: 'Camina con firmeza, patea pelota y sube escalones con apoyo.',
    motorFino: 'Apila 3–6 cubos, garabatea con crayola gruesa y usa cuchara.',
    lenguaje: 'De 10 a 50+ palabras y primeras frases de 2 palabras.',
    social: 'Juego paralelo; inicia afirmación de autonomía ("yo solo").',
    alimentacion: 'Comida familiar adaptada; cortes seguros (uvas en cuartos, cero nueces enteras).',
    actividad: 'Circuito de túnel/aros, trasvase con esponja y juego de cocinita.',
    alerta: 'No camina solo a los 18 m o no dice palabras comprensibles.',
  },
  {
    id: '2-3',
    label: '2 – 3 años',
    motorGrueso: 'Corre, salta con dos pies y mantiene equilibrio momentáneo.',
    motorFino: 'Ensarta cuentas grandes, pasa páginas y controla mejor el trazo.',
    lenguaje: 'Frases de 3+ palabras, pregunta "¿qué?" y nombra emociones simples.',
    social: 'Inicia juego asociativo, imita roles adultos y requiere ayuda en rabietas.',
    alimentacion: 'Menú balanceado 5 días; agua simple y respeto a saciedad.',
    actividad: 'Títeres, plastilina casera, clasificación de colores y rincón de calma.',
    alerta: 'Pérdida de habilidades adquiridas o escaso contacto/interacción.',
  },
  {
    id: '3-5',
    label: '3 – 5 años',
    motorGrueso: 'Pedalea triciclo, brinca en un pie y atrapa pelota suave.',
    motorFino: 'Recorta con tijeras punta roma, dibuja figuras y abotona.',
    lenguaje: 'Narra historias completas, canta y hace preguntas "¿por qué?".',
    social: 'Juego cooperativo con reglas, turnos y empatía creciente.',
    alimentacion: 'Comedor positivo participativo; cero ultraprocesados como premio.',
    actividad: 'Rincones temáticos, dramatización de oficios y circuitos con ritmo.',
    alerta: 'Dificultad persistente para comprender consignas simples o relacionarse.',
  },
];

const INITIAL_CHECKS = [
  'Filtro sanitario aplicado (temperatura, piel, ojos, secreciones y ánimo)',
  'Lavado de manos clínico antes y después de cada cambio de pañal o toma',
  'Verificación de biberones etiquetados (nombre, fecha, hora) y baño María',
  'Supervisión visual permanente en cambiador, tina y área de juegos',
  'Cunas seguras: colchón firme, boca arriba, sin almohadas ni peluches',
  'Rutas de evacuación despejadas y mobiliario sin esquinas expuestas',
  'Juguetes desinfectados y sin piezas pequeñas en salas de <3 años',
  'Registro de incidentes, alimentos consumidos y entrega solo a autorizados',
];

export const AsistenteEducativoTools: React.FC = () => {
  const [selectedAge, setSelectedAge] = useState<string>('7-9');
  const [checks, setChecks] = useState<Record<number, boolean>>({});

  const guide = AGE_GUIDES.find((g) => g.id === selectedAge) ?? AGE_GUIDES[0];
  const checkedCount = Object.values(checks).filter(Boolean).length;

  const toggleCheck = (idx: number) => {
    setChecks((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-8">
      {/* Tool 1: Milestones & Stimulation Guide */}
      <section className="rounded-2xl border border-[#E6DCD0] bg-white p-5 sm:p-7 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFE7DC] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCECE7] text-[#C25E4A]">
              <Baby className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#1F2A3A]">
                Guía Interactiva de Hitos, Estimulación y Alimentación por Edad
              </h3>
              <p className="text-sm text-[#4E5A68]">
                Selecciona una etapa para consultar qué observar, qué textura ofrecer y qué actividad aplicar en sala.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {AGE_GUIDES.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedAge(g.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                selectedAge === g.id
                  ? 'border-[#C25E4A] bg-[#C25E4A] text-white shadow-sm'
                  : 'border-[#E6DCD0] bg-[#FBF8F3] text-[#1F2A3A] hover:border-[#C25E4A]'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { label: 'Motor Grueso', text: guide.motorGrueso, color: '#1F2A3A' },
            { label: 'Motor Fino', text: guide.motorFino, color: '#C25E4A' },
            { label: 'Cognitivo y Lenguaje', text: guide.lenguaje, color: '#4E7E6C' },
            { label: 'Socioemocional y Apego', text: guide.social, color: '#D4943A' },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-[#E6DCD0] bg-[#FBF8F3] p-4"
            >
              <div
                className="text-[11px] font-extrabold uppercase tracking-wider"
                style={{ color: card.color }}
              >
                {card.label}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#1F2A3A]">{card.text}</p>
            </div>
          ))}

          <div className="rounded-xl border border-[#CFE0D8] bg-[#EEF5F2] p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#4E7E6C]">
              <Utensils className="h-3.5 w-3.5" /> Alimentación y Textura
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#1F2A3A]">{guide.alimentacion}</p>
          </div>

          <div className="rounded-xl border border-[#F5DCB8] bg-[#FDF5E9] p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#B2741E]">
              <Sparkles className="h-3.5 w-3.5" /> Actividad Recomendada
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#1F2A3A]">{guide.actividad}</p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#F2C9BE] bg-[#FDF0EC] px-4 py-3 text-xs text-[#7D2E20]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C25E4A]" />
          <span>
            <strong>Signo de alerta (canalizar a especialista):</strong> {guide.alerta}
          </span>
        </div>
      </section>

      {/* Tool 2: Daily CENDI Hygiene & Safety Checklist */}
      <section className="rounded-2xl border border-[#E6DCD0] bg-white p-5 sm:p-7 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE7DC] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF5F2] text-[#4E7E6C]">
              <CheckSquare className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#1F2A3A]">
                Checklist Diario de Seguridad, Higiene y Apertura CENDI
              </h3>
              <p className="text-sm text-[#4E5A68]">
                Úsalo en prácticas de Puericultura I, Laboratorio de Alimentos y Organización de un CENDI.
              </p>
            </div>
          </div>
          <span className="rounded-xl bg-[#1F2A3A] px-3.5 py-1.5 font-mono text-xs font-extrabold text-white">
            {checkedCount} / {INITIAL_CHECKS.length} listos
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {INITIAL_CHECKS.map((item, idx) => {
            const done = Boolean(checks[idx]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleCheck(idx)}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left text-xs transition ${
                  done
                    ? 'border-[#4E7E6C] bg-[#EEF5F2] text-[#1F2A3A]'
                    : 'border-[#E6DCD0] bg-[#FBF8F3] text-[#4E5A68] hover:border-[#4E7E6C]'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[11px] font-bold ${
                    done
                      ? 'border-[#4E7E6C] bg-[#4E7E6C] text-white'
                      : 'border-[#CBBCAE] bg-white text-transparent'
                  }`}
                >
                  ✓
                </span>
                <span className={done ? 'font-semibold' : ''}>{item}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
