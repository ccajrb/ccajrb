import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { CampusId } from '../campusConfig';
import {
  auth,
  db,
  getProvisioningAuth,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  evaluateClassLocally,
  evaluatePlanningLocally,
  extractProgramTopicsLocally,
} from './academicLocalEvaluator';
import {
  isBootstrapAdminEmail,
  sanitizeUsername,
} from './campanasFirebaseService';

export type AcademicVerdict = 'pendiente' | 'cumple' | 'parcial' | 'no_cumple';
export type AcademicPeriodType = 'diaria' | 'semanal' | 'mensual' | 'semestral';
export type AcademicReviewStatus = 'enviado' | 'revisado' | 'observaciones';
export type AcademicCampusScope = CampusId | 'ambos';
export type AcademicSourceType = 'docx' | 'pdf' | 'txt' | 'manual';
export type AcademicClassSourceType = AcademicSourceType | 'link';

export const MOODLE_BASE_URL = 'https://prepasaltillo.com.mx/my/';

export const WEEKDAY_OPTIONS = [
  { id: 'Lun', label: 'Lun' },
  { id: 'Mar', label: 'Mar' },
  { id: 'Mié', label: 'Mié' },
  { id: 'Jue', label: 'Jue' },
  { id: 'Vie', label: 'Vie' },
  { id: 'Sáb', label: 'Sáb' },
] as const;

export const PERIOD_LABELS: Record<AcademicPeriodType, string> = {
  diaria: 'Diaria',
  semanal: 'Semanal',
  mensual: 'Mensual',
  semestral: 'Semestral',
};

export interface AcademicProgram {
  id: string;
  title: string;
  subject: string;
  semester: string;
  cycle: string;
  campus: AcademicCampusScope;
  sourceFileName: string;
  fileType: AcademicSourceType;
  extractedText: string;
  topicsSummary: string[];
  updatedByUid: string;
  updatedByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface AcademicAssignment {
  id: string;
  teacherUid: string;
  teacherName: string;
  teacherEmail: string;
  programId: string;
  subject: string;
  groupName: string;
  semester: string;
  campus: CampusId;
  scheduleDays: string[];
  expectedWeeklyClasses: number;
  moodleCourseName: string;
  moodleCourseUrl: string;
  active: boolean;
  createdByUid: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlanningAiResult {
  score: number;
  verdict: Exclude<AcademicVerdict, 'pendiente'>;
  summary: string;
  coveredTopics: string[];
  missingTopics: string[];
  outOfOrderNotes: string;
  hasExercises: boolean;
  hasActivities: boolean;
  recommendations: string[];
  analyzedAt: string;
}

export interface ClassAiResult {
  score: number;
  verdict: Exclude<AcademicVerdict, 'pendiente'>;
  summary: string;
  matchedTopics: string[];
  missingTopics: string[];
  hasExercises: boolean;
  hasActivities: boolean;
  recommendations: string[];
  analyzedAt: string;
}

export interface AcademicPlanning {
  id: string;
  assignmentId: string;
  programId: string;
  teacherUid: string;
  teacherName: string;
  subject: string;
  groupName: string;
  campus: CampusId;
  periodType: AcademicPeriodType;
  periodLabel: string;
  dateFrom: string;
  dateTo: string;
  dueDate: string;
  submittedOnTime: boolean;
  sourceFileName: string;
  fileType: AcademicSourceType;
  extractedText: string;
  status: AcademicReviewStatus;
  aiScore: number;
  aiVerdict: AcademicVerdict;
  aiSummary: string;
  aiCoveredTopics: string[];
  aiMissingTopics: string[];
  aiOutOfOrderNotes: string;
  aiHasExercises: boolean;
  aiHasActivities: boolean;
  aiRecommendations: string[];
  aiAnalyzedAt: string;
  adminScoreOverride: number;
  adminComment: string;
  createdAt: string;
  updatedAt: string;
}

export interface AcademicClass {
  id: string;
  assignmentId: string;
  planningId: string;
  programId: string;
  teacherUid: string;
  teacherName: string;
  subject: string;
  groupName: string;
  campus: CampusId;
  classDate: string;
  weekLabel: string;
  title: string;
  sourceFileName: string;
  fileType: AcademicClassSourceType;
  extractedText: string;
  externalPlatformUrl: string;
  publishToStudentView: boolean;
  submittedOnTime: boolean;
  status: AcademicReviewStatus;
  aiScore: number;
  aiVerdict: AcademicVerdict;
  aiSummary: string;
  aiMatchedTopics: string[];
  aiMissingTopics: string[];
  aiHasExercises: boolean;
  aiHasActivities: boolean;
  aiRecommendations: string[];
  aiAnalyzedAt: string;
  adminScoreOverride: number;
  adminComment: string;
  createdAt: string;
  updatedAt: string;
}

export type BitacoraConcordanceStatus = 'concuerda' | 'parcial' | 'no_concuerda' | 'sin_clase';
export type BitacoraReviewStatus = 'pendiente' | 'aprobado' | 'observaciones' | 'no_cumple';

export interface AcademicBitacora {
  id: string;
  assignmentId: string;
  programId: string;
  classId: string;
  teacherUid: string;
  teacherName: string;
  subject: string;
  groupName: string;
  campus: CampusId;
  entryDate: string;
  classTime: string;
  durationMinutes: number;
  topicsDeveloped: string;
  activitiesDone: string;
  observations: string;
  progressPct: number;
  evidenceNote: string;
  concordanceStatus: BitacoraConcordanceStatus;
  concordanceScore: number;
  concordanceSummary: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  reviewStatus: BitacoraReviewStatus;
  adminComment: string;
  createdAt: string;
  updatedAt: string;
}

export interface AcademicBitacoraPhoto {
  id: string;
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  dataUrl: string;
  teacherUid: string;
  campus: CampusId;
  createdAt: string;
}

export interface BitacoraComparisonResult {
  matchedClass: AcademicClass | null;
  dateDeltaDays: number | null;
  status: BitacoraConcordanceStatus;
  score: number;
  summary: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  programProgressEstimate: number | null;
}

export interface TeacherAccountSummary {
  uid: string;
  username: string;
  fullName: string;
  email: string;
  campus: AcademicCampusScope;
  phoneDisplay: string;
  active: boolean;
  createdAt: string;
}

export interface AcademicAuthContext {
  isAdmin: boolean;
  isDocente: boolean;
  fullName: string;
  email: string;
  uid: string;
  campus: AcademicCampusScope;
  active: boolean;
}

function toIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now().toString(36)}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function clamp(str: unknown, max: number): string {
  return String(str ?? '').trim().slice(0, max);
}

function sanitizeDateYmd(val: string | undefined, fallback?: string): string {
  const cleaned = String(val || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) return cleaned;
  return fallback || new Date().toISOString().slice(0, 10);
}

function normalizeStringList(val: unknown, maxItems: number, maxLen = 200): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((x) => clamp(x, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function computeVerdictFromScore(score: number): AcademicVerdict {
  if (score < 0) return 'pendiente';
  if (score >= 85) return 'cumple';
  if (score >= 65) return 'parcial';
  return 'no_cumple';
}

export function getEffectiveScore(item: { aiScore: number; adminScoreOverride: number }): number {
  return item.adminScoreOverride >= 0 ? item.adminScoreOverride : item.aiScore;
}

export function getEffectiveVerdict(item: {
  aiScore: number;
  aiVerdict: AcademicVerdict;
  adminScoreOverride: number;
}): AcademicVerdict {
  const score = getEffectiveScore(item);
  if (item.adminScoreOverride >= 0) return computeVerdictFromScore(score);
  return item.aiVerdict || computeVerdictFromScore(score);
}

export function getVerdictMeta(verdict: AcademicVerdict): {
  label: string;
  shortLabel: string;
  badgeClass: string;
  dotClass: string;
  barClass: string;
  hexBg: [number, number, number];
  hexText: [number, number, number];
} {
  switch (verdict) {
    case 'cumple':
      return {
        label: 'Cumple (≥85%)',
        shortLabel: 'Cumple',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        dotClass: 'bg-emerald-500',
        barClass: 'bg-emerald-500',
        hexBg: [220, 252, 231],
        hexText: [22, 101, 52],
      };
    case 'parcial':
      return {
        label: 'Parcial (65–84%)',
        shortLabel: 'Parcial',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
        dotClass: 'bg-amber-500',
        barClass: 'bg-amber-500',
        hexBg: [254, 243, 199],
        hexText: [146, 64, 14],
      };
    case 'no_cumple':
      return {
        label: 'No cumple (<65%)',
        shortLabel: 'No cumple',
        badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
        dotClass: 'bg-rose-500',
        barClass: 'bg-rose-500',
        hexBg: [254, 226, 226],
        hexText: [153, 27, 27],
      };
    default:
      return {
        label: 'Sin analizar',
        shortLabel: 'Pendiente',
        badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
        dotClass: 'bg-slate-400',
        barClass: 'bg-slate-300',
        hexBg: [241, 245, 249],
        hexText: [71, 85, 105],
      };
  }
}

export async function resolveAcademicAuth(user: User): Promise<AcademicAuthContext> {
  if (!user.emailVerified) {
    return {
      isAdmin: false,
      isDocente: false,
      fullName: user.displayName || user.email || '',
      email: user.email || '',
      uid: user.uid,
      campus: 'saltillo',
      active: false,
    };
  }

  let isAdmin = isBootstrapAdminEmail(user.email);
  if (!isAdmin) {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', user.uid));
      isAdmin = adminSnap.exists();
    } catch {
      isAdmin = false;
    }
  }

  let fullName = user.displayName || user.email?.split('@')[0] || 'Usuario';
  let campus: AcademicCampusScope = 'ambos';
  let active = isAdmin;
  let role = isAdmin ? 'admin' : '';

  try {
    const profileSnap = await getDoc(doc(db, 'users', user.uid));
    if (profileSnap.exists()) {
      const d = profileSnap.data();
      fullName = String(d.fullName || fullName);
      const c = String(d.campus || 'saltillo');
      campus = c === 'ramos-arizpe' || c === 'ambos' ? c : 'saltillo';
      active = Boolean(d.active);
      role = String(d.role || '');
    }
  } catch {
    // Bootstrap admins can work even without a users/{uid} profile doc
  }

  return {
    isAdmin,
    isDocente: !isAdmin && active && role === 'docente',
    fullName,
    email: user.email || '',
    uid: user.uid,
    campus,
    active: isAdmin || active,
  };
}

// =========================================================================
// Study Programs CRUD
// =========================================================================

export async function listAcademicPrograms(): Promise<AcademicProgram[]> {
  const path = 'academicPrograms';
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          title: String(d.title || ''),
          subject: String(d.subject || ''),
          semester: String(d.semester || ''),
          cycle: String(d.cycle || ''),
          campus:
            d.campus === 'saltillo' || d.campus === 'ramos-arizpe' ? d.campus : 'ambos',
          sourceFileName: String(d.sourceFileName || ''),
          fileType:
            d.fileType === 'docx' || d.fileType === 'pdf' || d.fileType === 'txt'
              ? d.fileType
              : 'manual',
          extractedText: String(d.extractedText || ''),
          topicsSummary: normalizeStringList(d.topicsSummary, 80, 220),
          updatedByUid: String(d.updatedByUid || ''),
          updatedByName: String(d.updatedByName || ''),
          createdAt: toIso(d.createdAt),
          updatedAt: toIso(d.updatedAt),
        } satisfies AcademicProgram;
      })
      .sort((a, b) => a.subject.localeCompare(b.subject, 'es'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAcademicProgram(input: {
  id?: string;
  title: string;
  subject: string;
  semester: string;
  cycle: string;
  campus: AcademicCampusScope;
  sourceFileName: string;
  fileType: AcademicSourceType;
  extractedText: string;
  topicsSummary: string[];
  updatedByUid: string;
  updatedByName: string;
}): Promise<string> {
  const id = input.id && /^[a-zA-Z0-9_-]+$/.test(input.id) ? input.id : makeDocId('prog');
  const path = `academicPrograms/${id}`;
  const payload = {
    id,
    title: clamp(input.title, 180),
    subject: clamp(input.subject, 120),
    semester: clamp(input.semester, 60) || '1º Semestre',
    cycle: clamp(input.cycle, 40),
    campus: input.campus,
    sourceFileName: clamp(input.sourceFileName, 200),
    fileType: input.fileType,
    extractedText: clamp(input.extractedText, 440000),
    topicsSummary: normalizeStringList(input.topicsSummary, 80, 180),
    updatedByUid: input.updatedByUid,
    updatedByName: clamp(input.updatedByName, 120),
    updatedAt: serverTimestamp(),
  };

  try {
    if (input.id) {
      await updateDoc(doc(db, 'academicPrograms', id), payload);
    } else {
      await setDoc(doc(db, 'academicPrograms', id), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteAcademicProgram(id: string): Promise<void> {
  const path = `academicPrograms/${id}`;
  try {
    await deleteDoc(doc(db, 'academicPrograms', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =========================================================================
// Teacher Accounts (Admin provisioning)
// =========================================================================

export async function listTeacherUsers(): Promise<TeacherAccountSummary[]> {
  const path = 'users';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('role', '==', 'docente'), limit(200))
    );
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          uid: String(d.uid || docSnap.id),
          username: String(d.username || ''),
          fullName: String(d.fullName || ''),
          email: String(d.email || ''),
          campus:
            d.campus === 'saltillo' || d.campus === 'ramos-arizpe' ? d.campus : 'ambos',
          phoneDisplay: String(d.phoneDisplay || ''),
          active: Boolean(d.active),
          createdAt: toIso(d.createdAt),
        } satisfies TeacherAccountSummary;
      })
      .sort((a, b) => a.fullName.localeCompare(b.fullName, 'es'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function provisionTeacherAccount(input: {
  fullName: string;
  username: string;
  email: string;
  password: string;
  campus: AcademicCampusScope;
  phone: string;
}): Promise<TeacherAccountSummary> {
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanName = clamp(input.fullName, 120);
  const rawUser = sanitizeUsername(input.username || cleanEmail.split('@')[0] || 'docente');
  const username = rawUser.length >= 3 ? rawUser : `doc${Date.now().toString(36).slice(-4)}`;
  const digits = input.phone.replace(/\D/g, '').slice(0, 15);

  const secAuth = getProvisioningAuth();
  try {
    const cred = await createUserWithEmailAndPassword(secAuth, cleanEmail, input.password);
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Verification email may be rate-limited; admin can advise teacher to retry
    }
    const uid = cred.user.uid;
    await signOut(secAuth);

    const path = `users/${uid}`;
    try {
      await setDoc(doc(db, 'users', uid), {
        uid,
        username,
        fullName: cleanName,
        role: 'docente',
        campus: input.campus,
        email: cleanEmail,
        phoneRaw: digits,
        phoneDisplay: digits.length === 10
          ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
          : clamp(input.phone, 24),
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }

    return {
      uid,
      username,
      fullName: cleanName,
      email: cleanEmail,
      campus: input.campus,
      phoneDisplay: clamp(input.phone, 24),
      active: true,
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    try {
      await signOut(secAuth);
    } catch {
      // ignore
    }
    throw err;
  }
}

export async function toggleTeacherActive(uid: string, active: boolean): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// =========================================================================
// Assignments CRUD
// =========================================================================

export async function listAcademicAssignments(
  isAdmin: boolean,
  uid: string
): Promise<AcademicAssignment[]> {
  const path = 'academicAssignments';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(400))
      : query(collection(db, path), where('teacherUid', '==', uid), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: String(d.id || docSnap.id),
          teacherUid: String(d.teacherUid || ''),
          teacherName: String(d.teacherName || ''),
          teacherEmail: String(d.teacherEmail || ''),
          programId: String(d.programId || ''),
          subject: String(d.subject || ''),
          groupName: String(d.groupName || ''),
          semester: String(d.semester || ''),
          campus: d.campus === 'ramos-arizpe' ? 'ramos-arizpe' : 'saltillo',
          scheduleDays: normalizeStringList(d.scheduleDays, 7, 16),
          expectedWeeklyClasses: Math.max(1, Math.min(30, Number(d.expectedWeeklyClasses) || 3)),
          moodleCourseName: String(d.moodleCourseName || ''),
          moodleCourseUrl: String(d.moodleCourseUrl || ''),
          active: d.active !== false,
          createdByUid: String(d.createdByUid || ''),
          createdAt: toIso(d.createdAt),
          updatedAt: toIso(d.updatedAt),
        } satisfies AcademicAssignment;
      })
      .sort((a, b) => a.groupName.localeCompare(b.groupName, 'es') || a.subject.localeCompare(b.subject, 'es'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAcademicAssignment(input: {
  id?: string;
  teacherUid: string;
  teacherName: string;
  teacherEmail: string;
  programId: string;
  subject: string;
  groupName: string;
  semester: string;
  campus: CampusId;
  scheduleDays: string[];
  expectedWeeklyClasses: number;
  moodleCourseName: string;
  moodleCourseUrl: string;
  active: boolean;
  createdByUid: string;
}): Promise<string> {
  const id = input.id && /^[a-zA-Z0-9_-]+$/.test(input.id) ? input.id : makeDocId('asg');
  const path = `academicAssignments/${id}`;
  const cleanMoodleUrl = clamp(input.moodleCourseUrl, 400);

  const basePayload = {
    teacherUid: input.teacherUid,
    teacherName: clamp(input.teacherName, 120),
    teacherEmail: clamp(input.teacherEmail, 160),
    programId: input.programId,
    subject: clamp(input.subject, 120),
    groupName: clamp(input.groupName, 80),
    semester: clamp(input.semester, 60),
    campus: input.campus,
    scheduleDays: normalizeStringList(input.scheduleDays, 7, 16),
    expectedWeeklyClasses: Math.max(1, Math.min(30, Math.round(Number(input.expectedWeeklyClasses) || 3))),
    moodleCourseName: clamp(input.moodleCourseName, 160),
    moodleCourseUrl: cleanMoodleUrl && isSafeHttpUrl(cleanMoodleUrl) ? cleanMoodleUrl : '',
    active: input.active,
    updatedAt: serverTimestamp(),
  };

  try {
    if (input.id) {
      await updateDoc(doc(db, 'academicAssignments', id), basePayload);
    } else {
      await setDoc(doc(db, 'academicAssignments', id), {
        id,
        ...basePayload,
        createdByUid: input.createdByUid,
        createdAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteAcademicAssignment(id: string): Promise<void> {
  const path = `academicAssignments/${id}`;
  try {
    await deleteDoc(doc(db, 'academicAssignments', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =========================================================================
// Lesson Plannings CRUD
// =========================================================================

function parsePlanningDoc(docId: string, d: Record<string, unknown>): AcademicPlanning {
  return {
    id: String(d.id || docId),
    assignmentId: String(d.assignmentId || ''),
    programId: String(d.programId || ''),
    teacherUid: String(d.teacherUid || ''),
    teacherName: String(d.teacherName || ''),
    subject: String(d.subject || ''),
    groupName: String(d.groupName || ''),
    campus: d.campus === 'ramos-arizpe' ? 'ramos-arizpe' : 'saltillo',
    periodType:
      d.periodType === 'diaria' ||
      d.periodType === 'semanal' ||
      d.periodType === 'mensual' ||
      d.periodType === 'semestral'
        ? d.periodType
        : 'semanal',
    periodLabel: String(d.periodLabel || ''),
    dateFrom: String(d.dateFrom || ''),
    dateTo: String(d.dateTo || ''),
    dueDate: String(d.dueDate || ''),
    submittedOnTime: d.submittedOnTime !== false,
    sourceFileName: String(d.sourceFileName || ''),
    fileType:
      d.fileType === 'docx' || d.fileType === 'pdf' || d.fileType === 'txt'
        ? d.fileType
        : 'manual',
    extractedText: String(d.extractedText || ''),
    status:
      d.status === 'revisado' || d.status === 'observaciones' ? d.status : 'enviado',
    aiScore: typeof d.aiScore === 'number' ? d.aiScore : -1,
    aiVerdict:
      d.aiVerdict === 'cumple' || d.aiVerdict === 'parcial' || d.aiVerdict === 'no_cumple'
        ? d.aiVerdict
        : 'pendiente',
    aiSummary: String(d.aiSummary || ''),
    aiCoveredTopics: normalizeStringList(d.aiCoveredTopics, 60, 220),
    aiMissingTopics: normalizeStringList(d.aiMissingTopics, 60, 220),
    aiOutOfOrderNotes: String(d.aiOutOfOrderNotes || ''),
    aiHasExercises: Boolean(d.aiHasExercises),
    aiHasActivities: Boolean(d.aiHasActivities),
    aiRecommendations: normalizeStringList(d.aiRecommendations, 20, 240),
    aiAnalyzedAt: String(d.aiAnalyzedAt || ''),
    adminScoreOverride: typeof d.adminScoreOverride === 'number' ? d.adminScoreOverride : -1,
    adminComment: String(d.adminComment || ''),
    createdAt: toIso(d.createdAt),
    updatedAt: toIso(d.updatedAt),
  };
}

export async function listAcademicPlannings(
  isAdmin: boolean,
  uid: string
): Promise<AcademicPlanning[]> {
  const path = 'academicPlannings';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(400))
      : query(collection(db, path), where('teacherUid', '==', uid), limit(250));
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => parsePlanningDoc(docSnap.id, docSnap.data()))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAcademicPlanning(input: {
  assignment: AcademicAssignment;
  periodType: AcademicPeriodType;
  periodLabel: string;
  dateFrom: string;
  dateTo: string;
  dueDate: string;
  sourceFileName: string;
  fileType: AcademicSourceType;
  extractedText: string;
}): Promise<string> {
  const id = makeDocId('plan');
  const path = `academicPlannings/${id}`;
  const todayYmd = new Date().toISOString().slice(0, 10);
  const due = input.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(input.dueDate) ? input.dueDate : '';
  const submittedOnTime = !due || todayYmd <= due;

  try {
    await setDoc(doc(db, 'academicPlannings', id), {
      id,
      assignmentId: input.assignment.id,
      programId: input.assignment.programId,
      teacherUid: input.assignment.teacherUid,
      teacherName: clamp(input.assignment.teacherName, 120),
      subject: clamp(input.assignment.subject, 120),
      groupName: clamp(input.assignment.groupName, 80),
      campus: input.assignment.campus,
      periodType: input.periodType,
      periodLabel: clamp(input.periodLabel, 120) || PERIOD_LABELS[input.periodType],
      dateFrom: sanitizeDateYmd(input.dateFrom, todayYmd),
      dateTo: sanitizeDateYmd(input.dateTo, todayYmd),
      dueDate: due,
      submittedOnTime,
      sourceFileName: clamp(input.sourceFileName, 200),
      fileType: input.fileType,
      extractedText: clamp(input.extractedText, 390000),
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
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAcademicPlanningSubmission(
  id: string,
  input: {
    periodType: AcademicPeriodType;
    periodLabel: string;
    dateFrom: string;
    dateTo: string;
    dueDate: string;
    sourceFileName: string;
    fileType: AcademicSourceType;
    extractedText: string;
  }
): Promise<void> {
  const path = `academicPlannings/${id}`;
  const todayYmd = new Date().toISOString().slice(0, 10);
  const due = input.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(input.dueDate) ? input.dueDate : '';
  const submittedOnTime = !due || todayYmd <= due;

  try {
    await updateDoc(doc(db, 'academicPlannings', id), {
      periodType: input.periodType,
      periodLabel: clamp(input.periodLabel, 120) || PERIOD_LABELS[input.periodType],
      dateFrom: sanitizeDateYmd(input.dateFrom, todayYmd),
      dateTo: sanitizeDateYmd(input.dateTo, todayYmd),
      dueDate: due,
      submittedOnTime,
      sourceFileName: clamp(input.sourceFileName, 200),
      fileType: input.fileType,
      extractedText: clamp(input.extractedText, 390000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateAcademicPlanningAnalysis(
  id: string,
  result: PlanningAiResult
): Promise<void> {
  const path = `academicPlannings/${id}`;
  try {
    await updateDoc(doc(db, 'academicPlannings', id), {
      aiScore: Math.max(0, Math.min(100, Math.round(result.score))),
      aiVerdict: result.verdict,
      aiSummary: clamp(result.summary, 1950),
      aiCoveredTopics: normalizeStringList(result.coveredTopics, 60, 200),
      aiMissingTopics: normalizeStringList(result.missingTopics, 60, 200),
      aiOutOfOrderNotes: clamp(result.outOfOrderNotes, 950),
      aiHasExercises: Boolean(result.hasExercises),
      aiHasActivities: Boolean(result.hasActivities),
      aiRecommendations: normalizeStringList(result.recommendations, 20, 220),
      aiAnalyzedAt: clamp(result.analyzedAt, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function reviewAcademicPlanning(
  id: string,
  input: { status: AcademicReviewStatus; adminScoreOverride: number; adminComment: string }
): Promise<void> {
  const path = `academicPlannings/${id}`;
  const override =
    input.adminScoreOverride >= 0 ? Math.max(0, Math.min(100, Math.round(input.adminScoreOverride))) : -1;
  try {
    await updateDoc(doc(db, 'academicPlannings', id), {
      status: input.status,
      adminScoreOverride: override,
      adminComment: clamp(input.adminComment, 980),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAcademicPlanning(id: string): Promise<void> {
  const path = `academicPlannings/${id}`;
  try {
    await deleteDoc(doc(db, 'academicPlannings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =========================================================================
// Daily Classes CRUD
// =========================================================================

function parseClassDoc(docId: string, d: Record<string, unknown>): AcademicClass {
  return {
    id: String(d.id || docId),
    assignmentId: String(d.assignmentId || ''),
    planningId: String(d.planningId || ''),
    programId: String(d.programId || ''),
    teacherUid: String(d.teacherUid || ''),
    teacherName: String(d.teacherName || ''),
    subject: String(d.subject || ''),
    groupName: String(d.groupName || ''),
    campus: d.campus === 'ramos-arizpe' ? 'ramos-arizpe' : 'saltillo',
    classDate: String(d.classDate || ''),
    weekLabel: String(d.weekLabel || ''),
    title: String(d.title || ''),
    sourceFileName: String(d.sourceFileName || ''),
    fileType:
      d.fileType === 'docx' ||
      d.fileType === 'pdf' ||
      d.fileType === 'txt' ||
      d.fileType === 'link'
        ? d.fileType
        : 'manual',
    extractedText: String(d.extractedText || ''),
    externalPlatformUrl: String(d.externalPlatformUrl || ''),
    publishToStudentView: d.publishToStudentView !== false,
    submittedOnTime: d.submittedOnTime !== false,
    status:
      d.status === 'revisado' || d.status === 'observaciones' ? d.status : 'enviado',
    aiScore: typeof d.aiScore === 'number' ? d.aiScore : -1,
    aiVerdict:
      d.aiVerdict === 'cumple' || d.aiVerdict === 'parcial' || d.aiVerdict === 'no_cumple'
        ? d.aiVerdict
        : 'pendiente',
    aiSummary: String(d.aiSummary || ''),
    aiMatchedTopics: normalizeStringList(d.aiMatchedTopics, 60, 220),
    aiMissingTopics: normalizeStringList(d.aiMissingTopics, 60, 220),
    aiHasExercises: Boolean(d.aiHasExercises),
    aiHasActivities: Boolean(d.aiHasActivities),
    aiRecommendations: normalizeStringList(d.aiRecommendations, 20, 240),
    aiAnalyzedAt: String(d.aiAnalyzedAt || ''),
    adminScoreOverride: typeof d.adminScoreOverride === 'number' ? d.adminScoreOverride : -1,
    adminComment: String(d.adminComment || ''),
    createdAt: toIso(d.createdAt),
    updatedAt: toIso(d.updatedAt),
  };
}

export async function listAcademicClasses(
  isAdmin: boolean,
  uid: string
): Promise<AcademicClass[]> {
  const path = 'academicClasses';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(600))
      : query(collection(db, path), where('teacherUid', '==', uid), limit(300));
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => parseClassDoc(docSnap.id, docSnap.data()))
      .sort((a, b) => b.classDate.localeCompare(a.classDate) || b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAcademicClass(input: {
  assignment: AcademicAssignment;
  planningId: string;
  classDate: string;
  weekLabel: string;
  title: string;
  sourceFileName: string;
  fileType: AcademicClassSourceType;
  extractedText: string;
  externalPlatformUrl: string;
  publishToStudentView: boolean;
}): Promise<string> {
  const id = makeDocId('cls');
  const path = `academicClasses/${id}`;
  const todayYmd = new Date().toISOString().slice(0, 10);
  const clsDate = sanitizeDateYmd(input.classDate, todayYmd);
  const cleanUrl = clamp(input.externalPlatformUrl, 400);
  const submittedOnTime = todayYmd <= clsDate;

  try {
    await setDoc(doc(db, 'academicClasses', id), {
      id,
      assignmentId: input.assignment.id,
      planningId: clamp(input.planningId, 128),
      programId: input.assignment.programId,
      teacherUid: input.assignment.teacherUid,
      teacherName: clamp(input.assignment.teacherName, 120),
      subject: clamp(input.assignment.subject, 120),
      groupName: clamp(input.assignment.groupName, 80),
      campus: input.assignment.campus,
      classDate: clsDate,
      weekLabel: clamp(input.weekLabel, 80),
      title: clamp(input.title, 180),
      sourceFileName: clamp(input.sourceFileName, 200),
      fileType: input.fileType,
      extractedText: clamp(input.extractedText, 340000),
      externalPlatformUrl: cleanUrl && isSafeHttpUrl(cleanUrl) ? cleanUrl : '',
      publishToStudentView: Boolean(input.publishToStudentView),
      submittedOnTime,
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
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAcademicClassSubmission(
  id: string,
  input: {
    planningId: string;
    classDate: string;
    weekLabel: string;
    title: string;
    sourceFileName: string;
    fileType: AcademicClassSourceType;
    extractedText: string;
    externalPlatformUrl: string;
    publishToStudentView: boolean;
  }
): Promise<void> {
  const path = `academicClasses/${id}`;
  const todayYmd = new Date().toISOString().slice(0, 10);
  const clsDate = sanitizeDateYmd(input.classDate, todayYmd);
  const cleanUrl = clamp(input.externalPlatformUrl, 400);
  const submittedOnTime = todayYmd <= clsDate;

  try {
    await updateDoc(doc(db, 'academicClasses', id), {
      planningId: clamp(input.planningId, 128),
      classDate: clsDate,
      weekLabel: clamp(input.weekLabel, 80),
      title: clamp(input.title, 180),
      sourceFileName: clamp(input.sourceFileName, 200),
      fileType: input.fileType,
      extractedText: clamp(input.extractedText, 340000),
      externalPlatformUrl: cleanUrl && isSafeHttpUrl(cleanUrl) ? cleanUrl : '',
      publishToStudentView: Boolean(input.publishToStudentView),
      submittedOnTime,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateAcademicClassAnalysis(
  id: string,
  result: ClassAiResult
): Promise<void> {
  const path = `academicClasses/${id}`;
  try {
    await updateDoc(doc(db, 'academicClasses', id), {
      aiScore: Math.max(0, Math.min(100, Math.round(result.score))),
      aiVerdict: result.verdict,
      aiSummary: clamp(result.summary, 1950),
      aiMatchedTopics: normalizeStringList(result.matchedTopics, 60, 200),
      aiMissingTopics: normalizeStringList(result.missingTopics, 60, 200),
      aiHasExercises: Boolean(result.hasExercises),
      aiHasActivities: Boolean(result.hasActivities),
      aiRecommendations: normalizeStringList(result.recommendations, 20, 220),
      aiAnalyzedAt: clamp(result.analyzedAt, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function reviewAcademicClass(
  id: string,
  input: { status: AcademicReviewStatus; adminScoreOverride: number; adminComment: string }
): Promise<void> {
  const path = `academicClasses/${id}`;
  const override =
    input.adminScoreOverride >= 0 ? Math.max(0, Math.min(100, Math.round(input.adminScoreOverride))) : -1;
  try {
    await updateDoc(doc(db, 'academicClasses', id), {
      status: input.status,
      adminScoreOverride: override,
      adminComment: clamp(input.adminComment, 980),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAcademicClass(id: string): Promise<void> {
  const path = `academicClasses/${id}`;
  try {
    await deleteDoc(doc(db, 'academicClasses', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =========================================================================
// Server AI API Calls (authenticated with Firebase ID Token)
// =========================================================================

async function authedAiPost<T>(endpoint: string, body: Record<string, unknown>): Promise<T> {
  const user = auth.currentUser;
  if (!user) throw new Error('Inicia sesión para ejecutar el análisis automático.');
  const token = await user.getIdToken();
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('__AI_ENDPOINT_UNAVAILABLE__');
  }
  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) {
    throw new Error(data?.error || 'El servidor no pudo completar el análisis automático.');
  }
  if (!data || typeof data !== 'object') {
    throw new Error('__AI_ENDPOINT_UNAVAILABLE__');
  }
  return data;
}

export async function extractProgramTopicsApi(input: {
  programText: string;
  subject: string;
}): Promise<string[]> {
  try {
    const res = await authedAiPost<{ topics?: string[] }>('/api/academic/extract-topics', input);
    const list = normalizeStringList(res.topics, 60, 180);
    return list.length > 0 ? list : extractProgramTopicsLocally(input.programText);
  } catch {
    return extractProgramTopicsLocally(input.programText);
  }
}

export interface ComplianceDetails {
  missingTopics?: string[];
  timeNotes?: string;
  hasExercises?: boolean;
  hasActivities?: boolean;
}

function formatUnmetReasons(details?: ComplianceDetails): string[] {
  if (!details) return [];
  const reasons: string[] = [];
  if (details.missingTopics && details.missingTopics.length > 0) {
    const shown = details.missingTopics.slice(0, 6).join(', ');
    const extra =
      details.missingTopics.length > 6
        ? ` y ${details.missingTopics.length - 6} tema(s) más`
        : '';
    reasons.push(`temas o puntos faltantes (${shown}${extra})`);
  }
  if (details.timeNotes && details.timeNotes.trim().length > 0) {
    reasons.push(`tiempos/secuencia (${details.timeNotes.trim()})`);
  }
  if (details.hasExercises === false) {
    reasons.push('falta de ejercicios o ejemplos prácticos');
  }
  if (details.hasActivities === false) {
    reasons.push('falta de actividades didácticas o tareas');
  }
  return reasons;
}

export function buildComplianceObservation(
  kind: 'planning' | 'class',
  score: number,
  details?: ComplianceDetails
): string {
  if (score < 0) return '';
  const target =
    kind === 'planning'
      ? 'el programa de estudios y los tiempos destinados'
      : 'lo planeado';
  const reasons = formatUnmetReasons(details);
  if (score >= 100 && reasons.length === 0) {
    return `Cumple con el 100% frente a ${target}. No se detectaron incumplimientos.`;
  }
  const missing = Math.max(0, 100 - score);
  if (reasons.length > 0) {
    return `Cumple con el ${score}% frente a ${target} (falta ${missing}%). No cumple en: ${reasons.join('; ')}.`;
  }
  return `Cumple con el ${score}% frente a ${target}${missing > 0 ? ` (falta ${missing}% por reforzar)` : ''}.`;
}

export function buildComplianceWarning(
  kind: 'planning' | 'class',
  score: number,
  threshold = 85,
  details?: ComplianceDetails
): string | null {
  if (score < 0 || score >= threshold) return null;
  const observation = buildComplianceObservation(kind, score, details);
  if (kind === 'planning') {
    return `${observation} Atención: revisa los puntos señalados, corrige y vuelve a subir tu planeación.`;
  }
  return `${observation} Atención: revisa los puntos señalados, corrige y vuelve a subir tu clase diaria.`;
}

export async function analyzePlanningApi(input: {
  programText: string;
  planningText: string;
  subject: string;
  periodType: AcademicPeriodType;
  periodLabel: string;
  dateFrom?: string;
  dateTo?: string;
  expectedWeeklyClasses?: number;
  scheduleDays?: string[];
  topicsSummary: string[];
}): Promise<PlanningAiResult> {
  try {
    const res = await authedAiPost<PlanningAiResult>('/api/academic/analyze-planning', input);
    if (typeof res.score !== 'number' || !Number.isFinite(res.score)) {
      return evaluatePlanningLocally(input);
    }
    return res;
  } catch {
    return evaluatePlanningLocally(input);
  }
}

export async function analyzeClassApi(input: {
  classText: string;
  planningText: string;
  programText: string;
  subject: string;
  classDate: string;
  title: string;
}): Promise<ClassAiResult> {
  try {
    const res = await authedAiPost<ClassAiResult>('/api/academic/analyze-class', input);
    if (typeof res.score !== 'number' || !Number.isFinite(res.score)) {
      return evaluateClassLocally(input);
    }
    return res;
  } catch {
    return evaluateClassLocally(input);
  }
}

// =========================================================================
// Bitácoras Diarias (CRUD + Concordance vs. Clase Diaria & Programa)
// =========================================================================

const SPANISH_STOPWORDS = new Set([
  'para', 'como', 'pero', 'sobre', 'entre', 'desde', 'hasta', 'donde', 'cuando',
  'quien', 'todos', 'todas', 'esta', 'este', 'estos', 'estas', 'esto', 'esos',
  'esas', 'ello', 'ellos', 'ellas', 'nuestro', 'nuestra', 'nuestros', 'nuestras',
  'sido', 'siendo', 'hacer', 'hecho', 'hacia', 'cada', 'otro', 'otra', 'otros',
  'otras', 'mismo', 'misma', 'solo', 'tambien', 'tema', 'temas', 'clase', 'clases',
  'sesion', 'alumno', 'alumnos', 'alumna', 'docente', 'maestro', 'grupo', 'actividad',
  'actividades', 'ejercicio', 'ejercicios', 'tarea', 'tareas', 'explicacion', 'visto',
  'vimos', 'vio', 'realizo', 'realizaron', 'trabajo', 'trabajaron', 'reviso', 'revisaron',
  'mediante', 'traves', 'segun', 'durante', 'dentro', 'fuera', 'porque', 'aunque',
  'cuales', 'cual', 'mucho', 'mucha', 'poco', 'poca', 'mas', 'menos', 'antes', 'despues',
  'luego', 'aqui', 'alla', 'tiene', 'tienen', 'puede', 'pueden', 'debe', 'deben',
]);

function normalizeTextTokens(raw: string): string[] {
  const cleaned = String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ');
  const tokens = cleaned
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 4 && !SPANISH_STOPWORDS.has(t) && !/^\d+$/.test(t));
  return Array.from(new Set(tokens));
}

function dateDiffDays(aYmd: string, bYmd: string): number {
  const a = new Date(`${aYmd}T12:00:00Z`).getTime();
  const b = new Date(`${bYmd}T12:00:00Z`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 999;
  return Math.round((a - b) / (1000 * 60 * 60 * 24));
}

function findBestClassForBitacora(
  assignmentId: string,
  entryDate: string,
  classes: AcademicClass[],
  explicitClassId?: string
): { cls: AcademicClass | null; deltaDays: number | null } {
  const byAssignment = classes.filter((c) => c.assignmentId === assignmentId);
  if (explicitClassId) {
    const exact = byAssignment.find((c) => c.id === explicitClassId);
    if (exact) {
      return { cls: exact, deltaDays: dateDiffDays(entryDate, exact.classDate) };
    }
  }
  const sameDate = byAssignment.find((c) => c.classDate === entryDate);
  if (sameDate) {
    return { cls: sameDate, deltaDays: 0 };
  }
  let best: AcademicClass | null = null;
  let bestAbs = 999;
  let bestSigned = 0;
  for (const c of byAssignment) {
    const signed = dateDiffDays(entryDate, c.classDate);
    const abs = Math.abs(signed);
    if (abs <= 2 && abs < bestAbs) {
      best = c;
      bestAbs = abs;
      bestSigned = signed;
    }
  }
  return { cls: best, deltaDays: best ? bestSigned : null };
}

function estimateProgramProgress(
  topicsText: string,
  program: AcademicProgram | undefined
): number | null {
  if (!program || program.topicsSummary.length === 0) return null;
  const bitacoraSet = new Set(normalizeTextTokens(topicsText));
  if (bitacoraSet.size === 0) return null;
  let matchedTopics = 0;
  for (const topic of program.topicsSummary) {
    const tTokens = normalizeTextTokens(topic);
    if (tTokens.length === 0) continue;
    const hits = tTokens.filter((tk) => bitacoraSet.has(tk)).length;
    if (hits >= 1 && hits / tTokens.length >= 0.4) {
      matchedTopics += 1;
    }
  }
  return Math.min(100, Math.round((matchedTopics / program.topicsSummary.length) * 100));
}

export function evaluateBitacoraConcordance(input: {
  assignmentId: string;
  programId: string;
  entryDate: string;
  topicsDeveloped: string;
  activitiesDone?: string;
  explicitClassId?: string;
  classes: AcademicClass[];
  programs: AcademicProgram[];
}): BitacoraComparisonResult {
  const { cls, deltaDays } = findBestClassForBitacora(
    input.assignmentId,
    input.entryDate,
    input.classes,
    input.explicitClassId
  );
  const program = input.programs.find((p) => p.id === input.programId);
  const bitacoraFull = `${input.topicsDeveloped || ''} ${input.activitiesDone || ''}`.trim();
  const programProgressEstimate = estimateProgramProgress(bitacoraFull, program);

  if (!cls) {
    return {
      matchedClass: null,
      dateDeltaDays: null,
      status: 'sin_clase',
      score: -1,
      summary:
        'No se encontró una clase diaria registrada para este grupo en esta fecha ni en ±2 días. Pide o sube la clase diaria correspondiente para poder comparar.',
      matchedKeywords: [],
      missingKeywords: [],
      programProgressEstimate,
    };
  }

  const bitacoraTokens = normalizeTextTokens(input.topicsDeveloped);
  const bitacoraAllTokens = new Set(normalizeTextTokens(bitacoraFull));
  const classText = `${cls.title || ''} ${cls.aiMatchedTopics.join(' ')} ${cls.extractedText || ''}`;
  const classTokenList = normalizeTextTokens(classText);
  const classTokenSet = new Set(classTokenList);

  const bitacoraCore = bitacoraTokens.slice(0, 35);
  const matchedFromBitacora: string[] = [];
  const missingFromClass: string[] = [];

  for (const tok of bitacoraCore) {
    const stem = tok.slice(0, Math.min(tok.length, 6));
    const found =
      classTokenSet.has(tok) ||
      classTokenList.some((ct) => ct.startsWith(stem) || tok.startsWith(ct.slice(0, 6)));
    if (found) matchedFromBitacora.push(tok);
    else missingFromClass.push(tok);
  }

  const topicReference = normalizeTextTokens(`${cls.title || ''} ${cls.aiMatchedTopics.join(' ')}`).slice(0, 20);
  let refHits = 0;
  for (const tok of topicReference) {
    const stem = tok.slice(0, Math.min(tok.length, 6));
    const found =
      bitacoraAllTokens.has(tok) ||
      Array.from(bitacoraAllTokens).some((bt) => bt.startsWith(stem) || tok.startsWith(bt.slice(0, 6)));
    if (found) refHits += 1;
  }

  const bitacoraCoverage =
    bitacoraCore.length > 0 ? matchedFromBitacora.length / bitacoraCore.length : 0;
  const classRefCoverage =
    topicReference.length > 0 ? refHits / topicReference.length : bitacoraCoverage;

  let rawScore = Math.round((bitacoraCoverage * 0.72 + classRefCoverage * 0.28) * 100);
  if (deltaDays !== null && deltaDays !== 0) {
    rawScore = Math.max(0, rawScore - Math.min(15, Math.abs(deltaDays) * 5));
  }
  const score = Math.max(0, Math.min(100, rawScore));

  let status: BitacoraConcordanceStatus = 'no_concuerda';
  if (score >= 70) status = 'concuerda';
  else if (score >= 40) status = 'parcial';

  const dateNote =
    deltaDays === 0
      ? 'Misma fecha que la clase diaria.'
      : deltaDays !== null
        ? `Comparada con la clase más cercana (${deltaDays > 0 ? `+${deltaDays}` : deltaDays} día(s) de diferencia: ${cls.classDate}).`
        : '';

  const summary =
    status === 'concuerda'
      ? `Concordancia alta (${score}%) con la clase "${cls.title}". Los temas de la bitácora coinciden con la clase diaria. ${dateNote}`
      : status === 'parcial'
        ? `Concordancia parcial (${score}%) con la clase "${cls.title}". Hay temas en común, pero conviene revisar los conceptos no encontrados. ${dateNote}`
        : `Baja concordancia (${score}%) frente a la clase "${cls.title}". Los temas registrados en la bitácora no coinciden con el contenido de la clase diaria. ${dateNote}`;

  return {
    matchedClass: cls,
    dateDeltaDays: deltaDays,
    status,
    score,
    summary: clamp(summary, 980),
    matchedKeywords: matchedFromBitacora.slice(0, 25),
    missingKeywords: missingFromClass.slice(0, 25),
    programProgressEstimate,
  };
}

export function getBitacoraConcordanceMeta(status: BitacoraConcordanceStatus): {
  label: string;
  shortLabel: string;
  badgeClass: string;
} {
  switch (status) {
    case 'concuerda':
      return {
        label: 'Concuerda con clase',
        shortLabel: 'Concuerda',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      };
    case 'parcial':
      return {
        label: 'Concordancia parcial',
        shortLabel: 'Parcial',
        badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      };
    case 'no_concuerda':
      return {
        label: 'No concuerda',
        shortLabel: 'No concuerda',
        badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
      };
    default:
      return {
        label: 'Sin clase diaria',
        shortLabel: 'Sin clase',
        badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
      };
  }
}

export function getBitacoraReviewMeta(status: BitacoraReviewStatus): {
  label: string;
  badgeClass: string;
} {
  switch (status) {
    case 'aprobado':
      return { label: 'Aprobada', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
    case 'observaciones':
      return { label: 'Observaciones', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' };
    case 'no_cumple':
      return { label: 'No cumple', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' };
    default:
      return { label: 'Pendiente', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' };
  }
}

function parseBitacoraDoc(id: string, d: Record<string, unknown>): AcademicBitacora {
  const cStatus = String(d.concordanceStatus || 'sin_clase');
  const validConc: BitacoraConcordanceStatus =
    cStatus === 'concuerda' || cStatus === 'parcial' || cStatus === 'no_concuerda'
      ? cStatus
      : 'sin_clase';
  const rStatus = String(d.reviewStatus || 'pendiente');
  const validRev: BitacoraReviewStatus =
    rStatus === 'aprobado' || rStatus === 'observaciones' || rStatus === 'no_cumple'
      ? rStatus
      : 'pendiente';
  return {
    id,
    assignmentId: String(d.assignmentId || ''),
    programId: String(d.programId || ''),
    classId: String(d.classId || ''),
    teacherUid: String(d.teacherUid || ''),
    teacherName: String(d.teacherName || ''),
    subject: String(d.subject || ''),
    groupName: String(d.groupName || ''),
    campus: d.campus === 'ramos-arizpe' ? 'ramos-arizpe' : 'saltillo',
    entryDate: String(d.entryDate || ''),
    classTime: String(d.classTime || ''),
    durationMinutes:
      typeof d.durationMinutes === 'number' && Number.isFinite(d.durationMinutes)
        ? Math.max(0, Math.min(600, Math.round(d.durationMinutes)))
        : 50,
    topicsDeveloped: String(d.topicsDeveloped || ''),
    activitiesDone: String(d.activitiesDone || ''),
    observations: String(d.observations || ''),
    progressPct:
      typeof d.progressPct === 'number' && Number.isFinite(d.progressPct)
        ? Math.max(0, Math.min(100, Math.round(d.progressPct)))
        : 0,
    evidenceNote: String(d.evidenceNote || ''),
    concordanceStatus: validConc,
    concordanceScore:
      typeof d.concordanceScore === 'number' && Number.isFinite(d.concordanceScore)
        ? Math.round(d.concordanceScore)
        : -1,
    concordanceSummary: String(d.concordanceSummary || ''),
    matchedKeywords: normalizeStringList(d.matchedKeywords, 40, 80),
    missingKeywords: normalizeStringList(d.missingKeywords, 40, 80),
    reviewStatus: validRev,
    adminComment: String(d.adminComment || ''),
    createdAt: toIso(d.createdAt),
    updatedAt: toIso(d.updatedAt),
  };
}

export async function listAcademicBitacoras(
  isAdmin: boolean,
  uid: string
): Promise<AcademicBitacora[]> {
  const path = 'academicBitacoras';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(800))
      : query(collection(db, path), where('teacherUid', '==', uid), limit(400));
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => parseBitacoraDoc(docSnap.id, docSnap.data()))
      .sort((a, b) => b.entryDate.localeCompare(a.entryDate) || b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAcademicBitacora(input: {
  assignment: AcademicAssignment;
  classId: string;
  entryDate: string;
  classTime: string;
  durationMinutes: number;
  topicsDeveloped: string;
  activitiesDone: string;
  observations: string;
  progressPct: number;
  evidenceNote: string;
  comparison: BitacoraComparisonResult;
}): Promise<string> {
  const id = makeDocId('bit');
  const path = `academicBitacoras/${id}`;
  const todayYmd = new Date().toISOString().slice(0, 10);
  try {
    await setDoc(doc(db, 'academicBitacoras', id), {
      id,
      assignmentId: input.assignment.id,
      programId: input.assignment.programId,
      classId: clamp(input.classId || input.comparison.matchedClass?.id || '', 128),
      teacherUid: input.assignment.teacherUid,
      teacherName: clamp(input.assignment.teacherName, 120),
      subject: clamp(input.assignment.subject, 120),
      groupName: clamp(input.assignment.groupName, 80),
      campus: input.assignment.campus,
      entryDate: sanitizeDateYmd(input.entryDate, todayYmd),
      classTime: clamp(input.classTime, 40),
      durationMinutes: Math.max(0, Math.min(600, Math.round(input.durationMinutes || 0))),
      topicsDeveloped: clamp(input.topicsDeveloped, 3950),
      activitiesDone: clamp(input.activitiesDone, 1950),
      observations: clamp(input.observations, 1950),
      progressPct: Math.max(0, Math.min(100, Math.round(input.progressPct || 0))),
      evidenceNote: clamp(input.evidenceNote, 380),
      concordanceStatus: input.comparison.status,
      concordanceScore: Math.max(-1, Math.min(100, Math.round(input.comparison.score))),
      concordanceSummary: clamp(input.comparison.summary, 980),
      matchedKeywords: normalizeStringList(input.comparison.matchedKeywords, 40, 80),
      missingKeywords: normalizeStringList(input.comparison.missingKeywords, 40, 80),
      reviewStatus: 'pendiente',
      adminComment: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAcademicBitacora(
  id: string,
  input: {
    classId: string;
    entryDate: string;
    classTime: string;
    durationMinutes: number;
    topicsDeveloped: string;
    activitiesDone: string;
    observations: string;
    progressPct: number;
    evidenceNote: string;
    comparison: BitacoraComparisonResult;
  }
): Promise<void> {
  const path = `academicBitacoras/${id}`;
  const todayYmd = new Date().toISOString().slice(0, 10);
  try {
    await updateDoc(doc(db, 'academicBitacoras', id), {
      classId: clamp(input.classId || input.comparison.matchedClass?.id || '', 128),
      entryDate: sanitizeDateYmd(input.entryDate, todayYmd),
      classTime: clamp(input.classTime, 40),
      durationMinutes: Math.max(0, Math.min(600, Math.round(input.durationMinutes || 0))),
      topicsDeveloped: clamp(input.topicsDeveloped, 3950),
      activitiesDone: clamp(input.activitiesDone, 1950),
      observations: clamp(input.observations, 1950),
      progressPct: Math.max(0, Math.min(100, Math.round(input.progressPct || 0))),
      evidenceNote: clamp(input.evidenceNote, 380),
      concordanceStatus: input.comparison.status,
      concordanceScore: Math.max(-1, Math.min(100, Math.round(input.comparison.score))),
      concordanceSummary: clamp(input.comparison.summary, 980),
      matchedKeywords: normalizeStringList(input.comparison.matchedKeywords, 40, 80),
      missingKeywords: normalizeStringList(input.comparison.missingKeywords, 40, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function reviewAcademicBitacora(
  id: string,
  input: {
    reviewStatus: BitacoraReviewStatus;
    adminComment: string;
  }
): Promise<void> {
  const path = `academicBitacoras/${id}`;
  try {
    await updateDoc(doc(db, 'academicBitacoras', id), {
      reviewStatus: input.reviewStatus,
      adminComment: clamp(input.adminComment, 980),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAcademicBitacora(id: string): Promise<void> {
  const path = `academicBitacoras/${id}`;
  try {
    await deleteDoc(doc(db, 'academicBitacoras', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listAcademicBitacoraPhotos(
  bitacoraId: string,
  isAdmin: boolean,
  uid: string
): Promise<AcademicBitacoraPhoto[]> {
  const path = `academicBitacoras/${bitacoraId}/photos`;
  try {
    const q = isAdmin
      ? query(collection(db, 'academicBitacoras', bitacoraId, 'photos'), limit(20))
      : query(
          collection(db, 'academicBitacoras', bitacoraId, 'photos'),
          where('teacherUid', '==', uid),
          limit(20)
        );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        const rawMime = String(d.mimeType || 'image/jpeg');
        const mimeType: 'image/jpeg' | 'image/png' | 'image/webp' =
          rawMime === 'image/png' || rawMime === 'image/webp' ? rawMime : 'image/jpeg';
        return {
          id: docSnap.id,
          fileName: String(d.fileName || 'foto.jpg'),
          mimeType,
          dataUrl: String(d.dataUrl || ''),
          teacherUid: String(d.teacherUid || ''),
          campus: d.campus === 'ramos-arizpe' ? ('ramos-arizpe' as CampusId) : ('saltillo' as CampusId),
          createdAt: toIso(d.createdAt),
        };
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAcademicBitacoraPhoto(
  bitacoraId: string,
  input: {
    fileName: string;
    dataUrl: string;
    teacherUid: string;
    campus: CampusId;
  }
): Promise<string> {
  const id = makeDocId('bph');
  const path = `academicBitacoras/${bitacoraId}/photos/${id}`;
  const cleanUrl = input.dataUrl;
  if (!cleanUrl || cleanUrl.length > 700000) {
    throw new Error('La fotografía comprimida excede el tamaño máximo permitido para guardar.');
  }
  const mimeType: 'image/jpeg' | 'image/png' | 'image/webp' = cleanUrl.startsWith('data:image/png')
    ? 'image/png'
    : cleanUrl.startsWith('data:image/webp')
      ? 'image/webp'
      : 'image/jpeg';
  try {
    await setDoc(doc(db, 'academicBitacoras', bitacoraId, 'photos', id), {
      id,
      fileName: clamp(input.fileName || `bitacora_${Date.now()}.jpg`, 160),
      mimeType,
      dataUrl: cleanUrl,
      teacherUid: input.teacherUid,
      campus: input.campus,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAcademicBitacoraPhoto(
  bitacoraId: string,
  photoId: string
): Promise<void> {
  const path = `academicBitacoras/${bitacoraId}/photos/${photoId}`;
  try {
    await deleteDoc(doc(db, 'academicBitacoras', bitacoraId, 'photos', photoId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
