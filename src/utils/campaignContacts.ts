import * as XLSX from 'xlsx';

export type CampaignContactStatus =
  | 'pendiente'
  | 'enviado'
  | 'respondio'
  | 'inscrito'
  | 'baja';

export interface CampaignContact {
  id: string;
  name: string;
  phoneRaw: string;
  phoneDisplay: string;
  campus: string;
  interest: string;
  source: string;
  status: CampaignContactStatus;
  notes: string;
  sentAt?: string;
  updatedAt: string;
}

export interface WhatsAppCampaign {
  id: string;
  name: string;
  template: string;
  batchSize: number;
  cooldownSeconds: number;
  createdAt: string;
  updatedAt: string;
  contacts: CampaignContact[];
}

export interface ParsedContactCandidate {
  name: string;
  phoneInput: string;
  campus?: string;
  interest?: string;
  notes?: string;
  source: string;
}

export const CAMPAIGN_TEMPLATES: Array<{
  id: string;
  label: string;
  body: string;
}> = [
  {
    id: 'enero-general',
    label: 'Inscripciones Enero (General)',
    body:
      'Hola {nombre}, te saludamos de {plantel}. Iniciamos inscripciones de enero sin examen de admisión (Presencial, En Línea y Preparatoria Abierta Sabatina). ¿Te gustaría recibir costos y horarios? Si ya no deseas recibir informes, responde BAJA.',
  },
  {
    id: 'prepa-abierta',
    label: 'Preparatoria Abierta (Sabatina y En Línea)',
    body:
      'Hola {nombre}, en {plantel} contamos con Preparatoria Abierta Sabatina y En Línea, con horarios flexibles para estudiar y trabajar. ¿Te comparto los costos de inscripción para enero? (Si no deseas más mensajes, responde BAJA).',
  },
  {
    id: 'seguimiento-prospectos',
    label: 'Seguimiento a Prospectos',
    body:
      'Hola {nombre}, te contactamos de {plantel} para dar seguimiento a tu interés en {modalidad}. Ya tenemos abiertas las inscripciones de enero y con gusto apartamos tu lugar. ¿Te atendemos por aquí?',
  },
];

export function createDefaultCampaign(defaultCampusName = 'COBARA / CBDS'): WhatsAppCampaign {
  const now = new Date().toISOString();
  return {
    id: `camp-${Date.now()}`,
    name: `Campaña Inscripciones Enero (${defaultCampusName})`,
    template: CAMPAIGN_TEMPLATES[0].body,
    batchSize: 20,
    cooldownSeconds: 12,
    createdAt: now,
    updatedAt: now,
    contacts: [],
  };
}

/**
 * Normalizes Mexican phone strings (e.g. "+52 1 844 122 6323", "844-880-28-74", "044 844...")
 * into canonical 10-digit key + WhatsApp wa.me format (52 + 10 digits) + readable display.
 */
export function normalizeMxPhone(
  rawInput: string
): { raw: string; display: string; key10: string } | null {
  let digits = String(rawInput || '').replace(/\D/g, '');
  if (!digits) return null;

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  if (digits.length === 13 && digits.startsWith('521')) {
    digits = digits.slice(3);
  } else if (digits.length === 12 && digits.startsWith('52')) {
    digits = digits.slice(2);
  } else if (digits.length === 13 && (digits.startsWith('044') || digits.startsWith('045'))) {
    digits = digits.slice(3);
  } else if (digits.length > 10 && digits.startsWith('1') && digits.length === 11) {
    digits = digits.slice(1);
  }

  if (digits.length !== 10) {
    return null;
  }

  // Reject obvious dummy numbers like 0000000000
  if (/^(\d)\1{9}$/.test(digits)) {
    return null;
  }

  const display = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8)}`;
  return {
    raw: `52${digits}`,
    display,
    key10: digits,
  };
}

function normalizeHeaderKey(header: string): string {
  return header
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function extractPhoneTokens(raw: string): string[] {
  // Google Contacts often joins multiple numbers with " ::: "
  return raw
    .split(/:::+|[|;/\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function parseSpreadsheetFile(file: File): Promise<ParsedContactCandidate[]> {
  const buffer = await file.arrayBuffer();
  const isCsvLike = /\.(csv|txt|tsv)$/i.test(file.name);
  const workbook = XLSX.read(buffer, {
    type: 'array',
    codepage: isCsvLike ? 65001 : undefined,
  });

  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    raw: false,
  });

  if (!rows || rows.length === 0) return [];

  const extSource = file.name.toLowerCase().endsWith('.csv') ? 'csv' : 'excel';

  // Detect whether row 0 looks like a header row
  const firstRowStrings = (rows[0] || []).map((cell) => String(cell ?? '').trim());
  const normalizedHeaders = firstRowStrings.map(normalizeHeaderKey);

  const headerKeywords = [
    'nombre',
    'name',
    'first name',
    'given name',
    'last name',
    'alumno',
    'aspirante',
    'contacto',
    'tel',
    'telefono',
    'celular',
    'movil',
    'whatsapp',
    'phone',
    'numero',
    'plantel',
    'ciudad',
    'campus',
    'modalidad',
    'interes',
    'notas',
    'notes',
  ];

  const hasHeader = normalizedHeaders.some((h) =>
    headerKeywords.some((kw) => h === kw || h.includes(kw))
  );

  const findCol = (patterns: string[]): number =>
    normalizedHeaders.findIndex((h) => patterns.some((p) => h === p || h.includes(p)));

  const candidates: ParsedContactCandidate[] = [];

  if (hasHeader) {
    const fullNameIdx = findCol([
      'nombre completo',
      'full name',
      'nombre',
      'alumno',
      'aspirante',
      'contacto',
      'name',
    ]);
    const firstNameIdx = findCol(['first name', 'given name', 'nombre pila']);
    const lastNameIdx = findCol(['last name', 'family name', 'apellido']);
    const phoneIndices = normalizedHeaders
      .map((h, idx) => ({ h, idx }))
      .filter(({ h }) =>
        ['phone', 'telefono', 'celular', 'whatsapp', 'movil', 'tel', 'numero'].some((p) =>
          h.includes(p)
        )
      )
      .map((item) => item.idx);
    const campusIdx = findCol(['plantel', 'ciudad', 'campus', 'sede']);
    const interestIdx = findCol(['modalidad', 'interes', 'programa', 'carrera', 'nivel']);
    const notesIdx = findCol(['nota', 'observacion', 'comentario', 'notes']);

    for (let r = 1; r < rows.length; r++) {
      const row = rows[r] || [];
      const cells = row.map((c) => String(c ?? '').trim());
      if (cells.every((c) => !c)) continue;

      let name = '';
      if (firstNameIdx >= 0 || lastNameIdx >= 0) {
        const fn = firstNameIdx >= 0 ? cells[firstNameIdx] || '' : '';
        const ln = lastNameIdx >= 0 ? cells[lastNameIdx] || '' : '';
        name = `${fn} ${ln}`.trim();
      }
      if (!name && fullNameIdx >= 0) {
        name = cells[fullNameIdx] || '';
      }

      let phoneInput = '';
      for (const pIdx of phoneIndices) {
        const val = cells[pIdx] || '';
        const tokens = extractPhoneTokens(val);
        for (const tok of tokens) {
          if (normalizeMxPhone(tok)) {
            phoneInput = tok;
            break;
          }
        }
        if (phoneInput) break;
      }

      // Fallback: scan entire row for a valid phone if phone columns missed
      if (!phoneInput) {
        for (const cell of cells) {
          for (const tok of extractPhoneTokens(cell)) {
            if (normalizeMxPhone(tok)) {
              phoneInput = tok;
              break;
            }
          }
          if (phoneInput) break;
        }
      }

      if (!phoneInput) continue;

      candidates.push({
        name: name || 'Aspirante',
        phoneInput,
        campus: campusIdx >= 0 ? cells[campusIdx] : undefined,
        interest: interestIdx >= 0 ? cells[interestIdx] : undefined,
        notes: notesIdx >= 0 ? cells[notesIdx] : undefined,
        source: extSource,
      });
    }
  } else {
    // Headerless spreadsheet: find phone cell + non-phone text cell in each row
    for (let r = 0; r < rows.length; r++) {
      const cells = (rows[r] || []).map((c) => String(c ?? '').trim()).filter(Boolean);
      if (cells.length === 0) continue;

      let phoneInput = '';
      let name = '';
      for (const cell of cells) {
        const maybePhone = extractPhoneTokens(cell).find((tok) => Boolean(normalizeMxPhone(tok)));
        if (!phoneInput && maybePhone) {
          phoneInput = maybePhone;
        } else if (!name && !/^\d[\d\s\-()+]+$/.test(cell)) {
          name = cell;
        }
      }

      if (!phoneInput) continue;
      candidates.push({
        name: name || 'Aspirante',
        phoneInput,
        source: extSource,
      });
    }
  }

  return candidates;
}

export function parseVCardText(text: string): ParsedContactCandidate[] {
  const unfolded = text.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  const blocks = unfolded.split(/BEGIN:VCARD/i).slice(1);
  const results: ParsedContactCandidate[] = [];

  for (const block of blocks) {
    const lines = block.split(/\r?\n/);
    let fn = '';
    let nField = '';
    const phones: string[] = [];

    for (const line of lines) {
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) continue;
      const key = line.slice(0, colonIdx).toUpperCase();
      const value = line.slice(colonIdx + 1).trim();
      if (!value) continue;

      if (key === 'FN' || key.startsWith('FN;')) {
        fn = value;
      } else if (key === 'N' || key.startsWith('N;')) {
        const parts = value.split(';').map((p) => p.trim()).filter(Boolean);
        nField = parts.reverse().join(' ').trim();
      } else if (key === 'TEL' || key.startsWith('TEL;')) {
        phones.push(value);
      }
    }

    const name = (fn || nField || 'Contacto').trim();
    const validPhone = phones.find((p) => Boolean(normalizeMxPhone(p)));
    if (validPhone) {
      results.push({
        name,
        phoneInput: validPhone,
        source: 'vcf',
      });
    }
  }

  return results;
}

export function parsePastedContactsText(text: string): ParsedContactCandidate[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const results: ParsedContactCandidate[] = [];

  for (const line of lines) {
    const parts = line
      .split(/\t|;|,|\|/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length >= 2) {
      let phoneInput = '';
      let name = '';
      let campus = '';
      let interest = '';

      for (const part of parts) {
        if (!phoneInput && normalizeMxPhone(part)) {
          phoneInput = part;
        } else if (!name) {
          name = part;
        } else if (!campus) {
          campus = part;
        } else if (!interest) {
          interest = part;
        }
      }

      if (phoneInput) {
        results.push({
          name: name || 'Aspirante',
          phoneInput,
          campus: campus || undefined,
          interest: interest || undefined,
          source: 'pegado',
        });
        continue;
      }
    }

    // Fallback: free-form line like "Juan Perez 8441234567" or just "8441234567"
    const phoneMatch = line.match(/(?:\+?52\s*1?\s*)?(?:\d[\s\-().]*){10,13}/);
    if (phoneMatch && normalizeMxPhone(phoneMatch[0])) {
      const nameOnly = line
        .replace(phoneMatch[0], '')
        .replace(/^[\s\-:,;|]+|[\s\-:,;|]+$/g, '')
        .trim();
      results.push({
        name: nameOnly || 'Aspirante',
        phoneInput: phoneMatch[0],
        source: 'pegado',
      });
    }
  }

  return results;
}

export function normalizeSearchText(text: string): string {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function matchesContactSearch(
  contact: Pick<
    CampaignContact,
    'name' | 'phoneDisplay' | 'phoneRaw' | 'campus' | 'interest' | 'notes'
  >,
  rawQuery: string
): boolean {
  const normalizedQuery = normalizeSearchText(rawQuery).trim();
  if (!normalizedQuery) return true;

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const haystack = normalizeSearchText(
    `${contact.name} ${contact.phoneDisplay} ${contact.phoneRaw} ${contact.campus} ${contact.interest} ${contact.notes}`
  );

  return tokens.every((tok) => haystack.includes(tok));
}

const AGENDA_TAG_WORDS = new Set([
  'prospecto',
  'prospectos',
  'aspirante',
  'aspirantes',
  'contacto',
  'contactos',
  'alumno',
  'alumna',
  'alumnos',
  'bachi',
  'bachilleres',
  'cbds',
  'cobara',
  'prepa',
  'preparatoria',
  'abierta',
  'sabatina',
  'presencial',
  'linea',
  'en',
  'de',
  'del',
  'la',
  'el',
  'para',
  'por',
  'con',
  'saltillo',
  'ramos',
  'arizpe',
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
  'inscripcion',
  'inscripciones',
  'nuevo',
  'ingreso',
  'bb',
  'info',
  'informes',
  'whatsapp',
  'wa',
  'tel',
  'cel',
  'sin',
  'nombre',
]);

const TAIL_CONTEXT_MARKERS = new Set([
  'abierta',
  'prepa',
  'preparatoria',
  'sabatina',
  'linea',
  'presencial',
  'saltillo',
  'ramos',
  'arizpe',
]);

function formatCleanFirstName(token: string): string {
  const letters = token.replace(/[^a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]/g, '');
  if (!letters) return '';
  // If all uppercase (e.g. "IVAN"), convert to Title Case ("Ivan")
  if (letters === letters.toUpperCase()) {
    return letters.charAt(0).toUpperCase() + letters.slice(1).toLowerCase();
  }
  return letters.charAt(0).toUpperCase() + letters.slice(1);
}

/**
 * Extracts a safe first name from messy phonebook/CSV contact names
 * (e.g. ".bachi €cristian£" -> "Cristian", "Prospecto Prepa Abierta IVAN MONTENEGRO" -> "Ivan",
 * "Prospecto Brenda Prepa Abierta SaltilloFanny 🖤" -> "Fanny", "??" / ".Prospecto 9" -> "").
 */
export function extractCleanFirstName(rawName: string): string {
  const trimmed = String(rawName || '').trim();
  if (!trimmed) return '';

  const lettersOnlyText = trimmed
    .replace(/[^\p{L}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!lettersOnlyText) return '';

  const rawTokens = lettersOnlyText.split(' ').filter(Boolean);
  const normalizedTokens = rawTokens.map((t) => normalizeSearchText(t));

  const hasAgendaNoise =
    /^[.?¡!*_~#\d]|[?€£$🖤💙💚💛💜✨📌⭐]/.test(trimmed) ||
    normalizedTokens.some((t) => AGENDA_TAG_WORDS.has(t) || /^saltillo[a-z]{3,}$/.test(t));

  // If the name doesn't contain agenda tags/symbols, use the first valid word directly
  if (!hasAgendaNoise) {
    const first = rawTokens[0] || '';
    return first.length >= 2 ? formatCleanFirstName(first) : '';
  }

  // Handle patterns like "Prospecto Brenda Prepa Abierta SaltilloFanny" or "Prospecto Prepa Abierta IVAN"
  let tailStartIdx = -1;
  for (let i = 0; i < normalizedTokens.length; i += 1) {
    const nt = normalizedTokens[i];
    if (TAIL_CONTEXT_MARKERS.has(nt) || /^saltillo[a-z]{3,}$/.test(nt)) {
      tailStartIdx = i;
    }
  }

  const candidatePool =
    tailStartIdx >= 0 ? rawTokens.slice(tailStartIdx) : rawTokens;

  for (const rawTok of candidatePool) {
    // Handle glued campus+Name like "SaltilloFanny" or "SaltilloZavala"
    const gluedCampus = rawTok.match(/^(?:saltillo|ramos|arizpe)([A-ZÁÉÍÓÚÜÑ][a-záéíóúüñ]{2,})$/);
    if (gluedCampus && gluedCampus[1]) {
      return formatCleanFirstName(gluedCampus[1]);
    }

    const normTok = normalizeSearchText(rawTok);
    if (
      AGENDA_TAG_WORDS.has(normTok) ||
      /^(?:saltillo|ramos|arizpe)[a-z]+$/.test(normTok) ||
      normTok.length < 3
    ) {
      continue;
    }

    return formatCleanFirstName(rawTok);
  }

  return '';
}

export function renderCampaignMessage(
  template: string,
  contact: CampaignContact,
  defaultCampusLabel: string
): string {
  const fullName = contact.name.trim() || 'Aspirante';
  const cleanFirstName = extractCleanFirstName(fullName);
  const campusVal = contact.campus.trim() || defaultCampusLabel;
  const modalityVal = contact.interest.trim() || 'nuestras modalidades educativas';

  let result = template
    .replace(/\{nombre_completo\}/gi, cleanFirstName ? fullName : 'aspirante')
    .replace(/\{plantel\}/gi, campusVal)
    .replace(/\{modalidad\}/gi, modalityVal);

  if (cleanFirstName) {
    result = result.replace(/\{nombre\}/gi, cleanFirstName);
  } else {
    // Turn "Hola {nombre}," cleanly into "Hola," when no real name was found
    result = result
      .replace(/\bHola\s+\{nombre\}\s*,?/gi, 'Hola,')
      .replace(/\{nombre\}/gi, 'aspirante');
  }

  return result.replace(/\s{2,}/g, ' ').trim();
}

export function isWithinRecommendedSendHours(now = new Date()): boolean {
  const hour = now.getHours();
  return hour >= 9 && hour < 19;
}

export function exportCampaignCsv(campaign: WhatsAppCampaign): void {
  const escapeCsv = (val: string) => {
    const clean = String(val || '').replace(/"/g, '""');
    return `"${clean}"`;
  };

  const header = [
    'Nombre',
    'Telefono',
    'WhatsApp',
    'Plantel',
    'Modalidad / Interes',
    'Origen',
    'Estado',
    'Fecha de Envio',
    'Notas',
  ];

  const rows = campaign.contacts.map((c) => [
    escapeCsv(c.name),
    escapeCsv(c.phoneDisplay),
    escapeCsv(c.phoneRaw),
    escapeCsv(c.campus),
    escapeCsv(c.interest),
    escapeCsv(c.source),
    escapeCsv(c.status),
    escapeCsv(c.sentAt ? new Date(c.sentAt).toLocaleString('es-MX') : ''),
    escapeCsv(c.notes),
  ]);

  const csvContent =
    '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = campaign.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  a.href = url;
  a.download = `${safeName || 'campana_whatsapp'}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
