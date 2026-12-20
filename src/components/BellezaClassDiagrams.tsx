import React from 'react';

interface Props {
  subtopicCode: string;
}

const Frame: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <figure className="rounded-xl border border-[#E9DCD8] bg-[#FCF9F7] overflow-hidden">
    <div className="px-4 py-2.5 border-b border-[#EFE5E2] flex flex-wrap items-baseline justify-between gap-2 bg-[#F7EEEC]/70">
      <span className="font-mono text-[10px] uppercase tracking-wider text-[#A65D57] font-semibold">
        {title}
      </span>
      <span className="text-[11px] text-[#7B6470]">{subtitle}</span>
    </div>
    <div className="p-3 sm:p-4">{children}</div>
  </figure>
);

export const BellezaClassDiagram: React.FC<Props> = ({ subtopicCode }) => {
  switch (subtopicCode) {
    case '1.1':
      return (
        <Frame
          title="Lámina visual 1.1 · Diagnóstico facial"
          subtitle="Identificación rápida de zonas y biotipos cutáneos"
        >
          <svg viewBox="0 0 760 190" className="w-full h-auto" role="img" aria-label="Mapa de biotipos cutáneos">
            {[
              { x: 20, label: 'Piel Seca', note: 'Poros finos · tirantez', fill: '#F7E9E1', zone: 'Todo el rostro opaco' },
              { x: 205, label: 'Piel Grasa', note: 'Brillo y poro dilatado', fill: '#F0DEC5', zone: 'Brillo generalizado' },
              { x: 390, label: 'Piel Mixta', note: 'Zona T grasa + mejillas secas', fill: '#EEDFD8', zone: 'T' },
              { x: 575, label: 'Piel Sensible', note: 'Rojeces y reactividad', fill: '#F5DCD8', zone: 'Rojeces' },
            ].map((item, i) => (
              <g key={item.label} transform={`translate(${item.x}, 10)`}>
                <rect width="165" height="170" rx="14" fill="#FFFFFF" stroke="#E5D8D5" />
                <ellipse cx="82.5" cy="68" rx="34" ry="44" fill={item.fill} stroke="#2D1B2E" strokeWidth="1.6" />
                {i === 2 && (
                  <path d="M58 46 H107 V57 H89 V96 H76 V57 H58 Z" fill="#D9A87D" opacity="0.55" />
                )}
                {i === 1 && (
                  <g fill="#C99A63" opacity="0.45">
                    <circle cx="70" cy="54" r="5" />
                    <circle cx="95" cy="54" r="5" />
                    <circle cx="82.5" cy="70" r="6" />
                    <circle cx="67" cy="80" r="4" />
                    <circle cx="98" cy="80" r="4" />
                  </g>
                )}
                {i === 3 && (
                  <g fill="#C96E67" opacity="0.45">
                    <ellipse cx="64" cy="74" rx="9" ry="6" />
                    <ellipse cx="101" cy="74" rx="9" ry="6" />
                  </g>
                )}
                <path d="M66 56 Q72 52 76 56 M89 56 Q93 52 99 56" fill="none" stroke="#2D1B2E" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M74 88 Q82.5 93 91 88" fill="none" stroke="#A65D57" strokeWidth="1.5" strokeLinecap="round" />
                <text x="82.5" y="132" textAnchor="middle" fill="#2D1B2E" fontSize="13" fontWeight="700">{item.label}</text>
                <text x="82.5" y="150" textAnchor="middle" fill="#7B6470" fontSize="10.2">{item.note}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '1.3':
      return (
        <Frame
          title="Lámina visual 1.3 · Preparación pre-maquillaje"
          subtitle="Tiempo de asentamiento y zonas de primer + corrector"
        >
          <svg viewBox="0 0 760 135" className="w-full h-auto" role="img" aria-label="Secuencia de preparación pre-maquillaje">
            {[
              { step: '01', title: 'Hidratación', sub: 'Crema ligera + bálsamo', wait: 'Esperar 1–2 min', bg: '#F9F1EE' },
              { step: '02', title: 'Primer localizado', sub: 'Matificante solo en zona T', wait: 'A toques suaves', bg: '#F3E5E1' },
              { step: '03', title: 'Pre-corrector', sub: 'Color opuesto en ojera/roje', wait: 'Capa muy fina', bg: '#EEDAD4' },
              { step: '04', title: 'Base fluida', sub: 'Esponja húmeda limpia', wait: 'Sin arrastre', bg: '#2D1B2E' },
            ].map((s, i) => (
              <g key={s.step} transform={`translate(${16 + i * 185}, 14)`}>
                <rect width="166" height="106" rx="14" fill={s.bg} stroke={i === 3 ? '#2D1B2E' : '#E5D8D5'} />
                <text x="16" y="28" fill={i === 3 ? '#E6BDB7' : '#A65D57'} fontSize="11" fontWeight="700" fontFamily="monospace">
                  PASO {s.step}
                </text>
                <text x="16" y="54" fill={i === 3 ? '#FFFFFF' : '#2D1B2E'} fontSize="14.5" fontWeight="700">
                  {s.title}
                </text>
                <text x="16" y="74" fill={i === 3 ? '#E8DCDF' : '#5A424E'} fontSize="10.8">
                  {s.sub}
                </text>
                <text x="16" y="92" fill={i === 3 ? '#E6BDB7' : '#8C7076'} fontSize="9.8" fontFamily="monospace">
                  {s.wait}
                </text>
                {i < 3 && (
                  <path d="M170 53 L180 53 M176 48 L181 53 L176 58" fill="none" stroke="#A65D57" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                )}
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '2.1':
      return (
        <Frame
          title="Lámina visual 2.1 · Neutralización cromática"
          subtitle="Parejas de color opuesto para corregir antes de la base"
        >
          <svg viewBox="0 0 760 120" className="w-full h-auto" role="img" aria-label="Neutralizadores de color">
            {[
              { target: 'Rojeces', tCol: '#C96E67', fix: 'Verde', fCol: '#5E8C6A', desc: 'Granitos o nariz roja' },
              { target: 'Ojera azul', tCol: '#697AA6', fix: 'Durazno', fCol: '#DE8F66', desc: 'Piel clara a media' },
              { target: 'Piel opaca', tCol: '#D6B85A', fix: 'Violeta', fCol: '#927BB3', desc: 'Aporta frescura' },
              { target: 'Mancha fría', tCol: '#7B8A79', fix: 'Salmón', fCol: '#DC928E', desc: 'Unifica ojera oscura' },
            ].map((p, i) => (
              <g key={p.target} transform={`translate(${14 + i * 186}, 12)`}>
                <rect width="170" height="96" rx="14" fill="#FFFFFF" stroke="#E5D8D5" />
                <circle cx="42" cy="40" r="18" fill={p.tCol} stroke="#2D1B2E" strokeWidth="1" />
                <path d="M68 40 H98 M92 34 L99 40 L92 46" fill="none" stroke="#A65D57" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="126" cy="40" r="18" fill={p.fCol} stroke="#2D1B2E" strokeWidth="1" />
                <text x="42" y="72" textAnchor="middle" fill="#5A424E" fontSize="10" fontWeight="600">{p.target}</text>
                <text x="126" y="72" textAnchor="middle" fill="#2D1B2E" fontSize="10" fontWeight="700">{p.fix}</text>
                <text x="85" y="88" textAnchor="middle" fill="#8C7076" fontSize="9.4">{p.desc}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '2.3':
      return (
        <Frame
          title="Lámina visual 2.3 · Técnica sándwich de fijación"
          subtitle="Maquillaje social de 8 a 12 h sin efecto blanco en flash"
        >
          <svg viewBox="0 0 760 120" className="w-full h-auto" role="img" aria-label="Capas de fijación para eventos">
            {[
              { lbl: '1. Bruma preparadora', c: '#F8EFEA', t: '#2D1B2E' },
              { lbl: '2. Base + contorno en crema', c: '#EED8CF', t: '#2D1B2E' },
              { lbl: '3. Polvo microfino (sin sílice)', c: '#E4C2B7', t: '#2D1B2E' },
              { lbl: '4. Rubor / bronceador en polvo', c: '#A65D57', t: '#FFFFFF' },
              { lbl: '5. Bruma fijadora waterproof', c: '#2D1B2E', t: '#FFFFFF' },
            ].map((b, i) => (
              <g key={b.lbl} transform={`translate(${12 + i * 149}, 22)`}>
                <rect width="138" height="70" rx="12" fill={b.c} stroke={i < 3 ? '#E0CBC4' : b.c} />
                <text x="69" y="33" textAnchor="middle" fill={b.t} fontSize="10.4" fontWeight="700">
                  {b.lbl.split(' ').slice(0, 2).join(' ')}
                </text>
                <text x="69" y="50" textAnchor="middle" fill={b.t} fontSize="10" opacity="0.9">
                  {b.lbl.split(' ').slice(2).join(' ')}
                </text>
                {i < 4 && (
                  <path d="M140 35 H147" stroke="#A65D57" strokeWidth="2.5" strokeLinecap="round" />
                )}
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '2.4':
      return (
        <Frame
          title="Lámina visual 2.4 · Guía rápida de tendencia"
          subtitle="Eyeliner flotante con ojo abierto y overlining sutil"
        >
          <svg viewBox="0 0 760 150" className="w-full h-auto" role="img" aria-label="Overlining y delineado flotante">
            <g transform="translate(26, 12)">
              <rect width="340" height="126" rx="14" fill="#FFFFFF" stroke="#E5D8D5" />
              <path d="M55 72 Q125 32 205 70 Q130 92 55 72 Z" fill="#FCF5F2" stroke="#2D1B2E" strokeWidth="2" />
              <circle cx="132" cy="63" r="16" fill="#6F4C46" />
              <circle cx="132" cy="63" r="7" fill="#2D1B2E" />
              <path d="M62 48 Q128 18 228 42" fill="none" stroke="#A65D57" strokeWidth="4" strokeLinecap="round" />
              <path d="M168 68 L220 55" fill="none" stroke="#A65D57" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="88" cy="39" r="3" fill="#2D1B2E" />
              <circle cx="145" cy="29" r="3" fill="#2D1B2E" />
              <circle cx="226" cy="42" r="3" fill="#2D1B2E" />
              <text x="246" y="47" fill="#A65D57" fontSize="10.5" fontWeight="700">Puntos guía</text>
              <text x="246" y="63" fill="#6B5662" fontSize="9.8">Ojo abierto</text>
              <text x="246" y="77" fill="#6B5662" fontSize="9.8">mirando al frente</text>
              <text x="170" y="110" textAnchor="middle" fill="#2D1B2E" fontSize="12" fontWeight="700">Eyeliner Flotante</text>
            </g>
            <g transform="translate(394, 12)">
              <rect width="340" height="126" rx="14" fill="#FFFFFF" stroke="#E5D8D5" />
              <path d="M72 64 Q130 34 154 46 Q170 52 186 46 Q210 34 268 64 Q220 96 170 94 Q120 96 72 64 Z" fill="#E3B3AB" stroke="#9A534E" strokeWidth="2" />
              <path d="M72 64 Q170 72 268 64" fill="none" stroke="#6E3634" strokeWidth="1.5" />
              <path d="M138 38 Q170 46 202 38" fill="none" stroke="#2D1B2E" strokeWidth="2" strokeDasharray="4 3" />
              <path d="M136 96 Q170 100 204 96" fill="none" stroke="#2D1B2E" strokeWidth="2" strokeDasharray="4 3" />
              <text x="170" y="27" textAnchor="middle" fill="#A65D57" fontSize="10" fontWeight="700">+1 mm solo en arco de Cupido</text>
              <text x="170" y="114" textAnchor="middle" fill="#2D1B2E" fontSize="12" fontWeight="700">Overlining Sutil (respetar comisuras)</text>
            </g>
          </svg>
        </Frame>
      );

    case '3.1':
      return (
        <Frame
          title="Lámina visual 3.1 · Mapeo arquitectónico de ceja"
          subtitle="Las 3 líneas guía siempre nacen desde la aleta nasal"
        >
          <svg viewBox="0 0 760 175" className="w-full h-auto" role="img" aria-label="Mapeo de ceja inicio arco final">
            <rect x="20" y="12" width="720" height="150" rx="14" fill="#FFFFFF" stroke="#E5D8D5" />
            <g transform="translate(80, 12)">
              {/* Nose & eye */}
              <path d="M150 132 Q158 112 162 88" fill="none" stroke="#8C7076" strokeWidth="2" />
              <path d="M132 130 Q145 140 162 132 Q178 140 192 130" fill="none" stroke="#8C7076" strokeWidth="2" />
              <path d="M192 84 Q240 62 292 84 Q242 100 192 84 Z" fill="#FCF5F2" stroke="#2D1B2E" strokeWidth="2" />
              <circle cx="242" cy="82" r="14" fill="#7A5650" />
              <circle cx="242" cy="82" r="6" fill="#2D1B2E" />
              {/* Brow */}
              <path d="M188 48 Q242 24 316 54 Q256 38 190 56 Z" fill="#3D2638" />
              {/* Guide lines */}
              <line x1="184" y1="132" x2="190" y2="20" stroke="#A65D57" strokeWidth="1.8" strokeDasharray="5 4" />
              <line x1="184" y1="132" x2="262" y2="18" stroke="#A65D57" strokeWidth="1.8" strokeDasharray="5 4" />
              <line x1="184" y1="132" x2="322" y2="40" stroke="#A65D57" strokeWidth="1.8" strokeDasharray="5 4" />
              <circle cx="189" cy="48" r="5" fill="#A65D57" />
              <circle cx="256" cy="34" r="5" fill="#A65D57" />
              <circle cx="315" cy="53" r="5" fill="#A65D57" />
              <text x="190" y="14" textAnchor="middle" fill="#2D1B2E" fontSize="11" fontWeight="700">1. Inicio</text>
              <text x="266" y="14" textAnchor="middle" fill="#2D1B2E" fontSize="11" fontWeight="700">2. Arco</text>
              <text x="338" y="34" fill="#2D1B2E" fontSize="11" fontWeight="700">3. Final</text>
            </g>
            <g transform="translate(465, 36)">
              <text y="0" fill="#A65D57" fontSize="11" fontWeight="700" fontFamily="monospace">ORDEN DE MEDICIÓN</text>
              <text y="24" fill="#2D1B2E" fontSize="12" fontWeight="600">1. Inicio: aleta nasal → lagrimal</text>
              <text y="48" fill="#2D1B2E" fontSize="12" fontWeight="600">2. Arco: aleta → borde ext. del iris</text>
              <text y="72" fill="#2D1B2E" fontSize="12" fontWeight="600">3. Final: aleta → esquina ext. ojo</text>
              <text y="99" fill="#7B6470" fontSize="10.5">Validar siempre en espejo antes de depilar.</text>
            </g>
          </svg>
        </Frame>
      );

    case '3.2':
      return (
        <Frame
          title="Lámina visual 3.2 · Laminado e introducción a microblading"
          subtitle="Tiempos de control y regla escolar de práctica en piel sintética"
        >
          <svg viewBox="0 0 760 120" className="w-full h-auto" role="img" aria-label="Pasos laminado de ceja">
            {[
              { tag: 'PASO 1', t: 'Alisante', s: '3 – 6 min según grosor', bg: '#F9F1EE' },
              { tag: 'PASO 2', t: 'Neutralizante', s: 'Fija dirección del vello', bg: '#F3E5E1' },
              { tag: 'PASO 3', t: 'Nutrición', s: 'Keratina sin mojar 24 h', bg: '#EEDAD4' },
              { tag: 'LÁTEX', t: 'Microblading', s: 'Solo práctica sintética', bg: '#2D1B2E' },
            ].map((b, i) => (
              <g key={b.tag} transform={`translate(${16 + i * 185}, 14)`}>
                <rect width="166" height="90" rx="14" fill={b.bg} stroke={i === 3 ? '#2D1B2E' : '#E5D8D5'} />
                <text x="16" y="27" fill={i === 3 ? '#E6BDB7' : '#A65D57'} fontSize="10.5" fontWeight="700" fontFamily="monospace">{b.tag}</text>
                <text x="16" y="53" fill={i === 3 ? '#FFFFFF' : '#2D1B2E'} fontSize="15" fontWeight="700">{b.t}</text>
                <text x="16" y="73" fill={i === 3 ? '#E8DCDF' : '#5A424E'} fontSize="10.5">{b.s}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '4.1':
      return (
        <Frame
          title="Lámina visual 4.1 · Ciclo de bioseguridad e higiene"
          subtitle="Diferencia entre limpiar, desinfectar y esterilizar instrumental metálico"
        >
          <svg viewBox="0 0 760 116" className="w-full h-auto" role="img" aria-label="Ciclo de esterilización de uñas">
            {[
              { n: '1', t: 'Lavar', s: 'Agua + jabón enzimático' },
              { n: '2', t: 'Desinfectar', s: 'Solución profesional' },
              { n: '3', t: 'Secar y empacar', s: 'Bolsa individual sellada' },
              { n: '4', t: 'Esterilizar', s: 'Autoclave / calor seco' },
            ].map((c, i) => (
              <g key={c.n} transform={`translate(${16 + i * 185}, 14)`}>
                <rect width="166" height="86" rx="14" fill="#FFFFFF" stroke="#E5D8D5" />
                <circle cx="30" cy="43" r="16" fill={i === 3 ? '#A65D57' : '#2D1B2E'} />
                <text x="30" y="48" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="700" fontFamily="monospace">{c.n}</text>
                <text x="58" y="39" fill="#2D1B2E" fontSize="13.5" fontWeight="700">{c.t}</text>
                <text x="58" y="57" fill="#6B5662" fontSize="10">{c.s}</text>
                {i < 3 && (
                  <path d="M170 43 H180 M176 38 L181 43 L176 48" fill="none" stroke="#A65D57" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                )}
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '4.2':
      return (
        <Frame
          title="Lámina visual 4.2 · Protocolo clásico de manos y pies"
          subtitle="Regla clave en pedicura: corte siempre recto"
        >
          <svg viewBox="0 0 760 112" className="w-full h-auto" role="img" aria-label="Pasos manicura y pedicura tradicional">
            {[
              '1. Limar (1 dirección)',
              '2. Ablandar cutícula',
              '3. Retirar exceso',
              '4. Exfoliar e hidratar',
              '5. Base + 2 capas + top',
            ].map((label, i) => (
              <g key={label} transform={`translate(${12 + i * 149}, 16)`}>
                <rect width="138" height="76" rx="12" fill={i === 4 ? '#2D1B2E' : '#F6EBE8'} stroke={i === 4 ? '#2D1B2E' : '#E5D8D5'} />
                <text x="69" y="36" textAnchor="middle" fill={i === 4 ? '#FFFFFF' : '#2D1B2E'} fontSize="10.6" fontWeight="700">
                  {label.split(' ').slice(0, 2).join(' ')}
                </text>
                <text x="69" y="54" textAnchor="middle" fill={i === 4 ? '#E6BDB7' : '#6B5662'} fontSize="9.8">
                  {label.split(' ').slice(2).join(' ')}
                </text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '4.3':
      return (
        <Frame
          title="Lámina visual 4.3 · Retiro seguro del gel semipermanente"
          subtitle="Nunca arrancar ni raspar la lámina natural"
        >
          <svg viewBox="0 0 760 116" className="w-full h-auto" role="img" aria-label="Retiro seguro de gel">
            {[
              { n: '1', t: 'Romper brillo', s: 'Lima 180 suave en top coat' },
              { n: '2', t: 'Envolver', s: 'Algodón + acetona + aluminio' },
              { n: '3', t: 'Reposar', s: 'Esperar 10 – 15 minutos' },
              { n: '4', t: 'Nutrir', s: 'Empujar suave + aceite' },
            ].map((c, i) => (
              <g key={c.n} transform={`translate(${16 + i * 185}, 14)`}>
                <rect width="166" height="86" rx="14" fill="#FFFFFF" stroke="#E5D8D5" />
                <text x="16" y="28" fill="#A65D57" fontSize="10.5" fontWeight="700" fontFamily="monospace">RETIRO {c.n}</text>
                <text x="16" y="52" fill="#2D1B2E" fontSize="14" fontWeight="700">{c.t}</text>
                <text x="16" y="70" fill="#6B5662" fontSize="10.2">{c.s}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '5.1':
      return (
        <Frame
          title="Lámina visual 5.1 · Partición en 4 cuadrantes y calor seguro"
          subtitle="Organización profesional antes de cortar o secar"
        >
          <svg viewBox="0 0 760 140" className="w-full h-auto" role="img" aria-label="4 cuadrantes de corte">
            <g transform="translate(80, 12)">
              <circle cx="80" cy="58" r="50" fill="#F6EBE8" stroke="#2D1B2E" strokeWidth="2" />
              <line x1="80" y1="8" x2="80" y2="108" stroke="#A65D57" strokeWidth="2.2" strokeDasharray="5 4" />
              <line x1="30" y1="58" x2="130" y2="58" stroke="#A65D57" strokeWidth="2.2" strokeDasharray="5 4" />
              <text x="54" y="42" textAnchor="middle" fill="#2D1B2E" fontSize="13" fontWeight="700">1</text>
              <text x="106" y="42" textAnchor="middle" fill="#2D1B2E" fontSize="13" fontWeight="700">2</text>
              <text x="54" y="82" textAnchor="middle" fill="#2D1B2E" fontSize="13" fontWeight="700">3</text>
              <text x="106" y="82" textAnchor="middle" fill="#2D1B2E" fontSize="13" fontWeight="700">4</text>
              <text x="160" y="46" fill="#2D1B2E" fontSize="12" fontWeight="700">Vista superior de la cabeza</text>
              <text x="160" y="66" fill="#6B5662" fontSize="10.8">Línea central + de oreja a oreja</text>
              <text x="160" y="84" fill="#A65D57" fontSize="10.5" fontWeight="600">Secadora a 10–15 cm + protector térmico</text>
            </g>
            <g transform="translate(500, 26)">
              <rect width="230" height="84" rx="14" fill="#2D1B2E" />
              <text x="18" y="30" fill="#E6BDB7" fontSize="10" fontWeight="700" fontFamily="monospace">REGLA DE TEMPERATURA</text>
              <text x="18" y="52" fill="#FFFFFF" fontSize="12" fontWeight="600">Fino / dañado: 150–170 °C</text>
              <text x="18" y="70" fill="#E8DCDF" fontSize="12" fontWeight="600">Medio / grueso: 180–200 °C</text>
            </g>
          </svg>
        </Frame>
      );

    case '5.2b':
      return (
        <Frame
          title="Lámina visual 5.2b · Comparativa de siluetas en tendencia"
          subtitle="Diferencia visual entre corte mariposa, shaggy y wolf cut"
        >
          <svg viewBox="0 0 760 155" className="w-full h-auto" role="img" aria-label="Siluetas mariposa shaggy wolf cut">
            {[
              { name: 'Corte Mariposa', desc: 'Capas largas atrás + marco en barbilla', path: 'M80 28 Q50 56 46 112 Q65 92 78 106 Q112 92 114 112 Q110 56 80 28 Z' },
              { name: 'Shaggy', desc: 'Coronilla ligera + fleco cortina', path: 'M80 26 Q52 46 42 92 Q66 84 80 100 Q94 84 118 92 Q108 46 80 26 Z' },
              { name: 'Wolf Cut', desc: 'Volumen arriba + puntas desfiladas', path: 'M80 22 Q44 40 36 98 Q62 82 80 110 Q98 82 124 98 Q116 40 80 22 Z' },
            ].map((c, i) => (
              <g key={c.name} transform={`translate(${24 + i * 242}, 10)`}>
                <rect width="224" height="134" rx="14" fill="#FFFFFF" stroke="#E5D8D5" />
                <g transform="translate(32, -8)">
                  <path d={c.path} fill="#6E4E4A" opacity="0.88" />
                  <circle cx="80" cy="54" r="14" fill="#F9EDE8" />
                </g>
                <text x="112" y="106" textAnchor="middle" fill="#2D1B2E" fontSize="13" fontWeight="700">{c.name}</text>
                <text x="112" y="123" textAnchor="middle" fill="#7B6470" fontSize="9.8">{c.desc}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '5.3':
      return (
        <Frame
          title="Lámina visual 5.3 · Alturas de degradado (Fade)"
          subtitle="Dónde se marca la primera línea guía en barbería"
        >
          <svg viewBox="0 0 760 135" className="w-full h-auto" role="img" aria-label="Comparativa Low Mid High Fade">
            {[
              { name: 'Low Fade (Bajo)', lineY: 74, note: 'Cerca de la oreja y nuca' },
              { name: 'Mid Fade (Medio)', lineY: 54, note: 'A la altura de la sien' },
              { name: 'High Fade (Alto)', lineY: 36, note: 'Mayor contraste superior' },
            ].map((f, i) => (
              <g key={f.name} transform={`translate(${22 + i * 246}, 12)`}>
                <rect width="226" height="110" rx="14" fill="#FFFFFF" stroke="#E5D8D5" />
                <path d="M55 88 L55 44 Q55 18 82 18 Q106 18 106 46 L106 88 Z" fill="#5A403C" />
                <rect x="55" y={f.lineY} width="51" height={88 - f.lineY} fill="#EEDFD8" opacity="0.92" />
                <line x1="48" y1={f.lineY} x2="114" y2={f.lineY} stroke="#A65D57" strokeWidth="2.2" strokeDasharray="4 3" />
                <text x="124" y="48" fill="#2D1B2E" fontSize="12.2" fontWeight="700">{f.name}</text>
                <text x="124" y="66" fill="#6B5662" fontSize="10">{f.note}</text>
                <text x="124" y="84" fill="#A65D57" fontSize="9.8" fontFamily="monospace">C-motion suave</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '5.4':
      return (
        <Frame
          title="Lámina visual 5.4 · Anclaje profesional para recogidos"
          subtitle="Cómo lograr ondas y peinados de novia duraderos toda la noche"
        >
          <svg viewBox="0 0 760 112" className="w-full h-auto" role="img" aria-label="Pasos fijación recogido">
            {[
              { tag: 'PASO 1', t: 'Textura + raíz', s: 'Mousse y secado' },
              { tag: 'PASO 2', t: 'Enfriar rizo', s: 'Pin curls con pinza' },
              { tag: 'PASO 3', t: 'Base oculta', s: 'Pasadores en cruz (X)' },
              { tag: 'PASO 4', t: 'Pulido final', s: 'Laca ligera anti-frizz' },
            ].map((c, i) => (
              <g key={c.tag} transform={`translate(${16 + i * 185}, 14)`}>
                <rect width="166" height="82" rx="14" fill={i === 2 ? '#2D1B2E' : '#F6EBE8'} stroke={i === 2 ? '#2D1B2E' : '#E5D8D5'} />
                <text x="16" y="26" fill={i === 2 ? '#E6BDB7' : '#A65D57'} fontSize="10" fontWeight="700" fontFamily="monospace">{c.tag}</text>
                <text x="16" y="49" fill={i === 2 ? '#FFFFFF' : '#2D1B2E'} fontSize="13.5" fontWeight="700">{c.t}</text>
                <text x="16" y="67" fill={i === 2 ? '#E8DCDF' : '#6B5662'} fontSize="10">{c.s}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '6.1':
      return (
        <Frame
          title="Lámina visual 6.1 · Escala de alturas de tono (1 al 10)"
          subtitle="Nomenclatura internacional antes del punto decimal"
        >
          <svg viewBox="0 0 760 108" className="w-full h-auto" role="img" aria-label="Escala tonos cabello 1 a 10">
            {[
              { n: '1', name: 'Negro', col: '#181416', t: '#FFFFFF' },
              { n: '2', name: 'Moreno', col: '#2A1F1D', t: '#FFFFFF' },
              { n: '3', name: 'Cast. Osc.', col: '#3B2822', t: '#FFFFFF' },
              { n: '4', name: 'Cast. Med.', col: '#4F342A', t: '#FFFFFF' },
              { n: '5', name: 'Cast. Claro', col: '#694432', t: '#FFFFFF' },
              { n: '6', name: 'Rubio Osc.', col: '#84593C', t: '#FFFFFF' },
              { n: '7', name: 'Rubio Med.', col: '#A4764C', t: '#FFFFFF' },
              { n: '8', name: 'Rubio Claro', col: '#C39A67', t: '#2D1B2E' },
              { n: '9', name: 'Muy Claro', col: '#DEC18D', t: '#2D1B2E' },
              { n: '10', name: 'Platino', col: '#F2E5C4', t: '#2D1B2E' },
            ].map((tone, i) => (
              <g key={tone.n} transform={`translate(${10 + i * 74}, 12)`}>
                <rect width="68" height="82" rx="10" fill={tone.col} stroke="#DFD0CC" />
                <text x="34" y="39" textAnchor="middle" fill={tone.t} fontSize="18" fontWeight="700" fontFamily="monospace">{tone.n}</text>
                <text x="34" y="64" textAnchor="middle" fill={tone.t} fontSize="9.2" fontWeight="600">{tone.name}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '6.2a':
      return (
        <Frame
          title="Lámina visual 6.2a · Retoque de raíz vs tinte global"
          subtitle="El calor del cuero cabelludo acelera el aclarado en los primeros 2 cm"
        >
          <svg viewBox="0 0 760 112" className="w-full h-auto" role="img" aria-label="Aplicación raíz medios y puntas">
            {[
              { tag: 'ZONA 1', t: 'Raíz (1–2 cm)', s: 'Cobertura de cana / crecimiento', col: '#2D1B2E', tx: '#FFFFFF' },
              { tag: 'ZONA 2', t: 'Medios', s: 'Secciones finas de 1 cm', col: '#A65D57', tx: '#FFFFFF' },
              { tag: 'ZONA 3', t: 'Puntas', s: 'Refrescar solo al final (5–10 min)', col: '#F6EBE8', tx: '#2D1B2E' },
            ].map((z, i) => (
              <g key={z.tag} transform={`translate(${18 + i * 246}, 14)`}>
                <rect width="228" height="82" rx="14" fill={z.col} stroke="#E5D8D5" />
                <text x="18" y="27" fill={i === 2 ? '#A65D57' : '#E6BDB7'} fontSize="10" fontWeight="700" fontFamily="monospace">{z.tag}</text>
                <text x="18" y="50" fill={z.tx} fontSize="14.5" fontWeight="700">{z.t}</text>
                <text x="18" y="68" fill={i === 2 ? '#6B5662' : '#F4EAE7'} fontSize="10.4">{z.s}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '6.3':
      return (
        <Frame
          title="Lámina visual 6.3 · Seguridad en decoloración"
          subtitle="Prueba de mechón obligatoria antes de cualquier cambio global"
        >
          <svg viewBox="0 0 760 112" className="w-full h-auto" role="img" aria-label="Seguridad decoloración">
            {[
              { t: '1. Revisar historial', s: 'Tintes negros, henna o alisados', bg: '#F9F1EE' },
              { t: '2. Prueba de mechón', s: 'Evaluar elasticidad en húmedo', bg: '#F3E5E1' },
              { t: '3. Revisar cada 10 min', s: 'Si calienta o estira, enjuagar', bg: '#FDF0EE' },
              { t: '4. Matizar opuesto', s: '5–15 min con vigilancia visual', bg: '#2D1B2E' },
            ].map((b, i) => (
              <g key={b.t} transform={`translate(${16 + i * 185}, 14)`}>
                <rect width="166" height="82" rx="14" fill={b.bg} stroke={i === 2 ? '#D99E98' : i === 3 ? '#2D1B2E' : '#E5D8D5'} />
                <text x="16" y="34" fill={i === 3 ? '#FFFFFF' : '#2D1B2E'} fontSize="12.5" fontWeight="700">{b.t}</text>
                <text x="16" y="56" fill={i === 3 ? '#E6BDB7' : '#6B5662'} fontSize="10">{b.s}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case '6.4':
      return (
        <Frame
          title="Lámina visual 6.4 · Triángulo de salud capilar"
          subtitle="Diagnóstico de qué necesita el cabello antes de elegir tratamiento"
        >
          <svg viewBox="0 0 760 120" className="w-full h-auto" role="img" aria-label="Hidratación nutrición reconstrucción">
            {[
              { t: 'Hidratación', sub: 'Devuelve agua y brillo', ex: 'Aloe · pantenol · ácido hialurónico', bg: '#EDF3F1', accent: '#4C7A68' },
              { t: 'Nutrición', sub: 'Sella lípidos y controla frizz', ex: 'Aceite de argán · manteca de karité', bg: '#FAF0E6', accent: '#A66F41' },
              { t: 'Reconstrucción', sub: 'Repara fibra procesada', ex: 'Proteínas · queratina · aminoácidos', bg: '#F6EBE8', accent: '#A65D57' },
            ].map((c, i) => (
              <g key={c.t} transform={`translate(${20 + i * 246}, 14)`}>
                <rect width="226" height="90" rx="14" fill={c.bg} stroke="#E5D8D5" />
                <text x="18" y="30" fill={c.accent} fontSize="14.5" fontWeight="700">{c.t}</text>
                <text x="18" y="51" fill="#2D1B2E" fontSize="11.2" fontWeight="600">{c.sub}</text>
                <text x="18" y="72" fill="#6B5662" fontSize="10">{c.ex}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    default:
      return null;
  }
};
