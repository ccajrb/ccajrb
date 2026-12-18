import * as XLSX from 'xlsx';
import type { CampusId } from '../campusConfig';
import {
  extractCleanFirstName,
  normalizeMxPhone,
  normalizeSearchText,
} from './campaignContacts';

export type SecondaryProspectStatus =
  | 'pendiente'
  | 'contactado_tutor'
  | 'contactado_aspirante'
  | 'respondio'
  | 'cita_plantel'
  | 'inscrito'
  | 'baja';

export type SecondaryRecipientTarget = 'tutor' | 'aspirante';

export interface SecondaryProspect {
  id: string;
  folio: string;
  plantel: CampusId;
  secundariaNombre: string;
  secundariaColonia: string;
  aspiranteNombre: string;
  aspiranteTelefonoRaw: string;
  aspiranteTelefonoDisplay: string;
  domicilioCalle: string;
  domicilioNumero: string;
  domicilioColonia: string;
  tutorNombre: string;
  tutorTelefonoRaw: string;
  tutorTelefonoDisplay: string;
  asesorNombre: string;
  estado: SecondaryProspectStatus;
  notas: string;
  ultimoDestinatario?: SecondaryRecipientTarget;
  fechaUltimoEnvio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SecondaryProspectDraft {
  folio?: string;
  plantel: CampusId;
  secundariaNombre: string;
  secundariaColonia: string;
  aspiranteNombre: string;
  aspiranteTelefono: string;
  domicilioCalle: string;
  domicilioNumero: string;
  domicilioColonia: string;
  tutorNombre: string;
  tutorTelefono: string;
  asesorNombre: string;
  notas?: string;
}

export interface SecondaryCampaignSettings {
  templateTutor: string;
  templateAspirante: string;
  batchSize: number;
  cooldownSeconds: number;
}

export interface SecondaryStoreState {
  prospectsByCampus: Record<CampusId, SecondaryProspect[]>;
  settings: SecondaryCampaignSettings;
}

export const SECONDARY_STORAGE_KEY = 'cobara_secundarias_2027_v1';

export const SECONDARY_STATUS_META: Record<
  SecondaryProspectStatus,
  { label: string; className: string }
> = {
  pendiente: {
    label: 'Pendiente',
    className: 'bg-slate-100 border-slate-300 text-slate-800',
  },
  contactado_tutor: {
    label: 'Enviado a Tutor',
    className: 'bg-sky-50 border-sky-300 text-sky-900',
  },
  contactado_aspirante: {
    label: 'Enviado a Aspirante',
    className: 'bg-indigo-50 border-indigo-300 text-indigo-900',
  },
  respondio: {
    label: 'Respondió',
    className: 'bg-amber-50 border-amber-300 text-amber-900',
  },
  cita_plantel: {
    label: 'Cita / Visita',
    className: 'bg-teal-50 border-teal-300 text-teal-900',
  },
  inscrito: {
    label: 'Inscrito',
    className: 'bg-emerald-50 border-emerald-300 text-emerald-900',
  },
  baja: {
    label: 'Baja (No enviar)',
    className: 'bg-red-50 border-red-300 text-red-800',
  },
};

export const SECONDARY_TEMPLATES: Array<{
  id: string;
  target: SecondaryRecipientTarget;
  label: string;
  body: string;
}> = [
  {
    id: 'tutor-enero-2027',
    target: 'tutor',
    label: 'Padre/Tutor · Inicio de Inscripciones Enero (Egreso Julio 2027)',
    body:
      'Hola {tutor}, le saludamos de {plantel}. Su hijo(a) {aspirante} nos compartió sus datos durante la visita de nuestro asesor {asesor} a la secundaria {secundaria}. En enero abrimos inscripciones anticipadas sin examen de admisión para quienes terminan secundaria en julio 2027. ¿Le compartimos costos, horarios y becas? (Si no desea más mensajes, responda BAJA).',
  },
  {
    id: 'tutor-recorrido',
    target: 'tutor',
    label: 'Padre/Tutor · Invitación a conocer el plantel',
    body:
      'Buen día {tutor}, le contactamos de {plantel} para dar seguimiento a la ficha de {aspirante} ({secundaria}). Queremos invitarlos a conocer nuestras instalaciones y especialidades técnicas antes de iniciar inscripciones en enero. ¿Qué día les acomoda visitarnos?',
  },
  {
    id: 'aspirante-enero-2027',
    target: 'aspirante',
    label: 'Aspirante · Invitación Prepa Enero (Egreso Julio 2027)',
    body:
      'Hola {aspirante}, te saludamos de {plantel}. Gracias por llenar tu ficha con {asesor} en la secundaria {secundaria}. Ya iniciamos inscripciones de enero para quienes egresan en julio 2027, sin examen de admisión. ¿Te enviamos info de horarios, bachillerato técnico y becas?',
  },
  {
    id: 'aspirante-seguimiento',
    target: 'aspirante',
    label: 'Aspirante · Seguimiento rápido con tutor',
    body:
      'Hola {aspirante}, te escribimos de {plantel} sobre la ficha que llenaste en {secundaria}. Si quieres apartar tu lugar en enero para generación julio 2027, coméntalo con {tutor} y con gusto los atendemos por aquí o en el plantel.',
  },
];

export const GEMINI_SCAN_PROMPT = `Convierte las fotos de estas fichas de prospección escolar escritas a mano en una tabla CSV exacta (separada por comas o lista para Excel).

Usa EXACTAMENTE estas 12 columnas en el encabezado, en este orden:
Folio,Secundaria,Colonia Secundaria,Nombre Aspirante,Telefono Aspirante,Calle,Numero Casa,Colonia Domicilio,Nombre Padre o Tutor,Telefono Padre o Tutor,Asesor,Notas

Reglas estrictas:
1. Si la ficha tiene folio impreso arriba (ejemplo CBDS-2027-0001 o COBARA-2027-0001), escríbelo exacto en la columna Folio; si no tiene, déjala vacía.
2. Los teléfonos deben ir a 10 dígitos sin espacios ni guiones (ejemplo: 8441234567). Si un número está ilegible o le faltan dígitos, escribe "?" en los dígitos dudosos y anota "REVISAR TELEFONO" en la columna Notas.
3. Si algún dato está en blanco en la ficha, deja la celda vacía.
4. Respeta la ortografía de nombres, apellidos, colonias y escuelas.
5. Devuélveme únicamente la tabla limpia lista para copiar a Excel o descargar en CSV.`;

export function getDefaultSecondarySettings(): SecondaryCampaignSettings {
  return {
    templateTutor: SECONDARY_TEMPLATES[0].body,
    templateAspirante: SECONDARY_TEMPLATES[2].body,
    batchSize: 20,
    cooldownSeconds: 12,
  };
}

export function loadSecondaryStore(): SecondaryStoreState {
  const fallback: SecondaryStoreState = {
    prospectsByCampus: {
      saltillo: [],
      'ramos-arizpe': [],
    },
    settings: getDefaultSecondarySettings(),
  };

  try {
    const raw = localStorage.getItem(SECONDARY_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SecondaryStoreState>;
    return {
      prospectsByCampus: {
        saltillo: Array.isArray(parsed?.prospectsByCampus?.saltillo)
          ? parsed.prospectsByCampus.saltillo
          : [],
        'ramos-arizpe': Array.isArray(parsed?.prospectsByCampus?.['ramos-arizpe'])
          ? parsed.prospectsByCampus['ramos-arizpe']
          : [],
      },
      settings: {
        ...getDefaultSecondarySettings(),
        ...(parsed?.settings || {}),
      },
    };
  } catch {
    return fallback;
  }
}

export function saveSecondaryStore(store: SecondaryStoreState): void {
  try {
    localStorage.setItem(SECONDARY_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeHeader(h: string): string {
  return String(h || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function buildSecondaryProspect(
  draft: SecondaryProspectDraft,
  existingId?: string
): SecondaryProspect {
  const now = new Date().toISOString();
  const aspPhone = normalizeMxPhone(draft.aspiranteTelefono);
  const tutPhone = normalizeMxPhone(draft.tutorTelefono);

  return {
    id: existingId || `sec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    folio: (draft.folio || '').trim().toUpperCase().slice(0, 40),
    plantel: draft.plantel,
    secundariaNombre: draft.secundariaNombre.trim(),
    secundariaColonia: draft.secundariaColonia.trim(),
    aspiranteNombre: draft.aspiranteNombre.trim(),
    aspiranteTelefonoRaw: aspPhone?.raw || '',
    aspiranteTelefonoDisplay: aspPhone?.display || draft.aspiranteTelefono.trim(),
    domicilioCalle: draft.domicilioCalle.trim(),
    domicilioNumero: draft.domicilioNumero.trim(),
    domicilioColonia: draft.domicilioColonia.trim(),
    tutorNombre: draft.tutorNombre.trim(),
    tutorTelefonoRaw: tutPhone?.raw || '',
    tutorTelefonoDisplay: tutPhone?.display || draft.tutorTelefono.trim(),
    asesorNombre: draft.asesorNombre.trim(),
    estado: 'pendiente',
    notas: (draft.notas || '').trim(),
    createdAt: now,
    updatedAt: now,
  };
}

export function buildDedupeKey(prospect: {
  aspiranteNombre: string;
  aspiranteTelefonoRaw: string;
  tutorTelefonoRaw: string;
  secundariaNombre: string;
}): string {
  if (prospect.aspiranteTelefonoRaw) {
    return `asp-${prospect.aspiranteTelefonoRaw}`;
  }
  if (prospect.tutorTelefonoRaw && prospect.aspiranteNombre) {
    return `tut-${prospect.tutorTelefonoRaw}-${normalizeSearchText(prospect.aspiranteNombre)}`;
  }
  return `name-${normalizeSearchText(prospect.aspiranteNombre)}-${normalizeSearchText(
    prospect.secundariaNombre
  )}`;
}

export function parseCampusFromCell(value: string, fallbackCampus: CampusId): CampusId {
  const norm = normalizeSearchText(value);
  if (!norm) return fallbackCampus;
  if (norm.includes('ramos') || norm.includes('arizpe')) return 'ramos-arizpe';
  if (norm.includes('saltillo')) return 'saltillo';
  return fallbackCampus;
}

export async function parseSecundariasSpreadsheet(
  file: File,
  defaultCampus: CampusId
): Promise<SecondaryProspectDraft[]> {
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

  if (!rows || rows.length < 2) return [];

  const headers = (rows[0] || []).map((c) => normalizeHeader(String(c ?? '')));

  const findCol = (matchers: Array<(h: string, idx: number) => boolean>): number => {
    for (const matcher of matchers) {
      const idx = headers.findIndex((h, i) => matcher(h, i));
      if (idx >= 0) return idx;
    }
    return -1;
  };

  const folioIdx = findCol([
    (h) => h === 'folio' || h.includes('no folio') || h.includes('numero folio'),
  ]);

  const secIdx = findCol([
    (h) => h === 'secundaria' || h === 'nombre de la secundaria' || h === 'secundaria de procedencia',
    (h) => (h.includes('secundaria') || h.includes('escuela')) && !h.includes('colonia') && !h.includes('ubicacion'),
  ]);

  const secColIdx = findCol([
    (h) => h.includes('colonia') && (h.includes('secundaria') || h.includes('escuela') || h.includes('ubicacion')),
    (h) => h === 'ubicacion escuela' || h === 'colonia escuela',
  ]);

  const aspNameIdx = findCol([
    (h) => h === 'nombre aspirante' || h === 'nombre del aspirante' || h === 'aspirante',
    (h) => (h.includes('aspirante') || h.includes('alumno')) && !h.includes('tel') && !h.includes('cel'),
    (h) => h === 'nombre completo' || h === 'nombre',
  ]);

  const aspPhoneIdx = findCol([
    (h) => (h.includes('tel') || h.includes('cel') || h.includes('whats')) && (h.includes('aspirante') || h.includes('alumno')),
    (h) => h === 'telefono' || h === 'celular' || h === 'whatsapp',
  ]);

  const fullAddressIdx = findCol([
    (h) => h === 'domicilio' || h === 'domicilio completo' || h === 'direccion',
  ]);

  const calleIdx = findCol([
    (h) => h === 'calle' || h.includes('domicilio calle'),
  ]);

  const numeroIdx = findCol([
    (h) => h === 'numero' || h === 'numero casa' || h === 'num' || h === 'no' || h.includes('numero de casa'),
  ]);

  const domColIdx = findCol([
    (h, i) => (h === 'colonia' || h === 'colonia domicilio') && i !== secColIdx,
    (h, i) => h.includes('colonia') && (h.includes('domicilio') || h.includes('casa') || h.includes('aspirante')) && i !== secColIdx,
  ]);

  const tutorNameIdx = findCol([
    (h) => (h.includes('tutor') || h.includes('padre') || h.includes('madre')) && !h.includes('tel') && !h.includes('cel'),
  ]);

  const tutorPhoneIdx = findCol([
    (h) => (h.includes('tel') || h.includes('cel') || h.includes('whats')) && (h.includes('tutor') || h.includes('padre') || h.includes('madre')),
  ]);

  const asesorIdx = findCol([
    (h) => h.includes('asesor') || h.includes('promotor') || h.includes('visito'),
  ]);

  const plantelIdx = findCol([
    (h) => h === 'plantel' || h === 'campus' || h === 'ciudad' || h === 'sede',
  ]);

  const notasIdx = findCol([
    (h) => h.includes('nota') || h.includes('observacion') || h.includes('comentario'),
  ]);

  const drafts: SecondaryProspectDraft[] = [];

  for (let r = 1; r < rows.length; r++) {
    const cells = (rows[r] || []).map((c) => String(c ?? '').trim());
    if (cells.every((c) => !c)) continue;

    const get = (idx: number) => (idx >= 0 ? cells[idx] || '' : '');

    const aspiranteNombre = get(aspNameIdx);
    const secundariaNombre = get(secIdx);
    const aspTel = get(aspPhoneIdx);
    const tutTel = get(tutorPhoneIdx);
    const tutorNombre = get(tutorNameIdx);

    // Skip template hint row if user kept "(Ejemplo - puedes borrar esta fila)"
    if (
      normalizeSearchText(aspiranteNombre).includes('ejemplo') ||
      normalizeSearchText(get(notasIdx)).includes('fila de ejemplo')
    ) {
      continue;
    }

    if (!aspiranteNombre && !aspTel && !tutTel && !tutorNombre) {
      continue;
    }

    let calle = get(calleIdx);
    const numero = get(numeroIdx);
    let colDom = get(domColIdx);

    // Fallback if a single "Domicilio Completo" column was used instead of split Calle/Numero/Colonia
    if (!calle && fullAddressIdx >= 0) {
      calle = get(fullAddressIdx);
    }
    // If there's only one generic "Colonia" column and secColIdx didn't match, don't duplicate incorrectly
    if (!colDom && secColIdx < 0) {
      const genericCol = headers.findIndex((h) => h === 'colonia');
      if (genericCol >= 0) colDom = cells[genericCol] || '';
    }

    drafts.push({
      folio: get(folioIdx),
      plantel: parseCampusFromCell(get(plantelIdx), defaultCampus),
      secundariaNombre,
      secundariaColonia: get(secColIdx),
      aspiranteNombre: aspiranteNombre || 'Aspirante',
      aspiranteTelefono: aspTel,
      domicilioCalle: calle,
      domicilioNumero: numero,
      domicilioColonia: colDom,
      tutorNombre,
      tutorTelefono: tutTel,
      asesorNombre: get(asesorIdx),
      notas: get(notasIdx),
    });
  }

  return drafts;
}

export function downloadSecundariasTemplateXlsx(campusLabel: string): void {
  const headers = [
    'Folio',
    'Secundaria',
    'Colonia Secundaria',
    'Nombre Aspirante',
    'Telefono Aspirante',
    'Calle',
    'Numero Casa',
    'Colonia Domicilio',
    'Nombre Padre o Tutor',
    'Telefono Padre o Tutor',
    'Asesor',
    'Plantel',
    'Notas',
  ];

  const sampleRow = [
    campusLabel.toLowerCase().includes('ramos') ? 'COBARA-2027-0001' : 'CBDS-2027-0001',
    'Secundaria Técnica No. 4 (Ejemplo)',
    'Zona Centro',
    'Sofía Martínez López',
    '8441234567',
    'Calle Victoria',
    '418',
    'República',
    'María López Hernández',
    '8449876543',
    'Carlos Méndez',
    campusLabel,
    'Fila de ejemplo (puedes borrarla antes de subir)',
  ];

  const ws = XLSX.utils.aoa_to_sheet([headers, sampleRow]);
  ws['!cols'] = [
    { wch: 18 },
    { wch: 28 },
    { wch: 20 },
    { wch: 26 },
    { wch: 18 },
    { wch: 22 },
    { wch: 13 },
    { wch: 20 },
    { wch: 26 },
    { wch: 20 },
    { wch: 20 },
    { wch: 16 },
    { wch: 28 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Fichas Secundarias 2027');
  XLSX.writeFile(wb, 'Machote_Fichas_Secundarias_2027.xlsx');
}

export function exportSecundariasXlsx(
  prospects: SecondaryProspect[],
  campusLabel: string
): void {
  const headers = [
    'Folio',
    'Plantel',
    'Secundaria',
    'Colonia Secundaria',
    'Nombre Aspirante',
    'Telefono Aspirante',
    'Calle',
    'Numero Casa',
    'Colonia Domicilio',
    'Nombre Padre o Tutor',
    'Telefono Padre o Tutor',
    'Asesor',
    'Estado',
    'Ultimo Destinatario',
    'Fecha Ultimo Envio',
    'Notas',
  ];

  const rows = prospects.map((p) => [
    p.folio || '',
    p.plantel === 'ramos-arizpe' ? 'Ramos Arizpe' : 'Saltillo',
    p.secundariaNombre,
    p.secundariaColonia,
    p.aspiranteNombre,
    p.aspiranteTelefonoDisplay,
    p.domicilioCalle,
    p.domicilioNumero,
    p.domicilioColonia,
    p.tutorNombre,
    p.tutorTelefonoDisplay,
    p.asesorNombre,
    SECONDARY_STATUS_META[p.estado].label,
    p.ultimoDestinatario === 'tutor'
      ? 'Padre/Tutor'
      : p.ultimoDestinatario === 'aspirante'
      ? 'Aspirante'
      : '',
    p.fechaUltimoEnvio ? new Date(p.fechaUltimoEnvio).toLocaleString('es-MX') : '',
    p.notas,
  ]);

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  ws['!cols'] = headers.map(() => ({ wch: 20 }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Prospeccion 2027');
  const slug = campusLabel.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  XLSX.writeFile(wb, `Prospeccion_Secundarias_2027_${slug}.xlsx`);
}

export function matchesSecondarySearch(
  p: SecondaryProspect,
  rawQuery: string
): boolean {
  const q = normalizeSearchText(rawQuery).trim();
  if (!q) return true;
  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const haystack = normalizeSearchText(
    [
      p.folio,
      p.secundariaNombre,
      p.secundariaColonia,
      p.aspiranteNombre,
      p.aspiranteTelefonoDisplay,
      p.aspiranteTelefonoRaw,
      p.domicilioCalle,
      p.domicilioNumero,
      p.domicilioColonia,
      p.tutorNombre,
      p.tutorTelefonoDisplay,
      p.tutorTelefonoRaw,
      p.asesorNombre,
      p.notas,
    ].join(' ')
  );

  return tokens.every((tok) => haystack.includes(tok));
}

export function formatSecondaryAddress(p: SecondaryProspect): string {
  const streetAndNum = [p.domicilioCalle, p.domicilioNumero ? `#${p.domicilioNumero}` : '']
    .filter(Boolean)
    .join(' ');
  return [streetAndNum, p.domicilioColonia ? `Col. ${p.domicilioColonia}` : '']
    .filter(Boolean)
    .join(', ');
}

export function renderSecondaryWhatsAppMessage(
  template: string,
  prospect: SecondaryProspect,
  target: SecondaryRecipientTarget,
  campusFullName: string
): string {
  const aspFirst = extractCleanFirstName(prospect.aspiranteNombre) || prospect.aspiranteNombre.trim() || 'aspirante';
  const tutFirst = extractCleanFirstName(prospect.tutorNombre) || prospect.tutorNombre.trim();
  const schoolName = prospect.secundariaNombre.trim() || 'tu secundaria';
  const schoolColony = prospect.secundariaColonia.trim();
  const advisorName = prospect.asesorNombre.trim() || 'nuestro asesor';

  let result = template
    .replace(/\{plantel\}/gi, campusFullName)
    .replace(/\{secundaria\}/gi, schoolName)
    .replace(/\{colonia_escuela\}/gi, schoolColony || 'tu localidad')
    .replace(/\{asesor\}/gi, advisorName)
    .replace(/\{aspirante_completo\}/gi, prospect.aspiranteNombre.trim() || 'su hijo(a)')
    .replace(/\{aspirante\}/gi, aspFirst);

  if (tutFirst) {
    result = result.replace(/\{tutor\}/gi, tutFirst);
  } else {
    result = result
      .replace(/\bHola\s+\{tutor\}\s*,?/gi, 'Hola,')
      .replace(/\bBuen día\s+\{tutor\}\s*,?/gi, 'Buen día,')
      .replace(/\{tutor\}/gi, 'padre/madre de familia');
  }

  // Fallback if template used {nombre}
  result = result.replace(
    /\{nombre\}/gi,
    target === 'tutor' ? tutFirst || 'padre de familia' : aspFirst
  );

  return result.replace(/\s{2,}/g, ' ').trim();
}
