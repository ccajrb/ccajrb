import React from 'react';

interface Props {
  moduleNumber: number;
}

export const AsistenteEducativoDiagram: React.FC<Props> = ({ moduleNumber }) => {
  const wrap = 'w-full rounded-2xl border border-[#E6DCD0] bg-white p-4 sm:p-5 shadow-sm overflow-hidden';
  const labels: Record<number, { title: string; tag: string; items: { t: string; s: string; c: string }[] }> = {
    1: {
      title: 'Diagrama Materia 1 · Las 4 Áreas de Estimulación Temprana',
      tag: '0 – 36 meses',
      items: [
        { t: 'Cognitivo', s: 'Atención, memoria y permanencia del objeto', c: '#C25E4A' },
        { t: 'Lenguaje', s: 'Balbuceo, canciones, cuentos y diálogo', c: '#4E7E6C' },
        { t: 'Socioemocional', s: 'Vínculo afectivo, espejo y turnos', c: '#D4943A' },
        { t: 'Físico-Motor', s: 'Tummy time, giro, arrastre y marcha', c: '#1F2A3A' },
      ],
    },
    2: {
      title: 'Diagrama Materia 2 · Ruta de Inclusión y Apoyos NEE',
      tag: 'Enfoque DUA · TEA',
      items: [
        { t: '1. Observar', s: 'Registro objetivo sin etiquetas', c: '#4E7E6C' },
        { t: '2. Adaptar', s: 'Pictogramas, tiempos y apoyos', c: '#C25E4A' },
        { t: '3. Incluir', s: 'Rincón de calma y juego grupal', c: '#D4943A' },
        { t: '4. Colaborar', s: 'Familia + especialistas externos', c: '#1F2A3A' },
      ],
    },
    3: {
      title: 'Diagrama Materia 3 · Progresión del Juego Infantil',
      tag: 'Piaget · Vygotsky · Parten',
      items: [
        { t: 'Solitario', s: '0–18 m · Exploración sensorial', c: '#4E7E6C' },
        { t: 'Paralelo', s: '18–30 m · Juega junto a otros', c: '#D4943A' },
        { t: 'Asociativo', s: '3–4 años · Comparte materiales', c: '#C25E4A' },
        { t: 'Cooperativo', s: '4–6 años · Reglas y dramatización', c: '#1F2A3A' },
      ],
    },
    4: {
      title: 'Diagrama Materia 4 · Etapas de Nutrición Infantil',
      tag: 'Lactancia → Preescolar',
      items: [
        { t: '0 – 6 meses', s: 'Leche materna exclusiva', c: '#4E7E6C' },
        { t: '6 – 12 meses', s: 'Ablactación + leche materna', c: '#D4943A' },
        { t: '1 – 3 años', s: 'Integración familiar sin ultraprocesados', c: '#C25E4A' },
        { t: '3 – 6 años', s: 'Hábitos positivos y saciedad', c: '#1F2A3A' },
      ],
    },
    5: {
      title: 'Diagrama Materia 5 · Rutina Segura en Puericultura I',
      tag: 'Higiene · OMS · Alertas',
      items: [
        { t: 'Filtro Diario', s: 'Temperatura, piel, ojos y ánimo', c: '#4E7E6C' },
        { t: 'Higiene / Baño', s: '36–37 °C · Sujeción continua', c: '#C25E4A' },
        { t: 'Somatometría', s: 'Peso, talla y perímetro cefálico', c: '#D4943A' },
        { t: 'Signos Alerta', s: 'Semáforo de aviso a familias', c: '#1F2A3A' },
      ],
    },
    6: {
      title: 'Diagrama Materia 6 · Desarrollo Socioemocional y Apego',
      tag: 'Erikson · Bowlby',
      items: [
        { t: '0 – 1 año', s: 'Confianza vs. Desconfianza', c: '#4E7E6C' },
        { t: '1 – 3 años', s: 'Autonomía vs. Vergüenza', c: '#D4943A' },
        { t: '3 – 6 años', s: 'Iniciativa vs. Culpa', c: '#C25E4A' },
        { t: 'Apego Seguro', s: 'Base para explorar y aprender', c: '#1F2A3A' },
      ],
    },
    7: {
      title: 'Diagrama Materia 7 · Evolución de Texturas (Laboratorio)',
      tag: 'NOM-251 · Cortes Seguros',
      items: [
        { t: '6 meses', s: 'Puré liso sin sal ni azúcar', c: '#4E7E6C' },
        { t: '7 – 8 meses', s: 'Machacado / triturado suave', c: '#D4943A' },
        { t: '9 – 11 meses', s: 'Picado fino y trozos de pinza', c: '#C25E4A' },
        { t: '12+ meses', s: 'Cortes seguros anti-asfixia', c: '#1F2A3A' },
      ],
    },
    8: {
      title: 'Diagrama Materia 8 · Progresión Motriz Gruesa y Fina',
      tag: 'Céfalo-Caudal · Próximo-Distal',
      items: [
        { t: 'Control Tronco', s: 'Cabeza → Giro → Sedestación', c: '#4E7E6C' },
        { t: 'Desplazamiento', s: 'Arrastre → Gateo → Marcha', c: '#C25E4A' },
        { t: 'Agarre / Pinza', s: 'Palmar → Inferior → Digital', c: '#D4943A' },
        { t: 'Pre-escritura', s: 'Masa, trasvase y garabateo', c: '#1F2A3A' },
      ],
    },
    9: {
      title: 'Diagrama Materia 9 · Arquitectura Integral de un CENDI',
      tag: 'SEP Coahuila · Protección Civil',
      items: [
        { t: 'Marco Legal', s: 'Licencias, ratios y protocolos', c: '#1F2A3A' },
        { t: 'Organigrama', s: 'Roles coordinados y emergencias', c: '#4E7E6C' },
        { t: 'Rincones', s: 'Zonas tranquilas vs. activas seguras', c: '#C25E4A' },
        { t: 'Planeación', s: 'Programa anual y rutina diaria', c: '#D4943A' },
      ],
    },
  };

  const cfg = labels[moduleNumber] ?? labels[1];

  return (
    <div className={wrap}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#C25E4A]">
          {cfg.title}
        </span>
        <span className="font-mono text-[11px] text-[#4E7E6C]">{cfg.tag}</span>
      </div>
      <svg viewBox="0 0 820 148" className="w-full h-auto" role="img" aria-label={cfg.title}>
        <rect x="0" y="0" width="820" height="148" rx="14" fill="#FBF8F3" />
        {cfg.items.map((item, idx) => {
          const x = 20 + idx * 198;
          return (
            <g key={item.t}>
              <rect x={x} y="24" width="180" height="100" rx="12" fill="#FFFFFF" stroke={item.c} strokeWidth="2" />
              <rect x={x} y="24" width="180" height="32" rx="10" fill={item.c} />
              <text x={x + 90} y="45" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">
                {item.t}
              </text>
              <text x={x + 90} y="82" textAnchor="middle" fill="#1F2A3A" fontSize="10.2" fontWeight="600">
                {item.s.slice(0, 26)}
              </text>
              {item.s.length > 26 && (
                <text x={x + 90} y="98" textAnchor="middle" fill="#5D6673" fontSize="9.8">
                  {item.s.slice(26).trim()}
                </text>
              )}
              {idx < 3 && (
                <path
                  d={`M ${x + 183} 74 L ${x + 195} 74 M ${x + 190} 69 L ${x + 195} 74 L ${x + 190} 79`}
                  stroke="#C25E4A"
                  strokeWidth="2.2"
                  fill="none"
                  strokeLinecap="round"
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
