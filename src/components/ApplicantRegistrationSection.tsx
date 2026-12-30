import React, { useState, useEffect, useCallback } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  DollarSign,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Globe,
  GraduationCap,
  Headphones,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  applyCampusOverride,
  CAMPUSES,
  DEFAULT_ADVISOR_CONTACTS,
  DEFAULT_PAYMENT_CONCEPTS,
  getSharedAppUrl,
  normalizeWebUrl,
  type AdvisorContact,
  type CampusConfig,
  type CampusId,
  type CampusOverridesMap,
  type CampusRegistration,
  type CommunitySlide,
  type PaymentConcept,
} from '../campusConfig';
import {
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
} from 'firebase/auth';
import {
  buildApplicantPdfBlobUrl,
  type PrintableAttachmentItem,
} from '../utils/generateApplicantPdf';
import {
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  mapFirebaseAuthError,
} from '../firebase';
import {
  checkUserIsAdmin,
  createOrEnsureUserProfile,
  fetchUserProfile,
  sanitizeUsername,
  triggerPasswordResetEmail,
  type StaffRole,
} from '../utils/campanasFirebaseService';
import {
  createCloudApplicant,
  fetchCloudApplicantFileBlobUrl,
  fetchCloudApplicants,
  fetchCloudInquiries,
  lookupCloudApplicant,
  removeCloudApplicantDocument,
  saveCloudAdvisors,
  saveCloudCampusOverride,
  saveCloudClassesUrls,
  saveCloudPrepaAbiertaPricing,
  saveCloudPricing,
  updateCloudApplicantEnrollment,
  updateCloudDocumentReview,
  updateCloudInquiryStatus,
  uploadCampusMediaToCloud,
  uploadCloudApplicantDocument,
} from '../utils/controlEscolarFirebase';
import { SchoolCrest } from './SchoolCrest';

export type DocKey =
  | 'actaNacimiento'
  | 'curpDoc'
  | 'certificadoSecundaria'
  | 'comprobanteDomicilio'
  | 'ineTutor'
  | 'fotografia';

export type DocReviewStatus =
  | 'pendiente'
  | 'recibido'
  | 'en_revision'
  | 'validado'
  | 'observacion';

export interface StoredDocumentRecord {
  status: DocReviewStatus;
  fileName?: string;
  mimeType?: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
  fileSize?: number;
  storedFile?: string;
  uploadedAt?: string;
  reviewerNote?: string;
}

export interface ApplicantProfile {
  id: string;
  folio: string;
  etapa: 'prospecto' | 'inscrito';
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

export interface InquiryRecord {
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

interface RequiredDocMeta {
  key: DocKey;
  title: string;
  requirement: string;
  acceptedHint: string;
}

const REQUIRED_DOCUMENTS: RequiredDocMeta[] = [
  {
    key: 'actaNacimiento',
    title: 'Acta de Nacimiento',
    requirement: 'Original o copia legible por ambos lados si aplica.',
    acceptedHint: 'Foto (JPG, PNG, WEBP) o PDF · Máx. 10 MB',
  },
  {
    key: 'curpDoc',
    title: 'CURP Actualizada',
    requirement: 'Formato oficial reciente descargado de RENAPO.',
    acceptedHint: 'Foto o PDF · Máx. 10 MB',
  },
  {
    key: 'certificadoSecundaria',
    title: 'Certificado de Secundaria',
    requirement: 'Certificado terminado o constancia de estudios vigente.',
    acceptedHint: 'Foto o PDF · Máx. 10 MB',
  },
  {
    key: 'comprobanteDomicilio',
    title: 'Comprobante de Domicilio',
    requirement: 'Recibo de agua, luz o teléfono no mayor a 3 meses.',
    acceptedHint: 'Foto o PDF · Máx. 10 MB',
  },
  {
    key: 'ineTutor',
    title: 'INE de Madre, Padre o Tutor',
    requirement: 'Identificación oficial vigente por frente y reverso.',
    acceptedHint: 'Foto o PDF · Máx. 10 MB',
  },
  {
    key: 'fotografia',
    title: 'Fotografía del Aspirante',
    requirement: 'Foto reciente de frente, rostro descubierto y fondo claro.',
    acceptedHint: 'Foto (JPG, PNG, WEBP) o PDF · Máx. 10 MB',
  },
];

const STATUS_META: Record<
  DocReviewStatus,
  { label: string; colorClass: string; icon: 'pending' | 'received' | 'review' | 'valid' | 'warn' }
> = {
  pendiente: {
    label: 'Pendiente de envío',
    colorClass: 'text-slate-600 bg-slate-100 border-slate-200',
    icon: 'pending',
  },
  recibido: {
    label: 'Enviado (Foto/PDF)',
    colorClass: 'text-emerald-800 bg-emerald-50 border-emerald-200',
    icon: 'received',
  },
  en_revision: {
    label: 'En revisión',
    colorClass: 'text-amber-800 bg-amber-50 border-amber-200',
    icon: 'review',
  },
  validado: {
    label: 'Documentación validada',
    colorClass: 'text-emerald-800 bg-emerald-50 border-emerald-200',
    icon: 'valid',
  },
  observacion: {
    label: 'Requiere corrección',
    colorClass: 'text-red-800 bg-red-50 border-red-200',
    icon: 'warn',
  },
};

function StatusIcon({ type }: { type: 'pending' | 'received' | 'review' | 'valid' | 'warn' }) {
  switch (type) {
    case 'pending':
      return <Clock className="w-3.5 h-3.5 shrink-0" />;
    case 'received':
      return <Upload className="w-3.5 h-3.5 shrink-0" />;
    case 'review':
      return <Search className="w-3.5 h-3.5 shrink-0" />;
    case 'valid':
      return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />;
    case 'warn':
      return <AlertCircle className="w-3.5 h-3.5 shrink-0" />;
  }
}

function formatBytes(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDateEs(iso?: string): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
  } catch {
    return iso;
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'));
    reader.readAsDataURL(file);
  });
}

interface ApplicantRegistrationSectionProps {
  campus: CampusConfig;
  selectedSpecialtyIds: string[];
  onToggleSpecialty: (id: string) => void;
  openAdminSignal?: number;
  logoutAdminSignal?: number;
  onAdminSessionChange?: (active: boolean) => void;
  paymentConcepts?: PaymentConcept[];
  onPricingUpdated?: (concepts: PaymentConcept[]) => void;
  advisors?: AdvisorContact[];
  onAdvisorsUpdated?: (advisors: AdvisorContact[]) => void;
  campusOverrides?: CampusOverridesMap;
  onCampusOverridesUpdated?: (overrides: CampusOverridesMap) => void;
}

const SESSION_APPLICANT_KEY = 'cbds_active_applicant_session';

export const ApplicantRegistrationSection: React.FC<ApplicantRegistrationSectionProps> = ({
  campus,
  selectedSpecialtyIds,
  onToggleSpecialty,
  openAdminSignal = 0,
  logoutAdminSignal = 0,
  onAdminSessionChange,
  paymentConcepts = DEFAULT_PAYMENT_CONCEPTS,
  onPricingUpdated,
  advisors = DEFAULT_ADVISOR_CONTACTS,
  onAdvisorsUpdated,
  campusOverrides,
  onCampusOverridesUpdated,
}) => {
  const { theme } = campus;
  const cctsSummary =
    campus.registrations
      .map((reg) => (reg.rvoe ? `CCT: ${reg.cct} (RVOE ${reg.rvoe})` : `CCT: ${reg.cct}`))
      .join(' · ') + (campus.rvoeNote ? ` · REVOE: ${campus.rvoeNote}` : '');

  const [activeTab, setActiveTab] = useState<'registro' | 'revision' | 'impresion' | 'admin'>(
    'registro'
  );
  const [adminSection, setAdminSection] = useState<
    'aspirantes' | 'precios_asesores' | 'plantel' | 'credenciales'
  >('aspirantes');

  // Active applicant & scoped token (for applicant's own session)
  const [activeApplicant, setActiveApplicant] = useState<ApplicantProfile | null>(null);
  const [applicantToken, setApplicantToken] = useState<string>('');

  // Control Escolar / Administrador session backed by Firebase Auth
  const [staffToken, setStaffToken] = useState<string>('');
  const [staffRole, setStaffRole] = useState<StaffRole>('pendiente');
  const [staffEmail, setStaffEmail] = useState<string>('');
  const [staffIsGoogleUser, setStaffIsGoogleUser] = useState<boolean>(false);
  const [staffConfigured] = useState<boolean>(true);
  const [staffEnvConfigured] = useState<boolean>(false);
  const [staffUsername, setStaffUsername] = useState<string>('');
  const [staffUsernameInput, setStaffUsernameInput] = useState<string>('');
  const [staffPasscodeInput, setStaffPasscodeInput] = useState<string>('');
  const [staffAuthError, setStaffAuthError] = useState<string>('');
  const [staffAuthInfo, setStaffAuthInfo] = useState<string>('');
  const [staffAuthLoading, setStaffAuthLoading] = useState<boolean>(false);
  const [staffApplicants, setStaffApplicants] = useState<ApplicantProfile[]>([]);
  const [staffInquiries, setStaffInquiries] = useState<InquiryRecord[]>([]);
  const [staffLoadingList, setStaffLoadingList] = useState<boolean>(false);
  const [staffSearch, setStaffSearch] = useState<string>('');
  const [staffFilter, setStaffFilter] = useState<'todos' | 'prospecto' | 'inscrito' | 'con_docs'>(
    'todos'
  );

  // Admin campus media, logo, banner & CCT/RVOE configuration
  const [editCampusId, setEditCampusId] = useState<CampusId>(campus.id);
  const [logoDraft, setLogoDraft] = useState<string>(campus.logo);
  const [uploadingLogo, setUploadingLogo] = useState<boolean>(false);
  const [slidesDraft, setSlidesDraft] = useState<CommunitySlide[]>(campus.communitySlides);
  const [uploadingSlide, setUploadingSlide] = useState<boolean>(false);
  const [newSlideCaption, setNewSlideCaption] = useState<string>('');
  const [newSlideTitle, setNewSlideTitle] = useState<string>('');
  const [registrationsDraft, setRegistrationsDraft] = useState<CampusRegistration[]>(() =>
    campus.registrations.map((r) => ({ ...r }))
  );
  const [rvoeNoteDraft, setRvoeNoteDraft] = useState<string>(campus.rvoeNote || '');
  const [addressDraft, setAddressDraft] = useState<string>(campus.address);
  const [topNoticeDraft, setTopNoticeDraft] = useState<string>(campus.topNotice);
  const [savingCampusConfig, setSavingCampusConfig] = useState<boolean>(false);
  const [campusConfigMessage, setCampusConfigMessage] = useState<string>('');
  const [campusConfigError, setCampusConfigError] = useState<string>('');

  // Admin "Entrar a clases" web addresses for both Saltillo & Ramos Arizpe
  const [saltilloClassesUrlDraft, setSaltilloClassesUrlDraft] = useState<string>(
    CAMPUSES.saltillo.classesUrl
  );
  const [ramosClassesUrlDraft, setRamosClassesUrlDraft] = useState<string>(
    CAMPUSES['ramos-arizpe'].classesUrl
  );
  const [savingClassesUrls, setSavingClassesUrls] = useState<boolean>(false);
  const [classesUrlsMessage, setClassesUrlsMessage] = useState<string>('');
  const [classesUrlsError, setClassesUrlsError] = useState<string>('');

  // Admin credentials update form
  const [credCurrentPass, setCredCurrentPass] = useState<string>('');
  const [credNewUsername, setCredNewUsername] = useState<string>('');
  const [credNewPasscode, setCredNewPasscode] = useState<string>('');
  const [savingCreds, setSavingCreds] = useState<boolean>(false);
  const [credsMessage, setCredsMessage] = useState<string>('');
  const [credsError, setCredsError] = useState<string>('');

  // Admin pricing configuration
  const [pricingDrafts, setPricingDrafts] = useState<
    Array<{ id: string; label: string; amount: string }>
  >(() =>
    paymentConcepts.map((c) => ({
      id: c.id,
      label: c.label,
      amount: String(c.amount),
    }))
  );
  const [savingPricing, setSavingPricing] = useState(false);
  const [pricingMessage, setPricingMessage] = useState('');
  const [pricingError, setPricingError] = useState('');

  useEffect(() => {
    setPricingDrafts(
      paymentConcepts.map((c) => ({
        id: c.id,
        label: c.label,
        amount: String(c.amount),
      }))
    );
  }, [paymentConcepts]);

  // Admin Preparatoria Abierta pricing configuration (Saltillo & Ramos Arizpe)
  const [paSaltilloDraft, setPaSaltilloDraft] = useState({
    inscripcionPresencial: String(CAMPUSES.saltillo.prepaAbiertaPricing.inscripcionPresencial),
    inscripcionEnLinea: String(CAMPUSES.saltillo.prepaAbiertaPricing.inscripcionEnLinea),
    colegiaturaSabatina: String(CAMPUSES.saltillo.prepaAbiertaPricing.colegiaturaSabatina),
  });
  const [paRamosDraft, setPaRamosDraft] = useState({
    inscripcionPresencial: String(CAMPUSES['ramos-arizpe'].prepaAbiertaPricing.inscripcionPresencial),
    inscripcionEnLinea: String(CAMPUSES['ramos-arizpe'].prepaAbiertaPricing.inscripcionEnLinea),
    colegiaturaSabatina: String(CAMPUSES['ramos-arizpe'].prepaAbiertaPricing.colegiaturaSabatina),
  });
  const [savingPaPricing, setSavingPaPricing] = useState(false);
  const [paPricingMessage, setPaPricingMessage] = useState('');
  const [paPricingError, setPaPricingError] = useState('');

  // Admin advisor contact phones configuration
  const [advisorDrafts, setAdvisorDrafts] = useState<
    Array<{ id: string; name: string; phone: string }>
  >(() =>
    advisors.map((a) => ({
      id: a.id,
      name: a.name,
      phone: a.display,
    }))
  );
  const [savingAdvisors, setSavingAdvisors] = useState(false);
  const [advisorsMessage, setAdvisorsMessage] = useState('');
  const [advisorsError, setAdvisorsError] = useState('');

  useEffect(() => {
    setAdvisorDrafts(
      advisors.map((a) => ({
        id: a.id,
        name: a.name,
        phone: a.display,
      }))
    );
  }, [advisors]);

  // Quick prospect registration fields (name, phone & chosen program/modality)
  const [nombreCompleto, setNombreCompleto] = useState('');
  const [telefono, setTelefono] = useState('');
  const [quickModalidad, setQuickModalidad] = useState('Presencial - Matutino');
  const [registerError, setRegisterError] = useState('');
  const [registerLoading, setRegisterLoading] = useState(false);

  // Detailed enrollment modal ("Inscripción") fields
  const [showEnrollmentModal, setShowEnrollmentModal] = useState(false);
  const [curp, setCurp] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [correo, setCorreo] = useState('');
  const [secundariaProcedencia, setSecundariaProcedencia] = useState('');
  const [promedioSecundaria, setPromedioSecundaria] = useState('');
  const [modalidad, setModalidad] = useState('Presencial - Matutino');
  const [tutorNombre, setTutorNombre] = useState('');
  const [tutorParentesco, setTutorParentesco] = useState('Madre / Padre');
  const [tutorTelefono, setTutorTelefono] = useState('');
  const [domicilio, setDomicilio] = useState('');
  const [enrollError, setEnrollError] = useState('');
  const [enrollLoading, setEnrollLoading] = useState(false);

  // Lookup existing folio
  const [lookupFolio, setLookupFolio] = useState('');
  const [lookupContact, setLookupContact] = useState('');
  const [lookupError, setLookupError] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);

  // Upload & review states
  const [uploadingKey, setUploadingKey] = useState<DocKey | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Partial<Record<DocKey, string>>>({});
  const [savingReviewKey, setSavingReviewKey] = useState<DocKey | null>(null);

  // File preview modal state
  const [previewDoc, setPreviewDoc] = useState<{
    title: string;
    fileName: string;
    mimeType: string;
    objectUrl: string;
  } | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Print options
  const [printMode, setPrintMode] = useState<'ficha' | 'acuse' | 'completo'>('completo');
  const [includePhotoAttachments, setIncludePhotoAttachments] = useState<boolean>(true);
  const [printableAttachments, setPrintableAttachments] = useState<
    Array<PrintableAttachmentItem & { key: DocKey }>
  >([]);
  const [generatedPdf, setGeneratedPdf] = useState<{
    blobUrl: string;
    fileName: string;
  } | null>(null);
  const [pdfGenerating, setPdfGenerating] = useState<boolean>(false);

  // Revoke generated PDF blob URL when replaced or unmounted
  useEffect(() => {
    return () => {
      if (generatedPdf?.blobUrl) {
        URL.revokeObjectURL(generatedPdf.blobUrl);
      }
    };
  }, [generatedPdf]);

  // Clear stale generated PDF when switching applicant, print settings, or attachments
  useEffect(() => {
    setGeneratedPdf(null);
  }, [activeApplicant?.id, printMode, includePhotoAttachments, printableAttachments]);

  useEffect(() => {
    setEditCampusId(campus.id);
  }, [campus.id]);

  useEffect(() => {
    const base = CAMPUSES[editCampusId];
    const ov = campusOverrides?.[editCampusId];
    setLogoDraft(ov?.logo?.trim() || base.logo);
    setSlidesDraft(
      Array.isArray(ov?.communitySlides) && ov.communitySlides.length > 0
        ? ov.communitySlides.map((s) => ({ ...s }))
        : base.communitySlides.map((s) => ({ ...s }))
    );
    setRegistrationsDraft(
      Array.isArray(ov?.registrations) && ov.registrations.length > 0
        ? ov.registrations.map((r) => ({ ...r }))
        : base.registrations.map((r) => ({ ...r }))
    );
    setRvoeNoteDraft(ov?.rvoeNote !== undefined ? ov.rvoeNote : base.rvoeNote || '');
    setAddressDraft(ov?.address?.trim() || base.address);
    setTopNoticeDraft(ov?.topNotice?.trim() || base.topNotice);
    setCampusConfigError('');
  }, [editCampusId, campusOverrides]);

  useEffect(() => {
    setSaltilloClassesUrlDraft(
      campusOverrides?.saltillo?.classesUrl?.trim() || CAMPUSES.saltillo.classesUrl
    );
    setRamosClassesUrlDraft(
      campusOverrides?.['ramos-arizpe']?.classesUrl?.trim() || CAMPUSES['ramos-arizpe'].classesUrl
    );
    const effSaltillo = applyCampusOverride(CAMPUSES.saltillo, campusOverrides?.saltillo);
    const effRamos = applyCampusOverride(CAMPUSES['ramos-arizpe'], campusOverrides?.['ramos-arizpe']);
    setPaSaltilloDraft({
      inscripcionPresencial: String(effSaltillo.prepaAbiertaPricing.inscripcionPresencial),
      inscripcionEnLinea: String(effSaltillo.prepaAbiertaPricing.inscripcionEnLinea),
      colegiaturaSabatina: String(effSaltillo.prepaAbiertaPricing.colegiaturaSabatina),
    });
    setPaRamosDraft({
      inscripcionPresencial: String(effRamos.prepaAbiertaPricing.inscripcionPresencial),
      inscripcionEnLinea: String(effRamos.prepaAbiertaPricing.inscripcionEnLinea),
      colegiaturaSabatina: String(effRamos.prepaAbiertaPricing.colegiaturaSabatina),
    });
  }, [campusOverrides]);

  // Subscribe to Firebase Auth & load saved applicant session (Folio + Teléfono)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setStaffToken('');
        setStaffUsername('');
        setStaffEmail('');
        setStaffRole('pendiente');
        setStaffIsGoogleUser(false);
        return;
      }

      const isGoogle = fbUser.providerData.some((p) => p.providerId === 'google.com');
      setStaffIsGoogleUser(isGoogle);
      setStaffEmail(fbUser.email || '');

      if (!fbUser.emailVerified) {
        setStaffToken('');
        return;
      }

      try {
        const isAdm = await checkUserIsAdmin(fbUser);
        const prof = await fetchUserProfile(fbUser.uid);
        const effectiveActive = isAdm || Boolean(prof?.active && prof.role !== 'pendiente');
        if (!effectiveActive) {
          setStaffToken('');
          setStaffRole('pendiente');
          return;
        }
        setStaffRole(isAdm ? 'admin' : prof?.role || 'asesor');
        setStaffUsername(prof?.username || fbUser.displayName || fbUser.email || 'Admin');
        setStaffToken(fbUser.uid);
        void loadStaffApplicants(fbUser.uid);
      } catch {
        setStaffToken('');
      }
    });

    try {
      const saved = sessionStorage.getItem(SESSION_APPLICANT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { folio?: string; contact?: string; curp?: string };
        const contactValue = parsed.contact || parsed.curp;
        if (parsed.folio && contactValue) {
          lookupCloudApplicant(parsed.folio, contactValue)
            .then((result) => {
              if (result?.applicant && result?.accessToken) {
                setActiveApplicant(result.applicant);
                setApplicantToken(result.accessToken);
              }
            })
            .catch(() => {});
        }
      }
    } catch {
      // Ignore storage failures
    }

    return () => unsubscribe();
  }, []);

  // Sync note drafts when activeApplicant changes
  useEffect(() => {
    if (!activeApplicant) return;
    const drafts: Partial<Record<DocKey, string>> = {};
    for (const meta of REQUIRED_DOCUMENTS) {
      drafts[meta.key] = activeApplicant.documents[meta.key]?.reviewerNote || '';
    }
    setNoteDrafts(drafts);
  }, [activeApplicant]);

  // Fetch applicant file blob URL directly from Firestore
  const fetchAuthorizedFileUrl = useCallback(
    async (applicantId: string, docKey: DocKey): Promise<string> => {
      return fetchCloudApplicantFileBlobUrl(applicantId, docKey);
    },
    []
  );

  // Load image and PDF attachments for print preview & PDF generation (one page per document)
  useEffect(() => {
    let cancelled = false;
    const urlsToRevoke: string[] = [];

    async function loadPrintAttachments() {
      if (activeTab !== 'impresion' || !activeApplicant || !includePhotoAttachments) {
        setPrintableAttachments([]);
        return;
      }

      const items: Array<PrintableAttachmentItem & { key: DocKey }> = [];
      for (const meta of REQUIRED_DOCUMENTS) {
        const doc = activeApplicant.documents[meta.key];
        if (doc?.storedFile && doc.mimeType) {
          try {
            const url = await fetchAuthorizedFileUrl(activeApplicant.id, meta.key);
            if (cancelled) {
              URL.revokeObjectURL(url);
              return;
            }
            urlsToRevoke.push(url);
            items.push({
              key: meta.key,
              title: meta.title,
              fileName: doc.fileName || meta.title,
              mimeType: doc.mimeType,
              statusLabel: STATUS_META[doc.status].label,
              reviewerNote: doc.reviewerNote || '',
              url,
            });
          } catch {
            // Skip unreadable file
          }
        }
      }
      if (!cancelled) {
        setPrintableAttachments(items);
      }
    }

    loadPrintAttachments();

    return () => {
      cancelled = true;
      for (const u of urlsToRevoke) {
        URL.revokeObjectURL(u);
      }
    };
  }, [activeTab, activeApplicant, includePhotoAttachments, fetchAuthorizedFileUrl]);

  const handleStaffLogout = useCallback(() => {
    void signOut(auth);
    setStaffToken('');
    setStaffUsername('');
    setStaffEmail('');
    setStaffRole('pendiente');
    setStaffUsernameInput('');
    setStaffApplicants([]);
    setStaffInquiries([]);
    setStaffPasscodeInput('');
    setStaffAuthError('');
    setStaffAuthInfo('');
    setPricingMessage('');
    setPricingError('');
    setAdvisorsMessage('');
    setAdvisorsError('');
    setCampusConfigMessage('');
    setCampusConfigError('');
    setCredCurrentPass('');
    setCredNewUsername('');
    setCredNewPasscode('');
    setCredsMessage('');
    setCredsError('');
    setActiveTab((prev) => (prev === 'admin' ? 'registro' : prev));
  }, []);

  useEffect(() => {
    onAdminSessionChange?.(Boolean(staffToken));
  }, [staffToken, onAdminSessionChange]);

  // Switch to Admin tab when triggered from Navbar
  useEffect(() => {
    if (openAdminSignal > 0) {
      setActiveTab('admin');
    }
  }, [openAdminSignal]);

  // Log out from Admin when triggered from Navbar
  useEffect(() => {
    if (logoutAdminSignal > 0) {
      handleStaffLogout();
    }
  }, [logoutAdminSignal, handleStaffLogout]);

  const loadStaffApplicants = async (_token?: string) => {
    setStaffLoadingList(true);
    try {
      const [apps, inqs] = await Promise.all([
        fetchCloudApplicants(),
        fetchCloudInquiries(),
      ]);
      setStaffApplicants(apps);
      setStaffInquiries(inqs);
    } catch {
      // Ignore permission / offline errors gracefully
    } finally {
      setStaffLoadingList(false);
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: 'pendiente' | 'contactado') => {
    if (!staffToken) return;
    try {
      await updateCloudInquiryStatus(id, status);
      setStaffInquiries((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status, updatedAt: new Date().toISOString() } : item
        )
      );
    } catch {
      // Ignore network issues
    }
  };

  const openEnrollmentWithModality = (overrideModality?: string) => {
    setEnrollError('');
    if (activeApplicant) {
      setNombreCompleto(activeApplicant.nombreCompleto || '');
      setTelefono(activeApplicant.telefono || '');
      setCurp(activeApplicant.curp || '');
      setFechaNacimiento(activeApplicant.fechaNacimiento || '');
      setCorreo(activeApplicant.correo || '');
      setSecundariaProcedencia(activeApplicant.secundariaProcedencia || '');
      setPromedioSecundaria(activeApplicant.promedioSecundaria || '');
      setModalidad(
        overrideModality ||
          (activeApplicant.modalidad && activeApplicant.modalidad !== 'Por definir'
            ? activeApplicant.modalidad
            : quickModalidad || 'Presencial - Matutino')
      );
      setTutorNombre(activeApplicant.tutorNombre || '');
      setTutorParentesco(activeApplicant.tutorParentesco || 'Madre / Padre');
      setTutorTelefono(activeApplicant.tutorTelefono || '');
      setDomicilio(activeApplicant.domicilio || '');
    } else {
      setModalidad(overrideModality || quickModalidad || 'Presencial - Matutino');
    }
    setShowEnrollmentModal(true);
  };

  const openEnrollmentModal = () => {
    openEnrollmentWithModality();
  };

  const openPrepaAbiertaEnrollment = (variant: 'presencial' | 'en-linea') => {
    const chosen =
      variant === 'presencial'
        ? 'Preparatoria Abierta - Sabatina Presencial'
        : 'Preparatoria Abierta - En línea';
    setQuickModalidad(chosen);
    openEnrollmentWithModality(chosen);
  };

  // Stage 1: Quick Prospect Registration (Nombre completo + Teléfono + Modalidad)
  const handleQuickRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError('');

    const cleanedTel = telefono.replace(/\D/g, '');
    if (nombreCompleto.trim().length < 3) {
      setRegisterError('Ingresa tu nombre completo.');
      return;
    }
    if (cleanedTel.length < 10) {
      setRegisterError('Ingresa un teléfono o WhatsApp válido de 10 dígitos.');
      return;
    }

    const selectedSpecialtyNames = campus.specialties
      .filter((s) => selectedSpecialtyIds.includes(s.id))
      .map((s) => s.title);

    setRegisterLoading(true);
    try {
      const result = await createCloudApplicant({
        campusId: campus.id,
        nombreCompleto: nombreCompleto.trim(),
        telefono: cleanedTel,
        modalidad: quickModalidad,
        especialidades: selectedSpecialtyNames,
      });

      setActiveApplicant(result.applicant);
      setApplicantToken(result.accessToken);
      try {
        sessionStorage.setItem(
          SESSION_APPLICANT_KEY,
          JSON.stringify({ folio: result.applicant.folio, contact: result.applicant.telefono })
        );
      } catch {
        // Ignore
      }

      if (staffToken) {
        void loadStaffApplicants(staffToken);
      }
    } catch {
      setRegisterError('Error de conexión al guardar el registro.');
    } finally {
      setRegisterLoading(false);
    }
  };

  // Stage 2: Detailed Enrollment Submission ("Inscripción")
  const handleEnrollmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnrollError('');

    const cleanedCurp = curp.trim().toUpperCase();
    const cleanedTel = telefono.replace(/\D/g, '');
    const cleanedTutorTel = tutorTelefono.replace(/\D/g, '');

    if (nombreCompleto.trim().length < 3) {
      setEnrollError('Ingresa el nombre completo del aspirante.');
      return;
    }
    if (cleanedTel.length < 10) {
      setEnrollError('Ingresa un teléfono de contacto válido de 10 dígitos.');
      return;
    }
    if (!/^[A-Z0-9]{18}$/.test(cleanedCurp)) {
      setEnrollError('La CURP debe tener exactamente 18 caracteres alfanuméricos.');
      return;
    }
    if (!tutorNombre.trim() || cleanedTutorTel.length < 10) {
      setEnrollError('Ingresa el nombre y teléfono a 10 dígitos de madre, padre o tutor.');
      return;
    }

    const selectedSpecialtyNames = campus.specialties
      .filter((s) => selectedSpecialtyIds.includes(s.id))
      .map((s) => s.title);

    const payload = {
      nombreCompleto: nombreCompleto.trim(),
      telefono: cleanedTel,
      curp: cleanedCurp,
      fechaNacimiento,
      correo: correo.trim(),
      secundariaProcedencia: secundariaProcedencia.trim(),
      promedioSecundaria: promedioSecundaria.trim(),
      modalidad,
      especialidades: selectedSpecialtyNames,
      tutorNombre: tutorNombre.trim(),
      tutorParentesco,
      tutorTelefono: cleanedTutorTel,
      domicilio: domicilio.trim(),
    };

    setEnrollLoading(true);
    try {
      if (activeApplicant) {
        const updated = await updateCloudApplicantEnrollment(activeApplicant.id, payload);
        setActiveApplicant(updated);
      } else {
        const result = await createCloudApplicant({
          campusId: campus.id,
          ...payload,
        });
        setActiveApplicant(result.applicant);
        setApplicantToken(result.accessToken);
        try {
          sessionStorage.setItem(
            SESSION_APPLICANT_KEY,
            JSON.stringify({ folio: result.applicant.folio, contact: result.applicant.telefono })
          );
        } catch {
          // Ignore
        }
      }

      if (staffToken) {
        void loadStaffApplicants(staffToken);
      }
      setShowEnrollmentModal(false);
      if (activeTab === 'registro') {
        setActiveTab('revision');
      }
    } catch {
      setEnrollError('Error de conexión al guardar la inscripción.');
    } finally {
      setEnrollLoading(false);
    }
  };

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    if (!lookupFolio.trim() || !lookupContact.trim()) {
      setLookupError('Ingresa tu Folio y tu Teléfono de contacto (10 dígitos).');
      return;
    }

    setLookupLoading(true);
    try {
      const result = await lookupCloudApplicant(
        lookupFolio.trim().toUpperCase(),
        lookupContact.trim()
      );
      if (!result) {
        setLookupError('Expediente no encontrado. Verifica tu Folio exacto y tu teléfono a 10 dígitos.');
        return;
      }
      setActiveApplicant(result.applicant);
      setApplicantToken(result.accessToken);
      try {
        sessionStorage.setItem(
          SESSION_APPLICANT_KEY,
          JSON.stringify({ folio: result.applicant.folio, contact: result.applicant.telefono })
        );
      } catch {
        // Ignore
      }
      setActiveTab('revision');
    } catch {
      setLookupError('Error al consultar el expediente.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleDocumentUpload = async (docKey: DocKey, file: File | null) => {
    if (!file || !activeApplicant) return;
    setUploadError('');

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (file.type && !allowedMimes.includes(file.type)) {
      setUploadError(
        'Formato no compatible. Sube una fotografía (JPG, PNG, WEBP) o documento PDF.'
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('El archivo supera el máximo permitido de 10 MB.');
      return;
    }

    setUploadingKey(docKey);
    try {
      const updated = await uploadCloudApplicantDocument(activeApplicant.id, docKey, file);
      setActiveApplicant(updated);
      if (staffToken) {
        setStaffApplicants((prev) =>
          prev.map((a) => (a.id === updated.id ? updated : a))
        );
      }
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'No se pudo cargar el documento. Intenta de nuevo.'
      );
    } finally {
      setUploadingKey(null);
    }
  };

  const handleRemoveDocument = async (docKey: DocKey) => {
    if (!activeApplicant) return;
    setUploadError('');
    try {
      const updated = await removeCloudApplicantDocument(activeApplicant.id, docKey);
      setActiveApplicant(updated);
      if (staffToken) {
        setStaffApplicants((prev) =>
          prev.map((a) => (a.id === updated.id ? updated : a))
        );
      }
    } catch {
      setUploadError('No se pudo eliminar el archivo.');
    }
  };

  const handleOpenPreview = async (meta: RequiredDocMeta) => {
    if (!activeApplicant) return;
    const doc = activeApplicant.documents[meta.key];
    if (!doc?.storedFile || !doc.mimeType) return;

    setPreviewLoading(true);
    try {
      const objectUrl = await fetchAuthorizedFileUrl(activeApplicant.id, meta.key);
      setPreviewDoc({
        title: meta.title,
        fileName: doc.fileName || meta.title,
        mimeType: doc.mimeType,
        objectUrl,
      });
    } catch {
      setUploadError('No se pudo abrir la vista previa del documento.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleClosePreview = () => {
    if (previewDoc?.objectUrl) {
      URL.revokeObjectURL(previewDoc.objectUrl);
    }
    setPreviewDoc(null);
  };

  const handleStaffAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffAuthError('');
    setStaffAuthInfo('');
    const cleanEmail = staffUsernameInput.trim();
    const cleanPass = staffPasscodeInput;

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setStaffAuthError(
        'Ingresa tu correo electrónico registrado (ejemplo: ccajrbking@gmail.com) o usa el botón "Entrar con Google".'
      );
      return;
    }
    if (!cleanPass) {
      setStaffAuthError('Ingresa tu contraseña de acceso.');
      return;
    }

    setStaffAuthLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, cleanPass);
      const user = cred.user;
      if (!user.emailVerified) {
        setStaffAuthError(
          'Tu correo aún no está verificado. Revisa tu bandeja de entrada o inicia sesión con Google.'
        );
        return;
      }
      const isAdm = await checkUserIsAdmin(user);
      const prof = await fetchUserProfile(user.uid);
      if (!isAdm && (!prof || !prof.active || prof.role === 'pendiente')) {
        setStaffAuthError(
          'Tu cuenta está pendiente de activación por Dirección. Solicita acceso en /campanas.'
        );
        return;
      }
      setStaffRole(isAdm ? 'admin' : prof?.role || 'asesor');
      setStaffEmail(user.email || cleanEmail);
      setStaffUsername(prof?.username || user.displayName || user.email || cleanEmail);
      setStaffToken(user.uid);
      setStaffPasscodeInput('');
      setStaffUsernameInput('');
      await loadStaffApplicants(user.uid);
      setActiveTab('admin');
    } catch (err) {
      setStaffAuthError(mapFirebaseAuthError(err).message);
    } finally {
      setStaffAuthLoading(false);
    }
  };

  const handleStaffGoogleLogin = async () => {
    setStaffAuthError('');
    setStaffAuthInfo('');
    setStaffAuthLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const user = cred.user;
      const isAdm = await checkUserIsAdmin(user);
      await createOrEnsureUserProfile(user, { isAdminUser: isAdm });
      const prof = await fetchUserProfile(user.uid);
      if (!isAdm && (!prof || !prof.active || prof.role === 'pendiente')) {
        setStaffAuthError(
          'Tu cuenta de Google se registró como pendiente. Pide a Dirección que te active en /campanas → Usuarios y Recuperación.'
        );
        return;
      }
      setStaffRole(isAdm ? 'admin' : prof?.role || 'asesor');
      setStaffEmail(user.email || '');
      setStaffUsername(prof?.username || user.displayName || user.email || 'Admin');
      setStaffToken(user.uid);
      await loadStaffApplicants(user.uid);
      setActiveTab('admin');
    } catch (err) {
      setStaffAuthError(mapFirebaseAuthError(err).message);
    } finally {
      setStaffAuthLoading(false);
    }
  };

  const handleStaffPasswordReset = async () => {
    setStaffAuthError('');
    setStaffAuthInfo('');
    const targetEmail = staffUsernameInput.trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setStaffAuthError('Escribe primero tu correo electrónico en el campo de arriba para enviarte el enlace de recuperación.');
      return;
    }
    setStaffAuthLoading(true);
    try {
      await triggerPasswordResetEmail(targetEmail);
      setStaffAuthInfo(
        `Enviamos un enlace de recuperación a ${targetEmail}. Revisa tu correo (y carpeta de spam).`
      );
    } catch (err) {
      setStaffAuthError(mapFirebaseAuthError(err).message);
    } finally {
      setStaffAuthLoading(false);
    }
  };

  const handleUpdateReviewStatus = async (docKey: DocKey, status: DocReviewStatus) => {
    if (!activeApplicant || !staffToken) return;
    setSavingReviewKey(docKey);
    try {
      const updated = await updateCloudDocumentReview(
        activeApplicant.id,
        docKey,
        status,
        noteDrafts[docKey] || ''
      );
      setActiveApplicant(updated);
      setStaffApplicants((prev) =>
        prev.map((a) => (a.id === updated.id ? updated : a))
      );
    } finally {
      setSavingReviewKey(null);
    }
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    setPricingError('');
    setPricingMessage('');

    const payloadConcepts: PaymentConcept[] = [];
    for (const item of pricingDrafts) {
      const cleanLabel = item.label.trim();
      const parsedAmount = Number(item.amount);
      if (!cleanLabel) {
        setPricingError('Cada concepto debe tener un nombre válido.');
        return;
      }
      if (!Number.isFinite(parsedAmount) || parsedAmount < 0 || parsedAmount > 1000000) {
        setPricingError(`Ingresa un precio válido para "${cleanLabel}".`);
        return;
      }
      payloadConcepts.push({
        id: item.id,
        label: cleanLabel,
        amount: Math.round(parsedAmount * 100) / 100,
      });
    }

    setSavingPricing(true);
    try {
      await saveCloudPricing(payloadConcepts);
      onPricingUpdated?.(payloadConcepts);
      setPricingMessage('Precios actualizados en la nube. Ya se reflejan en "Pagar en línea" en prepaenlinea.com.mx.');
    } catch (err) {
      setPricingError(
        err instanceof Error && err.message.includes('permission')
          ? 'Solo cuentas con rol Administrador pueden modificar precios.'
          : 'Error al guardar los precios en Firebase.'
      );
    } finally {
      setSavingPricing(false);
    }
  };

  const handleSavePrepaAbiertaPricing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    setPaPricingError('');
    setPaPricingMessage('');

    const parseDraft = (draft: typeof paSaltilloDraft, cityLabel: string) => {
      const inscripcionPresencial = Number(draft.inscripcionPresencial);
      const inscripcionEnLinea = Number(draft.inscripcionEnLinea);
      const colegiaturaSabatina = Number(draft.colegiaturaSabatina);
      if (
        !Number.isFinite(inscripcionPresencial) || inscripcionPresencial < 0 ||
        !Number.isFinite(inscripcionEnLinea) || inscripcionEnLinea < 0 ||
        !Number.isFinite(colegiaturaSabatina) || colegiaturaSabatina < 0
      ) {
        throw new Error(`Verifica los montos de Preparatoria Abierta para ${cityLabel}.`);
      }
      return {
        inscripcionPresencial: Math.round(inscripcionPresencial * 100) / 100,
        inscripcionEnLinea: Math.round(inscripcionEnLinea * 100) / 100,
        colegiaturaSabatina: Math.round(colegiaturaSabatina * 100) / 100,
      };
    };

    try {
      const saltilloPayload = parseDraft(paSaltilloDraft, 'Saltillo');
      const ramosPayload = parseDraft(paRamosDraft, 'Ramos Arizpe');

      setSavingPaPricing(true);
      const overrides = await saveCloudPrepaAbiertaPricing(saltilloPayload, ramosPayload);
      onCampusOverridesUpdated?.(overrides);
      setPaPricingMessage('Costos de Preparatoria Abierta actualizados en Firebase para Saltillo y Ramos Arizpe.');
    } catch (err) {
      setPaPricingError(
        err instanceof Error ? err.message : 'Error al guardar los costos.'
      );
    } finally {
      setSavingPaPricing(false);
    }
  };

  const handleAddAdvisorDraft = () => {
    if (advisorDrafts.length >= 15) return;
    setAdvisorsError('');
    setAdvisorsMessage('');
    setAdvisorDrafts((prev) => [
      ...prev,
      {
        id: `asesor-${Date.now()}`,
        name: `Asesor Académico ${prev.length + 1}`,
        phone: '',
      },
    ]);
  };

  const handleRemoveAdvisorDraft = (id: string) => {
    if (advisorDrafts.length <= 1) return;
    setAdvisorsError('');
    setAdvisorsMessage('');
    setAdvisorDrafts((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveAdvisors = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    setAdvisorsError('');
    setAdvisorsMessage('');

    const payload: Array<{ id: string; name: string; phone: string }> = [];
    for (const item of advisorDrafts) {
      const cleanName = item.name.trim();
      const digits = item.phone.replace(/\D/g, '');
      if (!cleanName) {
        setAdvisorsError('Cada asesor debe tener un nombre o etiqueta.');
        return;
      }
      if (digits.length < 10) {
        setAdvisorsError(`Ingresa un teléfono válido de al menos 10 dígitos para "${cleanName}".`);
        return;
      }
      payload.push({
        id: item.id,
        name: cleanName,
        phone: item.phone.trim(),
      });
    }

    setSavingAdvisors(true);
    try {
      const normalized = await saveCloudAdvisors(payload);
      onAdvisorsUpdated?.(normalized);
      setAdvisorsMessage(
        'Asesores y teléfonos actualizados en Firebase. Ya se reflejan en el botón flotante, barra superior y pie de página.'
      );
    } catch {
      setAdvisorsError('Error al guardar los teléfonos de asesores en Firebase.');
    } finally {
      setSavingAdvisors(false);
    }
  };

  const uploadCampusImageFile = async (file: File): Promise<string> => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (file.type && !allowedMimes.includes(file.type)) {
      throw new Error('Formato no permitido. Sube una imagen JPG, PNG o WEBP.');
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new Error('La imagen supera el máximo permitido de 10 MB.');
    }
    return uploadCampusMediaToCloud(file);
  };

  const handleUploadLogo = async (file: File | null) => {
    if (!file || !staffToken) return;
    setCampusConfigError('');
    setCampusConfigMessage('');
    setUploadingLogo(true);
    try {
      const url = await uploadCampusImageFile(file);
      setLogoDraft(url);
      setCampusConfigMessage(
        'Logo subido en vista previa. Pulsa "Guardar cambios del plantel" para publicarlo.'
      );
    } catch (err) {
      setCampusConfigError(
        err instanceof Error ? err.message : 'No se pudo subir el logo.'
      );
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleUploadBannerSlide = async (file: File | null) => {
    if (!file || !staffToken) return;
    setCampusConfigError('');
    setCampusConfigMessage('');
    setUploadingSlide(true);
    try {
      const url = await uploadCampusImageFile(file);
      const caption = newSlideCaption.trim() || 'Nuestra comunidad estudiantil';
      const title =
        newSlideTitle.trim() ||
        'Actividades académicas y formación integral en nuestro plantel';
      setSlidesDraft((prev) => [
        ...prev,
        {
          id: `slide-${Date.now()}`,
          caption,
          title,
          image: url,
        },
      ]);
      setNewSlideCaption('');
      setNewSlideTitle('');
      setCampusConfigMessage(
        'Imagen agregada al banner. Pulsa "Guardar cambios del plantel" para publicarla.'
      );
    } catch (err) {
      setCampusConfigError(
        err instanceof Error ? err.message : 'No se pudo subir la imagen del banner.'
      );
    } finally {
      setUploadingSlide(false);
    }
  };

  const handleMoveSlide = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= slidesDraft.length) return;
    const next = [...slidesDraft];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setSlidesDraft(next);
    setCampusConfigMessage('');
  };

  const handleRemoveSlide = (idx: number) => {
    if (slidesDraft.length <= 1) return;
    setSlidesDraft((prev) => prev.filter((_, i) => i !== idx));
    setCampusConfigMessage('');
  };

  const handleAddRegistration = () => {
    if (registrationsDraft.length >= 10) return;
    setRegistrationsDraft((prev) => [...prev, { cct: '', rvoe: '' }]);
    setCampusConfigMessage('');
  };

  const handleRemoveRegistration = (idx: number) => {
    if (registrationsDraft.length <= 1) return;
    setRegistrationsDraft((prev) => prev.filter((_, i) => i !== idx));
    setCampusConfigMessage('');
  };

  const handleSaveCampusConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken) return;
    setCampusConfigError('');
    setCampusConfigMessage('');

    const cleanRegs = registrationsDraft
      .map((item) => ({
        cct: item.cct.trim().toUpperCase(),
        rvoe: item.rvoe ? item.rvoe.trim().toUpperCase() : '',
      }))
      .filter((item) => item.cct.length > 0)
      .map((item) => (item.rvoe ? { cct: item.cct, rvoe: item.rvoe } : { cct: item.cct }));

    if (cleanRegs.length === 0) {
      setCampusConfigError('Debes conservar al menos una clave CCT válida.');
      return;
    }
    if (!addressDraft.trim()) {
      setCampusConfigError('Ingresa la dirección del plantel.');
      return;
    }
    if (slidesDraft.length === 0) {
      setCampusConfigError('Debe haber al menos una imagen en el banner.');
      return;
    }

    setSavingCampusConfig(true);
    try {
      const overrides = await saveCloudCampusOverride(editCampusId, {
        logo: logoDraft,
        registrations: cleanRegs,
        rvoeNote: rvoeNoteDraft.trim(),
        address: addressDraft.trim(),
        topNotice: topNoticeDraft.trim(),
        communitySlides: slidesDraft,
      });
      onCampusOverridesUpdated?.(overrides);
      setCampusConfigMessage(
        `Configuración actualizada en Firebase para ${CAMPUSES[editCampusId].name}. Los cambios ya están visibles en el sitio.`
      );
    } catch {
      setCampusConfigError('Error al guardar la configuración del plantel en Firebase.');
    } finally {
      setSavingCampusConfig(false);
    }
  };

  const handleSaveClassesUrls = async () => {
    if (!staffToken) return;
    setClassesUrlsError('');
    setClassesUrlsMessage('');
    setSavingClassesUrls(true);
    try {
      const overrides = await saveCloudClassesUrls(
        saltilloClassesUrlDraft.trim(),
        ramosClassesUrlDraft.trim()
      );
      onCampusOverridesUpdated?.(overrides);
      setClassesUrlsMessage(
        'Direcciones de acceso a clases guardadas en Firebase para Saltillo y Ramos Arizpe.'
      );
    } catch {
      setClassesUrlsError('Error al guardar las direcciones web en Firebase.');
    } finally {
      setSavingClassesUrls(false);
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffToken || !auth.currentUser) return;
    setCredsError('');
    setCredsMessage('');

    const currentUser = auth.currentUser;
    const cleanNewUser = credNewUsername.trim() ? sanitizeUsername(credNewUsername) : '';

    if (credNewPasscode.trim() && credNewPasscode.trim().length < 6) {
      setCredsError('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (credNewPasscode.trim() && !credCurrentPass.trim() && !staffIsGoogleUser) {
      setCredsError('Ingresa tu contraseña actual para confirmar el cambio de contraseña.');
      return;
    }
    if (!cleanNewUser && !credNewPasscode.trim()) {
      setCredsError('Ingresa un nuevo usuario o una nueva contraseña.');
      return;
    }

    setSavingCreds(true);
    try {
      if (credNewPasscode.trim() && currentUser.email && !staffIsGoogleUser) {
        const credential = EmailAuthProvider.credential(currentUser.email, credCurrentPass.trim());
        await reauthenticateWithCredential(currentUser, credential);
        await updatePassword(currentUser, credNewPasscode.trim());
      }
      if (cleanNewUser) {
        const prof = await fetchUserProfile(currentUser.uid);
        if (prof) {
          await updateDoc(doc(db, 'users', currentUser.uid), {
            username: cleanNewUser,
            updatedAt: serverTimestamp(),
          });
          setStaffUsername(cleanNewUser);
        }
      }
      setCredCurrentPass('');
      setCredNewUsername('');
      setCredNewPasscode('');
      setCredsMessage('Tus datos de acceso se actualizaron correctamente en Firebase.');
    } catch (err) {
      setCredsError(mapFirebaseAuthError(err).message);
    } finally {
      setSavingCreds(false);
    }
  };

  const createPdfForActiveApplicant = async () => {
    if (!activeApplicant) return null;
    const docRows = REQUIRED_DOCUMENTS.map((meta) => {
      const doc = activeApplicant.documents[meta.key] || { status: 'pendiente' as DocReviewStatus };
      return {
        title: meta.title,
        fileLabel: doc.fileName
          ? `${doc.fileName} (${doc.mimeType === 'application/pdf' ? 'PDF' : 'Foto'})`
          : 'Sin archivo adjunto',
        statusLabel: STATUS_META[doc.status].label,
        reviewerNote: doc.reviewerNote || '—',
      };
    });

    return buildApplicantPdfBlobUrl({
      folio: activeApplicant.folio,
      etapa: activeApplicant.etapa,
      createdAtLabel: formatDateEs(activeApplicant.createdAt),
      nombreCompleto: activeApplicant.nombreCompleto,
      curp: activeApplicant.curp,
      fechaNacimiento: activeApplicant.fechaNacimiento,
      telefono: activeApplicant.telefono,
      correo: activeApplicant.correo,
      secundariaProcedencia: activeApplicant.secundariaProcedencia,
      promedioSecundaria: activeApplicant.promedioSecundaria,
      modalidad: activeApplicant.modalidad,
      especialidades: activeApplicant.especialidades,
      tutorNombre: activeApplicant.tutorNombre,
      tutorParentesco: activeApplicant.tutorParentesco,
      tutorTelefono: activeApplicant.tutorTelefono,
      domicilio: activeApplicant.domicilio,
      printMode,
      docsSummary: `${docStats.uploaded}/6 archivos · ${docStats.validated} validados`,
      docRows,
      attachments: includePhotoAttachments
        ? printableAttachments.map(({ key: _k, ...rest }) => rest)
        : [],
      schoolName: campus.name,
      institute: campus.institute,
      shortName: campus.shortName,
      logoUrl: campus.logo,
      cctsLine: cctsSummary,
      address: campus.address,
      specialtiesMaxLabel: `hasta 4 de ${campus.specialties.length}`,
      headerRgb: theme.pdfHeaderRgb,
    });
  };

  const triggerBlobDownload = (blobUrl: string, fileName: string) => {
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handlePrintDocuments = async () => {
    if (!activeApplicant) return;
    // Call native print synchronously for direct browser sessions
    try {
      window.print();
    } catch {
      // Blocked in restricted frames; PDF fallback below handles it
    }

    let inFrame = false;
    try {
      inFrame = window.self !== window.top;
    } catch {
      inFrame = true;
    }

    setPdfGenerating(true);
    try {
      const pdf = await createPdfForActiveApplicant();
      if (pdf) {
        setGeneratedPdf(pdf);
        if (inFrame) {
          triggerBlobDownload(pdf.blobUrl, pdf.fileName);
        }
      }
    } finally {
      setPdfGenerating(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!activeApplicant) return;
    setPdfGenerating(true);
    try {
      const pdf = generatedPdf || (await createPdfForActiveApplicant());
      if (pdf) {
        if (!generatedPdf) {
          setGeneratedPdf(pdf);
        }
        triggerBlobDownload(pdf.blobUrl, pdf.fileName);
      }
    } finally {
      setPdfGenerating(false);
    }
  };

  const handleDownloadSummaryTxt = () => {
    if (!activeApplicant) return;
    const isInscrito = activeApplicant.etapa === 'inscrito';
    const lines = [
      campus.institute ? `${campus.upperName} · ${campus.institute.toUpperCase()}` : campus.upperName,
      `${campus.incorporation} · ${cctsSummary}`,
      '==================================================================',
      `FOLIO DE ASPIRANTE: ${activeApplicant.folio}`,
      `ETAPA: ${isInscrito ? 'Inscripción completa' : 'Prospecto (Registro rápido)'}`,
      `FECHA DE REGISTRO: ${formatDateEs(activeApplicant.createdAt)}`,
      '',
      'DATOS DEL ASPIRANTE',
      `Nombre completo: ${activeApplicant.nombreCompleto}`,
      `Teléfono / WhatsApp: ${activeApplicant.telefono}`,
      `CURP: ${activeApplicant.curp || 'Pendiente de completar en inscripción'}`,
      `Fecha de nacimiento: ${activeApplicant.fechaNacimiento || 'No especificada'}`,
      `Correo: ${activeApplicant.correo || 'No especificado'}`,
      `Secundaria de procedencia: ${activeApplicant.secundariaProcedencia || 'No especificada'}`,
      `Promedio: ${activeApplicant.promedioSecundaria || 'No especificado'}`,
      `Modalidad elegida: ${activeApplicant.modalidad || 'Por definir'}`,
      `Especialidades técnicas: ${
        activeApplicant.especialidades.length > 0
          ? activeApplicant.especialidades.join(', ')
          : 'Por definir en plantel'
      }`,
      '',
      'DATOS DE MADRE, PADRE O TUTOR',
      `Nombre: ${
        activeApplicant.tutorNombre
          ? `${activeApplicant.tutorNombre} (${activeApplicant.tutorParentesco})`
          : 'Pendiente de completar en inscripción'
      }`,
      `Teléfono de contacto: ${activeApplicant.tutorTelefono || 'Pendiente'}`,
      `Domicilio: ${activeApplicant.domicilio || 'No especificado'}`,
      '',
      'REVISIÓN DE DOCUMENTACIÓN',
      ...REQUIRED_DOCUMENTS.map((meta) => {
        const doc = activeApplicant.documents[meta.key];
        const statusLabel = STATUS_META[doc?.status || 'pendiente'].label;
        const fileText = doc?.fileName ? ` | Archivo: ${doc.fileName}` : '';
        const noteText = doc?.reviewerNote ? ` | Obs: ${doc.reviewerNote}` : '';
        return `- ${meta.title}: ${statusLabel}${fileText}${noteText}`;
      }),
      '',
      `Dirección del plantel: ${campus.address}`,
      `Atención WhatsApp: ${advisors.map((n) => `${n.name}: ${n.display}`).join(' / ')}`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Expediente_${activeApplicant.folio}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const docStats = activeApplicant
    ? REQUIRED_DOCUMENTS.reduce(
        (acc, meta) => {
          const st = activeApplicant.documents[meta.key]?.status || 'pendiente';
          if (st !== 'pendiente') acc.uploaded += 1;
          if (st === 'validado') acc.validated += 1;
          if (st === 'observacion') acc.observations += 1;
          return acc;
        },
        { uploaded: 0, validated: 0, observations: 0 }
      )
    : { uploaded: 0, validated: 0, observations: 0 };

  const staffCounts = staffApplicants.reduce(
    (acc, item) => {
      acc.total += 1;
      if (item.etapa === 'inscrito') acc.inscritos += 1;
      else acc.prospectos += 1;
      const hasAnyDoc = REQUIRED_DOCUMENTS.some(
        (m) => item.documents[m.key]?.status !== 'pendiente'
      );
      if (hasAnyDoc) acc.conDocs += 1;
      return acc;
    },
    { total: 0, prospectos: 0, inscritos: 0, conDocs: 0 }
  );

  const filteredStaffApplicants = staffApplicants.filter((a) => {
    if (staffFilter === 'prospecto' && a.etapa !== 'prospecto') return false;
    if (staffFilter === 'inscrito' && a.etapa !== 'inscrito') return false;
    if (
      staffFilter === 'con_docs' &&
      !REQUIRED_DOCUMENTS.some((m) => a.documents[m.key]?.status !== 'pendiente')
    ) {
      return false;
    }
    const q = staffSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      a.nombreCompleto.toLowerCase().includes(q) ||
      a.folio.toLowerCase().includes(q) ||
      a.telefono.toLowerCase().includes(q) ||
      a.curp.toLowerCase().includes(q)
    );
  });

  return (
    <section
      id="registro-aspirantes"
      className={`${theme.registrationSectionBg} py-16 sm:py-20 border-y`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Header (Hidden when printing) */}
        <div className="no-print text-center max-w-3xl mx-auto">
          <h2 className={`text-2xl sm:text-3xl font-bold ${theme.primaryText} tracking-tight text-balance`}>
            Registro de Aspirantes y Documentación
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 text-balance">
            Registra tus datos de ingreso, envía tus documentos en fotografía o PDF, revisa el avance de tu expediente e imprime tus comprobantes oficiales.
          </p>
        </div>

        {/* Control Escolar Bar + Tab Switcher (Hidden when printing) */}
        <div className="no-print mt-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* 3-Step Workflow Tabs */}
          <div
            role="tablist"
            aria-label="Módulo de aspirantes"
            className="flex flex-wrap sm:inline-flex items-center gap-1.5 p-1.5 rounded-xl bg-white border border-slate-200 shadow-xs w-full sm:w-auto max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'registro'}
              onClick={() => setActiveTab('registro')}
              className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap text-left ${
                activeTab === 'registro'
                  ? `${theme.primaryBg} text-white shadow-xs`
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>1. Registro de Aspirante</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'revision'}
              onClick={() => setActiveTab('revision')}
              className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap text-left ${
                activeTab === 'revision'
                  ? `${theme.primaryBg} text-white shadow-xs`
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>2. Revisión de Documentos</span>
              {activeApplicant && (
                <span className="font-mono tabular-nums text-[11px] opacity-85">
                  ({docStats.uploaded}/6)
                </span>
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'impresion'}
              onClick={() => setActiveTab('impresion')}
              className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap text-left ${
                activeTab === 'impresion'
                  ? `${theme.primaryBg} text-white shadow-xs`
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>3. Impresión de Documentos</span>
            </button>
          </div>

          {/* Admin Panel Trigger / Active Admin Controls */}
          <div className="flex items-center gap-2.5 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-xs whitespace-nowrap ${
                activeTab === 'admin'
                  ? `${theme.primaryBg} text-white ${theme.primaryBorder}`
                  : staffToken
                  ? `${theme.tintBg} ${theme.tintBorder} ${theme.tintText} hover:opacity-90`
                  : `bg-white border-slate-200 hover:border-slate-400 ${theme.primaryText}`
              }`}
            >
              {staffToken ? (
                <>
                  <Users className="w-4 h-4 text-amber-400" />
                  <span>Lista Administrador ({staffApplicants.length})</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-amber-600" />
                  <span>Acceso Administrador</span>
                </>
              )}
            </button>

            {staffToken && (
              <button
                type="button"
                onClick={handleStaffLogout}
                title="Cerrar sesión de Administrador (Log out)"
                aria-label="Cerrar sesión de Administrador"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-red-200 hover:bg-red-50 hover:border-red-300 text-xs font-semibold text-red-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Cerrar sesión</span>
              </button>
            )}
          </div>
        </div>

        {/* TAB 4: ADMINISTRATOR VIEW (LISTA COMPLETA DE ASPIRANTES Y DOCUMENTOS) */}
        {activeTab === 'admin' && (
          <div className="no-print mt-6">
            {!staffToken ? (
              <div className="max-w-xl mx-auto rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-xl ${theme.tintBg} border ${theme.tintBorder} flex items-center justify-center ${theme.primaryText}`}>
                    <Lock className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h3 className={`text-base sm:text-lg font-bold ${theme.primaryText}`}>
                      {staffConfigured
                        ? 'Panel Administrador · Control Escolar'
                        : 'Configuración inicial de Administrador'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Vista exclusiva para personal administrativo del plantel
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Ingresa con <strong>Google</strong> (recomendado para Dirección) o con tu <strong>correo y contraseña</strong> registrados en el sistema para administrar aspirantes, precios, asesores, logo, banner y RVOEs desde cualquier dominio (incluido Hostinger).
                </p>

                <div className="mt-5">
                  <button
                    type="button"
                    disabled={staffAuthLoading}
                    onClick={handleStaffGoogleLogin}
                    className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Globe className="w-4 h-4 text-sky-700" />
                    <span>Entrar con Google (Dirección / Personal)</span>
                  </button>
                </div>

                <div className="my-4 flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className="text-[11px] font-medium text-slate-400">o con correo y contraseña</span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                <form onSubmit={handleStaffAuthSubmit} className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="admin-username"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Correo electrónico registrado
                    </label>
                    <input
                      id="admin-username"
                      type="email"
                      autoComplete="email"
                      value={staffUsernameInput}
                      onChange={(e) => setStaffUsernameInput(e.target.value)}
                      placeholder="Ej. ccajrbking@gmail.com"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="admin-passcode"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Contraseña
                      </label>
                      <button
                        type="button"
                        onClick={handleStaffPasswordReset}
                        disabled={staffAuthLoading}
                        className="text-[11px] font-semibold text-sky-800 hover:underline cursor-pointer"
                      >
                        ¿Olvidaste tu contraseña?
                      </button>
                    </div>
                    <input
                      id="admin-passcode"
                      type="password"
                      autoComplete="current-password"
                      value={staffPasscodeInput}
                      onChange={(e) => setStaffPasscodeInput(e.target.value)}
                      placeholder="Ingresa tu contraseña"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
                    />
                  </div>

                  {staffAuthError && (
                    <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {staffAuthError}
                    </p>
                  )}

                  {staffAuthInfo && (
                    <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                      {staffAuthInfo}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('registro')}
                      className="px-4 py-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      Volver a vista aspirante
                    </button>
                    <button
                      type="submit"
                      disabled={staffAuthLoading}
                      className={`px-5 py-2.5 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-50`}
                    >
                      {staffAuthLoading
                        ? 'Validando...'
                        : 'Entrar como Administrador'}
                    </button>
                  </div>
                </form>

                <p className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 text-center">
                  ¿Necesitas dar de alta asesores o recuperar acceso por WhatsApp/SMS? Usa{' '}
                  <a
                    href={getSharedAppUrl('/campanas/')}
                    className="font-semibold text-sky-800 hover:underline"
                  >
                    Gestión de Usuarios en /campanas/
                  </a>
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Active Admin Session Bar with Log Out Button */}
                <div className={`rounded-2xl ${theme.primaryBg} text-white px-5 py-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                      <UserCheck className="w-4 h-4 text-amber-300" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-white">
                        Sesión Activa · Control Escolar ({staffRole === 'admin' ? 'Dirección' : staffRole === 'secretaria' ? 'Secretaría' : 'Asesor'})
                        {staffUsername ? ` · ${staffUsername}` : ''}
                      </p>
                      <p className={`text-[11px] sm:text-xs ${theme.conversionSubText}`}>
                        {staffEmail || 'Conectado a Firebase'} · Sincronizado en vivo con prepaenlinea.com.mx
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleStaffLogout}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Cerrar sesión</span>
                  </button>
                </div>

                {/* Admin Module Navigation Sub-Tabs */}
                <div
                  role="tablist"
                  aria-label="Secciones de administración"
                  className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-white border border-slate-200 shadow-xs"
                >
                  {(
                    [
                      {
                        id: 'aspirantes',
                        label: `Aspirantes y Documentos (${staffApplicants.length})`,
                        icon: <Users className="w-3.5 h-3.5" />,
                      },
                      {
                        id: 'precios_asesores',
                        label: 'Precios y Asesores',
                        icon: <DollarSign className="w-3.5 h-3.5" />,
                      },
                      {
                        id: 'plantel',
                        label: 'Logo, Banner, Clases y RVOEs',
                        icon: <ImageIcon className="w-3.5 h-3.5" />,
                      },
                      {
                        id: 'credenciales',
                        label: 'Usuario y Contraseña',
                        icon: <KeyRound className="w-3.5 h-3.5" />,
                      },
                    ] as const
                  ).map((item) => {
                    const active = adminSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setAdminSection(item.id)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap text-left ${
                          active
                            ? `${theme.primaryBg} text-white shadow-xs`
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                  <div className="flex flex-wrap items-center gap-2 sm:ml-auto max-w-full">
                    <a
                      href={getSharedAppUrl('/admin/?modulo=academico')}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-[#0B243E] transition-colors whitespace-normal sm:whitespace-nowrap text-left shadow-xs"
                    >
                      <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                      <span>Control Académico (Planeación)</span>
                    </a>
                    <a
                      href={getSharedAppUrl('/admin/?modulo=contratos_rh')}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold bg-[#0B243E] hover:bg-[#13365a] text-white transition-colors whitespace-normal sm:whitespace-nowrap text-left shadow-xs"
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Contratos RH / Servicios</span>
                    </a>
                  </div>
                </div>

                {adminSection === 'aspirantes' && (
                  <>
                    {/* Summary KPI Strip */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                      <div className="rounded-xl bg-white border border-slate-200 p-4 shadow-xs">
                        <p className="text-xs font-medium text-slate-500">Total registrados</p>
                        <p className={`mt-1 text-2xl font-bold ${theme.primaryText} tabular-nums`}>
                          {staffCounts.total}
                        </p>
                      </div>
                      <div className="rounded-xl bg-white border border-slate-200 p-4 shadow-xs">
                        <p className="text-xs font-medium text-slate-500">Prospectos (solo tel.)</p>
                        <p className={`mt-1 text-2xl font-bold ${theme.secondaryText} tabular-nums`}>
                          {staffCounts.prospectos}
                        </p>
                      </div>
                      <div className="rounded-xl bg-white border border-slate-200 p-4 shadow-xs">
                        <p className="text-xs font-medium text-slate-500">Inscripción completa</p>
                        <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
                          {staffCounts.inscritos}
                        </p>
                      </div>
                      <div className="rounded-xl bg-white border border-slate-200 p-4 shadow-xs">
                        <p className="text-xs font-medium text-slate-500">Con fotos o PDF</p>
                        <p className="mt-1 text-2xl font-bold text-amber-700 tabular-nums">
                          {staffCounts.conDocs}
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {adminSection === 'precios_asesores' && (
                  <div className="space-y-5">
                    {/* Enrollment & Tuition Pricing Management Card */}
                    <form
                      onSubmit={handleSavePricing}
                  className="rounded-2xl bg-white border border-slate-200 shadow-xs p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center ${theme.primaryText} shrink-0`}>
                        <DollarSign className="w-4 h-4 text-amber-700" />
                      </div>
                      <div>
                        <h3 className={`text-sm sm:text-base font-bold ${theme.primaryText}`}>
                          Precios de Inscripción y Colegiaturas
                        </h3>
                        <p className="text-xs text-slate-500">
                          Modifica los montos en pesos mexicanos (MXN) que aparecen en “Pagar en línea”.
                        </p>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={savingPricing}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap`}
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingPricing ? 'Guardando...' : 'Guardar precios'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {pricingDrafts.map((item, idx) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
                      >
                        <div>
                          <label
                            htmlFor={`price-label-${item.id}`}
                            className="block text-[11px] font-semibold text-slate-500 mb-1"
                          >
                            Concepto
                          </label>
                          <input
                            id={`price-label-${item.id}`}
                            type="text"
                            value={item.label}
                            onChange={(e) => {
                              const next = [...pricingDrafts];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setPricingDrafts(next);
                              setPricingMessage('');
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#0B2E26] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`price-amount-${item.id}`}
                            className="block text-[11px] font-semibold text-slate-500 mb-1"
                          >
                            Precio (MXN)
                          </label>
                          <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-500">
                              $
                            </span>
                            <input
                              id={`price-amount-${item.id}`}
                              type="number"
                              min="0"
                              step="1"
                              value={item.amount}
                              onChange={(e) => {
                                const next = [...pricingDrafts];
                                next[idx] = { ...next[idx], amount: e.target.value };
                                setPricingDrafts(next);
                                setPricingMessage('');
                              }}
                        className={`w-full rounded-lg border border-slate-300 bg-white pl-6 pr-12 py-1.5 text-sm font-mono font-bold ${theme.primaryText} tabular-nums focus:border-slate-600 focus:outline-none`}
                            />
                            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-slate-400">
                              MXN
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {pricingError && (
                    <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {pricingError}
                    </p>
                  )}
                  {pricingMessage && (
                    <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                      {pricingMessage}
                    </p>
                  )}
                </form>

                {/* Preparatoria Abierta Costs Management Card (Saltillo & Ramos Arizpe) */}
                <form
                  onSubmit={handleSavePrepaAbiertaPricing}
                  className="rounded-2xl bg-white border border-slate-200 shadow-xs p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-lg ${theme.tintBg} border ${theme.tintBorder} flex items-center justify-center ${theme.secondaryText} shrink-0`}>
                        <GraduationCap className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className={`text-sm sm:text-base font-bold ${theme.primaryText}`}>
                          Costos de Preparatoria Abierta (Saltillo y Ramos Arizpe)
                        </h3>
                        <p className="text-xs text-slate-500">
                          Edita los costos de inscripción presencial, en línea y colegiatura sabatina mostrados en la sección de registro y pagos.
                        </p>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={savingPaPricing}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap`}
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingPaPricing ? 'Guardando...' : 'Guardar Prepa Abierta'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Saltillo Prepa Abierta */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0B243E]">
                        Campus Saltillo · Prepa Abierta
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Inscripción Presencial
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={paSaltilloDraft.inscripcionPresencial}
                            onChange={(e) => {
                              setPaSaltilloDraft((prev) => ({
                                ...prev,
                                inscripcionPresencial: e.target.value,
                              }));
                              setPaPricingMessage('');
                            }}
                            className={`w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono font-bold ${theme.primaryText} tabular-nums focus:border-slate-600 focus:outline-none`}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Inscripción En Línea
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={paSaltilloDraft.inscripcionEnLinea}
                            onChange={(e) => {
                              setPaSaltilloDraft((prev) => ({
                                ...prev,
                                inscripcionEnLinea: e.target.value,
                              }));
                              setPaPricingMessage('');
                            }}
                            className={`w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono font-bold ${theme.primaryText} tabular-nums focus:border-slate-600 focus:outline-none`}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Colegiatura Sabatina
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={paSaltilloDraft.colegiaturaSabatina}
                            onChange={(e) => {
                              setPaSaltilloDraft((prev) => ({
                                ...prev,
                                colegiaturaSabatina: e.target.value,
                              }));
                              setPaPricingMessage('');
                            }}
                            className={`w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono font-bold ${theme.primaryText} tabular-nums focus:border-slate-600 focus:outline-none`}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Ramos Arizpe Prepa Abierta */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#611232]">
                        Campus Ramos Arizpe · Prepa Abierta
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Inscripción Presencial
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={paRamosDraft.inscripcionPresencial}
                            onChange={(e) => {
                              setPaRamosDraft((prev) => ({
                                ...prev,
                                inscripcionPresencial: e.target.value,
                              }));
                              setPaPricingMessage('');
                            }}
                            className={`w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono font-bold ${theme.primaryText} tabular-nums focus:border-slate-600 focus:outline-none`}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Inscripción En Línea
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={paRamosDraft.inscripcionEnLinea}
                            onChange={(e) => {
                              setPaRamosDraft((prev) => ({
                                ...prev,
                                inscripcionEnLinea: e.target.value,
                              }));
                              setPaPricingMessage('');
                            }}
                            className={`w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono font-bold ${theme.primaryText} tabular-nums focus:border-slate-600 focus:outline-none`}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Colegiatura Sabatina
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={paRamosDraft.colegiaturaSabatina}
                            onChange={(e) => {
                              setPaRamosDraft((prev) => ({
                                ...prev,
                                colegiaturaSabatina: e.target.value,
                              }));
                              setPaPricingMessage('');
                            }}
                            className={`w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono font-bold ${theme.primaryText} tabular-nums focus:border-slate-600 focus:outline-none`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {paPricingError && (
                    <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {paPricingError}
                    </p>
                  )}
                  {paPricingMessage && (
                    <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                      {paPricingMessage}
                    </p>
                  )}
                </form>

                {/* Advisors & Contact Phones Management Card */}
                <form
                  onSubmit={handleSaveAdvisors}
                  className="rounded-2xl bg-white border border-slate-200 shadow-xs p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-lg ${theme.tintBg} border ${theme.tintBorder} flex items-center justify-center ${theme.secondaryText} shrink-0`}>
                        <Headphones className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className={`text-sm sm:text-base font-bold ${theme.primaryText}`}>
                          Asesores y Teléfonos de Contacto
                        </h3>
                        <p className="text-xs text-slate-500">
                          Agrega más asesores o edita los números de WhatsApp y teléfono visibles en el botón flotante y toda la página.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAddAdvisorDraft}
                        disabled={advisorDrafts.length >= 15}
                        className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 ${theme.primaryText} text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agregar asesor</span>
                      </button>

                      <button
                        type="submit"
                        disabled={savingAdvisors}
                        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap`}
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{savingAdvisors ? 'Guardando...' : 'Guardar asesores'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {advisorDrafts.map((adv, idx) => (
                      <div
                        key={adv.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Asesor #{idx + 1}
                          </span>
                          {advisorDrafts.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveAdvisorDraft(adv.id)}
                              aria-label={`Quitar ${adv.name || 'asesor'}`}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Quitar</span>
                            </button>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor={`advisor-name-${adv.id}`}
                            className="block text-[11px] font-semibold text-slate-500 mb-1"
                          >
                            Nombre o área del asesor
                          </label>
                          <input
                            id={`advisor-name-${adv.id}`}
                            type="text"
                            value={adv.name}
                            onChange={(e) => {
                              const next = [...advisorDrafts];
                              next[idx] = { ...next[idx], name: e.target.value };
                              setAdvisorDrafts(next);
                              setAdvisorsMessage('');
                            }}
                            placeholder="Ej. Lic. Ana García"
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-slate-600 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`advisor-phone-${adv.id}`}
                            className="block text-[11px] font-semibold text-slate-500 mb-1"
                          >
                            WhatsApp / Teléfono (10 dígitos)
                          </label>
                          <input
                            id={`advisor-phone-${adv.id}`}
                            type="tel"
                            value={adv.phone}
                            onChange={(e) => {
                              const next = [...advisorDrafts];
                              next[idx] = { ...next[idx], phone: e.target.value };
                              setAdvisorDrafts(next);
                              setAdvisorsMessage('');
                            }}
                            placeholder="844-000-00-00"
                            className={`w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-mono font-bold ${theme.primaryText} tabular-nums focus:border-slate-600 focus:outline-none`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {advisorsError && (
                    <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {advisorsError}
                    </p>
                  )}
                  {advisorsMessage && (
                    <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                      {advisorsMessage}
                    </p>
                  )}
                </form>
                  </div>
                )}

                {adminSection === 'plantel' && (
                  <form
                    onSubmit={handleSaveCampusConfig}
                    className="rounded-2xl bg-white border border-slate-200 shadow-xs p-5 space-y-6"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-9 h-9 rounded-lg ${theme.tintBg} border ${theme.tintBorder} flex items-center justify-center ${theme.secondaryText} shrink-0`}>
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className={`text-sm sm:text-base font-bold ${theme.primaryText}`}>
                            Logo Institucional, Banner y Claves RVOE
                          </h3>
                          <p className="text-xs text-slate-500">
                            Personaliza el escudo, fotografías de galería, claves CCT / RVOE y domicilio por plantel.
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
                          {(['saltillo', 'ramos-arizpe'] as const).map((cid) => (
                            <button
                              key={cid}
                              type="button"
                              onClick={() => setEditCampusId(cid)}
                              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                                editCampusId === cid
                                  ? `${theme.primaryBg} text-white shadow-xs`
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {CAMPUSES[cid].label}
                            </button>
                          ))}
                        </div>

                        <button
                          type="submit"
                          disabled={savingCampusConfig}
                          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap`}
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>
                            {savingCampusConfig ? 'Guardando...' : 'Guardar cambios del plantel'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* 0. Portal Web para Entrar a Clases (Saltillo & Ramos Arizpe) */}
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                            <Globe className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className={`text-xs sm:text-sm font-bold ${theme.primaryText}`}>
                              Direcciones Web para Entrar a Clases (Alumnos Activos)
                            </h4>
                            <p className="text-xs text-slate-600">
                              Configura los enlaces del botón &ldquo;Entrar a clases&rdquo; que aparece en el encabezado de Saltillo y Ramos Arizpe.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleSaveClassesUrls}
                          disabled={savingClassesUrls}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap self-start sm:self-auto"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>
                            {savingClassesUrls ? 'Guardando enlaces...' : 'Guardar enlaces de clases'}
                          </span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {/* Saltillo Classes URL */}
                        <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor="classes-url-saltillo"
                              className="text-xs font-bold text-[#0B243E]"
                            >
                              Campus Saltillo (CBDS)
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setSaltilloClassesUrlDraft(CAMPUSES.saltillo.classesUrl);
                                setClassesUrlsMessage('');
                                setClassesUrlsError('');
                              }}
                              className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                              Restaurar prepasaltillo.com.mx
                            </button>
                          </div>
                          <input
                            id="classes-url-saltillo"
                            type="text"
                            value={saltilloClassesUrlDraft}
                            onChange={(e) => {
                              setSaltilloClassesUrlDraft(e.target.value);
                              setClassesUrlsMessage('');
                              setClassesUrlsError('');
                            }}
                            placeholder="https://prepasaltillo.com.mx"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 focus:border-emerald-600 focus:outline-none"
                          />
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>Enlace activo en /</span>
                            <a
                              href={normalizeWebUrl(
                                saltilloClassesUrlDraft,
                                CAMPUSES.saltillo.classesUrl
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                            >
                              <span>Probar enlace</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>

                        {/* Ramos Arizpe Classes URL */}
                        <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor="classes-url-ramos"
                              className="text-xs font-bold text-[#253310]"
                            >
                              Campus Ramos Arizpe (COBARA)
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setRamosClassesUrlDraft(CAMPUSES['ramos-arizpe'].classesUrl);
                                setClassesUrlsMessage('');
                                setClassesUrlsError('');
                              }}
                              className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                              Restaurar prepaenlinea.com.mx
                            </button>
                          </div>
                          <input
                            id="classes-url-ramos"
                            type="text"
                            value={ramosClassesUrlDraft}
                            onChange={(e) => {
                              setRamosClassesUrlDraft(e.target.value);
                              setClassesUrlsMessage('');
                              setClassesUrlsError('');
                            }}
                            placeholder="https://prepaenlinea.com.mx"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 focus:border-emerald-600 focus:outline-none"
                          />
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>Enlace activo en /ramos-arizpe</span>
                            <a
                              href={normalizeWebUrl(
                                ramosClassesUrlDraft,
                                CAMPUSES['ramos-arizpe'].classesUrl
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                            >
                              <span>Probar enlace</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </div>

                      {classesUrlsError && (
                        <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                          {classesUrlsError}
                        </p>
                      )}
                      {classesUrlsMessage && (
                        <p className="text-xs font-medium text-emerald-800 bg-white border border-emerald-200 rounded-lg px-3 py-2">
                          {classesUrlsMessage}
                        </p>
                      )}
                    </div>

                    {/* 1. Institutional Logo */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h4 className={`text-xs sm:text-sm font-bold ${theme.primaryText}`}>
                            Logo Institucional ({CAMPUSES[editCampusId].name})
                          </h4>
                          <p className="text-xs text-slate-500">
                            Se muestra en el encabezado, pie de página y fichas PDF del plantel.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <label
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs font-semibold cursor-pointer whitespace-nowrap`}
                          >
                            <Upload className="w-3.5 h-3.5 text-amber-300" />
                            <span>{uploadingLogo ? 'Subiendo...' : 'Subir nuevo logo'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              disabled={uploadingLogo}
                              onChange={(e) => {
                                handleUploadLogo(e.target.files?.[0] || null);
                                e.target.value = '';
                              }}
                              className="sr-only"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setLogoDraft(CAMPUSES[editCampusId].logo);
                              setCampusConfigMessage('');
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Restaurar original</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 pt-1">
                        <SchoolCrest
                          className="w-16 h-16 shrink-0"
                          logoSrc={logoDraft}
                          alt={CAMPUSES[editCampusId].logoAlt}
                        />
                        <div className="text-xs text-slate-600 space-y-1 min-w-0">
                          <p className="font-semibold text-slate-800">Vista previa del escudo actual</p>
                          <p className="font-mono text-[11px] text-slate-500 truncate">{logoDraft}</p>
                        </div>
                      </div>
                    </div>

                    {/* 2. Banner / Gallery Slides */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h4 className={`text-xs sm:text-sm font-bold ${theme.primaryText}`}>
                            Imágenes del Banner y Galería ({slidesDraft.length})
                          </h4>
                          <p className="text-xs text-slate-500">
                            Sube nuevas fotografías, edita sus títulos, reordena o elimina diapositivas.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSlidesDraft(CAMPUSES[editCampusId].communitySlides.map((s) => ({ ...s })));
                            setCampusConfigMessage('');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer self-start sm:self-auto"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Restaurar galería original</span>
                        </button>
                      </div>

                      <div className="space-y-3">
                        {slidesDraft.map((slide, idx) => (
                          <div
                            key={slide.id}
                            className="rounded-xl border border-slate-200 bg-white p-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center"
                          >
                            <img
                              src={slide.image}
                              alt={slide.caption}
                              referrerPolicy="no-referrer"
                              className="w-full sm:w-28 h-20 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                  Título corto
                                </label>
                                <input
                                  type="text"
                                  value={slide.caption}
                                  onChange={(e) => {
                                    const next = [...slidesDraft];
                                    next[idx] = { ...next[idx], caption: e.target.value };
                                    setSlidesDraft(next);
                                    setCampusConfigMessage('');
                                  }}
                                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-slate-600 focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                  Descripción
                                </label>
                                <input
                                  type="text"
                                  value={slide.title}
                                  onChange={(e) => {
                                    const next = [...slidesDraft];
                                    next[idx] = { ...next[idx], title: e.target.value };
                                    setSlidesDraft(next);
                                    setCampusConfigMessage('');
                                  }}
                                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800 focus:border-slate-600 focus:outline-none"
                                />
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveSlide(idx, -1)}
                                aria-label="Subir imagen"
                                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === slidesDraft.length - 1}
                                onClick={() => handleMoveSlide(idx, 1)}
                                aria-label="Bajar imagen"
                                className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              {slidesDraft.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSlide(idx)}
                                  aria-label="Eliminar imagen del banner"
                                  className="p-2 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Upload new banner image */}
                      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-3.5 space-y-3">
                        <p className="text-xs font-bold text-slate-700">
                          Agregar nueva imagen al banner
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={newSlideCaption}
                            onChange={(e) => setNewSlideCaption(e.target.value)}
                            placeholder="Título corto (ej. Graduación 2026)"
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-slate-600 focus:outline-none"
                          />
                          <input
                            type="text"
                            value={newSlideTitle}
                            onChange={(e) => setNewSlideTitle(e.target.value)}
                            placeholder="Descripción de la imagen"
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-slate-600 focus:outline-none"
                          />
                        </div>
                        <label
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs font-semibold cursor-pointer`}
                        >
                          <Upload className="w-3.5 h-3.5 text-amber-300" />
                          <span>
                            {uploadingSlide
                              ? 'Subiendo fotografía...'
                              : 'Subir imagen JPG / PNG / WEBP'}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            disabled={uploadingSlide}
                            onChange={(e) => {
                              handleUploadBannerSlide(e.target.files?.[0] || null);
                              e.target.value = '';
                            }}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>

                    {/* 3. CCT, RVOE & Campus Info */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h4 className={`text-xs sm:text-sm font-bold ${theme.primaryText}`}>
                            Claves CCT, RVOE y Domicilio del Plantel
                          </h4>
                          <p className="text-xs text-slate-500">
                            Actualiza las claves oficiales SEP Coahuila mostradas en cabecera, pie de página y expedientes PDF.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleAddRegistration}
                          disabled={registrationsDraft.length >= 10}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 ${theme.primaryText} text-xs font-bold cursor-pointer disabled:opacity-50 self-start sm:self-auto`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Agregar CCT / RVOE</span>
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        {registrationsDraft.map((reg, idx) => (
                          <div
                            key={`reg-row-${idx}`}
                            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end bg-white p-3 rounded-xl border border-slate-200"
                          >
                            <div className="sm:col-span-5">
                              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                Clave CCT #{idx + 1}
                              </label>
                              <input
                                type="text"
                                value={reg.cct}
                                onChange={(e) => {
                                  const next = [...registrationsDraft];
                                  next[idx] = { ...next[idx], cct: e.target.value };
                                  setRegistrationsDraft(next);
                                  setCampusConfigMessage('');
                                }}
                                placeholder="Ej. 05PBH0139Y"
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono font-bold uppercase focus:border-slate-600 focus:outline-none"
                              />
                            </div>
                            <div className="sm:col-span-5">
                              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                Número RVOE (opcional)
                              </label>
                              <input
                                type="text"
                                value={reg.rvoe || ''}
                                onChange={(e) => {
                                  const next = [...registrationsDraft];
                                  next[idx] = { ...next[idx], rvoe: e.target.value };
                                  setRegistrationsDraft(next);
                                  setCampusConfigMessage('');
                                }}
                                placeholder="Ej. 0527197007"
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono font-bold uppercase focus:border-slate-600 focus:outline-none"
                              />
                            </div>
                            <div className="sm:col-span-2 flex justify-end">
                              {registrationsDraft.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveRegistration(idx)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 text-xs font-semibold cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Quitar</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Nota de RVOE / Incorporación
                          </label>
                          <input
                            type="text"
                            value={rvoeNoteDraft}
                            onChange={(e) => {
                              setRvoeNoteDraft(e.target.value);
                              setCampusConfigMessage('');
                            }}
                            placeholder="Ej. Vigente SEP Coahuila"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium focus:border-slate-600 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                            Aviso superior del plantel
                          </label>
                          <input
                            type="text"
                            value={topNoticeDraft}
                            onChange={(e) => {
                              setTopNoticeDraft(e.target.value);
                              setCampusConfigMessage('');
                            }}
                            placeholder="Ej. Inscripciones abiertas"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium focus:border-slate-600 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Dirección oficial del plantel
                        </label>
                        <input
                          type="text"
                          value={addressDraft}
                          onChange={(e) => {
                            setAddressDraft(e.target.value);
                            setCampusConfigMessage('');
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium focus:border-slate-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    {campusConfigError && (
                      <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                        {campusConfigError}
                      </p>
                    )}
                    {campusConfigMessage && (
                      <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                        {campusConfigMessage}
                      </p>
                    )}
                  </form>
                )}

                {adminSection === 'credenciales' && (
                  <form
                    onSubmit={handleUpdateCredentials}
                    className="rounded-2xl bg-white border border-slate-200 shadow-xs p-5 space-y-4 max-w-2xl"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-9 h-9 rounded-lg ${theme.tintBg} border ${theme.tintBorder} flex items-center justify-center ${theme.secondaryText} shrink-0`}>
                        <KeyRound className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className={`text-sm sm:text-base font-bold ${theme.primaryText}`}>
                          Usuario y Contraseña del Administrador
                        </h3>
                        <p className="text-xs text-slate-500">
                          Actualiza las credenciales para ingresar al Panel Administrador de Control Escolar.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
                      <span>
                        Tu cuenta está unificada con <strong>Campañas</strong> ({staffEmail || staffUsername}).
                      </span>
                      <a
                        href={getSharedAppUrl('/campanas/')}
                        className="font-semibold text-sky-800 hover:underline whitespace-nowrap"
                      >
                        Alta / recuperación de usuarios →
                      </a>
                    </div>

                    {staffIsGoogleUser ? (
                      <p className="text-xs text-slate-600 bg-sky-50 border border-sky-200 rounded-xl p-4">
                        Iniciaste sesión con <strong>Google</strong> ({staffEmail}). La contraseña se administra directamente desde tu cuenta de Google. Puedes cambiar tu alias de usuario abajo si lo deseas.
                      </p>
                    ) : null}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {!staffIsGoogleUser && (
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="cred-current-pass"
                            className="block text-xs font-semibold text-slate-700 mb-1"
                          >
                            Contraseña actual (necesaria para cambiar contraseña)
                          </label>
                          <input
                            id="cred-current-pass"
                            type="password"
                            value={credCurrentPass}
                            onChange={(e) => setCredCurrentPass(e.target.value)}
                            placeholder="Ingresa tu contraseña actual"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs sm:text-sm focus:border-slate-600 focus:outline-none"
                          />
                        </div>
                      )}
                      <div>
                        <label
                          htmlFor="cred-new-user"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Nuevo alias de usuario (opcional)
                        </label>
                        <input
                          id="cred-new-user"
                          type="text"
                          value={credNewUsername}
                          onChange={(e) => setCredNewUsername(e.target.value)}
                          placeholder={staffUsername || 'Ej. direccion'}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs sm:text-sm focus:border-slate-600 focus:outline-none"
                        />
                      </div>
                      {!staffIsGoogleUser && (
                        <div>
                          <label
                            htmlFor="cred-new-pass"
                            className="block text-xs font-semibold text-slate-700 mb-1"
                          >
                            Nueva contraseña (opcional, mín. 6 caracteres)
                          </label>
                          <input
                            id="cred-new-pass"
                            type="password"
                            value={credNewPasscode}
                            onChange={(e) => setCredNewPasscode(e.target.value)}
                            placeholder="Mínimo 6 caracteres"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs sm:text-sm focus:border-slate-600 focus:outline-none"
                          />
                        </div>
                      )}
                    </div>

                    {credsError && (
                      <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                        {credsError}
                      </p>
                    )}
                    {credsMessage && (
                      <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                        {credsMessage}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={savingCreds}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs font-bold transition-colors cursor-pointer disabled:opacity-50`}
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingCreds ? 'Actualizando...' : 'Guardar cambios'}</span>
                    </button>
                  </form>
                )}

                {adminSection === 'aspirantes' && (
                  <>
                {/* Solicitudes de Información Recibidas (desde "Solicitar información") */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <MessageCircle className="w-5 h-5 text-amber-600" />
                        <h3 className={`text-base sm:text-lg font-bold ${theme.primaryText}`}>
                          Solicitudes de Información Recibidas ({staffInquiries.length})
                        </h3>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Prospectos que enviaron el formulario desde el botón <strong>Solicitar información</strong> o el botón flotante.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={staffLoadingList}
                      onClick={() => loadStaffApplicants(staffToken)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-50 self-start sm:self-auto"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${staffLoadingList ? 'animate-spin' : ''}`}
                      />
                      <span>Actualizar</span>
                    </button>
                  </div>

                  {staffInquiries.length === 0 ? (
                    <div className="p-6 text-center text-xs sm:text-sm text-slate-500">
                      Aún no hay solicitudes enviadas desde la ventana “Solicitar información”.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {staffInquiries.map((inq) => {
                        const waNumber =
                          inq.phone.length === 10 ? `52${inq.phone}` : inq.phone;
                        const isContacted = inq.status === 'contactado';
                        return (
                          <div
                            key={inq.id}
                            className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className={`font-mono font-bold ${theme.secondaryText} tabular-nums`}>
                                  {inq.folio}
                                </span>
                                <span className="text-slate-400">·</span>
                                <span className="text-slate-500 tabular-nums">
                                  {formatDateEs(inq.createdAt)}
                                </span>
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
                                    isContacted
                                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                      : 'bg-amber-50 border-amber-200 text-amber-800'
                                  }`}
                                >
                                  {isContacted ? 'Contactado' : 'Pendiente de contactar'}
                                </span>
                              </div>
                              <p className={`text-sm font-bold ${theme.primaryText}`}>
                                {inq.studentName}
                                {inq.parentName ? (
                                  <span className="font-normal text-xs text-slate-500">
                                    {' '}
                                    · Tutor: {inq.parentName}
                                  </span>
                                ) : null}
                              </p>
                              <p className="text-xs text-slate-600">
                                <span className="font-mono font-semibold tabular-nums">
                                  Tel. {inq.phone}
                                </span>
                                {inq.email ? ` · ${inq.email}` : ''}
                                {` · Interés: ${inq.modality}`}
                              </p>
                              {inq.specialties.length > 0 && (
                                <p className="text-[11px] text-slate-500">
                                  Especialidades: {inq.specialties.join(' · ')}
                                </p>
                              )}
                              {inq.notes && (
                                <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 mt-1">
                                  “{inq.notes}”
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <a
                                href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                                  `Hola ${inq.studentName}, te contactamos del ${campus.name} respecto a tu solicitud ${inq.folio} (${inq.modality}).`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Responder WhatsApp</span>
                              </a>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateInquiryStatus(
                                    inq.id,
                                    isContacted ? 'pendiente' : 'contactado'
                                  )
                                }
                                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                                  isContacted
                                    ? 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                    : `${theme.primaryBg} ${theme.primaryBorder} text-white ${theme.primaryHoverBg}`
                                }`}
                              >
                                {isContacted ? 'Marcar pendiente' : 'Marcar contactado'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Applicant Roster Container */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-5 h-5 text-emerald-700" />
                        <h3 className={`text-base sm:text-lg font-bold ${theme.primaryText}`}>
                          Lista de Aspirantes Registrados ({filteredStaffApplicants.length})
                        </h3>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Pulsa <strong>Ver documentos</strong> en cualquier aspirante para revisar sus fotografías o archivos PDF y validarlos.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={staffSearch}
                          onChange={(e) => setStaffSearch(e.target.value)}
                          placeholder="Buscar nombre, folio, tel. o CURP"
                          className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs focus:border-slate-600 focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={staffLoadingList}
                        onClick={() => loadStaffApplicants(staffToken)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${staffLoadingList ? 'animate-spin' : ''}`}
                        />
                        <span>Actualizar</span>
                      </button>
                    </div>
                  </div>

                  {/* Filter Strip */}
                  <div className="px-5 py-3 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: 'todos', label: `Todos (${staffCounts.total})` },
                        { id: 'prospecto', label: `Prospectos (${staffCounts.prospectos})` },
                        { id: 'inscrito', label: `Inscritos (${staffCounts.inscritos})` },
                        { id: 'con_docs', label: `Con documentos (${staffCounts.conDocs})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setStaffFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          staffFilter === f.id
                            ? `${theme.primaryBg} text-white ${theme.primaryBorder}`
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {filteredStaffApplicants.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      No hay aspirantes que coincidan con el filtro seleccionado.
                    </div>
                  ) : (
                    <>
                      {/* Desktop Table */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                              <th className="px-5 py-3 font-bold">Folio / Fecha</th>
                              <th className="px-4 py-3 font-bold">Aspirante</th>
                              <th className="px-4 py-3 font-bold">Teléfono</th>
                              <th className="px-4 py-3 font-bold">Etapa</th>
                              <th className="px-4 py-3 font-bold">Documentos</th>
                              <th className="px-5 py-3 font-bold text-right">Acciones</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredStaffApplicants.map((item) => {
                              const uploadedCount = REQUIRED_DOCUMENTS.filter(
                                (m) => item.documents[m.key]?.status !== 'pendiente'
                              ).length;
                              const validatedCount = REQUIRED_DOCUMENTS.filter(
                                (m) => item.documents[m.key]?.status === 'validado'
                              ).length;
                              const obsCount = REQUIRED_DOCUMENTS.filter(
                                (m) => item.documents[m.key]?.status === 'observacion'
                              ).length;

                              return (
                                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                                  <td className="px-5 py-3.5 align-top">
                                    <p className={`font-mono font-bold ${theme.secondaryText} tabular-nums`}>
                                      {item.folio}
                                    </p>
                                    <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                                      {formatDateEs(item.createdAt)}
                                    </p>
                                  </td>
                                  <td className="px-4 py-3.5 align-top">
                                    <p className="font-bold text-slate-900 text-sm">
                                      {item.nombreCompleto}
                                    </p>
                                    <p className="text-[11px] text-slate-500 mt-0.5">
                                      {item.etapa === 'inscrito'
                                        ? `${item.modalidad} · CURP: ${item.curp}`
                                        : 'Solo registro de prospección'}
                                    </p>
                                  </td>
                                  <td className="px-4 py-3.5 align-top font-mono font-semibold text-slate-800 tabular-nums">
                                    {item.telefono}
                                  </td>
                                  <td className="px-4 py-3.5 align-top">
                                    <span
                                      className={`inline-flex items-center px-2.5 py-1 rounded-md border text-[11px] font-semibold whitespace-nowrap ${
                                        item.etapa === 'inscrito'
                                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                          : `${theme.tintBg} ${theme.tintBorder} ${theme.tintText}`
                                      }`}
                                    >
                                      {item.etapa === 'inscrito'
                                        ? 'Inscripción completa'
                                        : 'Prospecto'}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3.5 align-top tabular-nums">
                                    <p className="font-semibold text-slate-800">
                                      {uploadedCount}/6 recibidos
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                      {validatedCount} validados
                                      {obsCount > 0 ? ` · ${obsCount} con obs.` : ''}
                                    </p>
                                  </td>
                                  <td className="px-5 py-3.5 align-top text-right">
                                    <div className="inline-flex items-center justify-end gap-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveApplicant(item);
                                          setActiveTab('revision');
                                        }}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs font-bold cursor-pointer whitespace-nowrap`}
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>Ver documentos</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveApplicant(item);
                                          setActiveTab('impresion');
                                        }}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs font-semibold cursor-pointer whitespace-nowrap`}
                                      >
                                        <Printer className="w-3.5 h-3.5 text-amber-300" />
                                        <span>Imprimir</span>
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Cards */}
                      <div className="md:hidden divide-y divide-slate-100">
                        {filteredStaffApplicants.map((item) => {
                          const uploadedCount = REQUIRED_DOCUMENTS.filter(
                            (m) => item.documents[m.key]?.status !== 'pendiente'
                          ).length;
                          const validatedCount = REQUIRED_DOCUMENTS.filter(
                            (m) => item.documents[m.key]?.status === 'validado'
                          ).length;

                          return (
                            <div key={item.id} className="p-4 space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className={`font-mono text-xs font-bold ${theme.secondaryText} tabular-nums`}>
                                  {item.folio}
                                </span>
                                <span className="text-[11px] font-semibold text-slate-600">
                                  {item.etapa === 'inscrito' ? 'Inscripción completa' : 'Prospecto'}
                                </span>
                              </div>
                              <div>
                                <p className={`text-sm font-bold ${theme.primaryText}`}>
                                  {item.nombreCompleto}
                                </p>
                                <p className="text-xs text-slate-600 font-mono tabular-nums">
                                  Tel. {item.telefono} · {uploadedCount}/6 docs · {validatedCount} val.
                                </p>
                              </div>
                              <div className="flex items-center gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveApplicant(item);
                                    setActiveTab('revision');
                                  }}
                                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs font-bold cursor-pointer`}
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Ver documentos</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveApplicant(item);
                                    setActiveTab('impresion');
                                  }}
                                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg ${theme.primaryBg} text-white text-xs font-semibold cursor-pointer`}
                                >
                                  <Printer className="w-3.5 h-3.5 text-amber-300" />
                                  <span>Imprimir</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 1: REGISTRO RÁPIDO DE ASPIRANTE (PROSPECCIÓN) */}
        {activeTab === 'registro' && (() => {
          const effSaltilloPa = applyCampusOverride(CAMPUSES.saltillo, campusOverrides?.saltillo).prepaAbiertaPricing;
          const effRamosPa = applyCampusOverride(CAMPUSES['ramos-arizpe'], campusOverrides?.['ramos-arizpe']).prepaAbiertaPricing;
          const currentPa = campus.prepaAbiertaPricing;
          const fmtMxn = (val: number) =>
            val.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

          return (
          <div className="no-print mt-6 space-y-6">
            {/* Apartado de Preparatoria Abierta (Disponible en Saltillo y Ramos Arizpe) */}
            <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
              <div className={`${theme.primaryBg} text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Nueva Modalidad en Saltillo y Ramos Arizpe
                    </p>
                    <h3 className="text-base sm:text-lg font-bold leading-snug">
                      Preparatoria Abierta · Plantel {campus.label}
                    </h3>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold text-white whitespace-nowrap">
                  <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                  <span>Presencial Sabatina o En Línea</span>
                </span>
              </div>

              <div className="p-6 space-y-5">
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Ahora también ofrecemos <strong>Preparatoria Abierta</strong> en ambas ciudades. Consulta los costos vigentes para <strong>{campus.label}</strong> e inicia tu registro o inscripción directa en modalidad Presencial Sabatina o En Línea:
                </p>

                {/* Active Campus Prepa Abierta Cost Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  <div className={`rounded-xl border ${theme.tintBorder} ${theme.tintBg} p-4 flex flex-col justify-between`}>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Inscripción Presencial
                    </p>
                    <p className={`mt-2 text-2xl font-extrabold font-mono tabular-nums ${theme.primaryText}`}>
                      ${fmtMxn(currentPa.inscripcionPresencial)} <span className="text-xs font-semibold">MXN</span>
                    </p>
                    <p className="mt-1 text-[11px] text-slate-600">
                      Atención y asesoría presencial en plantel {campus.label}.
                    </p>
                  </div>

                  <div className={`rounded-xl border ${theme.tintBorder} ${theme.tintBg} p-4 flex flex-col justify-between`}>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Inscripción En Línea
                    </p>
                    <p className={`mt-2 text-2xl font-extrabold font-mono tabular-nums ${theme.primaryText}`}>
                      ${fmtMxn(currentPa.inscripcionEnLinea)} <span className="text-xs font-semibold">MXN</span>
                    </p>
                    <p className="mt-1 text-[11px] text-slate-600">
                      Acceso digital flexible desde cualquier lugar.
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 flex flex-col justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
                      Colegiatura Prepa Abierta Sabatina
                    </p>
                    <p className={`mt-2 text-2xl font-extrabold font-mono tabular-nums ${theme.primaryText}`}>
                      ${fmtMxn(currentPa.colegiaturaSabatina)} <span className="text-xs font-semibold">MXN</span>
                    </p>
                    <p className="mt-1 text-[11px] text-amber-900/80">
                      Sesiones sabatinas enfocadas en acreditar tus módulos.
                    </p>
                  </div>
                </div>

                {/* Cross-city reference + Direct Prepa Abierta Registration Actions */}
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1 text-xs text-slate-600">
                    <p className={`font-bold ${theme.primaryText}`}>
                      Costos oficiales en ambas ciudades:
                    </p>
                    <p className="tabular-nums">
                      <strong>Saltillo:</strong> Inscripción Presencial ${fmtMxn(effSaltilloPa.inscripcionPresencial)} · En Línea ${fmtMxn(effSaltilloPa.inscripcionEnLinea)} · Colegiatura Sabatina ${fmtMxn(effSaltilloPa.colegiaturaSabatina)}
                    </p>
                    <p className="tabular-nums">
                      <strong>Ramos Arizpe:</strong> Inscripción Presencial ${fmtMxn(effRamosPa.inscripcionPresencial)} · En Línea ${fmtMxn(effRamosPa.inscripcionEnLinea)} · Colegiatura Sabatina ${fmtMxn(effRamosPa.colegiaturaSabatina)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openPrepaAbiertaEnrollment('presencial')}
                      className={`px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap`}
                    >
                      Inscribirme Prepa Abierta Sabatina
                    </button>
                    <button
                      type="button"
                      onClick={() => openPrepaAbiertaEnrollment('en-linea')}
                      className={`px-4 py-2.5 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap`}
                    >
                      Inscribirme Prepa Abierta En Línea
                    </button>
                  </div>
                </div>
              </div>
            </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Main Simplified Prospect Column */}
            <div className="lg:col-span-2 space-y-6">
              {activeApplicant && (
                <div className={`rounded-2xl ${theme.tintBg} border ${theme.tintBorder} p-6 shadow-xs space-y-4`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className={`flex items-center gap-2 ${theme.secondaryText} text-xs font-bold uppercase tracking-wider`}>
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          {activeApplicant.etapa === 'inscrito'
                            ? 'Inscripción registrada'
                            : 'Prospecto registrado'}
                        </span>
                      </div>
                      <h3 className={`mt-1 text-lg font-bold ${theme.primaryText}`}>
                        {activeApplicant.nombreCompleto}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 font-mono tabular-nums">
                        Folio: <strong>{activeApplicant.folio}</strong> · Tel. {activeApplicant.telefono}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openEnrollmentModal()}
                        className={`px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap`}
                      >
                        {activeApplicant.etapa === 'inscrito'
                          ? 'Editar datos de Inscripción'
                          : 'Inscripción'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('revision')}
                        className={`px-4 py-2.5 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap`}
                      >
                        Subir documentos (Foto/PDF)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveApplicant(null);
                          setApplicantToken('');
                          setNombreCompleto('');
                          setTelefono('');
                          setCurp('');
                          setTutorNombre('');
                          setTutorTelefono('');
                          try {
                            sessionStorage.removeItem(SESSION_APPLICANT_KEY);
                          } catch {
                            // Ignore
                          }
                        }}
                        className={`px-3 py-2 rounded-lg text-xs font-medium ${theme.tintText} hover:bg-white/70 cursor-pointer whitespace-nowrap`}
                      >
                        Nuevo registro
                      </button>
                    </div>
                  </div>
                  <p className={`text-xs ${theme.tintText} opacity-90 leading-relaxed border-t ${theme.tintBorder} pt-3`}>
                    Guarda tu folio para retomar tu trámite en cualquier momento. Cuando decidas inscribirte, pulsa el botón <strong>Inscripción</strong> para ingresar tu CURP, modalidad, especialidades y datos de tu tutor.
                  </p>
                </div>
              )}

              <form
                onSubmit={handleQuickRegisterSubmit}
                className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6"
              >
                <div className="border-b border-slate-100 pb-4">
                  <h3 className={`text-lg font-bold ${theme.primaryText}`}>
                    Registro rápido de aspirante
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600">
                    Déjanos tu nombre, teléfono y modalidad (Bachillerato o Preparatoria Abierta) para generar tu folio. Si ya deseas formalizar tu ingreso, pulsa <strong>Inscripción</strong>.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="asp-nombre"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Nombre completo *
                    </label>
                    <input
                      id="asp-nombre"
                      type="text"
                      value={nombreCompleto}
                      onChange={(e) => setNombreCompleto(e.target.value)}
                      placeholder="Nombre(s), apellido paterno y apellido materno"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="asp-tel"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Teléfono de contacto / WhatsApp (10 dígitos) *
                    </label>
                    <input
                      id="asp-tel"
                      type="tel"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="844-000-0000"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono tabular-nums focus:border-slate-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="asp-modalidad"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Programa y modalidad de interés *
                    </label>
                    <select
                      id="asp-modalidad"
                      value={quickModalidad}
                      onChange={(e) => setQuickModalidad(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-slate-600 focus:outline-none"
                    >
                      <option value="Presencial - Matutino">
                        Bachillerato 2 Años · Presencial Matutino
                      </option>
                      <option value="Presencial - Vespertino">
                        Bachillerato 2 Años · Presencial Vespertino
                      </option>
                      <option value="En línea">
                        Bachillerato 2 Años · En línea 24/7
                      </option>
                      <option value="Preparatoria Abierta - Sabatina Presencial">
                        Preparatoria Abierta · Sabatina Presencial
                      </option>
                      <option value="Preparatoria Abierta - En línea">
                        Preparatoria Abierta · En línea
                      </option>
                    </select>
                  </div>
                </div>

                {registerError && (
                  <p className="text-xs sm:text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    {registerError}
                  </p>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Sin examen de admisión · Atención directa por WhatsApp y en plantel.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openEnrollmentModal()}
                      className={`px-5 py-3 rounded-lg border ${theme.primaryBorder} ${theme.primaryText} hover:bg-slate-50 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap`}
                    >
                      Inscripción
                    </button>
                    <button
                      type="submit"
                      disabled={registerLoading}
                      className={`px-6 py-3 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-sm font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap`}
                    >
                      {registerLoading ? 'Guardando...' : 'Registrar datos'}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Sidebar: Lookup Existing Expediente + Requirements Guide */}
            <aside className="space-y-6">
              {/* Lookup Card */}
              <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs">
                <div className={`flex items-center gap-2.5 ${theme.primaryText} mb-2`}>
                  <FolderOpen className="w-5 h-5 text-amber-600" />
                  <h3 className="text-base font-bold">¿Ya te registraste?</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Consulta tu expediente con tu Folio y tu Teléfono de contacto (o CURP) para completar tu inscripción, enviar tus documentos en foto o PDF o imprimirlos.
                </p>

                <form onSubmit={handleLookupSubmit} className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor="lookup-folio"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Folio de aspirante
                    </label>
                    <input
                      id="lookup-folio"
                      type="text"
                      value={lookupFolio}
                      onChange={(e) => setLookupFolio(e.target.value.toUpperCase())}
                      placeholder="ASP-2026-0000"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono uppercase focus:border-slate-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="lookup-contact"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Teléfono de contacto o CURP
                    </label>
                    <input
                      id="lookup-contact"
                      type="text"
                      maxLength={18}
                      value={lookupContact}
                      onChange={(e) => setLookupContact(e.target.value.toUpperCase())}
                      placeholder="8440000000 o CURP"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono uppercase focus:border-slate-600 focus:outline-none"
                    />
                  </div>

                  {lookupError && (
                    <p className="text-xs font-medium text-red-600">{lookupError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={lookupLoading}
                    className={`w-full px-4 py-2.5 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50`}
                  >
                    {lookupLoading ? 'Buscando...' : 'Abrir mi expediente'}
                  </button>
                </form>
              </div>

              {/* Document Checklist Preview */}
              <div className={`rounded-2xl ${theme.primaryBg} text-white p-6 shadow-sm`}>
                <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300">
                  Documentos para enviar (Foto o PDF)
                </h3>
                <ul className={`mt-4 space-y-2.5 text-xs sm:text-sm ${theme.conversionText}`}>
                  {REQUIRED_DOCUMENTS.map((doc) => (
                    <li key={doc.key} className="flex items-start gap-2">
                      <FileText className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                      <span>{doc.title}</span>
                    </li>
                  ))}
                </ul>
                <p className={`mt-4 pt-4 border-t border-white/15 text-xs ${theme.conversionSubText} leading-relaxed`}>
                  Aceptamos fotografías claras tomadas con celular (JPG, PNG, WEBP) o archivos PDF de hasta 10 MB por documento.
                </p>
              </div>
            </aside>
          </div>
          </div>
          );
        })()}

        {/* TAB 2: REVISIÓN DE DOCUMENTACIÓN */}
        {activeTab === 'revision' && (
          <div className="no-print mt-6">
            {!activeApplicant ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-12 text-center shadow-xs">
                <FolderOpen className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className={`mt-3 text-lg font-bold ${theme.primaryText}`}>
                  Selecciona o registra un aspirante primero
                </h3>
                <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                  Regístrate con tu nombre y teléfono en el Paso 1 o consulta un expediente existente con tu Folio y Teléfono (o CURP) para subir y revisar tu documentación en foto o PDF.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  {staffToken && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('admin')}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-sm font-bold cursor-pointer`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Ver lista de aspirantes (Admin)</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab('registro')}
                    className={`px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-sm font-bold cursor-pointer`}
                  >
                    Ir a Registro de Aspirante
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {staffToken && (
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('admin')}
                      className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold ${theme.secondaryText} hover:text-slate-900 cursor-pointer`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Volver a la lista de aspirantes (Administrador)</span>
                    </button>
                  </div>
                )}

                {/* Active Applicant Summary Banner */}
                <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span className={`font-mono font-bold ${theme.secondaryText} tabular-nums`}>
                        Folio: {activeApplicant.folio}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-semibold text-slate-700">
                        {activeApplicant.etapa === 'inscrito' ? 'Inscripción completa' : 'Prospecto'}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        Tel. {activeApplicant.telefono}
                      </span>
                      {activeApplicant.curp && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="font-mono text-slate-600">{activeApplicant.curp}</span>
                        </>
                      )}
                    </div>
                    <h3 className={`text-lg sm:text-xl font-bold ${theme.primaryText}`}>
                      {activeApplicant.nombreCompleto}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {activeApplicant.etapa === 'inscrito'
                        ? `Modalidad: ${activeApplicant.modalidad} · Tutor: ${activeApplicant.tutorNombre} (${activeApplicant.tutorTelefono})`
                        : 'Registro rápido activo. Pulsa Inscripción cuando estés listo para ingresar tus datos completos.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-left md:text-right mr-1">
                      <p className="text-xs font-semibold text-slate-500">
                        Progreso de expediente
                      </p>
                      <p className={`text-sm font-bold ${theme.primaryText} tabular-nums`}>
                        {docStats.uploaded} de 6 enviados · {docStats.validated} validados
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={openEnrollmentModal}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap`}
                    >
                      <span>
                        {activeApplicant.etapa === 'inscrito'
                          ? 'Editar Inscripción'
                          : 'Inscripción'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('impresion')}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap`}
                    >
                      <Printer className="w-4 h-4 text-amber-300" />
                      <span>Ir a Impresión</span>
                    </button>
                  </div>
                </div>

                {uploadError && (
                  <p className="text-xs sm:text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    {uploadError}
                  </p>
                )}

                {/* 6 Required Document Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {REQUIRED_DOCUMENTS.map((meta) => {
                    const doc = activeApplicant.documents[meta.key] || { status: 'pendiente' };
                    const statusInfo = STATUS_META[doc.status];
                    const isUploading = uploadingKey === meta.key;
                    const hasFile = Boolean(doc.storedFile);
                    const isImage = doc.mimeType?.startsWith('image/');

                    return (
                      <div
                        key={meta.key}
                        className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h4 className={`text-base font-bold ${theme.primaryText}`}>
                                {meta.title}
                              </h4>
                              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                                {meta.requirement}
                              </p>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-semibold shrink-0 whitespace-nowrap ${statusInfo.colorClass}`}
                            >
                              <StatusIcon type={statusInfo.icon} />
                              <span>{statusInfo.label}</span>
                            </span>
                          </div>

                          {/* Uploaded File Details */}
                          {hasFile ? (
                            <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className={`w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 ${theme.secondaryText}`}>
                                  {isImage ? (
                                    <ImageIcon className="w-4 h-4" />
                                  ) : (
                                    <FileText className="w-4 h-4" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-slate-800 truncate">
                                    {doc.fileName}
                                  </p>
                                  <p className="text-[11px] text-slate-500 tabular-nums">
                                    {isImage ? 'Fotografía' : 'PDF'} · {formatBytes(doc.fileSize)} ·{' '}
                                    {formatDateEs(doc.uploadedAt)}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  disabled={previewLoading}
                                  onClick={() => handleOpenPreview(meta)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-slate-500 text-xs font-semibold ${theme.primaryText} cursor-pointer`}
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Ver</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveDocument(meta.key)}
                                  aria-label={`Eliminar ${meta.title}`}
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-3 text-xs text-slate-500">
                              {meta.acceptedHint}
                            </div>
                          )}

                          {/* Reviewer Note (Visible to both applicant and staff if set) */}
                          {doc.reviewerNote && !staffToken && (
                            <div className="mt-3 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                              <span className="font-semibold">Observación de Control Escolar:</span>{' '}
                              {doc.reviewerNote}
                            </div>
                          )}
                        </div>

                        {/* Upload Button + Staff Controls */}
                        <div className="pt-3 border-t border-slate-100 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs font-bold transition-colors cursor-pointer`}>
                              <Upload className="w-3.5 h-3.5" />
                              <span>
                                {isUploading
                                  ? 'Enviando archivo...'
                                  : hasFile
                                  ? 'Reemplazar Foto o PDF'
                                  : 'Enviar Foto o PDF'}
                              </span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,application/pdf"
                                disabled={isUploading}
                                className="sr-only"
                                onChange={(e) => {
                                  const f = e.target.files?.[0] || null;
                                  handleDocumentUpload(meta.key, f);
                                  e.target.value = '';
                                }}
                              />
                            </label>

                            {hasFile && (
                              <span className="text-[11px] font-medium text-emerald-700">
                                Archivo listo para revisión
                              </span>
                            )}
                          </div>

                          {/* Staff Review Actions (Control Escolar) */}
                          {staffToken && (
                            <div className="pt-3 border-t border-slate-100 space-y-2 bg-slate-50/70 -mx-5 -mb-5 p-4 rounded-b-2xl">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Dictamen de Control Escolar
                              </p>
                              <input
                                type="text"
                                value={noteDrafts[meta.key] || ''}
                                onChange={(e) =>
                                  setNoteDrafts((prev) => ({
                                    ...prev,
                                    [meta.key]: e.target.value,
                                  }))
                                }
                                placeholder="Observación opcional (ej. Falta reverso legible)"
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-slate-600 focus:outline-none"
                              />
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  disabled={savingReviewKey === meta.key}
                                  onClick={() => handleUpdateReviewStatus(meta.key, 'validado')}
                                  className="px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                                >
                                  Validar
                                </button>
                                <button
                                  type="button"
                                  disabled={savingReviewKey === meta.key}
                                  onClick={() => handleUpdateReviewStatus(meta.key, 'en_revision')}
                                  className="px-2.5 py-1.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                                >
                                  En revisión
                                </button>
                                <button
                                  type="button"
                                  disabled={savingReviewKey === meta.key}
                                  onClick={() => handleUpdateReviewStatus(meta.key, 'observacion')}
                                  className="px-2.5 py-1.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                                >
                                  Marcar observación
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: IMPRESIÓN DE DOCUMENTOS */}
        {activeTab === 'impresion' && (
          <div className="mt-6">
            {!activeApplicant ? (
              <div className="no-print rounded-2xl bg-white border border-slate-200 p-8 sm:p-12 text-center shadow-xs">
                <Printer className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className={`mt-3 text-lg font-bold ${theme.primaryText}`}>
                  No hay expediente seleccionado para imprimir
                </h3>
                <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
                  Registra un aspirante o consulta un folio existente para generar e imprimir la Ficha de Registro y el Acuse de Revisión de Documentación.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('registro')}
                  className={`mt-5 px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-sm font-bold cursor-pointer`}
                >
                  Ir a Registro de Aspirante
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {staffToken && (
                  <div className="no-print flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('admin')}
                      className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold ${theme.secondaryText} hover:text-slate-900 cursor-pointer`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Volver a la lista de aspirantes (Administrador)</span>
                    </button>
                  </div>
                )}

                {/* Print Controls Toolbar (Hidden on paper) */}
                <div className="no-print rounded-2xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPrintMode('completo')}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                          printMode === 'completo'
                            ? `${theme.primaryBg} text-white ${theme.primaryBorder}`
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        Expediente Completo (Ficha + Acuse)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrintMode('ficha')}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                          printMode === 'ficha'
                            ? `${theme.primaryBg} text-white ${theme.primaryBorder}`
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        Solo Ficha de Registro
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrintMode('acuse')}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                          printMode === 'acuse'
                            ? `${theme.primaryBg} text-white ${theme.primaryBorder}`
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        Solo Acuse de Documentos
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={includePhotoAttachments}
                          onChange={(e) => setIncludePhotoAttachments(e.target.checked)}
                          className={`rounded border-slate-300 ${theme.primaryText}`}
                        />
                        <span>Incluir documentos adjuntos (1 página por documento)</span>
                      </label>

                      {activeApplicant.etapa === 'prospecto' && (
                        <button
                          type="button"
                          onClick={openEnrollmentModal}
                          className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border ${theme.primaryBorder} ${theme.primaryText} hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap`}
                        >
                          <span>Completar Inscripción</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={handleDownloadSummaryTxt}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-4 h-4" />
                        <span>Resumen (.txt)</span>
                      </button>

                      <button
                        type="button"
                        disabled={pdfGenerating}
                        onClick={handleDownloadPdf}
                        className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border ${theme.primaryBorder} ${theme.primaryText} hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap`}
                      >
                        <FileText className="w-4 h-4" />
                        <span>{pdfGenerating ? 'Generando...' : 'Descargar PDF'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={pdfGenerating}
                        onClick={handlePrintDocuments}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap`}
                      >
                        <Printer className="w-4 h-4" />
                        <span>{pdfGenerating ? 'Preparando impresión...' : 'Imprimir documentos'}</span>
                      </button>
                    </div>
                  </div>

                  {generatedPdf && (
                    <div className={`rounded-xl ${theme.tintBg} border ${theme.tintBorder} px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
                      <div className={`text-xs ${theme.tintText}`}>
                        <p className="font-bold">
                          PDF oficial listo para imprimir ({generatedPdf.fileName})
                        </p>
                        <p className="opacity-90 mt-0.5">
                          Si la ventana integrada bloquea el cuadro de impresora directa, abre el PDF en una pestaña nueva o usa el archivo descargado para enviarlo a tu impresora.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href={generatedPdf.blobUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs font-semibold transition-colors whitespace-nowrap`}
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                          <span>Abrir PDF e imprimir</span>
                        </a>
                        <a
                          href={generatedPdf.blobUrl}
                          download={generatedPdf.fileName}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border ${theme.tintBorder} hover:bg-slate-50 ${theme.tintText} text-xs font-semibold transition-colors whitespace-nowrap`}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Guardar PDF</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Direct Quick Print / Open Links for Uploaded PDFs */}
                  {REQUIRED_DOCUMENTS.some(
                    (m) => activeApplicant.documents[m.key]?.mimeType === 'application/pdf'
                  ) && (
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-slate-600">
                        Archivos PDF adjuntos (abrir para imprimir):
                      </span>
                      {REQUIRED_DOCUMENTS.map((meta) => {
                        const doc = activeApplicant.documents[meta.key];
                        if (doc?.mimeType !== 'application/pdf') return null;
                        return (
                          <button
                            key={meta.key}
                            type="button"
                            onClick={() => handleOpenPreview(meta)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md ${theme.tintBg} border ${theme.tintBorder} ${theme.secondaryText} font-semibold hover:opacity-80 cursor-pointer`}
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>{meta.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* PRINTABLE OFFICIAL SHEET */}
                <div className="print-sheet bg-white border border-slate-300 rounded-xl shadow-sm p-6 sm:p-10 max-w-4xl mx-auto text-slate-900">
                  {/* Document Header */}
                  <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b-2 ${theme.primaryBorder}`}>
                    <div className="flex items-center gap-4">
                      <SchoolCrest className="w-16 h-18 shrink-0" logoSrc={campus.logo} alt={campus.logoAlt} />
                      <div>
                        <h3 className={`font-display text-lg sm:text-xl font-bold ${theme.primaryText} leading-tight`}>
                          {campus.upperName}
                        </h3>
                        <p className="text-xs font-semibold text-slate-700">
                          {campus.institute
                            ? `${campus.institute} · Incorporado a SEP Coahuila`
                            : 'Incorporado a la SEP Coahuila · Bachillerato en dos años'}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 tabular-nums mt-0.5">
                          {cctsSummary}
                        </p>
                      </div>
                    </div>

                    <div className="text-left sm:text-right border border-slate-300 rounded-lg px-4 py-2 bg-slate-50">
                      <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                        Folio de Aspirante
                      </p>
                      <p className={`font-mono text-base font-bold ${theme.primaryText} tabular-nums`}>
                        {activeApplicant.folio}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        Registro: {formatDateEs(activeApplicant.createdAt)}
                      </p>
                    </div>
                  </div>

                  {/* PART A: FICHA DE REGISTRO */}
                  {(printMode === 'ficha' || printMode === 'completo') && (
                    <div className="mt-6 space-y-5">
                      <div className="flex items-center justify-between">
                        <h4 className={`text-sm font-bold uppercase tracking-wider ${theme.primaryText}`}>
                          Ficha Oficial de Registro de Aspirante
                        </h4>
                        <span className="text-xs font-semibold text-slate-600">
                          {activeApplicant.etapa === 'inscrito'
                            ? activeApplicant.modalidad
                            : 'Prospecto · Modalidad por definir'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs border border-slate-200 rounded-lg p-4">
                        <div>
                          <span className="text-slate-500 block">Nombre del aspirante:</span>
                          <span className="font-bold text-sm text-slate-900">
                            {activeApplicant.nombreCompleto}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">CURP:</span>
                          <span className="font-mono font-bold text-sm text-slate-900">
                            {activeApplicant.curp || 'Pendiente de completar en inscripción'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Fecha de nacimiento:</span>
                          <span className="font-semibold text-slate-800">
                            {activeApplicant.fechaNacimiento || 'No especificada'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Teléfono / WhatsApp:</span>
                          <span className="font-mono font-semibold text-slate-800 tabular-nums">
                            {activeApplicant.telefono}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Secundaria de procedencia:</span>
                          <span className="font-semibold text-slate-800">
                            {activeApplicant.secundariaProcedencia || 'No especificada'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Promedio / Correo:</span>
                          <span className="font-semibold text-slate-800">
                            {activeApplicant.promedioSecundaria || '—'} ·{' '}
                            {activeApplicant.correo || 'Sin correo'}
                          </span>
                        </div>
                        <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                          <span className="text-slate-500 block">
                            Especialidades técnicas seleccionadas (hasta 4 de {campus.specialties.length}):
                          </span>
                          <span className="font-semibold text-slate-900">
                            {activeApplicant.especialidades.length > 0
                              ? activeApplicant.especialidades.join(' · ')
                              : 'Por asignar al inicio del ciclo'}
                          </span>
                        </div>
                        <div className="sm:col-span-2 pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <span className="text-slate-500 block">Madre, padre o tutor:</span>
                            <span className="font-semibold text-slate-900">
                              {activeApplicant.tutorNombre
                                ? `${activeApplicant.tutorNombre} (${activeApplicant.tutorParentesco})`
                                : 'Pendiente en inscripción'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Teléfono de tutor:</span>
                            <span className="font-mono font-semibold text-slate-900 tabular-nums">
                              {activeApplicant.tutorTelefono || 'Pendiente'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Domicilio:</span>
                            <span className="font-semibold text-slate-900">
                              {activeApplicant.domicilio || 'No especificado'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-700 leading-relaxed">
                        <strong>Nota de ingreso:</strong> No se aplica examen de admisión. Todos los alumnos participan en el curso de nivelación durante las primeras tres semanas de agosto. Plantel: {campus.address}.
                      </div>
                    </div>
                  )}

                  {/* PART B: ACUSE DE REVISIÓN DE DOCUMENTACIÓN */}
                  {(printMode === 'acuse' || printMode === 'completo') && (
                    <div
                      className={`mt-7 space-y-4 ${
                        printMode === 'completo' ? 'pt-6 border-t border-dashed border-slate-300' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h4 className={`text-sm font-bold uppercase tracking-wider ${theme.primaryText}`}>
                          Acuse y Revisión de Documentación de Registro
                        </h4>
                        <span className="text-xs font-mono font-semibold text-slate-600 tabular-nums">
                          {docStats.uploaded}/6 archivos · {docStats.validated} validados
                        </span>
                      </div>

                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-100 text-left text-slate-700">
                            <th className="border border-slate-300 px-3 py-2 font-bold">
                              Documento Requerido
                            </th>
                            <th className="border border-slate-300 px-3 py-2 font-bold">
                              Archivo (Foto / PDF)
                            </th>
                            <th className="border border-slate-300 px-3 py-2 font-bold">
                              Estado de Revisión
                            </th>
                            <th className="border border-slate-300 px-3 py-2 font-bold">
                              Observaciones
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {REQUIRED_DOCUMENTS.map((meta) => {
                            const doc = activeApplicant.documents[meta.key] || {
                              status: 'pendiente',
                            };
                            const statusLabel = STATUS_META[doc.status].label;
                            return (
                              <tr key={meta.key}>
                                <td className="border border-slate-300 px-3 py-2 font-semibold text-slate-900">
                                  {meta.title}
                                </td>
                                <td className="border border-slate-300 px-3 py-2 text-slate-700">
                                  {doc.fileName ? (
                                    <span>
                                      {doc.fileName}{' '}
                                      <span className="text-slate-500">
                                        ({doc.mimeType === 'application/pdf' ? 'PDF' : 'Foto'})
                                      </span>
                                    </span>
                                  ) : (
                                    <span className="text-slate-400">Sin archivo adjunto</span>
                                  )}
                                </td>
                                <td className="border border-slate-300 px-3 py-2 font-semibold text-slate-800">
                                  {statusLabel}
                                </td>
                                <td className="border border-slate-300 px-3 py-2 text-slate-600">
                                  {doc.reviewerNote || '—'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Signature Lines */}
                  <div className="mt-10 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center text-xs text-slate-700">
                    <div>
                      <div className="border-t border-slate-400 pt-2 font-semibold">
                        Firma del Aspirante
                      </div>
                      <p className="text-[11px] text-slate-500">{activeApplicant.nombreCompleto}</p>
                    </div>
                    <div>
                      <div className="border-t border-slate-400 pt-2 font-semibold">
                        Madre, Padre o Tutor
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {activeApplicant.tutorNombre || 'Nombre y firma'}
                      </p>
                    </div>
                    <div>
                      <div className="border-t border-slate-400 pt-2 font-semibold">
                        Control Escolar {campus.shortName}
                      </div>
                      <p className="text-[11px] text-slate-500">Sello y validación</p>
                    </div>
                  </div>

                  {/* Individual Document Pages — One Dedicated Page Per Attached Document */}
                  {includePhotoAttachments && printableAttachments.length > 0 && (
                    <div className="mt-10 space-y-8">
                      {printableAttachments.map((att, index) => (
                        <article
                          key={att.key}
                          className="print-break-before print-doc-page border-2 border-slate-200 rounded-xl p-5 sm:p-7 bg-white flex flex-col justify-between"
                        >
                          <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b-2 ${theme.primaryBorder}`}>
                            <div>
                              <p className={`text-[11px] font-bold uppercase tracking-wider ${theme.secondaryText}`}>
                                Documento {index + 1} de {printableAttachments.length} · {campus.shortName}
                              </p>
                              <h4 className={`text-base sm:text-lg font-bold ${theme.primaryText}`}>
                                {att.title}
                              </h4>
                              <p className="text-xs text-slate-600">
                                Aspirante:{' '}
                                <strong className="text-slate-900">
                                  {activeApplicant.nombreCompleto}
                                </strong>{' '}
                                · Folio:{' '}
                                <span className="font-mono font-bold">
                                  {activeApplicant.folio}
                                </span>
                              </p>
                            </div>
                            <div className="text-left sm:text-right text-xs">
                              <span className="inline-block px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 font-semibold text-slate-800">
                                {att.statusLabel}
                              </span>
                              <p className="mt-1 text-[11px] font-mono text-slate-500">
                                {att.fileName}
                              </p>
                            </div>
                          </div>

                          {att.mimeType.startsWith('image/') ? (
                            <div className="flex-1 flex items-center justify-center bg-slate-50/70 border border-slate-200 rounded-lg p-3 min-h-[380px] sm:min-h-[520px]">
                              <img
                                src={att.url}
                                alt={att.title}
                                referrerPolicy="no-referrer"
                                className="w-full max-h-[680px] print:max-h-[215mm] object-contain mx-auto"
                              />
                            </div>
                          ) : (
                            <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 border border-dashed border-slate-300 rounded-lg p-8 text-center min-h-[380px] space-y-3">
                              <FileText className={`w-12 h-12 ${theme.secondaryText}`} />
                              <p className={`text-sm font-bold ${theme.primaryText}`}>
                                Documento PDF adjunto: {att.fileName}
                              </p>
                              <p className="text-xs text-slate-600 max-w-md">
                                Este documento está en formato PDF y se integra automáticamente en su propia página individual al pulsar <strong>Descargar PDF</strong> o <strong>Imprimir documentos</strong>.
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  const meta = REQUIRED_DOCUMENTS.find((m) => m.key === att.key);
                                  if (meta) handleOpenPreview(meta);
                                }}
                                className={`no-print inline-flex items-center gap-1.5 px-4 py-2 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs font-semibold cursor-pointer`}
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Abrir PDF en pantalla</span>
                              </button>
                            </div>
                          )}

                          {att.reviewerNote && (
                            <p className="mt-3 text-xs text-slate-600 border-t border-slate-100 pt-2">
                              <strong>Observación de Control Escolar:</strong> {att.reviewerNote}
                            </p>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Document Viewer Modal (Photo or PDF) */}
      {previewDoc && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Vista previa: ${previewDoc.title}`}
          onClick={handleClosePreview}
        >
          <div
            className="w-full max-w-4xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`${theme.primaryBg} text-white px-5 py-3.5 flex items-center justify-between gap-4`}>
              <div className="min-w-0">
                <p className="text-xs text-amber-300 font-semibold">{previewDoc.title}</p>
                <h4 className="text-sm font-bold truncate">{previewDoc.fileName}</h4>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={previewDoc.objectUrl}
                  download={previewDoc.fileName}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar</span>
                </a>
                <button
                  type="button"
                  onClick={handleClosePreview}
                  aria-label="Cerrar vista previa"
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 p-4 overflow-auto flex items-center justify-center min-h-[60vh]">
              {previewDoc.mimeType === 'application/pdf' ? (
                <iframe
                  src={previewDoc.objectUrl}
                  title={previewDoc.title}
                  className="w-full h-[70vh] rounded-lg bg-white border border-slate-200"
                />
              ) : (
                <img
                  src={previewDoc.objectUrl}
                  alt={previewDoc.title}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[72vh] object-contain rounded-lg shadow-sm bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Detailed Enrollment Modal ("Inscripción") */}
      {showEnrollmentModal && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Formulario detallado de inscripción"
          onClick={() => setShowEnrollmentModal(false)}
        >
          <div
            className="w-full max-w-3xl bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`${theme.primaryBg} text-white px-6 py-4 flex items-center justify-between gap-4`}>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  {activeApplicant ? `Folio ${activeApplicant.folio}` : 'Nuevo Ingreso'}
                </p>
                <h3 className="text-base sm:text-lg font-bold">
                  Formato Detallado de Inscripción
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEnrollmentModal(false)}
                aria-label="Cerrar formulario de inscripción"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleEnrollmentSubmit}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              {/* Personal & School Data */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Datos personales y escolares del aspirante
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="enroll-nombre"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Nombre completo *
                    </label>
                    <input
                      id="enroll-nombre"
                      type="text"
                      value={nombreCompleto}
                      onChange={(e) => setNombreCompleto(e.target.value)}
                      placeholder="Nombre(s), apellido paterno y apellido materno"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B2E26] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-tel"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Teléfono / WhatsApp (10 dígitos) *
                    </label>
                    <input
                      id="enroll-tel"
                      type="tel"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="844-000-0000"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono tabular-nums focus:border-[#0B2E26] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-curp"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      CURP (18 caracteres) *
                    </label>
                    <input
                      id="enroll-curp"
                      type="text"
                      maxLength={18}
                      value={curp}
                      onChange={(e) => setCurp(e.target.value.toUpperCase())}
                      placeholder="AAAA000000HDFXXX00"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono uppercase focus:border-[#0B2E26] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-nacimiento"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Fecha de nacimiento
                    </label>
                    <input
                      id="enroll-nacimiento"
                      type="date"
                      value={fechaNacimiento}
                      onChange={(e) => setFechaNacimiento(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B2E26] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-correo"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Correo electrónico
                    </label>
                    <input
                      id="enroll-correo"
                      type="email"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      placeholder="aspirante@correo.com"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B2E26] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-secundaria"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Secundaria de procedencia
                    </label>
                    <input
                      id="enroll-secundaria"
                      type="text"
                      value={secundariaProcedencia}
                      onChange={(e) => setSecundariaProcedencia(e.target.value)}
                      placeholder="Ej. Secundaria Técnica #4"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B2E26] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-promedio"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Promedio general
                    </label>
                    <input
                      id="enroll-promedio"
                      type="text"
                      value={promedioSecundaria}
                      onChange={(e) => setPromedioSecundaria(e.target.value)}
                      placeholder="Ej. 8.7"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono tabular-nums focus:border-[#0B2E26] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Modality & Specialties */}
              <div className="space-y-4 pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Modalidad y especialidades técnicas
                </h4>
                <div>
                  <label
                    htmlFor="enroll-modalidad"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Programa y modalidad de estudio *
                  </label>
                  <select
                    id="enroll-modalidad"
                    value={modalidad}
                    onChange={(e) => setModalidad(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-[#0B2E26] focus:outline-none"
                  >
                    <option value="Presencial - Matutino">
                      Bachillerato 2 Años · Presencial Turno Matutino (Plantel Centro)
                    </option>
                    <option value="Presencial - Vespertino">
                      Bachillerato 2 Años · Presencial Turno Vespertino (Plantel Centro)
                    </option>
                    <option value="En línea">
                      Bachillerato 2 Años · En línea (Plataforma Educativa 24/7)
                    </option>
                    <option value="Preparatoria Abierta - Sabatina Presencial">
                      Preparatoria Abierta · Sabatina Presencial (Inscripción ${campus.prepaAbiertaPricing.inscripcionPresencial.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / Sabatina ${campus.prepaAbiertaPricing.colegiaturaSabatina.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                    </option>
                    <option value="Preparatoria Abierta - En línea">
                      Preparatoria Abierta · En línea (Inscripción ${campus.prepaAbiertaPricing.inscripcionEnLinea.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / Sabatina ${campus.prepaAbiertaPricing.colegiaturaSabatina.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                    </option>
                  </select>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    Elige hasta 4 especialidades técnicas de tu interés ({selectedSpecialtyIds.length}/4):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {campus.specialties.map((spec) => {
                      const active = selectedSpecialtyIds.includes(spec.id);
                      const disabled = !active && selectedSpecialtyIds.length >= 4;
                      return (
                        <button
                          key={spec.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => onToggleSpecialty(spec.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            active
                              ? `${theme.primaryBg} text-white ${theme.primaryBorder}`
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          {spec.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Tutor & Address */}
              <div className="space-y-4 pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Madre, padre o tutor responsable y domicilio
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="enroll-tutor"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Nombre completo del tutor *
                    </label>
                    <input
                      id="enroll-tutor"
                      type="text"
                      value={tutorNombre}
                      onChange={(e) => setTutorNombre(e.target.value)}
                      placeholder="Nombre completo"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B2E26] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-parentesco"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Parentesco
                    </label>
                    <select
                      id="enroll-parentesco"
                      value={tutorParentesco}
                      onChange={(e) => setTutorParentesco(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-[#0B2E26] focus:outline-none"
                    >
                      <option value="Madre">Madre</option>
                      <option value="Padre">Padre</option>
                      <option value="Madre / Padre">Madre / Padre</option>
                      <option value="Tutor legal">Tutor legal</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-tutor-tel"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Teléfono del tutor (10 dígitos) *
                    </label>
                    <input
                      id="enroll-tutor-tel"
                      type="tel"
                      value={tutorTelefono}
                      onChange={(e) => setTutorTelefono(e.target.value)}
                      placeholder="844-000-0000"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono tabular-nums focus:border-[#0B2E26] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enroll-domicilio"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Domicilio actual (Calle, colonia y ciudad)
                    </label>
                    <input
                      id="enroll-domicilio"
                      type="text"
                      value={domicilio}
                      onChange={(e) => setDomicilio(e.target.value)}
                      placeholder={campus.inquiryPlaceholderDomicilio}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {enrollError && (
                <p className="text-xs sm:text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                  {enrollError}
                </p>
              )}

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEnrollmentModal(false)}
                  className="px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={enrollLoading}
                  className={`px-6 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50`}
                >
                  {enrollLoading ? 'Guardando inscripción...' : 'Guardar datos de inscripción'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
