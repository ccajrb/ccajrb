import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { ModuleStepGuide } from './ModuleStepGuide';
import type * as XLSX from 'xlsx';
import {
  AlertCircle,
  ArrowUpDown,
  BarChart3,
  BookUser,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Handshake,
  History,
  Lock,
  LogIn,
  LogOut,
  MessageCircle,
  Phone,
  Printer,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { auth } from '../firebase';
import {
  checkUserIsAdmin,
  fetchUserProfile,
} from '../utils/campanasFirebaseService';
import {
  AGING_BUCKETS,
  AgingBucketId,
  AgingMode,
  ColumnMapping,
  DirectoryEntry,
  RawSheetData,
  StudentDebtRecord,
  autoDetectMapping,
  buildDemoSheetData,
  buildDimensionSummary,
  consolidateRecordsByStudent,
  enrichRecordsWithDirectory,
  extractSheetRows,
  formatMxn,
  formatPhoneDisplay,
  processRecords,
  readWorkbookFromFile,
} from '../utils/cobranzaParser';
import { exportCobranzaExcel, exportCobranzaPdf } from '../utils/cobranzaExport';
import {
  CHANNEL_LABELS,
  CobranzaCampus,
  CobranzaCashier,
  CobranzaContact,
  CobranzaDirectoryMeta,
  CobranzaPlan,
  CobranzaSnapshot,
  PLAN_STATUS_META,
  buildStudentKey,
  fetchCobranzaDirectory,
  formatShortDateEs,
  listCobranzaCashiers,
  listCobranzaContacts,
  listCobranzaPlans,
  listCobranzaSnapshots,
  saveCobranzaSnapshot,
} from '../utils/cobranzaFirebaseService';
import { CobranzaAuthModal } from './CobranzaAuthModal';
import { CobranzaFollowUpModal } from './CobranzaFollowUpModal';
import {
  CobranzaCashiersTab,
  CobranzaHistoryTab,
  CobranzaPlansTab,
} from './CobranzaManagementTabs';
import { CobranzaDirectoryTab } from './CobranzaDirectoryTab';
import { CobranzaPrintableListsTab } from './CobranzaPrintableListsTab';
import { CortesCajaTab } from './CortesCajaTab';

type MainSection = 'reporte' | 'imprimibles' | 'directorio' | 'historial' | 'planes' | 'cajeras' | 'cortes';
type ViewTab = 'listado' | 'resumen' | 'grafica';
type StatusFilter = 'deudores' | 'todos' | AgingBucketId;
type SortKey = 'weeks' | 'balance' | 'student' | 'group';

const MAPPING_STORAGE_KEY = 'cobranza_column_mapping_v1';
const SETTINGS_STORAGE_KEY = 'cobranza_aging_settings_v1';
const ACTIVE_CASHIER_KEY = 'cobranza_active_cashier_v1';

const MAPPING_FIELDS: { key: keyof ColumnMapping; label: string; required?: boolean }[] = [
  { key: 'student', label: 'Nombre(s) del alumno', required: true },
  { key: 'lastNameP', label: 'Apellido paterno (opcional)' },
  { key: 'lastNameM', label: 'Apellido materno (opcional)' },
  { key: 'balance', label: 'Saldo / Adeudo pendiente', required: true },
  { key: 'group', label: 'Grupo / Sección' },
  { key: 'semester', label: 'Semestre / Grado' },
  { key: 'schedule', label: 'Horario / Turno' },
  { key: 'weeksOverdue', label: 'Semanas o pagos vencidos' },
  { key: 'dueDate', label: 'Fecha de vencimiento / último pago' },
  { key: 'totalCharged', label: 'Total cargos / importe' },
  { key: 'totalPaid', label: 'Total pagado / abonado' },
  { key: 'phone', label: 'Teléfono / WhatsApp del alumno' },
  { key: 'tutorName', label: 'Nombre del padre / tutor' },
  { key: 'tutorPhone', label: 'Teléfono del padre / tutor' },
  { key: 'id', label: 'Matrícula / ID' },
];

function loadSavedMapping(): Partial<ColumnMapping> {
  try {
    const raw = localStorage.getItem(MAPPING_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<ColumnMapping>) : {};
  } catch {
    return {};
  }
}

function loadSavedSettings(): { agingMode: AgingMode; weeklyFee: number } {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { agingMode: 'auto', weeklyFee: 350 };
    const parsed = JSON.parse(raw) as { agingMode?: AgingMode; weeklyFee?: number };
    return {
      agingMode: parsed.agingMode || 'auto',
      weeklyFee:
        typeof parsed.weeklyFee === 'number' && parsed.weeklyFee > 0 ? parsed.weeklyFee : 350,
    };
  } catch {
    return { agingMode: 'auto', weeklyFee: 350 };
  }
}

function loadSavedCashierId(): string {
  try {
    return localStorage.getItem(ACTIVE_CASHIER_KEY) || '';
  } catch {
    return '';
  }
}

function mergeMappingWithHeaders(headers: string[], detected: ColumnMapping): ColumnMapping {
  const saved = loadSavedMapping();
  const headerSet = new Set(headers);
  const next = { ...detected };
  (Object.keys(next) as (keyof ColumnMapping)[]).forEach((k) => {
    const sv = saved[k];
    if (!next[k] && sv && headerSet.has(sv)) {
      next[k] = sv;
    }
  });
  return next;
}

function buildReminderMessage(student: string, weeks: number, balance: number, group: string): string {
  const wText =
    weeks <= 0
      ? 'un saldo pendiente'
      : weeks === 1
      ? '1 semana de atraso'
      : `${weeks} semanas de atraso`;
  return `Hola, buen día. Le escribimos de control escolar respecto al estado de cuenta de ${student} (grupo ${group}). Actualmente presenta ${wText} por un saldo pendiente de ${formatMxn(balance)}. ¿Nos apoya confirmando su fecha de pago? Gracias.`;
}

function normalizeWaPhone(raw: string): string {
  const d = raw.replace(/\D/g, '');
  if (d.length === 10) return `52${d}`;
  if (d.length === 20 || d.length === 30) return `52${d.slice(0, 10)}`;
  if (d.length === 12 && d.startsWith('52')) return d;
  if (d.length === 13 && d.startsWith('521')) return `52${d.slice(3)}`;
  return d.length > 12 ? `52${d.slice(0, 10)}` : d;
}

export const CobranzaApp: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetData, setSheetData] = useState<RawSheetData | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>({
    student: '',
    lastNameP: '',
    lastNameM: '',
    id: '',
    phone: '',
    tutorName: '',
    tutorPhone: '',
    group: '',
    semester: '',
    schedule: '',
    balance: '',
    totalCharged: '',
    totalPaid: '',
    weeksOverdue: '',
    dueDate: '',
  });
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [showMapper, setShowMapper] = useState(false);

  const initialSettings = useMemo(() => loadSavedSettings(), []);
  const [agingMode, setAgingMode] = useState<AgingMode>(initialSettings.agingMode);
  const [weeklyFee, setWeeklyFee] = useState<number>(initialSettings.weeklyFee);
  const [consolidateByStudent, setConsolidateByStudent] = useState<boolean>(true);
  const [cutoffDateStr, setCutoffDateStr] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );

  const [mainSection, setMainSection] = useState<MainSection>('reporte');
  const [viewTab, setViewTab] = useState<ViewTab>('listado');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('deudores');
  const [groupFilter, setGroupFilter] = useState<string>('Todos');
  const [groupCodeFilter, setGroupCodeFilter] = useState<string>('Todos');
  const [semesterFilter, setSemesterFilter] = useState<string>('Todos');
  const [scheduleFilter, setScheduleFilter] = useState<string>('Todos');
  const [minBalance, setMinBalance] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortKey, setSortKey] = useState<SortKey>('weeks');
  const [sortDesc, setSortDesc] = useState<boolean>(true);
  const [copiedRow, setCopiedRow] = useState<number | null>(null);

  // Firebase Auth & Sync state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isStaffAuthorized, setIsStaffAuthorized] = useState(false);
  const [staffLabel, setStaffLabel] = useState('');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState('');
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudError, setCloudError] = useState('');

  // Cloud collections
  const [cashiers, setCashiers] = useState<CobranzaCashier[]>([]);
  const [activeCashierId, setActiveCashierId] = useState<string>(() => loadSavedCashierId());
  const [snapshots, setSnapshots] = useState<CobranzaSnapshot[]>([]);
  const [contacts, setContacts] = useState<CobranzaContact[]>([]);
  const [plans, setPlans] = useState<CobranzaPlan[]>([]);
  const [directoryMeta, setDirectoryMeta] = useState<CobranzaDirectoryMeta | null>(null);
  const [directoryEntries, setDirectoryEntries] = useState<DirectoryEntry[]>([]);

  // Follow-up & Save snapshot modals
  const [followUpTarget, setFollowUpTarget] = useState<{
    student: StudentDebtRecord;
    tab: 'contacto' | 'plan';
  } | null>(null);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [snapLabel, setSnapLabel] = useState('');
  const [snapCampus, setSnapCampus] = useState<CobranzaCampus>('saltillo');
  const [snapNotes, setSnapNotes] = useState('');
  const [savingSnap, setSavingSnap] = useState(false);
  const [lastSavedSnapshotId, setLastSavedSnapshotId] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg((cur) => (cur === msg ? '' : cur)), 3500);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setCloudError('');
      if (!user) {
        setIsAdmin(false);
        setIsStaffAuthorized(false);
        setStaffLabel('');
        setCashiers([]);
        setSnapshots([]);
        setContacts([]);
        setPlans([]);
        setDirectoryMeta(null);
        setAuthReady(true);
        return;
      }

      if (!user.emailVerified) {
        setIsAdmin(false);
        setIsStaffAuthorized(false);
        setStaffLabel(user.email || '');
        setAuthReady(true);
        return;
      }

      try {
        const [adminFlag, profile] = await Promise.all([
          checkUserIsAdmin(user),
          fetchUserProfile(user.uid),
        ]);
        const activeRole =
          adminFlag ||
          (profile &&
            profile.active &&
            ['admin', 'secretaria', 'asesor'].includes(profile.role));
        setIsAdmin(adminFlag);
        setIsStaffAuthorized(Boolean(activeRole));
        setStaffLabel(profile?.fullName || user.displayName || user.email || '');

        if (activeRole) {
          setCloudLoading(true);
          try {
            const [cList, sList, cntList, pList, dirData] = await Promise.all([
              listCobranzaCashiers(),
              listCobranzaSnapshots(),
              listCobranzaContacts(),
              listCobranzaPlans(),
              fetchCobranzaDirectory().catch(() => null),
            ]);
            setCashiers(cList);
            setSnapshots(sList);
            setContacts(cntList);
            setPlans(pList);
            if (dirData) {
              setDirectoryMeta(dirData.meta);
              setDirectoryEntries(dirData.entries);
            }
            setActiveCashierId((prev) => {
              if (prev && cList.some((c) => c.id === prev && c.active)) return prev;
              const firstActive = cList.find((c) => c.active);
              return firstActive ? firstActive.id : '';
            });
          } catch (err) {
            setCloudError(
              err instanceof Error
                ? 'No se pudieron cargar los datos de cobranza. Verifica tus permisos de personal.'
                : 'Error al sincronizar datos.'
            );
          } finally {
            setCloudLoading(false);
          }
        }
      } catch {
        setIsAdmin(false);
        setIsStaffAuthorized(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  const handleSelectActiveCashier = (id: string) => {
    setActiveCashierId(id);
    try {
      localStorage.setItem(ACTIVE_CASHIER_KEY, id);
    } catch {
      // ignore storage errors
    }
  };

  const activeCashierObj = useMemo(
    () => cashiers.find((c) => c.id === activeCashierId) || null,
    [cashiers, activeCashierId]
  );
  const activeCashierName = activeCashierObj?.name || staffLabel || '';

  const latestContactByKey = useMemo(() => {
    const map = new Map<string, CobranzaContact>();
    const sorted = [...contacts].sort(
      (a, b) =>
        b.contactDate.localeCompare(a.contactDate) || b.createdAt.localeCompare(a.createdAt)
    );
    sorted.forEach((c) => {
      if (!map.has(c.studentKey)) map.set(c.studentKey, c);
    });
    return map;
  }, [contacts]);

  const activePlanByKey = useMemo(() => {
    const map = new Map<string, CobranzaPlan>();
    const sorted = [...plans].sort((a, b) => b.startDate.localeCompare(a.startDate));
    sorted.forEach((p) => {
      if (p.status !== 'cancelado' && !map.has(p.studentKey)) map.set(p.studentKey, p);
    });
    return map;
  }, [plans]);

  const requireAuth = (reason: string): boolean => {
    if (!currentUser) {
      setAuthReason(reason);
      setAuthModalOpen(true);
      return false;
    }
    if (!isStaffAuthorized) {
      setCloudError(
        'Tu cuenta está pendiente de verificación o activación por Dirección para acceder a datos de cobranza.'
      );
      return false;
    }
    return true;
  };

  const persistSettings = (nextMode: AgingMode, nextFee: number) => {
    try {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({ agingMode: nextMode, weeklyFee: nextFee })
      );
    } catch {
      // ignore storage errors
    }
  };

  const applySheetData = (data: RawSheetData, preserveSaved: boolean) => {
    const detected = autoDetectMapping(data.headers, data.rows);
    const nextMap = preserveSaved ? mergeMappingWithHeaders(data.headers, detected) : detected;
    setSheetData(data);
    setMapping(nextMap);
    setGroupFilter('Todos');
    setGroupCodeFilter('Todos');
    setSemesterFilter('Todos');
    setScheduleFilter('Todos');
    setSearchQuery('');
    setMinBalance('');
    setStatusFilter('deudores');
    setViewTab('listado');
    setMainSection('reporte');
    setShowMapper(!nextMap.balance && !nextMap.totalCharged);
  };

  const handleFile = async (file: File) => {
    setErrorMsg('');
    setLoading(true);
    try {
      const wb = await readWorkbookFromFile(file);
      if (!wb.SheetNames.length) {
        setErrorMsg('El archivo no contiene hojas de cálculo.');
        return;
      }
      const data = extractSheetRows(wb, wb.SheetNames[0], file.name);
      if (data.rows.length === 0) {
        setErrorMsg('No se encontraron filas de alumnos en la primera hoja. Prueba seleccionando otra hoja.');
      }
      setWorkbook(wb);
      applySheetData(data, true);
    } catch {
      setErrorMsg('No se pudo leer el archivo. Asegúrate de subir un Excel (.xlsx, .xls) o CSV válido.');
    } finally {
      setLoading(false);
    }
  };

  const handleSheetChange = (nextSheet: string) => {
    if (!workbook || !sheetData) return;
    const data = extractSheetRows(workbook, nextSheet, sheetData.fileName);
    applySheetData(data, true);
  };

  const handleLoadDemo = () => {
    setErrorMsg('');
    setWorkbook(null);
    applySheetData(buildDemoSheetData(), false);
  };

  const updateMapping = (key: keyof ColumnMapping, val: string) => {
    setMapping((prev) => {
      const next = { ...prev, [key]: val };
      try {
        localStorage.setItem(MAPPING_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const parsedRaw = useMemo(() => {
    if (!sheetData) return { records: [] as StudentDebtRecord[], rawRowCount: 0, duplicatesMerged: 0 };
    const rawList = processRecords(sheetData.rows, mapping, {
      agingMode,
      cutoffDateStr,
      weeklyFee,
    });
    if (!consolidateByStudent) {
      return { records: rawList, rawRowCount: rawList.length, duplicatesMerged: 0 };
    }
    return consolidateRecordsByStudent(rawList, { weeklyFee });
  }, [sheetData, mapping, agingMode, cutoffDateStr, weeklyFee, consolidateByStudent]);

  const enrichedData = useMemo(
    () => enrichRecordsWithDirectory(parsedRaw.records, directoryEntries),
    [parsedRaw.records, directoryEntries]
  );

  const allRecords = enrichedData.records;
  const debtorsWithoutPhoneCount = useMemo(
    () => allRecords.filter((r) => r.bucket !== 'al_corriente' && !r.phone).length,
    [allRecords]
  );
  const duplicatesMergedCount = useMemo(() => {
    if (!sheetData) return 0;
    const rawList = processRecords(sheetData.rows, mapping, {
      agingMode,
      cutoffDateStr,
      weeklyFee,
    });
    return consolidateRecordsByStudent(rawList, { weeklyFee }).duplicatesMerged;
  }, [sheetData, mapping, agingMode, cutoffDateStr, weeklyFee]);

  const uniqueGroupCodes = useMemo(
    () =>
      Array.from(
        new Set(allRecords.map((r) => r.groupCode || r.group).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b, 'es', { numeric: true })),
    [allRecords]
  );
  const showGroupCodeFilter = useMemo(
    () => uniqueGroupCodes.length > 0 && uniqueGroupCodes.some((c) => allRecords.some((r) => (r.groupCode || r.group) === c && r.group !== c)),
    [uniqueGroupCodes, allRecords]
  );
  const uniqueSemesters = useMemo(
    () =>
      Array.from(new Set(allRecords.map((r) => r.semester))).sort((a, b) =>
        a.localeCompare(b, 'es', { numeric: true })
      ),
    [allRecords]
  );
  const uniqueSchedules = useMemo(
    () =>
      Array.from(new Set(allRecords.map((r) => r.schedule))).sort((a, b) =>
        a.localeCompare(b, 'es', { numeric: true })
      ),
    [allRecords]
  );
  const uniqueGroups = useMemo(
    () =>
      Array.from(
        new Set(
          allRecords
            .filter((r) => {
              if (groupCodeFilter !== 'Todos' && (r.groupCode || r.group) !== groupCodeFilter) {
                return false;
              }
              if (semesterFilter !== 'Todos' && r.semester !== semesterFilter) return false;
              if (scheduleFilter !== 'Todos' && r.schedule !== scheduleFilter) return false;
              return true;
            })
            .map((r) => r.group)
        )
      ).sort((a, b) => a.localeCompare(b, 'es', { numeric: true })),
    [allRecords, groupCodeFilter, semesterFilter, scheduleFilter]
  );

  const scopedRecords = useMemo(() => {
    return allRecords.filter((r) => {
      if (groupCodeFilter !== 'Todos' && (r.groupCode || r.group) !== groupCodeFilter) return false;
      if (groupFilter !== 'Todos' && r.group !== groupFilter) return false;
      if (semesterFilter !== 'Todos' && r.semester !== semesterFilter) return false;
      if (scheduleFilter !== 'Todos' && r.schedule !== scheduleFilter) return false;
      return true;
    });
  }, [allRecords, groupCodeFilter, groupFilter, semesterFilter, scheduleFilter]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minB = minBalance.trim() ? Number(minBalance) : 0;
    const list = scopedRecords.filter((r) => {
      if (statusFilter === 'deudores' && r.bucket === 'al_corriente') return false;
      if (statusFilter !== 'deudores' && statusFilter !== 'todos' && r.bucket !== statusFilter) {
        return false;
      }
      if (Number.isFinite(minB) && minB > 0 && r.balance < minB) return false;
      if (q) {
        const hay = `${r.student} ${r.id} ${r.phone || ''} ${r.tutorName || ''} ${r.tutorPhone || ''} ${r.group} ${r.groupCode || ''} ${r.section || ''} ${r.groupStartDate || ''} ${r.semester} ${r.schedule}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'weeks') cmp = a.weeksOverdue - b.weeksOverdue || a.balance - b.balance;
      else if (sortKey === 'balance') cmp = a.balance - b.balance;
      else if (sortKey === 'student') cmp = a.student.localeCompare(b.student, 'es');
      else cmp = a.group.localeCompare(b.group, 'es') || a.student.localeCompare(b.student, 'es');
      return sortDesc ? -cmp : cmp;
    });
  }, [scopedRecords, statusFilter, searchQuery, minBalance, sortKey, sortDesc]);

  const stats = useMemo(() => {
    const totalStudents = scopedRecords.length;
    const debtors = scopedRecords.filter((r) => r.bucket !== 'al_corriente');
    const totalBalance = scopedRecords.reduce((s, r) => s + r.balance, 0);
    const totalPaid = scopedRecords.reduce((s, r) => s + r.totalPaid, 0);
    const totalCharged = scopedRecords.reduce((s, r) => s + r.totalCharged, 0);
    const delinquencyPct = totalStudents > 0 ? Math.round((debtors.length / totalStudents) * 100) : 0;
    const collectionPct = totalCharged > 0 ? Math.round((totalPaid / totalCharged) * 100) : 0;

    const buckets = AGING_BUCKETS.map((b) => {
      const items = scopedRecords.filter((r) => r.bucket === b.id);
      const amount = items.reduce((s, r) => s + r.balance, 0);
      return {
        ...b,
        count: items.length,
        amount: Math.round(amount * 100) / 100,
        pctOfBalance: totalBalance > 0 ? Math.round((amount / totalBalance) * 100) : 0,
        pctOfStudents: totalStudents > 0 ? Math.round((items.length / totalStudents) * 100) : 0,
      };
    });

    return {
      totalStudents,
      debtorsCount: debtors.length,
      currentCount: totalStudents - debtors.length,
      totalBalance,
      totalPaid,
      totalCharged,
      delinquencyPct,
      collectionPct,
      buckets,
    };
  }, [scopedRecords]);

  const byGroup = useMemo(() => buildDimensionSummary(scopedRecords, 'group'), [scopedRecords]);
  const bySemester = useMemo(() => buildDimensionSummary(scopedRecords, 'semester'), [scopedRecords]);
  const bySchedule = useMemo(() => buildDimensionSummary(scopedRecords, 'schedule'), [scopedRecords]);

  const activeFilterLabel = useMemo(() => {
    const parts: string[] = [];
    if (groupCodeFilter !== 'Todos') parts.push(`Grupo ${groupCodeFilter}`);
    if (groupFilter !== 'Todos' && groupFilter !== groupCodeFilter) {
      parts.push(`Sección ${groupFilter}`);
    }
    if (semesterFilter !== 'Todos') parts.push(semesterFilter);
    if (scheduleFilter !== 'Todos') parts.push(scheduleFilter);
    if (statusFilter === 'deudores') parts.push('Solo deudores');
    else if (statusFilter === 'todos') parts.push('Todos los alumnos');
    else {
      const lbl = AGING_BUCKETS.find((b) => b.id === statusFilter)?.label;
      if (lbl) parts.push(`Atraso: ${lbl}`);
    }
    return parts.join(' · ') || 'Padrón completo';
  }, [groupCodeFilter, groupFilter, semesterFilter, scheduleFilter, statusFilter]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDesc((d) => !d);
    else {
      setSortKey(key);
      setSortDesc(key === 'weeks' || key === 'balance');
    }
  };

  const handleCopyReminder = async (rowNum: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRow(rowNum);
      setTimeout(() => setCopiedRow((cur) => (cur === rowNum ? null : cur)), 1600);
    } catch {
      setCopiedRow(null);
    }
  };

  const resetFilters = () => {
    setGroupFilter('Todos');
    setGroupCodeFilter('Todos');
    setSemesterFilter('Todos');
    setScheduleFilter('Todos');
    setStatusFilter('deudores');
    setMinBalance('');
    setSearchQuery('');
  };

  const openSaveSnapshotModal = () => {
    if (!requireAuth('Inicia sesión para guardar este reporte en el historial y compararlo después.')) {
      return;
    }
    if (!sheetData || allRecords.length === 0) return;
    setSnapLabel(`Corte ${formatShortDateEs(cutoffDateStr)}`);
    setSnapNotes('');
    setSaveModalOpen(true);
  };

  const handleSaveSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetData || allRecords.length === 0) return;
    if (!snapLabel.trim()) return;
    setSavingSnap(true);
    setErrorMsg('');
    try {
      const saved = await saveCobranzaSnapshot({
        label: snapLabel.trim(),
        cutoffDate: cutoffDateStr,
        campus: snapCampus,
        fileName: sheetData.fileName,
        cashierId: activeCashierObj?.id || '',
        cashierName: activeCashierName || 'Personal de caja',
        notes: snapNotes.trim(),
        records: scopedRecords,
      });
      setSnapshots((prev) => [saved, ...prev]);
      setLastSavedSnapshotId(saved.id);
      setSaveModalOpen(false);
      showToast(`Corte "${saved.label}" guardado en el historial.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo guardar el corte.');
    } finally {
      setSavingSnap(false);
    }
  };

  const openFollowUp = (student: StudentDebtRecord, tab: 'contacto' | 'plan') => {
    if (!requireAuth('Inicia sesión para registrar llamadas, WhatsApp o planes de pago.')) {
      return;
    }
    setFollowUpTarget({ student, tab });
  };

  const renderAuthGateCard = (title: string, desc: string) => (
    <div className="max-w-xl mx-auto my-8 rounded-2xl border border-[#DCE3E5] bg-white p-8 text-center space-y-4">
      <div className="w-12 h-12 mx-auto rounded-2xl bg-[#E9F5F2] text-[#0F766E] flex items-center justify-center">
        <Cloud className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-bold text-[#0F1F2E]">{title}</h2>
      <p className="text-xs sm:text-sm text-[#526370] leading-relaxed">{desc}</p>
      {!currentUser ? (
        <button
          type="button"
          onClick={() => {
            setAuthReason(desc);
            setAuthModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-bold cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>Iniciar sesión de personal</span>
        </button>
      ) : (
        <div className="rounded-xl border border-[#F2D591] bg-[#FEF8E8] px-4 py-3 text-xs text-[#92400E]">
          Tu sesión (<strong>{currentUser.email}</strong>) no está activa como personal autorizado de Control Escolar. Pide a Dirección que active tu cuenta y verifique tu correo.
        </div>
      )}
    </div>
  );

  const renderSummaryTable = (title: string, rows: ReturnType<typeof buildDimensionSummary>) => (
    <div className="rounded-xl border border-[#D4DCDE] bg-white overflow-hidden">
      <div className="px-5 py-3.5 bg-[#0F1F2E] text-white flex items-center justify-between">
        <h3 className="text-sm font-bold">{title}</h3>
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#99F6E4]">
          {rows.length} categorías
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F4F6F5] border-b border-[#DCE3E5] font-mono text-[10px] uppercase text-[#4C6069]">
            <tr>
              <th className="px-4 py-2.5">{title.replace('Por ', '')}</th>
              <th className="px-3 py-2.5 text-right">Alumnos</th>
              <th className="px-3 py-2.5 text-right">Deudores</th>
              <th className="px-3 py-2.5 text-right">1s / 2s / 3s / 4+s</th>
              <th className="px-3 py-2.5 text-right">% Mora</th>
              <th className="px-4 py-2.5 text-right">Saldo pendiente</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF1F2] tabular-nums">
            {rows.map((g) => (
              <tr key={g.label} className="hover:bg-[#F7FAFA]">
                <td className="px-4 py-2.5 font-semibold text-[#0F1F2E]">{g.label}</td>
                <td className="px-3 py-2.5 text-right text-[#4C6069]">{g.totalStudents}</td>
                <td className="px-3 py-2.5 text-right font-semibold text-[#9F1239]">
                  {g.debtorsCount}
                </td>
                <td className="px-3 py-2.5 text-right font-mono text-[11px] text-[#4C6069]">
                  {g.bucketCounts.sem_1} / {g.bucketCounts.sem_2} / {g.bucketCounts.sem_3} /{' '}
                  <span className={g.bucketCounts.sem_4_plus > 0 ? 'text-[#9F1239] font-bold' : ''}>
                    {g.bucketCounts.sem_4_plus}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <div className="w-12 h-1.5 rounded-full bg-[#E5EAEB] overflow-hidden hidden sm:block">
                      <div
                        className={`h-full rounded-full ${
                          g.delinquencyPct >= 50
                            ? 'bg-[#9F1239]'
                            : g.delinquencyPct >= 25
                            ? 'bg-[#D97706]'
                            : 'bg-[#0F766E]'
                        }`}
                        style={{ width: `${Math.min(100, g.delinquencyPct)}%` }}
                      />
                    </div>
                    <span className="font-mono font-semibold text-[#0F1F2E]">
                      {g.delinquencyPct}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-right font-mono font-bold text-[#0F1F2E]">
                  {formatMxn(g.totalBalance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const openPlansCount = plans.filter((p) => p.status === 'activo' || p.status === 'atrasado').length;
  const activeCashiersCount = cashiers.filter((c) => c.active).length;

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-[#0F1F2E] font-sans flex flex-col">
      {/* Default browser print to Letter Horizontal (Landscape) for all Cobranza reports */}
      <style media="print">{`@page { size: letter landscape; margin: 7mm; }`}</style>
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = '';
        }}
      />

      {/* Top Navigation */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#DCE3E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#0F1F2E] text-[#5EEAD4] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-[#0F1F2E] truncate leading-tight">
                Panel de Deudores y Cobranza
              </h1>
              <p className="text-[11px] text-[#526370] flex items-center gap-1 truncate">
                {isStaffAuthorized ? (
                  <>
                    <Cloud className="w-3 h-3 text-[#0F766E] shrink-0" />
                    <span>Sincronizado · {staffLabel || currentUser?.email}</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3 h-3 text-[#0F766E] shrink-0" />
                    <span>Análisis local · Inicia sesión para historial y seguimiento</span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isStaffAuthorized && cashiers.length > 0 && (
              <label className="hidden md:inline-flex items-center gap-1.5 text-xs bg-[#F2FAF8] border border-[#A7D8CE] rounded-lg px-2.5 py-1.5 text-[#0F766E]">
                <span className="font-semibold">Cajera:</span>
                <select
                  value={activeCashierId}
                  onChange={(e) => handleSelectActiveCashier(e.target.value)}
                  className="bg-transparent font-bold text-[#0F1F2E] focus:outline-none cursor-pointer"
                >
                  <option value="">{staffLabel || 'Seleccionar'}</option>
                  {cashiers
                    .filter((c) => c.active || c.id === activeCashierId)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </label>
            )}

            {sheetData && (
              <>
                <button
                  type="button"
                  onClick={openSaveSnapshotModal}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-bold cursor-pointer"
                  title="Guardar este reporte en el historial para comparar semanas"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Guardar corte</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportCobranzaExcel({
                      allRecords: scopedRecords,
                      filteredRecords,
                      byGroup,
                      bySemester,
                      bySchedule,
                      filterLabel: activeFilterLabel,
                      latestContactByKey,
                      activePlanByKey,
                      cashierName: activeCashierName,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#0F766E] bg-white hover:bg-[#E9F5F2] text-[#0F766E] text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportCobranzaPdf({
                    allRecords: scopedRecords,
                    filteredRecords,
                    byGroup,
                    filterLabel: activeFilterLabel,
                    cashierName: activeCashierName,
                  })}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F1F2E] hover:bg-[#1E354A] text-white text-xs font-semibold cursor-pointer"
                  title="Descargar PDF en formato horizontal"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-[#CBD6D8] bg-white hover:border-[#0F766E] text-[#0F1F2E] text-xs font-semibold cursor-pointer"
                  title="Imprimir reporte en formato horizontal"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Imprimir</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-[#CBD6D8] bg-white hover:border-[#0F766E] text-[#0F1F2E] text-xs font-medium cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Otro Excel</span>
                </button>
              </>
            )}

            {!currentUser ? (
              <button
                type="button"
                onClick={() => {
                  setAuthReason('Inicia sesión para guardar historial semanal, cajeras, llamadas y planes de pago.');
                  setAuthModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F1F2E] hover:bg-[#1E354A] text-white text-xs font-bold cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Iniciar sesión</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-[#CBD6D8] bg-white hover:bg-[#FEEEEE] hover:border-[#F1B6B6] text-[#4C6069] hover:text-[#991B1B] text-xs font-semibold cursor-pointer"
                title="Cerrar sesión"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Section Switcher */}
        <div className="border-t border-[#EDF1F2] bg-[#F8FAFA]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto py-1.5">
            {[
              { id: 'reporte' as MainSection, label: 'Reporte actual', icon: FileSpreadsheet, badge: sheetData ? allRecords.length : null },
              { id: 'imprimibles' as MainSection, label: 'Listas imprimibles', icon: Printer, badge: sheetData ? byGroup.filter((g) => g.debtorsCount > 0).length : null },
              { id: 'directorio' as MainSection, label: 'Directorio', icon: BookUser, badge: directoryEntries.length > 0 ? directoryEntries.length : null },
              { id: 'historial' as MainSection, label: 'Historial y comparativa', icon: History, badge: isStaffAuthorized ? snapshots.length : null },
              { id: 'planes' as MainSection, label: 'Acuerdos y planes', icon: Handshake, badge: isStaffAuthorized ? openPlansCount : null },
              { id: 'cajeras' as MainSection, label: 'Cajeras', icon: Users, badge: isStaffAuthorized ? activeCashiersCount : null },
              { id: 'cortes' as MainSection, label: 'Cortes de caja', icon: Lock, badge: null },
            ].map((item) => {
              const Icon = item.icon;
              const active = mainSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMainSection(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0F1F2E] text-white'
                      : 'text-[#3C505A] hover:bg-[#E7EEF0]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                  {item.badge !== null && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold leading-none ${
                        active ? 'bg-white/20 text-white' : 'bg-[#DCE3E5] text-[#0F1F2E]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
            {cloudLoading && (
              <span className="ml-auto text-[11px] text-[#0F766E] font-medium whitespace-nowrap">
                Cargando historial...
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="no-print fixed bottom-5 right-5 z-50 rounded-xl bg-[#0F1F2E] text-white px-4 py-3 text-xs font-semibold shadow-xl flex items-center gap-2 border border-[#0F766E]">
          <CheckCircle2 className="w-4 h-4 text-[#5EEAD4] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 print:max-w-none print:px-0 print:py-0 print:space-y-0">
        <ModuleStepGuide moduleId="cobranza" compact />
        {cloudError && (
          <div className="no-print rounded-xl border border-[#F1B6B6] bg-[#FEEEEE] px-4 py-3 text-xs text-[#991B1B] flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{cloudError}</span>
          </div>
        )}

        {mainSection === 'imprimibles' && (
          <CobranzaPrintableListsTab
            hasSheet={Boolean(sheetData && allRecords.length > 0)}
            records={scopedRecords}
            byGroup={byGroup}
            cashierName={activeCashierName}
            latestContactByKey={latestContactByKey}
            activePlanByKey={activePlanByKey}
            onGoToReport={() => setMainSection('reporte')}
            onLoadDemo={handleLoadDemo}
          />
        )}

        {mainSection === 'directorio' && (
          <CobranzaDirectoryTab
            meta={directoryMeta}
            entries={directoryEntries}
            matchedDebtorsCount={enrichedData.matchedCount}
            phonesFilledCount={enrichedData.phonesFilledCount}
            totalDebtorsLoaded={allRecords.length}
            isStaffAuthorized={isStaffAuthorized}
            isAdmin={isAdmin}
            staffLabel={activeCashierName}
            onDirectoryUpdated={(nextMeta, nextEntries) => {
              setDirectoryMeta(nextMeta);
              setDirectoryEntries(nextEntries);
            }}
            onRequestAuth={(reason) => {
              setAuthReason(reason);
              setAuthModalOpen(true);
            }}
            onShowToast={showToast}
          />
        )}

        {mainSection === 'historial' &&
          (authReady && isStaffAuthorized ? (
            <CobranzaHistoryTab
              snapshots={snapshots}
              isAdmin={isAdmin}
              hasActiveSheet={Boolean(sheetData && allRecords.length > 0)}
              onOpenSaveModal={openSaveSnapshotModal}
              onSnapshotDeleted={(id) =>
                setSnapshots((prev) => prev.filter((s) => s.id !== id))
              }
            />
          ) : (
            renderAuthGateCard(
              'Historial de reportes y comparativa semanal',
              'Inicia sesión con tu cuenta de Control Escolar para guardar cortes con fecha, comparar cuánto se recuperó de una semana a otra y consultar el avance por cajera.'
            )
          ))}

        {mainSection === 'planes' &&
          (authReady && isStaffAuthorized ? (
            <CobranzaPlansTab
              plans={plans}
              cashiers={cashiers}
              activeCashierId={activeCashierObj?.id || ''}
              activeCashierName={activeCashierName}
              isAdmin={isAdmin}
              onPlanSaved={(plan) =>
                setPlans((prev) => {
                  const exists = prev.some((p) => p.id === plan.id);
                  return exists
                    ? prev.map((p) => (p.id === plan.id ? plan : p))
                    : [plan, ...prev];
                })
              }
              onPlanDeleted={(id) => setPlans((prev) => prev.filter((p) => p.id !== id))}
            />
          ) : (
            renderAuthGateCard(
              'Acuerdos y Planes de Pago',
              'Inicia sesión para consultar y registrar convenios (50% inicial y pagos semanales con condición de ir al corriente), marcar abonos y descargar convenios en PDF.'
            )
          ))}

        {mainSection === 'cajeras' &&
          (authReady && isStaffAuthorized ? (
            <CobranzaCashiersTab
              cashiers={cashiers}
              snapshots={snapshots}
              contacts={contacts}
              plans={plans}
              activeCashierId={activeCashierObj?.id || ''}
              isAdmin={isAdmin}
              onSelectActiveCashier={handleSelectActiveCashier}
              onCashierSaved={(cashier) =>
                setCashiers((prev) => {
                  const exists = prev.some((c) => c.id === cashier.id);
                  const next = exists
                    ? prev.map((c) => (c.id === cashier.id ? cashier : c))
                    : [...prev, cashier];
                  return next.sort((a, b) => a.name.localeCompare(b.name, 'es'));
                })
              }
              onCashierDeleted={(id) => {
                setCashiers((prev) => prev.filter((c) => c.id !== id));
                if (activeCashierId === id) handleSelectActiveCashier('');
              }}
            />
          ) : (
            renderAuthGateCard(
              'Registro de Cajeras',
              'Inicia sesión para registrar a las cajeras encargadas de emitir reportes, llamar o escribir por WhatsApp a deudores y dar seguimiento a convenios.'
            )
          ))}

        {mainSection === 'cortes' && (
          <CortesCajaTab
            authReady={authReady}
            isSignedIn={Boolean(currentUser)}
            isAdmin={isAdmin}
            staffLabel={activeCashierName}
            cashiersCatalog={cashiers}
            onRequestAuth={(reason) => {
              setAuthReason(reason);
              setAuthModalOpen(true);
            }}
            onShowToast={showToast}
          />
        )}

        {mainSection === 'reporte' &&
          (!sheetData ? (
            <div className="max-w-3xl mx-auto py-6 sm:py-10 space-y-6">
              <div className="text-center space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#0F766E] font-semibold">
                  Reportes escolares en un clic
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F1F2E] tracking-tight">
                  Sube tu Excel del portal y detecta deudores morosos al instante
                </h2>
                <p className="text-sm sm:text-base text-[#4C6069] max-w-2xl mx-auto leading-relaxed">
                  Clasifica automáticamente en <strong>al corriente</strong>,{' '}
                  <strong>1, 2, 3 y 4+ semanas de atraso</strong>, guarda cortes semanales para
                  comparar recuperación, registra llamadas/WhatsApp y arma planes de pago por cajera.
                </p>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleFile(f);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`rounded-2xl border-2 border-dashed p-10 sm:p-14 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-[#0F766E] bg-[#E9F5F2]'
                    : 'border-[#B8C7CB] bg-white hover:border-[#0F766E] hover:bg-[#F8FCFB]'
                }`}
              >
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E9F5F2] text-[#0F766E] flex items-center justify-center mb-4">
                  <Upload className="w-7 h-7" />
                </div>
                <p className="text-base sm:text-lg font-bold text-[#0F1F2E]">
                  {loading
                    ? 'Analizando hoja de cálculo...'
                    : 'Haz clic para elegir tu Excel o arrástralo aquí'}
                </p>
                <p className="text-xs sm:text-sm text-[#526370] mt-1.5">
                  Compatible con <strong>.xlsx</strong>, <strong>.xls</strong> y <strong>.csv</strong>{' '}
                  (detecta encabezados automáticamente aunque haya títulos arriba).
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-xl border border-[#F1B6B6] bg-[#FEEEEE] px-4 py-3 text-sm text-[#991B1B] flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleLoadDemo}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F1F2E] hover:bg-[#1E354A] text-white text-sm font-semibold cursor-pointer"
                >
                  <BarChart3 className="w-4 h-4 text-[#5EEAD4]" />
                  <span>Probar con datos de ejemplo</span>
                </button>
                <span className="text-xs text-[#526370]">
                  Así ves el reporte completo antes de subir el de tu escuela.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {[
                  {
                    n: '01',
                    t: 'Sube y guarda tu corte',
                    d: 'Asigna la cajera en turno y archiva la lista semanal para comparar recuperación.',
                  },
                  {
                    n: '02',
                    t: 'Llama o manda WhatsApp',
                    d: 'Registra la fecha, qué se le dijo al deudor y si prometió pasar a pagar.',
                  },
                  {
                    n: '03',
                    t: 'Crea planes de pago',
                    d: 'Calcula mitad de deuda + semanas con condición de ir al corriente y descarga el convenio en PDF.',
                  },
                ].map((step) => (
                  <div
                    key={step.n}
                    className="rounded-xl border border-[#DCE3E5] bg-white p-4 space-y-1"
                  >
                    <span className="font-mono text-[10px] font-bold text-[#0F766E]">
                      PASO {step.n}
                    </span>
                    <h3 className="text-sm font-bold text-[#0F1F2E]">{step.t}</h3>
                    <p className="text-xs text-[#526370] leading-relaxed">{step.d}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5 print:space-y-3">
              {/* Print-only landscape header for Reporte actual */}
              <div className="print-only bg-[#0F1F2E] text-white px-4 py-2.5 rounded-sm">
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#99F6E4]">
                  Reporte de Deudores y Cobranza · Formato horizontal
                </p>
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-base font-extrabold">{activeFilterLabel}</h2>
                  <p className="text-[10px] text-[#CBE4E0] font-mono">
                    Corte: {formatShortDateEs(cutoffDateStr)}
                    {activeCashierName ? ` · Cajera: ${activeCashierName}` : ''}
                    {' · '}Saldo: {formatMxn(stats.totalBalance)}
                  </p>
                </div>
              </div>

              {/* Source File + Controls Bar */}
              <section className="no-print rounded-xl border border-[#D4DCDE] bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#E9F5F2] text-[#0F766E] font-mono text-xs font-semibold truncate max-w-xs">
                      <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{sheetData.fileName}</span>
                    </span>
                    <span className="text-xs text-[#526370] tabular-nums">
                      {sheetData.rows.length} alumnos detectados
                    </span>
                    {sheetData.sheetNames.length > 1 && (
                      <select
                        value={sheetData.activeSheet}
                        onChange={(e) => handleSheetChange(e.target.value)}
                        className="text-xs border border-[#CBD6D8] rounded-md px-2.5 py-1 bg-white text-[#0F1F2E]"
                      >
                        {sheetData.sheetNames.map((sn) => (
                          <option key={sn} value={sn}>
                            Hoja: {sn}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={agingMode}
                      onChange={(e) => {
                        const next = e.target.value as AgingMode;
                        setAgingMode(next);
                        persistSettings(next, weeklyFee);
                      }}
                      className="text-xs border border-[#CBD6D8] rounded-lg px-2.5 py-1.5 bg-[#F8FAFA] text-[#0F1F2E]"
                      title="Cómo calcular las semanas de atraso"
                    >
                      <option value="auto">Atraso: Automático</option>
                      <option value="weeks_col">Por columna de semanas</option>
                      <option value="date_col">Por fecha de vencimiento</option>
                      <option value="amount_div">Por saldo ÷ cuota semanal</option>
                    </select>

                    <label className="inline-flex items-center gap-1.5 text-xs text-[#526370]">
                      <span>Corte:</span>
                      <input
                        type="date"
                        value={cutoffDateStr}
                        onChange={(e) => setCutoffDateStr(e.target.value)}
                        className="border border-[#CBD6D8] rounded-lg px-2 py-1 text-xs text-[#0F1F2E]"
                      />
                    </label>

                    {(agingMode === 'amount_div' ||
                      (agingMode === 'auto' && !mapping.weeksOverdue && !mapping.dueDate)) && (
                      <label className="inline-flex items-center gap-1.5 text-xs text-[#526370]">
                        <span>Cuota/sem $:</span>
                        <input
                          type="number"
                          min={1}
                          value={weeklyFee}
                          onChange={(e) => {
                            const v = Math.max(1, Number(e.target.value) || 350);
                            setWeeklyFee(v);
                            persistSettings(agingMode, v);
                          }}
                          className="w-20 border border-[#CBD6D8] rounded-lg px-2 py-1 text-xs font-mono text-[#0F1F2E]"
                        />
                      </label>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowMapper((s) => !s)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        showMapper
                          ? 'bg-[#0F1F2E] text-white border-[#0F1F2E]'
                          : 'bg-white text-[#0F1F2E] border-[#CBD6D8] hover:border-[#0F766E]'
                      }`}
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Columnas</span>
                    </button>
                  </div>
                </div>

                {duplicatesMergedCount > 0 && (
                  <div className="rounded-lg border border-[#A7D8CE] bg-[#F2FAF8] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[#0F766E]">
                      {consolidateByStudent ? (
                        <>
                          Se agruparon <strong>{parsedRaw.rawRowCount}</strong> filas de cargos en{' '}
                          <strong>{allRecords.length}</strong> alumnos únicos (sumando sus adeudos y
                          contando semanas vencidas).
                        </>
                      ) : (
                        <>
                          Mostrando filas sin agrupar (se detectaron{' '}
                          <strong>{duplicatesMergedCount}</strong> cargos repetidos del mismo alumno).
                        </>
                      )}
                    </span>
                    <label className="inline-flex items-center gap-1.5 font-semibold text-[#0F1F2E] cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={consolidateByStudent}
                        onChange={(e) => setConsolidateByStudent(e.target.checked)}
                        className="accent-[#0F766E] w-3.5 h-3.5 cursor-pointer"
                      />
                      <span>Agrupar por alumno</span>
                    </label>
                  </div>
                )}

                {enrichedData.phonesFilledCount > 0 ? (
                  <div className="rounded-lg border border-[#A7D8CE] bg-[#E9F5F2] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#0F766E]">
                    <span>
                      Teléfonos completados desde <strong>Directorio</strong>:{' '}
                      <strong>{enrichedData.phonesFilledCount}</strong> alumno(s) con celular /
                      teléfono listo para WhatsApp y listas imprimibles.
                    </span>
                    <button
                      type="button"
                      onClick={() => setMainSection('directorio')}
                      className="font-bold underline cursor-pointer shrink-0"
                    >
                      Ver directorio
                    </button>
                  </div>
                ) : debtorsWithoutPhoneCount > 0 && directoryEntries.length === 0 ? (
                  <div className="rounded-lg border border-[#F2D591] bg-[#FEF8E8] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#92400E]">
                    <span>
                      Hay <strong>{debtorsWithoutPhoneCount}</strong> deudor(es) sin teléfono en
                      este Excel. Sube tu listado general en <strong>Directorio</strong> una sola
                      vez para llenar celulares y teléfonos automáticamente.
                    </span>
                    <button
                      type="button"
                      onClick={() => setMainSection('directorio')}
                      className="px-2.5 py-1 rounded-md bg-[#0F766E] hover:bg-[#115E59] text-white font-bold cursor-pointer shrink-0"
                    >
                      Ir a Directorio
                    </button>
                  </div>
                ) : null}

                {showMapper && (
                  <div className="pt-3 border-t border-[#E5EAEB] space-y-3">
                    <p className="text-xs text-[#4C6069]">
                      Si alguna columna de tu portal tiene un nombre distinto, selecciónala aquí una
                      sola vez — el panel la recordará para la próxima semana.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {MAPPING_FIELDS.map((f) => (
                        <label key={f.key} className="block space-y-1">
                          <span className="text-[11px] font-semibold text-[#3C505A]">
                            {f.label}
                            {f.required && <span className="text-[#9F1239]"> *</span>}
                          </span>
                          <select
                            value={mapping[f.key]}
                            onChange={(e) => updateMapping(f.key, e.target.value)}
                            className="w-full text-xs border border-[#CBD6D8] rounded-lg px-2.5 py-1.5 bg-white text-[#0F1F2E]"
                          >
                            <option value="">— No usar —</option>
                            {sheetData.headers.map((h) => (
                              <option key={h} value={h}>
                                {h}
                              </option>
                            ))}
                          </select>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* Executive KPI Row */}
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 print:grid-cols-4 print:gap-2">
                <div className="rounded-xl border border-[#D4DCDE] bg-white p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#526370] font-semibold">
                    Alumnos en filtro
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#0F1F2E] mt-1 tabular-nums">
                    {stats.totalStudents}
                  </p>
                  <p className="text-xs text-[#0F766E] mt-1 font-medium">
                    {stats.currentCount} al corriente
                  </p>
                </div>
                <div className="rounded-xl border border-[#E6A3B0] bg-[#FFF8F9] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#881337] font-semibold">
                    Deudores activos
                  </p>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#9F1239] mt-1 tabular-nums">
                    {stats.debtorsCount}
                  </p>
                  <p className="text-xs text-[#881337] mt-1 font-medium">
                    {stats.delinquencyPct}% de morosidad
                  </p>
                </div>
                <div className="rounded-xl border border-[#F1B6B6] bg-white p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#991B1B] font-semibold">
                    Saldo total pendiente
                  </p>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#9F1239] mt-1.5 font-mono tabular-nums">
                    {formatMxn(stats.totalBalance)}
                  </p>
                  <p className="text-xs text-[#526370] mt-1">Por recuperar</p>
                </div>
                <div className="rounded-xl border border-[#A7D8CE] bg-white p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E] font-semibold">
                    Total cobrado
                  </p>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#0F766E] mt-1.5 font-mono tabular-nums">
                    {formatMxn(stats.totalPaid)}
                  </p>
                  <p className="text-xs text-[#0F766E] mt-1 font-medium">
                    {stats.collectionPct}% de cobranza
                  </p>
                </div>
              </section>

              {/* Clickable Delinquency Aging Buckets */}
              <section className="no-print grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {stats.buckets.map((b) => {
                  const active = statusFilter === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() =>
                        setStatusFilter((prev) => (prev === b.id ? 'deudores' : b.id))
                      }
                      className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        b.bg
                      } ${active ? 'ring-2 ring-[#0F1F2E] border-[#0F1F2E]' : b.border}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-mono text-[10px] uppercase font-bold ${b.text}`}>
                          {b.label}
                        </span>
                        <span className={`text-xs font-mono font-bold tabular-nums ${b.text}`}>
                          {b.count}
                        </span>
                      </div>
                      <p className="text-base font-extrabold font-mono text-[#0F1F2E] mt-1 tabular-nums">
                        {formatMxn(b.amount)}
                      </p>
                      <div className="w-full h-1.5 rounded-full bg-white/80 mt-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${b.bar}`}
                          style={{
                            width: `${b.id === 'al_corriente' ? b.pctOfStudents : b.pctOfBalance}%`,
                          }}
                        />
                      </div>
                      <p className="text-[10px] text-[#4C6069] mt-1.5">{b.hint}</p>
                    </button>
                  );
                })}
              </section>

              {/* Tabs + Filters */}
              <section className="rounded-xl border border-[#D4DCDE] bg-white overflow-hidden print:rounded-none print:border-0 print:overflow-visible print-sheet print-sheet-landscape">
                <div className="no-print px-4 py-3 border-b border-[#E5EAEB] flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFA]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: 'listado' as ViewTab, label: 'Listado de deudores', icon: Users },
                      { id: 'resumen' as ViewTab, label: 'Por grupo, semestre y horario', icon: Filter },
                      { id: 'grafica' as ViewTab, label: 'Distribución de morosidad', icon: BarChart3 },
                    ].map((t) => {
                      const Icon = t.icon;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setViewTab(t.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            viewTab === t.id
                              ? 'bg-[#0F1F2E] text-white'
                              : 'text-[#3C505A] hover:bg-[#EBF0F1]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{t.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 text-xs text-[#526370] hover:text-[#0F766E] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Limpiar filtros</span>
                  </button>
                </div>

                {/* Filter Strip */}
                <div className="no-print px-4 py-3 border-b border-[#EDF1F2] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
                  <label className="relative lg:col-span-2 flex items-center">
                    <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar alumno, matrícula o grupo..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#CBD6D8] text-xs text-[#0F1F2E] focus:outline-none focus:border-[#0F766E]"
                    />
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                    className="rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs bg-white text-[#0F1F2E]"
                  >
                    <option value="deudores">Solo deudores (1+ sem)</option>
                    <option value="todos">Todos los alumnos</option>
                    {AGING_BUCKETS.map((b) => (
                      <option key={b.id} value={b.id}>
                        Solo: {b.label}
                      </option>
                    ))}
                  </select>
                  {showGroupCodeFilter && (
                    <select
                      value={groupCodeFilter}
                      onChange={(e) => {
                        setGroupCodeFilter(e.target.value);
                        setGroupFilter('Todos');
                      }}
                      className="rounded-lg border border-[#0F766E] px-2.5 py-1.5 text-xs font-semibold bg-[#F2FAF8] text-[#0F1F2E]"
                      title="Filtrar por grupo base (ej. 1-1A, 1-1B, 3-3A)"
                    >
                      <option value="Todos">Todos los grupos</option>
                      {uniqueGroupCodes.map((gc) => (
                        <option key={gc} value={gc}>
                          Grupo {gc}
                        </option>
                      ))}
                    </select>
                  )}
                  <select
                    value={groupFilter}
                    onChange={(e) => setGroupFilter(e.target.value)}
                    className="rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs bg-white text-[#0F1F2E] max-w-[260px]"
                    title="Filtrar por grupo y sección exacta"
                  >
                    <option value="Todos">
                      {showGroupCodeFilter ? 'Todas las secciones' : 'Todos los grupos'}
                    </option>
                    {uniqueGroups.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <select
                    value={semesterFilter}
                    onChange={(e) => {
                      setSemesterFilter(e.target.value);
                      setGroupFilter('Todos');
                    }}
                    className="rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs bg-white text-[#0F1F2E]"
                  >
                    <option value="Todos">Todos los semestres</option>
                    {uniqueSemesters.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    value={scheduleFilter}
                    onChange={(e) => {
                      setScheduleFilter(e.target.value);
                      setGroupFilter('Todos');
                    }}
                    className="rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs bg-white text-[#0F1F2E]"
                  >
                    <option value="Todos">Todos los horarios</option>
                    {uniqueSchedules.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                {viewTab === 'listado' && (
                  <div>
                    <div className="px-4 py-2 bg-[#F8FAFA] border-b border-[#EDF1F2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#526370]">
                      <span>
                        Mostrando <strong className="text-[#0F1F2E]">{filteredRecords.length}</strong>{' '}
                        registros · {activeFilterLabel}
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-1.5">
                          <span>Saldo mín. $:</span>
                          <input
                            type="number"
                            min={0}
                            value={minBalance}
                            onChange={(e) => setMinBalance(e.target.value)}
                            placeholder="0"
                            className="w-20 rounded border border-[#CBD6D8] px-2 py-0.5 text-xs font-mono bg-white text-[#0F1F2E]"
                          />
                        </label>
                      </div>
                    </div>
                    <div className="overflow-x-auto print:overflow-visible">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-[#F4F6F5] border-b border-[#DCE3E5] font-mono text-[10px] uppercase text-[#4C6069]">
                          <tr>
                            <th className="px-4 py-2.5">
                              <button
                                type="button"
                                onClick={() => toggleSort('student')}
                                className="inline-flex items-center gap-1 cursor-pointer hover:text-[#0F1F2E]"
                              >
                                <span>Alumno</span>
                                <ArrowUpDown className="w-3 h-3" />
                              </button>
                            </th>
                            <th className="px-3 py-2.5 whitespace-nowrap">Tel. / Celular</th>
                            <th className="px-3 py-2.5">
                              <button
                                type="button"
                                onClick={() => toggleSort('group')}
                                className="inline-flex items-center gap-1 cursor-pointer hover:text-[#0F1F2E]"
                              >
                                <span>Grupo</span>
                                <ArrowUpDown className="w-3 h-3" />
                              </button>
                            </th>
                            <th className="px-3 py-2.5">Semestre</th>
                            <th className="px-3 py-2.5">
                              <button
                                type="button"
                                onClick={() => toggleSort('weeks')}
                                className="inline-flex items-center gap-1 cursor-pointer hover:text-[#0F1F2E]"
                              >
                                <span>Atraso</span>
                                <ArrowUpDown className="w-3 h-3" />
                              </button>
                            </th>
                            <th className="px-3 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => toggleSort('balance')}
                                className="inline-flex items-center gap-1 cursor-pointer hover:text-[#0F1F2E]"
                              >
                                <span>Saldo</span>
                                <ArrowUpDown className="w-3 h-3" />
                              </button>
                            </th>
                            <th className="px-3 py-2.5">Estado de contacto</th>
                            <th className="px-4 py-2.5 text-right print:hidden">Acciones</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EDF1F2]">
                          {filteredRecords.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="px-4 py-10 text-center text-[#526370]">
                                No hay registros que coincidan con los filtros actuales.
                              </td>
                            </tr>
                          ) : (
                            filteredRecords.slice(0, 300).map((r) => {
                              const bMeta = AGING_BUCKETS.find((b) => b.id === r.bucket)!;
                              const sKey = buildStudentKey(r.id, r.student);
                              const lastCnt = latestContactByKey.get(sKey);
                              const actPlan = activePlanByKey.get(sKey);
                              const msg = buildReminderMessage(
                                r.student,
                                r.weeksOverdue,
                                r.balance,
                                r.group
                              );
                              const waPhone = normalizeWaPhone(r.phone);
                              return (
                                <tr key={`${r.rowNum}-${r.id}`} className="hover:bg-[#F7FAFA]">
                                    <td className="px-4 py-2.5">
                                      <p className="font-semibold text-[#0F1F2E]">{r.student}</p>
                                      <p className="font-mono text-[10px] text-[#64748B]">
                                        {r.id || '—'} · {r.schedule}
                                      </p>
                                    </td>
                                    <td className="px-3 py-2.5 font-mono text-[11px] text-[#0F1F2E] print:text-[#0F1F2E] whitespace-normal leading-snug">
                                      {r.phone ? (
                                        <div className="font-semibold text-[#0F766E] print:text-[#0F1F2E]">
                                          {formatPhoneDisplay(r.phone)}
                                        </div>
                                      ) : (
                                        <span className="text-[#94A3B8]">—</span>
                                      )}
                                      {r.tutorPhone && r.tutorPhone !== r.phone && (
                                        <div className="text-[10px] text-[#4C6069] print:text-[#0F1F2E]">
                                          Alt: {formatPhoneDisplay(r.tutorPhone)}
                                        </div>
                                      )}
                                    </td>
                                  <td className="px-3 py-2.5 font-medium text-[#0F1F2E]">{r.group}</td>
                                  <td className="px-3 py-2.5 text-[#4C6069]">{r.semester}</td>
                                  <td className="px-3 py-2.5">
                                    <span
                                      className={`inline-flex items-center px-2 py-0.5 rounded font-mono text-[10px] font-bold border ${bMeta.bg} ${bMeta.border} ${bMeta.text}`}
                                    >
                                      {r.bucket === 'al_corriente'
                                        ? 'Al corriente'
                                        : `${r.weeksOverdue} sem`}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2.5 text-right font-mono font-bold tabular-nums text-[#0F1F2E]">
                                    {formatMxn(r.balance)}
                                  </td>
                                  <td className="px-3 py-2.5">
                                    <div className="flex flex-col gap-1">
                                      {actPlan && (
                                        <span
                                          className={`inline-flex w-fit items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-bold ${PLAN_STATUS_META[actPlan.status].bg} ${PLAN_STATUS_META[actPlan.status].border} ${PLAN_STATUS_META[actPlan.status].text}`}
                                        >
                                          <Handshake className="w-2.5 h-2.5" />
                                          Plan: {PLAN_STATUS_META[actPlan.status].label}
                                        </span>
                                      )}
                                      {lastCnt ? (
                                        <span className="text-[10px] text-[#3C505A] leading-tight">
                                          <strong>{formatShortDateEs(lastCnt.contactDate)}</strong> ·{' '}
                                          {CHANNEL_LABELS[lastCnt.channel]}
                                          {lastCnt.cashierName ? ` · ${lastCnt.cashierName}` : ''}
                                        </span>
                                      ) : r.bucket !== 'al_corriente' ? (
                                        <span className="text-[10px] text-[#94A3B8]">
                                          Sin contactar
                                        </span>
                                      ) : (
                                        <span className="text-[10px] text-[#0F766E] font-medium">
                                          Sin adeudo
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-4 py-2.5 text-right print:hidden">
                                    {r.bucket !== 'al_corriente' ? (
                                      <div className="inline-flex items-center gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => openFollowUp(r, 'contacto')}
                                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0F1F2E] hover:bg-[#1E354A] text-white text-[10px] font-bold cursor-pointer whitespace-nowrap"
                                          title="Registrar llamada, WhatsApp o plan de pagos"
                                        >
                                          <Phone className="w-3 h-3 text-[#5EEAD4]" />
                                          <span>Seguimiento</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleCopyReminder(r.rowNum, msg)}
                                          className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#CBD6D8] bg-white hover:border-[#0F766E] text-[10px] text-[#3C505A] cursor-pointer"
                                          title="Copiar recordatorio de pago"
                                        >
                                          {copiedRow === r.rowNum ? (
                                            <Check className="w-3 h-3 text-[#0F766E]" />
                                          ) : (
                                            <Copy className="w-3 h-3" />
                                          )}
                                        </button>
                                        {waPhone.length >= 10 && (
                                          <a
                                            href={`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0F766E] hover:bg-[#115E59] text-white text-[10px] font-semibold"
                                            title="Abrir WhatsApp con mensaje listo"
                                          >
                                            <MessageCircle className="w-3 h-3" />
                                          </a>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-[10px] text-[#0F766E] font-medium">
                                        Al corriente
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                    {filteredRecords.length > 300 && (
                      <div className="px-4 py-2.5 bg-[#FEF8E8] border-t border-[#F2D591] text-xs text-[#92400E]">
                        Mostrando los primeros 300 de {filteredRecords.length} registros en pantalla.
                        Al exportar a <strong>Excel</strong> o <strong>PDF</strong> se incluyen todos.
                      </div>
                    )}
                  </div>
                )}

                {viewTab === 'resumen' && (
                  <div className="p-4 space-y-5 bg-[#F6F7F5]">
                    {renderSummaryTable('Por Grupo', byGroup)}
                    {renderSummaryTable('Por Semestre', bySemester)}
                    {renderSummaryTable('Por Horario', bySchedule)}
                  </div>
                )}

                {viewTab === 'grafica' && (
                  <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 space-y-4">
                      <h3 className="text-sm font-bold text-[#0F1F2E]">
                        Distribución de saldo y alumnos por semanas de atraso
                      </h3>
                      <div className="space-y-3.5">
                        {stats.buckets.map((b) => {
                          const maxAmt = Math.max(...stats.buckets.map((x) => x.amount), 1);
                          const barPct =
                            b.id === 'al_corriente'
                              ? b.pctOfStudents
                              : Math.round((b.amount / maxAmt) * 100);
                          return (
                            <div key={b.id} className="space-y-1">
                              <div className="flex items-baseline justify-between text-xs gap-2">
                                <span className={`font-bold ${b.text}`}>
                                  {b.label}{' '}
                                  <span className="font-normal text-[#526370]">
                                    ({b.count} alumnos · {b.pctOfStudents}%)
                                  </span>
                                </span>
                                <span className="font-mono font-bold text-[#0F1F2E] tabular-nums">
                                  {formatMxn(b.amount)}
                                </span>
                              </div>
                              <div className="h-4 rounded-lg bg-[#EDF1F2] overflow-hidden">
                                <div
                                  className={`h-full rounded-lg transition-all ${b.bar}`}
                                  style={{ width: `${Math.max(b.count > 0 ? 4 : 0, barPct)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="lg:col-span-5 rounded-xl border border-[#DCE3E5] bg-[#F8FAFA] p-4 space-y-3">
                      <h3 className="text-sm font-bold text-[#0F1F2E]">
                        Prioridad de cobranza (Top 8 mayores saldos)
                      </h3>
                      <ol className="space-y-2 text-xs">
                        {[...scopedRecords]
                          .filter((r) => r.bucket !== 'al_corriente')
                          .sort((a, b) => b.balance - a.balance)
                          .slice(0, 8)
                          .map((r, i) => (
                            <li
                              key={`${r.rowNum}-${i}`}
                              className="flex items-center justify-between gap-2 bg-white rounded-lg border border-[#E2E8E9] px-3 py-2"
                            >
                              <div className="min-w-0">
                                <p className="font-semibold text-[#0F1F2E] truncate">
                                  {i + 1}. {r.student}
                                </p>
                                <p className="text-[10px] text-[#526370]">
                                  {r.group} · {r.semester} · {r.weeksOverdue} sem
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => openFollowUp(r, 'plan')}
                                className="font-mono font-bold text-[#9F1239] hover:underline tabular-nums shrink-0 cursor-pointer"
                                title="Abrir plan de pagos"
                              >
                                {formatMxn(r.balance)}
                              </button>
                            </li>
                          ))}
                      </ol>
                    </div>
                  </div>
                )}
              </section>
            </div>
          ))}
      </main>

      {/* Save Snapshot Modal */}
      {saveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1F2E]/55 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveSnapshot}
            className="w-full max-w-md rounded-2xl border border-[#DCE3E5] bg-white shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-[#0F1F2E] text-white flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <Save className="w-4 h-4 text-[#5EEAD4]" />
                <span>Guardar corte en el historial</span>
              </h2>
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-white/80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5 text-xs">
              <div className="rounded-lg bg-[#F2FAF8] border border-[#A7D8CE] p-3 flex items-center justify-between tabular-nums">
                <span className="text-[#0F766E] font-semibold">
                  {scopedRecords.length} alumnos · {stats.debtorsCount} deudores
                </span>
                <strong className="font-mono text-[#0F1F2E]">{formatMxn(stats.totalBalance)}</strong>
              </div>
              <label className="block space-y-1">
                <span className="font-semibold text-[#3C505A]">Nombre / etiqueta del corte *</span>
                <input
                  type="text"
                  value={snapLabel}
                  onChange={(e) => setSnapLabel(e.target.value)}
                  placeholder="Ej. Semana 51 · Corte lunes"
                  className="w-full rounded-lg border border-[#CBD6D8] px-3 py-2 text-xs text-[#0F1F2E]"
                  required
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-semibold text-[#3C505A]">Fecha de corte</span>
                  <input
                    type="date"
                    value={cutoffDateStr}
                    onChange={(e) => setCutoffDateStr(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-2 text-xs text-[#0F1F2E]"
                    required
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-[#3C505A]">Plantel</span>
                  <select
                    value={snapCampus}
                    onChange={(e) => setSnapCampus(e.target.value as CobranzaCampus)}
                    className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-2 text-xs bg-white text-[#0F1F2E]"
                  >
                    <option value="saltillo">Saltillo</option>
                    <option value="ramos-arizpe">Ramos Arizpe</option>
                    <option value="ambos">Ambos</option>
                  </select>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-semibold text-[#3C505A]">Cajera responsable</span>
                {cashiers.length > 0 ? (
                  <select
                    value={activeCashierId}
                    onChange={(e) => handleSelectActiveCashier(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-2 text-xs bg-white text-[#0F1F2E]"
                  >
                    <option value="">{staffLabel || 'Personal de caja'}</option>
                    {cashiers
                      .filter((c) => c.active || c.id === activeCashierId)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={activeCashierName}
                    disabled
                    className="w-full rounded-lg border border-[#DCE3E5] bg-[#F4F6F5] px-3 py-2 text-xs text-[#526370]"
                  />
                )}
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-[#3C505A]">Notas (opcional)</span>
                <textarea
                  rows={2}
                  value={snapNotes}
                  onChange={(e) => setSnapNotes(e.target.value)}
                  placeholder="Ej. Se emitirá lista para llamadas de la semana..."
                  className="w-full rounded-lg border border-[#CBD6D8] px-3 py-2 text-xs text-[#0F1F2E]"
                />
              </label>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSaveModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#CBD6D8] text-[#3C505A] font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingSnap}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingSnap ? 'Guardando...' : 'Guardar corte'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Auth Modal */}
      <CobranzaAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        reason={authReason}
      />

      {/* Follow-up Drawer (Contacts + Payment Plan Calculator) */}
      {followUpTarget && (
        <CobranzaFollowUpModal
          student={followUpTarget.student}
          initialTab={followUpTarget.tab}
          onClose={() => setFollowUpTarget(null)}
          cashiers={cashiers}
          activeCashierId={activeCashierObj?.id || ''}
          activeCashierName={activeCashierName}
          contacts={contacts}
          plans={plans}
          activeSnapshotId={lastSavedSnapshotId || snapshots[0]?.id || ''}
          isAdmin={isAdmin}
          onContactCreated={(c) => {
            setContacts((prev) => [c, ...prev]);
            showToast('Contacto registrado en la bitácora.');
          }}
          onContactDeleted={(id) =>
            setContacts((prev) => prev.filter((c) => c.id !== id))
          }
          onPlanSaved={(plan) =>
            setPlans((prev) => {
              const exists = prev.some((p) => p.id === plan.id);
              return exists
                ? prev.map((p) => (p.id === plan.id ? plan : p))
                : [plan, ...prev];
            })
          }
        />
      )}
    </div>
  );
};
