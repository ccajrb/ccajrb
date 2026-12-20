import React, { useState } from 'react';
import {
  CheckCircle2,
  Droplets,
  Eye,
  Palette,
  Scissors,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface Props {
  moduleNumber: number;
}

const SKIN_TYPES = [
  {
    id: 'seca',
    label: 'Piel Seca',
    signals: 'Poros finos, aspecto opaco, descamación leve y sensación de tirantez.',
    cleanser: 'Limpiador en crema o bálsamo sin sulfatos.',
    hydration: 'Sérum con ácido hialurónico + crema con ceramidas.',
    primer: 'Primer hidratante o luminoso.',
    avoid: 'Tónicos con alcohol, jabones fuertes o exceso de polvo matificante.',
  },
  {
    id: 'grasa',
    label: 'Piel Grasa',
    signals: 'Brillo constante en todo el rostro, poros dilatados y tendencia a imperfecciones.',
    cleanser: 'Gel limpiador oil-free (suave, sin resecar).',
    hydration: 'Sérum de niacinamida + gel-crema fluido ligero.',
    primer: 'Primer matificante o minimizador de poros en zona T.',
    avoid: 'Aceites densos o saltarse la hidratación (aumenta el sebo).',
  },
  {
    id: 'mixta',
    label: 'Piel Mixta',
    signals: 'Brillo y poros visibles en zona T (frente, nariz, mentón); mejillas normales o secas.',
    cleanser: 'Gel suave equilibrante o agua micelar sin alcohol.',
    hydration: 'Hidratante ligero en zona T y más nutritivo en mejillas.',
    primer: 'Primer matificante solo en zona T; hidratante en mejillas.',
    avoid: 'Aplicar un solo producto muy secante en todo el rostro.',
  },
  {
    id: 'sensible',
    label: 'Piel Sensible',
    signals: 'Enrojecimiento frecuente, ardor, reactividad al clima o fragancias.',
    cleanser: 'Leche limpiadora o agua micelar hipoalergénica sin perfume.',
    hydration: 'Crema calmante con centella asiática, avena o caléndula.',
    primer: 'Primer calmante/corrector verde suave libre de fragancia.',
    avoid: 'Exfoliantes físicos abrasivos, perfumes o fricción fuerte.',
  },
];

const FACE_SHAPES = [
  {
    id: 'ovalado',
    label: 'Ovalado',
    goal: 'Mantener el equilibrio natural aportando dimensión sutil.',
    contour: 'Suave debajo de pómulos y en los costados de la nariz.',
    highlight: 'Centro de la frente, puente nasal, pómulos altos y mentón.',
    blush: 'En la parte alta de las mejillas difuminado hacia las sienes.',
  },
  {
    id: 'redondo',
    label: 'Redondo',
    goal: 'Estilizar y crear ilusión vertical de mayor longitud.',
    contour: 'Sienes, laterales de mejillas y línea inferior de la mandíbula.',
    highlight: 'Centro de la frente, arco de Cupido y punta del mentón.',
    blush: 'En diagonal ascendente bajo el pómulo hacia la sien.',
  },
  {
    id: 'cuadrado',
    label: 'Cuadrado',
    goal: 'Suavizar los ángulos rectos de frente y mandíbula.',
    contour: 'Esquinas externas de la frente y ángulos mandibulares.',
    highlight: 'Centro de frente, zona de ojera y centro de la barbilla.',
    blush: 'Suave y redondeado en las manzanas de las mejillas.',
  },
  {
    id: 'corazon',
    label: 'Corazón',
    goal: 'Equilibrar una frente más ancha respecto a un mentón estrecho.',
    contour: 'Sienes, extremos de la frente y toque mínimo en la punta del mentón.',
    highlight: 'Debajo de los ojos, pómulos y laterales bajos del rostro.',
    blush: 'Horizontal suave en el centro exterior de las mejillas.',
  },
];

const COLOR_CORRECTIONS = [
  { concern: 'Rojeces / granitos', corrector: 'Verde', swatch: '#5E8C6A', note: 'Capas mínimas a toques antes de la base.' },
  { concern: 'Ojera azulada / morada', corrector: 'Durazno / Naranja', swatch: '#D98C64', note: 'Durazno en pieles claras; naranja en medias a oscuras.' },
  { concern: 'Piel opaca / amarillenta', corrector: 'Violeta / Lavanda', swatch: '#9A86B8', note: 'Aporta luminosidad fresca en zonas apagadas.' },
  { concern: 'Hematomas / tono verdoso', corrector: 'Salmón / Rosado', swatch: '#D48A8A', note: 'Suaviza sombras oscuras frías en ojera clara.' },
];

const LASH_CURLS = [
  {
    code: 'J',
    name: 'Curvatura J (natural)',
    angle: '30° aprox.',
    effect: 'Acabado discreto, casi recto, alarga sin levantar en exceso.',
    bestFor: 'Pestañas muy lisas o clientas que buscan un look ultra natural.',
    svgPath: 'M 20 72 Q 55 70 86 58',
  },
  {
    code: 'C',
    name: 'Curvatura C (clásica)',
    angle: '50° aprox.',
    effect: 'Rizo suave tipo rímel que abre la mirada con elegancia.',
    bestFor: 'La mayoría de ojos y primera vez en extensiones.',
    svgPath: 'M 20 72 Q 58 68 82 40',
  },
  {
    code: 'D',
    name: 'Curvatura D (glamour)',
    angle: '65° aprox.',
    effect: 'Rizo pronunciado y efecto levantado muy visible.',
    bestFor: 'Ojos caídos, looks de evento o efecto pestaña rizada.',
    svgPath: 'M 20 72 Q 62 64 70 26',
  },
  {
    code: 'L',
    name: 'Curvatura L (lifting)',
    angle: 'Base plana + quiebre',
    effect: 'Eleva hacia arriba desde la raíz con efecto delineado.',
    bestFor: 'Párpado encapotado, ojos rasgados o pestañas muy hacia abajo.',
    svgPath: 'M 20 72 L 50 72 L 76 28',
  },
];

const NAIL_GRITS = [
  {
    grit: '100 / 100',
    label: 'Abrasiva (Estructura)',
    use: 'Exclusiva para rebajar y dar forma al acrílico o gel constructor.',
    warning: 'Nunca usar sobre la uña natural: desgasta y debilita la lámina.',
  },
  {
    grit: '180 / 180',
    label: 'Media (Uña natural)',
    use: 'Dar forma al borde libre y abrir porosidad muy suave antes de gel.',
    warning: 'Limar siempre en una sola dirección con presión ligera.',
  },
  {
    grit: '240 / 240',
    label: 'Fina / Buffer (Pulido)',
    use: 'Alisar estrías ligeras, pulir superficie y preparar para brillo uniforme.',
    warning: 'Ideal para uñas delgadas o sensibles.',
  },
];

const CUT_ANGLES = [
  {
    deg: '0°',
    name: 'Sólido / Recto (Bob)',
    result: 'Máximo peso en puntas y línea horizontal definida.',
    use: 'Melenas rectas, bob clásico y contorno de perímetro.',
  },
  {
    deg: '45°',
    name: 'Graduado (Bob A-line)',
    result: 'Volumen suave y apilado progresivo en la nuca.',
    use: 'Bob graduado y transiciones elegantes en media melena.',
  },
  {
    deg: '90°',
    name: 'Capas uniformes',
    result: 'Movimiento equilibrado repartiendo el peso de raíz a puntas.',
    use: 'Capas clásicas, pixie y cabello con mucho volumen.',
  },
  {
    deg: '180°',
    name: 'Capas largas (Mariposa)',
    result: 'Conserva el largo inferior creando capas dinámicas arriba.',
    use: 'Corte mariposa, shaggy y wolf cut con encuadre facial.',
  },
];

const HAIR_LEVELS = [
  { level: '5 – 6', label: 'Castaño claro / Rubio oscuro', warm: 'Rojo / Rojo-naranja', color: '#8E3E2F', neutralizer: 'Verde (.7) o verde-azul', example: '6.1 · 6.7', swatch: '#5E7C64' },
  { level: '7', label: 'Rubio medio', warm: 'Naranja intenso', color: '#C96A2E', neutralizer: 'Azul / Cenizo (.1)', example: '7.1 · 7.11', swatch: '#537396' },
  { level: '8', label: 'Rubio claro', warm: 'Amarillo – naranja', color: '#DDA243', neutralizer: 'Azul + Violeta (.12)', example: '8.12', swatch: '#7A79A8' },
  { level: '9', label: 'Rubio muy claro', warm: 'Amarillo pálido', color: '#E8D27D', neutralizer: 'Violeta / Irisado (.2)', example: '9.2 · 9.21', swatch: '#8E73A3' },
  { level: '10', label: 'Rubio platino', warm: 'Amarillo muy claro', color: '#F3EBC2', neutralizer: 'Violeta suave (.2)', example: '10.2 · 10.12', swatch: '#A38FB5' },
];

const DEVELOPERS = [
  { vol: '10 vol (3%)', use: 'Depositar color, matizar u oscurecer.', lift: 'Sin aclaración' },
  { vol: '20 vol (6%)', use: 'Cobertura de cana y decoloración controlada.', lift: '1 – 2 tonos' },
  { vol: '30 vol (9%)', use: 'Aclarar tonos naturales sanos.', lift: '2 – 3 tonos' },
  { vol: '40 vol (12%)', use: 'Uso experto y restringido (evitar en cuero cabelludo sensible).', lift: '3 – 4 tonos' },
];

export const BellezaInteractiveLabs: React.FC<Props> = ({ moduleNumber }) => {
  const [skinId, setSkinId] = useState('seca');
  const [faceId, setFaceId] = useState('ovalado');
  const [curlCode, setCurlCode] = useState('C');
  const [gritIdx, setGritIdx] = useState(1);
  const [checkedSteril, setCheckedSteril] = useState<string[]>([]);
  const [angleIdx, setAngleIdx] = useState(1);
  const [hairLevelIdx, setHairLevelIdx] = useState(2);
  const [devIdx, setDevIdx] = useState(1);

  const toggleSteril = (item: string) => {
    setCheckedSteril((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  if (moduleNumber === 1) {
    const skin = SKIN_TYPES.find((s) => s.id === skinId) ?? SKIN_TYPES[0];
    return (
      <section className="rounded-2xl border border-[#E5D8D5] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-1">
          <Droplets className="w-4.5 h-4.5 text-[#A65D57]" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#A65D57]">
            Laboratorio de aula · Módulo 1
          </span>
        </div>
        <h3 className="font-serif text-xl text-[#2D1B2E] font-semibold">
          Selector de Biotipo Cutáneo y Rutina Recomendada
        </h3>
        <p className="text-sm text-[#6B5662] mt-1">
          Selecciona el tipo de piel observado en la ficha de diagnóstico para proyectar el protocolo ideal frente al grupo.
        </p>

        <div className="flex flex-wrap gap-2 mt-4">
          {SKIN_TYPES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSkinId(s.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                skinId === s.id
                  ? 'bg-[#2D1B2E] text-white border-[#2D1B2E]'
                  : 'bg-[#FCF9F7] text-[#4A3844] border-[#E5D8D5] hover:border-[#A65D57]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="rounded-xl bg-[#FCF9F7] border border-[#EDE2DF] p-4">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#8C7076]">Señales en diagnóstico</p>
            <p className="text-sm text-[#2D1B2E] mt-1.5 leading-relaxed">{skin.signals}</p>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#A65D57] mt-4">Qué evitar</p>
            <p className="text-sm text-[#5A424E] mt-1">{skin.avoid}</p>
          </div>
          <div className="rounded-xl bg-[#F6EBE8]/70 border border-[#E9D7D2] p-4 space-y-2.5">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#8B4843]">Orden correcto (ligero → denso)</p>
            <div className="text-sm text-[#2D1B2E]"><span className="font-semibold">1. Limpieza:</span> {skin.cleanser}</div>
            <div className="text-sm text-[#2D1B2E]"><span className="font-semibold">2. Hidratación:</span> {skin.hydration}</div>
            <div className="text-sm text-[#2D1B2E]"><span className="font-semibold">3. Primer pre-maquillaje:</span> {skin.primer}</div>
            <div className="text-sm text-[#2D1B2E]"><span className="font-semibold">4. Cierre diurno:</span> Protector solar FPS 30–50+ (dos dedos).</div>
          </div>
        </div>
      </section>
    );
  }

  if (moduleNumber === 2) {
    const face = FACE_SHAPES.find((f) => f.id === faceId) ?? FACE_SHAPES[0];
    return (
      <section className="rounded-2xl border border-[#E5D8D5] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-1">
          <Palette className="w-4.5 h-4.5 text-[#A65D57]" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#A65D57]">
            Laboratorio de aula · Módulo 2
          </span>
        </div>
        <h3 className="font-serif text-xl text-[#2D1B2E] font-semibold">
          Guía Rápida de Visagismo y Neutralización de Color
        </h3>

        <div className="mt-4 flex flex-wrap gap-2">
          {FACE_SHAPES.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFaceId(f.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                faceId === f.id
                  ? 'bg-[#2D1B2E] text-white border-[#2D1B2E]'
                  : 'bg-[#FCF9F7] text-[#4A3844] border-[#E5D8D5] hover:border-[#A65D57]'
              }`}
            >
              Rostro {f.label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-xl bg-[#FCF9F7] border border-[#EDE2DF] p-3.5">
            <p className="text-[11px] font-mono uppercase text-[#8C7076]">Objetivo</p>
            <p className="text-sm text-[#2D1B2E] mt-1">{face.goal}</p>
          </div>
          <div className="rounded-xl bg-[#F6EBE8]/70 border border-[#E9D7D2] p-3.5">
            <p className="text-[11px] font-mono uppercase text-[#8B4843]">Contorno (oscuro)</p>
            <p className="text-sm text-[#2D1B2E] mt-1">{face.contour}</p>
          </div>
          <div className="rounded-xl bg-[#FCF9F7] border border-[#EDE2DF] p-3.5">
            <p className="text-[11px] font-mono uppercase text-[#8C7076]">Iluminación + rubor</p>
            <p className="text-sm text-[#2D1B2E] mt-1">{face.highlight} <span className="text-[#6B5662]">Rubor: {face.blush}</span></p>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[#EDE2DF]">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#8C7076] mb-2.5">
            Neutralizadores complementarios (aplicar antes de la base)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {COLOR_CORRECTIONS.map((c) => (
              <div key={c.concern} className="rounded-xl border border-[#EDE2DF] bg-[#FCF9F7] p-3">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: c.swatch }}
                  />
                  <span className="text-xs font-semibold text-[#2D1B2E]">{c.corrector}</span>
                </div>
                <p className="text-xs font-medium text-[#5A424E] mt-1.5">{c.concern}</p>
                <p className="text-[11px] text-[#7B6470] mt-1 leading-snug">{c.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (moduleNumber === 3) {
    const curl = LASH_CURLS.find((c) => c.code === curlCode) ?? LASH_CURLS[1];
    return (
      <section className="rounded-2xl border border-[#E5D8D5] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-1">
          <Eye className="w-4.5 h-4.5 text-[#A65D57]" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#A65D57]">
            Laboratorio de aula · Módulo 3
          </span>
        </div>
        <h3 className="font-serif text-xl text-[#2D1B2E] font-semibold">
          Selector de Curvaturas de Extensiones Pelo a Pelo (J / C / D / L)
        </h3>

        <div className="mt-4 flex flex-wrap gap-2">
          {LASH_CURLS.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => setCurlCode(c.code)}
              className={`px-4 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                curlCode === c.code
                  ? 'bg-[#2D1B2E] text-white border-[#2D1B2E]'
                  : 'bg-[#FCF9F7] text-[#4A3844] border-[#E5D8D5] hover:border-[#A65D57]'
              }`}
            >
              Curvatura {c.code}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-[180px_1fr] gap-4 items-center">
          <div className="rounded-xl bg-[#FCF9F7] border border-[#EDE2DF] p-3 flex flex-col items-center justify-center">
            <svg viewBox="0 0 110 90" className="w-36 h-28" aria-label={`Perfil de curvatura ${curl.code}`}>
              <line x1="12" y1="74" x2="96" y2="74" stroke="#CBB7B2" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="20" cy="72" r="3" fill="#A65D57" />
              <path d={curl.svgPath} fill="none" stroke="#2D1B2E" strokeWidth="3.5" strokeLinecap="round" />
              <text x="54" y="86" textAnchor="middle" className="fill-[#7B6470]" fontSize="9" fontFamily="monospace">
                Párpado (1 mm libre)
              </text>
            </svg>
            <span className="font-mono text-[11px] text-[#A65D57]">{curl.angle}</span>
          </div>
          <div className="rounded-xl bg-[#F6EBE8]/60 border border-[#E9D7D2] p-4 space-y-2">
            <h4 className="font-semibold text-[#2D1B2E] text-base">{curl.name}</h4>
            <p className="text-sm text-[#4A3844]"><span className="font-semibold">Efecto visual:</span> {curl.effect}</p>
            <p className="text-sm text-[#4A3844]"><span className="font-semibold">Recomendada para:</span> {curl.bestFor}</p>
            <p className="text-xs text-[#7B6470] pt-1">
              Recordatorio de mapeo de ceja: inicio (aleta → lagrimal), arco (aleta → borde externo del iris), final (aleta → esquina externa del ojo).
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (moduleNumber === 4) {
    const grit = NAIL_GRITS[gritIdx];
    const sterilChecks = [
      'Lavado y sanitización de manos (técnica y modelo)',
      'Revisión de las 10 uñas descartando hongos o heridas',
      'Herramientas metálicas desinfectadas o esterilizadas en bolsa',
      'Lima de cartón individual o desechable por clienta',
      'Ventilación cruzada y cubrebocas (obligatorio en acrílico)',
    ];
    return (
      <section className="rounded-2xl border border-[#E5D8D5] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-1">
          <ShieldCheck className="w-4.5 h-4.5 text-[#A65D57]" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#A65D57]">
            Laboratorio de aula · Módulo 4
          </span>
        </div>
        <h3 className="font-serif text-xl text-[#2D1B2E] font-semibold">
          Selector de Granos de Lima y Lista de Bioseguridad
        </h3>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div className="flex flex-wrap gap-2">
              {NAIL_GRITS.map((g, i) => (
                <button
                  key={g.grit}
                  type="button"
                  onClick={() => setGritIdx(i)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer ${
                    gritIdx === i
                      ? 'bg-[#2D1B2E] text-white border-[#2D1B2E]'
                      : 'bg-[#FCF9F7] text-[#4A3844] border-[#E5D8D5] hover:border-[#A65D57]'
                  }`}
                >
                  {g.grit}
                </button>
              ))}
            </div>
            <div className="mt-3 rounded-xl bg-[#FCF9F7] border border-[#EDE2DF] p-4 space-y-2">
              <p className="text-sm font-semibold text-[#2D1B2E]">Lima {grit.grit} · {grit.label}</p>
              <p className="text-sm text-[#4A3844]">{grit.use}</p>
              <p className="text-xs text-[#9C4E48] font-medium pt-1">Precaución: {grit.warning}</p>
            </div>
          </div>

          <div className="rounded-xl bg-[#F6EBE8]/60 border border-[#E9D7D2] p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#8B4843]">
                Checklist antes de iniciar mesa
              </p>
              <span className="font-mono text-xs text-[#2D1B2E] tabular-nums">
                {checkedSteril.length}/{sterilChecks.length}
              </span>
            </div>
            <ul className="space-y-2">
              {sterilChecks.map((item) => {
                const done = checkedSteril.includes(item);
                return (
                  <li key={item}>
                    <button
                      type="button"
                      onClick={() => toggleSteril(item)}
                      className="w-full text-left flex items-start gap-2.5 text-xs text-[#2D1B2E] cursor-pointer"
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 transition-colors ${
                          done ? 'text-[#5E8C6A]' : 'text-[#CBB7B2]'
                        }`}
                      />
                      <span className={done ? 'line-through text-[#7B6470]' : ''}>{item}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    );
  }

  if (moduleNumber === 5) {
    const angle = CUT_ANGLES[angleIdx];
    return (
      <section className="rounded-2xl border border-[#E5D8D5] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5 mb-1">
          <Scissors className="w-4.5 h-4.5 text-[#A65D57]" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#A65D57]">
            Laboratorio de aula · Módulo 5
          </span>
        </div>
        <h3 className="font-serif text-xl text-[#2D1B2E] font-semibold">
          Ángulos de Elevación en Corte de Cabello
        </h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {CUT_ANGLES.map((a, i) => (
            <button
              key={a.deg}
              type="button"
              onClick={() => setAngleIdx(i)}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer ${
                angleIdx === i
                  ? 'bg-[#2D1B2E] text-white border-[#2D1B2E]'
                  : 'bg-[#FCF9F7] text-[#4A3844] border-[#E5D8D5] hover:border-[#A65D57]'
              }`}
            >
              {a.deg}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-xl bg-[#FCF9F7] border border-[#EDE2DF] p-4">
            <p className="text-[11px] font-mono uppercase text-[#8C7076]">Elevación</p>
            <p className="text-lg font-serif font-semibold text-[#2D1B2E] mt-1">{angle.deg} · {angle.name}</p>
          </div>
          <div className="rounded-xl bg-[#F6EBE8]/70 border border-[#E9D7D2] p-4">
            <p className="text-[11px] font-mono uppercase text-[#8B4843]">Resultado en la silueta</p>
            <p className="text-sm text-[#2D1B2E] mt-1">{angle.result}</p>
          </div>
          <div className="rounded-xl bg-[#FCF9F7] border border-[#EDE2DF] p-4">
            <p className="text-[11px] font-mono uppercase text-[#8C7076]">Cortes donde se aplica</p>
            <p className="text-sm text-[#2D1B2E] mt-1">{angle.use}</p>
          </div>
        </div>
      </section>
    );
  }

  const level = HAIR_LEVELS[hairLevelIdx];
  const dev = DEVELOPERS[devIdx];
  return (
    <section className="rounded-2xl border border-[#E5D8D5] bg-white p-5 sm:p-6">
      <div className="flex items-center gap-2.5 mb-1">
        <Sparkles className="w-4.5 h-4.5 text-[#A65D57]" />
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#A65D57]">
          Laboratorio de aula · Módulo 6
        </span>
      </div>
      <h3 className="font-serif text-xl text-[#2D1B2E] font-semibold">
        Simulador de Neutralización y Oxidante Capilar
      </h3>

      <div className="mt-4 flex flex-wrap gap-2">
        {HAIR_LEVELS.map((l, i) => (
          <button
            key={l.level}
            type="button"
            onClick={() => setHairLevelIdx(i)}
            className={`px-3.5 py-2 rounded-lg text-xs font-mono font-medium border transition-colors cursor-pointer ${
              hairLevelIdx === i
                ? 'bg-[#2D1B2E] text-white border-[#2D1B2E]'
                : 'bg-[#FCF9F7] text-[#4A3844] border-[#E5D8D5] hover:border-[#A65D57]'
            }`}
          >
            Nivel {l.level}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-xl bg-[#FCF9F7] border border-[#EDE2DF] p-4">
          <p className="text-[11px] font-mono uppercase text-[#8C7076]">Fondo cálido visible</p>
          <div className="flex items-center gap-2.5 mt-2">
            <span className="w-6 h-6 rounded-full border border-black/10 shrink-0" style={{ backgroundColor: level.color }} />
            <div>
              <p className="text-sm font-semibold text-[#2D1B2E]">{level.warm}</p>
              <p className="text-[11px] text-[#7B6470]">{level.label}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-[#F6EBE8]/70 border border-[#E9D7D2] p-4">
          <p className="text-[11px] font-mono uppercase text-[#8B4843]">Matiz opuesto que neutraliza</p>
          <div className="flex items-center gap-2.5 mt-2">
            <span className="w-6 h-6 rounded-full border border-black/10 shrink-0" style={{ backgroundColor: level.swatch }} />
            <div>
              <p className="text-sm font-semibold text-[#2D1B2E]">{level.neutralizer}</p>
              <p className="text-[11px] text-[#7B6470] font-mono">Ej: {level.example}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-[#FCF9F7] border border-[#EDE2DF] p-4">
          <p className="text-[11px] font-mono uppercase text-[#8C7076]">Oxidante seleccionado</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {DEVELOPERS.map((d, i) => (
              <button
                key={d.vol}
                type="button"
                onClick={() => setDevIdx(i)}
                className={`px-2 py-1 rounded text-[11px] font-mono border cursor-pointer ${
                  devIdx === i
                    ? 'bg-[#A65D57] text-white border-[#A65D57]'
                    : 'bg-white text-[#5A424E] border-[#E5D8D5]'
                }`}
              >
                {d.vol.split(' ')[0]}v
              </button>
            ))}
          </div>
          <p className="text-xs text-[#2D1B2E] mt-2 font-medium">{dev.lift} · <span className="font-normal text-[#5A424E]">{dev.use}</span></p>
        </div>
      </div>
    </section>
  );
};
