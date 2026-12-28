import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import { registerAcademicAiRoutes } from './src/server/academicAiRoutes';

type DocKey =
  | 'actaNacimiento'
  | 'curpDoc'
  | 'certificadoSecundaria'
  | 'comprobanteDomicilio'
  | 'ineTutor'
  | 'fotografia';

type DocReviewStatus =
  | 'pendiente'
  | 'recibido'
  | 'en_revision'
  | 'validado'
  | 'observacion';

interface StoredDocumentRecord {
  status: DocReviewStatus;
  fileName?: string;
  mimeType?: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
  fileSize?: number;
  storedFile?: string;
  uploadedAt?: string;
  reviewerNote?: string;
}

interface ApplicantRecord {
  id: string;
  folio: string;
  etapa: 'prospecto' | 'inscrito';
  accessTokenHash: string;
  createdAt: string;
  updatedAt: string;
  nombreCompleto: string;
  curp: string;
  fechaNacimiento: string;
  telefono: string;
  correo: string;
  secundariaProcedencia: string;
  promedioSecundaria: string;
  modalidad: string;
  especialidades: string[];
  tutorNombre: string;
  tutorParentesco: string;
  tutorTelefono: string;
  domicilio: string;
  documents: Record<DocKey, StoredDocumentRecord>;
}

interface StaffConfig {
  username?: string;
  salt: string;
  hash: string;
  createdAt: string;
}

type CampusKey = 'saltillo' | 'ramos-arizpe';

interface CampusRegistrationRecord {
  cct: string;
  rvoe?: string;
}

interface CommunitySlideRecord {
  id: string;
  title: string;
  caption: string;
  image: string;
}

interface PrepaAbiertaPricingRecord {
  inscripcionPresencial?: number;
  inscripcionEnLinea?: number;
  colegiaturaSabatina?: number;
}

interface CampusOverrideRecord {
  logo?: string;
  registrations?: CampusRegistrationRecord[];
  rvoeNote?: string;
  address?: string;
  topNotice?: string;
  classesUrl?: string;
  prepaAbiertaPricing?: PrepaAbiertaPricingRecord;
  communitySlides?: CommunitySlideRecord[];
}

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const CAMPUS_MEDIA_DIR = path.resolve(DATA_DIR, 'campus_media');
const APPLICANTS_FILE = path.resolve(DATA_DIR, 'applicants.json');
const STAFF_FILE = path.resolve(DATA_DIR, 'staff.json');
const PRICING_FILE = path.resolve(DATA_DIR, 'pricing.json');
const ADVISORS_FILE = path.resolve(DATA_DIR, 'advisors.json');
const INQUIRIES_FILE = path.resolve(DATA_DIR, 'inquiries.json');
const CAMPUS_OVERRIDES_FILE = path.resolve(DATA_DIR, 'campus_overrides.json');

interface PaymentConceptRecord {
  id: string;
  label: string;
  amount: number;
}

interface AdvisorContactRecord {
  id: string;
  name: string;
  raw: string;
  display: string;
}

interface InquiryRecord {
  id: string;
  folio: string;
  createdAt: string;
  updatedAt: string;
  studentName: string;
  parentName: string;
  phone: string;
  email: string;
  modality: string;
  specialties: string[];
  notes: string;
  status: 'pendiente' | 'contactado';
}

const DEFAULT_PAYMENT_CONCEPTS: PaymentConceptRecord[] = [
  { id: 'inscripcion', label: 'Inscripción Ciclo Escolar', amount: 1200 },
  { id: 'mensualidad', label: 'Colegiatura Mensual', amount: 950 },
  { id: 'nivelacion', label: 'Curso de Nivelación (Agosto)', amount: 450 },
];

const DEFAULT_ADVISORS: AdvisorContactRecord[] = [
  { id: 'asesor-1', name: 'Asesor Académico 1', raw: '528448802874', display: '844-880-28-74' },
  { id: 'asesor-2', name: 'Asesor Académico 2', raw: '528444435511', display: '844-443-55-11' },
];

const ALLOWED_DOC_KEYS: ReadonlySet<string> = new Set([
  'actaNacimiento',
  'curpDoc',
  'certificadoSecundaria',
  'comprobanteDomicilio',
  'ineTutor',
  'fotografia',
]);

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

function ensureStorageDirs(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.mkdirSync(CAMPUS_MEDIA_DIR, { recursive: true });
  if (!fs.existsSync(APPLICANTS_FILE)) {
    fs.writeFileSync(APPLICANTS_FILE, '[]', 'utf8');
  }
}

ensureStorageDirs();

function readApplicants(): ApplicantRecord[] {
  try {
    const raw = fs.readFileSync(APPLICANTS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ApplicantRecord[]) : [];
  } catch {
    return [];
  }
}

function writeApplicants(records: ApplicantRecord[]): void {
  const tmpFile = `${APPLICANTS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(records, null, 2), 'utf8');
  fs.renameSync(tmpFile, APPLICANTS_FILE);
}

function readPaymentConcepts(): PaymentConceptRecord[] {
  try {
    if (!fs.existsSync(PRICING_FILE)) return DEFAULT_PAYMENT_CONCEPTS;
    const raw = fs.readFileSync(PRICING_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_PAYMENT_CONCEPTS;
    const normalized = parsed
      .filter(
        (item): item is PaymentConceptRecord =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.label === 'string' &&
          typeof item.amount === 'number' &&
          Number.isFinite(item.amount) &&
          item.amount >= 0
      )
      .map((item) => ({
        id: cleanString(item.id, 40),
        label: cleanString(item.label, 80),
        amount: Math.round(item.amount * 100) / 100,
      }))
      .filter((item) => item.id && item.label);
    return normalized.length > 0 ? normalized : DEFAULT_PAYMENT_CONCEPTS;
  } catch {
    return DEFAULT_PAYMENT_CONCEPTS;
  }
}

function writePaymentConcepts(concepts: PaymentConceptRecord[]): void {
  const tmpFile = `${PRICING_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(concepts, null, 2), 'utf8');
  fs.renameSync(tmpFile, PRICING_FILE);
}

function normalizeAdvisorPhone(input: string): { raw: string; display: string } | null {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 10) {
    const display = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`;
    return { raw: `52${digits}`, display };
  }
  if (digits.length === 12 && digits.startsWith('52')) {
    const local = digits.slice(2);
    const display = `${local.slice(0, 3)}-${local.slice(3, 6)}-${local.slice(6, 8)}-${local.slice(8, 10)}`;
    return { raw: digits, display };
  }
  if (digits.length >= 10 && digits.length <= 15) {
    return { raw: digits, display: input.trim().slice(0, 24) || digits };
  }
  return null;
}

function readAdvisors(): AdvisorContactRecord[] {
  try {
    if (!fs.existsSync(ADVISORS_FILE)) return DEFAULT_ADVISORS;
    const raw = fs.readFileSync(ADVISORS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_ADVISORS;
    const normalized = parsed
      .map((item, idx) => {
        const name = cleanString(item?.name, 60) || `Asesor ${idx + 1}`;
        const id = cleanString(item?.id, 40) || `asesor-${idx + 1}`;
        const phone = normalizeAdvisorPhone(String(item?.raw || item?.display || ''));
        if (!phone) return null;
        return {
          id,
          name,
          raw: phone.raw,
          display: phone.display,
        };
      })
      .filter((item): item is AdvisorContactRecord => item !== null);
    return normalized.length > 0 ? normalized : DEFAULT_ADVISORS;
  } catch {
    return DEFAULT_ADVISORS;
  }
}

function writeAdvisors(advisors: AdvisorContactRecord[]): void {
  const tmpFile = `${ADVISORS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(advisors, null, 2), 'utf8');
  fs.renameSync(tmpFile, ADVISORS_FILE);
}

function readInquiries(): InquiryRecord[] {
  try {
    if (!fs.existsSync(INQUIRIES_FILE)) return [];
    const raw = fs.readFileSync(INQUIRIES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as InquiryRecord[]) : [];
  } catch {
    return [];
  }
}

function writeInquiries(inquiries: InquiryRecord[]): void {
  const tmpFile = `${INQUIRIES_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(inquiries, null, 2), 'utf8');
  fs.renameSync(tmpFile, INQUIRIES_FILE);
}

function sanitizeApplicantForClient(record: ApplicantRecord) {
  const { accessTokenHash: _hidden, ...publicFields } = record;
  return publicFields;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function cleanString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function createDefaultDocuments(): Record<DocKey, StoredDocumentRecord> {
  return {
    actaNacimiento: { status: 'pendiente' },
    curpDoc: { status: 'pendiente' },
    certificadoSecundaria: { status: 'pendiente' },
    comprobanteDomicilio: { status: 'pendiente' },
    ineTutor: { status: 'pendiente' },
    fotografia: { status: 'pendiente' },
  };
}

function detectMimeFromMagic(
  buf: Buffer
): 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf' | null {
  if (buf.length < 12) return null;
  // PDF: %PDF-
  if (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46) {
    return 'application/pdf';
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WEBP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

function mimeToExt(mime: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf'): string {
  switch (mime) {
    case 'image/jpeg':
      return '.jpg';
    case 'image/png':
      return '.png';
    case 'image/webp':
      return '.webp';
    case 'application/pdf':
      return '.pdf';
  }
}

function resolveSafeUploadPath(fileName: string): string | null {
  if (!fileName || fileName.includes('/') || fileName.includes('\\')) return null;
  const resolved = path.resolve(UPLOAD_DIR, fileName);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) return null;
  return resolved;
}

function resolveSafeCampusMediaPath(fileName: string): string | null {
  if (!fileName || fileName.includes('/') || fileName.includes('\\')) return null;
  const resolved = path.resolve(CAMPUS_MEDIA_DIR, fileName);
  if (!resolved.startsWith(CAMPUS_MEDIA_DIR + path.sep)) return null;
  return resolved;
}

function isSafeLocalAssetUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('..') || trimmed.includes('\\')) return false;
  return (
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/api/campus-media/')
  );
}

function normalizeSafeExternalUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().slice(0, 260);
  if (!trimmed) return undefined;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
    if (!parsed.hostname || (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost')) {
      return undefined;
    }
    return parsed.toString().replace(/\/$/, '') === parsed.origin
      ? parsed.origin
      : parsed.toString();
  } catch {
    return undefined;
  }
}

function normalizeCampusOverride(raw: unknown): CampusOverrideRecord {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const result: CampusOverrideRecord = {};
  if (isSafeLocalAssetUrl(obj.logo)) {
    result.logo = obj.logo.trim().slice(0, 240);
  }
  if (Array.isArray(obj.registrations)) {
    const regs = obj.registrations
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const rec = item as Record<string, unknown>;
        const cct = cleanString(rec.cct, 40).toUpperCase();
        const rvoe = cleanString(rec.rvoe, 40).toUpperCase();
        if (!cct) return null;
        return rvoe ? { cct, rvoe } : { cct };
      })
      .filter((item): item is CampusRegistrationRecord => item !== null)
      .slice(0, 10);
    if (regs.length > 0) {
      result.registrations = regs;
    }
  }
  if (typeof obj.rvoeNote === 'string') {
    result.rvoeNote = cleanString(obj.rvoeNote, 100);
  }
  if (typeof obj.address === 'string' && cleanString(obj.address, 220)) {
    result.address = cleanString(obj.address, 220);
  }
  if (typeof obj.topNotice === 'string' && cleanString(obj.topNotice, 140)) {
    result.topNotice = cleanString(obj.topNotice, 140);
  }
  const safeClassesUrl = normalizeSafeExternalUrl(obj.classesUrl);
  if (safeClassesUrl) {
    result.classesUrl = safeClassesUrl;
  }
  if (obj.prepaAbiertaPricing && typeof obj.prepaAbiertaPricing === 'object') {
    const rawPa = obj.prepaAbiertaPricing as Record<string, unknown>;
    const paOut: PrepaAbiertaPricingRecord = {};
    const fields = ['inscripcionPresencial', 'inscripcionEnLinea', 'colegiaturaSabatina'] as const;
    for (const key of fields) {
      const val = Number(rawPa[key]);
      if (rawPa[key] !== undefined && Number.isFinite(val) && val >= 0 && val <= 1000000) {
        paOut[key] = Math.round(val * 100) / 100;
      }
    }
    if (Object.keys(paOut).length > 0) {
      result.prepaAbiertaPricing = paOut;
    }
  }
  if (Array.isArray(obj.communitySlides)) {
    const slides = obj.communitySlides
      .map((item, idx) => {
        if (!item || typeof item !== 'object') return null;
        const rec = item as Record<string, unknown>;
        const image = isSafeLocalAssetUrl(rec.image) ? rec.image.trim().slice(0, 240) : '';
        if (!image) return null;
        return {
          id: cleanString(rec.id, 60) || `slide-${idx + 1}`,
          title: cleanString(rec.title, 180) || 'Vida escolar en nuestro plantel',
          caption: cleanString(rec.caption, 100) || 'Comunidad estudiantil',
          image,
        };
      })
      .filter((item): item is CommunitySlideRecord => item !== null)
      .slice(0, 12);
    if (slides.length > 0) {
      result.communitySlides = slides;
    }
  }
  return result;
}

function readCampusOverrides(): Partial<Record<CampusKey, CampusOverrideRecord>> {
  try {
    if (!fs.existsSync(CAMPUS_OVERRIDES_FILE)) return {};
    const raw = fs.readFileSync(CAMPUS_OVERRIDES_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Partial<Record<CampusKey, CampusOverrideRecord>> = {};
    if (parsed?.saltillo) {
      out.saltillo = normalizeCampusOverride(parsed.saltillo);
    }
    if (parsed?.['ramos-arizpe']) {
      out['ramos-arizpe'] = normalizeCampusOverride(parsed['ramos-arizpe']);
    }
    return out;
  } catch {
    return {};
  }
}

function writeCampusOverrides(overrides: Partial<Record<CampusKey, CampusOverrideRecord>>): void {
  const tmpFile = `${CAMPUS_OVERRIDES_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(overrides, null, 2), 'utf8');
  fs.renameSync(tmpFile, CAMPUS_OVERRIDES_FILE);
}

// Staff session helpers
function getEnvPasscode(): string {
  return (process.env.CONTROL_ESCOLAR_PASSCODE || '').trim();
}

function getEnvUsername(): string {
  return (process.env.CONTROL_ESCOLAR_USERNAME || '').trim().toLowerCase();
}

function normalizeUsername(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase().replace(/[^a-z0-9._@-]/g, '').slice(0, 60);
}

function readStaffConfig(): StaffConfig | null {
  try {
    if (!fs.existsSync(STAFF_FILE)) return null;
    const raw = fs.readFileSync(STAFF_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StaffConfig;
    if (parsed && parsed.salt && parsed.hash) return parsed;
    return null;
  } catch {
    return null;
  }
}

function signStaffToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'control_escolar',
      exp: Date.now() + 8 * 60 * 60 * 1000,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyStaffToken(req: Request): boolean {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return false;
  const token = auth.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  if (!safeEqualHex(sig, expectedSig)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return decoded.role === 'control_escolar' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function isAuthorizedForApplicant(req: Request, applicant: ApplicantRecord): boolean {
  if (verifyStaffToken(req)) return true;
  const headerToken =
    typeof req.headers['x-applicant-token'] === 'string'
      ? req.headers['x-applicant-token'].trim()
      : '';
  const queryToken =
    typeof req.query.token === 'string' ? req.query.token.trim() : '';
  const provided = headerToken || queryToken;
  if (!provided) return false;
  return safeEqualHex(hashToken(provided), applicant.accessTokenHash);
}

const app = express();
app.use(express.json({ limit: '16mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// Public payment concepts & pricing
app.get('/api/pricing', (_req: Request, res: Response) => {
  res.json({ concepts: readPaymentConcepts() });
});

// Public advisor contacts & phones
app.get('/api/advisors', (_req: Request, res: Response) => {
  res.json({ advisors: readAdvisors() });
});

// Public inquiry / information request submission -> persisted for Administrador review
app.post('/api/inquiries', (req: Request, res: Response) => {
  const body = req.body ?? {};
  const studentName = cleanString(body.studentName, 120);
  const parentName = cleanString(body.parentName, 120);
  const phone = cleanString(body.phone, 24).replace(/\D/g, '');
  const email = cleanString(body.email, 120);
  const modality = cleanString(body.modality, 80) || 'Presencial';
  const notes = cleanString(body.notes, 500);
  const specialties = Array.isArray(body.specialties)
    ? body.specialties
        .filter((item: unknown): item is string => typeof item === 'string')
        .map((item: string) => item.trim().slice(0, 60))
        .slice(0, 4)
    : [];

  if (studentName.length < 2) {
    res.status(400).json({ error: 'Ingresa el nombre completo del aspirante.' });
    return;
  }
  if (phone.length < 10) {
    res.status(400).json({ error: 'Ingresa un número de WhatsApp o teléfono válido de 10 dígitos.' });
    return;
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
    return;
  }

  const inquiries = readInquiries();
  const now = new Date().toISOString();
  const newInquiry: InquiryRecord = {
    id: crypto.randomUUID(),
    folio: `INF-2026-${crypto.randomInt(1000, 9999)}`,
    createdAt: now,
    updatedAt: now,
    studentName,
    parentName,
    phone,
    email,
    modality,
    specialties,
    notes,
    status: 'pendiente',
  };

  inquiries.unshift(newInquiry);
  writeInquiries(inquiries);

  res.status(201).json({ inquiry: newInquiry });
});

// Stage 1: Quick prospect registration (requires only nombreCompleto + telefono)
app.post('/api/applicants', (req: Request, res: Response) => {
  const body = req.body ?? {};
  const nombreCompleto = cleanString(body.nombreCompleto, 120);
  const telefono = cleanString(body.telefono, 20).replace(/\D/g, '');
  const curp = cleanString(body.curp, 18).toUpperCase();
  const fechaNacimiento = cleanString(body.fechaNacimiento, 20);
  const correo = cleanString(body.correo, 120);
  const secundariaProcedencia = cleanString(body.secundariaProcedencia, 120);
  const promedioSecundaria = cleanString(body.promedioSecundaria, 10);
  const modalidad = cleanString(body.modalidad, 80);
  const tutorNombre = cleanString(body.tutorNombre, 120);
  const tutorParentesco = cleanString(body.tutorParentesco, 40);
  const tutorTelefono = cleanString(body.tutorTelefono, 20).replace(/\D/g, '');
  const domicilio = cleanString(body.domicilio, 200);

  const rawEspecialidades = Array.isArray(body.especialidades)
    ? body.especialidades
        .filter((item: unknown): item is string => typeof item === 'string')
        .map((item: string) => item.trim().slice(0, 60))
        .slice(0, 4)
    : [];

  if (nombreCompleto.length < 3) {
    res.status(400).json({ error: 'Ingresa tu nombre completo.' });
    return;
  }
  if (telefono.length < 10) {
    res.status(400).json({ error: 'Ingresa un teléfono de contacto válido a 10 dígitos.' });
    return;
  }

  const records = readApplicants();
  const id = crypto.randomUUID();
  const randomDigits = crypto.randomInt(1000, 9999);
  const folio = `ASP-2026-${randomDigits}`;
  const rawAccessToken = crypto.randomBytes(24).toString('hex');
  const now = new Date().toISOString();

  const hasDetailedEnrollment =
    Boolean(curp && /^[A-Z0-9]{18}$/.test(curp)) && Boolean(tutorNombre && tutorTelefono.length >= 10);

  const newRecord: ApplicantRecord = {
    id,
    folio,
    etapa: hasDetailedEnrollment ? 'inscrito' : 'prospecto',
    accessTokenHash: hashToken(rawAccessToken),
    createdAt: now,
    updatedAt: now,
    nombreCompleto,
    curp,
    fechaNacimiento,
    telefono,
    correo,
    secundariaProcedencia,
    promedioSecundaria,
    modalidad: modalidad || 'Por definir',
    especialidades: rawEspecialidades,
    tutorNombre,
    tutorParentesco: tutorParentesco || 'Madre / Padre',
    tutorTelefono,
    domicilio,
    documents: createDefaultDocuments(),
  };

  records.unshift(newRecord);
  writeApplicants(records);

  res.status(201).json({
    applicant: sanitizeApplicantForClient(newRecord),
    accessToken: rawAccessToken,
  });
});

// Stage 2: Complete detailed enrollment data when user clicks Inscripción
app.patch('/api/applicants/:id/enrollment', (req: Request, res: Response) => {
  const id = cleanString(req.params.id, 64);
  const records = readApplicants();
  const idx = records.findIndex((item) => item.id === id);

  if (idx === -1) {
    res.status(404).json({ error: 'Registro de aspirante no encontrado.' });
    return;
  }

  const applicant = records[idx];
  if (!isAuthorizedForApplicant(req, applicant)) {
    res.status(403).json({ error: 'No autorizado para actualizar este expediente.' });
    return;
  }

  const body = req.body ?? {};
  const nombreCompleto = cleanString(body.nombreCompleto, 120) || applicant.nombreCompleto;
  const telefono = cleanString(body.telefono, 20).replace(/\D/g, '') || applicant.telefono;
  const curp = cleanString(body.curp, 18).toUpperCase();
  const fechaNacimiento = cleanString(body.fechaNacimiento, 20);
  const correo = cleanString(body.correo, 120);
  const secundariaProcedencia = cleanString(body.secundariaProcedencia, 120);
  const promedioSecundaria = cleanString(body.promedioSecundaria, 10);
  const modalidad = cleanString(body.modalidad, 80);
  const tutorNombre = cleanString(body.tutorNombre, 120);
  const tutorParentesco = cleanString(body.tutorParentesco, 40);
  const tutorTelefono = cleanString(body.tutorTelefono, 20).replace(/\D/g, '');
  const domicilio = cleanString(body.domicilio, 200);

  const rawEspecialidades = Array.isArray(body.especialidades)
    ? body.especialidades
        .filter((item: unknown): item is string => typeof item === 'string')
        .map((item: string) => item.trim().slice(0, 60))
        .slice(0, 4)
    : applicant.especialidades;

  if (!/^[A-Z0-9]{18}$/.test(curp)) {
    res.status(400).json({ error: 'La CURP debe tener exactamente 18 caracteres alfanuméricos.' });
    return;
  }
  if (!tutorNombre || tutorTelefono.length < 10) {
    res.status(400).json({ error: 'Ingresa el nombre y teléfono a 10 dígitos de madre, padre o tutor.' });
    return;
  }

  records[idx] = {
    ...applicant,
    etapa: 'inscrito',
    updatedAt: new Date().toISOString(),
    nombreCompleto,
    telefono,
    curp,
    fechaNacimiento,
    correo,
    secundariaProcedencia,
    promedioSecundaria,
    modalidad: modalidad || 'Presencial - Matutino',
    especialidades: rawEspecialidades,
    tutorNombre,
    tutorParentesco: tutorParentesco || 'Madre / Padre',
    tutorTelefono,
    domicilio,
  };

  writeApplicants(records);

  res.json({ applicant: sanitizeApplicantForClient(records[idx]) });
});

// Lookup own applicant expediente by Folio + (Teléfono or CURP)
app.post('/api/applicants/lookup', (req: Request, res: Response) => {
  const folio = cleanString(req.body?.folio, 30).toUpperCase();
  const rawContact = cleanString(req.body?.contact || req.body?.telefono || req.body?.curp, 30);
  const digits = rawContact.replace(/\D/g, '');
  const upper = rawContact.toUpperCase();

  if (!folio || !rawContact) {
    res.status(400).json({ error: 'Ingresa tu Folio y tu Teléfono de contacto (o CURP).' });
    return;
  }

  const records = readApplicants();
  const idx = records.findIndex((item) => {
    if (item.folio.toUpperCase() !== folio) return false;
    const phoneMatch = digits.length >= 10 && item.telefono.replace(/\D/g, '') === digits;
    const curpMatch = upper.length === 18 && item.curp.toUpperCase() === upper;
    return phoneMatch || curpMatch;
  });

  if (idx === -1) {
    res.status(404).json({
      error: 'No encontramos un registro que coincida con ese Folio y Teléfono/CURP.',
    });
    return;
  }

  // Rotate scoped access token on valid lookup so session stays fresh
  const newToken = crypto.randomBytes(24).toString('hex');
  records[idx].accessTokenHash = hashToken(newToken);
  writeApplicants(records);

  res.json({
    applicant: sanitizeApplicantForClient(records[idx]),
    accessToken: newToken,
  });
});

// Upload a document (photo or PDF) for an applicant
app.post('/api/applicants/:id/documents/:docKey', (req: Request, res: Response) => {
  const id = cleanString(req.params.id, 64);
  const docKey = cleanString(req.params.docKey, 40);

  if (!ALLOWED_DOC_KEYS.has(docKey)) {
    res.status(400).json({ error: 'Tipo de documento no válido.' });
    return;
  }

  const records = readApplicants();
  const idx = records.findIndex((item) => item.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Registro de aspirante no encontrado.' });
    return;
  }

  const applicant = records[idx];
  if (!isAuthorizedForApplicant(req, applicant)) {
    res.status(403).json({ error: 'No autorizado para modificar este expediente.' });
    return;
  }

  const rawFileName = cleanString(req.body?.fileName, 140) || 'documento';
  const base64Input = typeof req.body?.base64Data === 'string' ? req.body.base64Data : '';
  const strippedBase64 = base64Input.includes(',') ? base64Input.split(',')[1] : base64Input;

  if (!strippedBase64) {
    res.status(400).json({ error: 'No se recibió ningún archivo.' });
    return;
  }

  const fileBuffer = Buffer.from(strippedBase64, 'base64');
  if (fileBuffer.length === 0 || fileBuffer.length > MAX_UPLOAD_BYTES) {
    res.status(400).json({ error: 'El archivo excede el límite permitido de 10 MB.' });
    return;
  }

  const detectedMime = detectMimeFromMagic(fileBuffer);
  if (!detectedMime) {
    res.status(400).json({
      error: 'Formato no permitido. Envía únicamente fotografía (JPG, PNG, WEBP) o archivo PDF válido.',
    });
    return;
  }

  // Delete previous file if replacing
  const typedKey = docKey as DocKey;
  const previousStored = applicant.documents[typedKey]?.storedFile;
  if (previousStored) {
    const prevPath = resolveSafeUploadPath(previousStored);
    if (prevPath && fs.existsSync(prevPath)) {
      fs.unlinkSync(prevPath);
    }
  }

  const storedFile = `${id}_${docKey}_${crypto.randomBytes(6).toString('hex')}${mimeToExt(
    detectedMime
  )}`;
  const destPath = resolveSafeUploadPath(storedFile);
  if (!destPath) {
    res.status(400).json({ error: 'Ruta de archivo inválida.' });
    return;
  }

  fs.writeFileSync(destPath, fileBuffer);

  applicant.documents[typedKey] = {
    status: 'recibido',
    fileName: rawFileName.replace(/[^a-zA-Z0-9._\- ]/g, '_'),
    mimeType: detectedMime,
    fileSize: fileBuffer.length,
    storedFile,
    uploadedAt: new Date().toISOString(),
    reviewerNote: '',
  };
  applicant.updatedAt = new Date().toISOString();
  records[idx] = applicant;
  writeApplicants(records);

  res.json({ applicant: sanitizeApplicantForClient(applicant) });
});

// Delete an uploaded document
app.delete('/api/applicants/:id/documents/:docKey', (req: Request, res: Response) => {
  const id = cleanString(req.params.id, 64);
  const docKey = cleanString(req.params.docKey, 40);

  if (!ALLOWED_DOC_KEYS.has(docKey)) {
    res.status(400).json({ error: 'Tipo de documento no válido.' });
    return;
  }

  const records = readApplicants();
  const idx = records.findIndex((item) => item.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Expediente no encontrado.' });
    return;
  }

  const applicant = records[idx];
  if (!isAuthorizedForApplicant(req, applicant)) {
    res.status(403).json({ error: 'No autorizado.' });
    return;
  }

  const typedKey = docKey as DocKey;
  const prevStored = applicant.documents[typedKey]?.storedFile;
  if (prevStored) {
    const prevPath = resolveSafeUploadPath(prevStored);
    if (prevPath && fs.existsSync(prevPath)) {
      fs.unlinkSync(prevPath);
    }
  }

  applicant.documents[typedKey] = { status: 'pendiente' };
  applicant.updatedAt = new Date().toISOString();
  records[idx] = applicant;
  writeApplicants(records);

  res.json({ applicant: sanitizeApplicantForClient(applicant) });
});

// Serve uploaded photo or PDF securely
app.get('/api/applicants/:id/files/:docKey', (req: Request, res: Response) => {
  const id = cleanString(req.params.id, 64);
  const docKey = cleanString(req.params.docKey, 40);

  if (!ALLOWED_DOC_KEYS.has(docKey)) {
    res.status(400).json({ error: 'Documento inválido.' });
    return;
  }

  const records = readApplicants();
  const applicant = records.find((item) => item.id === id);
  if (!applicant) {
    res.status(404).json({ error: 'Expediente no encontrado.' });
    return;
  }

  if (!isAuthorizedForApplicant(req, applicant)) {
    res.status(403).json({ error: 'Acceso denegado.' });
    return;
  }

  const doc = applicant.documents[docKey as DocKey];
  if (!doc?.storedFile || !doc.mimeType) {
    res.status(404).json({ error: 'Archivo no adjuntado.' });
    return;
  }

  const safePath = resolveSafeUploadPath(doc.storedFile);
  if (!safePath || !fs.existsSync(safePath)) {
    res.status(404).json({ error: 'Archivo no localizado en el servidor.' });
    return;
  }

  res.setHeader('Content-Type', doc.mimeType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Disposition', `inline; filename="${doc.fileName || docKey}"`);
  fs.createReadStream(safePath).pipe(res);
});

// Public campus overrides (custom logo, banner slides, CCT / RVOE, address)
app.get('/api/campus-overrides', (_req: Request, res: Response) => {
  res.json({ overrides: readCampusOverrides() });
});

// Serve uploaded campus banner/logo images safely
app.get('/api/campus-media/:fileName', (req: Request, res: Response) => {
  const fileName = cleanString(req.params.fileName, 120);
  const safePath = resolveSafeCampusMediaPath(fileName);
  if (!safePath || !fs.existsSync(safePath)) {
    res.status(404).json({ error: 'Imagen no encontrada.' });
    return;
  }
  const head = fs.readFileSync(safePath);
  const mime = detectMimeFromMagic(head);
  if (!mime || mime === 'application/pdf') {
    res.status(415).json({ error: 'Tipo de archivo no permitido.' });
    return;
  }
  res.setHeader('Content-Type', mime);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  fs.createReadStream(safePath).pipe(res);
});

// Control Escolar status & first-run username+password setup/login
app.get('/api/staff/status', (_req: Request, res: Response) => {
  const envConfigured = getEnvPasscode().length > 0;
  const staffConfig = readStaffConfig();
  res.json({
    configured: envConfigured || Boolean(staffConfig),
    envConfigured,
    requiresUsername: true,
    legacyNoUsername: Boolean(!envConfigured && staffConfig && !staffConfig.username),
  });
});

app.post('/api/staff/setup', (req: Request, res: Response) => {
  if (getEnvPasscode().length > 0 || readStaffConfig()) {
    res.status(409).json({ error: 'El usuario administrador ya fue configurado.' });
    return;
  }

  const username = normalizeUsername(req.body?.username);
  const passcode = cleanString(req.body?.passcode, 100);
  if (username.length < 3) {
    res.status(400).json({ error: 'El nombre de usuario debe tener al menos 3 caracteres.' });
    return;
  }
  if (passcode.length < 6) {
    res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
    return;
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
  const cfg: StaffConfig = {
    username,
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };

  fs.writeFileSync(STAFF_FILE, JSON.stringify(cfg, null, 2), 'utf8');
  const token = signStaffToken();
  res.status(201).json({ token, username });
});

app.post('/api/staff/login', (req: Request, res: Response) => {
  const username = normalizeUsername(req.body?.username);
  const passcode = cleanString(req.body?.passcode, 100);
  if (!username || !passcode) {
    res.status(400).json({ error: 'Ingresa tu usuario y contraseña de administrador.' });
    return;
  }

  const envPasscode = getEnvPasscode();
  if (envPasscode.length > 0) {
    const envUser = getEnvUsername();
    if (envUser) {
      const ua = crypto.createHash('sha256').update(username).digest('hex');
      const ub = crypto.createHash('sha256').update(envUser).digest('hex');
      if (!safeEqualHex(ua, ub)) {
        res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
        return;
      }
    }
    const a = crypto.createHash('sha256').update(passcode).digest('hex');
    const b = crypto.createHash('sha256').update(envPasscode).digest('hex');
    if (!safeEqualHex(a, b)) {
      res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
      return;
    }
    res.json({ token: signStaffToken(), username: envUser || username });
    return;
  }

  const cfg = readStaffConfig();
  if (!cfg) {
    res.status(400).json({ error: 'Primero configura un usuario y contraseña de administrador.' });
    return;
  }

  if (cfg.username) {
    const ua = crypto.createHash('sha256').update(username).digest('hex');
    const ub = crypto.createHash('sha256').update(cfg.username).digest('hex');
    if (!safeEqualHex(ua, ub)) {
      res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
      return;
    }
  }

  const derived = crypto.scryptSync(passcode, cfg.salt, 64).toString('hex');
  if (!safeEqualHex(derived, cfg.hash)) {
    res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    return;
  }

  // Upgrade legacy staff record lacking username on first valid login
  if (!cfg.username) {
    cfg.username = username;
    fs.writeFileSync(STAFF_FILE, JSON.stringify(cfg, null, 2), 'utf8');
  }

  res.json({ token: signStaffToken(), username: cfg.username || username });
});

app.put('/api/staff/credentials', (req: Request, res: Response) => {
  if (!verifyStaffToken(req)) {
    res.status(401).json({ error: 'Sesión de Control Escolar requerida.' });
    return;
  }
  if (getEnvPasscode().length > 0) {
    res.status(400).json({
      error: 'Las credenciales están definidas por variables de entorno en este servidor.',
    });
    return;
  }

  const cfg = readStaffConfig();
  if (!cfg) {
    res.status(400).json({ error: 'No hay cuenta configurada.' });
    return;
  }

  const currentPasscode = cleanString(req.body?.currentPasscode, 100);
  const newUsername = normalizeUsername(req.body?.newUsername);
  const newPasscode = cleanString(req.body?.newPasscode, 100);

  if (!currentPasscode) {
    res.status(400).json({ error: 'Ingresa tu contraseña actual para confirmar.' });
    return;
  }
  const derivedCurrent = crypto.scryptSync(currentPasscode, cfg.salt, 64).toString('hex');
  if (!safeEqualHex(derivedCurrent, cfg.hash)) {
    res.status(401).json({ error: 'La contraseña actual no coincide.' });
    return;
  }
  if (newUsername && newUsername.length < 3) {
    res.status(400).json({ error: 'El nuevo usuario debe tener al menos 3 caracteres.' });
    return;
  }
  if (newPasscode && newPasscode.length < 6) {
    res.status(400).json({ error: 'La nueva contraseña debe tener al menos 6 caracteres.' });
    return;
  }
  if (!newUsername && !newPasscode) {
    res.status(400).json({ error: 'Ingresa un nuevo usuario o una nueva contraseña.' });
    return;
  }

  const nextSalt = newPasscode ? crypto.randomBytes(16).toString('hex') : cfg.salt;
  const nextHash = newPasscode
    ? crypto.scryptSync(newPasscode, nextSalt, 64).toString('hex')
    : cfg.hash;

  const nextCfg: StaffConfig = {
    username: newUsername || cfg.username || 'admin',
    salt: nextSalt,
    hash: nextHash,
    createdAt: cfg.createdAt,
  };

  fs.writeFileSync(STAFF_FILE, JSON.stringify(nextCfg, null, 2), 'utf8');
  res.json({ username: nextCfg.username });
});

// Control Escolar: list all applicants
app.get('/api/staff/applicants', (req: Request, res: Response) => {
  if (!verifyStaffToken(req)) {
    res.status(401).json({ error: 'Sesión de Control Escolar requerida.' });
    return;
  }
  const records = readApplicants().map(sanitizeApplicantForClient);
  res.json({ applicants: records });
});

// Control Escolar: review/update document status & note
app.patch('/api/staff/applicants/:id/documents/:docKey', (req: Request, res: Response) => {
  if (!verifyStaffToken(req)) {
    res.status(401).json({ error: 'Sesión de Control Escolar requerida.' });
    return;
  }

  const id = cleanString(req.params.id, 64);
  const docKey = cleanString(req.params.docKey, 40);
  const status = cleanString(req.body?.status, 30) as DocReviewStatus;
  const reviewerNote = cleanString(req.body?.reviewerNote, 240);

  const validStatuses = new Set(['pendiente', 'recibido', 'en_revision', 'validado', 'observacion']);
  if (!ALLOWED_DOC_KEYS.has(docKey) || !validStatuses.has(status)) {
    res.status(400).json({ error: 'Parámetros de revisión inválidos.' });
    return;
  }

  const records = readApplicants();
  const idx = records.findIndex((item) => item.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Expediente no encontrado.' });
    return;
  }

  const typedKey = docKey as DocKey;
  records[idx].documents[typedKey] = {
    ...records[idx].documents[typedKey],
    status,
    reviewerNote,
  };
  records[idx].updatedAt = new Date().toISOString();
  writeApplicants(records);

  res.json({ applicant: sanitizeApplicantForClient(records[idx]) });
});

// Control Escolar: update enrollment / tuition prices
app.put('/api/staff/pricing', (req: Request, res: Response) => {
  if (!verifyStaffToken(req)) {
    res.status(401).json({ error: 'Sesión de Control Escolar requerida.' });
    return;
  }

  const rawConcepts = Array.isArray(req.body?.concepts) ? req.body.concepts : null;
  if (!rawConcepts || rawConcepts.length === 0 || rawConcepts.length > 10) {
    res.status(400).json({ error: 'Lista de conceptos de pago inválida.' });
    return;
  }

  const updated: PaymentConceptRecord[] = [];
  for (const item of rawConcepts) {
    const id = cleanString(item?.id, 40);
    const label = cleanString(item?.label, 80);
    const numAmount = Number(item?.amount);

    if (!id || !label) {
      res.status(400).json({ error: 'Cada concepto debe incluir un nombre válido.' });
      return;
    }
    if (!Number.isFinite(numAmount) || numAmount < 0 || numAmount > 1000000) {
      res.status(400).json({ error: `El monto para "${label}" no es válido.` });
      return;
    }

    updated.push({
      id,
      label,
      amount: Math.round(numAmount * 100) / 100,
    });
  }

  writePaymentConcepts(updated);
  res.json({ concepts: updated });
});

// Control Escolar: update advisor list & contact phone numbers
app.put('/api/staff/advisors', (req: Request, res: Response) => {
  if (!verifyStaffToken(req)) {
    res.status(401).json({ error: 'Sesión de Control Escolar requerida.' });
    return;
  }

  const rawAdvisors = Array.isArray(req.body?.advisors) ? req.body.advisors : null;
  if (!rawAdvisors || rawAdvisors.length === 0 || rawAdvisors.length > 15) {
    res.status(400).json({ error: 'Debe haber entre 1 y 15 asesores configurados.' });
    return;
  }

  const updated: AdvisorContactRecord[] = [];
  for (let i = 0; i < rawAdvisors.length; i++) {
    const item = rawAdvisors[i];
    const id = cleanString(item?.id, 40) || `asesor-${crypto.randomBytes(4).toString('hex')}`;
    const name = cleanString(item?.name, 60);
    const phoneInput = cleanString(item?.phone ?? item?.display ?? item?.raw, 30);

    if (!name) {
      res.status(400).json({ error: 'Cada asesor debe tener un nombre o puesto.' });
      return;
    }

    const normalized = normalizeAdvisorPhone(phoneInput);
    if (!normalized) {
      res.status(400).json({
        error: `El teléfono para "${name}" debe contener al menos 10 dígitos válidos.`,
      });
      return;
    }

    updated.push({
      id,
      name,
      raw: normalized.raw,
      display: normalized.display,
    });
  }

  writeAdvisors(updated);
  res.json({ advisors: updated });
});

// Control Escolar: list all submitted information inquiries
app.get('/api/staff/inquiries', (req: Request, res: Response) => {
  if (!verifyStaffToken(req)) {
    res.status(401).json({ error: 'Sesión de Control Escolar requerida.' });
    return;
  }
  res.json({ inquiries: readInquiries() });
});

// Control Escolar: mark an information inquiry as pending or contacted
app.patch('/api/staff/inquiries/:id', (req: Request, res: Response) => {
  if (!verifyStaffToken(req)) {
    res.status(401).json({ error: 'Sesión de Control Escolar requerida.' });
    return;
  }

  const id = cleanString(req.params.id, 64);
  const status = cleanString(req.body?.status, 20);
  if (status !== 'pendiente' && status !== 'contactado') {
    res.status(400).json({ error: 'Estado inválido.' });
    return;
  }

  const inquiries = readInquiries();
  const idx = inquiries.findIndex((item) => item.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'Solicitud de información no encontrada.' });
    return;
  }

  inquiries[idx] = {
    ...inquiries[idx],
    status,
    updatedAt: new Date().toISOString(),
  };
  writeInquiries(inquiries);
  res.json({ inquiry: inquiries[idx] });
});

// Control Escolar: upload logo or banner image safely
app.post('/api/staff/campus-media', (req: Request, res: Response) => {
  if (!verifyStaffToken(req)) {
    res.status(401).json({ error: 'Sesión de Control Escolar requerida.' });
    return;
  }

  const base64Input = typeof req.body?.base64Data === 'string' ? req.body.base64Data : '';
  const strippedBase64 = base64Input.includes(',') ? base64Input.split(',')[1] : base64Input;
  if (!strippedBase64) {
    res.status(400).json({ error: 'No se recibió ninguna imagen.' });
    return;
  }

  const fileBuffer = Buffer.from(strippedBase64, 'base64');
  if (fileBuffer.length === 0 || fileBuffer.length > MAX_UPLOAD_BYTES) {
    res.status(400).json({ error: 'La imagen excede el límite permitido de 10 MB.' });
    return;
  }

  const detectedMime = detectMimeFromMagic(fileBuffer);
  if (!detectedMime || detectedMime === 'application/pdf') {
    res.status(400).json({
      error: 'Formato no permitido. Sube únicamente una imagen JPG, PNG o WEBP.',
    });
    return;
  }

  const storedFile = `campus_${crypto.randomBytes(8).toString('hex')}${mimeToExt(detectedMime)}`;
  const destPath = resolveSafeCampusMediaPath(storedFile);
  if (!destPath) {
    res.status(400).json({ error: 'Ruta de imagen inválida.' });
    return;
  }

  fs.writeFileSync(destPath, fileBuffer);
  res.status(201).json({ url: `/api/campus-media/${storedFile}` });
});

// Control Escolar: update campus logo, banner slides, CCT / RVOE registrations, or address
app.put('/api/staff/campus-overrides/:campusId', (req: Request, res: Response) => {
  if (!verifyStaffToken(req)) {
    res.status(401).json({ error: 'Sesión de Control Escolar requerida.' });
    return;
  }

  const campusId = cleanString(req.params.campusId, 30);
  if (campusId !== 'saltillo' && campusId !== 'ramos-arizpe') {
    res.status(400).json({ error: 'Plantel inválido.' });
    return;
  }

  const normalized = normalizeCampusOverride(req.body);
  const current = readCampusOverrides();
  const existingForCampus = current[campusId] || {};
  const bodyObj = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;

  if (bodyObj.classesUrl === undefined && existingForCampus.classesUrl) {
    normalized.classesUrl = existingForCampus.classesUrl;
  }
  if (bodyObj.prepaAbiertaPricing === undefined && existingForCampus.prepaAbiertaPricing) {
    normalized.prepaAbiertaPricing = existingForCampus.prepaAbiertaPricing;
  }

  const next: Partial<Record<CampusKey, CampusOverrideRecord>> = {
    ...current,
    [campusId]: normalized,
  };
  writeCampusOverrides(next);
  res.json({ campusId, override: normalized, overrides: next });
});

// Control Escolar: update web portal URLs ("Entrar a clases") for both Saltillo and Ramos Arizpe
app.put('/api/staff/classes-urls', (req: Request, res: Response) => {
  if (!verifyStaffToken(req)) {
    res.status(401).json({ error: 'Sesión de Control Escolar requerida.' });
    return;
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  const rawSaltillo = typeof body.saltillo === 'string' ? body.saltillo.trim() : '';
  const rawRamos = typeof body['ramos-arizpe'] === 'string' ? body['ramos-arizpe'].trim() : '';

  const saltilloUrl = rawSaltillo ? normalizeSafeExternalUrl(rawSaltillo) : undefined;
  const ramosUrl = rawRamos ? normalizeSafeExternalUrl(rawRamos) : undefined;

  if (rawSaltillo && !saltilloUrl) {
    res.status(400).json({ error: 'La dirección web de Saltillo no es válida (ej. prepasaltillo.com.mx).' });
    return;
  }
  if (rawRamos && !ramosUrl) {
    res.status(400).json({ error: 'La dirección web de Ramos Arizpe no es válida (ej. prepaenlinea.com.mx).' });
    return;
  }

  const current = readCampusOverrides();
  const nextSaltillo: CampusOverrideRecord = { ...(current.saltillo || {}) };
  const nextRamos: CampusOverrideRecord = { ...(current['ramos-arizpe'] || {}) };

  if (saltilloUrl) {
    nextSaltillo.classesUrl = saltilloUrl;
  } else {
    delete nextSaltillo.classesUrl;
  }

  if (ramosUrl) {
    nextRamos.classesUrl = ramosUrl;
  } else {
    delete nextRamos.classesUrl;
  }

  const next: Partial<Record<CampusKey, CampusOverrideRecord>> = {
    ...current,
    saltillo: nextSaltillo,
    'ramos-arizpe': nextRamos,
  };
  writeCampusOverrides(next);
  res.json({ overrides: next });
});

// Control Escolar: update Preparatoria Abierta costs for Saltillo and Ramos Arizpe
app.put('/api/staff/prepa-abierta-pricing', (req: Request, res: Response) => {
  if (!verifyStaffToken(req)) {
    res.status(401).json({ error: 'Sesión de Control Escolar requerida.' });
    return;
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  const parseCampusPricing = (rawVal: unknown, campusLabel: string): PrepaAbiertaPricingRecord | null => {
    if (!rawVal || typeof rawVal !== 'object') return null;
    const obj = rawVal as Record<string, unknown>;
    const pPresencial = Number(obj.inscripcionPresencial);
    const pLinea = Number(obj.inscripcionEnLinea);
    const pSabatina = Number(obj.colegiaturaSabatina);
    if (
      !Number.isFinite(pPresencial) || pPresencial < 0 || pPresencial > 1000000 ||
      !Number.isFinite(pLinea) || pLinea < 0 || pLinea > 1000000 ||
      !Number.isFinite(pSabatina) || pSabatina < 0 || pSabatina > 1000000
    ) {
      throw new Error(`Los montos de Preparatoria Abierta para ${campusLabel} no son válidos.`);
    }
    return {
      inscripcionPresencial: Math.round(pPresencial * 100) / 100,
      inscripcionEnLinea: Math.round(pLinea * 100) / 100,
      colegiaturaSabatina: Math.round(pSabatina * 100) / 100,
    };
  };

  try {
    const saltilloPa = parseCampusPricing(body.saltillo, 'Saltillo');
    const ramosPa = parseCampusPricing(body['ramos-arizpe'], 'Ramos Arizpe');
    if (!saltilloPa || !ramosPa) {
      res.status(400).json({ error: 'Envía los costos de Saltillo y Ramos Arizpe.' });
      return;
    }

    const current = readCampusOverrides();
    const next: Partial<Record<CampusKey, CampusOverrideRecord>> = {
      ...current,
      saltillo: { ...(current.saltillo || {}), prepaAbiertaPricing: saltilloPa },
      'ramos-arizpe': { ...(current['ramos-arizpe'] || {}), prepaAbiertaPricing: ramosPa },
    };
    writeCampusOverrides(next);
    res.json({ overrides: next });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Montos inválidos.',
    });
  }
});

registerAcademicAiRoutes(app);

async function startServer() {
  const publicDir = path.resolve(process.cwd(), 'public');
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
  }

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.get(['/rvoe', '/rvoe/', '/revoe', '/revoe/'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'rvoe.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.get(['/campanas', '/campanas/'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'campanas.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.get(['/admin', '/admin/'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'admin.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.get(['/minisplit', '/minisplit/'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'minisplit.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.get(['/belleza', '/belleza/'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'belleza.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.get(['/reparacion-pc', '/reparacion-pc/', '/mantenimientopc', '/mantenimientopc/'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'reparacion-pc.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.get(['/cobranza', '/cobranza/'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'cobranza.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.get(['/asistente-contable', '/asistente-contable/', '/asistentecontable', '/asistentecontable/'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'asistente-contable.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.get(['/asistente-educativo', '/asistente-educativo/', '/asistenteeducativo', '/asistenteeducativo/'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'asistente-educativo.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.get(['/capturista-de-datos', '/capturista-de-datos/', '/captura', '/captura/'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'capturista-de-datos.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.get(['/catalogo', '/catalogo/'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'catalogo.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.get(['/arrendamientos', '/arrendamientos/'], async (req: Request, res: Response, next) => {
      try {
        const htmlPath = path.resolve(process.cwd(), 'arrendamientos.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
