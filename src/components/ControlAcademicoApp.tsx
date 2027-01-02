import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  KeyRound,
  LayoutGrid,
  Link2,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { CampusId } from '../campusConfig';
import { auth, googleProvider, mapFirebaseAuthError } from '../firebase';
import {
  extractTextFromAcademicFile,
  extractTextFromCameraImage,
} from '../utils/academicDocExtractor';
import { StaffBulkImportPanel } from './StaffBulkImportPanel';
import { AcademicBitacorasSection } from './AcademicBitacorasSection';
import {
  loadTeacherProfilesMap,
  normalizeSemesterNumber,
} from '../utils/staffBulkImport';
import {
  DEFAULT_BONUS_CONFIG,
  computeBonusForRow,
  exportAcademicComplianceExcel,
  exportAcademicCompliancePdf,
  exportClassPdf,
  exportPlanningPdf,
  type AssignmentComplianceRow,
  type BonusConfig,
} from '../utils/academicExport';
import {
  MOODLE_BASE_URL,
  PERIOD_LABELS,
  WEEKDAY_OPTIONS,
  analyzeClassApi,
  analyzePlanningApi,
  buildComplianceObservation,
  buildComplianceWarning,
  computeVerdictFromScore,
  createAcademicClass,
  createAcademicPlanning,
  deleteAcademicAssignment,
  deleteAcademicClass,
  deleteAcademicPlanning,
  deleteAcademicProgram,
  extractProgramTopicsApi,
  getEffectiveScore,
  getEffectiveVerdict,
  getVerdictMeta,
  isSafeHttpUrl,
  listAcademicAssignments,
  listAcademicBitacoras,
  listAcademicClasses,
  listAcademicPlannings,
  listAcademicPrograms,
  listTeacherUsers,
  provisionTeacherAccount,
  resolveAcademicAuth,
  reviewAcademicClass,
  reviewAcademicPlanning,
  saveAcademicAssignment,
  saveAcademicProgram,
  toggleTeacherActive,
  updateAcademicClassAnalysis,
  updateAcademicClassSubmission,
  updateAcademicPlanningAnalysis,
  updateAcademicPlanningSubmission,
  type AcademicAssignment,
  type AcademicAuthContext,
  type AcademicBitacora,
  type AcademicCampusScope,
  type AcademicClass,
  type AcademicClassSourceType,
  type AcademicPeriodType,
  type AcademicPlanning,
  type AcademicProgram,
  type AcademicReviewStatus,
  type AcademicSourceType,
  type AcademicVerdict,
  type TeacherAccountSummary,
} from '../utils/academicService';

interface ControlAcademicoAppProps {
  defaultCampusId: CampusId;
}

type AdminTabId = 'dashboard' | 'programs' | 'teachers' | 'upload_planning' | 'upload_class' | 'bitacoras' | 'reviews' | 'student';
type TeacherTabId = 'courses' | 'planning' | 'classes' | 'bitacoras';

function campusName(campus: string): string {
  if (campus === 'ramos-arizpe') return 'Ramos Arizpe';
  if (campus === 'ambos') return 'Ambos planteles';
  return 'Saltillo';
}

function todayYmd(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatDateEs(ymd: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return ymd || '-';
  const [y, m, d] = ymd.split('-');
  const months = [
    'ene', 'feb', 'mar', 'abr', 'may', 'jun',
    'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
  ];
  return `${Number(d)} ${months[Number(m) - 1] || m} ${y}`;
}

function monthHeaderFromYmd(ymd: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return 'Sin fecha';
  const [y, m] = ymd.split('-');
  const months = [
    'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
    'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE',
  ];
  return `${months[Number(m) - 1] || m} ${y}`;
}

const SEMESTER_OPTIONS = [
  '1º Semestre',
  '2º Semestre',
  '3º Semestre',
  '4º Semestre',
  '5º Semestre',
  '6º Semestre',
];

function cleanProgramNameFromFile(fileName: string): string {
  return fileName
    .replace(/\.(docx|pdf|txt|md)$/i, '')
    .replace(/\(\d+\)\s*$/g, '')
    .replace(/\b(programa|programas|de\s+estudios|estudios|mccems|dgb|sems|sep|cosac|progresiones|final|version|v\d+|20\d{2}|copia)\b/gi, ' ')
    .replace(/[_-]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function normalizeSemesterLabel(rawNum: number): string {
  const clamped = Math.max(1, Math.min(6, rawNum));
  return `${clamped}º Semestre`;
}

function detectSemesterInText(source: string, allowBareRoman: boolean): string | null {
  if (!source) return null;
  const wordToNum: Array<[RegExp, number]> = [
    [/\b(sexto|sexta|6to|6o|6º|6)\b/i, 6],
    [/\b(quinto|quinta|5to|5o|5º|5)\b/i, 5],
    [/\b(cuarto|cuarta|4to|4o|4º|4)\b/i, 4],
    [/\b(tercero|tercera|tercer|3er|3ro|3o|3º|3)\b/i, 3],
    [/\b(segundo|segunda|2do|2o|2º|2)\b/i, 2],
    [/\b(primero|primera|primer|1er|1ro|1o|1º|1)\b/i, 1],
  ];
  const romanToNum: Array<[RegExp, number]> = [
    [/(^|[\s_-])vi([\s_-]|$)/i, 6],
    [/(^|[\s_-])iv([\s_-]|$)/i, 4],
    [/(^|[\s_-])iii([\s_-]|$)/i, 3],
    [/(^|[\s_-])ii([\s_-]|$)/i, 2],
    [/(^|[\s_-])v([\s_-]|$)/i, 5],
    [/(^|[\s_-])i([\s_-]|$)/i, 1],
  ];

  // Explicit "Semestre: X" or "X Semestre"
  const explicitMatch =
    source.match(/semestre\s*[:.-]?\s*(primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|6to|5to|4to|3er|3ro|2do|1er|1ro|[1-6]º|[1-6]o|[1-6]|vi|iv|iii|ii|v|i)\b/i) ||
    source.match(/\b(primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|6to|5to|4to|3er|3ro|2do|1er|1ro|[1-6]º|[1-6]o|[1-6])\s+semestre\b/i);
  if (explicitMatch?.[1]) {
    const token = explicitMatch[1];
    for (const [rx, num] of wordToNum) {
      if (rx.test(token)) return normalizeSemesterLabel(num);
    }
    for (const [rx, num] of romanToNum) {
      if (rx.test(token)) return normalizeSemesterLabel(num);
    }
  }

  if (allowBareRoman) {
    for (const [rx, num] of romanToNum) {
      if (rx.test(source)) return normalizeSemesterLabel(num);
    }
  }
  return null;
}

function inferSemesterFromFileName(fileName: string): string | null {
  const base = fileName.replace(/\.(docx|pdf|txt|md)$/i, '');
  return detectSemesterInText(base, true);
}

function inferProgramMetadata(
  fileName: string,
  extractedText: string,
  fallbackSemester: string
): { title: string; subject: string; semester: string } {
  const head = extractedText.slice(0, 6000);
  const fileBaseClean = cleanProgramNameFromFile(fileName);
  const rawFileBase = fileName.replace(/\.(docx|pdf|txt|md)$/i, '').replace(/[_-]+/g, ' ').replace(/\s{2,}/g, ' ').trim();

  // 1) Semester: check filename first, then explicit "semestre" mention in cover text
  const semesterFromFile = inferSemesterFromFileName(fileName);
  const semesterFromText = detectSemesterInText(head, false);
  const semester = semesterFromFile || semesterFromText || fallbackSemester || '1º Semestre';

  // 2) Subject: check explicit MCCEMS/SEP labels inside text when filename is generic
  let subjectFromText = '';
  const subjMatch = head.match(
    /(?:unidad\s+de\s+aprendizaje\s+curricular|uac|asignatura|materia)\s*[:\-]\s*([^\n\r]{3,90})/i
  );
  if (subjMatch?.[1]) {
    const cand = subjMatch[1].replace(/[•·|]+.*$/, '').trim();
    if (cand.length >= 3 && cand.length <= 90 && !/^(formaci[oó]n|área|recurso|componente)/i.test(cand)) {
      subjectFromText = cand;
    }
  }

  const subject = (fileBaseClean.length >= 3 ? fileBaseClean : subjectFromText || rawFileBase || fileName).slice(0, 120);
  const title = (subjectFromText && fileBaseClean.length < 4 ? subjectFromText : fileBaseClean || rawFileBase || fileName).slice(0, 180);

  return { title, subject, semester };
}

function semesterSortRank(semester: string): number {
  const m = semester.match(/[1-6]/);
  if (m) return Number(m[0]);
  const lower = semester.toLowerCase();
  if (lower.includes('primer')) return 1;
  if (lower.includes('segund')) return 2;
  if (lower.includes('tercer')) return 3;
  if (lower.includes('cuart')) return 4;
  if (lower.includes('quint')) return 5;
  if (lower.includes('sext')) return 6;
  return 99;
}

function normalizeWaPhone(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

interface AlertWhatsappContact {
  id: string;
  label: string;
  phone: string;
}

function buildWhatsAppAlertUrl(phoneRaw: string, message: string): string {
  const cleanPhone = normalizeWaPhone(phoneRaw);
  const encoded = encodeURIComponent(message);
  return cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export const ControlAcademicoApp: React.FC<ControlAcademicoAppProps> = ({ defaultCampusId }) => {
  // Auth state
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authCtx, setAuthCtx] = useState<AcademicAuthContext | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [loginArea, setLoginArea] = useState<'docente' | 'admin'>('docente');

  // Navigation
  const [adminViewMode, setAdminViewMode] = useState<'admin' | 'teacher'>('admin');
  const [adminTab, setAdminTab] = useState<AdminTabId>('dashboard');
  const [teacherTab, setTeacherTab] = useState<TeacherTabId>('courses');

  // Shared Data
  const [programs, setPrograms] = useState<AcademicProgram[]>([]);
  const [teachers, setTeachers] = useState<TeacherAccountSummary[]>([]);
  const [assignments, setAssignments] = useState<AcademicAssignment[]>([]);
  const [plannings, setPlannings] = useState<AcademicPlanning[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [bitacoras, setBitacoras] = useState<AcademicBitacora[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // Dashboard Filters
  const [filterCampus, setFilterCampus] = useState<string>('todos');
  const [filterTeacher, setFilterTeacher] = useState<string>('todos');
  const [filterGroup, setFilterGroup] = useState<string>('todos');
  const [filterSubject, setFilterSubject] = useState<string>('todos');
  const [filterVerdict, setFilterVerdict] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [showBonusConfig, setShowBonusConfig] = useState(false);
  const [alertWhatsapps, setAlertWhatsapps] = useState<AlertWhatsappContact[]>(() => {
    try {
      const savedList = localStorage.getItem('cbds_academic_alert_whatsapps_v1');
      if (savedList) {
        const parsed = JSON.parse(savedList) as unknown;
        if (Array.isArray(parsed)) {
          return parsed
            .filter(
              (item): item is AlertWhatsappContact =>
                Boolean(item) &&
                typeof item === 'object' &&
                typeof (item as AlertWhatsappContact).phone === 'string' &&
                normalizeWaPhone((item as AlertWhatsappContact).phone).length >= 10
            )
            .map((item, idx) => ({
              id: typeof item.id === 'string' && item.id ? item.id : `wa_${idx}_${Date.now()}`,
              label: typeof item.label === 'string' && item.label.trim() ? item.label.trim() : `Número ${idx + 1}`,
              phone: item.phone.trim(),
            }));
        }
      }
      const legacy = (localStorage.getItem('cbds_academic_alert_whatsapp_v1') || '').trim();
      if (legacy && normalizeWaPhone(legacy).length >= 10) {
        return [{ id: 'wa_legacy_1', label: 'Dirección', phone: legacy }];
      }
    } catch {
      // ignore storage read error
    }
    return [];
  });
  const [newWaLabel, setNewWaLabel] = useState('');
  const [newWaPhone, setNewWaPhone] = useState('');
  const [waPickerModal, setWaPickerModal] = useState<{ title: string; message: string } | null>(null);
  const [bonusConfig, setBonusConfig] = useState<BonusConfig>(() => {
    try {
      const raw = localStorage.getItem('cbds_academic_bonus_config_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BonusConfig>;
        return {
          baseAmount: typeof parsed.baseAmount === 'number' && Number.isFinite(parsed.baseAmount) ? Math.max(0, parsed.baseAmount) : DEFAULT_BONUS_CONFIG.baseAmount,
          fullMinPct: typeof parsed.fullMinPct === 'number' && Number.isFinite(parsed.fullMinPct) ? Math.min(100, Math.max(0, parsed.fullMinPct)) : DEFAULT_BONUS_CONFIG.fullMinPct,
          partialMinPct: typeof parsed.partialMinPct === 'number' && Number.isFinite(parsed.partialMinPct) ? Math.min(100, Math.max(0, parsed.partialMinPct)) : DEFAULT_BONUS_CONFIG.partialMinPct,
          partialPayoutPct: typeof parsed.partialPayoutPct === 'number' && Number.isFinite(parsed.partialPayoutPct) ? Math.min(100, Math.max(0, parsed.partialPayoutPct)) : DEFAULT_BONUS_CONFIG.partialPayoutPct,
          requireOnTimeForFull: typeof parsed.requireOnTimeForFull === 'boolean' ? parsed.requireOnTimeForFull : DEFAULT_BONUS_CONFIG.requireOnTimeForFull,
        };
      }
    } catch {
      // ignore storage read error
    }
    return { ...DEFAULT_BONUS_CONFIG };
  });

  useEffect(() => {
    try {
      localStorage.setItem('cbds_academic_bonus_config_v1', JSON.stringify(bonusConfig));
    } catch {
      // ignore storage write error
    }
  }, [bonusConfig]);

  useEffect(() => {
    try {
      localStorage.setItem('cbds_academic_alert_whatsapps_v1', JSON.stringify(alertWhatsapps));
    } catch {
      // ignore storage write error
    }
  }, [alertWhatsapps]);

  const handleAddAlertWhatsapp = () => {
    const cleanDigits = normalizeWaPhone(newWaPhone);
    if (cleanDigits.length < 10) {
      showToast('error', 'Ingresa un número de WhatsApp válido (10 dígitos).');
      return;
    }
    if (alertWhatsapps.some((c) => normalizeWaPhone(c.phone) === cleanDigits)) {
      showToast('info', 'Ese número ya está en la lista de alertas.');
      return;
    }
    const label = newWaLabel.trim() || `Dirección ${alertWhatsapps.length + 1}`;
    setAlertWhatsapps((prev) => [
      ...prev,
      { id: `wa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, label, phone: newWaPhone.trim() },
    ]);
    setNewWaLabel('');
    setNewWaPhone('');
    showToast('success', `Número agregado: ${label}`);
  };

  const renderWaAlertTrigger = (params: {
    message: string;
    title: string;
    label: string;
    className: string;
    iconClassName?: string;
    tooltip?: string;
  }) => {
    const { message, title, label, className, iconClassName = 'w-3.5 h-3.5', tooltip } = params;
    if (alertWhatsapps.length <= 1) {
      const targetPhone = alertWhatsapps[0]?.phone || '';
      return (
        <a
          href={buildWhatsAppAlertUrl(targetPhone, message)}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
          title={
            tooltip ||
            (alertWhatsapps[0]
              ? `Enviar por WhatsApp a ${alertWhatsapps[0].label} (${alertWhatsapps[0].phone})`
              : 'Abrir WhatsApp con el mensaje listo')
          }
        >
          <MessageCircle className={iconClassName} />
          <span>{label}</span>
        </a>
      );
    }
    return (
      <button
        type="button"
        onClick={() => setWaPickerModal({ title, message })}
        className={`${className} cursor-pointer`}
        title={tooltip || `Elegir destinatario (${alertWhatsapps.length} números guardados)`}
      >
        <MessageCircle className={iconClassName} />
        <span>{label}</span>
      </button>
    );
  };

  // Reviews tab state
  const [reviewFilter, setReviewFilter] = useState<'todas' | 'planeaciones' | 'clases' | 'pendientes' | 'no_cumple'>('todas');
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);
  const [adminDrafts, setAdminDrafts] = useState<
    Record<string, { status: AcademicReviewStatus; scoreText: string; comment: string }>
  >({});

  // Student preview state
  const [studentOption, setStudentOption] = useState<'portal' | 'moodle'>('portal');
  const [selectedStudentCourseId, setSelectedStudentCourseId] = useState<string>('');
  const [readingClass, setReadingClass] = useState<AcademicClass | null>(null);

  // Program form state (Admin)
  const [progEditingId, setProgEditingId] = useState<string | null>(null);
  const [progTitle, setProgTitle] = useState('');
  const [progSubject, setProgSubject] = useState('');
  const [progSemester, setProgSemester] = useState('1º Semestre');
  const [progCycle, setProgCycle] = useState('2026-2027');
  const [progCampus, setProgCampus] = useState<AcademicCampusScope>('ambos');
  const [progSourceName, setProgSourceName] = useState('');
  const [progFileType, setProgFileType] = useState<AcademicSourceType>('manual');
  const [progText, setProgText] = useState('');
  const [progTopics, setProgTopics] = useState<string[]>([]);
  const [progBusy, setProgBusy] = useState(false);
  const [extractingProgFile, setExtractingProgFile] = useState(false);
  const [extractingTopics, setExtractingTopics] = useState(false);
  const [batchAutoTopics, setBatchAutoTopics] = useState(true);
  const [batchSemester, setBatchSemester] = useState<string>('auto');
  const [batchCycle, setBatchCycle] = useState<string>('2026-2027');
  const [batchCampus, setBatchCampus] = useState<AcademicCampusScope>('ambos');
  const [progListSemesterFilter, setProgListSemesterFilter] = useState<string>('todos');
  const [batchBusy, setBatchBusy] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{
    current: number;
    total: number;
    fileName: string;
    results: Array<{ fileName: string; ok: boolean; detail: string }>;
  } | null>(null);
  const progFileRef = useRef<HTMLInputElement>(null);
  const batchProgFileRef = useRef<HTMLInputElement>(null);

  // Teacher & Assignment form state (Admin)
  const [tFullName, setTFullName] = useState('');
  const [tUsername, setTUsername] = useState('');
  const [tEmail, setTEmail] = useState('');
  const [tPassword, setTPassword] = useState('');
  const [tPhone, setTPhone] = useState('');
  const [tCampus, setTCampus] = useState<AcademicCampusScope>(defaultCampusId);
  const [tBusy, setTBusy] = useState(false);

  const [asgEditingId, setAsgEditingId] = useState<string | null>(null);
  const [asgTeacherUid, setAsgTeacherUid] = useState('');
  const [asgProgramId, setAsgProgramId] = useState('');
  const [asgGroup, setAsgGroup] = useState('');
  const [asgSemester, setAsgSemester] = useState('1º Semestre');
  const [asgCampus, setAsgCampus] = useState<CampusId>(defaultCampusId);
  const [asgDays, setAsgDays] = useState<string[]>(['Lun', 'Mié', 'Vie']);
  const [asgWeeklyCount, setAsgWeeklyCount] = useState(3);
  const [asgMoodleName, setAsgMoodleName] = useState('');
  const [asgMoodleUrl, setAsgMoodleUrl] = useState('');
  const [asgBusy, setAsgBusy] = useState(false);

  // Docente upload Planning state
  const [plEditingId, setPlEditingId] = useState<string | null>(null);
  const [plAssignmentId, setPlAssignmentId] = useState('');
  const [plPeriodType, setPlPeriodType] = useState<AcademicPeriodType>('semanal');
  const [plPeriodLabel, setPlPeriodLabel] = useState('');
  const [plDateFrom, setPlDateFrom] = useState(todayYmd());
  const [plDateTo, setPlDateTo] = useState(todayYmd());
  const [plDueDate, setPlDueDate] = useState('');
  const [plSourceName, setPlSourceName] = useState('');
  const [plFileType, setPlFileType] = useState<AcademicSourceType>('manual');
  const [plText, setPlText] = useState('');
  const [plExtracting, setPlExtracting] = useState(false);
  const [plBusy, setPlBusy] = useState(false);
  const [lastPlanningFeedback, setLastPlanningFeedback] = useState<{
    score: number;
    summary: string;
    warning: string | null;
    missingTopics: string[];
    timeNotes: string;
  } | null>(null);
  const plFileRef = useRef<HTMLInputElement>(null);
  const plCamRef = useRef<HTMLInputElement>(null);
  const [plCamBusy, setPlCamBusy] = useState(false);
  const [plCamPct, setPlCamPct] = useState(0);
  const [plPhotos, setPlPhotos] = useState<Array<{ id: string; dataUrl: string; name: string }>>([]);

  // Docente upload Daily Class state
  const [clEditingId, setClEditingId] = useState<string | null>(null);
  const [clAssignmentId, setClAssignmentId] = useState('');
  const [clPlanningId, setClPlanningId] = useState('');
  const [clDate, setClDate] = useState(todayYmd());
  const [clWeekLabel, setClWeekLabel] = useState('');
  const [clTitle, setClTitle] = useState('');
  const [clSourceName, setClSourceName] = useState('');
  const [clFileType, setClFileType] = useState<AcademicClassSourceType>('manual');
  const [clText, setClText] = useState('');
  const [clExternalUrl, setClExternalUrl] = useState('');
  const [clPublishStudent, setClPublishStudent] = useState(true);
  const [clExtracting, setClExtracting] = useState(false);
  const [clBusy, setClBusy] = useState(false);
  const [lastClassFeedback, setLastClassFeedback] = useState<{
    score: number;
    summary: string;
    warning: string | null;
    missingTopics: string[];
  } | null>(null);
  const clFileRef = useRef<HTMLInputElement>(null);
  const clCamRef = useRef<HTMLInputElement>(null);
  const [clCamBusy, setClCamBusy] = useState(false);
  const [clCamPct, setClCamPct] = useState(0);
  const [clPhotos, setClPhotos] = useState<Array<{ id: string; dataUrl: string; name: string }>>([]);

  // Confirm delete modal (never window.confirm)
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'program' | 'assignment' | 'planning' | 'class';
    id: string;
    label: string;
  } | null>(null);

  // Text reader modal for program preview
  const [readingProgram, setReadingProgram] = useState<AcademicProgram | null>(null);

  const showToast = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    setFeedbackBanner({ type, text });
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthError('');
      if (!user) {
        setAuthCtx(null);
        setAuthLoading(false);
        return;
      }
      setAuthLoading(true);
      try {
        const ctx = await resolveAcademicAuth(user);
        setAuthCtx(ctx);
      } catch {
        setAuthCtx(null);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const loadAllData = useCallback(async (ctx: AcademicAuthContext) => {
    if (!ctx.isAdmin && !ctx.isDocente) return;
    setDataLoading(true);
    try {
      const [progs, asgs, plans, clss, bits, tList] = await Promise.all([
        listAcademicPrograms(),
        listAcademicAssignments(ctx.isAdmin, ctx.uid),
        listAcademicPlannings(ctx.isAdmin, ctx.uid),
        listAcademicClasses(ctx.isAdmin, ctx.uid),
        listAcademicBitacoras(ctx.isAdmin, ctx.uid),
        ctx.isAdmin ? listTeacherUsers() : Promise.resolve([]),
      ]);
      setPrograms(progs);
      setAssignments(asgs);
      setPlannings(plans);
      setClasses(clss);
      setBitacoras(bits);
      setTeachers(tList);
      if (asgs.length > 0) {
        setPlAssignmentId((prev) => prev || asgs[0].id);
        setClAssignmentId((prev) => prev || asgs[0].id);
        setSelectedStudentCourseId((prev) => prev || asgs[0].id);
      }
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? 'No se pudieron cargar los registros académicos. Verifica tus permisos.' : 'Error al cargar datos.'
      );
      console.error(err);
    } finally {
      setDataLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (authCtx && (authCtx.isAdmin || authCtx.isDocente)) {
      void loadAllData(authCtx);
    }
  }, [authCtx, loadAllData]);

  // Auto-match planning when docente selects class assignment or date
  useEffect(() => {
    if (!clAssignmentId || !clDate) return;
    const match = plannings.find(
      (p) =>
        p.assignmentId === clAssignmentId &&
        p.dateFrom <= clDate &&
        p.dateTo >= clDate
    );
    if (match) {
      setClPlanningId(match.id);
    } else {
      const latestForAsg = plannings.find((p) => p.assignmentId === clAssignmentId);
      setClPlanningId(latestForAsg?.id || '');
    }
  }, [clAssignmentId, clDate, plannings]);

  // Prefill Moodle URL if assignment has one
  useEffect(() => {
    const asg = assignments.find((a) => a.id === clAssignmentId);
    if (asg?.moodleCourseUrl && !clExternalUrl) {
      setClExternalUrl(asg.moodleCourseUrl);
    }
  }, [clAssignmentId, assignments, clExternalUrl]);

  // Maps
  const programMap = useMemo(() => {
    const map = new Map<string, AcademicProgram>();
    programs.forEach((p) => map.set(p.id, p));
    return map;
  }, [programs]);

  const assignmentMap = useMemo(() => {
    const map = new Map<string, AcademicAssignment>();
    assignments.forEach((a) => map.set(a.id, a));
    return map;
  }, [assignments]);

  // Build compliance matrix rows
  const complianceRows = useMemo<AssignmentComplianceRow[]>(() => {
    return assignments.map((asg) => {
      const asgPlans = plannings.filter((p) => p.assignmentId === asg.id);
      const asgClasses = classes.filter((c) => c.assignmentId === asg.id);

      const planScores = asgPlans
        .map((p) => getEffectiveScore(p))
        .filter((s) => s >= 0);
      const classScores = asgClasses
        .map((c) => getEffectiveScore(c))
        .filter((s) => s >= 0);

      const planningAvgScore =
        planScores.length > 0
          ? Math.round(planScores.reduce((a, b) => a + b, 0) / planScores.length)
          : -1;
      const classAvgScore =
        classScores.length > 0
          ? Math.round(classScores.reduce((a, b) => a + b, 0) / classScores.length)
          : -1;

      const totalSubs = asgPlans.length + asgClasses.length;
      const onTimeSubs =
        asgPlans.filter((p) => p.submittedOnTime).length +
        asgClasses.filter((c) => c.submittedOnTime).length;
      const onTimePct = totalSubs > 0 ? Math.round((onTimeSubs / totalSubs) * 100) : -1;

      const allScores = [...planScores, ...classScores];
      const overallScore =
        allScores.length > 0
          ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length)
          : -1;

      const baseRow: Omit<AssignmentComplianceRow, 'bonus'> = {
        assignment: asg,
        programTitle: programMap.get(asg.programId)?.title || 'Sin programa',
        planningCount: asgPlans.length,
        planningAvgScore,
        classCount: asgClasses.length,
        classAvgScore,
        onTimePct,
        overallScore,
        overallVerdict: computeVerdictFromScore(overallScore),
      };
      return {
        ...baseRow,
        bonus: computeBonusForRow(baseRow, bonusConfig),
      };
    });
  }, [assignments, plannings, classes, programMap, bonusConfig]);

  const filterOptions = useMemo(() => {
    const teacherNames = Array.from(new Set(assignments.map((a) => a.teacherName))).sort();
    const groups = Array.from(new Set(assignments.map((a) => a.groupName))).sort();
    const subjects = Array.from(new Set(assignments.map((a) => a.subject))).sort();
    return { teacherNames, groups, subjects };
  }, [assignments]);

  const filteredComplianceRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complianceRows.filter((r) => {
      if (filterCampus !== 'todos' && r.assignment.campus !== filterCampus) return false;
      if (filterTeacher !== 'todos' && r.assignment.teacherName !== filterTeacher) return false;
      if (filterGroup !== 'todos' && r.assignment.groupName !== filterGroup) return false;
      if (filterSubject !== 'todos' && r.assignment.subject !== filterSubject) return false;
      if (filterVerdict !== 'todos' && r.overallVerdict !== filterVerdict) return false;
      if (q) {
        const hay = `${r.assignment.teacherName} ${r.assignment.groupName} ${r.assignment.subject} ${r.assignment.moodleCourseName} ${r.programTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [complianceRows, filterCampus, filterTeacher, filterGroup, filterSubject, filterVerdict, searchQuery]);

  const kpis = useMemo(() => {
    const validPlanScores = filteredComplianceRows
      .map((r) => r.planningAvgScore)
      .filter((s) => s >= 0);
    const validClassScores = filteredComplianceRows
      .map((r) => r.classAvgScore)
      .filter((s) => s >= 0);
    const validOnTime = filteredComplianceRows
      .map((r) => r.onTimePct)
      .filter((s) => s >= 0);

    return {
      avgPlanning:
        validPlanScores.length > 0
          ? Math.round(validPlanScores.reduce((a, b) => a + b, 0) / validPlanScores.length)
          : -1,
      avgClass:
        validClassScores.length > 0
          ? Math.round(validClassScores.reduce((a, b) => a + b, 0) / validClassScores.length)
          : -1,
      greenCount: filteredComplianceRows.filter((r) => r.overallVerdict === 'cumple').length,
      yellowCount: filteredComplianceRows.filter((r) => r.overallVerdict === 'parcial').length,
      redCount: filteredComplianceRows.filter((r) => r.overallVerdict === 'no_cumple').length,
      onTimePct:
        validOnTime.length > 0
          ? Math.round(validOnTime.reduce((a, b) => a + b, 0) / validOnTime.length)
          : -1,
    };
  }, [filteredComplianceRows]);

  const currentFilterLabel = useMemo(() => {
    const parts: string[] = [];
    if (filterCampus !== 'todos') parts.push(campusName(filterCampus));
    if (filterGroup !== 'todos') parts.push(`Grupo ${filterGroup}`);
    if (filterSubject !== 'todos') parts.push(filterSubject);
    if (filterTeacher !== 'todos') parts.push(filterTeacher);
    if (filterVerdict !== 'todos') parts.push(getVerdictMeta(filterVerdict as AcademicVerdict).shortLabel);
    return parts.length > 0 ? parts.join(' · ') : 'Todos los grupos y docentes';
  }, [filterCampus, filterGroup, filterSubject, filterTeacher, filterVerdict]);

  // Unified review list
  type ReviewItem =
    | { kind: 'planning'; id: string; date: string; data: AcademicPlanning }
    | { kind: 'class'; id: string; date: string; data: AcademicClass };

  const reviewItems = useMemo<ReviewItem[]>(() => {
    const list: ReviewItem[] = [
      ...plannings.map((p) => ({
        kind: 'planning' as const,
        id: `p_${p.id}`,
        date: p.createdAt,
        data: p,
      })),
      ...classes.map((c) => ({
        kind: 'class' as const,
        id: `c_${c.id}`,
        date: c.classDate + 'T12:00:00',
        data: c,
      })),
    ].sort((a, b) => b.date.localeCompare(a.date));

    return list.filter((item) => {
      if (reviewFilter === 'planeaciones' && item.kind !== 'planning') return false;
      if (reviewFilter === 'clases' && item.kind !== 'class') return false;
      const verdict = getEffectiveVerdict(item.data);
      if (reviewFilter === 'pendientes' && verdict !== 'pendiente') return false;
      if (reviewFilter === 'no_cumple' && verdict !== 'no_cumple') return false;
      return true;
    });
  }, [plannings, classes, reviewFilter]);

  // =========================================================================
  // Auth Handlers
  // =========================================================================

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      await signInWithEmailAndPassword(auth, loginEmail.trim(), loginPassword);
      setLoginPassword('');
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!loginEmail.trim()) {
      setAuthError('Escribe tu correo arriba para enviarte el enlace de recuperación.');
      return;
    }
    setAuthError('');
    setAuthBusy(true);
    try {
      await sendPasswordResetEmail(auth, loginEmail.trim());
      setAuthNotice('Enviamos un enlace de recuperación a tu correo electrónico.');
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!firebaseUser) return;
    setAuthBusy(true);
    try {
      await sendEmailVerification(firebaseUser);
      setAuthNotice('Correo de verificación reenviado. Revisa tu bandeja o spam.');
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!firebaseUser) return;
    setAuthBusy(true);
    try {
      await firebaseUser.reload();
      if (auth.currentUser) {
        const ctx = await resolveAcademicAuth(auth.currentUser);
        setAuthCtx(ctx);
        if (!auth.currentUser.emailVerified) {
          setAuthError('Tu correo aún no aparece verificado. Abre el enlace recibido e intenta de nuevo.');
        }
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setAuthCtx(null);
    setPrograms([]);
    setAssignments([]);
    setPlannings([]);
    setClasses([]);
    setTeachers([]);
  };

  // =========================================================================
  // Program Handlers (Admin)
  // =========================================================================

  const resetProgramForm = () => {
    setProgEditingId(null);
    setProgTitle('');
    setProgSubject('');
    setProgSemester('1º Semestre');
    setProgCycle('2026-2027');
    setProgCampus('ambos');
    setProgSourceName('');
    setProgFileType('manual');
    setProgText('');
    setProgTopics([]);
  };

  const handleProgramFileUpload = async (file: File | undefined) => {
    if (!file) return;
    setExtractingProgFile(true);
    try {
      const extracted = await extractTextFromAcademicFile(file);
      const inferred = inferProgramMetadata(
        extracted.fileName,
        extracted.text,
        progSemester.trim() || '1º Semestre'
      );
      setProgSourceName(extracted.fileName);
      setProgFileType(extracted.fileType);
      setProgText(extracted.text);
      if (!progTitle.trim()) {
        setProgTitle(inferred.title);
      }
      if (!progSubject.trim()) {
        setProgSubject(inferred.subject);
      }
      setProgSemester(inferred.semester);
      showToast(
        'success',
        `Texto extraído de "${extracted.fileName}" (${inferred.semester} · ${extracted.text.length.toLocaleString('es-MX')} caracteres).`
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'No se pudo leer el archivo.');
    } finally {
      setExtractingProgFile(false);
      if (progFileRef.current) progFileRef.current.value = '';
    }
  };

  const handleBatchProgramsUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || !authCtx) return;
    const files = Array.from(fileList);
    setBatchBusy(true);
    const results: Array<{ fileName: string; ok: boolean; detail: string }> = [];
    setBatchProgress({ current: 0, total: files.length, fileName: '', results: [] });

    let okCount = 0;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setBatchProgress({
        current: i + 1,
        total: files.length,
        fileName: file.name,
        results: [...results],
      });

      try {
        const extracted = await extractTextFromAcademicFile(file);
        const inferred = inferProgramMetadata(
          extracted.fileName,
          extracted.text,
          progSemester.trim() || '1º Semestre'
        );
        const title = inferred.title;
        const subject = inferred.subject;
        const resolvedSemester =
          batchSemester === 'auto' ? inferred.semester : batchSemester;

        let topicsSummary: string[] = [];
        if (batchAutoTopics && extracted.text.length >= 20) {
          try {
            topicsSummary = await extractProgramTopicsApi({
              programText: extracted.text,
              subject,
            });
          } catch {
            topicsSummary = [];
          }
        }

        await saveAcademicProgram({
          title,
          subject,
          semester: resolvedSemester,
          cycle: batchCycle.trim() || '2026-2027',
          campus: batchCampus,
          sourceFileName: extracted.fileName,
          fileType: extracted.fileType,
          extractedText: extracted.text,
          topicsSummary,
          updatedByUid: authCtx.uid,
          updatedByName: authCtx.fullName,
        });

        okCount++;
        results.push({
          fileName: file.name,
          ok: true,
          detail:
            topicsSummary.length > 0
              ? `${subject} · ${resolvedSemester} (${topicsSummary.length} temas)`
              : `${subject} · ${resolvedSemester}`,
        });
      } catch (err) {
        results.push({
          fileName: file.name,
          ok: false,
          detail: err instanceof Error ? err.message : 'Error al procesar',
        });
      }

      setBatchProgress({
        current: i + 1,
        total: files.length,
        fileName: file.name,
        results: [...results],
      });
    }

    setBatchBusy(false);
    if (batchProgFileRef.current) batchProgFileRef.current.value = '';
    await loadAllData(authCtx);
    showToast(
      okCount === files.length ? 'success' : okCount > 0 ? 'info' : 'error',
      `Subida múltiple finalizada: ${okCount} de ${files.length} programa(s) guardados.`
    );
  };

  const handleExtractTopics = async () => {
    if (progText.trim().length < 20) {
      showToast('error', 'Primero sube un Word/PDF o pega el texto del programa de estudios.');
      return;
    }
    setExtractingTopics(true);
    try {
      const topics = await extractProgramTopicsApi({
        programText: progText,
        subject: progSubject || progTitle,
      });
      setProgTopics(topics);
      showToast('success', `Se detectaron ${topics.length} temas/progresiones principales.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'No se pudieron extraer los temas.');
    } finally {
      setExtractingTopics(false);
    }
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authCtx) return;
    if (progTitle.trim().length < 2 || progSubject.trim().length < 2 || progText.trim().length < 10) {
      showToast('error', 'Completa título, materia y el texto del programa de estudios.');
      return;
    }
    setProgBusy(true);
    try {
      await saveAcademicProgram({
        id: progEditingId || undefined,
        title: progTitle.trim(),
        subject: progSubject.trim(),
        semester: progSemester.trim(),
        cycle: progCycle.trim(),
        campus: progCampus,
        sourceFileName: progSourceName || 'Captura manual',
        fileType: progFileType,
        extractedText: progText.trim(),
        topicsSummary: progTopics,
        updatedByUid: authCtx.uid,
        updatedByName: authCtx.fullName,
      });
      showToast('success', progEditingId ? 'Programa actualizado.' : 'Programa oficial guardado.');
      resetProgramForm();
      await loadAllData(authCtx);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'No se pudo guardar el programa.');
    } finally {
      setProgBusy(false);
    }
  };

  // =========================================================================
  // Teacher & Assignment Handlers (Admin)
  // =========================================================================

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authCtx) return;
    if (tFullName.trim().length < 2 || !tEmail.includes('@') || tPassword.length < 6) {
      showToast('error', 'Ingresa nombre completo, correo válido y contraseña de al menos 6 caracteres.');
      return;
    }
    setTBusy(true);
    try {
      const created = await provisionTeacherAccount({
        fullName: tFullName.trim(),
        username: tUsername.trim(),
        email: tEmail.trim(),
        password: tPassword,
        campus: tCampus,
        phone: tPhone.trim(),
      });
      setTFullName('');
      setTUsername('');
      setTEmail('');
      setTPassword('');
      setTPhone('');
      setAsgTeacherUid(created.uid);
      showToast(
        'success',
        `Docente "${created.fullName}" creado. Pídele confirmar el enlace enviado a ${created.email} antes de su primer ingreso.`
      );
      await loadAllData(authCtx);
    } catch (err) {
      showToast('error', mapFirebaseAuthError(err).message);
    } finally {
      setTBusy(false);
    }
  };

  const resetAssignmentForm = () => {
    setAsgEditingId(null);
    setAsgGroup('');
    setAsgSemester('1º Semestre');
    setAsgDays(['Lun', 'Mié', 'Vie']);
    setAsgWeeklyCount(3);
    setAsgMoodleName('');
    setAsgMoodleUrl('');
  };

  const handleSaveAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authCtx) return;
    const teacher = teachers.find((t) => t.uid === asgTeacherUid);
    const program = programs.find((p) => p.id === asgProgramId);
    if (!teacher || !program || !asgGroup.trim()) {
      showToast('error', 'Selecciona docente, programa oficial y escribe el grupo.');
      return;
    }
    if (asgMoodleUrl.trim() && !isSafeHttpUrl(asgMoodleUrl.trim())) {
      showToast('error', 'El enlace de Moodle debe comenzar con https:// o http://');
      return;
    }
    setAsgBusy(true);
    try {
      await saveAcademicAssignment({
        id: asgEditingId || undefined,
        teacherUid: teacher.uid,
        teacherName: teacher.fullName,
        teacherEmail: teacher.email,
        programId: program.id,
        subject: program.subject,
        groupName: asgGroup.trim(),
        semester: asgSemester.trim() || program.semester,
        campus: asgCampus,
        scheduleDays: asgDays,
        expectedWeeklyClasses: asgWeeklyCount,
        moodleCourseName: asgMoodleName.trim(),
        moodleCourseUrl: asgMoodleUrl.trim(),
        active: true,
        createdByUid: authCtx.uid,
      });
      showToast('success', asgEditingId ? 'Asignación actualizada.' : 'Grupo asignado al docente.');
      resetAssignmentForm();
      await loadAllData(authCtx);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'No se pudo guardar la asignación.');
    } finally {
      setAsgBusy(false);
    }
  };

  // =========================================================================
  // AI Analysis Triggers (Shared Admin & Docente)
  // =========================================================================

  const runPlanningAnalysis = async (plan: AcademicPlanning) => {
    const program = programMap.get(plan.programId);
    if (!program) {
      showToast('error', 'No se encontró el programa oficial vinculado a esta planeación.');
      return;
    }
    setAnalyzingId(`p_${plan.id}`);
    const asg = assignmentMap.get(plan.assignmentId);
    try {
      const result = await analyzePlanningApi({
        programText: program.extractedText,
        planningText: plan.extractedText,
        subject: plan.subject,
        periodType: plan.periodType,
        periodLabel: plan.periodLabel,
        dateFrom: plan.dateFrom,
        dateTo: plan.dateTo,
        expectedWeeklyClasses: asg?.expectedWeeklyClasses || 0,
        scheduleDays: asg?.scheduleDays || [],
        topicsSummary: program.topicsSummary,
      });
      await updateAcademicPlanningAnalysis(plan.id, result);
      if (authCtx) await loadAllData(authCtx);
      const warn = buildComplianceWarning('planning', result.score, 85, {
        missingTopics: result.missingTopics,
        timeNotes: result.outOfOrderNotes,
        hasExercises: result.hasExercises,
        hasActivities: result.hasActivities,
      });
      showToast(
        warn ? 'info' : 'success',
        warn ||
          buildComplianceObservation('planning', result.score, {
            missingTopics: result.missingTopics,
            timeNotes: result.outOfOrderNotes,
            hasExercises: result.hasExercises,
            hasActivities: result.hasActivities,
          })
      );
      setExpandedReviewId(`p_${plan.id}`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Error al analizar la planeación.');
    } finally {
      setAnalyzingId(null);
    }
  };

  const runClassAnalysis = async (cls: AcademicClass) => {
    const linkedPlan = plannings.find((p) => p.id === cls.planningId);
    const program = programMap.get(cls.programId);
    if (!linkedPlan && !program) {
      showToast('error', 'Vincula primero una planeación o programa para analizar la clase.');
      return;
    }
    setAnalyzingId(`c_${cls.id}`);
    try {
      const result = await analyzeClassApi({
        classText: cls.extractedText,
        planningText: linkedPlan?.extractedText || '',
        programText: program?.extractedText || '',
        subject: cls.subject,
        classDate: cls.classDate,
        title: cls.title,
      });
      await updateAcademicClassAnalysis(cls.id, result);
      if (authCtx) await loadAllData(authCtx);
      const warn = buildComplianceWarning('class', result.score, 85, {
        missingTopics: result.missingTopics,
        hasExercises: result.hasExercises,
        hasActivities: result.hasActivities,
      });
      showToast(
        warn ? 'info' : 'success',
        warn ||
          buildComplianceObservation('class', result.score, {
            missingTopics: result.missingTopics,
            hasExercises: result.hasExercises,
            hasActivities: result.hasActivities,
          })
      );
      setExpandedReviewId(`c_${cls.id}`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Error al analizar la clase diaria.');
    } finally {
      setAnalyzingId(null);
    }
  };

  const handleSaveAdminReview = async (item: ReviewItem) => {
    const draft = adminDrafts[item.id];
    if (!draft || !authCtx) return;
    const rawNum = draft.scoreText.trim();
    const override =
      rawNum === ''
        ? -1
        : Math.max(0, Math.min(100, Math.round(Number(rawNum) || 0)));

    try {
      if (item.kind === 'planning') {
        await reviewAcademicPlanning(item.data.id, {
          status: draft.status,
          adminScoreOverride: override,
          adminComment: draft.comment,
        });
      } else {
        await reviewAcademicClass(item.data.id, {
          status: draft.status,
          adminScoreOverride: override,
          adminComment: draft.comment,
        });
      }
      showToast('success', 'Dictamen de Dirección guardado.');
      await loadAllData(authCtx);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'No se pudo guardar el dictamen.');
    }
  };

  // =========================================================================
  // Docente Upload Handlers
  // =========================================================================

  const handlePlanningFile = async (file: File | undefined) => {
    if (!file) return;
    setPlExtracting(true);
    try {
      const res = await extractTextFromAcademicFile(file);
      setPlSourceName(res.fileName);
      setPlFileType(res.fileType);
      setPlText(res.text);
      if (!plPeriodLabel.trim()) {
        setPlPeriodLabel(res.fileName.replace(/\.(docx|pdf|txt|md)$/i, '').replace(/[_-]+/g, ' ').slice(0, 80));
      }
      showToast('success', `Archivo leído: ${res.fileName}`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'No se pudo leer el archivo.');
    } finally {
      setPlExtracting(false);
      if (plFileRef.current) plFileRef.current.value = '';
    }
  };

  const handlePlanningCamera = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setPlCamBusy(true);
    setPlCamPct(0);
    let addedCount = 0;
    try {
      for (const file of files) {
        const res = await extractTextFromCameraImage(file, (pct) => setPlCamPct(pct));
        const photoId = `plp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        setPlPhotos((prev) => {
          const next = [...prev, { id: photoId, dataUrl: res.previewDataUrl, name: res.fileName }];
          setPlSourceName(`Foto cámara (${next.length} ${next.length === 1 ? 'pág.' : 'págs.'})`);
          return next;
        });
        setPlFileType('txt');
        if (res.text) {
          setPlText((prev) => {
            const pageNum = plPhotos.length + addedCount + 1;
            const prefix = prev.trim() ? `\n\n--- Página ${pageNum} (foto) ---\n` : '';
            return `${prev.trim()}${prefix}${res.text}`;
          });
        }
        addedCount++;
      }
      if (!plPeriodLabel.trim()) {
        setPlPeriodLabel(`Planeación ${PERIOD_LABELS[plPeriodType]} ${formatDateEs(plDateFrom)}`);
      }
      showToast(
        'success',
        `${addedCount} ${addedCount === 1 ? 'foto agregada' : 'fotos agregadas'}. Revisa el texto extraído antes de enviar.`
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'No se pudo procesar la foto.');
    } finally {
      setPlCamBusy(false);
      setPlCamPct(0);
      if (plCamRef.current) plCamRef.current.value = '';
    }
  };

  const handleSubmitPlanning = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authCtx) return;
    const asg = assignmentMap.get(plAssignmentId);
    if (!asg) {
      showToast('error', 'Selecciona el grupo y materia.');
      return;
    }
    if (plText.trim().length < 20) {
      showToast('error', 'Sube un archivo Word/PDF o pega el contenido de tu planeación.');
      return;
    }
    setPlBusy(true);
    setLastPlanningFeedback(null);
    try {
      let targetId = plEditingId || '';
      if (plEditingId) {
        await updateAcademicPlanningSubmission(plEditingId, {
          periodType: plPeriodType,
          periodLabel: plPeriodLabel.trim() || PERIOD_LABELS[plPeriodType],
          dateFrom: plDateFrom,
          dateTo: plDateTo,
          dueDate: plDueDate,
          sourceFileName: plSourceName || 'Captura directa',
          fileType: plFileType,
          extractedText: plText.trim(),
        });
      } else {
        targetId = await createAcademicPlanning({
          assignment: asg,
          periodType: plPeriodType,
          periodLabel: plPeriodLabel.trim() || PERIOD_LABELS[plPeriodType],
          dateFrom: plDateFrom,
          dateTo: plDateTo,
          dueDate: plDueDate,
          sourceFileName: plSourceName || 'Captura directa',
          fileType: plFileType,
          extractedText: plText.trim(),
        });
      }

      const program = programMap.get(asg.programId);
      if (program) {
        try {
          const result = await analyzePlanningApi({
            programText: program.extractedText,
            planningText: plText.trim(),
            subject: asg.subject,
            periodType: plPeriodType,
            periodLabel: plPeriodLabel.trim() || PERIOD_LABELS[plPeriodType],
            dateFrom: plDateFrom,
            dateTo: plDateTo,
            expectedWeeklyClasses: asg.expectedWeeklyClasses,
            scheduleDays: asg.scheduleDays,
            topicsSummary: program.topicsSummary,
          });
          await updateAcademicPlanningAnalysis(targetId, result);
          const plDetails = {
            missingTopics: result.missingTopics,
            timeNotes: result.outOfOrderNotes,
            hasExercises: result.hasExercises,
            hasActivities: result.hasActivities,
          };
          const warning = buildComplianceWarning('planning', result.score, 85, plDetails);
          setLastPlanningFeedback({
            score: result.score,
            summary: result.summary,
            warning,
            missingTopics: result.missingTopics,
            timeNotes: result.outOfOrderNotes,
          });
          showToast(
            warning ? 'info' : 'success',
            warning || buildComplianceObservation('planning', result.score, plDetails)
          );
        } catch {
          setLastPlanningFeedback({
            score: -1,
            summary: 'Planeación guardada. El análisis automático quedó pendiente para reintento.',
            warning: null,
            missingTopics: [],
            timeNotes: '',
          });
        }
      } else {
        showToast('success', plEditingId ? 'Planeación actualizada.' : 'Planeación registrada correctamente.');
      }

      setPlEditingId(null);
      setPlText('');
      setPlSourceName('');
      setPlPeriodLabel('');
      setPlFileType('manual');
      setPlPhotos([]);
      await loadAllData(authCtx);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'No se pudo subir la planeación.');
    } finally {
      setPlBusy(false);
    }
  };

  const handleClassFile = async (file: File | undefined) => {
    if (!file) return;
    setClExtracting(true);
    try {
      const res = await extractTextFromAcademicFile(file);
      setClSourceName(res.fileName);
      setClFileType(res.fileType);
      setClText(res.text);
      if (!clTitle.trim()) {
        setClTitle(res.fileName.replace(/\.(docx|pdf|txt|md)$/i, '').replace(/[_-]+/g, ' ').slice(0, 120));
      }
      showToast('success', `Clase leída: ${res.fileName}`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'No se pudo leer el archivo.');
    } finally {
      setClExtracting(false);
      if (clFileRef.current) clFileRef.current.value = '';
    }
  };

  const handleClassCamera = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setClCamBusy(true);
    setClCamPct(0);
    let addedCount = 0;
    try {
      for (const file of files) {
        const res = await extractTextFromCameraImage(file, (pct) => setClCamPct(pct));
        const photoId = `clp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        setClPhotos((prev) => {
          const next = [...prev, { id: photoId, dataUrl: res.previewDataUrl, name: res.fileName }];
          setClSourceName(`Foto cámara (${next.length} ${next.length === 1 ? 'pág.' : 'págs.'})`);
          return next;
        });
        setClFileType('txt');
        if (res.text) {
          setClText((prev) => {
            const pageNum = clPhotos.length + addedCount + 1;
            const prefix = prev.trim() ? `\n\n--- Página ${pageNum} (foto) ---\n` : '';
            return `${prev.trim()}${prefix}${res.text}`;
          });
        }
        addedCount++;
      }
      if (!clTitle.trim()) {
        setClTitle(`Clase diaria ${formatDateEs(clDate)}`);
      }
      showToast(
        'success',
        `${addedCount} ${addedCount === 1 ? 'foto agregada' : 'fotos agregadas'}. Revisa el texto extraído antes de enviar.`
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'No se pudo procesar la foto.');
    } finally {
      setClCamBusy(false);
      setClCamPct(0);
      if (clCamRef.current) clCamRef.current.value = '';
    }
  };

  const handleSubmitClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authCtx) return;
    const asg = assignmentMap.get(clAssignmentId);
    if (!asg) {
      showToast('error', 'Selecciona el grupo y materia.');
      return;
    }
    if (clTitle.trim().length < 2) {
      showToast('error', 'Escribe el título o tema de la clase diaria.');
      return;
    }
    if (clExternalUrl.trim() && !isSafeHttpUrl(clExternalUrl.trim())) {
      showToast('error', 'El enlace a Moodle debe comenzar con https:// o http://');
      return;
    }
    if (clText.trim().length < 20 && !clExternalUrl.trim()) {
      showToast('error', 'Sube el documento Word/PDF de la clase, pega el texto o indica el enlace a Moodle.');
      return;
    }
    setClBusy(true);
    setLastClassFeedback(null);
    try {
      const fileType: AcademicClassSourceType =
        clText.trim().length >= 20 ? clFileType : 'link';
      let targetId = clEditingId || '';
      if (clEditingId) {
        await updateAcademicClassSubmission(clEditingId, {
          planningId: clPlanningId,
          classDate: clDate,
          weekLabel: clWeekLabel.trim(),
          title: clTitle.trim(),
          sourceFileName: clSourceName || (fileType === 'link' ? 'Enlace Moodle' : 'Captura directa'),
          fileType,
          extractedText: clText.trim(),
          externalPlatformUrl: clExternalUrl.trim(),
          publishToStudentView: clPublishStudent,
        });
      } else {
        targetId = await createAcademicClass({
          assignment: asg,
          planningId: clPlanningId,
          classDate: clDate,
          weekLabel: clWeekLabel.trim(),
          title: clTitle.trim(),
          sourceFileName: clSourceName || (fileType === 'link' ? 'Enlace Moodle' : 'Captura directa'),
          fileType,
          extractedText: clText.trim(),
          externalPlatformUrl: clExternalUrl.trim(),
          publishToStudentView: clPublishStudent,
        });
      }

      const linkedPlan = plannings.find((p) => p.id === clPlanningId);
      const program = programMap.get(asg.programId);
      if (clText.trim().length >= 20 && (linkedPlan || program)) {
        try {
          const result = await analyzeClassApi({
            classText: clText.trim(),
            planningText: linkedPlan?.extractedText || '',
            programText: program?.extractedText || '',
            subject: asg.subject,
            classDate: clDate,
            title: clTitle.trim(),
          });
          await updateAcademicClassAnalysis(targetId, result);
          const clDetails = {
            missingTopics: result.missingTopics,
            hasExercises: result.hasExercises,
            hasActivities: result.hasActivities,
          };
          const warning = buildComplianceWarning('class', result.score, 85, clDetails);
          setLastClassFeedback({
            score: result.score,
            summary: result.summary,
            warning,
            missingTopics: result.missingTopics,
          });
          showToast(
            warning ? 'info' : 'success',
            warning || buildComplianceObservation('class', result.score, clDetails)
          );
        } catch {
          setLastClassFeedback({
            score: -1,
            summary: 'Clase guardada. El análisis automático quedó pendiente para reintento.',
            warning: null,
            missingTopics: [],
          });
        }
      } else {
        showToast('success', clEditingId ? 'Clase diaria actualizada.' : 'Clase diaria registrada correctamente.');
      }

      setClEditingId(null);
      setClTitle('');
      setClText('');
      setClSourceName('');
      setClFileType('manual');
      setClPhotos([]);
      await loadAllData(authCtx);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'No se pudo subir la clase diaria.');
    } finally {
      setClBusy(false);
    }
  };

  // Delete confirmed handler
  const handleConfirmDelete = async () => {
    if (!confirmDelete || !authCtx) return;
    try {
      if (confirmDelete.kind === 'program') await deleteAcademicProgram(confirmDelete.id);
      if (confirmDelete.kind === 'assignment') await deleteAcademicAssignment(confirmDelete.id);
      if (confirmDelete.kind === 'planning') await deleteAcademicPlanning(confirmDelete.id);
      if (confirmDelete.kind === 'class') await deleteAcademicClass(confirmDelete.id);
      setConfirmDelete(null);
      await loadAllData(authCtx);
      showToast('success', 'Registro eliminado.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'No se pudo eliminar.');
      setConfirmDelete(null);
    }
  };

  // =========================================================================
  // Render: Loading / Auth Gate
  // =========================================================================

  if (authLoading) {
    return (
      <div className="max-w-lg mx-auto my-12 bg-white rounded-2xl border border-slate-200 p-10 text-center shadow-sm">
        <Loader2 className="w-8 h-8 animate-spin text-[#0B243E] mx-auto mb-3" />
        <p className="text-sm text-slate-600">Verificando sesión en Control Académico…</p>
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="max-w-md mx-auto my-8 px-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-[#0B243E] text-white px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#0B243E] flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold leading-tight">Control Académico</h2>
                <p className="text-xs text-sky-200">
                  Elige tu área: Maestros o Administrativa
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5 mt-4 p-1 rounded-xl bg-white/10">
              <button
                type="button"
                onClick={() => setLoginArea('docente')}
                className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  loginArea === 'docente'
                    ? 'bg-amber-400 text-[#0B243E]'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                Área de Maestros
              </button>
              <button
                type="button"
                onClick={() => setLoginArea('admin')}
                className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  loginArea === 'admin'
                    ? 'bg-amber-400 text-[#0B243E]'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                Área Administrativa
              </button>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600">
              {loginArea === 'docente'
                ? 'Ingresa con tu correo y contraseña asignados por Dirección para consultar tus programas y subir tu planeación y clase diaria.'
                : 'Área exclusiva de Dirección y Coordinación para cargar programas de estudio, asignar grupos y revisar el cumplimiento.'}
            </div>

            {authError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}
            {authNotice && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authNotice}</span>
              </div>
            )}

            <form onSubmit={handleEmailSignIn} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder={
                      loginArea === 'docente'
                        ? 'docente@prepaenlinea.com.mx'
                        : 'direccion@prepaenlinea.com.mx'
                    }
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B243E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contraseña
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B243E]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 rounded-lg bg-[#0B243E] hover:bg-[#13365a] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                {authBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {loginArea === 'docente'
                    ? 'Entrar a Área de Maestros'
                    : 'Entrar a Área Administrativa'}
                </span>
              </button>
            </form>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={handlePasswordReset}
                disabled={authBusy}
                className="text-sky-700 hover:text-sky-900 font-medium cursor-pointer"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            {loginArea === 'admin' && (
              <>
                <div className="relative py-1">
                  <div className="border-t border-slate-200" />
                  <span className="bg-white px-2 text-[11px] text-slate-400 absolute left-1/2 -translate-x-1/2 -top-1">
                    o acceso con Google
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={authBusy}
                  className="w-full py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-[#0B243E]" />
                  <span>Entrar con Google</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!firebaseUser.emailVerified) {
    return (
      <div className="max-w-md mx-auto my-8 px-4">
        <div className="bg-white rounded-2xl border border-amber-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-amber-800">
            <Mail className="w-5 h-5" />
            <h2 className="text-base font-bold">Verifica tu correo electrónico</h2>
          </div>
          <p className="text-sm text-slate-600">
            Enviamos un enlace de confirmación a <strong>{firebaseUser.email}</strong>. Ábrelo y luego pulsa &ldquo;Ya verifiqué&rdquo; para ingresar.
          </p>
          {authError && <p className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-lg">{authError}</p>}
          {authNotice && <p className="text-xs text-emerald-700 bg-emerald-50 p-2.5 rounded-lg">{authNotice}</p>}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleRefreshVerification}
              disabled={authBusy}
              className="px-4 py-2 rounded-lg bg-[#0B243E] text-white text-xs font-semibold cursor-pointer"
            >
              Ya verifiqué
            </button>
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={authBusy}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Reenviar enlace
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 rounded-lg text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer ml-auto"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!authCtx || (!authCtx.isAdmin && !authCtx.isDocente)) {
    return (
      <div className="max-w-md mx-auto my-8 px-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-slate-800">
            <AlertCircle className="w-5 h-5 text-amber-600" />
            <h2 className="text-base font-bold">Cuenta sin rol docente asignado</h2>
          </div>
          <p className="text-sm text-slate-600">
            Iniciaste sesión como <strong>{firebaseUser.email}</strong>, pero tu cuenta aún no tiene acceso de <strong>Dirección</strong> ni de <strong>Docente</strong> activo. Solicita a Dirección que te registre en <em>Maestros y Grupos</em>.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B243E] text-white text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </div>
    );
  }

  const isAdmin = authCtx.isAdmin;

  // =========================================================================
  // Shared Helpers for Student Preview
  // =========================================================================

  const publishedClasses = classes.filter((c) => c.publishToStudentView);
  const selectedStudentAsg =
    assignments.find((a) => a.id === selectedStudentCourseId) || assignments[0] || null;
  const studentCourseClasses = selectedStudentAsg
    ? publishedClasses.filter((c) => c.assignmentId === selectedStudentAsg.id)
    : [];

  const groupedByBlock = studentCourseClasses.reduce<Record<string, AcademicClass[]>>(
    (acc, cls) => {
      const key = cls.weekLabel?.trim() || monthHeaderFromYmd(cls.classDate);
      if (!acc[key]) acc[key] = [];
      acc[key].push(cls);
      return acc;
    },
    {}
  );

  // =========================================================================
  // Main Workspace Render
  // =========================================================================

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 space-y-5">
      {/* Top Role Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#0B243E] text-amber-400 flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 truncate">
              Control Académico · {isAdmin && adminViewMode === 'admin' ? 'Área Administrativa' : 'Área de Maestros'}
            </h2>
            <p className="text-xs text-slate-500 truncate">
              {isAdmin ? 'Dirección / Coordinación' : 'Docente'} · {authCtx.fullName} ({authCtx.email})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setAdminViewMode('admin')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  adminViewMode === 'admin'
                    ? 'bg-[#0B243E] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Área Administrativa
              </button>
              <button
                type="button"
                onClick={() => setAdminViewMode('teacher')}
                className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  adminViewMode === 'teacher'
                    ? 'bg-amber-400 text-[#0B243E]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Área de Maestros
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => loadAllData(authCtx)}
            disabled={dataLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>

          <a
            href={MOODLE_BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 hover:bg-sky-100 text-xs font-semibold text-sky-900"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Moodle</span>
          </a>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-xs font-semibold text-rose-700 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackBanner && (
        <div
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            feedbackBanner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : feedbackBanner.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}
        >
          <div className="flex items-start gap-2">
            {feedbackBanner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{feedbackBanner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Cerrar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      {isAdmin && adminViewMode === 'admin' ? (
        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm">
          {(
            [
              { id: 'dashboard', label: 'Tablero y Dictamen', icon: LayoutGrid, count: complianceRows.length },
              { id: 'programs', label: 'Programas (SEP)', icon: BookOpen, count: programs.length },
              { id: 'teachers', label: 'Maestros y Grupos', icon: Users, count: teachers.length },
              { id: 'upload_planning', label: 'Subir Planeación', icon: Calendar, count: plannings.length },
              { id: 'upload_class', label: 'Subir Clase Diaria', icon: FileText, count: classes.length },
              { id: 'bitacoras', label: 'Bitácoras Diarias', icon: ClipboardList, count: bitacoras.length },
              { id: 'reviews', label: 'Revisiones', icon: Sparkles, count: plannings.length + classes.length },
              { id: 'student', label: 'Vista Alumno (Repaso)', icon: Eye, count: publishedClasses.length },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = adminTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setAdminTab(t.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B243E] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                    active ? 'bg-amber-400 text-[#0B243E]' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm">
          {(
            [
              { id: 'courses', label: 'Mis Materias y Programas', icon: BookOpen, count: assignments.length },
              { id: 'planning', label: 'Subir Planeación', icon: Calendar, count: plannings.length },
              { id: 'classes', label: 'Subir Clase Diaria', icon: FileText, count: classes.length },
              { id: 'bitacoras', label: 'Mi Bitácora Diaria', icon: ClipboardList, count: bitacoras.length },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = teacherTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTeacherTab(t.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B243E] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                    active ? 'bg-amber-400 text-[#0B243E]' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ================================================================= */}
      {/* ADMIN VIEW 1: TABLERO Y DICTAMEN                                  */}
      {/* ================================================================= */}
      {isAdmin && adminViewMode === 'admin' && adminTab === 'dashboard' && (
        <div className="space-y-4">
          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Prom. Planeación', value: kpis.avgPlanning >= 0 ? `${kpis.avgPlanning}%` : '—', tone: 'text-slate-900', bg: 'bg-white border-slate-200' },
              { label: 'Prom. Clases', value: kpis.avgClass >= 0 ? `${kpis.avgClass}%` : '—', tone: 'text-slate-900', bg: 'bg-white border-slate-200' },
              { label: `Cumplen (≥${bonusConfig.fullMinPct}%)`, value: String(kpis.greenCount), tone: 'text-emerald-800', bg: 'bg-emerald-50 border-emerald-200' },
              { label: `Parcial (${bonusConfig.partialMinPct}–${Math.max(bonusConfig.partialMinPct, bonusConfig.fullMinPct - 1)}%)`, value: String(kpis.yellowCount), tone: 'text-amber-800', bg: 'bg-amber-50 border-amber-200' },
              { label: `No cumple (<${bonusConfig.partialMinPct}%)`, value: String(kpis.redCount), tone: 'text-rose-800', bg: 'bg-rose-50 border-rose-200' },
              { label: 'Puntualidad', value: kpis.onTimePct >= 0 ? `${kpis.onTimePct}%` : '—', tone: 'text-sky-900', bg: 'bg-sky-50 border-sky-200' },
            ].map((k) => (
              <div key={k.label} className={`rounded-xl border p-3.5 shadow-sm ${k.bg}`}>
                <p className="text-[11px] font-medium text-slate-600">{k.label}</p>
                <p className={`text-2xl font-bold mt-1 ${k.tone}`}>{k.value}</p>
              </div>
            ))}
          </div>

          {/* Filters + Exports */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar docente, grupo, materia o curso Moodle…"
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B243E]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowBonusConfig((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                    showBonusConfig
                      ? 'border-amber-400 bg-amber-50 text-amber-900'
                      : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Regla de bono y WhatsApp</span>
                </button>
                {(() => {
                  const alerts = filteredComplianceRows.filter((r) => {
                    const b = r.bonus || computeBonusForRow(r, bonusConfig);
                    return (
                      b.tier === 'sin_bono' ||
                      b.tier === 'parcial' ||
                      (r.onTimePct >= 0 && r.onTimePct < 100)
                    );
                  });
                  const header = `ALERTA CONTROL ACADÉMICO (${currentFilterLabel})\nFecha: ${new Date().toLocaleDateString('es-MX')}\n`;
                  const body =
                    alerts.length === 0
                      ? 'Sin incumplimientos registrados en este filtro.'
                      : `Docentes con observaciones o bono afectado (${alerts.length}):\n\n` +
                        alerts
                          .slice(0, 15)
                          .map((r, i) => {
                            const b = r.bonus || computeBonusForRow(r, bonusConfig);
                            const amountPart =
                              bonusConfig.baseAmount > 0
                                ? ` ($${b.amount.toLocaleString('es-MX')})`
                                : '';
                            return `${i + 1}. ${r.assignment.teacherName} — ${r.assignment.groupName} · ${r.assignment.subject}\n   Plan: ${r.planningAvgScore >= 0 ? `${r.planningAvgScore}%` : 'Pend.'} | Clase: ${r.classAvgScore >= 0 ? `${r.classAvgScore}%` : 'Pend.'} | Punt.: ${r.onTimePct >= 0 ? `${r.onTimePct}%` : '-'}\n   Bono: ${b.label}${amountPart}\n   Motivo: ${b.reason}`;
                          })
                          .join('\n\n') +
                        (alerts.length > 15 ? `\n\n...y ${alerts.length - 15} docente(s) más.` : '');
                  return renderWaAlertTrigger({
                    title: 'Enviar Resumen de Incumplimientos',
                    message: `${header}\n${body}`,
                    label: `Resumen WhatsApp${alerts.length > 0 ? ` (${alerts.length})` : ''}`,
                    className: 'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#25D366] hover:bg-[#1fb85a] text-xs font-bold text-white',
                  });
                })()}
                <button
                  type="button"
                  onClick={() =>
                    exportAcademicComplianceExcel({
                      rows: filteredComplianceRows,
                      plannings,
                      classes,
                      programs,
                      filterLabel: currentFilterLabel,
                      bonusConfig,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-900 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportAcademicCompliancePdf({
                      rows: filteredComplianceRows,
                      filterLabel: currentFilterLabel,
                      ...kpis,
                      bonusConfig,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B243E] hover:bg-[#13365a] text-xs font-semibold text-white cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Dictamen PDF</span>
                </button>
              </div>
            </div>

            {showBonusConfig && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-amber-950">
                      Regla de bono variable por desempeño académico
                    </p>
                    <p className="text-[11px] text-amber-900/80">
                      Estímulo adicional independiente del salario base (conforme al Art. 110 de la LFT). Se refleja en el tablero, Excel y Dictamen PDF.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBonusConfig({ ...DEFAULT_BONUS_CONFIG })}
                    className="text-[11px] font-semibold text-amber-900 underline cursor-pointer"
                  >
                    Restablecer
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Monto base ($ MXN)
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={bonusConfig.baseAmount}
                      onChange={(e) =>
                        setBonusConfig((prev) => ({
                          ...prev,
                          baseAmount: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                      className="mt-1 w-full px-2.5 py-1.5 text-xs rounded-lg border border-amber-300 bg-white font-normal"
                      placeholder="0 = solo %"
                    />
                  </label>
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Mínimo completo (%)
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={bonusConfig.fullMinPct}
                      onChange={(e) =>
                        setBonusConfig((prev) => {
                          const val = Math.min(100, Math.max(1, Number(e.target.value) || 85));
                          return {
                            ...prev,
                            fullMinPct: val,
                            partialMinPct: Math.min(prev.partialMinPct, val),
                          };
                        })
                      }
                      className="mt-1 w-full px-2.5 py-1.5 text-xs rounded-lg border border-amber-300 bg-white font-normal"
                    />
                  </label>
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Mínimo parcial (%)
                    <input
                      type="number"
                      min={0}
                      max={bonusConfig.fullMinPct}
                      value={bonusConfig.partialMinPct}
                      onChange={(e) =>
                        setBonusConfig((prev) => ({
                          ...prev,
                          partialMinPct: Math.min(prev.fullMinPct, Math.max(0, Number(e.target.value) || 0)),
                        }))
                      }
                      className="mt-1 w-full px-2.5 py-1.5 text-xs rounded-lg border border-amber-300 bg-white font-normal"
                    />
                  </label>
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Pago parcial (%)
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={bonusConfig.partialPayoutPct}
                      onChange={(e) =>
                        setBonusConfig((prev) => ({
                          ...prev,
                          partialPayoutPct: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                        }))
                      }
                      className="mt-1 w-full px-2.5 py-1.5 text-xs rounded-lg border border-amber-300 bg-white font-normal"
                    />
                  </label>
                </div>
                <div className="space-y-2.5 pt-2 border-t border-amber-200/80">
                  <label className="inline-flex items-center gap-2 text-[11px] font-medium text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={bonusConfig.requireOnTimeForFull}
                      onChange={(e) =>
                        setBonusConfig((prev) => ({ ...prev, requireOnTimeForFull: e.target.checked }))
                      }
                      className="rounded border-amber-400 text-[#0B243E]"
                    />
                    <span>Exigir puntualidad 100% en entregas para otorgar bono completo</span>
                  </label>

                  <div className="rounded-lg border border-emerald-200 bg-white/90 p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-950">
                        <MessageCircle className="w-3.5 h-3.5 text-[#1fb85a]" />
                        <span>Números de WhatsApp para alertas ({alertWhatsapps.length})</span>
                      </p>
                      <span className="text-[10px] text-slate-500">
                        Agrega todos los celulares de Dirección o Coordinación que recibirán avisos.
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={newWaLabel}
                        onChange={(e) => setNewWaLabel(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddAlertWhatsapp();
                          }
                        }}
                        placeholder="Nombre (ej. Dirección Saltillo)"
                        className="flex-1 min-w-[150px] px-2.5 py-1.5 text-xs rounded-lg border border-emerald-300 bg-white"
                      />
                      <input
                        type="tel"
                        value={newWaPhone}
                        onChange={(e) => setNewWaPhone(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddAlertWhatsapp();
                          }
                        }}
                        placeholder="Teléfono (ej. 8441234567)"
                        className="w-44 px-2.5 py-1.5 text-xs rounded-lg border border-emerald-300 bg-white"
                      />
                      <button
                        type="button"
                        onClick={handleAddAlertWhatsapp}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb85a] text-white text-xs font-bold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agregar</span>
                      </button>
                    </div>

                    {alertWhatsapps.length === 0 ? (
                      <p className="text-[11px] text-slate-500">
                        Aún no hay números guardados (WhatsApp te pedirá elegir contacto al enviar).
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {alertWhatsapps.map((contact) => (
                          <span
                            key={contact.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-950 font-semibold"
                          >
                            <span>{contact.label}:</span>
                            <span className="font-normal">{contact.phone}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setAlertWhatsapps((prev) => prev.filter((item) => item.id !== contact.id))
                              }
                              className="text-emerald-700 hover:text-rose-600 cursor-pointer"
                              aria-label={`Quitar ${contact.label}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <select
                value={filterCampus}
                onChange={(e) => setFilterCampus(e.target.value)}
                className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                <option value="todos">Todos los planteles</option>
                <option value="saltillo">Saltillo</option>
                <option value="ramos-arizpe">Ramos Arizpe</option>
              </select>
              <select
                value={filterGroup}
                onChange={(e) => setFilterGroup(e.target.value)}
                className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                <option value="todos">Todos los grupos</option>
                {filterOptions.groups.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                <option value="todos">Todas las materias</option>
                {filterOptions.subjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <select
                value={filterTeacher}
                onChange={(e) => setFilterTeacher(e.target.value)}
                className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                <option value="todos">Todos los docentes</option>
                {filterOptions.teacherNames.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <select
                value={filterVerdict}
                onChange={(e) => setFilterVerdict(e.target.value)}
                className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                <option value="todos">Todo el semáforo</option>
                <option value="cumple">Verde · Cumple (≥85%)</option>
                <option value="parcial">Amarillo · Parcial (65–84%)</option>
                <option value="no_cumple">Rojo · No cumple (&lt;65%)</option>
                <option value="pendiente">Sin analizar</option>
              </select>
            </div>
          </div>

          {/* Matrix Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {filteredComplianceRows.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">
                  Aún no hay asignaciones registradas
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  1) Sube un programa oficial en <strong>Programas (SEP)</strong>, 2) crea tus docentes y grupos en <strong>Maestros y Grupos</strong>, y aquí verás el semáforo automático de cumplimiento.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                      <th className="py-3 px-4">Docente</th>
                      <th className="py-3 px-3">Grupo / Materia</th>
                      <th className="py-3 px-3">Plantel</th>
                      <th className="py-3 px-3 text-center">Planeación vs Prog.</th>
                      <th className="py-3 px-3 text-center">Clase vs Planeación</th>
                      <th className="py-3 px-3 text-center">Entregas</th>
                      <th className="py-3 px-3 text-center">Puntualidad</th>
                      <th className="py-3 px-3 text-center">Semáforo</th>
                      <th className="py-3 px-4 text-center">Estatus de Bono</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredComplianceRows.map((row) => {
                      const vMeta = getVerdictMeta(row.overallVerdict);
                      const bonus = row.bonus || computeBonusForRow(row, bonusConfig);
                      return (
                        <tr key={row.assignment.id} className="hover:bg-slate-50/80">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-slate-900">{row.assignment.teacherName}</p>
                            <p className="text-[11px] text-slate-500">{row.assignment.teacherEmail}</p>
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-semibold text-slate-800">
                              {row.assignment.groupName} · {row.assignment.subject}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                              <span>{row.programTitle}</span>
                              {row.assignment.moodleCourseUrl && isSafeHttpUrl(row.assignment.moodleCourseUrl) && (
                                <a
                                  href={row.assignment.moodleCourseUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-0.5 text-sky-700 hover:underline font-medium"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  Moodle
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-700">{campusName(row.assignment.campus)}</td>
                          <td className="py-3 px-3 text-center">
                            {row.planningAvgScore >= 0 ? (
                              <div className="inline-flex flex-col items-center gap-1 min-w-[78px]">
                                <span className="font-bold text-slate-900">{row.planningAvgScore}%</span>
                                <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full ${getVerdictMeta(computeVerdictFromScore(row.planningAvgScore)).barClass}`}
                                    style={{ width: `${row.planningAvgScore}%` }}
                                  />
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-400">Pendiente</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {row.classAvgScore >= 0 ? (
                              <div className="inline-flex flex-col items-center gap-1 min-w-[78px]">
                                <span className="font-bold text-slate-900">{row.classAvgScore}%</span>
                                <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full ${getVerdictMeta(computeVerdictFromScore(row.classAvgScore)).barClass}`}
                                    style={{ width: `${row.classAvgScore}%` }}
                                  />
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-400">Pendiente</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-center text-slate-700">
                            {row.planningCount} plan · {row.classCount} clases
                          </td>
                          <td className="py-3 px-3 text-center font-semibold text-slate-800">
                            {row.onTimePct >= 0 ? `${row.onTimePct}%` : '—'}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${vMeta.badgeClass}`}
                            >
                              <span className={`w-2 h-2 rounded-full ${vMeta.dotClass}`} />
                              {row.overallScore >= 0 ? `${row.overallScore}% · ${vMeta.shortLabel}` : 'Pendiente'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center max-w-[240px]">
                            <div className="flex flex-col items-center gap-1">
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[11px] font-bold whitespace-nowrap ${bonus.badgeClass}`}
                              >
                                {bonus.label}
                                {bonusConfig.baseAmount > 0 && bonus.tier !== 'pendiente'
                                  ? ` · $${bonus.amount.toLocaleString('es-MX')}`
                                  : ''}
                              </span>
                              <span className="text-[10px] leading-snug text-slate-500 text-center">
                                {bonus.reason}
                              </span>
                              {(bonus.tier === 'sin_bono' ||
                                bonus.tier === 'parcial' ||
                                (row.onTimePct >= 0 && row.onTimePct < 100)) &&
                                renderWaAlertTrigger({
                                  title: `Alertar sobre ${row.assignment.teacherName}`,
                                  label: 'Alertar WhatsApp',
                                  iconClassName: 'w-3 h-3',
                                  className: 'mt-0.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#25D366] hover:bg-[#1fb85a] text-[10px] font-bold text-white',
                                  message:
                                    `ALERTA DE CUMPLIMIENTO ACADÉMICO\n` +
                                    `Plantel: ${campusName(row.assignment.campus)}\n` +
                                    `Docente: ${row.assignment.teacherName}\n` +
                                    `Grupo y materia: ${row.assignment.groupName} · ${row.assignment.subject}\n` +
                                    `Planeación: ${row.planningAvgScore >= 0 ? `${row.planningAvgScore}%` : 'Pendiente'}\n` +
                                    `Clase diaria: ${row.classAvgScore >= 0 ? `${row.classAvgScore}%` : 'Pendiente'}\n` +
                                    `Puntualidad: ${row.onTimePct >= 0 ? `${row.onTimePct}%` : '-'}\n` +
                                    `Estatus de bono: ${bonus.label}${bonusConfig.baseAmount > 0 && bonus.tier !== 'pendiente' ? ` ($${bonus.amount.toLocaleString('es-MX')})` : ''}\n` +
                                    `Motivo: ${bonus.reason}`,
                                })}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ADMIN VIEW 2: PROGRAMAS DE ESTUDIO (SEP / MCCEMS)                 */}
      {/* ================================================================= */}
      {isAdmin && adminViewMode === 'admin' && adminTab === 'programs' && (
        <div className="space-y-4">
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#0B243E]">
                Enlaces oficiales SEP para descargar programas y progresiones (PDF)
              </p>
              <p className="text-[11px] text-slate-600">
                Descarga los PDF desde la SEP y súbelos aquí abajo individualmente o por lote.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <a
                href="https://dgb.sep.gob.mx/programas-de-estudio"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B243E] hover:bg-[#13365a] text-white text-xs font-bold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                <span>DGB · Programas de Estudio</span>
              </a>
              <a
                href="https://cosac.sems.gob.mx/Materiales/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-sky-300 text-[#0B243E] text-xs font-bold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>COSAC / SEMS · Materiales MCCEMS</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-4 h-fit">
              {/* Standalone Batch Multi-file Upload Card */}
              <div className="rounded-2xl border border-sky-200 bg-sky-50/80 p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                      Opción 1 · Recomendado
                    </p>
                    <h3 className="text-sm font-bold text-sky-950">
                      Subir varios programas a la vez (por lote)
                    </h3>
                    <p className="text-[11px] text-sky-900/80 mt-0.5">
                      No necesitas escribir Título ni Materia: se toman del nombre de cada PDF o Word.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <label className="block text-[11px] font-semibold text-sky-950">
                    Semestre
                    <select
                      value={batchSemester}
                      onChange={(e) => setBatchSemester(e.target.value)}
                      className="mt-1 w-full px-2 py-1.5 text-xs rounded-lg border border-sky-300 bg-white font-normal"
                    >
                      <option value="auto">Auto-detectar (I–VI)</option>
                      {SEMESTER_OPTIONS.map((sem) => (
                        <option key={sem} value={sem}>{sem}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-[11px] font-semibold text-sky-950">
                    Ciclo
                    <input
                      type="text"
                      value={batchCycle}
                      onChange={(e) => setBatchCycle(e.target.value)}
                      placeholder="2026-2027"
                      className="mt-1 w-full px-2 py-1.5 text-xs rounded-lg border border-sky-300 bg-white font-normal"
                    />
                  </label>
                  <label className="block text-[11px] font-semibold text-sky-950">
                    Plantel
                    <select
                      value={batchCampus}
                      onChange={(e) => setBatchCampus(e.target.value as AcademicCampusScope)}
                      className="mt-1 w-full px-2 py-1.5 text-xs rounded-lg border border-sky-300 bg-white font-normal"
                    >
                      <option value="ambos">Ambos</option>
                      <option value="saltillo">Saltillo</option>
                      <option value="ramos-arizpe">Ramos Arizpe</option>
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <label className="inline-flex items-center gap-2 text-[11px] text-sky-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={batchAutoTopics}
                      onChange={(e) => setBatchAutoTopics(e.target.checked)}
                      className="rounded border-sky-300"
                    />
                    <span>Extraer temas clave automáticamente</span>
                  </label>
                  <input
                    ref={batchProgFileRef}
                    type="file"
                    multiple
                    accept=".docx,.pdf,.txt,.md"
                    onChange={(e) => void handleBatchProgramsUpload(e.target.files)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={batchBusy}
                    onClick={() => batchProgFileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B243E] hover:bg-[#13365a] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {batchBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{batchBusy ? 'Subiendo lote…' : 'Seleccionar varios archivos'}</span>
                  </button>
                </div>

                {batchProgress && (
                  <div className="space-y-1.5 pt-1">
                    {(() => {
                      const saved = batchProgress.results.filter((r) => r.ok).length;
                      const statusClass = batchBusy
                        ? 'text-sky-900'
                        : saved === 0
                        ? 'text-rose-800'
                        : saved < batchProgress.total
                        ? 'text-amber-800'
                        : 'text-emerald-800';
                      const statusText = batchBusy
                        ? `Procesando ${batchProgress.current} de ${batchProgress.total}: ${batchProgress.fileName}`
                        : saved === 0
                        ? `No se guardó ninguno (0 de ${batchProgress.total}). Revisa el motivo abajo:`
                        : `Guardados ${saved} de ${batchProgress.total} programas.`;
                      return (
                        <p className={`text-[11px] font-bold ${statusClass}`}>
                          {statusText}
                        </p>
                      );
                    })()}
                    <div className="max-h-40 overflow-y-auto space-y-1">
                      {batchProgress.results.map((r, i) => (
                        <div
                          key={`${r.fileName}-${i}`}
                          className={`text-[11px] px-2.5 py-1.5 rounded border flex flex-col sm:flex-row sm:items-center justify-between gap-1 ${
                            r.ok
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : 'bg-rose-50 border-rose-200 text-rose-900'
                          }`}
                        >
                          <span className="truncate font-semibold">{r.fileName}</span>
                          <span className="text-[10px] sm:text-right">{r.detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Upload / Edit Single Program Form */}
              <form
                onSubmit={handleSaveProgram}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {progEditingId ? 'Edición' : 'Opción 2 · Individual'}
                    </p>
                    <h3 className="text-sm font-bold text-slate-900">
                      {progEditingId ? 'Editar Programa Oficial' : 'Cargar un solo programa (manual o 1 archivo)'}
                    </h3>
                    {!progEditingId && (
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Úsalo solo si deseas subir un archivo uno por uno o pegar el texto manualmente.
                      </p>
                    )}
                  </div>
                  {progEditingId && (
                    <button
                      type="button"
                      onClick={resetProgramForm}
                      className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Título del programa
                    </label>
                    <input
                      type="text"
                      required
                      value={progTitle}
                      onChange={(e) => setProgTitle(e.target.value)}
                      placeholder="Ej. Programa Oficial Química I — MCCEMS"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Materia</label>
                    <input
                      type="text"
                      required
                      value={progSubject}
                      onChange={(e) => setProgSubject(e.target.value)}
                      placeholder="Ej. Química I"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Semestre</label>
                    <input
                      type="text"
                      list="cbds-semester-options"
                      value={progSemester}
                      onChange={(e) => setProgSemester(e.target.value)}
                      placeholder="1º Semestre"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                    <datalist id="cbds-semester-options">
                      {SEMESTER_OPTIONS.map((sem) => (
                        <option key={sem} value={sem} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Ciclo</label>
                    <input
                      type="text"
                      value={progCycle}
                      onChange={(e) => setProgCycle(e.target.value)}
                      placeholder="2026-2027"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Plantel</label>
                    <select
                      value={progCampus}
                      onChange={(e) => setProgCampus(e.target.value as AcademicCampusScope)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="ambos">Ambos planteles</option>
                      <option value="saltillo">Saltillo</option>
                      <option value="ramos-arizpe">Ramos Arizpe</option>
                    </select>
                  </div>
                </div>

                {/* File drop button */}
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5 text-center">
                  <input
                    ref={progFileRef}
                    type="file"
                    accept=".docx,.pdf,.txt,.md"
                    onChange={(e) => void handleProgramFileUpload(e.target.files?.[0])}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => progFileRef.current?.click()}
                    disabled={extractingProgFile}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    {extractingProgFile ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>
                      {extractingProgFile
                        ? 'Extrayendo contenido…'
                        : 'Subir Word (.docx), PDF o TXT'}
                    </span>
                  </button>
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    {progSourceName
                      ? `Archivo cargado: ${progSourceName}`
                      : 'O pega abajo el texto completo del programa'}
                  </p>
                </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">
                  Contenido del programa ({progText.length.toLocaleString('es-MX')} caracteres)
                </label>
                <button
                  type="button"
                  onClick={handleExtractTopics}
                  disabled={extractingTopics || progText.trim().length < 20}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:text-sky-900 disabled:opacity-50 cursor-pointer"
                >
                  {extractingTopics ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>Extraer temas clave</span>
                </button>
              </div>
              <textarea
                rows={7}
                required
                value={progText}
                onChange={(e) => setProgText(e.target.value)}
                placeholder="Aquí aparece el texto extraído de tu archivo Word o PDF, o pégalo directamente…"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 font-mono"
              />
            </div>

            {progTopics.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-slate-700">
                  Temas / progresiones detectadas ({progTopics.length}):
                </p>
                <div className="max-h-32 overflow-y-auto flex flex-wrap gap-1.5 p-2 rounded-lg bg-slate-50 border border-slate-200">
                  {progTopics.map((t, idx) => (
                    <span
                      key={`${t}-${idx}`}
                      className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

              <button
                type="submit"
                disabled={progBusy}
                className="w-full py-2.5 rounded-lg bg-[#0B243E] hover:bg-[#13365a] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
              >
                {progBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{progEditingId ? 'Guardar cambios' : 'Guardar Programa Oficial'}</span>
              </button>
              </form>
            </div>

          {/* List of Programs — grouped and sorted automatically by Semestre → Materia */}
          <div className="lg:col-span-7 space-y-3">
            {programs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No hay programas oficiales cargados todavía.
              </div>
            ) : (
              (() => {
                const groupedMap = new Map<string, AcademicProgram[]>();
                for (const p of programs) {
                  const sem = (p.semester || 'Sin semestre').trim();
                  const list = groupedMap.get(sem) || [];
                  list.push(p);
                  groupedMap.set(sem, list);
                }
                const sortedSemesters = Array.from(groupedMap.keys()).sort((a, b) => {
                  const diff = semesterSortRank(a) - semesterSortRank(b);
                  return diff !== 0 ? diff : a.localeCompare(b, 'es');
                });
                const visibleSemesters =
                  progListSemesterFilter === 'todos'
                    ? sortedSemesters
                    : sortedSemesters.filter((s) => s === progListSemesterFilter);

                return (
                  <>
                    <div className="bg-white rounded-2xl border border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-700">
                        Organizados por semestre ({programs.length})
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setProgListSemesterFilter('todos')}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer border ${
                            progListSemesterFilter === 'todos'
                              ? 'bg-[#0B243E] text-white border-[#0B243E]'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          Todos ({programs.length})
                        </button>
                        {sortedSemesters.map((sem) => (
                          <button
                            key={sem}
                            type="button"
                            onClick={() => setProgListSemesterFilter(sem)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer border ${
                              progListSemesterFilter === sem
                                ? 'bg-[#0B243E] text-white border-[#0B243E]'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {sem} ({groupedMap.get(sem)?.length || 0})
                          </button>
                        ))}
                      </div>
                    </div>

                    {visibleSemesters.map((sem) => {
                      const semPrograms = [...(groupedMap.get(sem) || [])].sort((a, b) =>
                        (a.subject || a.title).localeCompare(b.subject || b.title, 'es')
                      );
                      return (
                        <div key={sem} className="space-y-2">
                          <div className="flex items-center justify-between px-1 pt-1">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B243E]">
                              {sem}
                            </h4>
                            <span className="text-[11px] font-semibold text-slate-500">
                              {semPrograms.length} {semPrograms.length === 1 ? 'materia' : 'materias'}
                            </span>
                          </div>
                          {semPrograms.map((p) => (
                            <div
                              key={p.id}
                              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-sm font-bold text-slate-900">{p.title}</h4>
                                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200">
                                    {p.fileType}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-600">
                                  <strong>{p.subject}</strong> · {p.semester} · {campusName(p.campus)}
                                  {p.cycle ? ` · Ciclo ${p.cycle}` : ''}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {p.sourceFileName} · {p.extractedText.length.toLocaleString('es-MX')} caracteres ·{' '}
                                  {p.topicsSummary.length} temas extraídos
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setReadingProgram(p)}
                                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                                >
                                  Ver
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setProgEditingId(p.id);
                                    setProgTitle(p.title);
                                    setProgSubject(p.subject);
                                    setProgSemester(p.semester);
                                    setProgCycle(p.cycle);
                                    setProgCampus(p.campus);
                                    setProgSourceName(p.sourceFileName);
                                    setProgFileType(p.fileType);
                                    setProgText(p.extractedText);
                                    setProgTopics(p.topicsSummary);
                                  }}
                                  className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 cursor-pointer"
                                  aria-label="Editar programa"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDelete({ kind: 'program', id: p.id, label: p.title })
                                  }
                                  className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-700 cursor-pointer"
                                  aria-label="Eliminar programa"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </>
                );
              })()
            )}
          </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ADMIN VIEW 3: MAESTROS Y GRUPOS (+ Moodle URL)                    */}
      {/* ================================================================= */}
      {isAdmin && adminViewMode === 'admin' && adminTab === 'teachers' && (
        <div className="space-y-5">
          <StaffBulkImportPanel
            adminUid={authCtx.uid}
            defaultCampus={asgCampus}
            programs={programs}
            existingTeachers={teachers.map((t) => ({
              uid: t.uid,
              email: t.email,
              fullName: t.fullName,
            }))}
            onCompleted={async () => {
              await loadAllData(authCtx);
            }}
            title="Subir grupo de Maestros y Personal (con orden automático por Perfil, Semestre y Materia)"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Create Teacher + Assign Group */}
          <div className="lg:col-span-5 space-y-5">
            <form
              onSubmit={handleCreateTeacher}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
            >
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#0B243E]" />
                <span>Registrar cuenta de Docente</span>
              </h3>
              <p className="text-[11px] text-slate-500">
                El docente entrará únicamente a sus grupos asignados sin ver Cobranza, Campañas ni Aspirantes.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    required
                    value={tFullName}
                    onChange={(e) => setTFullName(e.target.value)}
                    placeholder="Nombre completo del docente"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>
                <input
                  type="text"
                  value={tUsername}
                  onChange={(e) => setTUsername(e.target.value)}
                  placeholder="Usuario corto (opcional)"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <input
                  type="tel"
                  value={tPhone}
                  onChange={(e) => setTPhone(e.target.value)}
                  placeholder="Teléfono (opcional)"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <input
                  type="email"
                  required
                  value={tEmail}
                  onChange={(e) => setTEmail(e.target.value)}
                  placeholder="Correo electrónico"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={tPassword}
                  onChange={(e) => setTPassword(e.target.value)}
                  placeholder="Contraseña inicial (mín. 6)"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <select
                  value={tCampus}
                  onChange={(e) => setTCampus(e.target.value as AcademicCampusScope)}
                  className="sm:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  <option value="saltillo">Saltillo</option>
                  <option value="ramos-arizpe">Ramos Arizpe</option>
                  <option value="ambos">Ambos planteles</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={tBusy}
                className="w-full py-2.5 rounded-lg bg-[#0B243E] hover:bg-[#13365a] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
              >
                {tBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Crear acceso docente</span>
              </button>
            </form>

            <form
              onSubmit={handleSaveAssignment}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#0B243E]" />
                  <span>{asgEditingId ? 'Editar asignación' : 'Asignar Grupo y Materia'}</span>
                </h3>
                {asgEditingId && (
                  <button
                    type="button"
                    onClick={resetAssignmentForm}
                    className="text-xs text-slate-500 cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  required
                  value={asgTeacherUid}
                  onChange={(e) => setAsgTeacherUid(e.target.value)}
                  className="sm:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  <option value="">Selecciona docente…</option>
                  {teachers.map((t) => (
                    <option key={t.uid} value={t.uid}>
                      {t.fullName} ({t.email})
                    </option>
                  ))}
                </select>
                <select
                  required
                  value={asgProgramId}
                  onChange={(e) => {
                    setAsgProgramId(e.target.value);
                    const p = programMap.get(e.target.value);
                    if (p) setAsgSemester(p.semester);
                  }}
                  className="sm:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  <option value="">Selecciona programa oficial…</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.subject} — {p.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={asgGroup}
                  onChange={(e) => setAsgGroup(e.target.value)}
                  placeholder="Grupo (ej. 1º Vespertino D)"
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <input
                  type="text"
                  value={asgSemester}
                  onChange={(e) => setAsgSemester(e.target.value)}
                  placeholder="Semestre"
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <select
                  value={asgCampus}
                  onChange={(e) => setAsgCampus(e.target.value as CampusId)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  <option value="saltillo">Saltillo</option>
                  <option value="ramos-arizpe">Ramos Arizpe</option>
                </select>
                <div>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={asgWeeklyCount}
                    onChange={(e) => setAsgWeeklyCount(Number(e.target.value) || 3)}
                    placeholder="Clases/semana"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>
                <div className="sm:col-span-2">
                  <p className="text-[11px] font-semibold text-slate-600 mb-1">Días de clase</p>
                  <div className="flex flex-wrap gap-1.5">
                    {WEEKDAY_OPTIONS.map((d) => {
                      const active = asgDays.includes(d.id);
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() =>
                            setAsgDays((prev) =>
                              prev.includes(d.id) ? prev.filter((x) => x !== d.id) : [...prev, d.id]
                            )
                          }
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer ${
                            active
                              ? 'bg-[#0B243E] text-white border-[#0B243E]'
                              : 'bg-white text-slate-600 border-slate-300'
                          }`}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <input
                  type="text"
                  value={asgMoodleName}
                  onChange={(e) => setAsgMoodleName(e.target.value)}
                  placeholder="Nombre en Moodle (ej. QUÍMICA I-1º VES-D)"
                  className="sm:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <input
                  type="url"
                  value={asgMoodleUrl}
                  onChange={(e) => setAsgMoodleUrl(e.target.value)}
                  placeholder="URL curso Moodle (ej. https://prepasaltillo.com.mx/course/view.php?id=720)"
                  className="sm:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>

              <button
                type="submit"
                disabled={asgBusy}
                className="w-full py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
              >
                {asgBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{asgEditingId ? 'Guardar cambios' : 'Guardar asignación'}</span>
              </button>
            </form>
          </div>

          {/* Right: Lists */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Docentes registrados ({teachers.length})
              </h3>
              {teachers.length === 0 ? (
                <p className="text-xs text-slate-500">Aún no hay docentes dados de alta.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {(() => {
                    const profMap = loadTeacherProfilesMap();
                    return [...teachers]
                      .sort((a, b) => {
                        const pa = profMap[a.uid]?.profile || profMap[a.email.toLowerCase()]?.profile || 'zzz';
                        const pb = profMap[b.uid]?.profile || profMap[b.email.toLowerCase()]?.profile || 'zzz';
                        const cmp = pa.localeCompare(pb, 'es');
                        return cmp !== 0 ? cmp : a.fullName.localeCompare(b.fullName, 'es');
                      })
                      .map((t) => {
                        const prof =
                          profMap[t.uid]?.profile ||
                          profMap[t.email.toLowerCase()]?.profile ||
                          '';
                        return (
                          <div key={t.uid} className="py-2.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="text-xs font-bold text-slate-900 truncate">{t.fullName}</p>
                                {prof && (
                                  <span className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-[10px] font-semibold text-indigo-800">
                                    {prof}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 truncate">
                                {t.email} · {campusName(t.campus)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                if (!authCtx) return;
                                await toggleTeacherActive(t.uid, !t.active);
                                await loadAllData(authCtx);
                              }}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer ${
                                t.active
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                  : 'bg-slate-100 border-slate-300 text-slate-600'
                              }`}
                            >
                              {t.active ? 'Activo' : 'Suspendido'}
                            </button>
                          </div>
                        );
                      });
                  })()}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Asignaciones activas ({assignments.length})
              </h3>
              {assignments.length === 0 ? (
                <p className="text-xs text-slate-500">Sin grupos asignados todavía.</p>
              ) : (
                <div className="space-y-2.5">
                  {(() => {
                    const profMap = loadTeacherProfilesMap();
                    return [...assignments]
                      .sort((a, b) => {
                        const pa = profMap[a.teacherUid]?.profile || profMap[a.teacherEmail.toLowerCase()]?.profile || 'zzz';
                        const pb = profMap[b.teacherUid]?.profile || profMap[b.teacherEmail.toLowerCase()]?.profile || 'zzz';
                        const tCmp = a.teacherName.localeCompare(b.teacherName, 'es');
                        if (tCmp !== 0) return tCmp;
                        const pCmp = pa.localeCompare(pb, 'es');
                        if (pCmp !== 0) return pCmp;
                        const sCmp = normalizeSemesterNumber(a.semester) - normalizeSemesterNumber(b.semester);
                        if (sCmp !== 0) return sCmp;
                        return a.subject.localeCompare(b.subject, 'es');
                      })
                      .map((a) => {
                        const prof =
                          profMap[a.teacherUid]?.profile ||
                          profMap[a.teacherEmail.toLowerCase()]?.profile ||
                          '';
                        return (
                          <div
                            key={a.id}
                            className="rounded-xl border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="text-xs font-bold text-slate-900">
                                  {a.teacherName}
                                </p>
                                {prof && (
                                  <span className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-[10px] font-semibold text-indigo-800">
                                    {prof}
                                  </span>
                                )}
                                {a.semester && (
                                  <span className="px-1.5 py-0.5 rounded bg-sky-50 border border-sky-200 text-[10px] font-semibold text-sky-800">
                                    {a.semester}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-semibold text-slate-700">
                                {a.subject} · {a.groupName}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {campusName(a.campus)} · {a.scheduleDays.join(', ')} ({a.expectedWeeklyClasses}/sem)
                                {a.moodleCourseName ? ` · Moodle: ${a.moodleCourseName}` : ''}
                              </p>
                        {a.moodleCourseUrl && isSafeHttpUrl(a.moodleCourseUrl) && (
                          <a
                            href={a.moodleCourseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline"
                          >
                            <Link2 className="w-3 h-3" />
                            <span>Abrir salón en Moodle</span>
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setAsgEditingId(a.id);
                            setAsgTeacherUid(a.teacherUid);
                            setAsgProgramId(a.programId);
                            setAsgGroup(a.groupName);
                            setAsgSemester(a.semester);
                            setAsgCampus(a.campus);
                            setAsgDays(a.scheduleDays);
                            setAsgWeeklyCount(a.expectedWeeklyClasses);
                            setAsgMoodleName(a.moodleCourseName);
                            setAsgMoodleUrl(a.moodleCourseUrl);
                          }}
                          className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: 'assignment',
                              id: a.id,
                              label: `${a.groupName} · ${a.subject}`,
                            })
                          }
                          className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                        );
                      });
                  })()}
                </div>
              )}
            </div>
          </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ADMIN VIEW 4: REVISIONES Y DICTAMEN MANUAL                        */}
      {/* ================================================================= */}
      {isAdmin && adminViewMode === 'admin' && adminTab === 'reviews' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'todas', label: 'Todas' },
                { id: 'planeaciones', label: 'Planeaciones' },
                { id: 'clases', label: 'Clases diarias' },
                { id: 'pendientes', label: 'Pendientes de análisis' },
                { id: 'no_cumple', label: 'No cumple (<65%)' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setReviewFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  reviewFilter === f.id
                    ? 'bg-[#0B243E] text-white border-[#0B243E]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {reviewItems.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              No hay entregas para este filtro.
            </div>
          ) : (
            <div className="space-y-3">
              {reviewItems.map((item) => {
                const effScore = getEffectiveScore(item.data);
                const effVerdict = getEffectiveVerdict(item.data);
                const vMeta = getVerdictMeta(effVerdict);
                const isOpen = expandedReviewId === item.id;
                const isBusy = analyzingId === item.id;
                const draft = adminDrafts[item.id] || {
                  status: item.data.status,
                  scoreText:
                    item.data.adminScoreOverride >= 0 ? String(item.data.adminScoreOverride) : '',
                  comment: item.data.adminComment,
                };

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                  >
                    <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setExpandedReviewId(isOpen ? null : item.id)}
                        className="flex items-start gap-2.5 text-left min-w-0 cursor-pointer"
                      >
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                        )}
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                item.kind === 'planning'
                                  ? 'bg-indigo-50 text-indigo-800'
                                  : 'bg-sky-50 text-sky-800'
                              }`}
                            >
                              {item.kind === 'planning'
                                ? `Planeación ${PERIOD_LABELS[item.data.periodType]}`
                                : `Clase ${formatDateEs(item.data.classDate)}`}
                            </span>
                            <span className="text-sm font-bold text-slate-900">
                              {item.kind === 'planning' ? item.data.periodLabel : item.data.title}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">
                            {item.data.teacherName} · {item.data.groupName} · {item.data.subject} ·{' '}
                            {item.data.submittedOnTime ? 'A tiempo' : 'Con retraso'}
                          </p>
                        </div>
                      </button>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${vMeta.badgeClass}`}
                        >
                          <span className={`w-2 h-2 rounded-full ${vMeta.dotClass}`} />
                          {effScore >= 0 ? `${effScore}% · ${vMeta.shortLabel}` : 'Pendiente'}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            item.kind === 'planning'
                              ? runPlanningAnalysis(item.data)
                              : runClassAnalysis(item.data)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B243E] hover:bg-[#13365a] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          <span>{item.data.aiScore >= 0 ? 'Reanalizar' : 'Analizar con IA'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (item.kind === 'planning') {
                              const p = item.data;
                              const obs =
                                getEffectiveScore(p) >= 0
                                  ? buildComplianceObservation('planning', getEffectiveScore(p), {
                                      missingTopics: p.aiMissingTopics,
                                      timeNotes: p.aiOutOfOrderNotes,
                                      hasExercises: p.aiHasExercises,
                                      hasActivities: p.aiHasActivities,
                                    })
                                  : undefined;
                              exportPlanningPdf(p, { observation: obs });
                            } else {
                              const c = item.data;
                              const linked = plannings.find((p) => p.id === c.planningId);
                              const obs =
                                getEffectiveScore(c) >= 0
                                  ? buildComplianceObservation('class', getEffectiveScore(c), {
                                      missingTopics: c.aiMissingTopics,
                                      hasExercises: c.aiHasExercises,
                                      hasActivities: c.aiHasActivities,
                                    })
                                  : undefined;
                              exportClassPdf(c, {
                                linkedPlanningLabel: linked?.periodLabel,
                                observation: obs,
                              });
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                          title="Imprimir o descargar PDF"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Imprimir / PDF</span>
                        </button>
                        {effScore >= 0 &&
                          (effScore < bonusConfig.fullMinPct || !item.data.submittedOnTime) &&
                          renderWaAlertTrigger({
                            title: `Alertar incumplimiento · ${item.data.teacherName}`,
                            label: 'WhatsApp',
                            className: 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb85a] text-white text-xs font-bold',
                            message:
                              `ALERTA DE INCUMPLIMIENTO\n` +
                              `Plantel: ${campusName(item.data.campus)}\n` +
                              `Tipo: ${item.kind === 'planning' ? `Planeación (${item.data.periodLabel})` : `Clase diaria (${formatDateEs(item.data.classDate)} · ${item.data.title})`}\n` +
                              `Docente: ${item.data.teacherName}\n` +
                              `Grupo y materia: ${item.data.groupName} · ${item.data.subject}\n` +
                              `Cumplimiento: ${effScore}% (mínimo bono completo: ${bonusConfig.fullMinPct}%)\n` +
                              `Puntualidad: ${item.data.submittedOnTime ? 'A tiempo' : 'Con retraso'}\n` +
                              (item.data.aiMissingTopics.length > 0
                                ? `Faltantes: ${item.data.aiMissingTopics.slice(0, 6).join(', ')}\n`
                                : '') +
                              `Aviso: Puede afectar el bono variable académico.`,
                          })}
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({
                              kind: item.kind,
                              id: item.data.id,
                              label:
                                item.kind === 'planning' ? item.data.periodLabel : item.data.title,
                            })
                          }
                          className="p-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="border-t border-slate-100 bg-slate-50/70 p-4 space-y-4">
                        {item.data.aiSummary ? (
                          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                            <p className="text-xs font-bold text-slate-900">
                              Dictamen automático · Cumple con el {item.data.aiScore}%
                            </p>
                            <div
                              className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                                item.data.aiScore < 85
                                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              }`}
                            >
                              {buildComplianceObservation(
                                item.kind,
                                item.data.aiScore,
                                {
                                  missingTopics: item.data.aiMissingTopics,
                                  timeNotes:
                                    item.kind === 'planning'
                                      ? item.data.aiOutOfOrderNotes
                                      : undefined,
                                  hasExercises: item.data.aiHasExercises,
                                  hasActivities: item.data.aiHasActivities,
                                }
                              )}
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              {item.data.aiSummary}
                            </p>
                            <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
                              <span className={item.data.aiHasExercises ? 'text-emerald-700' : 'text-rose-700'}>
                                {item.data.aiHasExercises ? '✓ Incluye ejercicios' : '✕ Sin ejercicios detectados'}
                              </span>
                              <span className={item.data.aiHasActivities ? 'text-emerald-700' : 'text-rose-700'}>
                                {item.data.aiHasActivities ? '✓ Incluye actividades' : '✕ Sin actividades detectadas'}
                              </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3">
                                <p className="font-bold text-emerald-900 mb-1">
                                  Temas cubiertos (
                                  {item.kind === 'planning'
                                    ? item.data.aiCoveredTopics.length
                                    : item.data.aiMatchedTopics.length}
                                  )
                                </p>
                                <ul className="list-disc pl-4 space-y-0.5 text-emerald-900 text-[11px]">
                                  {(item.kind === 'planning'
                                    ? item.data.aiCoveredTopics
                                    : item.data.aiMatchedTopics
                                  ).map((t, i) => (
                                    <li key={i}>{t}</li>
                                  ))}
                                </ul>
                              </div>
                              <div className="rounded-lg bg-rose-50/70 border border-rose-200 p-3">
                                <p className="font-bold text-rose-900 mb-1">
                                  Faltantes / pendientes ({item.data.aiMissingTopics.length})
                                </p>
                                {item.data.aiMissingTopics.length === 0 ? (
                                  <p className="text-[11px] text-rose-800">Sin omisiones relevantes.</p>
                                ) : (
                                  <ul className="list-disc pl-4 space-y-0.5 text-rose-900 text-[11px]">
                                    {item.data.aiMissingTopics.map((t, i) => (
                                      <li key={i}>{t}</li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </div>
                            {item.kind === 'planning' && item.data.aiOutOfOrderNotes && (
                              <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                                <strong>Secuencia / observaciones:</strong> {item.data.aiOutOfOrderNotes}
                              </p>
                            )}
                            {item.data.aiRecommendations.length > 0 && (
                              <div className="text-xs text-slate-700">
                                <p className="font-bold mb-1">Recomendaciones:</p>
                                <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                                  {item.data.aiRecommendations.map((rec, i) => (
                                    <li key={i}>{rec}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-4 text-xs text-slate-600">
                            Esta entrega aún no ha sido evaluada. Pulsa <strong>Analizar con IA</strong> arriba para obtener el porcentaje de coincidencia.
                          </div>
                        )}

                        {/* Admin Manual Override */}
                        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                          <p className="text-xs font-bold text-slate-900">Dictamen de Dirección</p>
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                            <select
                              value={draft.status}
                              onChange={(e) =>
                                setAdminDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: { ...draft, status: e.target.value as AcademicReviewStatus },
                                }))
                              }
                              className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                            >
                              <option value="enviado">Enviado</option>
                              <option value="revisado">Revisado</option>
                              <option value="observaciones">Con observaciones</option>
                            </select>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={draft.scoreText}
                              onChange={(e) =>
                                setAdminDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: { ...draft, scoreText: e.target.value },
                                }))
                              }
                              placeholder="% manual (opcional)"
                              className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                            />
                            <input
                              type="text"
                              value={draft.comment}
                              onChange={(e) =>
                                setAdminDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: { ...draft, comment: e.target.value },
                                }))
                              }
                              placeholder="Retroalimentación para el docente…"
                              className="sm:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-300"
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            {item.kind === 'class' &&
                            item.data.externalPlatformUrl &&
                            isSafeHttpUrl(item.data.externalPlatformUrl) ? (
                              <a
                                href={item.data.externalPlatformUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>Abrir en Moodle</span>
                              </a>
                            ) : (
                              <span className="text-[11px] text-slate-400">
                                Archivo: {item.data.sourceFileName}
                              </span>
                            )}
                            <div className="flex flex-wrap items-center gap-2">
                              {(() => {
                                const teacherRec = teachers.find(
                                  (t) => t.uid === item.data.teacherUid
                                );
                                const msg =
                                  `REVISIÓN DE ${item.kind === 'planning' ? 'PLANEACIÓN' : 'CLASE DIARIA'}\n` +
                                  `Docente: ${item.data.teacherName}\n` +
                                  `Grupo y materia: ${item.data.groupName} · ${item.data.subject}\n` +
                                  `Entrega: ${item.kind === 'planning' ? item.data.periodLabel : `${formatDateEs(item.data.classDate)} · ${item.data.title}`}\n` +
                                  `Cumplimiento: ${effScore >= 0 ? `${effScore}%` : 'Pendiente'}\n` +
                                  `Puntualidad: ${item.data.submittedOnTime ? 'A tiempo' : 'Con retraso'}\n` +
                                  (draft.comment.trim() ? `Observación Dirección: ${draft.comment.trim()}\n` : '') +
                                  (item.data.aiMissingTopics.length > 0
                                    ? `Faltantes: ${item.data.aiMissingTopics.slice(0, 6).join(', ')}\n`
                                    : '');
                                return (
                                  <>
                                    {teacherRec?.phoneDisplay && (
                                      <a
                                        href={buildWhatsAppAlertUrl(teacherRec.phoneDisplay, msg)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold"
                                      >
                                        <MessageCircle className="w-3.5 h-3.5" />
                                        <span>Avisar al docente</span>
                                      </a>
                                    )}
                                    {renderWaAlertTrigger({
                                      title: `Enviar revisión · ${item.data.teacherName}`,
                                      label: 'Enviar a Dirección',
                                      className: 'inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#25D366] hover:bg-[#1fb85a] text-white text-xs font-bold',
                                      message: msg,
                                    })}
                                  </>
                                );
                              })()}
                              <button
                                type="button"
                                onClick={() => handleSaveAdminReview(item)}
                                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                              >
                                Guardar dictamen
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* ADMIN VIEW 5: VISTA ALUMNO (REPASO) — Opción A vs Opción B Moodle */}
      {/* ================================================================= */}
      {isAdmin && adminViewMode === 'admin' && adminTab === 'student' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Comparativa de entrega al alumno (Vista previa interna)
              </h3>
              <p className="text-xs text-slate-500">
                Prueba aquí las dos opciones: un portal integrado de repaso o seguir dirigiendo al alumno a Moodle (prepasaltillo.com.mx).
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-1 shrink-0">
              <button
                type="button"
                onClick={() => setStudentOption('portal')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  studentOption === 'portal'
                    ? 'bg-[#0B243E] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Opción A: Portal Integrado
              </button>
              <button
                type="button"
                onClick={() => setStudentOption('moodle')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  studentOption === 'moodle'
                    ? 'bg-[#0B243E] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Opción B: Enlaces a Moodle
              </button>
            </div>
          </div>

          {studentOption === 'portal' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Mis Cursos Sidebar (Moodle-inspired card picker) */}
              <div className="lg:col-span-4 space-y-2.5">
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wide px-1">
                  Mis cursos ({assignments.length})
                </p>
                {assignments.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200 p-6 text-xs text-slate-500">
                    Crea asignaciones en <strong>Maestros y Grupos</strong> para previsualizar el aula.
                  </div>
                ) : (
                  assignments.map((a) => {
                    const count = publishedClasses.filter((c) => c.assignmentId === a.id).length;
                    const active = selectedStudentAsg?.id === a.id;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setSelectedStudentCourseId(a.id)}
                        className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0B243E] text-white border-[#0B243E] shadow-sm'
                            : 'bg-white text-slate-900 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <p className="text-[10px] font-bold uppercase opacity-75">
                          CLASES EN LÍNEA · {a.groupName}
                        </p>
                        <p className="text-sm font-bold leading-snug mt-0.5">
                          {a.moodleCourseName || `${a.subject} — ${a.teacherName}`}
                        </p>
                        <p className="text-[11px] opacity-80 mt-1">
                          {count} clase(s) listas para repaso
                        </p>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Classroom TEMAS DE CLASE grouped by Block / Week */}
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {selectedStudentAsg ? (
                  <>
                    <div className="bg-sky-700 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] text-sky-100">
                          Área personal / Mis cursos / {selectedStudentAsg.groupName} / TEMAS DE CLASE
                        </p>
                        <h4 className="text-base font-bold mt-0.5">
                          {selectedStudentAsg.moodleCourseName ||
                            `${selectedStudentAsg.subject} · ${selectedStudentAsg.teacherName}`}
                        </h4>
                      </div>
                      {selectedStudentAsg.moodleCourseUrl &&
                        isSafeHttpUrl(selectedStudentAsg.moodleCourseUrl) && (
                          <a
                            href={selectedStudentAsg.moodleCourseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Ver en Moodle</span>
                          </a>
                        )}
                    </div>

                    <div className="p-5 space-y-5">
                      {Object.keys(groupedByBlock).length === 0 ? (
                        <div className="rounded-xl bg-sky-50 border border-sky-200 p-5 text-xs text-sky-900">
                          En esta sección el alumno encontrará los apuntes y clases diarias que el docente suba para repasar a cualquier hora.
                        </div>
                      ) : (
                        Object.entries(groupedByBlock).map(([blockLabel, clsList]) => (
                          <div key={blockLabel} className="space-y-2">
                            <h5 className="text-xs font-bold text-slate-900 uppercase border-b border-slate-200 pb-1.5">
                              {blockLabel}
                            </h5>
                            <div className="space-y-2">
                              {clsList.map((cls) => (
                                <div
                                  key={cls.id}
                                  className="rounded-xl border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50"
                                >
                                  <div className="flex items-start gap-2.5 min-w-0">
                                    <FileText className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                                    <div className="min-w-0">
                                      <p className="text-xs font-bold text-slate-900 truncate">
                                        {cls.title}
                                      </p>
                                      <p className="text-[11px] text-slate-500">
                                        {formatDateEs(cls.classDate)} · {cls.fileType.toUpperCase()} ·{' '}
                                        {cls.sourceFileName}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    {cls.extractedText && (
                                      <button
                                        type="button"
                                        onClick={() => setReadingClass(cls)}
                                        className="px-3 py-1 rounded-lg bg-[#0B243E] text-white text-[11px] font-semibold cursor-pointer"
                                      >
                                        Repasar apuntes
                                      </button>
                                    )}
                                    {cls.externalPlatformUrl && isSafeHttpUrl(cls.externalPlatformUrl) && (
                                      <a
                                        href={cls.externalPlatformUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-2.5 py-1 rounded-lg border border-sky-200 bg-sky-50 text-sky-900 text-[11px] font-semibold"
                                      >
                                        Moodle
                                      </a>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                ) : (
                  <div className="p-10 text-center text-xs text-slate-500">
                    Selecciona un curso para ver sus temas de clase.
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Salones vinculados en Moodle (prepasaltillo.com.mx)
                  </h4>
                  <p className="text-xs text-slate-500">
                    Los alumnos siguen entrando a Moodle normalmente; Control Académico valida que cada semana/día coincida con la planeación y el programa oficial.
                  </p>
                </div>
                <a
                  href={MOODLE_BASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 hover:bg-sky-600 text-white text-xs font-semibold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir Área Personal Moodle</span>
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {assignments.map((a) => {
                  const url =
                    a.moodleCourseUrl && isSafeHttpUrl(a.moodleCourseUrl)
                      ? a.moodleCourseUrl
                      : MOODLE_BASE_URL;
                  return (
                    <div key={a.id} className="rounded-xl border border-slate-200 p-4 space-y-2">
                      <p className="text-[10px] font-bold uppercase text-sky-700">
                        {campusName(a.campus)} · {a.groupName}
                      </p>
                      <p className="text-sm font-bold text-slate-900">
                        {a.moodleCourseName || `${a.subject} — ${a.teacherName}`}
                      </p>
                      <p className="text-xs text-slate-500">{a.teacherName}</p>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline pt-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{a.moodleCourseUrl ? 'Ir directo al curso' : 'Abrir Moodle'}</span>
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* DOCENTE VIEW 1: MIS MATERIAS Y PROGRAMAS                          */}
      {/* ================================================================= */}
      {(!isAdmin || adminViewMode === 'teacher') && teacherTab === 'courses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignments.length === 0 ? (
            <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              Aún no tienes grupos ni materias asignadas. Solicita a Dirección que vincule tus grupos.
            </div>
          ) : (
            assignments.map((a) => {
              const prog = programMap.get(a.programId);
              const myPlans = plannings.filter((p) => p.assignmentId === a.id).length;
              const myCls = classes.filter((c) => c.assignmentId === a.id).length;
              return (
                <div
                  key={a.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-sky-700">
                        {campusName(a.campus)} · Grupo {a.groupName}
                      </p>
                      <h3 className="text-base font-bold text-slate-900">{a.subject}</h3>
                      {a.moodleCourseName && (
                        <p className="text-[11px] text-slate-500">Moodle: {a.moodleCourseName}</p>
                      )}
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                      {a.expectedWeeklyClasses}/sem
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Días: {a.scheduleDays.join(', ')} · {myPlans} planeación(es) · {myCls} clase(s)
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {prog && (
                      <button
                        type="button"
                        onClick={() => setReadingProgram(prog)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B243E] text-white text-xs font-semibold cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Leer Programa Oficial</span>
                      </button>
                    )}
                    {a.moodleCourseUrl && isSafeHttpUrl(a.moodleCourseUrl) && (
                      <a
                        href={a.moodleCourseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50 text-sky-900 text-xs font-semibold"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Mi curso Moodle</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* UPLOAD VIEW: SUBIR PLANEACIÓN (Admin y Docente)                   */}
      {/* ================================================================= */}
      {(((!isAdmin || adminViewMode === 'teacher') && teacherTab === 'planning') || (isAdmin && adminViewMode === 'admin' && adminTab === 'upload_planning')) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleSubmitPlanning}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3.5 h-fit"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                {plEditingId ? 'Corregir y volver a subir Planeación' : 'Subir Planeación'}
              </h3>
              {plEditingId && (
                <button
                  type="button"
                  onClick={() => {
                    setPlEditingId(null);
                    setPlPeriodLabel('');
                    setPlText('');
                    setPlSourceName('');
                    setPlFileType('manual');
                    setPlPhotos([]);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Al guardar, el sistema compara automáticamente tu planeación contra el <strong>programa de estudios</strong> y los <strong>tiempos destinados</strong>, indicando el porcentaje de coincidencia y si debes corregirla.
            </p>

            <select
              required
              value={plAssignmentId}
              onChange={(e) => setPlAssignmentId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
            >
              <option value="">Selecciona materia y grupo…</option>
              {assignments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.groupName} · {a.subject}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={plPeriodType}
                onChange={(e) => setPlPeriodType(e.target.value as AcademicPeriodType)}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
              >
                <option value="diaria">Diaria</option>
                <option value="semanal">Semanal</option>
                <option value="mensual">Mensual</option>
                <option value="semestral">Semestral</option>
              </select>
              <input
                type="text"
                value={plPeriodLabel}
                onChange={(e) => setPlPeriodLabel(e.target.value)}
                placeholder="Ej. Bloque 1 · Semana 2"
                className="px-3 py-2 text-xs rounded-lg border border-slate-300"
              />
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Del</label>
                <input
                  type="date"
                  required
                  value={plDateFrom}
                  onChange={(e) => setPlDateFrom(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">Al</label>
                <input
                  type="date"
                  required
                  value={plDateTo}
                  onChange={(e) => setPlDateTo(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                  Fecha límite acordada (opcional)
                </label>
                <input
                  type="date"
                  value={plDueDate}
                  onChange={(e) => setPlDueDate(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 space-y-2.5 text-center">
              <input
                ref={plFileRef}
                type="file"
                accept=".docx,.pdf,.txt,.md"
                onChange={(e) => void handlePlanningFile(e.target.files?.[0])}
                className="hidden"
              />
              <input
                ref={plCamRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => void handlePlanningCamera(e.target.files)}
                className="hidden"
              />
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => plFileRef.current?.click()}
                  disabled={plExtracting || plCamBusy}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-60 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  {plExtracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  <span>{plExtracting ? 'Leyendo archivo…' : 'Word (.docx) o PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => plCamRef.current?.click()}
                  disabled={plCamBusy || plExtracting}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-xs font-semibold text-white cursor-pointer"
                >
                  {plCamBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                  <span>
                    {plCamBusy ? `Leyendo foto (${plCamPct}%)…` : 'Tomar foto (Cámara)'}
                  </span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                En celular abre tu cámara; puedes tomar varias fotos seguidas para agregar más páginas.
              </p>
              {plSourceName && (
                <p className="text-[11px] font-semibold text-slate-700">{plSourceName}</p>
              )}
              {plPhotos.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  {plPhotos.map((ph, idx) => (
                    <div key={ph.id} className="relative group">
                      <img
                        src={ph.dataUrl}
                        alt={`Página ${idx + 1}`}
                        className="w-16 h-20 object-cover rounded-lg border border-slate-300 bg-white"
                      />
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/75 text-[10px] font-bold text-white">
                        P.{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPlPhotos((prev) => prev.filter((item) => item.id !== ph.id))}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow cursor-pointer"
                        aria-label="Quitar foto"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <textarea
              rows={5}
              value={plText}
              onChange={(e) => setPlText(e.target.value)}
              placeholder="Texto extraído o escribe/pega tu planeación con temas, fechas, ejercicios y actividades…"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={plBusy || plCamBusy}
                className="flex-1 min-w-[180px] py-2.5 rounded-lg bg-[#0B243E] hover:bg-[#13365a] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
              >
                {plBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>
                  {plBusy
                    ? 'Evaluando programa y tiempos…'
                    : plEditingId
                    ? 'Reenviar corrección y evaluar'
                    : 'Enviar y comparar vs Programa'}
                </span>
              </button>
              {(plText.trim().length > 0 || plPhotos.length > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    const asg = assignmentMap.get(plAssignmentId);
                    exportPlanningPdf(
                      {
                        id: plEditingId || 'borrador',
                        assignmentId: plAssignmentId,
                        programId: asg?.programId || '',
                        teacherUid: authCtx?.uid || '',
                        teacherName: asg?.teacherName || authCtx?.fullName || 'Docente',
                        subject: asg?.subject || 'Materia',
                        groupName: asg?.groupName || 'Grupo',
                        campus: asg?.campus || defaultCampusId,
                        periodType: plPeriodType,
                        periodLabel: plPeriodLabel.trim() || PERIOD_LABELS[plPeriodType],
                        dateFrom: plDateFrom,
                        dateTo: plDateTo,
                        dueDate: plDueDate,
                        submittedOnTime: true,
                        sourceFileName: plSourceName || 'Borrador',
                        fileType: plFileType,
                        extractedText: plText.trim(),
                        status: 'enviado',
                        aiScore: -1,
                        aiVerdict: 'pendiente',
                        aiSummary: '',
                        aiCoveredTopics: [],
                        aiMissingTopics: [],
                        aiOutOfOrderNotes: '',
                        aiHasExercises: false,
                        aiHasActivities: false,
                        aiRecommendations: [],
                        aiAnalyzedAt: '',
                        adminScoreOverride: -1,
                        adminComment: '',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                      },
                      { photos: plPhotos.map((p) => p.dataUrl) }
                    );
                  }}
                  className="px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir borrador</span>
                </button>
              )}
            </div>

            {lastPlanningFeedback && (
              <div
                className={`rounded-xl border p-3.5 text-xs space-y-2 ${
                  lastPlanningFeedback.warning
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                {lastPlanningFeedback.score >= 0 && (
                  <div className="flex items-center justify-between font-bold">
                    <span>Coincidencia: {lastPlanningFeedback.score}%</span>
                    {lastPlanningFeedback.score < 85 && (
                      <span className="text-rose-700">
                        Falta: {100 - lastPlanningFeedback.score}%
                      </span>
                    )}
                  </div>
                )}
                {lastPlanningFeedback.warning && (
                  <p className="font-bold text-rose-800">{lastPlanningFeedback.warning}</p>
                )}
                <p>{lastPlanningFeedback.summary}</p>
                {lastPlanningFeedback.timeNotes && (
                  <p className="text-[11px]">
                    <strong>Tiempos / secuencia:</strong> {lastPlanningFeedback.timeNotes}
                  </p>
                )}
                {lastPlanningFeedback.missingTopics.length > 0 && (
                  <ul className="list-disc pl-4 text-[11px] space-y-0.5">
                    {lastPlanningFeedback.missingTopics.slice(0, 5).map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                )}
                {lastPlanningFeedback.warning &&
                  renderWaAlertTrigger({
                    title: 'Alertar sobre Planeación',
                    label: 'Avisar por WhatsApp',
                    className: 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb85a] text-white text-[11px] font-bold',
                    message: `ALERTA DE PLANEACIÓN\nDocente: ${authCtx?.fullName || 'Docente'}\nCoincidencia: ${lastPlanningFeedback.score}%\n${lastPlanningFeedback.warning}`,
                  })}
              </div>
            )}
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Mis planeaciones enviadas ({plannings.length})
            </h3>
            {plannings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                Aún no has subido planeaciones.
              </div>
            ) : (
              plannings.map((p) => {
                const score = getEffectiveScore(p);
                const vMeta = getVerdictMeta(getEffectiveVerdict(p));
                const warning = buildComplianceWarning('planning', score, 85, {
                  missingTopics: p.aiMissingTopics,
                  timeNotes: p.aiOutOfOrderNotes,
                  hasExercises: p.aiHasExercises,
                  hasActivities: p.aiHasActivities,
                });
                const observation = buildComplianceObservation('planning', score, {
                  missingTopics: p.aiMissingTopics,
                  timeNotes: p.aiOutOfOrderNotes,
                  hasExercises: p.aiHasExercises,
                  hasActivities: p.aiHasActivities,
                });
                return (
                  <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {p.periodLabel} · {PERIOD_LABELS[p.periodType]}
                        </p>
                        <p className="text-xs text-slate-500">
                          {p.groupName} · {p.subject} · {formatDateEs(p.dateFrom)} al {formatDateEs(p.dateTo)}
                        </p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${vMeta.badgeClass}`}>
                        {score >= 0 ? `${score}% · ${vMeta.shortLabel}` : 'Pendiente'}
                      </span>
                    </div>

                    {warning && (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="font-semibold">{warning}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setPlEditingId(p.id);
                            setPlAssignmentId(p.assignmentId);
                            setPlPeriodType(p.periodType);
                            setPlPeriodLabel(p.periodLabel);
                            setPlDateFrom(p.dateFrom);
                            setPlDateTo(p.dateTo);
                            setPlDueDate(p.dueDate);
                            setPlSourceName(p.sourceFileName);
                            setPlFileType(p.fileType);
                            setPlText(p.extractedText);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="shrink-0 px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Corregir y volver a subir
                        </button>
                      </div>
                    )}

                    {!warning && score >= 0 && observation && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 font-semibold">
                        {observation}
                      </div>
                    )}
                    {p.aiSummary && <p className="text-xs text-slate-700">{p.aiSummary}</p>}
                    {p.aiOutOfOrderNotes && (
                      <p className="text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-700">
                        <strong>Tiempos y secuencia:</strong> {p.aiOutOfOrderNotes}
                      </p>
                    )}
                    {p.aiMissingTopics.length > 0 && (
                      <div className="text-[11px] text-rose-800">
                        <strong>Faltantes:</strong> {p.aiMissingTopics.join(' · ')}
                      </div>
                    )}
                    {p.adminComment && (
                      <p className="text-xs bg-amber-50 border border-amber-200 rounded-lg p-2 text-amber-900">
                        <strong>Dirección:</strong> {p.adminComment}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                      {warning &&
                        renderWaAlertTrigger({
                          title: `Alertar Planeación · ${p.teacherName}`,
                          label: 'Avisar por WhatsApp',
                          className: 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb85a] text-white text-[11px] font-bold',
                          message:
                            `ALERTA DE PLANEACIÓN\n` +
                            `Docente: ${p.teacherName}\n` +
                            `Grupo y materia: ${p.groupName} · ${p.subject}\n` +
                            `Periodo: ${p.periodLabel} (${formatDateEs(p.dateFrom)} al ${formatDateEs(p.dateTo)})\n` +
                            `Cumplimiento: ${score}%\n` +
                            `${warning}`,
                        })}
                      <button
                        type="button"
                        onClick={() =>
                          exportPlanningPdf(p, {
                            observation: score >= 0 ? observation : undefined,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Imprimir / PDF</span>
                      </button>
                      {!warning && (
                        <button
                          type="button"
                          onClick={() => {
                            setPlEditingId(p.id);
                            setPlAssignmentId(p.assignmentId);
                            setPlPeriodType(p.periodType);
                            setPlPeriodLabel(p.periodLabel);
                            setPlDateFrom(p.dateFrom);
                            setPlDateTo(p.dateTo);
                            setPlDueDate(p.dueDate);
                            setPlSourceName(p.sourceFileName);
                            setPlFileType(p.fileType);
                            setPlText(p.extractedText);
                            setPlPhotos([]);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="text-[11px] font-semibold text-sky-700 hover:underline cursor-pointer"
                        >
                          Actualizar / volver a subir
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* UPLOAD VIEW: SUBIR CLASE DIARIA (+ enlace Moodle, Admin y Docente)*/}
      {/* ================================================================= */}
      {(((!isAdmin || adminViewMode === 'teacher') && teacherTab === 'classes') || (isAdmin && adminViewMode === 'admin' && adminTab === 'upload_class')) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleSubmitClass}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3.5 h-fit"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                {clEditingId ? 'Corregir y volver a subir Clase Diaria' : 'Subir Clase Diaria'}
              </h3>
              {clEditingId && (
                <button
                  type="button"
                  onClick={() => {
                    setClEditingId(null);
                    setClTitle('');
                    setClText('');
                    setClSourceName('');
                    setClFileType('manual');
                    setClPhotos([]);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Se compara automáticamente contra tu planeación vinculada indicando el porcentaje de coincidencia y si faltan puntos por cubrir.
            </p>

            <select
              required
              value={clAssignmentId}
              onChange={(e) => setClAssignmentId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
            >
              <option value="">Selecciona materia y grupo…</option>
              {assignments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.groupName} · {a.subject}
                </option>
              ))}
            </select>

            <select
              value={clPlanningId}
              onChange={(e) => setClPlanningId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
            >
              <option value="">Sin planeación vinculada</option>
              {plannings
                .filter((p) => p.assignmentId === clAssignmentId)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.periodLabel} ({formatDateEs(p.dateFrom)}–{formatDateEs(p.dateTo)})
                  </option>
                ))}
            </select>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                  Fecha de clase
                </label>
                <input
                  type="date"
                  required
                  value={clDate}
                  onChange={(e) => setClDate(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                  Bloque / Semana
                </label>
                <input
                  type="text"
                  value={clWeekLabel}
                  onChange={(e) => setClWeekLabel(e.target.value)}
                  placeholder="Ej. Bloque 1 · Semana 2"
                  className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <input
              type="text"
              required
              value={clTitle}
              onChange={(e) => setClTitle(e.target.value)}
              placeholder="Título o tema de la clase"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />

            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 space-y-2.5 text-center">
              <input
                ref={clFileRef}
                type="file"
                accept=".docx,.pdf,.txt,.md"
                onChange={(e) => void handleClassFile(e.target.files?.[0])}
                className="hidden"
              />
              <input
                ref={clCamRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => void handleClassCamera(e.target.files)}
                className="hidden"
              />
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => clFileRef.current?.click()}
                  disabled={clExtracting || clCamBusy}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-60 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  {clExtracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  <span>{clExtracting ? 'Leyendo archivo…' : 'Word (.docx) o PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => clCamRef.current?.click()}
                  disabled={clCamBusy || clExtracting}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-xs font-semibold text-white cursor-pointer"
                >
                  {clCamBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                  <span>
                    {clCamBusy ? `Leyendo foto (${clCamPct}%)…` : 'Tomar foto (Cámara)'}
                  </span>
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                En celular abre tu cámara; puedes tomar varias fotos seguidas para agregar más páginas.
              </p>
              {clSourceName && <p className="text-[11px] font-semibold text-slate-700">{clSourceName}</p>}
              {clPhotos.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  {clPhotos.map((ph, idx) => (
                    <div key={ph.id} className="relative group">
                      <img
                        src={ph.dataUrl}
                        alt={`Página ${idx + 1}`}
                        className="w-16 h-20 object-cover rounded-lg border border-slate-300 bg-white"
                      />
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/75 text-[10px] font-bold text-white">
                        P.{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => setClPhotos((prev) => prev.filter((item) => item.id !== ph.id))}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow cursor-pointer"
                        aria-label="Quitar foto"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <textarea
              rows={5}
              value={clText}
              onChange={(e) => setClText(e.target.value)}
              placeholder="Contenido de la clase, ejemplos, ejercicios y actividades…"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />

            <input
              type="url"
              value={clExternalUrl}
              onChange={(e) => setClExternalUrl(e.target.value)}
              placeholder="Enlace en Moodle (ej. https://prepasaltillo.com.mx/course/view.php?id=720)"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
            />

            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={clPublishStudent}
                onChange={(e) => setClPublishStudent(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Incluir en Vista Alumno (Repaso)</span>
            </label>

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={clBusy || clCamBusy}
                className="flex-1 min-w-[180px] py-2.5 rounded-lg bg-[#0B243E] hover:bg-[#13365a] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
              >
                {clBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>
                  {clBusy
                    ? 'Guardando y comparando…'
                    : clEditingId
                    ? 'Reenviar corrección y evaluar'
                    : 'Enviar y comparar vs Planeación'}
                </span>
              </button>
              {(clText.trim().length > 0 || clPhotos.length > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    const asg = assignmentMap.get(clAssignmentId);
                    const linked = plannings.find((p) => p.id === clPlanningId);
                    exportClassPdf(
                      {
                        id: clEditingId || 'borrador',
                        assignmentId: clAssignmentId,
                        planningId: clPlanningId,
                        programId: asg?.programId || '',
                        teacherUid: authCtx?.uid || '',
                        teacherName: asg?.teacherName || authCtx?.fullName || 'Docente',
                        subject: asg?.subject || 'Materia',
                        groupName: asg?.groupName || 'Grupo',
                        campus: asg?.campus || defaultCampusId,
                        classDate: clDate,
                        weekLabel: clWeekLabel,
                        title: clTitle.trim() || `Clase diaria ${formatDateEs(clDate)}`,
                        sourceFileName: clSourceName || 'Borrador',
                        fileType: clFileType,
                        extractedText: clText.trim(),
                        externalPlatformUrl: clExternalUrl.trim(),
                        publishToStudentView: clPublishStudent,
                        submittedOnTime: true,
                        status: 'enviado',
                        aiScore: -1,
                        aiVerdict: 'pendiente',
                        aiSummary: '',
                        aiMatchedTopics: [],
                        aiMissingTopics: [],
                        aiHasExercises: false,
                        aiHasActivities: false,
                        aiRecommendations: [],
                        aiAnalyzedAt: '',
                        adminScoreOverride: -1,
                        adminComment: '',
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                      },
                      {
                        linkedPlanningLabel: linked?.periodLabel,
                        photos: clPhotos.map((p) => p.dataUrl),
                      }
                    );
                  }}
                  className="px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir borrador</span>
                </button>
              )}
            </div>

            {lastClassFeedback && (
              <div
                className={`rounded-xl border p-3.5 text-xs space-y-2 ${
                  lastClassFeedback.warning
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                {lastClassFeedback.score >= 0 && (
                  <div className="flex items-center justify-between font-bold">
                    <span>Coincidencia: {lastClassFeedback.score}%</span>
                    {lastClassFeedback.score < 85 && (
                      <span className="text-rose-700">
                        Falta: {100 - lastClassFeedback.score}%
                      </span>
                    )}
                  </div>
                )}
                {lastClassFeedback.warning && (
                  <p className="font-bold text-rose-800">{lastClassFeedback.warning}</p>
                )}
                <p>{lastClassFeedback.summary}</p>
                {lastClassFeedback.missingTopics.length > 0 && (
                  <ul className="list-disc pl-4 text-[11px] space-y-0.5">
                    {lastClassFeedback.missingTopics.slice(0, 5).map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                )}
                {lastClassFeedback.warning &&
                  renderWaAlertTrigger({
                    title: 'Alertar sobre Clase Diaria',
                    label: 'Avisar por WhatsApp',
                    className: 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb85a] text-white text-[11px] font-bold',
                    message: `ALERTA DE CLASE DIARIA\nDocente: ${authCtx?.fullName || 'Docente'}\nCoincidencia: ${lastClassFeedback.score}%\n${lastClassFeedback.warning}`,
                  })}
              </div>
            )}
          </form>

          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Mis clases diarias ({classes.length})
            </h3>
            {classes.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                Aún no has registrado clases diarias.
              </div>
            ) : (
              classes.map((c) => {
                const score = getEffectiveScore(c);
                const vMeta = getVerdictMeta(getEffectiveVerdict(c));
                const warning = buildComplianceWarning('class', score, 85, {
                  missingTopics: c.aiMissingTopics,
                  hasExercises: c.aiHasExercises,
                  hasActivities: c.aiHasActivities,
                });
                const observation = buildComplianceObservation('class', score, {
                  missingTopics: c.aiMissingTopics,
                  hasExercises: c.aiHasExercises,
                  hasActivities: c.aiHasActivities,
                });
                return (
                  <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{c.title}</p>
                        <p className="text-xs text-slate-500">
                          {formatDateEs(c.classDate)} · {c.groupName} · {c.subject}
                          {c.weekLabel ? ` · ${c.weekLabel}` : ''}
                        </p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${vMeta.badgeClass}`}>
                        {score >= 0 ? `${score}% · ${vMeta.shortLabel}` : 'Pendiente'}
                      </span>
                    </div>

                    {warning && (
                      <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="font-semibold">{warning}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setClEditingId(c.id);
                            setClAssignmentId(c.assignmentId);
                            setClPlanningId(c.planningId);
                            setClDate(c.classDate);
                            setClWeekLabel(c.weekLabel);
                            setClTitle(c.title);
                            setClSourceName(c.sourceFileName);
                            setClFileType(c.fileType);
                            setClText(c.extractedText);
                            setClExternalUrl(c.externalPlatformUrl);
                            setClPublishStudent(c.publishToStudentView);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="shrink-0 px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Corregir y volver a subir
                        </button>
                      </div>
                    )}

                    {!warning && score >= 0 && observation && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 font-semibold">
                        {observation}
                      </div>
                    )}
                    {c.aiSummary && <p className="text-xs text-slate-700">{c.aiSummary}</p>}
                    {c.aiMissingTopics.length > 0 && (
                      <div className="text-[11px] text-rose-800">
                        <strong>Puntos faltantes:</strong> {c.aiMissingTopics.join(' · ')}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-3 text-[11px]">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className={c.submittedOnTime ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                          <Clock className="w-3 h-3 inline mr-1" />
                          {c.submittedOnTime ? 'Entregada a tiempo' : 'Entregada con retraso'}
                        </span>
                        {c.externalPlatformUrl && isSafeHttpUrl(c.externalPlatformUrl) && (
                          <a
                            href={c.externalPlatformUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sky-700 font-semibold hover:underline"
                          >
                            <ExternalLink className="w-3 h-3 inline mr-1" />
                            Moodle
                          </a>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {warning &&
                          renderWaAlertTrigger({
                            title: `Alertar Clase Diaria · ${c.teacherName}`,
                            label: 'Avisar por WhatsApp',
                            className: 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb85a] text-white text-[11px] font-bold',
                            message:
                              `ALERTA DE CLASE DIARIA\n` +
                              `Docente: ${c.teacherName}\n` +
                              `Grupo y materia: ${c.groupName} · ${c.subject}\n` +
                              `Clase: ${c.title} (${formatDateEs(c.classDate)})\n` +
                              `Cumplimiento: ${score}%\n` +
                              `${warning}`,
                          })}
                        <button
                          type="button"
                          onClick={() => {
                            const linked = plannings.find((p) => p.id === c.planningId);
                            exportClassPdf(c, {
                              linkedPlanningLabel: linked?.periodLabel,
                              observation: score >= 0 ? observation : undefined,
                            });
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Imprimir / PDF</span>
                        </button>
                        {!warning && (
                          <button
                            type="button"
                            onClick={() => {
                              setClEditingId(c.id);
                              setClAssignmentId(c.assignmentId);
                              setClPlanningId(c.planningId);
                              setClDate(c.classDate);
                              setClWeekLabel(c.weekLabel);
                              setClTitle(c.title);
                              setClSourceName(c.sourceFileName);
                              setClFileType(c.fileType);
                              setClText(c.extractedText);
                              setClExternalUrl(c.externalPlatformUrl);
                              setClPublishStudent(c.publishToStudentView);
                              setClPhotos([]);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="font-semibold text-sky-700 hover:underline cursor-pointer"
                          >
                            Actualizar / volver a subir
                          </button>
                        )}
                      </div>
                    </div>
                    {c.adminComment && (
                      <p className="text-xs bg-amber-50 border border-amber-200 rounded-lg p-2 text-amber-900">
                        <strong>Dirección:</strong> {c.adminComment}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SHARED VIEW: BITÁCORAS DIARIAS (Admin & Docente)                  */}
      {/* ================================================================= */}
      {((isAdmin && adminViewMode === 'admin' && adminTab === 'bitacoras') ||
        ((!isAdmin || adminViewMode === 'teacher') && teacherTab === 'bitacoras')) && (
        <AcademicBitacorasSection
          isAdmin={isAdmin && adminViewMode === 'admin'}
          currentUid={authCtx?.uid || ''}
          defaultCampusId={defaultCampusId}
          assignments={assignments}
          programs={programs}
          classes={classes}
          bitacoras={bitacoras}
          onRefresh={async () => {
            if (authCtx) await loadAllData(authCtx);
          }}
          showToast={showToast}
          renderWaAlertTrigger={renderWaAlertTrigger}
        />
      )}

      {/* ================================================================= */}
      {/* MODALS: Program Reader / Class Reader / Delete Confirm            */}
      {/* ================================================================= */}

      {readingProgram && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
            <div className="bg-[#0B243E] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold">{readingProgram.title}</h4>
                <p className="text-xs text-sky-200">
                  {readingProgram.subject} · {readingProgram.semester}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReadingProgram(null)}
                className="p-1 rounded hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4">
              {readingProgram.topicsSummary.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-slate-800 mb-2">
                    Temas / Progresiones clave ({readingProgram.topicsSummary.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {readingProgram.topicsSummary.map((t, i) => (
                      <span
                        key={i}
                        className="text-[11px] px-2.5 py-1 rounded-md bg-sky-50 border border-sky-200 text-sky-900"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-slate-800 mb-2">Texto completo</p>
                <pre className="whitespace-pre-wrap text-xs text-slate-700 font-sans bg-slate-50 p-4 rounded-xl border border-slate-200 leading-relaxed">
                  {readingProgram.extractedText}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {readingClass && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
            <div className="bg-sky-700 text-white px-5 py-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-sky-100">
                  {readingClass.subject} · {readingClass.groupName} · {formatDateEs(readingClass.classDate)}
                </p>
                <h4 className="text-sm font-bold">{readingClass.title}</h4>
              </div>
              <button
                type="button"
                onClick={() => setReadingClass(null)}
                className="p-1 rounded hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4">
              <pre className="whitespace-pre-wrap text-sm text-slate-800 font-sans leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
                {readingClass.extractedText}
              </pre>
              {readingClass.externalPlatformUrl && isSafeHttpUrl(readingClass.externalPlatformUrl) && (
                <a
                  href={readingClass.externalPlatformUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir material complementario en Moodle</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {waPickerModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-xl overflow-hidden">
            <div className="bg-[#0B243E] text-white px-5 py-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h4 className="text-sm font-bold truncate">{waPickerModal.title}</h4>
                <p className="text-[11px] text-sky-200">
                  Elige a qué número de WhatsApp enviar este aviso:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWaPickerModal(null)}
                className="p-1 rounded hover:bg-white/15 cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              {alertWhatsapps.map((contact) => (
                <a
                  key={contact.id}
                  href={buildWhatsAppAlertUrl(contact.phone, waPickerModal.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{contact.label}</p>
                    <p className="text-[11px] text-emerald-800">{contact.phone}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#25D366] text-white text-[11px] font-bold shrink-0">
                    <MessageCircle className="w-3.5 h-3.5" />
                    Enviar
                  </span>
                </a>
              ))}
              <a
                href={buildWhatsAppAlertUrl('', waPickerModal.message)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#1fb85a]" />
                <span>Elegir otro contacto o grupo en WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl space-y-4">
            <h4 className="text-sm font-bold text-slate-900">Confirmar eliminación</h4>
            <p className="text-xs text-slate-600">
              ¿Deseas eliminar <strong>{confirmDelete.label}</strong>? Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-3.5 py-2 rounded-lg bg-rose-700 hover:bg-rose-600 text-xs font-semibold text-white cursor-pointer"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
