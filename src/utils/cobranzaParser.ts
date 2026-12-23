import * as XLSX from 'xlsx';

export type AgingBucketId = 'al_corriente' | 'sem_1' | 'sem_2' | 'sem_3' | 'sem_4_plus';

export type AgingMode = 'auto' | 'weeks_col' | 'date_col' | 'amount_div';

export interface ColumnMapping {
  student: string;
  lastNameP: string;
  lastNameM: string;
  id: string;
  phone: string;
  tutorName: string;
  tutorPhone: string;
  group: string;
  semester: string;
  schedule: string;
  balance: string;
  totalCharged: string;
  totalPaid: string;
  weeksOverdue: string;
  dueDate: string;
}

export interface RawSheetData {
  fileName: string;
  sheetNames: string[];
  activeSheet: string;
  headers: string[];
  rows: Record<string, unknown>[];
  headerRowIndex: number;
}

export interface StudentDebtRecord {
  rowNum: number;
  student: string;
  id: string;
  phone: string;
  tutorName?: string;
  tutorPhone?: string;
  group: string;
  groupCode?: string;
  section?: string;
  groupStartDate?: string;
  semester: string;
  schedule: string;
  totalCharged: number;
  totalPaid: number;
  balance: number;
  weeksOverdue: number;
  daysOverdue: number | null;
  dueDateFormatted: string;
  bucket: AgingBucketId;
  agingSource: 'semanas' | 'fecha' | 'cuota' | 'saldo';
  conceptCount?: number;
}

export interface ParsedGroupSection {
  raw: string;
  normalized: string;
  matched: boolean;
  groupCode: string;
  semester: string;
  section: string;
  schedule: string;
  startDate: string;
}

export interface GroupSummary {
  label: string;
  totalStudents: number;
  debtorsCount: number;
  currentCount: number;
  totalBalance: number;
  totalPaid: number;
  totalCharged: number;
  delinquencyPct: number;
  bucketCounts: Record<AgingBucketId, number>;
}

export const AGING_BUCKETS: {
  id: AgingBucketId;
  label: string;
  shortLabel: string;
  hint: string;
  bg: string;
  border: string;
  text: string;
  bar: string;
}[] = [
  {
    id: 'al_corriente',
    label: 'Al corriente',
    shortLabel: '0 sem',
    hint: 'Sin adeudo vencido',
    bg: 'bg-[#E9F5F2]',
    border: 'border-[#A7D8CE]',
    text: 'text-[#0F766E]',
    bar: 'bg-[#0F766E]',
  },
  {
    id: 'sem_1',
    label: '1 semana',
    shortLabel: '1 sem',
    hint: '1 a 7 días de atraso',
    bg: 'bg-[#FEF8E8]',
    border: 'border-[#F2D591]',
    text: 'text-[#92400E]',
    bar: 'bg-[#D97706]',
  },
  {
    id: 'sem_2',
    label: '2 semanas',
    shortLabel: '2 sem',
    hint: '8 a 14 días de atraso',
    bg: 'bg-[#FFF3E6]',
    border: 'border-[#F4C28E]',
    text: 'text-[#9A3412]',
    bar: 'bg-[#EA580C]',
  },
  {
    id: 'sem_3',
    label: '3 semanas',
    shortLabel: '3 sem',
    hint: '15 a 21 días de atraso',
    bg: 'bg-[#FEEEEE]',
    border: 'border-[#F1B6B6]',
    text: 'text-[#991B1B]',
    bar: 'bg-[#DC2626]',
  },
  {
    id: 'sem_4_plus',
    label: '4+ semanas',
    shortLabel: '4+ sem',
    hint: '22+ días · Crítico',
    bg: 'bg-[#FCE8EC]',
    border: 'border-[#E6A3B0]',
    text: 'text-[#881337]',
    bar: 'bg-[#9F1239]',
  },
];

function normalizeText(value: unknown): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const HEADER_KEYWORDS = [
  'alumno',
  'estudiante',
  'nombre',
  'apellido',
  'paterno',
  'materno',
  'clave',
  'matricula',
  'grupo',
  'seccion',
  'horario',
  'turno',
  'modalidad',
  'semestre',
  'grado',
  'cuatrimestre',
  'cohorte',
  'curso',
  'saldo',
  'adeudo',
  'debe',
  'deuda',
  'pago',
  'pagado',
  'abonado',
  'importe',
  'total',
  'estatus',
  'estado',
  'vencim',
  'semana',
  'atraso',
  'mora',
  'telefono',
  'celular',
  'whatsapp',
  'tutor',
  'padre',
  'madre',
  'papa',
  'mama',
  'responsable',
  'acudiente',
  'colegiatura',
  'cuota',
];

function detectHeaderRow(matrix: unknown[][]): number {
  const limit = Math.min(matrix.length, 18);
  let bestIdx = 0;
  let bestScore = -1;

  for (let r = 0; r < limit; r++) {
    const row = matrix[r];
    if (!Array.isArray(row)) continue;
    const nonEmpty = row.filter((c) => String(c ?? '').trim().length > 0);
    if (nonEmpty.length < 2) continue;

    let kwMatches = 0;
    for (const cell of nonEmpty) {
      const n = normalizeText(cell);
      if (n.length === 0 || n.length > 48) continue;
      if (HEADER_KEYWORDS.some((kw) => n.includes(kw))) {
        kwMatches += 3;
      } else if (/^[a-z\s]+$/.test(n)) {
        kwMatches += 0.4;
      }
    }
    const score = kwMatches + Math.min(nonEmpty.length, 20) * 0.25;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = r;
    }
  }
  return bestIdx;
}

export function extractSheetRows(
  workbook: XLSX.WorkBook,
  sheetName: string,
  fileName: string
): RawSheetData {
  const sheet = workbook.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: true,
    defval: '',
  });

  if (matrix.length === 0) {
    return {
      fileName,
      sheetNames: workbook.SheetNames,
      activeSheet: sheetName,
      headers: [],
      rows: [],
      headerRowIndex: 0,
    };
  }

  const headerRowIndex = detectHeaderRow(matrix);
  const rawHeaders = (matrix[headerRowIndex] || []).map((c, idx) => {
    const cleaned = String(c ?? '').replace(/\s+/g, ' ').trim();
    return cleaned || `Columna ${idx + 1}`;
  });

  // Deduplicate identical header labels cleanly
  const seen = new Map<string, number>();
  const headers = rawHeaders.map((h) => {
    const count = seen.get(h) || 0;
    seen.set(h, count + 1);
    return count === 0 ? h : `${h} (${count + 1})`;
  });

  const rows: Record<string, unknown>[] = [];
  for (let r = headerRowIndex + 1; r < matrix.length; r++) {
    const rawRow = matrix[r];
    if (!Array.isArray(rawRow)) continue;
    const hasAnyValue = rawRow.some((cell) => String(cell ?? '').trim() !== '');
    if (!hasAnyValue) continue;
    const obj: Record<string, unknown> = {};
    headers.forEach((h, cIdx) => {
      obj[h] = rawRow[cIdx] ?? '';
    });
    // Ignore obvious total/footer summary rows
    const firstJoined = headers
      .slice(0, 3)
      .map((h) => normalizeText(obj[h]))
      .join(' ');
    if (
      /^(total|totales|suma|resumen|gran total|subtotal)\b/.test(firstJoined.trim())
    ) {
      continue;
    }
    rows.push(obj);
  }

  return {
    fileName,
    sheetNames: workbook.SheetNames,
    activeSheet: sheetName,
    headers,
    rows,
    headerRowIndex,
  };
}

export async function readWorkbookFromFile(file: File): Promise<XLSX.WorkBook> {
  const buffer = await file.arrayBuffer();
  return XLSX.read(buffer, { type: 'array', cellDates: true });
}

function findBestHeader(headers: string[], patterns: RegExp[], exclude?: RegExp[]): string {
  for (const pat of patterns) {
    const match = headers.find((h) => {
      const n = normalizeText(h);
      if (exclude && exclude.some((ex) => ex.test(n))) return false;
      return pat.test(n);
    });
    if (match) return match;
  }
  return '';
}

function formatSemesterLabel(numStr: string): string {
  const n = Number(numStr);
  if (!Number.isFinite(n) || n <= 0) return '';
  return `${n}° Semestre`;
}

function normalizeScheduleToken(raw: string): string {
  const upper = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/\s+/g, ' ')
    .trim();
  if (/^L\s*[-/]\s*V\s+MAT/.test(upper)) return 'L-V MAT';
  if (/^L\s*[-/]\s*V\s+VESP/.test(upper)) return 'L-V VESP';
  if (/^L\s*[-/]\s*V\s+NOCT/.test(upper)) return 'L-V NOCT';
  if (/^L\s*[-/]\s*V\s+MIX/.test(upper)) return 'L-V MIX';
  if (/^SAB(?:\s*[-–]\s*DIS(?:C)?)?/.test(upper)) return 'SAB-DIS';
  if (/^DOM(?:\s*[-–]\s*DIS(?:C)?)?/.test(upper)) return 'DOM-DIS';
  if (/^MAT(?:UTINO)?$/.test(upper)) return 'MAT';
  if (/^VESP(?:ERTINO)?$/.test(upper)) return 'VESP';
  if (/^NOCT(?:URNO)?$/.test(upper)) return 'NOCT';
  return upper;
}

/**
 * Parses institutional group/section labels such as:
 *   "1-1A SAB-DIS 08/08/2026"
 *   "1-1B L-V MAT 03/ago/26"
 *   "1-1C L-V VESP 31/AGO/26"
 *   "1-1D L-V VESP 08/SEPT/26"
 *   "3-3A L-V MAT-03 AGO-2026"
 *   "4-4B SAB-DIS 08/08/2026"
 */
export function parseGroupSectionLabel(rawVal: unknown): ParsedGroupSection {
  const raw = String(rawVal ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!raw) {
    return {
      raw: '',
      normalized: '',
      matched: false,
      groupCode: '',
      semester: '',
      section: '',
      schedule: '',
      startDate: '',
    };
  }

  // Primary pattern: optional prefix "1-" + code "1A" + shift/schedule + optional date
  const fullRe =
    /^(?:(\d{1,2})\s*[-–]\s*)?(\d{1,2})([A-Za-z])(?:\s+|[-–]+)(L\s*[-/]\s*V\s*(?:MAT|VESP|NOCT|MIX)(?:UTINO|ERTINO)?|SAB(?:ATINO)?(?:\s*[-–]\s*DIS(?:C(?:ONTINUO)?)?)?|DOM(?:INICAL)?(?:\s*[-–]\s*DIS(?:C)?)?|MATUTINO|VESPERTINO|NOCTURNO|MAT|VESP|NOCT)(?:[\s\-–]+(.+))?$/i;
  const fullMatch = raw.match(fullRe);
  if (fullMatch) {
    const semPrefix = fullMatch[1] || '';
    const semDigit = fullMatch[2];
    const secLetter = fullMatch[3].toUpperCase();
    const schedNorm = normalizeScheduleToken(fullMatch[4]);
    const dateTail = (fullMatch[5] || '')
      .replace(/^[-–\s]+/, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase();
    const groupCode = semPrefix ? `${semPrefix}-${semDigit}${secLetter}` : `${semDigit}${secLetter}`;
    const semester = formatSemesterLabel(semPrefix || semDigit);
    const normalized = [groupCode, schedNorm, dateTail].filter(Boolean).join(' ');
    return {
      raw,
      normalized,
      matched: true,
      groupCode,
      semester,
      section: secLetter,
      schedule: schedNorm,
      startDate: dateTail,
    };
  }

  // Secondary pattern: compact code only, e.g. "1-1A" or "3A"
  const compactRe = /^(?:(\d{1,2})\s*[-–]\s*)?(\d{1,2})([A-Za-z])$/;
  const compactMatch = raw.match(compactRe);
  if (compactMatch) {
    const semPrefix = compactMatch[1] || '';
    const semDigit = compactMatch[2];
    const secLetter = compactMatch[3].toUpperCase();
    const groupCode = semPrefix ? `${semPrefix}-${semDigit}${secLetter}` : `${semDigit}${secLetter}`;
    return {
      raw,
      normalized: groupCode,
      matched: true,
      groupCode,
      semester: formatSemesterLabel(semPrefix || semDigit),
      section: secLetter,
      schedule: '',
      startDate: '',
    };
  }

  return {
    raw,
    normalized: raw,
    matched: false,
    groupCode: raw,
    semester: '',
    section: '',
    schedule: '',
    startDate: '',
  };
}

function detectGroupColumnByContent(
  headers: string[],
  rows?: Record<string, unknown>[],
  excludeHeaders: Set<string> = new Set()
): string {
  if (!rows || rows.length === 0) return '';
  const sample = rows.slice(0, 80);
  let bestHeader = '';
  let bestScore = 0;

  for (const h of headers) {
    if (excludeHeaders.has(h)) continue;
    let nonEmpty = 0;
    let matchedCount = 0;
    let fullPatternCount = 0;
    for (const row of sample) {
      const val = String(row[h] ?? '').trim();
      if (!val) continue;
      nonEmpty += 1;
      const parsed = parseGroupSectionLabel(val);
      if (parsed.matched) {
        matchedCount += 1;
        if (parsed.schedule) fullPatternCount += 1;
      }
    }
    if (nonEmpty === 0) continue;
    const ratio = matchedCount / nonEmpty;
    // Require strong signal: at least 2 full pattern hits (like "1-1A SAB-DIS ...") or >= 50% matching codes
    if (fullPatternCount >= 2 || (matchedCount >= 3 && ratio >= 0.5)) {
      const score = fullPatternCount * 3 + matchedCount + ratio * 10;
      if (score > bestScore) {
        bestScore = score;
        bestHeader = h;
      }
    }
  }
  return bestHeader;
}

export function autoDetectMapping(
  headers: string[],
  rows?: Record<string, unknown>[]
): ColumnMapping {
  const student = findBestHeader(
    headers,
    [
      /^nombre del alumno$/,
      /^nombre completo$/,
      /\balumno\b/,
      /\bestudiante\b/,
      /^nombre$/,
      /\bnombre\b/,
      /\bcliente\b/,
    ],
    [
      /grupo/, /seccion/, /escuela/, /plantel/, /carrera/, /nivel/, /concepto/, /materia/,
      /curso/, /tutor/, /padre/, /madre/, /papa/, /mama/, /responsable/, /acudiente/,
      /emergencia/, /tel/, /cel/, /whats/, /apellido/,
    ]
  );
  const lastNameP = findBestHeader(
    headers,
    [
      /\bapellido\s*p\b/,
      /\bapellido\s*paterno\b/,
      /\bprimer\s*apellido\b/,
      /\bpaterno\b/,
      /\bapellidos\b/,
    ],
    [/materno/, /tutor/, /padre/, /madre/, /papa/, /mama/, /responsable/, /acudiente/]
  );
  const lastNameM = findBestHeader(
    headers,
    [
      /\bapellido\s*m\b/,
      /\bapellido\s*materno\b/,
      /\bsegundo\s*apellido\b/,
      /\bmaterno\b/,
    ],
    [/paterno/, /tutor/, /padre/, /madre/, /papa/, /mama/, /responsable/, /acudiente/]
  );
  const id = findBestHeader(headers, [
    /\bmatricula\b/,
    /\bclave\b/,
    /\bcontrol\b/,
    /\bfolio\b/,
    /\bid\b/,
    /\bcodigo\b/,
  ]);
  const tutorExcludePhone = /tutor|padre|madre|papa|mama|responsable|acudiente|familiar|emergencia|alterno|casa|\b2\b/;
  const phone =
    findBestHeader(
      headers,
      [
        /\b(tel|telefono|cel|celular|whatsapp|movil).*alumno\b/,
        /\balumno.*(tel|telefono|cel|celular|whatsapp|movil)\b/,
        /\bwhatsapp\b/,
        /\bcelular\b/,
        /\btelefono\b/,
        /\btel\b/,
        /\bmovil\b/,
        /\bcontacto\b/,
      ],
      [tutorExcludePhone]
    ) || '';
  const tutorPhone = findBestHeader(
    headers,
    [
      /\b(tel|telefono|cel|celular|whatsapp|movil|contacto).*(tutor|padre|madre|papa|mama|responsable|acudiente|familiar)\b/,
      /\b(tutor|padre|madre|papa|mama|responsable|acudiente|familiar).*(tel|telefono|cel|celular|whatsapp|movil|contacto)\b/,
      /\b(tel|telefono|cel|celular|whatsapp).*(emergencia|alterno|casa)\b/,
      /\btelefono\s*2\b/,
      /\btel\s*2\b/,
      /\bcelular\s*2\b/,
      /\bcel\s*2\b/,
    ],
    phone ? [new RegExp(`^${normalizeText(phone)}$`)] : undefined
  );
  const tutorName = findBestHeader(
    headers,
    [
      /\bnombre.*(tutor|padre|madre|papa|mama|responsable|acudiente|familiar)\b/,
      /\b(tutor|padre|madre|papa|mama|responsable|acudiente).*nombre\b/,
      /\bpadre de familia\b/,
      /\btutor legal\b/,
      /\btutor\b/,
      /\bpadre\b/,
      /\bmadre\b/,
      /\bpapa\b/,
      /\bmama\b/,
      /\bresponsable\b/,
      /\bacudiente\b/,
    ],
    [/tel/, /cel/, /whats/, /phone/, /movil/, /correo/, /email/, /numero/, /ocupacion/, /empresa/, /direccion/]
  );
  const resolvedPhone =
    phone ||
    findBestHeader(
      headers,
      [/\bwhatsapp\b/, /\bcelular\b/, /\btelefono\b/, /\btel\b/, /\bmovil\b/, /\bcontacto\b/],
      tutorPhone ? [new RegExp(`^${normalizeText(tutorPhone)}$`)] : undefined
    );
  const groupByHeader = findBestHeader(headers, [
    /\bgrupo.*seccion\b/,
    /\bseccion.*grupo\b/,
    /\bgrupo\b/,
    /\bseccion\b/,
    /\bsalon\b/,
    /\baula\b/,
    /\bclase\b/,
    /\bcohorte\b/,
  ]);
  const usedForOther = new Set(
    [student, lastNameP, lastNameM, id, resolvedPhone, tutorName, tutorPhone].filter(Boolean)
  );
  const groupByContent = detectGroupColumnByContent(headers, rows, usedForOther);
  const group = groupByContent || groupByHeader;

  return {
    student,
    lastNameP,
    lastNameM,
    id,
    phone: resolvedPhone,
    tutorName,
    tutorPhone,
    group,
    semester: findBestHeader(headers, [
      /\bsemestre\b/,
      /\bcuatrimestre\b/,
      /\bgrado\b/,
      /\bnivel\b/,
      /\bmodulo\b/,
      /\bperiodo\b/,
    ]),
    schedule: findBestHeader(headers, [
      /\bhorario\b/,
      /\bturno\b/,
      /\bmodalidad\b/,
      /\bjornada\b/,
      /\bdia\b/,
    ]),
    balance: findBestHeader(
      headers,
      [
        /\bsaldo pendiente\b/,
        /\bsaldo vencido\b/,
        /\bsaldo actual\b/,
        /\badeudo\b/,
        /\bsaldo\b/,
        /\bdeuda\b/,
        /\bpor cobrar\b/,
        /\bpendiente\b/,
        /\bmonto vencido\b/,
        /\bdebe\b/,
      ],
      [/favor/, /fecha/, /pagado/]
    ),
    totalCharged: findBestHeader(
      headers,
      [
        /\btotal a pagar\b/,
        /\bcargo total\b/,
        /\bimporte total\b/,
        /\btotal cargo\b/,
        /\bcargos\b/,
        /\bimporte\b/,
        /\bmonto total\b/,
        /\btotal\b/,
      ],
      [/pagado/, /abono/, /saldo/, /adeudo/, /pendiente/]
    ),
    totalPaid: findBestHeader(headers, [
      /\btotal pagado\b/,
      /\bpagado\b/,
      /\babonado\b/,
      /\babonos\b/,
      /\bcobrado\b/,
      /\bpagos realizados\b/,
    ]),
    weeksOverdue: findBestHeader(headers, [
      /\bsemanas vencid/,
      /\bsemanas atras/,
      /\bsemanas de atraso/,
      /\bsemanas adeudo/,
      /\bsemanas pendientes/,
      /\bpagos vencidos\b/,
      /\bparcialidades vencidas\b/,
      /\bcuotas vencidas\b/,
      /\bsemanas\b/,
      /\batraso\b/,
      /\bmora\b/,
    ]),
    dueDate: findBestHeader(headers, [
      /\bfecha de vencimiento\b/,
      /\bfecha vencimiento\b/,
      /\bvencimiento\b/,
      /\bultimo pago\b/,
      /\bfecha ultimo pago\b/,
      /\bfecha de pago\b/,
      /\bprox.*pago\b/,
      /\bfecha limite\b/,
      /\bfecha\b/,
    ]),
  };
}

export function parseMoney(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (raw === null || raw === undefined) return 0;
  let str = String(raw).trim();
  if (!str) return 0;
  // Keep digits, comma, dot, minus
  const isNeg = /^\(.*\)$/.test(str) || str.startsWith('-');
  str = str.replace(/[^0-9.,]/g, '');
  if (!str) return 0;

  // Handle Mexican "1,250.50" vs European "1.250,50"
  const lastComma = str.lastIndexOf(',');
  const lastDot = str.lastIndexOf('.');
  if (lastComma > lastDot && lastDot !== -1) {
    str = str.replace(/\./g, '').replace(',', '.');
  } else if (lastComma !== -1 && lastDot === -1) {
    const after = str.slice(lastComma + 1);
    str = after.length === 2 ? str.replace(',', '.') : str.replace(/,/g, '');
  } else {
    str = str.replace(/,/g, '');
  }

  const num = Number(str);
  if (!Number.isFinite(num)) return 0;
  return isNeg ? -Math.abs(num) : num;
}

export function parseDate(raw: unknown): Date | null {
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return new Date(raw.getFullYear(), raw.getMonth(), raw.getDate());
  }
  if (typeof raw === 'number' && raw > 25000 && raw < 80000) {
    // Excel serial date
    const d = XLSX.SSF.parse_date_code(raw);
    if (d) return new Date(d.y, d.m - 1, d.d);
  }
  const str = String(raw ?? '').trim();
  if (!str) return null;

  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = str.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    let year = Number(dmy[3]);
    if (year < 100) year += 2000;
    const date = new Date(year, month - 1, day);
    if (!Number.isNaN(date.getTime()) && date.getMonth() === month - 1) return date;
  }
  // YYYY-MM-DD
  const ymd = str.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/);
  if (ymd) {
    const date = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
    if (!Number.isNaN(date.getTime())) return date;
  }
  const fallback = new Date(str);
  if (!Number.isNaN(fallback.getTime())) {
    return new Date(fallback.getFullYear(), fallback.getMonth(), fallback.getDate());
  }
  return null;
}

function formatDateEs(date: Date | null): string {
  if (!date) return '—';
  return date.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function parseWeeksNumber(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.max(0, Math.round(raw));
  }
  const str = String(raw ?? '').trim();
  if (!str) return null;
  const match = str.match(/(\d+(?:[.,]\d+)?)/);
  if (!match) return null;
  const val = Number(match[1].replace(',', '.'));
  if (!Number.isFinite(val)) return null;
  return Math.max(0, Math.round(val));
}

export function classifyBucket(weeksOverdue: number, balance: number): AgingBucketId {
  if (balance <= 0.01 && weeksOverdue <= 0) return 'al_corriente';
  if (weeksOverdue <= 0) return balance > 0.01 ? 'sem_1' : 'al_corriente';
  if (weeksOverdue === 1) return 'sem_1';
  if (weeksOverdue === 2) return 'sem_2';
  if (weeksOverdue === 3) return 'sem_3';
  return 'sem_4_plus';
}

export function processRecords(
  rows: Record<string, unknown>[],
  mapping: ColumnMapping,
  options: {
    agingMode: AgingMode;
    cutoffDateStr: string;
    weeklyFee: number;
  }
): StudentDebtRecord[] {
  const cutoff = parseDate(options.cutoffDateStr) || new Date();
  const cutoffMid = new Date(cutoff.getFullYear(), cutoff.getMonth(), cutoff.getDate());

  return rows.map((row, idx) => {
    const firstName = String(mapping.student ? row[mapping.student] ?? '' : '').trim();
    const apPat = String(mapping.lastNameP ? row[mapping.lastNameP] ?? '' : '').trim();
    const apMat = String(mapping.lastNameM ? row[mapping.lastNameM] ?? '' : '').trim();
    const nameParts: string[] = [];
    if (firstName) nameParts.push(firstName);
    if (apPat && !normalizeText(firstName).includes(normalizeText(apPat))) nameParts.push(apPat);
    if (apMat && !normalizeText(firstName).includes(normalizeText(apMat))) nameParts.push(apMat);
    const student = nameParts.join(' ').replace(/\s+/g, ' ').trim() || `Alumno #${idx + 1}`;
    const id = String(mapping.id ? row[mapping.id] ?? '' : '').trim();
    const phone = String(mapping.phone ? row[mapping.phone] ?? '' : '').replace(/\D/g, '');
    const tutorName = String(mapping.tutorName ? row[mapping.tutorName] ?? '' : '').trim();
    const tutorPhone = String(mapping.tutorPhone ? row[mapping.tutorPhone] ?? '' : '').replace(/\D/g, '');
    const rawGroupCell = String(mapping.group ? row[mapping.group] ?? '' : '').trim();
    const parsedGroup = parseGroupSectionLabel(rawGroupCell);
    const group = parsedGroup.matched ? parsedGroup.normalized : rawGroupCell || 'Sin grupo';
    const explicitSemester = String(mapping.semester ? row[mapping.semester] ?? '' : '').trim();
    const explicitSchedule = String(mapping.schedule ? row[mapping.schedule] ?? '' : '').trim();
    const semester = explicitSemester || parsedGroup.semester || 'Sin semestre';
    const schedule = explicitSchedule || parsedGroup.schedule || 'Sin horario';

    const rawCharged = mapping.totalCharged ? parseMoney(row[mapping.totalCharged]) : 0;
    const rawPaid = mapping.totalPaid ? parseMoney(row[mapping.totalPaid]) : 0;
    let balance = mapping.balance ? parseMoney(row[mapping.balance]) : 0;

    if (!mapping.balance && (mapping.totalCharged || mapping.totalPaid)) {
      balance = Math.max(0, rawCharged - rawPaid);
    }

    const totalCharged =
      rawCharged > 0 ? rawCharged : Math.max(balance + rawPaid, balance);
    const totalPaid =
      mapping.totalPaid ? rawPaid : Math.max(0, totalCharged - balance);

    const parsedDate = mapping.dueDate ? parseDate(row[mapping.dueDate]) : null;
    const daysOverdue =
      parsedDate !== null
        ? Math.max(0, Math.floor((cutoffMid.getTime() - parsedDate.getTime()) / 86400000))
        : null;
    const weeksFromCol = mapping.weeksOverdue ? parseWeeksNumber(row[mapping.weeksOverdue]) : null;
    const weeksFromDate = daysOverdue !== null ? (daysOverdue > 0 ? Math.ceil(daysOverdue / 7) : 0) : null;
    const weeksFromAmount =
      options.weeklyFee > 0 && balance > 0.01 ? Math.max(1, Math.ceil(balance / options.weeklyFee)) : 0;

    let weeksOverdue = 0;
    let agingSource: StudentDebtRecord['agingSource'] = 'saldo';

    if (balance <= 0.01 && (options.agingMode === 'auto' || options.agingMode === 'amount_div')) {
      weeksOverdue = 0;
      agingSource = 'saldo';
    } else if (options.agingMode === 'weeks_col' && weeksFromCol !== null) {
      weeksOverdue = weeksFromCol;
      agingSource = 'semanas';
    } else if (options.agingMode === 'date_col' && weeksFromDate !== null) {
      weeksOverdue = balance > 0.01 ? weeksFromDate : 0;
      agingSource = 'fecha';
    } else if (options.agingMode === 'amount_div' && options.weeklyFee > 0) {
      weeksOverdue = weeksFromAmount;
      agingSource = 'cuota';
    } else {
      // Auto mode priority: explicit weeks column -> due date -> amount / weekly fee
      if (weeksFromCol !== null && (balance > 0.01 || weeksFromCol > 0)) {
        weeksOverdue = weeksFromCol;
        agingSource = 'semanas';
      } else if (weeksFromDate !== null && balance > 0.01) {
        weeksOverdue = weeksFromDate;
        agingSource = 'fecha';
      } else if (balance > 0.01 && options.weeklyFee > 0) {
        weeksOverdue = weeksFromAmount;
        agingSource = 'cuota';
      } else {
        weeksOverdue = balance > 0.01 ? 1 : 0;
        agingSource = 'saldo';
      }
    }

    const effectiveBalance = Math.max(0, Math.round(balance * 100) / 100);
    const bucket = classifyBucket(weeksOverdue, effectiveBalance);

    return {
      rowNum: idx + 1,
      student,
      id,
      phone,
      tutorName,
      tutorPhone,
      group,
      groupCode: parsedGroup.matched ? parsedGroup.groupCode : group,
      section: parsedGroup.matched ? parsedGroup.section : '',
      groupStartDate: parsedGroup.startDate,
      semester,
      schedule,
      totalCharged: Math.round(Math.max(0, totalCharged) * 100) / 100,
      totalPaid: Math.round(Math.max(0, totalPaid) * 100) / 100,
      balance: effectiveBalance,
      weeksOverdue: effectiveBalance <= 0.01 && bucket === 'al_corriente' ? 0 : weeksOverdue,
      daysOverdue,
      dueDateFormatted: formatDateEs(parsedDate),
      bucket,
      agingSource,
    };
  });
}

/**
 * Consolidates repeated tuition/charge rows belonging to the same student
 * (for example, exports like "deudores diciembre 20.xlsx" where each overdue
 * week of $150 is emitted as its own row with the same Clave / Alumno).
 */
export function consolidateRecordsByStudent(
  records: StudentDebtRecord[],
  options: { weeklyFee: number }
): { records: StudentDebtRecord[]; rawRowCount: number; duplicatesMerged: number } {
  const rawRowCount = records.length;
  const map = new Map<string, StudentDebtRecord & { _debtRows: number; _maxExplicitWeeks: number; _hasExplicitWeeks: boolean }>();

  for (const r of records) {
    const idNorm = r.id.trim().toLowerCase();
    const nameNorm = normalizeText(r.student);
    const key = idNorm ? `id:${idNorm}` : `nm:${nameNorm}|${normalizeText(r.group)}`;

    const existing = map.get(key);
    const isDebtRow = r.balance > 0.01;
    const isExplicitWeeks = r.agingSource === 'semanas';

    if (!existing) {
      map.set(key, {
        ...r,
        conceptCount: 1,
        _debtRows: isDebtRow ? 1 : 0,
        _maxExplicitWeeks: r.weeksOverdue,
        _hasExplicitWeeks: isExplicitWeeks,
      });
    } else {
      existing.totalCharged = Math.round((existing.totalCharged + r.totalCharged) * 100) / 100;
      existing.totalPaid = Math.round((existing.totalPaid + r.totalPaid) * 100) / 100;
      existing.balance = Math.round((existing.balance + r.balance) * 100) / 100;
      existing.conceptCount = (existing.conceptCount || 1) + 1;
      if (isDebtRow) existing._debtRows += 1;
      if (isExplicitWeeks) {
        existing._hasExplicitWeeks = true;
        existing._maxExplicitWeeks = Math.max(existing._maxExplicitWeeks, r.weeksOverdue);
      }
      // Keep richest contact info & oldest due date
      if (!existing.phone && r.phone) existing.phone = r.phone;
      if (!existing.tutorName && r.tutorName) existing.tutorName = r.tutorName;
      if (!existing.tutorPhone && r.tutorPhone) existing.tutorPhone = r.tutorPhone;
      if ((existing.group === 'Sin grupo' || !existing.group) && r.group) existing.group = r.group;
      if (existing.semester === 'Sin semestre' && r.semester !== 'Sin semestre') existing.semester = r.semester;
      if (existing.schedule === 'Sin horario' && r.schedule !== 'Sin horario') existing.schedule = r.schedule;
      if (r.student.length > existing.student.length) existing.student = r.student;
      if (r.daysOverdue !== null && (existing.daysOverdue === null || r.daysOverdue > existing.daysOverdue)) {
        existing.daysOverdue = r.daysOverdue;
        existing.dueDateFormatted = r.dueDateFormatted;
      }
    }
  }

  const consolidated: StudentDebtRecord[] = [];
  for (const entry of map.values()) {
    const { _debtRows, _maxExplicitWeeks, _hasExplicitWeeks, ...base } = entry;
    let weeksOverdue = base.weeksOverdue;
    if (base.balance <= 0.01) {
      weeksOverdue = 0;
    } else if (_hasExplicitWeeks) {
      weeksOverdue = Math.max(_maxExplicitWeeks, _debtRows);
    } else if ((base.conceptCount || 1) > 1 && _debtRows > 1) {
      // Multiple unpaid tuition rows for the same student (e.g. 15 rows × $150 = 15 sem)
      weeksOverdue = _debtRows;
    } else if (base.daysOverdue !== null && base.daysOverdue > 0) {
      weeksOverdue = Math.ceil(base.daysOverdue / 7);
    } else if (options.weeklyFee > 0) {
      weeksOverdue = Math.max(1, Math.ceil(base.balance / options.weeklyFee));
    } else {
      weeksOverdue = _debtRows > 0 ? _debtRows : 1;
    }

    const bucket = classifyBucket(weeksOverdue, base.balance);
    consolidated.push({
      ...base,
      weeksOverdue,
      bucket,
      agingSource: (base.conceptCount || 1) > 1 && !_hasExplicitWeeks ? 'semanas' : base.agingSource,
    });
  }

  return {
    records: consolidated,
    rawRowCount,
    duplicatesMerged: Math.max(0, rawRowCount - consolidated.length),
  };
}

export function buildDimensionSummary(
  records: StudentDebtRecord[],
  key: 'group' | 'semester' | 'schedule'
): GroupSummary[] {
  const map = new Map<string, GroupSummary>();
  for (const r of records) {
    const label = r[key] || 'Sin dato';
    let entry = map.get(label);
    if (!entry) {
      entry = {
        label,
        totalStudents: 0,
        debtorsCount: 0,
        currentCount: 0,
        totalBalance: 0,
        totalPaid: 0,
        totalCharged: 0,
        delinquencyPct: 0,
        bucketCounts: {
          al_corriente: 0,
          sem_1: 0,
          sem_2: 0,
          sem_3: 0,
          sem_4_plus: 0,
        },
      };
      map.set(label, entry);
    }
    entry.totalStudents += 1;
    if (r.bucket === 'al_corriente') entry.currentCount += 1;
    else entry.debtorsCount += 1;
    entry.totalBalance += r.balance;
    entry.totalPaid += r.totalPaid;
    entry.totalCharged += r.totalCharged;
    entry.bucketCounts[r.bucket] += 1;
  }

  const list = Array.from(map.values()).map((e) => ({
    ...e,
    totalBalance: Math.round(e.totalBalance * 100) / 100,
    totalPaid: Math.round(e.totalPaid * 100) / 100,
    totalCharged: Math.round(e.totalCharged * 100) / 100,
    delinquencyPct: e.totalStudents > 0 ? Math.round((e.debtorsCount / e.totalStudents) * 100) : 0,
  }));

  return list.sort((a, b) => b.totalBalance - a.totalBalance || b.debtorsCount - a.debtorsCount);
}

export function formatMxn(amount: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPhoneDisplay(raw?: string): string {
  const str = String(raw || '').trim();
  if (!str) return '';
  const digits = str.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 7) {
    return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  if (digits.length === 12 && digits.startsWith('52')) {
    return `${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  if (digits.length === 13 && digits.startsWith('521')) {
    return `${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }
  if (digits.length === 20) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 10)} / ${digits.slice(10, 13)} ${digits.slice(13, 16)} ${digits.slice(16, 20)}`;
  }
  if (digits.length === 30) {
    return [0, 10, 20]
      .map((i) => `${digits.slice(i, i + 3)} ${digits.slice(i + 3, i + 6)} ${digits.slice(i + 6, i + 10)}`)
      .join(' / ');
  }
  return digits;
}

export function buildDemoSheetData(): RawSheetData {
  const headers = [
    'Matrícula',
    'Nombre del Alumno',
    'Grupo',
    'Semestre',
    'Horario',
    'Teléfono',
    'Total Cargos',
    'Total Pagado',
    'Saldo Pendiente',
    'Semanas Vencidas',
    'Fecha Vencimiento',
  ];

  const today = new Date();
  const daysAgo = (d: number) => {
    const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() - d);
    const dd = String(dt.getDate()).padStart(2, '0');
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${dt.getFullYear()}`;
  };

  const sample: (string | number)[][] = [
    ['A-1001', 'Sofía Martínez López (Ejemplo)', '1A', '1° Semestre', 'Matutino', '8441001001', 2800, 2800, 0, 0, daysAgo(0)],
    ['A-1002', 'Diego Hernández Ruiz (Ejemplo)', '1A', '1° Semestre', 'Matutino', '8441001002', 2800, 2450, 350, 1, daysAgo(5)],
    ['A-1003', 'Valeria Gómez Castro (Ejemplo)', '1A', '1° Semestre', 'Matutino', '8441001003', 2800, 2100, 700, 2, daysAgo(12)],
    ['A-1004', 'Mateo Rodríguez Pérez (Ejemplo)', '1A', '1° Semestre', 'Matutino', '8441001004', 2800, 1400, 1400, 4, daysAgo(29)],
    ['A-1005', 'Camila Torres Navarro (Ejemplo)', '1A', '1° Semestre', 'Matutino', '8441001005', 2800, 2800, 0, 0, daysAgo(0)],
    ['A-1006', 'Emiliano Cruz Vargas (Ejemplo)', '1B', '1° Semestre', 'Vespertino', '8441001006', 2800, 1750, 1050, 3, daysAgo(19)],
    ['A-1007', 'Regina Morales Díaz (Ejemplo)', '1B', '1° Semestre', 'Vespertino', '8441001007', 2800, 2800, 0, 0, daysAgo(0)],
    ['A-1008', 'Sebastián Ortiz Silva (Ejemplo)', '1B', '1° Semestre', 'Vespertino', '8441001008', 2800, 2450, 350, 1, daysAgo(4)],
    ['A-1009', 'Fernanda Reyes Mendoza (Ejemplo)', '1B', '1° Semestre', 'Vespertino', '8441001009', 2800, 1050, 1750, 5, daysAgo(35)],
    ['A-1010', 'Lucas Sánchez Flores (Ejemplo)', '1B', '1° Semestre', 'Vespertino', '8441001010', 2800, 2100, 700, 2, daysAgo(10)],
    ['B-2001', 'Isabella Ramírez Luna (Ejemplo)', '3A', '3° Semestre', 'Matutino', '8442002001', 3200, 3200, 0, 0, daysAgo(0)],
    ['B-2002', 'Andrés Castillo Vega (Ejemplo)', '3A', '3° Semestre', 'Matutino', '8442002002', 3200, 2800, 400, 1, daysAgo(6)],
    ['B-2003', 'Ximena Delgado Soto (Ejemplo)', '3A', '3° Semestre', 'Matutino', '8442002003', 3200, 3200, 0, 0, daysAgo(0)],
    ['B-2004', 'Gael Jiménez Romero (Ejemplo)', '3A', '3° Semestre', 'Matutino', '8442002004', 3200, 2000, 1200, 3, daysAgo(18)],
    ['B-2005', 'Renata Herrera Campos (Ejemplo)', '3A', '3° Semestre', 'Matutino', '8442002005', 3200, 2400, 800, 2, daysAgo(11)],
    ['B-2006', 'Thiago Aguilar Medina (Ejemplo)', '3B', '3° Semestre', 'Sabatino', '8442002006', 3200, 1600, 1600, 4, daysAgo(27)],
    ['B-2007', 'Abril Chávez Ibarra (Ejemplo)', '3B', '3° Semestre', 'Sabatino', '8442002007', 3200, 3200, 0, 0, daysAgo(0)],
    ['B-2008', 'Iker Méndez Salazar (Ejemplo)', '3B', '3° Semestre', 'Sabatino', '8442002008', 3200, 1200, 2000, 5, daysAgo(33)],
    ['B-2009', 'Mariana Núñez Rojas (Ejemplo)', '3B', '3° Semestre', 'Sabatino', '8442002009', 3200, 2800, 400, 1, daysAgo(3)],
    ['B-2010', 'Samuel Peña Fuentes (Ejemplo)', '3B', '3° Semestre', 'Sabatino', '8442002010', 3200, 3200, 0, 0, daysAgo(0)],
    ['C-3001', 'Paulina Vázquez León (Ejemplo)', '5A', '5° Semestre', 'Matutino', '8443003001', 3500, 3500, 0, 0, daysAgo(0)],
    ['C-3002', 'Nicolás Cabrera Juárez (Ejemplo)', '5A', '5° Semestre', 'Matutino', '8443003002', 3500, 2450, 1050, 3, daysAgo(17)],
    ['C-3003', 'Andrea Espinoza Mora (Ejemplo)', '5B', '5° Semestre', 'Sabatino', '8443003003', 3500, 2800, 700, 2, daysAgo(13)],
    ['C-3004', 'Jorge Maldonado Ríos (Ejemplo)', '5B', '5° Semestre', 'Sabatino', '8443003004', 3500, 3500, 0, 0, daysAgo(0)],
  ];

  const rows = sample.map((vals) => {
    const obj: Record<string, unknown> = {};
    headers.forEach((h, i) => {
      obj[h] = vals[i];
    });
    return obj;
  });

  return {
    fileName: 'Ejemplo_Padron_Cobranza.xlsx',
    sheetNames: ['Cobranza'],
    activeSheet: 'Cobranza',
    headers,
    rows,
    headerRowIndex: 0,
  };
}

// ---------- General Student Contact Directory (Padrón General) ----------

export interface DirectoryMapping {
  clave: string;
  matricula: string;
  lastNameP: string;
  lastNameM: string;
  firstName: string;
  nivel: string;
  group: string;
  phone: string; // TELEFONO (casa / fijo / alterno)
  cellPhone: string; // CELULAR (principal / WhatsApp)
  tutorName: string; // opcional
  tutorPhone: string; // opcional
}

export interface DirectoryEntry {
  clave: string;
  matricula: string;
  fullName: string;
  lastNameP: string;
  lastNameM: string;
  firstName: string;
  nivel: string;
  group: string;
  phone: string; // principal (CELULAR preferido, sino TELEFONO)
  altPhone: string; // secundario (TELEFONO cuando es distinto al CELULAR)
  tutorName: string;
  tutorPhone: string;
}

export function autoDetectDirectoryMapping(headers: string[]): DirectoryMapping {
  const tutorExclude = /tutor|padre|madre|papa|mama|responsable|acudiente|emergencia/;

  const clave = findBestHeader(headers, [/^clave$/, /\bclave\b/, /\bcodigo\b/, /\bfolio\b/]);
  const matricula = findBestHeader(
    headers,
    [/^matricula$/, /\bmatricula\b/, /\bcontrol\b/, /^id$/],
    clave ? [new RegExp(`^${normalizeText(clave)}$`)] : undefined
  );
  const lastNameP = findBestHeader(
    headers,
    [/\bapellido\s*p\b/, /\bapellido\s*paterno\b/, /\bprimer\s*apellido\b/, /\bpaterno\b/, /\bapellidos\b/],
    [/materno/, tutorExclude]
  );
  const lastNameM = findBestHeader(
    headers,
    [/\bapellido\s*m\b/, /\bapellido\s*materno\b/, /\bsegundo\s*apellido\b/, /\bmaterno\b/],
    [/paterno/, tutorExclude]
  );
  const firstName = findBestHeader(
    headers,
    [
      /^nombre$/,
      /^nombres$/,
      /^nombre completo$/,
      /\bnombre.*alumno\b/,
      /\balumno\b/,
      /\bestudiante\b/,
      /\bnombre\b/,
    ],
    [
      /nivel/,
      /grupo/,
      /grado/,
      /seccion/,
      /concepto/,
      /escuela/,
      /plantel/,
      /carrera/,
      /apellido/,
      /tel/,
      /cel/,
      /whats/,
      tutorExclude,
    ]
  );
  const nivel = findBestHeader(headers, [/\bnivel\b/, /\bcarrera\b/, /\bsemestre\b/, /\bmodalidad\b/]);
  const group = findBestHeader(headers, [
    /\bgrado\s*grupo\b/,
    /\bgrupo\s*grado\b/,
    /\bgrupo.*seccion\b/,
    /\bgrupo\b/,
    /\bseccion\b/,
    /\bgrado\b/,
    /\bsalon\b/,
  ]);
  const cellPhone = findBestHeader(
    headers,
    [/^celular$/, /\bcelular\b/, /^cel$/, /\bcel\b/, /\bwhatsapp\b/, /\bmovil\b/],
    [tutorExclude]
  );
  const phone = findBestHeader(
    headers,
    [/^telefono$/, /\btelefono\b/, /^tel$/, /\btel\b/, /\bcasa\b/, /\bfijo\b/, /\bcontacto\b/],
    [tutorExclude, ...(cellPhone ? [new RegExp(`^${normalizeText(cellPhone)}$`)] : [])]
  );
  const tutorName = findBestHeader(
    headers,
    [
      /\bnombre.*(tutor|padre|madre|papa|mama|responsable|acudiente)\b/,
      /\b(tutor|padre|madre|papa|mama|responsable|acudiente).*nombre\b/,
      /\btutor\b/,
      /\bpadre\b/,
      /\bmadre\b/,
      /\bpapa\b/,
      /\bmama\b/,
      /\bresponsable\b/,
    ],
    [/tel/, /cel/, /whats/, /movil/, /correo/, /email/]
  );
  const tutorPhone = findBestHeader(
    headers,
    [
      /\b(tel|telefono|cel|celular|whatsapp|movil).*(tutor|padre|madre|papa|mama|responsable|acudiente|emergencia)\b/,
      /\b(tutor|padre|madre|papa|mama|responsable|acudiente|emergencia).*(tel|telefono|cel|celular|whatsapp|movil)\b/,
      /\btel\s*2\b/,
      /\btelefono\s*2\b/,
      /\bcel\s*2\b/,
    ]
  );

  return {
    clave,
    matricula,
    lastNameP,
    lastNameM,
    firstName,
    nivel,
    group,
    phone,
    cellPhone,
    tutorName,
    tutorPhone,
  };
}

function cleanPhoneDigits(raw: unknown): string {
  const str = String(raw ?? '').trim();
  if (!str) return '';
  // If multiple numbers appear separated by slash/comma, keep the first valid 7+ digit number
  const parts = str.split(/[\/,;|]+/);
  for (const p of parts) {
    const digits = p.replace(/\D/g, '');
    if (digits.length >= 7) return digits;
  }
  return str.replace(/\D/g, '');
}

function normalizeIdKey(raw: string): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function normalizeNameTokensKey(raw: string): string {
  const tokens = normalizeText(raw)
    .split(' ')
    .filter((t) => t.length >= 2 && t !== 'ejemplo');
  if (tokens.length < 2) return '';
  return [...tokens].sort().join(' ');
}

export function processDirectoryRows(
  rows: Record<string, unknown>[],
  mapping: DirectoryMapping
): DirectoryEntry[] {
  const entries: DirectoryEntry[] = [];

  for (const row of rows) {
    const clave = String(mapping.clave ? row[mapping.clave] ?? '' : '').trim();
    const matricula = String(mapping.matricula ? row[mapping.matricula] ?? '' : '').trim();
    const firstName = String(mapping.firstName ? row[mapping.firstName] ?? '' : '').replace(/\s+/g, ' ').trim();
    const lastNameP = String(mapping.lastNameP ? row[mapping.lastNameP] ?? '' : '').replace(/\s+/g, ' ').trim();
    const lastNameM = String(mapping.lastNameM ? row[mapping.lastNameM] ?? '' : '').replace(/\s+/g, ' ').trim();
    const nivel = String(mapping.nivel ? row[mapping.nivel] ?? '' : '').replace(/\s+/g, ' ').trim();
    const group = String(mapping.group ? row[mapping.group] ?? '' : '').replace(/\s+/g, ' ').trim();

    const rawCell = mapping.cellPhone ? cleanPhoneDigits(row[mapping.cellPhone]) : '';
    const rawTel = mapping.phone ? cleanPhoneDigits(row[mapping.phone]) : '';
    const primaryPhone = rawCell || rawTel;
    const altPhone = rawCell && rawTel && rawCell !== rawTel ? rawTel : '';

    const tutorName = String(mapping.tutorName ? row[mapping.tutorName] ?? '' : '').replace(/\s+/g, ' ').trim();
    const tutorPhone = mapping.tutorPhone ? cleanPhoneDigits(row[mapping.tutorPhone]) : '';

    // Build full name as "NOMBRE APELLIDO P. APELLIDO M." without duplicating already-included surnames
    const parts: string[] = [];
    const fnNorm = normalizeText(firstName);
    if (firstName) parts.push(firstName);
    if (lastNameP && !fnNorm.includes(normalizeText(lastNameP))) parts.push(lastNameP);
    if (lastNameM && !fnNorm.includes(normalizeText(lastNameM))) parts.push(lastNameM);
    const fullName = parts.join(' ').replace(/\s+/g, ' ').trim();

    if (!clave && !matricula && !fullName) continue;

    entries.push({
      clave,
      matricula,
      fullName,
      lastNameP,
      lastNameM,
      firstName,
      nivel,
      group,
      phone: primaryPhone,
      altPhone,
      tutorName,
      tutorPhone,
    });
  }

  return entries;
}

export function enrichRecordsWithDirectory(
  records: StudentDebtRecord[],
  entries: DirectoryEntry[]
): { records: StudentDebtRecord[]; matchedCount: number; phonesFilledCount: number } {
  if (!entries || entries.length === 0 || records.length === 0) {
    return { records, matchedCount: 0, phonesFilledCount: 0 };
  }

  const byClave = new Map<string, DirectoryEntry>();
  const byMatricula = new Map<string, DirectoryEntry>();
  const byNameTokens = new Map<string, DirectoryEntry>();

  for (const e of entries) {
    const ck = normalizeIdKey(e.clave);
    if (ck) byClave.set(ck, e);
    const mk = normalizeIdKey(e.matricula);
    if (mk) byMatricula.set(mk, e);
    const nk = normalizeNameTokensKey(e.fullName);
    if (nk && !byNameTokens.has(nk)) byNameTokens.set(nk, e);
  }

  let matchedCount = 0;
  let phonesFilledCount = 0;

  const enriched = records.map((r) => {
    const idKey = normalizeIdKey(r.id);
    const nameKey = normalizeNameTokensKey(r.student);

    const match =
      (idKey ? byClave.get(idKey) : undefined) ||
      (idKey ? byMatricula.get(idKey) : undefined) ||
      (nameKey ? byNameTokens.get(nameKey) : undefined);

    if (!match) return r;

    matchedCount += 1;
    const hadPhone = Boolean(r.phone);
    const nextPhone = r.phone || match.phone;
    const nextTutorName = r.tutorName || match.tutorName;
    const fallbackAltPhone =
      match.altPhone && match.altPhone !== nextPhone
        ? match.altPhone
        : match.phone && match.phone !== nextPhone
          ? match.phone
          : '';
    const nextTutorPhone = r.tutorPhone || match.tutorPhone || fallbackAltPhone;
    const nextId = r.id || match.matricula || match.clave;

    if (!hadPhone && nextPhone) {
      phonesFilledCount += 1;
    }

    return {
      ...r,
      id: nextId,
      phone: nextPhone,
      tutorName: nextTutorName,
      tutorPhone: nextTutorPhone,
    };
  });

  return { records: enriched, matchedCount, phonesFilledCount };
}
