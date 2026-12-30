import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import type {
  AdvisorContact,
  CampusId,
  CampusOverrideRecord,
  CampusOverridesMap,
  CampusRegistration,
  CommunitySlide,
  PaymentConcept,
  PrepaAbiertaPricing,
} from '../campusConfig';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import type {
  ApplicantProfile,
  DocKey,
  DocReviewStatus,
  InquiryRecord,
  StoredDocumentRecord,
} from '../components/ApplicantRegistrationSection';

const DOC_KEYS: DocKey[] = [
  'actaNacimiento',
  'curpDoc',
  'certificadoSecundaria',
  'comprobanteDomicilio',
  'ineTutor',
  'fotografia',
];

const MEDIA_PREFIX = 'fb-media:';

function toIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string' && value) return value;
  return new Date().toISOString();
}

function emptyDocuments(): Record<DocKey, StoredDocumentRecord> {
  return {
    actaNacimiento: { status: 'pendiente' },
    curpDoc: { status: 'pendiente' },
    certificadoSecundaria: { status: 'pendiente' },
    comprobanteDomicilio: { status: 'pendiente' },
    ineTutor: { status: 'pendiente' },
    fotografia: { status: 'pendiente' },
  };
}

function normalizeDocumentsMap(raw: unknown): Record<DocKey, StoredDocumentRecord> {
  const base = emptyDocuments();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, Partial<StoredDocumentRecord>>;
  for (const key of DOC_KEYS) {
    const entry = obj[key];
    if (!entry || typeof entry !== 'object') continue;
    base[key] = {
      status: (entry.status as DocReviewStatus) || 'pendiente',
      ...(entry.fileName ? { fileName: String(entry.fileName) } : {}),
      ...(entry.mimeType ? { mimeType: entry.mimeType } : {}),
      ...(typeof entry.fileSize === 'number' ? { fileSize: entry.fileSize } : {}),
      ...(entry.storedFile ? { storedFile: String(entry.storedFile) } : {}),
      ...(entry.uploadedAt ? { uploadedAt: String(entry.uploadedAt) } : {}),
      ...(entry.reviewerNote ? { reviewerNote: String(entry.reviewerNote) } : {}),
    };
  }
  return base;
}

export async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function computeApplicantCapabilityId(
  folio: string,
  phone: string
): Promise<string> {
  const cleanFolio = folio.trim().toUpperCase();
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  const hex = await sha256Hex(`COBARA_APP_V1:${cleanFolio}:${cleanPhone}`);
  return `app_${hex.slice(0, 48)}`;
}

export function generateApplicantFolio(campusId: CampusId): string {
  const prefix = campusId === 'ramos-arizpe' ? 'COBARA' : 'CBDS';
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}-${year}-${rand}`;
}

export function generateInquiryFolio(campusId: CampusId): string {
  const prefix = campusId === 'ramos-arizpe' ? 'INFRA' : 'INFSA';
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}-${rand}`;
}

export async function compressImageFileToDataUrl(
  file: File,
  maxWidth: number,
  quality: number
): Promise<{ dataUrl: string; mimeType: 'image/jpeg' | 'image/png' | 'image/webp' }> {
  const isPng = file.type === 'image/png';
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la imagen.'));
      el.src = objectUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No se pudo procesar la imagen en el navegador.');

    if (!isPng) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(img, 0, 0, width, height);

    const outMime: 'image/jpeg' | 'image/png' | 'image/webp' = isPng
      ? 'image/png'
      : 'image/jpeg';
    let dataUrl = canvas.toDataURL(outMime, quality);

    // If PNG (e.g. logo) is still too large, fall back to JPEG
    if (isPng && dataUrl.length > 420000) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      return { dataUrl, mimeType: 'image/jpeg' };
    }

    if (dataUrl.length > 780000) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.65);
      return { dataUrl, mimeType: 'image/jpeg' };
    }

    return { dataUrl, mimeType: outMime };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    reader.readAsDataURL(file);
  });
}

// ============================================================
// PUBLIC SITE CONFIG (Pricing, Advisors, Campus Overrides)
// ============================================================

export async function fetchPublicPricing(): Promise<PaymentConcept[] | null> {
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'pricing'));
    if (!snap.exists()) return null;
    const concepts = snap.data()?.concepts;
    return Array.isArray(concepts) && concepts.length > 0
      ? (concepts as PaymentConcept[])
      : null;
  } catch {
    return null;
  }
}

export async function saveCloudPricing(concepts: PaymentConcept[]): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Inicia sesión como Administrador para guardar.');
  const path = 'siteConfig/pricing';
  try {
    await setDoc(doc(db, 'siteConfig', 'pricing'), {
      concepts: concepts.slice(0, 20).map((c) => ({
        id: String(c.id).slice(0, 60),
        label: String(c.label).trim().slice(0, 120),
        amount: Math.round(Number(c.amount) * 100) / 100,
      })),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPublicAdvisors(): Promise<AdvisorContact[] | null> {
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'advisors'));
    if (!snap.exists()) return null;
    const advisors = snap.data()?.advisors;
    return Array.isArray(advisors) && advisors.length > 0
      ? (advisors as AdvisorContact[])
      : null;
  } catch {
    return null;
  }
}

export function normalizeAdvisorContact(item: {
  id: string;
  name: string;
  phone: string;
}): AdvisorContact {
  const digits = item.phone.replace(/\D/g, '');
  const local10 = digits.length >= 10 ? digits.slice(-10) : digits;
  const raw = local10.length === 10 ? `52${local10}` : digits;
  const display =
    local10.length === 10
      ? `${local10.slice(0, 3)}-${local10.slice(3, 6)}-${local10.slice(6, 8)}-${local10.slice(8, 10)}`
      : item.phone.trim();
  return {
    id: String(item.id).slice(0, 60),
    name: item.name.trim().slice(0, 80),
    raw,
    display,
  };
}

export async function saveCloudAdvisors(
  items: Array<{ id: string; name: string; phone: string }>
): Promise<AdvisorContact[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Inicia sesión como Administrador para guardar.');
  const normalized = items.slice(0, 15).map(normalizeAdvisorContact);
  const path = 'siteConfig/advisors';
  try {
    await setDoc(doc(db, 'siteConfig', 'advisors'), {
      advisors: normalized,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    return normalized;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function uploadCampusMediaToCloud(file: File): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Inicia sesión como Administrador para subir imágenes.');

  const isBanner = file.size > 200 * 1024;
  const { dataUrl, mimeType } = await compressImageFileToDataUrl(
    file,
    isBanner ? 1280 : 900,
    0.8
  );

  if (dataUrl.length > 540000) {
    throw new Error('La imagen sigue siendo muy pesada. Prueba con un JPG más ligero.');
  }

  const mediaId = `med_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `campusMedia/${mediaId}`;
  try {
    await setDoc(doc(db, 'campusMedia', mediaId), {
      id: mediaId,
      fileName: file.name.slice(0, 160),
      mimeType,
      dataUrl,
      uploadedBy: uid,
      createdAt: serverTimestamp(),
    });
    return `${MEDIA_PREFIX}${mediaId}`;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

const mediaCache = new Map<string, string>();

async function resolveMediaRef(value: string | undefined): Promise<string | undefined> {
  if (!value) return value;
  if (!value.startsWith(MEDIA_PREFIX)) return value;
  const mediaId = value.slice(MEDIA_PREFIX.length);
  if (!mediaId) return undefined;
  const cached = mediaCache.get(mediaId);
  if (cached) return cached;
  try {
    const snap = await getDoc(doc(db, 'campusMedia', mediaId));
    if (!snap.exists()) return undefined;
    const dataUrl = String(snap.data()?.dataUrl || '');
    if (dataUrl) {
      mediaCache.set(mediaId, dataUrl);
      return dataUrl;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export async function fetchMediaPreviewUrl(value: string): Promise<string> {
  return (await resolveMediaRef(value)) || value;
}

async function hydrateOverride(raw: Record<string, unknown>): Promise<CampusOverrideRecord> {
  const out: CampusOverrideRecord = {};
  if (typeof raw.logo === 'string' && raw.logo) {
    const resolved = await resolveMediaRef(raw.logo);
    if (resolved) out.logo = resolved;
  }
  if (Array.isArray(raw.registrations)) {
    out.registrations = raw.registrations as CampusRegistration[];
  }
  if (typeof raw.rvoeNote === 'string') out.rvoeNote = raw.rvoeNote;
  if (typeof raw.address === 'string') out.address = raw.address;
  if (typeof raw.topNotice === 'string') out.topNotice = raw.topNotice;
  if (typeof raw.classesUrl === 'string') out.classesUrl = raw.classesUrl;
  if (raw.prepaAbiertaPricing && typeof raw.prepaAbiertaPricing === 'object') {
    out.prepaAbiertaPricing = raw.prepaAbiertaPricing as PrepaAbiertaPricing;
  }
  if (Array.isArray(raw.communitySlides)) {
    const resolvedSlides: CommunitySlide[] = [];
    for (const s of raw.communitySlides as CommunitySlide[]) {
      if (!s || typeof s !== 'object') continue;
      const img = await resolveMediaRef(s.image);
      resolvedSlides.push({
        id: String(s.id || `slide-${resolvedSlides.length}`),
        title: String(s.title || ''),
        caption: String(s.caption || ''),
        image: img || s.image,
      });
    }
    if (resolvedSlides.length > 0) out.communitySlides = resolvedSlides;
  }
  return out;
}

export async function fetchPublicCampusOverrides(): Promise<CampusOverridesMap> {
  const result: CampusOverridesMap = {};
  const ids: CampusId[] = ['saltillo', 'ramos-arizpe'];
  await Promise.all(
    ids.map(async (id) => {
      try {
        const snap = await getDoc(doc(db, 'campusOverrides', id));
        if (!snap.exists()) return;
        result[id] = await hydrateOverride(snap.data());
      } catch {
        // Leave campus default when offline or unset
      }
    })
  );
  return result;
}

function preserveExistingMediaRef(url: string): string {
  // Reverse lookup if url was already resolved from campusMedia cache
  for (const [id, dataUrl] of mediaCache.entries()) {
    if (dataUrl === url) return `${MEDIA_PREFIX}${id}`;
  }
  return url;
}

export async function saveCloudCampusOverride(
  campusId: CampusId,
  patch: Partial<CampusOverrideRecord>
): Promise<CampusOverridesMap> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Inicia sesión como Administrador para guardar.');

  const path = `campusOverrides/${campusId}`;
  try {
    const existingSnap = await getDoc(doc(db, 'campusOverrides', campusId));
    const existingData = existingSnap.exists() ? existingSnap.data() : {};

    const payload: Record<string, unknown> = {
      ...existingData,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    };

    if (patch.logo !== undefined) {
      payload.logo = preserveExistingMediaRef(patch.logo);
    }
    if (patch.registrations !== undefined) {
      payload.registrations = patch.registrations.slice(0, 10);
    }
    if (patch.rvoeNote !== undefined) {
      payload.rvoeNote = patch.rvoeNote.trim().slice(0, 400);
    }
    if (patch.address !== undefined) {
      payload.address = patch.address.trim().slice(0, 300);
    }
    if (patch.topNotice !== undefined) {
      payload.topNotice = patch.topNotice.trim().slice(0, 240);
    }
    if (patch.classesUrl !== undefined) {
      payload.classesUrl = patch.classesUrl.trim().slice(0, 500);
    }
    if (patch.prepaAbiertaPricing !== undefined) {
      payload.prepaAbiertaPricing = patch.prepaAbiertaPricing;
    }
    if (patch.communitySlides !== undefined) {
      payload.communitySlides = patch.communitySlides.slice(0, 12).map((s) => ({
        id: String(s.id || `slide-${Date.now()}`).slice(0, 80),
        title: String(s.title || '').slice(0, 200),
        caption: String(s.caption || '').slice(0, 160),
        image: preserveExistingMediaRef(s.image),
      }));
    }

    await setDoc(doc(db, 'campusOverrides', campusId), payload);
    return await fetchPublicCampusOverrides();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCloudPrepaAbiertaPricing(
  saltillo: PrepaAbiertaPricing,
  ramosArizpe: PrepaAbiertaPricing
): Promise<CampusOverridesMap> {
  await saveCloudCampusOverride('saltillo', { prepaAbiertaPricing: saltillo });
  return saveCloudCampusOverride('ramos-arizpe', { prepaAbiertaPricing: ramosArizpe });
}

export async function saveCloudClassesUrls(
  saltilloUrl: string,
  ramosUrl: string
): Promise<CampusOverridesMap> {
  await saveCloudCampusOverride('saltillo', { classesUrl: saltilloUrl });
  return saveCloudCampusOverride('ramos-arizpe', { classesUrl: ramosUrl });
}

// ============================================================
// INQUIRIES (Public submit, Staff manage)
// ============================================================

export async function createCloudInquiry(
  campusId: CampusId,
  input: {
    studentName: string;
    parentName: string;
    phone: string;
    email: string;
    modality: string;
    specialties: string[];
    notes: string;
  }
): Promise<InquiryRecord> {
  const id = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const folio = generateInquiryFolio(campusId);
  const path = `inquiries/${id}`;
  const cleanPhone = input.phone.replace(/\D/g, '').slice(0, 20);
  try {
    await setDoc(doc(db, 'inquiries', id), {
      id,
      folio,
      studentName: input.studentName.trim().slice(0, 160),
      parentName: input.parentName.trim().slice(0, 160),
      phone: cleanPhone,
      email: input.email.trim().slice(0, 160),
      modality: input.modality.trim().slice(0, 100),
      specialties: (input.specialties || []).slice(0, 6).map((s) => String(s).slice(0, 80)),
      notes: input.notes.trim().slice(0, 500),
      status: 'pendiente',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = new Date().toISOString();
    return {
      id,
      folio,
      studentName: input.studentName.trim(),
      parentName: input.parentName.trim(),
      phone: cleanPhone,
      email: input.email.trim(),
      modality: input.modality.trim(),
      specialties: input.specialties || [],
      notes: input.notes.trim(),
      status: 'pendiente',
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchCloudInquiries(): Promise<InquiryRecord[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: String(d.id || docSnap.id),
        folio: String(d.folio || ''),
        studentName: String(d.studentName || ''),
        parentName: String(d.parentName || ''),
        phone: String(d.phone || ''),
        email: String(d.email || ''),
        modality: String(d.modality || ''),
        specialties: Array.isArray(d.specialties) ? d.specialties.map(String) : [],
        notes: String(d.notes || ''),
        status: d.status === 'contactado' ? 'contactado' : 'pendiente',
        createdAt: toIso(d.createdAt),
        updatedAt: toIso(d.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateCloudInquiryStatus(
  id: string,
  status: 'pendiente' | 'contactado'
): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ============================================================
// APPLICANTS & DOCUMENTS (Capability ID lookup + Staff review)
// ============================================================

function mapDocToApplicant(docId: string, d: Record<string, unknown>): ApplicantProfile {
  return {
    id: String(d.id || docId),
    folio: String(d.folio || ''),
    etapa: d.etapa === 'inscrito' ? 'inscrito' : 'prospecto',
    createdAt: toIso(d.createdAt),
    updatedAt: toIso(d.updatedAt),
    nombreCompleto: String(d.nombreCompleto || ''),
    curp: String(d.curp || ''),
    fechaNacimiento: String(d.fechaNacimiento || ''),
    telefono: String(d.telefono || ''),
    correo: String(d.correo || ''),
    secundariaProcedencia: String(d.secundariaProcedencia || ''),
    promedioSecundaria: String(d.promedioSecundaria || ''),
    modalidad: String(d.modalidad || ''),
    especialidades: Array.isArray(d.especialidades) ? d.especialidades.map(String) : [],
    tutorNombre: String(d.tutorNombre || ''),
    tutorParentesco: String(d.tutorParentesco || ''),
    tutorTelefono: String(d.tutorTelefono || ''),
    domicilio: String(d.domicilio || ''),
    documents: normalizeDocumentsMap(d.documents),
  };
}

export interface CreateApplicantInput {
  campusId: CampusId;
  nombreCompleto: string;
  telefono: string;
  modalidad: string;
  especialidades?: string[];
  curp?: string;
  fechaNacimiento?: string;
  correo?: string;
  secundariaProcedencia?: string;
  promedioSecundaria?: string;
  tutorNombre?: string;
  tutorParentesco?: string;
  tutorTelefono?: string;
  domicilio?: string;
}

export async function createCloudApplicant(
  input: CreateApplicantInput
): Promise<{ applicant: ApplicantProfile; accessToken: string }> {
  const cleanPhone = input.telefono.replace(/\D/g, '').slice(-10);
  const folio = generateApplicantFolio(input.campusId);
  const id = await computeApplicantCapabilityId(folio, cleanPhone);
  const accessKey = await sha256Hex(`ACCESS:${id}:${Date.now()}:${Math.random()}`);
  const isEnrolled = Boolean(input.curp && input.curp.trim().length === 18);
  const documents = emptyDocuments();
  const path = `applicants/${id}`;

  const payload = {
    id,
    folio,
    etapa: isEnrolled ? 'inscrito' : 'prospecto',
    plantel: input.campusId,
    nombreCompleto: input.nombreCompleto.trim().slice(0, 160),
    curp: (input.curp || '').trim().toUpperCase().slice(0, 20),
    fechaNacimiento: (input.fechaNacimiento || '').trim().slice(0, 30),
    telefono: cleanPhone,
    correo: (input.correo || '').trim().slice(0, 160),
    secundariaProcedencia: (input.secundariaProcedencia || '').trim().slice(0, 180),
    promedioSecundaria: (input.promedioSecundaria || '').trim().slice(0, 20),
    modalidad: (input.modalidad || 'Por definir').trim().slice(0, 120),
    especialidades: (input.especialidades || []).slice(0, 6).map((s) => String(s).slice(0, 80)),
    tutorNombre: (input.tutorNombre || '').trim().slice(0, 160),
    tutorParentesco: (input.tutorParentesco || '').trim().slice(0, 60),
    tutorTelefono: (input.tutorTelefono || '').replace(/\D/g, '').slice(0, 20),
    domicilio: (input.domicilio || '').trim().slice(0, 300),
    documents,
    accessKey: accessKey.slice(0, 64),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'applicants', id), payload);
    const now = new Date().toISOString();
    return {
      applicant: mapDocToApplicant(id, { ...payload, createdAt: now, updatedAt: now }),
      accessToken: id,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function lookupCloudApplicant(
  folio: string,
  contact: string
): Promise<{ applicant: ApplicantProfile; accessToken: string } | null> {
  const cleanPhone = contact.replace(/\D/g, '');
  if (cleanPhone.length < 10) return null;
  const id = await computeApplicantCapabilityId(folio, cleanPhone);
  try {
    const snap = await getDoc(doc(db, 'applicants', id));
    if (!snap.exists()) return null;
    return {
      applicant: mapDocToApplicant(snap.id, snap.data()),
      accessToken: id,
    };
  } catch {
    return null;
  }
}

export async function updateCloudApplicantEnrollment(
  applicantId: string,
  input: Omit<CreateApplicantInput, 'campusId'>
): Promise<ApplicantProfile> {
  const path = `applicants/${applicantId}`;
  try {
    await updateDoc(doc(db, 'applicants', applicantId), {
      etapa: 'inscrito',
      nombreCompleto: input.nombreCompleto.trim().slice(0, 160),
      telefono: input.telefono.replace(/\D/g, '').slice(0, 20),
      curp: (input.curp || '').trim().toUpperCase().slice(0, 20),
      fechaNacimiento: (input.fechaNacimiento || '').trim().slice(0, 30),
      correo: (input.correo || '').trim().slice(0, 160),
      secundariaProcedencia: (input.secundariaProcedencia || '').trim().slice(0, 180),
      promedioSecundaria: (input.promedioSecundaria || '').trim().slice(0, 20),
      modalidad: (input.modalidad || 'Por definir').trim().slice(0, 120),
      especialidades: (input.especialidades || []).slice(0, 6).map((s) => String(s).slice(0, 80)),
      tutorNombre: (input.tutorNombre || '').trim().slice(0, 160),
      tutorParentesco: (input.tutorParentesco || '').trim().slice(0, 60),
      tutorTelefono: (input.tutorTelefono || '').replace(/\D/g, '').slice(0, 20),
      domicilio: (input.domicilio || '').trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
    const snap = await getDoc(doc(db, 'applicants', applicantId));
    if (!snap.exists()) throw new Error('No se encontró el expediente.');
    return mapDocToApplicant(snap.id, snap.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchCloudApplicants(): Promise<ApplicantProfile[]> {
  const path = 'applicants';
  try {
    const q = query(collection(db, 'applicants'), orderBy('createdAt', 'desc'), limit(250));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => mapDocToApplicant(docSnap.id, docSnap.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function uploadCloudApplicantDocument(
  applicantId: string,
  docKey: DocKey,
  file: File
): Promise<ApplicantProfile> {
  let dataUrl = '';
  let mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';

  if (file.type === 'application/pdf') {
    if (file.size > 580 * 1024) {
      throw new Error(
        'En esta modalidad en línea, el PDF debe pesar menos de 580 KB o puedes subir una foto clara (JPG/PNG) del documento.'
      );
    }
    dataUrl = await readFileAsDataUrl(file);
    mimeType = 'application/pdf';
  } else {
    const compressed = await compressImageFileToDataUrl(file, 1400, 0.78);
    dataUrl = compressed.dataUrl;
    mimeType = compressed.mimeType;
  }

  if (dataUrl.length > 840000) {
    throw new Error('El archivo es demasiado pesado. Sube una imagen más ligera o comprímela.');
  }

  const filePath = `applicants/${applicantId}/files/${docKey}`;
  const appPath = `applicants/${applicantId}`;
  const nowIso = new Date().toISOString();

  try {
    await setDoc(doc(db, 'applicants', applicantId, 'files', docKey), {
      docKey,
      fileName: file.name.slice(0, 160),
      mimeType,
      fileSize: Math.max(1, file.size),
      dataUrl,
      uploadedAt: serverTimestamp(),
    });

    const appSnap = await getDoc(doc(db, 'applicants', applicantId));
    if (!appSnap.exists()) throw new Error('Expediente no encontrado.');
    const docs = normalizeDocumentsMap(appSnap.data().documents);
    docs[docKey] = {
      status: 'recibido',
      fileName: file.name.slice(0, 160),
      mimeType,
      fileSize: file.size,
      storedFile: `fb:${docKey}`,
      uploadedAt: nowIso,
      reviewerNote: docs[docKey]?.reviewerNote || '',
    };

    await updateDoc(doc(db, 'applicants', applicantId), {
      documents: docs,
      updatedAt: serverTimestamp(),
    });

    const updated = await getDoc(doc(db, 'applicants', applicantId));
    return mapDocToApplicant(updated.id, updated.data() || {});
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${filePath} / ${appPath}`);
  }
}

export async function removeCloudApplicantDocument(
  applicantId: string,
  docKey: DocKey
): Promise<ApplicantProfile> {
  const path = `applicants/${applicantId}/files/${docKey}`;
  try {
    await deleteDoc(doc(db, 'applicants', applicantId, 'files', docKey)).catch(() => {});
    const appSnap = await getDoc(doc(db, 'applicants', applicantId));
    if (!appSnap.exists()) throw new Error('Expediente no encontrado.');
    const docs = normalizeDocumentsMap(appSnap.data().documents);
    docs[docKey] = { status: 'pendiente' };
    await updateDoc(doc(db, 'applicants', applicantId), {
      documents: docs,
      updatedAt: serverTimestamp(),
    });
    const updated = await getDoc(doc(db, 'applicants', applicantId));
    return mapDocToApplicant(updated.id, updated.data() || {});
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateCloudDocumentReview(
  applicantId: string,
  docKey: DocKey,
  status: DocReviewStatus,
  reviewerNote: string
): Promise<ApplicantProfile> {
  const path = `applicants/${applicantId}`;
  try {
    const appSnap = await getDoc(doc(db, 'applicants', applicantId));
    if (!appSnap.exists()) throw new Error('Expediente no encontrado.');
    const docs = normalizeDocumentsMap(appSnap.data().documents);
    docs[docKey] = {
      ...docs[docKey],
      status,
      reviewerNote: reviewerNote.trim().slice(0, 300),
    };
    await updateDoc(doc(db, 'applicants', applicantId), {
      documents: docs,
      updatedAt: serverTimestamp(),
    });
    const updated = await getDoc(doc(db, 'applicants', applicantId));
    return mapDocToApplicant(updated.id, updated.data() || {});
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchCloudApplicantFileBlobUrl(
  applicantId: string,
  docKey: DocKey
): Promise<string> {
  const path = `applicants/${applicantId}/files/${docKey}`;
  try {
    const snap = await getDoc(doc(db, 'applicants', applicantId, 'files', docKey));
    if (!snap.exists()) throw new Error('Archivo no encontrado.');
    const dataUrl = String(snap.data()?.dataUrl || '');
    if (!dataUrl) throw new Error('Archivo vacío.');
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// ============================================================
// PUBLIC LIVE VISIT COUNTER (Saltillo & Ramos Arizpe)
// ============================================================

const DEFAULT_VISIT_BASE = 180;

export function formatVisitCount(count: number): string {
  const safe = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : DEFAULT_VISIT_BASE;
  return String(safe).padStart(4, '0');
}

export async function recordAndFetchCampusVisits(campusId: CampusId): Promise<string> {
  const statId = campusId === 'ramos-arizpe' ? 'visits_ramos_arizpe' : 'visits_saltillo';
  const sessionKey = `cbds_visit_counted_${campusId}_v1`;
  const cacheKey = `cbds_visit_last_${campusId}_v1`;

  let cached = DEFAULT_VISIT_BASE;
  try {
    const raw = window.localStorage.getItem(cacheKey);
    const parsed = raw ? Number.parseInt(raw, 10) : NaN;
    if (Number.isFinite(parsed) && parsed >= DEFAULT_VISIT_BASE) cached = parsed;
  } catch {
    // ignore storage restrictions
  }

  let alreadyCounted = false;
  try {
    alreadyCounted = window.sessionStorage.getItem(sessionKey) === '1';
  } catch {
    alreadyCounted = false;
  }

  const statRef = doc(db, 'siteStats', statId);
  const readFreshCount = async (): Promise<number> => {
    try {
      const snap = await getDocFromServer(statRef);
      const count = snap.exists() ? Number(snap.data()?.count) : cached;
      return Number.isFinite(count) && count >= DEFAULT_VISIT_BASE ? Math.floor(count) : cached;
    } catch {
      try {
        const snap = await getDoc(statRef);
        const count = snap.exists() ? Number(snap.data()?.count) : cached;
        return Number.isFinite(count) && count >= DEFAULT_VISIT_BASE ? Math.floor(count) : cached;
      } catch {
        return cached;
      }
    }
  };

  try {
    if (alreadyCounted) {
      const finalCount = await readFreshCount();
      try {
        window.localStorage.setItem(cacheKey, String(finalCount));
      } catch {
        // ignore
      }
      return formatVisitCount(finalCount);
    }

    const nextCount = await runTransaction(db, async (tx) => {
      const snap = await tx.get(statRef);
      if (!snap.exists()) {
        const initial = DEFAULT_VISIT_BASE + 1;
        tx.set(statRef, {
          count: initial,
          updatedAt: serverTimestamp(),
        });
        return initial;
      }
      const current = Number(snap.data()?.count);
      const base =
        Number.isFinite(current) && current >= DEFAULT_VISIT_BASE
          ? Math.floor(current)
          : DEFAULT_VISIT_BASE;
      const updated = base + 1;
      tx.update(statRef, {
        count: updated,
        updatedAt: serverTimestamp(),
      });
      return updated;
    });

    try {
      window.sessionStorage.setItem(sessionKey, '1');
      window.localStorage.setItem(cacheKey, String(nextCount));
    } catch {
      // ignore
    }
    return formatVisitCount(nextCount);
  } catch (err) {
    console.warn(`No se pudo actualizar contador ${statId}:`, err);
    const fallbackCount = await readFreshCount();
    return formatVisitCount(fallbackCount);
  }
}

