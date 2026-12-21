import React from 'react';
import { ZoomIn } from 'lucide-react';
import { getSubtopicPhoto } from '../data/asistenteContableGallery';

interface PlateProps {
  subtopicCode: string;
  title: string;
  onZoomImage?: (payload: { src: string; title: string; caption: string }) => void;
}

type GraphicKind =
  | 'shift'
  | 'norm'
  | 'cloud'
  | 'shield'
  | 'equation'
  | 'taccount'
  | 'xml'
  | 'bank'
  | 'setup'
  | 'batch'
  | 'reports'
  | 'zip'
  | 'aging'
  | 'calendar'
  | 'mailbox'
  | 'rep'
  | 'inventory'
  | 'depr'
  | 'centers'
  | 'ap'
  | 'payroll'
  | 'ptu'
  | 'pivot'
  | 'kpi'
  | 'ratio'
  | 'tax'
  | 'compare'
  | 'audit'
  | 'cashgap'
  | 'indirect'
  | 'signs'
  | 'brief'
  | 'waterfall'
  | 'meeting'
  | 'capstone'
  | 'case'
  | 'ai'
  | 'chain'
  | 'lead';

interface PlateMeta {
  badge: string;
  accent: string;
  graphic: GraphicKind;
  formula?: string;
  rows: [string, string][];
}

const PLATES: Record<string, PlateMeta> = {
  '1.1.1': {
    badge: 'Perfil Estratégico',
    accent: '#0F766E',
    graphic: 'shift',
    rows: [
      ['Antes (Manual)', 'Captura de pólizas en papel y archivo físico'],
      ['Ahora (Digital)', 'XML automatizado + lectura de KPIs'],
    ],
  },
  '1.1.2': {
    badge: 'Marco Normativo',
    accent: '#102A26',
    graphic: 'norm',
    rows: [
      ['Financiero', 'NIF (Postulados A-2, Estados Básicos)'],
      ['Fiscal Digital', 'CFF Art. 28 · RMF · Anexo 24'],
    ],
  },
  '1.1.3': {
    badge: 'Nube Documental',
    accent: '#0F766E',
    graphic: 'cloud',
    formula: '/Cliente/2027/MM/01_XML · 02_Bancos · 03_Acuses',
    rows: [
      ['Regla Nombres', 'AAAA-MM-DD_TIPO_FOLIO_RFC'],
      ['Permisos', 'Lectura / Edición por rol de equipo'],
    ],
  },
  '1.1.4': {
    badge: 'Seguridad & Ética',
    accent: '#B7791F',
    graphic: 'shield',
    rows: [
      ['Llaves Críticas', 'Resguardo cifrado de e.firma y CSD'],
      ['Respaldos', 'Regla 3-2-1 + 2FA obligatorio'],
    ],
  },
  '1.2.1': {
    badge: 'Ecuación Contable',
    accent: '#102A26',
    graphic: 'equation',
    formula: 'ACTIVO  =  PASIVO  +  CAPITAL CONTABLE',
    rows: [
      ['Nivel 1', '100 Activo · 200 Pasivo · 300 Capital'],
      ['Naturaleza', 'Deudora (A/G) vs. Acreedora (P/C/I)'],
    ],
  },
  '1.2.2': {
    badge: 'Partida Doble',
    accent: '#B7791F',
    graphic: 'taccount',
    formula: 'Σ CARGOS (Debe)  =  Σ ABONOS (Haber)',
    rows: [
      ['Pólizas', 'Ingreso · Egreso · Diario'],
      ['Regla', 'Ninguna póliza se cierra descuadrada'],
    ],
  },
  '1.2.3': {
    badge: 'Anatomía CFDI 4.0',
    accent: '#0F766E',
    graphic: 'xml',
    rows: [
      ['Cabecera', 'UUID · RFC Emisor/Receptor · Fecha'],
      ['Pago / Impuesto', 'PUE vs. PPD · Uso CFDI · IVA 16%'],
    ],
  },
  '1.2.4': {
    badge: 'Conciliación Bancos',
    accent: '#102A26',
    graphic: 'bank',
    formula: 'Saldo Banco ± Tránsito = Saldo Auxiliar',
    rows: [
      ['Cruce CSV', 'Extracto bancario vs. cuenta 102.01'],
      ['Ajustes', 'Comisiones, intereses y tránsito'],
    ],
  },
  '2.1.1': {
    badge: 'Setup Empresa',
    accent: '#0F766E',
    graphic: 'setup',
    rows: [
      ['Parámetros', 'RFC · Razón Social · Régimen Fiscal'],
      ['Catálogo SAT', '100% cuentas con código agrupador'],
    ],
  },
  '2.1.2': {
    badge: 'Pólizas desde XML',
    accent: '#B7791F',
    graphic: 'batch',
    rows: [
      ['Repositorio', 'Carga masiva de emitidos y recibidos'],
      ['Control UUID', 'Validación anti-duplicados y vigentes'],
    ],
  },
  '2.1.3': {
    badge: 'Reportes Automáticos',
    accent: '#102A26',
    graphic: 'reports',
    rows: [
      ['Salida', 'Balanza · Resultados · Balance General'],
      ['Revisión', 'Sin saldos rojos anómalos al cierre'],
    ],
  },
  '2.1.4': {
    badge: 'Anexo 24 SAT',
    accent: '#0F766E',
    graphic: 'zip',
    formula: 'RFC + AÑO + MES + CT/BN.zip',
    rows: [
      ['Plazo Envío', 'Día 3 (PM) / Día 5 (PF) 2.° mes post.'],
      ['Validación', 'Sintaxis XML correcta y sin omisiones'],
    ],
  },
  '2.2.1': {
    badge: 'Cartera Vencida',
    accent: '#B7791F',
    graphic: 'aging',
    rows: [
      ['Cubetas', 'Vigente · 1–30 · 31–60 · 61–90 · +90'],
      ['Prioridad', 'Enfoque en saldos de mayor antigüedad'],
    ],
  },
  '2.2.2': {
    badge: 'Declaraciones SAT',
    accent: '#102A26',
    graphic: 'calendar',
    rows: [
      ['Mensuales', 'ISR · IVA · DIOT conciliados'],
      ['Anuales', 'PM (marzo) · PF (abril)'],
    ],
  },
  '2.2.3': {
    badge: 'Buzón Tributario',
    accent: '#0F766E',
    graphic: 'mailbox',
    rows: [
      ['Constancias', 'Opinión 32-D y CSF vigentes'],
      ['Rutina', 'Monitoreo semanal de notificaciones'],
    ],
  },
  '3.1.1': {
    badge: 'Cobranza & REP',
    accent: '#0F766E',
    graphic: 'rep',
    rows: [
      ['Factura PPD', 'Exige Complemento de Pago al cobrar'],
      ['Plazo REP', 'A más tardar día 5 del mes siguiente'],
    ],
  },
  '3.1.2': {
    badge: 'Inventarios NIF C-4',
    accent: '#102A26',
    graphic: 'inventory',
    formula: 'II + Compras − IF = Costo de Ventas',
    rows: [
      ['PEPS', 'Salen primero las capas más antiguas'],
      ['Promedio', 'Costo unitario ponderado en entradas'],
    ],
  },
  '3.1.3': {
    badge: 'Depreciación LISR',
    accent: '#B7791F',
    graphic: 'depr',
    formula: 'Cómputo 30% · Auto 25% · Mobiliario 10%',
    rows: [
      ['Fiscal', 'Porcentaje máximo Art. 34 × INPC'],
      ['Póliza Auto', 'Cargo gasto / abono dep. acumulada'],
    ],
  },
  '3.1.4': {
    badge: 'Centros de Costo',
    accent: '#0F766E',
    graphic: 'centers',
    rows: [
      ['Segmentos', 'Administración · Ventas · Producción'],
      ['Decisión', 'Rentabilidad real por área o proyecto'],
    ],
  },
  '3.2.1': {
    badge: 'Tesorería CxP',
    accent: '#102A26',
    graphic: 'ap',
    rows: [
      ['Prioridad', 'Nómina → Impuestos → Proveedor crítico'],
      ['Control', 'Autorización doble y UUID único'],
    ],
  },
  '3.2.2': {
    badge: 'Nómina Digital 1.2',
    accent: '#0F766E',
    graphic: 'payroll',
    rows: [
      ['Base', 'Salario Diario × Factor = SBC'],
      ['Deducciones', 'ISR retenido · IMSS · INFONAVIT'],
    ],
  },
  '3.2.3': {
    badge: 'Fiscal Nómina & PTU',
    accent: '#B7791F',
    graphic: 'ptu',
    rows: [
      ['Exentos', 'Deducibles al 47% o 53% (Art. 28)'],
      ['PTU', '10% utilidad fiscal con topes legales'],
    ],
  },
  '4.1.1': {
    badge: 'Excel Avanzado',
    accent: '#0F766E',
    graphic: 'pivot',
    formula: 'BUSCARX · SUMAR.SI.CONJUNTO · Pivot',
    rows: [
      ['Resumen', 'Tablas dinámicas + segmentadores mes'],
      ['Velocidad', 'Macros para reportes en un solo clic'],
    ],
  },
  '4.1.2': {
    badge: 'KPIs Ejecutivos',
    accent: '#102A26',
    graphic: 'kpi',
    rows: [
      ['Rentabilidad', 'Margen Bruto · Margen Neto · EBITDA'],
      ['Visual', 'Semáforos verde / ámbar / rojo vs meta'],
    ],
  },
  '4.1.3': {
    badge: 'Razones Financieras',
    accent: '#B7791F',
    graphic: 'ratio',
    formula: 'Razón Circulante = Activo Circ. / Pasivo Circ.',
    rows: [
      ['Vertical', 'Porcientos integrales (Ventas = 100%)'],
      ['Ratios', 'Liquidez · Endeudamiento · ROE / ROA'],
    ],
  },
  '4.2.1': {
    badge: 'Determinación ISR/IVA',
    accent: '#0F766E',
    graphic: 'tax',
    formula: 'IVA cargo = Trasladado − Acreditable − Ret.',
    rows: [
      ['ISR PM / PF', 'Coeficiente utilidad o tarifa mensual'],
      ['Cuadre', 'Cédula fiscal = provisión en balanza'],
    ],
  },
  '4.2.2': {
    badge: 'Asesoría Fiscal',
    accent: '#102A26',
    graphic: 'compare',
    rows: [
      ['Regímenes', 'RESICO vs. Actividad Empresarial PF'],
      ['Inversión', 'Compra de contado vs. Arrendamiento'],
    ],
  },
  '4.2.3': {
    badge: 'Auditoría Interna',
    accent: '#B7791F',
    graphic: 'audit',
    rows: [
      ['Lista 69-B', 'Revisión preventiva proveedores EFOS'],
      ['Efectivo', 'Filtro gastos >$2,000 no deducibles'],
    ],
  },
  '5.1.1': {
    badge: 'Diagnóstico Caja',
    accent: '#0F766E',
    graphic: 'cashgap',
    rows: [
      ['Utilidad', 'Devengado (crédito + depreciación)'],
      ['Efectivo', 'Dinero real disponible en bancos'],
    ],
  },
  '5.1.2': {
    badge: 'NIF B-2 Indirecto',
    accent: '#102A26',
    graphic: 'indirect',
    formula: 'Saldo Ini. + Flujo Neto = Banco Final',
    rows: [
      ['Base', 'Utilidad neta + partidas virtuales'],
      ['Cuadre', 'Exacto contra estado de cuenta'],
    ],
  },
  '5.1.3': {
    badge: 'Matriz (+ / −)',
    accent: '#B7791F',
    graphic: 'signs',
    rows: [
      ['Sano (+ − −)', 'Opera bien, invierte y liquida deuda'],
      ['Alerta (− + +)', 'Vende activos/endeuda para operar'],
    ],
  },
  '5.2.1': {
    badge: 'Informe Ejecutivo',
    accent: '#0F766E',
    graphic: 'brief',
    rows: [
      ['Estructura', 'Titular · KPIs · Flujo · Impuestos'],
      ['Cierre', '3 decisiones con responsable y fecha'],
    ],
  },
  '5.2.2': {
    badge: 'Storytelling Visual',
    accent: '#102A26',
    graphic: 'waterfall',
    rows: [
      ['Cascada', 'De ventas a efectivo neto (waterfall)'],
      ['Regla Oro', 'Máximo 3 colores, cero saturación'],
    ],
  },
  '5.2.3': {
    badge: 'Junta Consultiva',
    accent: '#B7791F',
    graphic: 'meeting',
    rows: [
      ['Apertura', 'Resumen en 2 minutos sin jerga'],
      ['Acuerdos', 'Minuta con fechas y seguimiento'],
    ],
  },
  '6.1.1': {
    badge: 'Proyecto Integrador',
    accent: '#0F766E',
    graphic: 'capstone',
    rows: [
      ['Operación', '30 XML · Bancos · Activos · Nómina'],
      ['Entrega', 'Anexo 24 · Flujo NIF B-2 · Pitch final'],
    ],
  },
  '6.1.2': {
    badge: 'Casos Reales',
    accent: '#102A26',
    graphic: 'case',
    rows: [
      ['Diagnóstico', 'Cuellos de botella en despacho manual'],
      ['Valor', 'Honorarios por asesoría estratégica'],
    ],
  },
  '6.2.1': {
    badge: 'IA Ética Contable',
    accent: '#B7791F',
    graphic: 'ai',
    rows: [
      ['Privacidad', 'Cero RFC reales, claves ni e.firma'],
      ['Control', 'Revisión humana obligatoria al cierre'],
    ],
  },
  '6.2.2': {
    badge: 'Forense & Blockchain',
    accent: '#0F766E',
    graphic: 'chain',
    rows: [
      ['Forense', 'Duplicados, atípicos y ley Benford'],
      ['Blockchain', 'Trazabilidad inmutable de registros'],
    ],
  },
  '6.2.3': {
    badge: 'Liderazgo & Cierre',
    accent: '#102A26',
    graphic: 'lead',
    rows: [
      ['Equipo', 'Delegación ordenada en cierres SAT'],
      ['Defensa', 'Presentación final 15 de julio 2027'],
    ],
  },
};

function renderMiniSvg(kind: GraphicKind, accent: string): React.ReactNode {
  switch (kind) {
    case 'shift':
    case 'compare':
      return (
        <svg viewBox="0 0 280 56" className="w-full h-14">
          <rect x="4" y="10" width="104" height="36" rx="7" fill="#E7ECE9" />
          <text x="56" y="26" textAnchor="middle" fill="#465A56" fontSize="9" fontWeight="700">TRADICIONAL</text>
          <text x="56" y="38" textAnchor="middle" fill="#465A56" fontSize="7.5">Manual · Papel</text>
          <path d="M116 28 L158 28 M152 22 L158 28 L152 34" stroke="#B7791F" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <rect x="166" y="10" width="110" height="36" rx="7" fill={accent} />
          <text x="221" y="26" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="700">ESTRATÉGICO</text>
          <text x="221" y="38" textAnchor="middle" fill="#99F6E4" fontSize="7.5">Digital · Analítico</text>
        </svg>
      );
    case 'equation':
    case 'taccount':
      return (
        <svg viewBox="0 0 280 56" className="w-full h-14">
          <rect x="6" y="8" width="122" height="40" rx="6" fill="#FFFFFF" stroke={accent} strokeWidth="1.5" />
          <line x1="67" y1="22" x2="67" y2="44" stroke={accent} strokeWidth="1.5" />
          <line x1="14" y1="22" x2="120" y2="22" stroke={accent} strokeWidth="1.5" />
          <text x="38" y="18" textAnchor="middle" fill={accent} fontSize="8" fontWeight="800">DEBE</text>
          <text x="94" y="18" textAnchor="middle" fill={accent} fontSize="8" fontWeight="800">HABER</text>
          <rect x="22" y="28" width="32" height="8" rx="2" fill="#0F766E" />
          <rect x="78" y="28" width="32" height="8" rx="2" fill="#B7791F" />
          <text x="142" y="32" textAnchor="middle" fill="#102A26" fontSize="14" fontWeight="800">=</text>
          <rect x="156" y="14" width="118" height="28" rx="6" fill="#102A26" />
          <text x="215" y="31" textAnchor="middle" fill="#FDE68A" fontSize="8.5" fontWeight="700">BALANCE CUADRADO</text>
        </svg>
      );
    case 'cloud':
    case 'setup':
    case 'zip':
      return (
        <svg viewBox="0 0 280 56" className="w-full h-14">
          {['01_XML', '02_BANCOS', '03_ACUSES', '04_ZIP'].map((lbl, idx) => (
            <g key={lbl}>
              <path d={`M ${10 + idx * 67} 16 h 22 l 5 5 h 32 v 27 h -59 z`} fill={idx % 2 === 0 ? '#0F766E' : '#102A26'} />
              <text x={40 + idx * 67} y="37" textAnchor="middle" fill="#FFFFFF" fontSize="7.2" fontWeight="700" fontFamily="monospace">
                {lbl}
              </text>
            </g>
          ))}
        </svg>
      );
    case 'shield':
    case 'audit':
    case 'ai':
      return (
        <svg viewBox="0 0 280 56" className="w-full h-14">
          <path d="M36 8 L58 15 V30 C58 41 48 47 36 51 C24 47 14 41 14 30 V15 Z" fill={accent} />
          <path d="M27 29 L33 35 L46 22" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {['Sin datos reales', '2FA / Respaldo', 'Revisión humana'].map((t, idx) => (
            <g key={t}>
              <rect x={72 + idx * 68} y="16" width="64" height="26" rx="6" fill="#FFFFFF" stroke="#D8E0DC" />
              <text x={104 + idx * 68} y="32" textAnchor="middle" fill="#102A26" fontSize="6.8" fontWeight="700">
                {t}
              </text>
            </g>
          ))}
        </svg>
      );
    case 'xml':
    case 'batch':
    case 'rep':
      return (
        <svg viewBox="0 0 280 56" className="w-full h-14">
          {[
            { t: 'UUID', c: '#102A26' },
            { t: 'RFC', c: '#0F766E' },
            { t: 'PUE/PPD', c: '#B7791F' },
            { t: 'IVA 16%', c: '#0F766E' },
            { t: 'PÓLIZA', c: '#102A26' },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={6 + i * 54} y="14" width="48" height="28" rx="6" fill={b.c} />
              <text x={30 + i * 54} y="31" textAnchor="middle" fill="#FFFFFF" fontSize="7.4" fontWeight="800" fontFamily="monospace">
                {b.t}
              </text>
            </g>
          ))}
        </svg>
      );
    case 'aging':
    case 'inventory':
    case 'depr':
    case 'kpi':
    case 'ratio':
    case 'waterfall':
      return (
        <svg viewBox="0 0 280 56" className="w-full h-14">
          {[
            { x: 18, h: 16, c: '#0F766E', l: 'Q1' },
            { x: 64, h: 28, c: '#0F766E', l: 'Q2' },
            { x: 110, h: 22, c: '#B7791F', l: 'Q3' },
            { x: 156, h: 36, c: '#102A26', l: 'Q4' },
            { x: 202, h: 30, c: '#0F766E', l: 'Meta' },
            { x: 248, h: 40, c: '#102A26', l: 'Real' },
          ].map((bar) => (
            <g key={bar.l}>
              <rect x={bar.x - 10} y={44 - bar.h} width="26" height={bar.h} rx="4" fill={bar.c} />
              <text x={bar.x + 3} y="53" textAnchor="middle" fill="#465A56" fontSize="6.8" fontWeight="700">
                {bar.l}
              </text>
            </g>
          ))}
        </svg>
      );
    case 'chain':
      return (
        <svg viewBox="0 0 280 56" className="w-full h-14">
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={12 + i * 68} y="15" width="48" height="26" rx="6" fill={i % 2 === 0 ? '#102A26' : '#0F766E'} />
              <text x={36 + i * 68} y="31" textAnchor="middle" fill="#FDE68A" fontSize="7.4" fontWeight="800" fontFamily="monospace">
                BLK #{i + 1}
              </text>
              {i < 3 && <line x1={60 + i * 68} y1="28" x2={80 + i * 68} y2="28" stroke="#B7791F" strokeWidth="2.5" />}
            </g>
          ))}
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 280 56" className="w-full h-14">
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={8 + i * 90} y="12" width="80" height="32" rx="7" fill={i === 1 ? accent : '#FFFFFF'} stroke={accent} strokeWidth="1.5" />
              <text
                x={48 + i * 90}
                y="31"
                textAnchor="middle"
                fill={i === 1 ? '#FFFFFF' : '#102A26'}
                fontSize="8"
                fontWeight="800"
              >
                {i === 0 ? '1. CAPTURA' : i === 1 ? '2. CONTROL' : '3. DECISIÓN'}
              </text>
            </g>
          ))}
        </svg>
      );
  }
}

export const AsistenteContableTopicVisual: React.FC<PlateProps> = ({
  subtopicCode,
  title,
  onZoomImage,
}) => {
  const meta = PLATES[subtopicCode] ?? {
    badge: 'Referencia Visual',
    accent: '#0F766E',
    graphic: 'reports',
    rows: [
      ['Tema', title],
      ['Enfoque', 'Práctica aplicada en software contable'],
    ],
  };

  const photo = getSubtopicPhoto(subtopicCode);

  return (
    <div className="rounded-xl border border-[#D8E0DC] bg-[#F7F6F2] overflow-hidden">
      {/* Header Strip */}
      <div
        className="flex items-center justify-between px-3.5 py-1.5 text-white"
        style={{ backgroundColor: meta.accent }}
      >
        <span className="font-mono text-[10.5px] font-bold tracking-wider uppercase">
          Lámina {subtopicCode}
        </span>
        <span className="text-[10.5px] font-semibold opacity-95">{meta.badge}</span>
      </div>

      {/* Subtopic Photo Thumbnail with Zoom */}
      <button
        type="button"
        onClick={() =>
          onZoomImage?.({
            src: photo.src,
            title: `${subtopicCode} · ${title}`,
            caption: photo.caption,
          })
        }
        className="group relative block h-28 w-full overflow-hidden bg-[#102A26] text-left"
        title="Ampliar imagen para proyectar en clase"
      >
        <img
          src={photo.src}
          alt={title}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover ${photo.focus} transition duration-300 group-hover:scale-105`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#102A26]/70 via-transparent to-transparent" />
        <span className="absolute bottom-2 left-2.5 right-10 truncate text-[10px] font-semibold text-white/95">
          {photo.caption}
        </span>
        <span className="absolute bottom-1.5 right-2 flex h-6 w-6 items-center justify-center rounded-md bg-white/90 text-[#102A26] shadow-sm transition group-hover:bg-[#0F766E] group-hover:text-white">
          <ZoomIn className="h-3.5 w-3.5" />
        </span>
      </button>

      {/* Bespoke Mini SVG Diagram */}
      <div className="border-b border-[#E2E8E5] bg-white px-3 py-2">
        {renderMiniSvg(meta.graphic, meta.accent)}
      </div>

      {/* Formula + Key Rows */}
      <div className="p-3 space-y-1.5">
        {meta.formula && (
          <div className="rounded-lg bg-white border border-[#D8E0DC] px-2.5 py-1.5 font-mono text-[10.5px] font-semibold text-[#102A26] text-center">
            {meta.formula}
          </div>
        )}
        <div className="space-y-1">
          {meta.rows.map(([label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[100px_1fr] gap-2 items-baseline text-[11px] leading-snug"
            >
              <span className="font-bold text-[#102A26]">{label}</span>
              <span className="text-[#465A56]">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
