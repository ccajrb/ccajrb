import * as XLSX from 'xlsx';

export type CortePeriodType = 'diario' | 'semanal' | 'mensual' | 'anual' | 'rango';

export interface PaymentRecord {
  idx: number;
  folio: string;
  formato: string;
  dateIso: string; // YYYY-MM-DD
  dateDisplay: string; // DD/MM/YYYY
  hora: string;
  clave: string;
  nombre: string;
  datosRfc: string;
  cicloEscolar: string;
  periodoEscolar: string;
  nivel: string;
  gradoGrupo: string;
  tipoVenta: string;
  concepto: string;
  periodo: string;
  descripcion: string;
  unidad: string;
  cantidad: number;
  importe: number;
  cargos: number;
  descuento: number;
  beca: number;
  iva: number;
  total: number;
  formaPago: string; // normalized uppercase
  referencia: string;
  cuenta: string;
  rfcEmisor: string;
  versionCfdi: string;
  uuid: string;
  statusCfdi: string;
  statusUuid: string;
  usuario: string; // trimmed uppercase
  status: string; // normalized uppercase, trailing dot removed
  convertidoA: string;
  categoria: string;
  // Derived classification
  bucketKey: string; // e.g. CAJA::EFECTIVO, OPENPAY::T.DEBITO
  bucketLabel: string;
  isOnline: boolean;
  isPhysicalCash: boolean;
  isCancelled: boolean;
  isGlobalInvoice: boolean;
  isAbono: boolean;
}

export interface CompactPaymentRow {
  f: string; // folio
  fm: string; // formato
  d: string; // dateIso
  h: string; // hora
  cl: string; // clave
  n: string; // nombre
  nv: string; // nivel
  gg: string; // gradoGrupo
  tv: string; // tipoVenta
  c: string; // concepto
  p: string; // periodo
  im: number; // importe
  cg: number; // cargos
  ds: number; // descuento
  bk: number; // beca
  iv: number; // iva
  t: number; // total
  fp: string; // formaPago
  rf: string; // referencia
  ct: string; // cuenta
  u: string; // usuario
  st: string; // status
  uu: string; // uuid (short/presence)
}

export interface CashExpenseItem {
  id: string;
  expenseDate: string; // YYYY-MM-DD
  concept: string;
  category: string;
  paymentMethod: string; // bucketKey or canonical name like CAJA::EFECTIVO
  amount: number;
  cashierName: string;
  recipient: string;
  folioRef: string;
  campus: 'saltillo' | 'ramos-arizpe' | 'ambos';
  notes: string;
  createdByUid: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface ParsedPaymentsFile {
  fileName: string;
  encodingUsed: string;
  sheetName: string;
  records: PaymentRecord[];
  minDate: string;
  maxDate: string;
  detectedMethods: string[]; // bucketKeys
  detectedCashiers: string[];
  detectedFormats: string[];
  cancelledCount: number;
  globalInvoiceCount: number;
  globalInvoiceTotal: number;
  skippedHeaderLines: number;
}

export interface PaymentBucketSummary {
  bucketKey: string;
  label: string;
  formaPago: string;
  isOnline: boolean;
  isPhysicalCash: boolean;
  rowCount: number;
  folioCount: number;
  ingresos: number;
  egresos: number;
  esperado: number; // ingresos - egresos
}

export interface CashierCutSummary {
  usuario: string;
  isOnlineSystem: boolean;
  rowCount: number;
  folioCount: number;
  importe: number;
  cargos: number;
  descuento: number;
  beca: number;
  iva: number;
  ingresos: number;
  egresos: number;
  neto: number;
  efectivoIngresos: number;
  efectivoEgresos: number;
  efectivoEsperado: number;
  byBucket: Record<string, number>;
  byFormat: Record<string, number>;
}

export interface DailyCutSummary {
  dateIso: string;
  dateDisplay: string;
  rowCount: number;
  folioCount: number;
  ingresos: number;
  egresos: number;
  neto: number;
  efectivoCaja: number;
  openpayTotal: number;
  byBucket: Record<string, number>;
}

export interface ConceptSummary {
  concepto: string;
  tipoVenta: string;
  rowCount: number;
  folioCount: number;
  importe: number;
  cargos: number;
  descuento: number;
  beca: number;
  total: number;
}

export interface FormatSummary {
  formato: string;
  rowCount: number;
  folioCount: number;
  total: number;
}

export interface CorteSummary {
  activeRecords: PaymentRecord[];
  cancelledRecords: PaymentRecord[];
  globalInvoiceRecords: PaymentRecord[];
  filteredExpenses: CashExpenseItem[];
  totalRows: number;
  totalFolios: number;
  cancelledCount: number;
  cancelledFolios: number;
  globalInvoiceCount: number;
  globalInvoiceTotal: number;
  zeroTotalCount: number;
  abonoCount: number;
  abonoTotal: number;
  importe: number;
  cargos: number;
  descuento: number;
  beca: number;
  iva: number;
  totalIngresos: number;
  totalEgresos: number;
  netoEsperado: number;
  efectivoIngresos: number;
  efectivoEgresos: number;
  efectivoEsperado: number;
  openpayTotal: number;
  openpayFolios: number;
  buckets: PaymentBucketSummary[];
  cashiers: CashierCutSummary[];
  days: DailyCutSummary[];
  concepts: ConceptSummary[];
  formats: FormatSummary[];
}

export interface PeriodOption {
  key: string;
  label: string;
  dateFrom: string;
  dateTo: string;
  count: number;
}

export const MXN_DENOMINATIONS: { value: number; label: string; type: 'billete' | 'moneda' }[] = [
  { value: 1000, label: '$1,000', type: 'billete' },
  { value: 500, label: '$500', type: 'billete' },
  { value: 200, label: '$200', type: 'billete' },
  { value: 100, label: '$100', type: 'billete' },
  { value: 50, label: '$50', type: 'billete' },
  { value: 20, label: '$20', type: 'billete' },
  { value: 10, label: '$10', type: 'moneda' },
  { value: 5, label: '$5', type: 'moneda' },
  { value: 2, label: '$2', type: 'moneda' },
  { value: 1, label: '$1', type: 'moneda' },
  { value: 0.5, label: '$0.50', type: 'moneda' },
];

export const EXPENSE_CATEGORIES = [
  'Fondo / Retiro a dirección',
  'Papelería y oficina',
  'Servicios (luz, agua, internet)',
  'Limpieza y mantenimiento',
  'Nómina / Honorarios',
  'Devolución a alumno',
  'Compra de artículos / Uniformes',
  'Eventos / Posada / Actividades',
  'Viáticos / Traslados',
  'Comisiones bancarias',
  'Otros gastos',
];

export const DEFAULT_EXPENSE_METHODS: { bucketKey: string; label: string }[] = [
  { bucketKey: 'CAJA::EFECTIVO', label: 'Efectivo en caja (Ventanilla)' },
  { bucketKey: 'CAJA::TRANSFER', label: 'Transferencia bancaria' },
  { bucketKey: 'CAJA::T.DEBITO', label: 'Tarjeta de débito' },
  { bucketKey: 'CAJA::T.CREDITO', label: 'Tarjeta de crédito' },
  { bucketKey: 'CAJA::CHEQUE', label: 'Cheque' },
];

const MONTHS_ES_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTHS_ES_FULL = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatMxnExact(amount: number): string {
  const val = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val);
}

export function formatDateShortEs(dateIso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) return dateIso || '—';
  const [y, m, d] = dateIso.split('-').map(Number);
  return `${String(d).padStart(2, '0')} ${MONTHS_ES_SHORT[(m || 1) - 1] || ''} ${y}`;
}

export function formatDateDmy(dateIso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) return dateIso || '';
  const [y, m, d] = dateIso.split('-');
  return `${d}/${m}/${y}`;
}

function normalizeHeader(raw: string): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function normalizeUser(raw: string): string {
  const cleaned = String(raw || '').replace(/\s+/g, ' ').trim().toUpperCase();
  return cleaned || 'SIN USUARIO';
}

export function normalizeStatus(raw: string): string {
  return String(raw || '').trim().toUpperCase().replace(/\.+$/, '');
}

export function normalizeFormaPago(raw: string): string {
  const val = String(raw || '').replace(/\s+/g, ' ').trim().toUpperCase();
  if (!val) return 'SIN ESPECIFICAR';
  if (val === 'EFECTIVO' || val === 'CASH') return 'EFECTIVO';
  if (val === 'T.DEBITO' || val === 'T DEBITO' || val === 'TARJETA DEBITO' || val === 'TARJETA DE DEBITO' || val === 'DEBITO') return 'T.DEBITO';
  if (val === 'T.CREDITO' || val === 'T CREDITO' || val === 'TARJETA CREDITO' || val === 'TARJETA DE CREDITO' || val === 'CREDITO') return 'T.CREDITO';
  if (val === 'TRANSFER' || val === 'TRANSFERENCIA' || val === 'SPEI' || val === 'TRANSF') return 'TRANSFER';
  return val;
}

export function isOnlineChannel(formato: string, usuario: string): boolean {
  const f = formato.toUpperCase();
  const u = usuario.toUpperCase();
  return (
    u === 'OPENPAY' ||
    f.includes('LINEA') ||
    f.includes('LÍNEA') ||
    f.includes('OPENPAY') ||
    f.includes('PORTAL') ||
    f.includes('WEB') ||
    f.includes('ONLINE')
  );
}

export function humanizeFormaPago(formaPago: string): string {
  switch (formaPago) {
    case 'EFECTIVO': return 'Efectivo';
    case 'T.DEBITO': return 'T. Débito';
    case 'T.CREDITO': return 'T. Crédito';
    case 'TRANSFER': return 'Transferencia';
    case 'CHEQUE': return 'Cheque';
    case 'DEPOSITO': return 'Depósito';
    default:
      return formaPago
        .toLowerCase()
        .replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  }
}

export function classifyPaymentBucket(formaPagoRaw: string, formato: string, usuario: string): {
  bucketKey: string;
  bucketLabel: string;
  formaPago: string;
  isOnline: boolean;
  isPhysicalCash: boolean;
} {
  const formaPago = normalizeFormaPago(formaPagoRaw);
  const online = isOnlineChannel(formato, usuario);
  if (online) {
    const labelBase = humanizeFormaPago(formaPago);
    const suffix = formaPago === 'EFECTIVO' ? ' (Paynet/OXXO)' : '';
    return {
      bucketKey: `OPENPAY::${formaPago}`,
      bucketLabel: `Portal en línea · ${labelBase}${suffix}`,
      formaPago,
      isOnline: true,
      isPhysicalCash: false,
    };
  }
  const isPhysicalCash = formaPago === 'EFECTIVO';
  let label = humanizeFormaPago(formaPago);
  if (formaPago === 'EFECTIVO') label = 'Efectivo en caja (Ventanilla)';
  else if (formaPago === 'T.DEBITO') label = 'Tarjeta de débito (Terminal)';
  else if (formaPago === 'T.CREDITO') label = 'Tarjeta de crédito (Terminal)';
  else if (formaPago === 'TRANSFER') label = 'Transferencia bancaria';
  else label = `${label} (Caja)`;

  return {
    bucketKey: `CAJA::${formaPago}`,
    bucketLabel: label,
    formaPago,
    isOnline: false,
    isPhysicalCash,
  };
}

export function getBucketMeta(bucketKey: string): {
  bucketKey: string;
  label: string;
  formaPago: string;
  isOnline: boolean;
  isPhysicalCash: boolean;
} {
  const c = bucketKey.startsWith('OPENPAY::')
    ? classifyPaymentBucket(normalizeFormaPago(bucketKey.slice('OPENPAY::'.length)), 'PAGOS LINEA', 'OPENPAY')
    : bucketKey.startsWith('CAJA::')
    ? classifyPaymentBucket(normalizeFormaPago(bucketKey.slice('CAJA::'.length)), 'TIRA', 'CAJA')
    : classifyPaymentBucket(bucketKey, 'TIRA', 'CAJA');
  return {
    bucketKey: c.bucketKey,
    label: c.bucketLabel,
    formaPago: c.formaPago,
    isOnline: c.isOnline,
    isPhysicalCash: c.isPhysicalCash,
  };
}

function parseMoney(raw: unknown): number {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0;
  const s = String(raw ?? '').replace(/[$,\s]/g, '').trim();
  if (!s || s === '-') return 0;
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

function parseDateValue(raw: unknown): { dateIso: string; dateDisplay: string } {
  if (typeof raw === 'number' && raw > 25000 && raw < 80000) {
    // Excel serial date
    const utcDays = Math.floor(raw - 25569);
    const d = new Date(utcDays * 86400 * 1000);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return { dateIso: `${y}-${m}-${day}`, dateDisplay: `${day}/${m}/${y}` };
  }
  const s = String(raw ?? '').trim();
  if (!s) return { dateIso: '', dateDisplay: '' };

  // DD/MM/YYYY or D/M/YYYY (with optional time)
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
  if (dmy) {
    const day = dmy[1].padStart(2, '0');
    const mon = dmy[2].padStart(2, '0');
    let yr = dmy[3];
    if (yr.length === 2) yr = `20${yr}`;
    return { dateIso: `${yr}-${mon}-${day}`, dateDisplay: `${day}/${mon}/${yr}` };
  }

  // YYYY-MM-DD
  const ymd = s.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/);
  if (ymd) {
    const yr = ymd[1];
    const mon = ymd[2].padStart(2, '0');
    const day = ymd[3].padStart(2, '0');
    return { dateIso: `${yr}-${mon}-${day}`, dateDisplay: `${day}/${mon}/${yr}` };
  }

  return { dateIso: '', dateDisplay: s };
}

function parseCsvText(str: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inQuotes) {
      if (ch === '"') {
        if (str[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.replace(/\r$/, ''));
    rows.push(row);
  }
  return rows;
}

function buildRecordFromRow(
  idx: number,
  colIdx: (aliases: string[]) => number,
  row: unknown[]
): PaymentRecord | null {
  const strAt = (i: number) => (i >= 0 && i < row.length ? String(row[i] ?? '').trim() : '');
  const rawAt = (i: number) => (i >= 0 && i < row.length ? row[i] : '');

  const folio = strAt(colIdx(['folio', 'recibo', 'ticket']));
  const formato = strAt(colIdx(['formato', 'origen', 'tipo doc', 'tipo comprobante'])).toUpperCase();
  const { dateIso, dateDisplay } = parseDateValue(rawAt(colIdx(['fecha', 'fecha pago', 'date'])));
  const nombre = strAt(colIdx(['nombre', 'alumno', 'cliente', 'nombre completo']));
  const concepto = strAt(colIdx(['concepto', 'servicio', 'producto']));
  const total = roundMoney(parseMoney(rawAt(colIdx(['total', 'monto', 'neto', 'total pagado']))));
  const importe = roundMoney(parseMoney(rawAt(colIdx(['importe', 'subtotal']))));

  // Skip completely blank or summary footer rows without date & folio
  if (!folio && !dateIso && !nombre && total === 0) return null;
  if (!dateIso && (folio.toLowerCase().includes('total') || nombre.toLowerCase().includes('total general'))) {
    return null;
  }

  const usuario = normalizeUser(strAt(colIdx(['usuario', 'cajera', 'cajero', 'cobro', 'atendio'])));
  const status = normalizeStatus(strAt(colIdx(['status', 'estatus', 'estado'])));
  const statusCfdi = normalizeStatus(strAt(colIdx(['status cfdi', 'estatus cfdi'])));
  const formaPagoRaw = strAt(colIdx(['forma pago', 'forma de pago', 'metodo pago', 'metodo de pago', 'pago']));
  const bucket = classifyPaymentBucket(formaPagoRaw, formato, usuario);

  const isCancelled = status === 'CANCELADO' || status === 'CANCELADA' || statusCfdi === 'CANCELADO';
  const isGlobalInvoice =
    status.includes('FACTURA GLOBAL') ||
    (formato === 'FACTURA-E' && nombre.toUpperCase().includes('PUBLICO EN GENERAL')) ||
    (formato === 'FACTURA-E' && concepto.toUpperCase().includes('INGRESOS DEL MES'));
  const isAbono = status === 'ABONO';

  return {
    idx,
    folio,
    formato: formato || 'SIN FORMATO',
    dateIso,
    dateDisplay: dateDisplay || formatDateDmy(dateIso),
    hora: strAt(colIdx(['hora', 'time'])),
    clave: strAt(colIdx(['clave', 'matricula', 'id alumno', 'codigo'])),
    nombre,
    datosRfc: strAt(colIdx(['datos rfc', 'rfc'])),
    cicloEscolar: strAt(colIdx(['ciclo escolar', 'ciclo'])),
    periodoEscolar: strAt(colIdx(['periodo escolar'])),
    nivel: strAt(colIdx(['nivel', 'plantel', 'modalidad'])),
    gradoGrupo: strAt(colIdx(['grado grupo', 'grupo', 'grado'])),
    tipoVenta: strAt(colIdx(['tipo venta', 'tipo'])).toUpperCase(),
    concepto: concepto || 'SIN CONCEPTO',
    periodo: strAt(colIdx(['periodo', 'mes'])),
    descripcion: strAt(colIdx(['descripcion', 'detalle'])),
    unidad: strAt(colIdx(['unidad'])),
    cantidad: parseMoney(rawAt(colIdx(['cantidad', 'cant']))) || 1,
    importe,
    cargos: roundMoney(parseMoney(rawAt(colIdx(['cargos', 'recargos', 'mora'])))),
    descuento: roundMoney(parseMoney(rawAt(colIdx(['descuento', 'desc'])))),
    beca: roundMoney(parseMoney(rawAt(colIdx(['beca'])))),
    iva: roundMoney(parseMoney(rawAt(colIdx(['iva', 'impuesto'])))),
    total,
    formaPago: bucket.formaPago,
    referencia: strAt(colIdx(['referencia', 'autorizacion', 'voucher', 'ref'])),
    cuenta: strAt(colIdx(['cuenta', 'banco', 'cuenta bancaria'])),
    rfcEmisor: strAt(colIdx(['rfc emisor'])),
    versionCfdi: strAt(colIdx(['version cfdi'])),
    uuid: strAt(colIdx(['uuid', 'folio fiscal'])),
    statusCfdi,
    statusUuid: strAt(colIdx(['status uuid'])),
    usuario,
    status,
    convertidoA: strAt(colIdx(['convertido a'])),
    categoria: strAt(colIdx(['categoria'])),
    bucketKey: bucket.bucketKey,
    bucketLabel: bucket.bucketLabel,
    isOnline: bucket.isOnline,
    isPhysicalCash: bucket.isPhysicalCash,
    isCancelled,
    isGlobalInvoice,
    isAbono,
  };
}

export function compactPaymentRecord(r: PaymentRecord): CompactPaymentRow {
  return {
    f: r.folio,
    fm: r.formato,
    d: r.dateIso,
    h: r.hora,
    cl: r.clave,
    n: r.nombre,
    nv: r.nivel,
    gg: r.gradoGrupo,
    tv: r.tipoVenta,
    c: r.concepto,
    p: r.periodo,
    im: r.importe,
    cg: r.cargos,
    ds: r.descuento,
    bk: r.beca,
    iv: r.iva,
    t: r.total,
    fp: r.formaPago,
    rf: r.referencia,
    ct: r.cuenta,
    u: r.usuario,
    st: r.status,
    uu: r.uuid ? r.uuid.slice(0, 12) : '',
  };
}

export function expandCompactPaymentRow(row: CompactPaymentRow, idx: number): PaymentRecord {
  const bucket = classifyPaymentBucket(row.fp, row.fm, row.u);
  const status = normalizeStatus(row.st);
  const isCancelled = status === 'CANCELADO' || status === 'CANCELADA';
  const isGlobalInvoice =
    status.includes('FACTURA GLOBAL') ||
    (row.fm === 'FACTURA-E' && (row.n || '').toUpperCase().includes('PUBLICO EN GENERAL')) ||
    (row.fm === 'FACTURA-E' && (row.c || '').toUpperCase().includes('INGRESOS DEL MES'));
  return {
    idx,
    folio: row.f || '',
    formato: row.fm || 'SIN FORMATO',
    dateIso: row.d || '',
    dateDisplay: formatDateDmy(row.d || ''),
    hora: row.h || '',
    clave: row.cl || '',
    nombre: row.n || '',
    datosRfc: '',
    cicloEscolar: '',
    periodoEscolar: '',
    nivel: row.nv || '',
    gradoGrupo: row.gg || '',
    tipoVenta: row.tv || '',
    concepto: row.c || 'SIN CONCEPTO',
    periodo: row.p || '',
    descripcion: '',
    unidad: '',
    cantidad: 1,
    importe: Number(row.im) || 0,
    cargos: Number(row.cg) || 0,
    descuento: Number(row.ds) || 0,
    beca: Number(row.bk) || 0,
    iva: Number(row.iv) || 0,
    total: Number(row.t) || 0,
    formaPago: bucket.formaPago,
    referencia: row.rf || '',
    cuenta: row.ct || '',
    rfcEmisor: '',
    versionCfdi: '',
    uuid: row.uu || '',
    statusCfdi: '',
    statusUuid: '',
    usuario: normalizeUser(row.u),
    status,
    convertidoA: '',
    categoria: '',
    bucketKey: bucket.bucketKey,
    bucketLabel: bucket.bucketLabel,
    isOnline: bucket.isOnline,
    isPhysicalCash: bucket.isPhysicalCash,
    isCancelled,
    isGlobalInvoice,
    isAbono: status === 'ABONO',
  };
}

export async function parsePaymentsFile(file: File): Promise<ParsedPaymentsFile> {
  const buf = await file.arrayBuffer();
  const ext = file.name.toLowerCase().split('.').pop() || '';
  let rawRows: unknown[][] = [];
  let encodingUsed = 'UTF-8';
  let sheetName = 'CSV';

  if (ext === 'csv' || ext === 'txt') {
    const utf8Text = new TextDecoder('utf-8', { fatal: false }).decode(buf);
    let finalText = utf8Text;
    // Detect Windows-1252 / Latin-1 exports (common in Mexican school ERP systems)
    if (utf8Text.includes('\uFFFD')) {
      finalText = new TextDecoder('windows-1252').decode(buf);
      encodingUsed = 'Windows-1252 (Latin-1)';
    }
    rawRows = parseCsvText(finalText.replace(/^\uFEFF/, ''));
  } else {
    encodingUsed = 'Excel';
    const wb = XLSX.read(buf, { type: 'array', raw: true });
    sheetName = wb.SheetNames[0] || 'Hoja1';
    const sheet = wb.Sheets[sheetName];
    rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
  }

  const nonEmptyRows = rawRows.filter((r) => Array.isArray(r) && r.some((c) => String(c ?? '').trim() !== ''));
  if (nonEmptyRows.length === 0) {
    throw new Error('El archivo está vacío.');
  }

  // Locate header row (skipping banner/title rows like "Lista de Pagos")
  let headerRowIdx = -1;
  const maxScan = Math.min(12, nonEmptyRows.length);
  for (let i = 0; i < maxScan; i++) {
    const normed = nonEmptyRows[i].map((c) => normalizeHeader(String(c ?? '')));
    const hasFolio = normed.some((h) => h === 'folio' || h === 'recibo' || h === 'ticket');
    const hasMoney = normed.some((h) => h === 'total' || h === 'importe' || h === 'monto' || h === 'total pagado');
    const hasDateOrMethod = normed.some((h) => h === 'fecha' || h === 'forma pago' || h === 'forma de pago');
    if ((hasFolio && hasMoney) || (hasMoney && hasDateOrMethod && normed.length >= 5)) {
      headerRowIdx = i;
      break;
    }
  }

  if (headerRowIdx < 0) {
    throw new Error(
      'No se encontraron encabezados válidos (Folio, Fecha, Total, Forma Pago). Verifica que sea el reporte "Lista de Pagos".'
    );
  }

  const headersNorm = nonEmptyRows[headerRowIdx].map((h) => normalizeHeader(String(h ?? '')));
  const headerMap = new Map<string, number>();
  headersNorm.forEach((h, i) => {
    if (h && !headerMap.has(h)) headerMap.set(h, i);
  });

  const colIdx = (aliases: string[]) => {
    for (const alias of aliases) {
      const n = normalizeHeader(alias);
      if (headerMap.has(n)) return headerMap.get(n)!;
    }
    for (const alias of aliases) {
      const n = normalizeHeader(alias);
      for (const [key, i] of headerMap.entries()) {
        if (key.includes(n)) return i;
      }
    }
    return -1;
  };

  const records: PaymentRecord[] = [];
  for (let i = headerRowIdx + 1; i < nonEmptyRows.length; i++) {
    const rec = buildRecordFromRow(records.length, colIdx, nonEmptyRows[i]);
    if (rec) records.push(rec);
  }

  if (records.length === 0) {
    throw new Error('No se encontraron registros de pago válidos en el archivo.');
  }

  const dates = records.map((r) => r.dateIso).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  const minDate = dates[0] || new Date().toISOString().slice(0, 10);
  const maxDate = dates[dates.length - 1] || minDate;

  const detectedMethods = Array.from(new Set(records.map((r) => r.bucketKey)));
  const detectedCashiers = Array.from(new Set(records.map((r) => r.usuario))).sort((a, b) =>
    a.localeCompare(b, 'es')
  );
  const detectedFormats = Array.from(new Set(records.map((r) => r.formato))).sort((a, b) =>
    a.localeCompare(b, 'es')
  );
  const cancelledCount = records.filter((r) => r.isCancelled).length;
  const globalRows = records.filter((r) => r.isGlobalInvoice && !r.isCancelled);
  const globalInvoiceTotal = roundMoney(globalRows.reduce((s, r) => s + r.total, 0));

  return {
    fileName: file.name,
    encodingUsed,
    sheetName,
    records,
    minDate,
    maxDate,
    detectedMethods,
    detectedCashiers,
    detectedFormats,
    cancelledCount,
    globalInvoiceCount: globalRows.length,
    globalInvoiceTotal,
    skippedHeaderLines: headerRowIdx,
  };
}

export function getIsoWeekInfo(dateIso: string): {
  key: string;
  label: string;
  dateFrom: string;
  dateTo: string;
} {
  const [y, m, d] = dateIso.split('-').map(Number);
  const date = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const dayNum = date.getUTCDay() || 7; // Monday=1 ... Sunday=7
  const monday = new Date(date);
  monday.setUTCDate(date.getUTCDate() - (dayNum - 1));
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  // ISO week number
  const thursday = new Date(monday);
  thursday.setUTCDate(monday.getUTCDate() + 3);
  const yearStart = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((thursday.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);

  const iso = (dt: Date) => dt.toISOString().slice(0, 10);
  const monIso = iso(monday);
  const sunIso = iso(sunday);
  const monDay = monday.getUTCDate();
  const sunDay = sunday.getUTCDate();
  const monM = MONTHS_ES_SHORT[monday.getUTCMonth()];
  const sunM = MONTHS_ES_SHORT[sunday.getUTCMonth()];
  const rangeText =
    monM === sunM
      ? `${monDay}–${sunDay} ${sunM} ${sunday.getUTCFullYear()}`
      : `${monDay} ${monM}–${sunDay} ${sunM} ${sunday.getUTCFullYear()}`;

  return {
    key: `${thursday.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`,
    label: `Sem ${weekNo} · ${rangeText}`,
    dateFrom: monIso,
    dateTo: sunIso,
  };
}

export function listAvailablePeriods(
  records: PaymentRecord[],
  expenses: CashExpenseItem[],
  periodType: CortePeriodType
): PeriodOption[] {
  const dates: string[] = [];
  for (const r of records) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(r.dateIso)) dates.push(r.dateIso);
  }
  for (const e of expenses) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(e.expenseDate)) dates.push(e.expenseDate);
  }
  if (dates.length === 0) return [];
  dates.sort();

  if (periodType === 'rango') {
    const min = dates[0];
    const max = dates[dates.length - 1];
    return [
      {
        key: `${min}_${max}`,
        label: min === max ? formatDateShortEs(min) : `${formatDateShortEs(min)} al ${formatDateShortEs(max)}`,
        dateFrom: min,
        dateTo: max,
        count: dates.length,
      },
    ];
  }

  const map = new Map<string, PeriodOption>();
  for (const d of dates) {
    let key = d;
    let label = formatDateShortEs(d);
    let dateFrom = d;
    let dateTo = d;

    if (periodType === 'semanal') {
      const info = getIsoWeekInfo(d);
      key = info.key;
      label = info.label;
      dateFrom = info.dateFrom;
      dateTo = info.dateTo;
    } else if (periodType === 'mensual') {
      const [yr, mo] = d.split('-');
      key = `${yr}-${mo}`;
      label = `${MONTHS_ES_FULL[Number(mo) - 1] || mo} ${yr}`;
      const lastDay = new Date(Date.UTC(Number(yr), Number(mo), 0)).getUTCDate();
      dateFrom = `${yr}-${mo}-01`;
      dateTo = `${yr}-${mo}-${String(lastDay).padStart(2, '0')}`;
    } else if (periodType === 'anual') {
      const yr = d.slice(0, 4);
      key = yr;
      label = `Año ${yr}`;
      dateFrom = `${yr}-01-01`;
      dateTo = `${yr}-12-31`;
    }

    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(key, { key, label, dateFrom, dateTo, count: 1 });
    }
  }

  return Array.from(map.values()).sort((a, b) => b.key.localeCompare(a.key));
}

export function buildCorteSummary(params: {
  records: PaymentRecord[];
  expenses: CashExpenseItem[];
  dateFrom: string;
  dateTo: string;
  includeGlobalInvoice: boolean;
  cashierFilter?: string; // empty or 'TODAS' = all
  formatFilter?: string; // empty or 'TODOS' = all
  bucketFilter?: string; // empty or 'TODAS' = all
}): CorteSummary {
  const {
    records,
    expenses,
    dateFrom,
    dateTo,
    includeGlobalInvoice,
    cashierFilter = '',
    formatFilter = '',
    bucketFilter = '',
  } = params;

  const normCashier = cashierFilter && cashierFilter !== 'TODAS' ? normalizeUser(cashierFilter) : '';
  const normFormat = formatFilter && formatFilter !== 'TODOS' ? formatFilter.toUpperCase() : '';
  const normBucket = bucketFilter && bucketFilter !== 'TODAS' ? bucketFilter : '';

  const inRange = (d: string) => {
    if (!dateFrom && !dateTo) return true;
    if (!d) return false;
    if (dateFrom && d < dateFrom) return false;
    if (dateTo && d > dateTo) return false;
    return true;
  };

  const scopedRecords = records.filter((r) => {
    if (!inRange(r.dateIso)) return false;
    if (normCashier && r.usuario !== normCashier) return false;
    if (normFormat && r.formato !== normFormat) return false;
    if (normBucket && r.bucketKey !== normBucket) return false;
    return true;
  });

  const cancelledRecords = scopedRecords.filter((r) => r.isCancelled);
  const globalInvoiceRecords = scopedRecords.filter((r) => !r.isCancelled && r.isGlobalInvoice);
  const activeRecords = scopedRecords.filter((r) => {
    if (r.isCancelled) return false;
    if (r.isGlobalInvoice && !includeGlobalInvoice) return false;
    return true;
  });

  const filteredExpenses = expenses.filter((e) => {
    if (!inRange(e.expenseDate)) return false;
    if (normCashier && normalizeUser(e.cashierName) !== normCashier) return false;
    if (normBucket && e.paymentMethod !== normBucket) return false;
    return true;
  });

  const allFolios = new Set<string>();
  const cancelledFolios = new Set<string>();
  const openpayFolios = new Set<string>();
  const bucketMap = new Map<
    string,
    PaymentBucketSummary & { folioSet: Set<string> }
  >();
  const cashierMap = new Map<
    string,
    CashierCutSummary & { folioSet: Set<string> }
  >();
  const dayMap = new Map<
    string,
    DailyCutSummary & { folioSet: Set<string> }
  >();
  const conceptMap = new Map<
    string,
    ConceptSummary & { folioSet: Set<string> }
  >();
  const formatMap = new Map<
    string,
    FormatSummary & { folioSet: Set<string> }
  >();

  const ensureBucket = (key: string) => {
    let b = bucketMap.get(key);
    if (!b) {
      const meta = getBucketMeta(key);
      b = {
        bucketKey: meta.bucketKey,
        label: meta.label,
        formaPago: meta.formaPago,
        isOnline: meta.isOnline,
        isPhysicalCash: meta.isPhysicalCash,
        rowCount: 0,
        folioCount: 0,
        ingresos: 0,
        egresos: 0,
        esperado: 0,
        folioSet: new Set<string>(),
      };
      bucketMap.set(key, b);
    }
    return b;
  };

  const ensureCashier = (usuario: string) => {
    let c = cashierMap.get(usuario);
    if (!c) {
      c = {
        usuario,
        isOnlineSystem: usuario === 'OPENPAY',
        rowCount: 0,
        folioCount: 0,
        importe: 0,
        cargos: 0,
        descuento: 0,
        beca: 0,
        iva: 0,
        ingresos: 0,
        egresos: 0,
        neto: 0,
        efectivoIngresos: 0,
        efectivoEgresos: 0,
        efectivoEsperado: 0,
        byBucket: {},
        byFormat: {},
        folioSet: new Set<string>(),
      };
      cashierMap.set(usuario, c);
    }
    return c;
  };

  const ensureDay = (dateIso: string) => {
    let d = dayMap.get(dateIso);
    if (!d) {
      d = {
        dateIso,
        dateDisplay: formatDateDmy(dateIso),
        rowCount: 0,
        folioCount: 0,
        ingresos: 0,
        egresos: 0,
        neto: 0,
        efectivoCaja: 0,
        openpayTotal: 0,
        byBucket: {},
        folioSet: new Set<string>(),
      };
      dayMap.set(dateIso, d);
    }
    return d;
  };

  let importe = 0;
  let cargos = 0;
  let descuento = 0;
  let beca = 0;
  let iva = 0;
  let totalIngresos = 0;
  let efectivoIngresos = 0;
  let openpayTotal = 0;
  let zeroTotalCount = 0;
  let abonoCount = 0;
  let abonoTotal = 0;

  for (const r of cancelledRecords) {
    if (r.folio) cancelledFolios.add(r.folio);
  }

  for (const r of activeRecords) {
    const folioKey = r.folio ? `${r.formato}:${r.folio}` : `row:${r.idx}`;
    allFolios.add(folioKey);
    if (r.total === 0) zeroTotalCount++;
    if (r.isAbono) {
      abonoCount++;
      abonoTotal += r.total;
    }

    importe += r.importe;
    cargos += r.cargos;
    descuento += r.descuento;
    beca += r.beca;
    iva += r.iva;
    totalIngresos += r.total;
    if (r.isPhysicalCash) efectivoIngresos += r.total;
    if (r.isOnline) {
      openpayTotal += r.total;
      openpayFolios.add(folioKey);
    }

    const b = ensureBucket(r.bucketKey);
    b.rowCount += 1;
    b.ingresos += r.total;
    b.folioSet.add(folioKey);

    const c = ensureCashier(r.usuario);
    c.rowCount += 1;
    c.folioSet.add(folioKey);
    c.importe += r.importe;
    c.cargos += r.cargos;
    c.descuento += r.descuento;
    c.beca += r.beca;
    c.iva += r.iva;
    c.ingresos += r.total;
    if (r.isPhysicalCash) c.efectivoIngresos += r.total;
    c.byBucket[r.bucketKey] = roundMoney((c.byBucket[r.bucketKey] || 0) + r.total);
    c.byFormat[r.formato] = roundMoney((c.byFormat[r.formato] || 0) + r.total);

    if (r.dateIso) {
      const d = ensureDay(r.dateIso);
      d.rowCount += 1;
      d.folioSet.add(folioKey);
      d.ingresos += r.total;
      if (r.isPhysicalCash) d.efectivoCaja += r.total;
      if (r.isOnline) d.openpayTotal += r.total;
      d.byBucket[r.bucketKey] = roundMoney((d.byBucket[r.bucketKey] || 0) + r.total);
    }

    const conceptKey = r.concepto.toUpperCase();
    let cp = conceptMap.get(conceptKey);
    if (!cp) {
      cp = {
        concepto: conceptKey,
        tipoVenta: r.tipoVenta || 'CONCEPTO',
        rowCount: 0,
        folioCount: 0,
        importe: 0,
        cargos: 0,
        descuento: 0,
        beca: 0,
        total: 0,
        folioSet: new Set<string>(),
      };
      conceptMap.set(conceptKey, cp);
    }
    cp.rowCount += 1;
    cp.folioSet.add(folioKey);
    cp.importe += r.importe;
    cp.cargos += r.cargos;
    cp.descuento += r.descuento;
    cp.beca += r.beca;
    cp.total += r.total;

    let fm = formatMap.get(r.formato);
    if (!fm) {
      fm = { formato: r.formato, rowCount: 0, folioCount: 0, total: 0, folioSet: new Set<string>() };
      formatMap.set(r.formato, fm);
    }
    fm.rowCount += 1;
    fm.folioSet.add(folioKey);
    fm.total += r.total;
  }

  let totalEgresos = 0;
  let efectivoEgresos = 0;
  for (const e of filteredExpenses) {
    const amt = Number(e.amount) || 0;
    totalEgresos += amt;
    const meta = getBucketMeta(e.paymentMethod || 'CAJA::EFECTIVO');
    const b = ensureBucket(meta.bucketKey);
    b.egresos += amt;
    if (meta.isPhysicalCash) efectivoEgresos += amt;

    const uKey = e.cashierName ? normalizeUser(e.cashierName) : 'GENERAL / CAJA';
    const c = ensureCashier(uKey);
    c.egresos += amt;
    if (meta.isPhysicalCash) c.efectivoEgresos += amt;

    if (e.expenseDate) {
      const d = ensureDay(e.expenseDate);
      d.egresos += amt;
      if (meta.isPhysicalCash) d.efectivoCaja -= amt;
    }
  }

  const bucketOrder = (b: PaymentBucketSummary) => {
    if (b.isPhysicalCash) return 0;
    if (!b.isOnline && b.formaPago === 'T.DEBITO') return 1;
    if (!b.isOnline && b.formaPago === 'T.CREDITO') return 2;
    if (!b.isOnline && b.formaPago === 'TRANSFER') return 3;
    if (!b.isOnline) return 4;
    if (b.isOnline && b.formaPago === 'T.DEBITO') return 10;
    if (b.isOnline && b.formaPago === 'T.CREDITO') return 11;
    if (b.isOnline && b.formaPago === 'TRANSFER') return 12;
    if (b.isOnline && b.formaPago === 'EFECTIVO') return 13;
    return 20;
  };

  const buckets: PaymentBucketSummary[] = Array.from(bucketMap.values())
    .map(({ folioSet, ...rest }) => ({
      ...rest,
      folioCount: folioSet.size,
      ingresos: roundMoney(rest.ingresos),
      egresos: roundMoney(rest.egresos),
      esperado: roundMoney(rest.ingresos - rest.egresos),
    }))
    .sort((a, b) => bucketOrder(a) - bucketOrder(b) || b.ingresos - a.ingresos);

  const cashiers: CashierCutSummary[] = Array.from(cashierMap.values())
    .map(({ folioSet, ...rest }) => ({
      ...rest,
      folioCount: folioSet.size,
      importe: roundMoney(rest.importe),
      cargos: roundMoney(rest.cargos),
      descuento: roundMoney(rest.descuento),
      beca: roundMoney(rest.beca),
      iva: roundMoney(rest.iva),
      ingresos: roundMoney(rest.ingresos),
      egresos: roundMoney(rest.egresos),
      neto: roundMoney(rest.ingresos - rest.egresos),
      efectivoIngresos: roundMoney(rest.efectivoIngresos),
      efectivoEgresos: roundMoney(rest.efectivoEgresos),
      efectivoEsperado: roundMoney(rest.efectivoIngresos - rest.efectivoEgresos),
    }))
    .sort((a, b) => b.ingresos - a.ingresos || b.egresos - a.egresos);

  const days: DailyCutSummary[] = Array.from(dayMap.values())
    .map(({ folioSet, ...rest }) => ({
      ...rest,
      folioCount: folioSet.size,
      ingresos: roundMoney(rest.ingresos),
      egresos: roundMoney(rest.egresos),
      neto: roundMoney(rest.ingresos - rest.egresos),
      efectivoCaja: roundMoney(rest.efectivoCaja),
      openpayTotal: roundMoney(rest.openpayTotal),
    }))
    .sort((a, b) => a.dateIso.localeCompare(b.dateIso));

  const concepts: ConceptSummary[] = Array.from(conceptMap.values())
    .map(({ folioSet, ...rest }) => ({
      ...rest,
      folioCount: folioSet.size,
      importe: roundMoney(rest.importe),
      cargos: roundMoney(rest.cargos),
      descuento: roundMoney(rest.descuento),
      beca: roundMoney(rest.beca),
      total: roundMoney(rest.total),
    }))
    .sort((a, b) => b.total - a.total);

  const formats: FormatSummary[] = Array.from(formatMap.values())
    .map(({ folioSet, ...rest }) => ({
      ...rest,
      folioCount: folioSet.size,
      total: roundMoney(rest.total),
    }))
    .sort((a, b) => b.total - a.total);

  const globalInvoiceTotal = roundMoney(globalInvoiceRecords.reduce((s, r) => s + r.total, 0));

  return {
    activeRecords,
    cancelledRecords,
    globalInvoiceRecords,
    filteredExpenses,
    totalRows: activeRecords.length,
    totalFolios: allFolios.size,
    cancelledCount: cancelledRecords.length,
    cancelledFolios: cancelledFolios.size,
    globalInvoiceCount: globalInvoiceRecords.length,
    globalInvoiceTotal,
    zeroTotalCount,
    abonoCount,
    abonoTotal: roundMoney(abonoTotal),
    importe: roundMoney(importe),
    cargos: roundMoney(cargos),
    descuento: roundMoney(descuento),
    beca: roundMoney(beca),
    iva: roundMoney(iva),
    totalIngresos: roundMoney(totalIngresos),
    totalEgresos: roundMoney(totalEgresos),
    netoEsperado: roundMoney(totalIngresos - totalEgresos),
    efectivoIngresos: roundMoney(efectivoIngresos),
    efectivoEgresos: roundMoney(efectivoEgresos),
    efectivoEsperado: roundMoney(efectivoIngresos - efectivoEgresos),
    openpayTotal: roundMoney(openpayTotal),
    openpayFolios: openpayFolios.size,
    buckets,
    cashiers,
    days,
    concepts,
    formats,
  };
}

export async function parseExpensesFile(file: File): Promise<
  {
    expenseDate: string;
    concept: string;
    category: string;
    paymentMethod: string;
    amount: number;
    cashierName: string;
    recipient: string;
    folioRef: string;
    notes: string;
  }[]
> {
  const buf = await file.arrayBuffer();
  const ext = file.name.toLowerCase().split('.').pop() || '';
  let rawRows: unknown[][] = [];

  if (ext === 'csv' || ext === 'txt') {
    const utf8Text = new TextDecoder('utf-8', { fatal: false }).decode(buf);
    const text = utf8Text.includes('\uFFFD')
      ? new TextDecoder('windows-1252').decode(buf)
      : utf8Text;
    rawRows = parseCsvText(text.replace(/^\uFEFF/, ''));
  } else {
    const wb = XLSX.read(buf, { type: 'array', raw: true });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
  }

  const nonEmpty = rawRows.filter((r) => Array.isArray(r) && r.some((c) => String(c ?? '').trim() !== ''));
  if (nonEmpty.length < 2) {
    throw new Error('El archivo de egresos debe incluir encabezados y al menos una fila.');
  }

  let headerIdx = 0;
  for (let i = 0; i < Math.min(6, nonEmpty.length); i++) {
    const n = nonEmpty[i].map((c) => normalizeHeader(String(c ?? '')));
    if (n.some((h) => h.includes('monto') || h.includes('importe') || h.includes('total'))) {
      headerIdx = i;
      break;
    }
  }
  const hMap = new Map<string, number>();
  nonEmpty[headerIdx].forEach((h, i) => {
    const k = normalizeHeader(String(h ?? ''));
    if (k && !hMap.has(k)) hMap.set(k, i);
  });
  const col = (aliases: string[]) => {
    for (const a of aliases) {
      const k = normalizeHeader(a);
      for (const [hk, idx] of hMap.entries()) {
        if (hk === k || hk.includes(k)) return idx;
      }
    }
    return -1;
  };

  const todayIso = new Date().toISOString().slice(0, 10);
  const out: {
    expenseDate: string;
    concept: string;
    category: string;
    paymentMethod: string;
    amount: number;
    cashierName: string;
    recipient: string;
    folioRef: string;
    notes: string;
  }[] = [];

  for (let i = headerIdx + 1; i < nonEmpty.length; i++) {
    const r = nonEmpty[i];
    const str = (idx: number) => (idx >= 0 && idx < r.length ? String(r[idx] ?? '').trim() : '');
    const amount = roundMoney(parseMoney(r[col(['monto', 'importe', 'total', 'cantidad', 'egreso'])]));
    const concept = str(col(['concepto', 'descripcion', 'gasto', 'detalle']));
    if (amount <= 0 || !concept) continue;

    const { dateIso } = parseDateValue(r[col(['fecha'])]);
    const rawMethod = str(col(['forma pago', 'metodo', 'forma de pago', 'pago']));
    const bucket = classifyPaymentBucket(rawMethod || 'EFECTIVO', 'TIRA', 'CAJA');
    out.push({
      expenseDate: dateIso || todayIso,
      concept: concept.slice(0, 180),
      category: (str(col(['categoria', 'rubro', 'tipo'])) || 'Otros gastos').slice(0, 80),
      paymentMethod: bucket.bucketKey,
      amount,
      cashierName: str(col(['cajera', 'usuario', 'responsable'])).toUpperCase().slice(0, 120),
      recipient: str(col(['beneficiario', 'proveedor', 'a quien'])).slice(0, 160),
      folioRef: str(col(['folio', 'recibo', 'comprobante', 'factura'])).slice(0, 80),
      notes: str(col(['notas', 'observaciones'])).slice(0, 600),
    });
  }

  if (out.length === 0) {
    throw new Error('No se encontraron egresos con Concepto y Monto mayor a 0.');
  }
  return out;
}
