import React, { useMemo, useRef, useState } from 'react';
import type * as XLSX from 'xlsx';
import {
  AlertCircle,
  ArrowUpDown,
  BarChart3,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  Lock,
  MessageCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Upload,
  Users,
} from 'lucide-react';
import {
  AGING_BUCKETS,
  AgingBucketId,
  AgingMode,
  ColumnMapping,
  RawSheetData,
  autoDetectMapping,
  buildDemoSheetData,
  buildDimensionSummary,
  extractSheetRows,
  formatMxn,
  processRecords,
  readWorkbookFromFile,
} from '../utils/cobranzaParser';
import { exportCobranzaExcel, exportCobranzaPdf } from '../utils/cobranzaExport';

type ViewTab = 'listado' | 'resumen' | 'grafica';
type StatusFilter = 'deudores' | 'todos' | AgingBucketId;
type SortKey = 'weeks' | 'balance' | 'student' | 'group';

const MAPPING_STORAGE_KEY = 'cobranza_column_mapping_v1';
const SETTINGS_STORAGE_KEY = 'cobranza_aging_settings_v1';

const MAPPING_FIELDS: { key: keyof ColumnMapping; label: string; required?: boolean }[] = [
  { key: 'student', label: 'Nombre del alumno', required: true },
  { key: 'balance', label: 'Saldo / Adeudo pendiente', required: true },
  { key: 'group', label: 'Grupo / Sección' },
  { key: 'semester', label: 'Semestre / Grado' },
  { key: 'schedule', label: 'Horario / Turno' },
  { key: 'weeksOverdue', label: 'Semanas o pagos vencidos' },
  { key: 'dueDate', label: 'Fecha de vencimiento / último pago' },
  { key: 'totalCharged', label: 'Total cargos / importe' },
  { key: 'totalPaid', label: 'Total pagado / abonado' },
  { key: 'phone', label: 'Teléfono / WhatsApp' },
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
  return d;
}

export const CobranzaApp: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetData, setSheetData] = useState<RawSheetData | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping>({
    student: '',
    id: '',
    phone: '',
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
  const [showMapper, setShowMapper] = useState(false);

  const initialSettings = useMemo(() => loadSavedSettings(), []);
  const [agingMode, setAgingMode] = useState<AgingMode>(initialSettings.agingMode);
  const [weeklyFee, setWeeklyFee] = useState<number>(initialSettings.weeklyFee);
  const [cutoffDateStr, setCutoffDateStr] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );

  const [viewTab, setViewTab] = useState<ViewTab>('listado');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('deudores');
  const [groupFilter, setGroupFilter] = useState<string>('Todos');
  const [semesterFilter, setSemesterFilter] = useState<string>('Todos');
  const [scheduleFilter, setScheduleFilter] = useState<string>('Todos');
  const [minBalance, setMinBalance] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortKey, setSortKey] = useState<SortKey>('weeks');
  const [sortDesc, setSortDesc] = useState<boolean>(true);
  const [copiedRow, setCopiedRow] = useState<number | null>(null);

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
    const detected = autoDetectMapping(data.headers);
    const nextMap = preserveSaved ? mergeMappingWithHeaders(data.headers, detected) : detected;
    setSheetData(data);
    setMapping(nextMap);
    setGroupFilter('Todos');
    setSemesterFilter('Todos');
    setScheduleFilter('Todos');
    setSearchQuery('');
    setMinBalance('');
    setStatusFilter('deudores');
    setViewTab('listado');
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

  const allRecords = useMemo(() => {
    if (!sheetData) return [];
    return processRecords(sheetData.rows, mapping, {
      agingMode,
      cutoffDateStr,
      weeklyFee,
    });
  }, [sheetData, mapping, agingMode, cutoffDateStr, weeklyFee]);

  const uniqueGroups = useMemo(
    () => Array.from(new Set(allRecords.map((r) => r.group))).sort(),
    [allRecords]
  );
  const uniqueSemesters = useMemo(
    () => Array.from(new Set(allRecords.map((r) => r.semester))).sort(),
    [allRecords]
  );
  const uniqueSchedules = useMemo(
    () => Array.from(new Set(allRecords.map((r) => r.schedule))).sort(),
    [allRecords]
  );

  // Scoped by Grupo / Semestre / Horario (before bucket filter) so KPIs & buckets respond accurately!
  const scopedRecords = useMemo(() => {
    return allRecords.filter((r) => {
      if (groupFilter !== 'Todos' && r.group !== groupFilter) return false;
      if (semesterFilter !== 'Todos' && r.semester !== semesterFilter) return false;
      if (scheduleFilter !== 'Todos' && r.schedule !== scheduleFilter) return false;
      return true;
    });
  }, [allRecords, groupFilter, semesterFilter, scheduleFilter]);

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
        const hay = `${r.student} ${r.id} ${r.group} ${r.semester} ${r.schedule}`.toLowerCase();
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
    if (groupFilter !== 'Todos') parts.push(`Grupo ${groupFilter}`);
    if (semesterFilter !== 'Todos') parts.push(semesterFilter);
    if (scheduleFilter !== 'Todos') parts.push(scheduleFilter);
    if (statusFilter === 'deudores') parts.push('Solo deudores');
    else if (statusFilter === 'todos') parts.push('Todos los alumnos');
    else {
      const lbl = AGING_BUCKETS.find((b) => b.id === statusFilter)?.label;
      if (lbl) parts.push(`Atraso: ${lbl}`);
    }
    return parts.join(' · ') || 'Padrón completo';
  }, [groupFilter, semesterFilter, scheduleFilter, statusFilter]);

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
    setSemesterFilter('Todos');
    setScheduleFilter('Todos');
    setStatusFilter('deudores');
    setMinBalance('');
    setSearchQuery('');
  };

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

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-[#0F1F2E] font-sans flex flex-col">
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
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#DCE3E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#0F1F2E] text-[#5EEAD4] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-[#0F1F2E] truncate leading-tight">
                Panel de Deudores y Cobranza
              </h1>
              <p className="text-[11px] text-[#526370] flex items-center gap-1 truncate">
                <Lock className="w-3 h-3 text-[#0F766E] shrink-0" />
                <span>Análisis 100% local · Ningún dato sale de tu computadora</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {sheetData && (
              <>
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
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportCobranzaPdf({
                      allRecords: scopedRecords,
                      filteredRecords,
                      byGroup,
                      filterLabel: activeFilterLabel,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F1F2E] hover:bg-[#1E354A] text-white text-xs font-semibold cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CBD6D8] bg-white hover:border-[#0F766E] text-[#0F1F2E] text-xs font-medium cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Otro archivo</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {!sheetData ? (
          /* Empty state: 1-Click Upload Hero */
          <div className="max-w-3xl mx-auto py-6 sm:py-12 space-y-6">
            <div className="text-center space-y-2.5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#0F766E] font-semibold">
                Reportes escolares en un clic
              </p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F1F2E] tracking-tight">
                Sube tu Excel del portal y detecta deudores morosos al instante
              </h2>
              <p className="text-sm sm:text-base text-[#4C6069] max-w-2xl mx-auto leading-relaxed">
                Clasifica automáticamente a cada alumno en <strong>al corriente</strong>,{' '}
                <strong>1 semana</strong>, <strong>2 semanas</strong>, <strong>3 semanas</strong> o{' '}
                <strong>4+ semanas de atraso</strong>, con filtros por grupo, semestre, horario y
                saldos totales.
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              {[
                {
                  n: '01',
                  t: 'Exporta de tu portal',
                  d: 'Descarga el archivo Excel único como siempre lo haces.',
                },
                {
                  n: '02',
                  t: 'Suéltalo aquí',
                  d: 'El panel reconoce columnas de alumno, grupo, horario, saldo y fechas.',
                },
                {
                  n: '03',
                  t: 'Filtra y descarga',
                  d: 'Ve morosidad por semanas y exporta PDF o Excel limpio en un clic.',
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
          /* Active Report Dashboard */
          <div className="space-y-5">
            {/* Source File + Controls Bar */}
            <section className="rounded-xl border border-[#D4DCDE] bg-white p-4 space-y-3">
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

                  {(agingMode === 'date_col' || (agingMode === 'auto' && mapping.dueDate)) && (
                    <label className="inline-flex items-center gap-1.5 text-xs text-[#526370]">
                      <span>Corte:</span>
                      <input
                        type="date"
                        value={cutoffDateStr}
                        onChange={(e) => setCutoffDateStr(e.target.value)}
                        className="border border-[#CBD6D8] rounded-lg px-2 py-1 text-xs text-[#0F1F2E]"
                      />
                    </label>
                  )}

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
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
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
            <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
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
            <section className="rounded-xl border border-[#D4DCDE] bg-white overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5EAEB] flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFA]">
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
              <div className="px-4 py-3 border-b border-[#EDF1F2] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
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
                <select
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value)}
                  className="rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs bg-white text-[#0F1F2E]"
                >
                  <option value="Todos">Todos los grupos</option>
                  {uniqueGroups.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <select
                  value={semesterFilter}
                  onChange={(e) => setSemesterFilter(e.target.value)}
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
                  onChange={(e) => setScheduleFilter(e.target.value)}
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

              {/* View Content */}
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
                  <div className="overflow-x-auto">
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
                          <th className="px-3 py-2.5">Horario</th>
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
                          <th className="px-4 py-2.5 text-right">Seguimiento</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EDF1F2]">
                        {filteredRecords.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="px-4 py-10 text-center text-[#526370]">
                              No hay registros que coincidan con los filtros actuales.
                            </td>
                          </tr>
                        ) : (
                          filteredRecords.slice(0, 300).map((r) => {
                            const bMeta = AGING_BUCKETS.find((b) => b.id === r.bucket)!;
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
                                  {r.id && (
                                    <p className="font-mono text-[10px] text-[#64748B]">{r.id}</p>
                                  )}
                                </td>
                                <td className="px-3 py-2.5 font-medium text-[#0F1F2E]">{r.group}</td>
                                <td className="px-3 py-2.5 text-[#4C6069]">{r.semester}</td>
                                <td className="px-3 py-2.5 text-[#4C6069]">{r.schedule}</td>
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
                                <td className="px-4 py-2.5 text-right">
                                  {r.bucket !== 'al_corriente' ? (
                                    <div className="inline-flex items-center gap-1.5">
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
                                        <span>{copiedRow === r.rowNum ? 'Copiado' : 'Copiar'}</span>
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
                                          <span>WhatsApp</span>
                                        </a>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-[10px] text-[#0F766E] font-medium">
                                      Sin adeudo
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
                        const maxAmt = Math.max(
                          ...stats.buckets.map((x) => x.amount),
                          1
                        );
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
                            <span className="font-mono font-bold text-[#9F1239] tabular-nums shrink-0">
                              {formatMxn(r.balance)}
                            </span>
                          </li>
                        ))}
                    </ol>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};
