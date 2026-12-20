import React from 'react';

interface Props {
  moduleNumber: number;
}

const Frame: React.FC<{ title: string; subtitle: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => (
  <figure className="rounded-xl border border-[#D4DCDE] bg-[#F5F6F4] overflow-hidden">
    <div className="px-4 py-2.5 border-b border-[#DCE3E5] flex flex-wrap items-baseline justify-between gap-2 bg-[#EBF0EF]">
      <span className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E] font-semibold">
        {title}
      </span>
      <span className="text-[11px] text-[#4C6069]">{subtitle}</span>
    </div>
    <div className="p-3 sm:p-4 bg-white">{children}</div>
  </figure>
);

export const ReparacionPcDiagram: React.FC<Props> = ({ moduleNumber }) => {
  switch (moduleNumber) {
    case 1:
      return (
        <Frame title="Esquema técnico 1.1 · Flujo de datos y seguridad ESD" subtitle="Secuencia obligatoria antes de abrir cualquier equipo">
          <svg viewBox="0 0 760 120" className="w-full h-auto" role="img" aria-label="Flujo de seguridad ESD y energía">
            {[
              { n: '01', t: 'Apagar y desconectar', s: 'Retirar cable AC y USB', c: '#F1F5F4', tc: '#14232E' },
              { n: '02', t: 'Descargar residual', s: 'Botón Power por 10 s', c: '#E6F2F0', tc: '#14232E' },
              { n: '03', t: 'Pulsera ESD', s: 'Sujeta a chasis metálico', c: '#0F766E', tc: '#FFFFFF' },
              { n: '04', t: 'Foto de cables', s: 'Registro previo al desarme', c: '#14232E', tc: '#FFFFFF' },
            ].map((b, i) => (
              <g key={b.n} transform={`translate(${14 + i * 186}, 14)`}>
                <rect width="170" height="90" rx="10" fill={b.c} stroke="#D4DCDE" />
                <text x="14" y="26" fill={i >= 2 ? '#A7F3D0' : '#0F766E'} fontSize="10" fontWeight="700" fontFamily="monospace">PASO {b.n}</text>
                <text x="14" y="51" fill={b.tc} fontSize="13" fontWeight="700">{b.t}</text>
                <text x="14" y="70" fill={i >= 2 ? '#D1DFDF' : '#536872'} fontSize="10.2">{b.s}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case 2:
      return (
        <Frame title="Esquema técnico 2.1 · Pines del Panel Frontal (F_PANEL / JFP1)" subtitle="Distribución estándar de referencia (confirmar en manual de cada placa)">
          <svg viewBox="0 0 760 135" className="w-full h-auto" role="img" aria-label="Diagrama F_PANEL">
            <rect x="24" y="16" width="380" height="102" rx="12" fill="#14232E" />
            <text x="42" y="37" fill="#5EEAD4" fontSize="10" fontWeight="700" fontFamily="monospace">FILA SUPERIOR (1 – 4)</text>
            {[
              { x: 64, lbl: 'PLED +', col: '#0F766E' },
              { x: 138, lbl: 'PLED −', col: '#475569' },
              { x: 212, lbl: 'PWR SW', col: '#B45309' },
              { x: 286, lbl: 'PWR SW', col: '#B45309' },
            ].map((p) => (
              <g key={p.x + p.lbl}>
                <circle cx={p.x} cy="56" r="10" fill={p.col} stroke="#FFFFFF" strokeWidth="1.5" />
                <text x={p.x} y="48" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" opacity="0" />
              </g>
            ))}
            <text x="64" y="59" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="700">+</text>
            <text x="138" y="59" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="700">−</text>
            <text x="249" y="75" textAnchor="middle" fill="#FDE68A" fontSize="8.8" fontWeight="700" fontFamily="monospace">POWER SW</text>
            <text x="101" y="75" textAnchor="middle" fill="#99F6E4" fontSize="8.8" fontWeight="700" fontFamily="monospace">POWER LED</text>

            {[
              { x: 64, col: '#0F766E', t: '+' },
              { x: 138, col: '#475569', t: '−' },
              { x: 212, col: '#0284C7', t: '' },
              { x: 286, col: '#0284C7', t: '' },
              { x: 358, col: '#334155', t: '×' },
            ].map((p) => (
              <g key={p.x + 'b'}>
                <circle cx={p.x} cy="96" r="10" fill={p.col} stroke="#FFFFFF" strokeWidth="1.5" />
                {p.t && <text x={p.x} y="99" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">{p.t}</text>}
              </g>
            ))}
            <text x="101" y="113" textAnchor="middle" fill="#99F6E4" fontSize="8.5" fontFamily="monospace">HDD LED</text>
            <text x="249" y="113" textAnchor="middle" fill="#BAE6FD" fontSize="8.5" fontFamily="monospace">RESET SW</text>
            <text x="358" y="113" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="monospace">NC</text>

            <g transform="translate(430, 26)">
              <text y="0" fill="#0F766E" fontSize="11" fontWeight="700" fontFamily="monospace">REGLAS RÁPIDAS</text>
              <text y="23" fill="#14232E" fontSize="12" fontWeight="600">• POWER SW y RESET SW: sin polaridad</text>
              <text y="45" fill="#14232E" fontSize="12" fontWeight="600">• POWER LED y HDD LED: respetar + y −</text>
              <text y="67" fill="#B45309" fontSize="11.5" fontWeight="600">• Intel LGA: pines en la placa madre</text>
              <text y="87" fill="#4C6069" fontSize="11.5">• AMD AM4: pines en el procesador</text>
            </g>
          </svg>
        </Frame>
      );

    case 3:
      return (
        <Frame title="Esquema técnico 3.1 · Teclas BIOS y Clear CMOS" subtitle="Referencia rápida para laboratorio de mantenimiento">
          <svg viewBox="0 0 760 116" className="w-full h-auto" role="img" aria-label="Teclas de entrada BIOS">
            {[
              { brand: 'Asus / Gigabyte / MSI', key: 'Supr (Del) / F2', sub: 'UEFI Setup' },
              { brand: 'HP Desktop / Laptop', key: 'F10 / Esc', sub: 'Startup Menu' },
              { brand: 'Dell / Lenovo', key: 'F2 / F12', sub: 'Boot Options' },
              { brand: 'Clear CMOS (Reset)', key: 'CR2032 (3–5 min)', sub: 'Sin cable AC' },
            ].map((b, i) => (
              <g key={b.brand} transform={`translate(${14 + i * 186}, 14)`}>
                <rect width="170" height="86" rx="10" fill={i === 3 ? '#FEF3C7' : '#F5F6F4'} stroke={i === 3 ? '#F59E0B' : '#D4DCDE'} />
                <text x="14" y="26" fill={i === 3 ? '#92400E' : '#4C6069'} fontSize="10.2" fontWeight="600">{b.brand}</text>
                <text x="14" y="52" fill="#14232E" fontSize="14" fontWeight="700" fontFamily="monospace">{b.key}</text>
                <text x="14" y="70" fill={i === 3 ? '#B45309' : '#0F766E'} fontSize="10" fontWeight="600">{b.sub}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case 4:
      return (
        <Frame title="Esquema técnico 4.1 · Rangos ATX válidos en tester digital (±5%)" subtitle="Lectura rápida para dictaminar una fuente de poder">
          <svg viewBox="0 0 760 118" className="w-full h-auto" role="img" aria-label="Voltajes ATX tolerancia 5 por ciento">
            {[
              { rail: '+12 V (CPU / GPU)', range: '11.40 – 12.60 V', col: '#0F766E' },
              { rail: '+5 V (USB / SATA)', range: '4.75 – 5.25 V', col: '#0369A1' },
              { rail: '+3.3 V (Placa / RAM)', range: '3.13 – 3.46 V', col: '#B45309' },
              { rail: 'PG (Power Good)', range: '100 – 500 ms', col: '#14232E' },
            ].map((v, i) => (
              <g key={v.rail} transform={`translate(${14 + i * 186}, 14)`}>
                <rect width="170" height="88" rx="10" fill="#FFFFFF" stroke="#D4DCDE" />
                <rect width="170" height="6" rx="3" fill={v.col} />
                <text x="14" y="34" fill="#4C6069" fontSize="10.5" fontWeight="600">{v.rail}</text>
                <text x="14" y="60" fill="#14232E" fontSize="14.5" fontWeight="700" fontFamily="monospace">{v.range}</text>
                <text x="14" y="77" fill="#0F766E" fontSize="9.5">Fuera de rango = reemplazar</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case 5:
      return (
        <Frame title="Esquema técnico 5.1 · Estructura de una memoria USB Multiboot con Ventoy" subtitle="Un solo pendrive reemplaza decenas de discos">
          <svg viewBox="0 0 760 110" className="w-full h-auto" role="img" aria-label="Estructura Ventoy multiboot">
            <rect x="20" y="20" width="720" height="68" rx="12" fill="#F1F5F4" stroke="#14232E" strokeWidth="1.5" />
            <rect x="34" y="32" width="110" height="44" rx="8" fill="#14232E" />
            <text x="89" y="52" textAnchor="middle" fill="#5EEAD4" fontSize="10" fontWeight="700" fontFamily="monospace">VTOYEFI</text>
            <text x="89" y="66" textAnchor="middle" fill="#CBD5E1" fontSize="8.5">Arranque UEFI</text>

            {[
              { x: 158, w: 132, t: 'Win11_24H2.iso', c: '#0F766E' },
              { x: 300, w: 132, t: 'Win10_x64.iso', c: '#0F766E' },
              { x: 442, w: 132, t: 'Ubuntu_Live.iso', c: '#0369A1' },
              { x: 584, w: 142, t: 'Utilidades.iso', c: '#B45309' },
            ].map((iso) => (
              <g key={iso.t}>
                <rect x={iso.x} y="32" width={iso.w} height="44" rx="8" fill={iso.c} />
                <text x={iso.x + iso.w / 2} y="58" textAnchor="middle" fill="#FFFFFF" fontSize="10.2" fontWeight="700" fontFamily="monospace">{iso.t}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case 6:
      return (
        <Frame title="Esquema técnico 6.1 · Esquema recomendado de particiones GPT (UEFI)" subtitle="Separar sistema y datos protege la información del cliente">
          <svg viewBox="0 0 760 110" className="w-full h-auto" role="img" aria-label="Particiones GPT sistema y datos">
            <rect x="20" y="20" width="90" height="68" rx="8" fill="#14232E" />
            <text x="65" y="50" textAnchor="middle" fill="#5EEAD4" fontSize="11" fontWeight="700" fontFamily="monospace">EFI</text>
            <text x="65" y="68" textAnchor="middle" fill="#CBD5E1" fontSize="9">100–300 MB</text>

            <rect x="118" y="20" width="290" height="68" rx="8" fill="#0F766E" />
            <text x="263" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">C: Sistema Windows (NTFS)</text>
            <text x="263" y="69" textAnchor="middle" fill="#CCFBF1" fontSize="10">Programas y controladores</text>

            <rect x="416" y="20" width="244" height="68" rx="8" fill="#E6F2F0" stroke="#0F766E" strokeWidth="1.5" />
            <text x="538" y="49" textAnchor="middle" fill="#14232E" fontSize="14" fontWeight="700">D: DATOS (NTFS)</text>
            <text x="538" y="69" textAnchor="middle" fill="#0F766E" fontSize="10">Documentos y respaldos</text>

            <rect x="668" y="20" width="72" height="68" rx="8" fill="#475569" />
            <text x="704" y="50" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="monospace">RECUP</text>
            <text x="704" y="68" textAnchor="middle" fill="#CBD5E1" fontSize="8.5">~700 MB</text>
          </svg>
        </Frame>
      );

    case 7:
      return (
        <Frame title="Esquema técnico 7.1 · Orden correcto de instalación de drivers" subtitle="Evita conflictos en Administrador de dispositivos">
          <svg viewBox="0 0 760 108" className="w-full h-auto" role="img" aria-label="Orden de drivers">
            {['1. Chipset', '2. Red / Wi-Fi', '3. Video (GPU)', '4. Audio', '5. Periféricos'].map((step, i) => (
              <g key={step} transform={`translate(${14 + i * 149}, 20)`}>
                <rect width="136" height="66" rx="10" fill={i === 0 ? '#14232E' : '#F1F5F4'} stroke={i === 0 ? '#14232E' : '#0F766E'} />
                <text x="68" y="38" textAnchor="middle" fill={i === 0 ? '#FFFFFF' : '#14232E'} fontSize="12" fontWeight="700">{step}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case 8:
      return (
        <Frame title="Esquema técnico 8.1 · Mantenimiento según tipo de almacenamiento" subtitle="Regla de oro para proteger la vida útil de unidades SSD">
          <svg viewBox="0 0 760 116" className="w-full h-auto" role="img" aria-label="HDD desfragmentar vs SSD TRIM">
            <g transform="translate(24, 14)">
              <rect width="340" height="86" rx="12" fill="#FEF3C7" stroke="#F59E0B" />
              <text x="20" y="32" fill="#92400E" fontSize="12" fontWeight="700" fontFamily="monospace">DISCO DURO MECÁNICO (HDD)</text>
              <text x="20" y="56" fill="#14232E" fontSize="14" fontWeight="700">SÍ desfragmentar (dfrgui)</text>
              <text x="20" y="74" fill="#78350F" fontSize="10.2">Agrupa sectores físicos dispersos para lectura más ágil.</text>
            </g>
            <g transform="translate(396, 14)">
              <rect width="340" height="86" rx="12" fill="#E6F2F0" stroke="#0F766E" />
              <text x="20" y="32" fill="#0F766E" fontSize="12" fontWeight="700" fontFamily="monospace">UNIDAD SÓLIDA (SSD / NVMe)</text>
              <text x="20" y="56" fill="#14232E" fontSize="14" fontWeight="700">NO desfragmentar · Usar TRIM</text>
              <text x="20" y="74" fill="#134E4A" fontSize="10.2">Optimización rápida sin desgaste innecesario de celdas flash.</text>
            </g>
          </svg>
        </Frame>
      );

    case 9:
      return (
        <Frame title="Esquema técnico 9.1 · Capas de defensa en Windows" subtitle="Nunca ejecutar dos antivirus residentes al mismo tiempo">
          <svg viewBox="0 0 760 108" className="w-full h-auto" role="img" aria-label="Capas de seguridad informática">
            {[
              { t: '1 Antivirus Activo', s: 'Defender o externo oficial' },
              { t: 'Malwarebytes Free', s: 'Escaneo bajo demanda' },
              { t: 'Navegación segura', s: 'Cero cracks ni USB dudosas' },
              { t: 'Actualizaciones', s: 'Parches de Windows al día' },
            ].map((b, i) => (
              <g key={b.t} transform={`translate(${14 + i * 186}, 16)`}>
                <rect width="170" height="74" rx="10" fill={i === 0 ? '#14232E' : '#F5F6F4'} stroke="#D4DCDE" />
                <text x="14" y="34" fill={i === 0 ? '#5EEAD4' : '#0F766E'} fontSize="12.5" fontWeight="700">{b.t}</text>
                <text x="14" y="54" fill={i === 0 ? '#E2E8F0' : '#4C6069'} fontSize="10.2">{b.s}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case 10:
      return (
        <Frame title="Esquema técnico 10.1 · Árbol rápido: PC enciende pero no da video" subtitle="Diagnóstico de menor a mayor complejidad">
          <svg viewBox="0 0 760 112" className="w-full h-auto" role="img" aria-label="Árbol diagnóstico sin video">
            {['Cable / Monitor', 'Limpiar RAM', 'Probar GPU/HDMI', 'Reset BIOS', 'Tester ATX'].map((t, i) => (
              <g key={t} transform={`translate(${14 + i * 149}, 22)`}>
                <rect width="136" height="66" rx="10" fill={i === 4 ? '#FEF3C7' : '#FFFFFF'} stroke={i === 4 ? '#F59E0B' : '#0F766E'} strokeWidth="1.5" />
                <text x="68" y="30" textAnchor="middle" fill="#0F766E" fontSize="9.5" fontWeight="700" fontFamily="monospace">PASO {i + 1}</text>
                <text x="68" y="49" textAnchor="middle" fill="#14232E" fontSize="11.5" fontWeight="700">{t}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    case 11:
      return (
        <Frame title="Esquema técnico 11.1 · Regla de respaldo 3-2-1" subtitle="Protección profesional de datos antes de formatear">
          <svg viewBox="0 0 760 112" className="w-full h-auto" role="img" aria-label="Regla de respaldo 3 2 1">
            {[
              { big: '3', t: 'Copias totales', s: 'Original + 2 respaldos' },
              { big: '2', t: 'Medios distintos', s: 'Disco interno + SSD/USB externa' },
              { big: '1', t: 'Copia fuera / nube', s: 'Protege ante robo o falla eléctrica' },
            ].map((b, i) => (
              <g key={b.big} transform={`translate(${24 + i * 246}, 14)`}>
                <rect width="222" height="82" rx="12" fill={i === 0 ? '#14232E' : '#F1F5F4'} stroke="#D4DCDE" />
                <text x="26" y="54" fill={i === 0 ? '#5EEAD4' : '#0F766E'} fontSize="34" fontWeight="700" fontFamily="monospace">{b.big}</text>
                <text x="66" y="38" fill={i === 0 ? '#FFFFFF' : '#14232E'} fontSize="13.5" fontWeight="700">{b.t}</text>
                <text x="66" y="57" fill={i === 0 ? '#CBD5E1' : '#4C6069'} fontSize="10">{b.s}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );

    default:
      return (
        <Frame title="Esquema técnico 12.1 · Flujo de atención en un taller profesional" subtitle="Orden firmada, diagnóstico transparente y garantía clara">
          <svg viewBox="0 0 760 110" className="w-full h-auto" role="img" aria-label="Flujo de taller profesional">
            {['1. Recepción', '2. Diagnóstico', '3. Presupuesto', '4. Servicio', '5. Entrega + Garantía'].map((t, i) => (
              <g key={t} transform={`translate(${14 + i * 149}, 22)`}>
                <rect width="136" height="64" rx="10" fill={i === 4 ? '#0F766E' : '#F1F5F4'} stroke="#0F766E" />
                <text x="68" y="37" textAnchor="middle" fill={i === 4 ? '#FFFFFF' : '#14232E'} fontSize="11" fontWeight="700">{t}</text>
              </g>
            ))}
          </svg>
        </Frame>
      );
  }
};
