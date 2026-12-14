import React, { useState, useEffect, useCallback } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  DollarSign,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Headphones,
  Image as ImageIcon,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  Printer,
  RefreshCw,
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
  DEFAULT_ADVISOR_CONTACTS,
  DEFAULT_PAYMENT_CONCEPTS,
  type AdvisorContact,
  type CampusConfig,
  type PaymentConcept,
} from '../campusConfig';
import { buildApplicantPdfBlobUrl } from '../utils/generateApplicantPdf';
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
}) => {
  const { theme } = campus;
  const cctsSummary =
    campus.registrations
      .map((reg) => (reg.rvoe ? `CCT: ${reg.cct} (RVOE ${reg.rvoe})` : `CCT: ${reg.cct}`))
      .join(' · ') + (campus.rvoeNote ? ` · REVOE: ${campus.rvoeNote}` : '');

  const [activeTab, setActiveTab] = useState<'registro' | 'revision' | 'impresion' | 'admin'>(
    'registro'
  );

  // Active applicant & scoped token (for applicant's own session)
  const [activeApplicant, setActiveApplicant] = useState<ApplicantProfile | null>(null);
  const [applicantToken, setApplicantToken] = useState<string>('');

  // Control Escolar / Administrador session kept strictly in React memory
  const [staffToken, setStaffToken] = useState<string>('');
  const [staffConfigured, setStaffConfigured] = useState<boolean>(true);
  const [staffPasscodeInput, setStaffPasscodeInput] = useState<string>('');
  const [staffAuthError, setStaffAuthError] = useState<string>('');
  const [staffAuthLoading, setStaffAuthLoading] = useState<boolean>(false);
  const [staffApplicants, setStaffApplicants] = useState<ApplicantProfile[]>([]);
  const [staffInquiries, setStaffInquiries] = useState<InquiryRecord[]>([]);
  const [staffLoadingList, setStaffLoadingList] = useState<boolean>(false);
  const [staffSearch, setStaffSearch] = useState<string>('');
  const [staffFilter, setStaffFilter] = useState<'todos' | 'prospecto' | 'inscrito' | 'con_docs'>(
    'todos'
  );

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

  // Quick prospect registration fields (only name + phone)
  const [nombreCompleto, setNombreCompleto] = useState('');
  const [telefono, setTelefono] = useState('');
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
  const [printableImages, setPrintableImages] = useState<
    Array<{ key: DocKey; title: string; url: string }>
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

  // Clear stale generated PDF when switching applicant or print settings
  useEffect(() => {
    setGeneratedPdf(null);
  }, [activeApplicant?.id, printMode, includePhotoAttachments]);

  // Load saved applicant session (Folio + Teléfono/CURP lookup) on mount if present
  useEffect(() => {
    fetch('/api/staff/status')
      .then((res) => res.json())
      .then((data) => {
        if (typeof data?.configured === 'boolean') {
          setStaffConfigured(data.configured);
        }
      })
      .catch(() => {});

    try {
      const saved = sessionStorage.getItem(SESSION_APPLICANT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { folio?: string; contact?: string; curp?: string };
        const contactValue = parsed.contact || parsed.curp;
        if (parsed.folio && contactValue) {
          fetch('/api/applicants/lookup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ folio: parsed.folio, contact: contactValue }),
          })
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
              if (data?.applicant && data?.accessToken) {
                setActiveApplicant(data.applicant);
                setApplicantToken(data.accessToken);
              }
            })
            .catch(() => {});
        }
      }
    } catch {
      // Ignore storage failures
    }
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

  // Fetch secure file blob URL
  const fetchAuthorizedFileUrl = useCallback(
    async (applicantId: string, docKey: DocKey): Promise<string> => {
      const headers: Record<string, string> = {};
      if (staffToken) {
        headers.Authorization = `Bearer ${staffToken}`;
      } else if (applicantToken) {
        headers['x-applicant-token'] = applicantToken;
      }
      const res = await fetch(`/api/applicants/${applicantId}/files/${docKey}`, { headers });
      if (!res.ok) {
        throw new Error('No se pudo cargar el archivo adjunto.');
      }
      const blob = await res.blob();
      return URL.createObjectURL(blob);
    },
    [applicantToken, staffToken]
  );

  // Load image attachments for print preview when on Impresión tab
  useEffect(() => {
    let cancelled = false;
    const urlsToRevoke: string[] = [];

    async function loadPrintImages() {
      if (activeTab !== 'impresion' || !activeApplicant || !includePhotoAttachments) {
        setPrintableImages([]);
        return;
      }

      const imageItems: Array<{ key: DocKey; title: string; url: string }> = [];
      for (const meta of REQUIRED_DOCUMENTS) {
        const doc = activeApplicant.documents[meta.key];
        if (doc?.storedFile && doc.mimeType?.startsWith('image/')) {
          try {
            const url = await fetchAuthorizedFileUrl(activeApplicant.id, meta.key);
            if (cancelled) {
              URL.revokeObjectURL(url);
              return;
            }
            urlsToRevoke.push(url);
            imageItems.push({ key: meta.key, title: meta.title, url });
          } catch {
            // Skip unreadable image
          }
        }
      }
      if (!cancelled) {
        setPrintableImages(imageItems);
      }
    }

    loadPrintImages();

    return () => {
      cancelled = true;
      for (const u of urlsToRevoke) {
        URL.revokeObjectURL(u);
      }
    };
  }, [activeTab, activeApplicant, includePhotoAttachments, fetchAuthorizedFileUrl]);

  const handleStaffLogout = useCallback(() => {
    setStaffToken('');
    setStaffApplicants([]);
    setStaffInquiries([]);
    setStaffPasscodeInput('');
    setStaffAuthError('');
    setPricingMessage('');
    setPricingError('');
    setAdvisorsMessage('');
    setAdvisorsError('');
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

  const loadStaffApplicants = async (token: string) => {
    setStaffLoadingList(true);
    try {
      const [appRes, inqRes] = await Promise.all([
        fetch('/api/staff/applicants', {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch('/api/staff/inquiries', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      if (appRes.ok) {
        const data = await appRes.json();
        if (Array.isArray(data.applicants)) {
          setStaffApplicants(data.applicants);
        }
      }
      if (inqRes.ok) {
        const inqData = await inqRes.json();
        if (Array.isArray(inqData.inquiries)) {
          setStaffInquiries(inqData.inquiries);
        }
      }
    } catch {
      // Ignore network issues
    } finally {
      setStaffLoadingList(false);
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: 'pendiente' | 'contactado') => {
    if (!staffToken) return;
    try {
      const res = await fetch(`/api/staff/inquiries/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok && data.inquiry) {
        setStaffInquiries((prev) =>
          prev.map((item) => (item.id === data.inquiry.id ? data.inquiry : item))
        );
      }
    } catch {
      // Ignore network issues
    }
  };

  const openEnrollmentModal = () => {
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
        activeApplicant.modalidad && activeApplicant.modalidad !== 'Por definir'
          ? activeApplicant.modalidad
          : 'Presencial - Matutino'
      );
      setTutorNombre(activeApplicant.tutorNombre || '');
      setTutorParentesco(activeApplicant.tutorParentesco || 'Madre / Padre');
      setTutorTelefono(activeApplicant.tutorTelefono || '');
      setDomicilio(activeApplicant.domicilio || '');
    }
    setShowEnrollmentModal(true);
  };

  // Stage 1: Quick Prospect Registration (Nombre completo + Teléfono)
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
      const res = await fetch('/api/applicants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombreCompleto: nombreCompleto.trim(),
          telefono: cleanedTel,
          especialidades: selectedSpecialtyNames,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRegisterError(data.error || 'No se pudo completar el registro.');
        return;
      }

      setActiveApplicant(data.applicant);
      setApplicantToken(data.accessToken);
      try {
        sessionStorage.setItem(
          SESSION_APPLICANT_KEY,
          JSON.stringify({ folio: data.applicant.folio, contact: data.applicant.telefono })
        );
      } catch {
        // Ignore
      }

      if (staffToken) {
        loadStaffApplicants(staffToken);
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
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (staffToken) {
          headers.Authorization = `Bearer ${staffToken}`;
        } else if (applicantToken) {
          headers['x-applicant-token'] = applicantToken;
        }
        const res = await fetch(`/api/applicants/${activeApplicant.id}/enrollment`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setEnrollError(data.error || 'No se pudo completar la inscripción.');
          return;
        }
        setActiveApplicant(data.applicant);
      } else {
        const res = await fetch('/api/applicants', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setEnrollError(data.error || 'No se pudo completar la inscripción.');
          return;
        }
        setActiveApplicant(data.applicant);
        setApplicantToken(data.accessToken);
        try {
          sessionStorage.setItem(
            SESSION_APPLICANT_KEY,
            JSON.stringify({ folio: data.applicant.folio, contact: data.applicant.telefono })
          );
        } catch {
          // Ignore
        }
      }

      if (staffToken) {
        loadStaffApplicants(staffToken);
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
      setLookupError('Ingresa tu Folio y tu Teléfono de contacto (o CURP).');
      return;
    }

    setLookupLoading(true);
    try {
      const res = await fetch('/api/applicants/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folio: lookupFolio.trim().toUpperCase(),
          contact: lookupContact.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error || 'Expediente no encontrado.');
        return;
      }
      setActiveApplicant(data.applicant);
      setApplicantToken(data.accessToken);
      try {
        sessionStorage.setItem(
          SESSION_APPLICANT_KEY,
          JSON.stringify({ folio: data.applicant.folio, contact: data.applicant.telefono })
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
      const base64Data = await fileToBase64(file);
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (staffToken) {
        headers.Authorization = `Bearer ${staffToken}`;
      } else if (applicantToken) {
        headers['x-applicant-token'] = applicantToken;
      }

      const res = await fetch(`/api/applicants/${activeApplicant.id}/documents/${docKey}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          fileName: file.name,
          mimeType: file.type,
          base64Data,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || 'Error al subir el documento.');
        return;
      }

      setActiveApplicant(data.applicant);
      if (staffToken) {
        setStaffApplicants((prev) =>
          prev.map((a) => (a.id === data.applicant.id ? data.applicant : a))
        );
      }
    } catch {
      setUploadError('No se pudo cargar el documento. Intenta de nuevo.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleRemoveDocument = async (docKey: DocKey) => {
    if (!activeApplicant) return;
    setUploadError('');
    try {
      const headers: Record<string, string> = {};
      if (staffToken) {
        headers.Authorization = `Bearer ${staffToken}`;
      } else if (applicantToken) {
        headers['x-applicant-token'] = applicantToken;
      }
      const res = await fetch(`/api/applicants/${activeApplicant.id}/documents/${docKey}`, {
        method: 'DELETE',
        headers,
      });
      const data = await res.json();
      if (res.ok && data.applicant) {
        setActiveApplicant(data.applicant);
        if (staffToken) {
          setStaffApplicants((prev) =>
            prev.map((a) => (a.id === data.applicant.id ? data.applicant : a))
          );
        }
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
    if (!staffPasscodeInput.trim()) {
      setStaffAuthError('Ingresa una clave de acceso.');
      return;
    }

    setStaffAuthLoading(true);
    try {
      const endpoint = staffConfigured ? '/api/staff/login' : '/api/staff/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: staffPasscodeInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStaffAuthError(data.error || 'No se pudo iniciar sesión.');
        return;
      }
      setStaffToken(data.token);
      setStaffConfigured(true);
      setStaffPasscodeInput('');
      await loadStaffApplicants(data.token);
      setActiveTab('admin');
    } catch {
      setStaffAuthError('Error de conexión con Control Escolar.');
    } finally {
      setStaffAuthLoading(false);
    }
  };

  const handleUpdateReviewStatus = async (docKey: DocKey, status: DocReviewStatus) => {
    if (!activeApplicant || !staffToken) return;
    setSavingReviewKey(docKey);
    try {
      const res = await fetch(
        `/api/staff/applicants/${activeApplicant.id}/documents/${docKey}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${staffToken}`,
          },
          body: JSON.stringify({
            status,
            reviewerNote: noteDrafts[docKey] || '',
          }),
        }
      );
      const data = await res.json();
      if (res.ok && data.applicant) {
        setActiveApplicant(data.applicant);
        setStaffApplicants((prev) =>
          prev.map((a) => (a.id === data.applicant.id ? data.applicant : a))
        );
      }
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
      const res = await fetch('/api/staff/pricing', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify({ concepts: payloadConcepts }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPricingError(data.error || 'No se pudieron guardar los precios.');
        return;
      }
      if (Array.isArray(data.concepts)) {
        onPricingUpdated?.(data.concepts);
      }
      setPricingMessage('Precios actualizados. Ya se reflejan en el botón "Pagar en línea".');
    } catch {
      setPricingError('Error de conexión al guardar los precios.');
    } finally {
      setSavingPricing(false);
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
      const res = await fetch('/api/staff/advisors', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify({ advisors: payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAdvisorsError(data.error || 'No se pudieron guardar los asesores.');
        return;
      }
      if (Array.isArray(data.advisors)) {
        onAdvisorsUpdated?.(data.advisors);
      }
      setAdvisorsMessage(
        'Asesores y teléfonos actualizados. Ya se reflejan en el botón flotante, barra superior y pie de página.'
      );
    } catch {
      setAdvisorsError('Error de conexión al guardar los teléfonos de asesores.');
    } finally {
      setSavingAdvisors(false);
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
      images: includePhotoAttachments
        ? printableImages.map((img) => ({ title: img.title, url: img.url }))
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
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white border border-slate-200 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'registro'}
              onClick={() => setActiveTab('registro')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'registro'
                  ? `${theme.primaryBg} text-white shadow-xs`
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>1. Registro de Aspirante</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'revision'}
              onClick={() => setActiveTab('revision')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'revision'
                  ? `${theme.primaryBg} text-white shadow-xs`
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <ClipboardCheck className="w-4 h-4" />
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
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'impresion'
                  ? `${theme.primaryBg} text-white shadow-xs`
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Printer className="w-4 h-4" />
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
                  {staffConfigured
                    ? 'Ingresa la clave de administrador para consultar la lista completa de prospectos e inscritos, abrir sus documentos (fotos o PDF), validarlos o imprimir sus expedientes.'
                    : 'Aún no hay una clave registrada. Crea por única vez una clave de al menos 6 caracteres para activar tu Panel de Administrador y ver todos los aspirantes.'}
                </p>

                <form onSubmit={handleStaffAuthSubmit} className="mt-5 space-y-3">
                  <div>
                    <label
                      htmlFor="admin-passcode"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      {staffConfigured ? 'Clave de Administrador' : 'Nueva clave de Administrador (mín. 6 caracteres)'}
                    </label>
                    <input
                      id="admin-passcode"
                      type="password"
                      value={staffPasscodeInput}
                      onChange={(e) => setStaffPasscodeInput(e.target.value)}
                      placeholder={staffConfigured ? 'Ingresa tu clave' : 'Mínimo 6 caracteres'}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-600 focus:outline-none"
                    />
                  </div>

                  {staffAuthError && (
                    <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {staffAuthError}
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
                        : staffConfigured
                        ? 'Entrar como Administrador'
                        : 'Crear clave y entrar'}
                    </button>
                  </div>
                </form>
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
                        Sesión de Administrador Activa · Control Escolar
                      </p>
                      <p className={`text-[11px] sm:text-xs ${theme.conversionSubText}`}>
                        Acceso autorizado a la lista de aspirantes, revisión de documentos y precios.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleStaffLogout}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Cerrar sesión (Log out)</span>
                  </button>
                </div>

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
              </div>
            )}
          </div>
        )}

        {/* TAB 1: REGISTRO RÁPIDO DE ASPIRANTE (PROSPECCIÓN) */}
        {activeTab === 'registro' && (
          <div className="no-print mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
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
                        onClick={openEnrollmentModal}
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
                    Solo déjanos tu nombre y teléfono para brindarte información y generar tu folio. Si ya deseas formalizar tu ingreso, pulsa <strong>Inscripción</strong>.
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

                  <div className="sm:col-span-2">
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
                      onClick={openEnrollmentModal}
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
        )}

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
                        <span>Incluir fotos adjuntas en impresión</span>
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

                  {/* Attached Photos Print Appendix */}
                  {includePhotoAttachments && printableImages.length > 0 && (
                    <div className="print-break-before mt-10 pt-6 border-t-2 border-slate-300 space-y-6">
                      <div>
                        <h4 className={`text-sm font-bold uppercase tracking-wider ${theme.primaryText}`}>
                          Anexo de Documentación Fotográfica Adjunta ({activeApplicant.folio})
                        </h4>
                        <p className="text-xs text-slate-500">
                          Imágenes enviadas por el aspirante para cotejo en Control Escolar.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {printableImages.map((imgItem) => (
                          <div
                            key={imgItem.key}
                            className="border border-slate-300 rounded-lg p-3 bg-white break-inside-avoid"
                          >
                            <p className={`text-xs font-bold ${theme.primaryText} mb-2`}>
                              {imgItem.title}
                            </p>
                            <img
                              src={imgItem.url}
                              alt={imgItem.title}
                              referrerPolicy="no-referrer"
                              className="w-full max-h-72 object-contain rounded bg-slate-50"
                            />
                          </div>
                        ))}
                      </div>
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
                    Modalidad de estudio (Plan de dos años) *
                  </label>
                  <select
                    id="enroll-modalidad"
                    value={modalidad}
                    onChange={(e) => setModalidad(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-[#0B2E26] focus:outline-none"
                  >
                    <option value="Presencial - Matutino">
                      Presencial · Turno Matutino (Plantel Centro)
                    </option>
                    <option value="Presencial - Vespertino">
                      Presencial · Turno Vespertino (Plantel Centro)
                    </option>
                    <option value="En línea">
                      En línea · Plataforma Educativa 24/7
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
