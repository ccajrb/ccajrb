import React from 'react';

interface Props {
  moduleNumber: number;
}

export const AsistenteContableDiagram: React.FC<Props> = ({ moduleNumber }) => {
  const wrapClass =
    'w-full rounded-2xl border border-[#D8E0DC] bg-white p-4 sm:p-5 shadow-sm overflow-hidden';

  switch (moduleNumber) {
    case 1:
      return (
        <div className={wrapClass}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
              Diagrama del Módulo 1 · Ecosistema Digital y Ciclo Automatizado
            </span>
            <span className="font-mono text-[11px] text-[#465A56]">NIF · SAT · XML · Nube</span>
          </div>
          <svg viewBox="0 0 820 200" className="w-full h-auto" role="img" aria-label="Ciclo contable digital">
            <rect x="0" y="0" width="820" height="200" rx="14" fill="#F7F6F2" />
            {[
              { x: 24, title: '1. CFDI / XML', sub: 'Comprobante 4.0', foot: 'UUID · PUE / PPD', c: '#0F766E' },
              { x: 186, title: '2. Nube Segura', sub: 'Drive / Dropbox', foot: '2FA · Regla 3-2-1', c: '#102A26' },
              { x: 348, title: '3. Partida Doble', sub: 'Software Contable', foot: 'Debe = Haber', c: '#B7791F' },
              { x: 510, title: '4. Conciliación', sub: 'Banco vs Auxiliar', foot: 'CSV / Ajustes', c: '#0F766E' },
              { x: 672, title: '5. Análisis', sub: 'Asesor Estratégico', foot: 'NIF · Decisiones', c: '#102A26' },
            ].map((box, idx) => (
              <g key={box.title}>
                <rect x={box.x} y="42" width="128" height="114" rx="12" fill="#FFFFFF" stroke={box.c} strokeWidth="2" />
                <rect x={box.x} y="42" width="128" height="30" rx="10" fill={box.c} />
                <text x={box.x + 64} y="62" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
                  {box.title}
                </text>
                <text x={box.x + 64} y="102" textAnchor="middle" fill="#102A26" fontSize="12" fontWeight="700">
                  {box.sub}
                </text>
                <text x={box.x + 64} y="128" textAnchor="middle" fill="#465A56" fontSize="10.5" fontFamily="monospace">
                  {box.foot}
                </text>
                {idx < 4 && (
                  <path
                    d={`M ${box.x + 132} 99 L ${box.x + 158} 99 M ${box.x + 151} 92 L ${box.x + 158} 99 L ${box.x + 151} 106`}
                    stroke="#B7791F"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                  />
                )}
              </g>
            ))}
            <text x="410" y="182" textAnchor="middle" fill="#465A56" fontSize="11" fontWeight="600">
              Ecuación contable base: ACTIVO = PASIVO + CAPITAL  ·  Cada XML alimenta pólizas trazables y conciliables
            </text>
          </svg>
        </div>
      );

    case 2:
      return (
        <div className={wrapClass}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
              Diagrama del Módulo 2 · Flujo en Software y Contabilidad Electrónica
            </span>
            <span className="font-mono text-[11px] text-[#465A56]">Anexo 24 · Buzón Tributario</span>
          </div>
          <svg viewBox="0 0 820 210" className="w-full h-auto" role="img" aria-label="Flujo de software contable y SAT">
            <rect x="0" y="0" width="820" height="210" rx="14" fill="#F7F6F2" />
            <rect x="28" y="28" width="180" height="154" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2" />
            <text x="118" y="54" textAnchor="middle" fill="#0F766E" fontSize="12" fontWeight="800">CONFIGURACIÓN</text>
            <text x="44" y="84" fill="#102A26" fontSize="11">• Alta RFC y Régimen</text>
            <text x="44" y="108" fill="#102A26" fontSize="11">• Catálogo Agrupador SAT</text>
            <text x="44" y="132" fill="#102A26" fontSize="11">• Cuentas Puente IVA</text>
            <text x="44" y="156" fill="#102A26" fontSize="11">• Folios y Periodos 2027</text>

            <path d="M214 105 L246 105 M239 98 L246 105 L239 112" stroke="#B7791F" strokeWidth="2.5" fill="none" />

            <rect x="252" y="28" width="248" height="154" rx="12" fill="#102A26" />
            <text x="376" y="54" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="800">MOTOR CONTABLE DIGITAL</text>
            <rect x="272" y="70" width="208" height="30" rx="6" fill="#1C453E" />
            <text x="376" y="90" textAnchor="middle" fill="#FFFFFF" fontSize="11">Pólizas masivas desde XML (ADD)</text>
            <rect x="272" y="108" width="208" height="30" rx="6" fill="#1C453E" />
            <text x="376" y="128" textAnchor="middle" fill="#FFFFFF" fontSize="11">Antigüedad de saldos y carteras</text>
            <rect x="272" y="146" width="208" height="24" rx="6" fill="#0F766E" />
            <text x="376" y="162" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">ZIP Anexo 24 · Catálogo + Balanza</text>

            <path d="M506 105 L538 105 M531 98 L538 105 L531 112" stroke="#B7791F" strokeWidth="2.5" fill="none" />

            <rect x="544" y="28" width="248" height="154" rx="12" fill="#FFFFFF" stroke="#B7791F" strokeWidth="2" />
            <text x="668" y="54" textAnchor="middle" fill="#B7791F" fontSize="12" fontWeight="800">CUMPLIMIENTO SAT</text>
            <rect x="564" y="70" width="208" height="30" rx="6" fill="#FEF3C7" />
            <text x="668" y="90" textAnchor="middle" fill="#102A26" fontSize="11" fontWeight="600">Declaraciones Mensuales / Anuales</text>
            <rect x="564" y="108" width="208" height="30" rx="6" fill="#E6F4F1" />
            <text x="668" y="128" textAnchor="middle" fill="#102A26" fontSize="11" fontWeight="600">Opinión de Cumplimiento 32-D</text>
            <rect x="564" y="146" width="208" height="24" rx="6" fill="#F1F5F9" />
            <text x="668" y="162" textAnchor="middle" fill="#465A56" fontSize="10.5" fontWeight="600">Buzón Tributario · Monitoreo Semanal</text>
          </svg>
        </div>
      );

    case 3:
      return (
        <div className={wrapClass}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
              Diagrama del Módulo 3 · Arquitectura de Activos, Costos y Nómina
            </span>
            <span className="font-mono text-[11px] text-[#465A56]">PEPS · INPC · IMSS · PTU</span>
          </div>
          <svg viewBox="0 0 820 200" className="w-full h-auto" role="img" aria-label="Gestión de activos y pasivos">
            <rect x="0" y="0" width="820" height="200" rx="14" fill="#F7F6F2" />
            <rect x="26" y="24" width="372" height="152" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2" />
            <rect x="26" y="24" width="372" height="32" rx="10" fill="#0F766E" />
            <text x="212" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">ACTIVOS Y CONTROL DE COSTOS</text>
            {[
              ['CxC & REP', 'Cobranza digital y complemento de pago'],
              ['Inventarios', 'Valuación PEPS vs Costo Promedio (NIF C-4)'],
              ['Activo Fijo', 'Depreciación contable y fiscal con INPC'],
              ['Centros Costo', 'Gastos por departamento / proyecto'],
            ].map(([k, v], i) => (
              <g key={k}>
                <rect x="44" y={68 + i * 26} width="96" height="20" rx="4" fill="#E6F4F1" />
                <text x="92" y={82 + i * 26} textAnchor="middle" fill="#0F766E" fontSize="10.5" fontWeight="700">{k}</text>
                <text x="150" y={82 + i * 26} fill="#102A26" fontSize="11">{v}</text>
              </g>
            ))}

            <rect x="422" y="24" width="372" height="152" rx="12" fill="#FFFFFF" stroke="#102A26" strokeWidth="2" />
            <rect x="422" y="24" width="372" height="32" rx="10" fill="#102A26" />
            <text x="608" y="45" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="800">PASIVOS, NÓMINA Y CAPITAL</text>
            {[
              ['CxP Tesorería', 'Programación semanal y anti-duplicados'],
              ['Nómina 1.2', 'Sueldos, SBC, ISR retenido y timbrado'],
              ['Seguridad Soc.', 'Cuotas IMSS, INFONAVIT y RCV en software'],
              ['Fiscal / PTU', 'Exentos 47%/53%, ISN y utilidades'],
            ].map(([k, v], i) => (
              <g key={k}>
                <rect x="440" y={68 + i * 26} width="96" height="20" rx="4" fill="#FEF3C7" />
                <text x="488" y={82 + i * 26} textAnchor="middle" fill="#92400E" fontSize="10.5" fontWeight="700">{k}</text>
                <text x="546" y={82 + i * 26} fill="#102A26" fontSize="11">{v}</text>
              </g>
            ))}
          </svg>
        </div>
      );

    case 4:
      return (
        <div className={wrapClass}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
              Diagrama del Módulo 4 · Inteligencia de Datos y Estrategia Fiscal
            </span>
            <span className="font-mono text-[11px] text-[#465A56]">Excel · KPIs · ISR/IVA · 69-B</span>
          </div>
          <svg viewBox="0 0 820 200" className="w-full h-auto" role="img" aria-label="Análisis financiero y estrategia fiscal">
            <rect x="0" y="0" width="820" height="200" rx="14" fill="#F7F6F2" />
            {[
              { x: 28, h: 90, label: 'Excel Pivot', val: 'Macros', col: '#0F766E' },
              { x: 108, h: 118, label: 'KPIs / EBITDA', val: 'Semáforo', col: '#102A26' },
              { x: 188, h: 105, label: 'Porcientos', val: '100% Base', col: '#B7791F' },
              { x: 268, h: 132, label: 'Razones Fin.', val: 'Liquidez', col: '#0F766E' },
            ].map((b) => (
              <g key={b.label}>
                <rect x={b.x} y={162 - b.h} width="64" height={b.h} rx="8" fill={b.col} />
                <text x={b.x + 32} y={154 - b.h} textAnchor="middle" fill="#102A26" fontSize="10" fontWeight="700">{b.val}</text>
                <text x={b.x + 32} y="182" textAnchor="middle" fill="#465A56" fontSize="10" fontWeight="600">{b.label}</text>
              </g>
            ))}

            <line x1="364" y1="24" x2="364" y2="178" stroke="#CBD5E1" strokeDasharray="5 5" strokeWidth="2" />

            <rect x="392" y="28" width="400" height="148" rx="12" fill="#FFFFFF" stroke="#102A26" strokeWidth="2" />
            <text x="592" y="54" textAnchor="middle" fill="#102A26" fontSize="12" fontWeight="800">PILARES DE PLANEACIÓN Y CONTROL FISCAL</text>
            {[
              { x: 412, t: 'ISR & IVA', d: 'Flujo efectivo conciliado' },
              { x: 538, t: 'Asesoría', d: 'Compra vs Arrendamiento' },
              { x: 664, t: 'Auditoría', d: 'Control interno y 69-B' },
            ].map((c) => (
              <g key={c.t}>
                <rect x={c.x} y="70" width="110" height="86" rx="10" fill="#F7F6F2" stroke="#0F766E" strokeWidth="1.5" />
                <text x={c.x + 55} y="102" textAnchor="middle" fill="#0F766E" fontSize="12" fontWeight="800">{c.t}</text>
                <text x={c.x + 55} y="128" textAnchor="middle" fill="#465A56" fontSize="10">{c.d}</text>
              </g>
            ))}
          </svg>
        </div>
      );

    case 5:
      return (
        <div className={wrapClass}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
              Diagrama del Módulo 5 · Cascada de Flujos de Efectivo (NIF B-2)
            </span>
            <span className="font-mono text-[11px] text-[#465A56]">Operación · Inversión · Financiamiento</span>
          </div>
          <svg viewBox="0 0 820 205" className="w-full h-auto" role="img" aria-label="Cascada de flujo de efectivo NIF B-2">
            <rect x="0" y="0" width="820" height="205" rx="14" fill="#F7F6F2" />
            <rect x="34" y="106" width="110" height="58" rx="8" fill="#465A56" />
            <text x="89" y="96" textAnchor="middle" fill="#102A26" fontSize="11" fontWeight="700">$200k</text>
            <text x="89" y="182" textAnchor="middle" fill="#102A26" fontSize="11" fontWeight="600">Saldo Inicial</text>

            <rect x="176" y="54" width="110" height="52" rx="8" fill="#0F766E" />
            <text x="231" y="45" textAnchor="middle" fill="#0F766E" fontSize="11" fontWeight="800">+ $180k</text>
            <text x="231" y="182" textAnchor="middle" fill="#102A26" fontSize="11" fontWeight="600">Operación (+)</text>

            <rect x="318" y="54" width="110" height="44" rx="8" fill="#B7791F" />
            <text x="373" y="45" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="800">− $110k</text>
            <text x="373" y="182" textAnchor="middle" fill="#102A26" fontSize="11" fontWeight="600">Inversión (−)</text>

            <rect x="460" y="98" width="110" height="28" rx="8" fill="#991B1B" />
            <text x="515" y="90" textAnchor="middle" fill="#991B1B" fontSize="11" fontWeight="800">− $40k</text>
            <text x="515" y="182" textAnchor="middle" fill="#102A26" fontSize="11" fontWeight="600">Financiam. (−)</text>

            <rect x="602" y="72" width="110" height="92" rx="8" fill="#102A26" />
            <text x="657" y="62" textAnchor="middle" fill="#102A26" fontSize="12" fontWeight="800">$230k</text>
            <text x="657" y="182" textAnchor="middle" fill="#102A26" fontSize="11" fontWeight="700">Efectivo Final</text>

            <rect x="730" y="54" width="66" height="110" rx="10" fill="#E6F4F1" stroke="#0F766E" strokeWidth="1.5" />
            <text x="763" y="102" textAnchor="middle" fill="#0F766E" fontSize="10" fontWeight="800">INFORME</text>
            <text x="763" y="118" textAnchor="middle" fill="#0F766E" fontSize="10" fontWeight="800">SOCIOS</text>
            <text x="763" y="138" textAnchor="middle" fill="#465A56" fontSize="9.5">1–3 págs</text>

            <line x1="144" y1="106" x2="176" y2="106" stroke="#94A3B8" strokeDasharray="3 3" />
            <line x1="286" y1="54" x2="318" y2="54" stroke="#94A3B8" strokeDasharray="3 3" />
            <line x1="428" y1="98" x2="460" y2="98" stroke="#94A3B8" strokeDasharray="3 3" />
            <line x1="570" y1="126" x2="602" y2="126" stroke="#94A3B8" strokeDasharray="3 3" />
          </svg>
        </div>
      );

    default:
      return (
        <div className={wrapClass}>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F766E]">
              Diagrama del Módulo 6 · Integración Final y Tecnologías de Vanguardia
            </span>
            <span className="font-mono text-[11px] text-[#465A56]">Proyecto · IA · Blockchain · Liderazgo</span>
          </div>
          <svg viewBox="0 0 820 200" className="w-full h-auto" role="img" aria-label="Integración final y tecnologías futuras">
            <rect x="0" y="0" width="820" height="200" rx="14" fill="#F7F6F2" />
            <circle cx="410" cy="100" r="62" fill="#102A26" />
            <text x="410" y="95" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="800">PROYECTO</text>
            <text x="410" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800">FINAL 2027</text>
            <text x="410" y="128" textAnchor="middle" fill="#99F6E4" fontSize="9.5">15 julio</text>

            {[
              { x: 40, y: 28, t: 'Empresa Completa', s: 'XML · Bancos · Nómina · Anexo 24', c: '#0F766E' },
              { x: 40, y: 118, t: 'Casos Reales', s: 'Despachos modernos y honorarios', c: '#B7791F' },
              { x: 560, y: 28, t: 'IA + Forense', s: 'Automatización ética y anomalías', c: '#0F766E' },
              { x: 560, y: 118, t: 'Blockchain & Líder', s: 'Trazabilidad y comunicación', c: '#B7791F' },
            ].map((node) => (
              <g key={node.t}>
                <rect x={node.x} y={node.y} width="220" height="58" rx="12" fill="#FFFFFF" stroke={node.c} strokeWidth="2" />
                <text x={node.x + 110} y={node.y + 24} textAnchor="middle" fill={node.c} fontSize="12" fontWeight="800">{node.t}</text>
                <text x={node.x + 110} y={node.y + 44} textAnchor="middle" fill="#465A56" fontSize="10.5">{node.s}</text>
              </g>
            ))}
            <line x1="260" y1="57" x2="352" y2="85" stroke="#94A3B8" strokeWidth="2" />
            <line x1="260" y1="147" x2="352" y2="115" stroke="#94A3B8" strokeWidth="2" />
            <line x1="468" y1="85" x2="560" y2="57" stroke="#94A3B8" strokeWidth="2" />
            <line x1="468" y1="115" x2="560" y2="147" stroke="#94A3B8" strokeWidth="2" />
          </svg>
        </div>
      );
  }
};
