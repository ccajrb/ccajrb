import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  FileDown,
  FileSpreadsheet,
  Printer,
  Square,
  Upload,
} from 'lucide-react';
import {
  AGING_BUCKETS,
  GroupSummary,
  StudentDebtRecord,
  formatMxn,
  formatPhoneDisplay,
} from '../utils/cobranzaParser';
import {
  CHANNEL_LABELS,
  CobranzaContact,
  CobranzaPlan,
  PLAN_STATUS_META,
  buildStudentKey,
  formatShortDateEs,
} from '../utils/cobranzaFirebaseService';
import {
  PrintableGroupList,
  exportGroupListsPdf,
} from '../utils/cobranzaExport';

interface CobranzaPrintableListsTabProps {
  hasSheet: boolean;
  records: StudentDebtRecord[];
  byGroup: GroupSummary[];
  cashierName: string;
  latestContactByKey: Map<string, CobranzaContact>;
  activePlanByKey: Map<string, CobranzaPlan>;
  onGoToReport: () => void;
  onLoadDemo: () => void;
}

type MinWeeksFilter = 0 | 1 | 2 | 3 | 4;
type GroupSortMode = 'severity' | 'name';

export const CobranzaPrintableListsTab: React.FC<CobranzaPrintableListsTabProps> = ({
  hasSheet,
  records,
  byGroup,
  cashierName,
  latestContactByKey,
  activePlanByKey,
  onGoToReport,
  onLoadDemo,
}) => {
  const sortedGroups = useMemo(
    () =>
      [...byGroup].sort((a, b) =>
        a.label.localeCompare(b.label, 'es', { numeric: true })
      ),
    [byGroup]
  );

  // null = auto-select all groups that have debtors
  const [selectedGroups, setSelectedGroups] = useState<string[] | null>(null);
  const [quickSemester, setQuickSemester] = useState<string>('Todos');
  const [quickSchedule, setQuickSchedule] = useState<string>('Todos');
  const [quickGroupCode, setQuickGroupCode] = useState<string>('Todos');
  const [onlyDebtors, setOnlyDebtors] = useState(true);
  const [minWeeks, setMinWeeks] = useState<MinWeeksFilter>(1);
  const [sortMode, setSortMode] = useState<GroupSortMode>('severity');
  const [onePerPage, setOnePerPage] = useState(true);
  const [showPhone, setShowPhone] = useState(true);
  const [showTutor, setShowTutor] = useState(true);
  const [showBalance, setShowBalance] = useState(true);
  const [showTracking, setShowTracking] = useState(true);
  const [showManualCols, setShowManualCols] = useState(true);
  const [customTitle, setCustomTitle] = useState('Lista de Deudores por Grupo');
  const [issueDate, setIssueDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );

  // Extract structured metadata per exact group/section label
  const groupMetaMap = useMemo(() => {
    const map = new Map<string, { groupCode: string; semester: string; schedule: string }>();
    records.forEach((r) => {
      if (!map.has(r.group)) {
        map.set(r.group, {
          groupCode: r.groupCode || r.group,
          semester: r.semester,
          schedule: r.schedule,
        });
      }
    });
    return map;
  }, [records]);

  const availableSemesters = useMemo(
    () =>
      Array.from(
        new Set(Array.from(groupMetaMap.values()).map((m) => m.semester).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b, 'es', { numeric: true })),
    [groupMetaMap]
  );

  const availableSchedules = useMemo(
    () =>
      Array.from(
        new Set(Array.from(groupMetaMap.values()).map((m) => m.schedule).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b, 'es', { numeric: true })),
    [groupMetaMap]
  );

  const availableGroupCodes = useMemo(
    () =>
      Array.from(
        new Set(Array.from(groupMetaMap.values()).map((m) => m.groupCode).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b, 'es', { numeric: true })),
    [groupMetaMap]
  );

  const visibleGroups = useMemo(() => {
    return sortedGroups.filter((g) => {
      const meta = groupMetaMap.get(g.label);
      if (quickSemester !== 'Todos' && meta?.semester !== quickSemester) return false;
      if (quickSchedule !== 'Todos' && meta?.schedule !== quickSchedule) return false;
      if (quickGroupCode !== 'Todos' && meta?.groupCode !== quickGroupCode) return false;
      return true;
    });
  }, [sortedGroups, groupMetaMap, quickSemester, quickSchedule, quickGroupCode]);

  const effectiveSelected = useMemo(() => {
    const validLabels = new Set(visibleGroups.map((g) => g.label));
    if (selectedGroups === null) {
      return visibleGroups.filter((g) => g.debtorsCount > 0).map((g) => g.label);
    }
    return selectedGroups.filter((lbl) => validLabels.has(lbl));
  }, [selectedGroups, visibleGroups]);

  const effectiveSelectedSet = useMemo(
    () => new Set(effectiveSelected),
    [effectiveSelected]
  );

  const filterLabel = useMemo(() => {
    if (!onlyDebtors) return 'Todos los alumnos (incluye al corriente)';
    if (minWeeks <= 1) return 'Solo deudores (1+ semanas)';
    return `Solo deudores (${minWeeks}+ semanas)`;
  }, [onlyDebtors, minWeeks]);

  const printableGroups: PrintableGroupList[] = useMemo(() => {
    const byGrpMap = new Map<string, StudentDebtRecord[]>();
    records.forEach((r) => {
      const list = byGrpMap.get(r.group) || [];
      list.push(r);
      byGrpMap.set(r.group, list);
    });

    const severityRank = (r: StudentDebtRecord) => {
      switch (r.bucket) {
        case 'sem_4_plus':
          return 4;
        case 'sem_3':
          return 3;
        case 'sem_2':
          return 2;
        case 'sem_1':
          return 1;
        default:
          return 0;
      }
    };

    return sortedGroups
      .filter((g) => effectiveSelectedSet.has(g.label))
      .map((g) => {
        const allInGroup = byGrpMap.get(g.label) || [];
        const filtered = allInGroup.filter((r) => {
          if (!onlyDebtors) return true;
          if (r.bucket === 'al_corriente') return false;
          if (minWeeks === 4) return r.bucket === 'sem_4_plus';
          if (minWeeks === 3) return r.bucket === 'sem_3' || r.bucket === 'sem_4_plus';
          if (minWeeks === 2) return r.bucket !== 'sem_1';
          return true;
        });

        filtered.sort((a, b) => {
          if (sortMode === 'name') {
            return a.student.localeCompare(b.student, 'es');
          }
          const rankDiff = severityRank(b) - severityRank(a);
          if (rankDiff !== 0) return rankDiff;
          if (b.balance !== a.balance) return b.balance - a.balance;
          return a.student.localeCompare(b.student, 'es');
        });

        return {
          groupLabel: g.label,
          students: filtered,
          totalGroupStudents: allInGroup.length,
          totalGroupBalance: filtered.reduce((s, r) => s + r.balance, 0),
        };
      });
  }, [sortedGroups, effectiveSelectedSet, records, onlyDebtors, minWeeks, sortMode]);

  const totalListedStudents = printableGroups.reduce((s, g) => s + g.students.length, 0);
  const totalListedBalance = printableGroups.reduce((s, g) => s + g.totalGroupBalance, 0);

  const toggleGroup = (label: string) => {
    const next = new Set(effectiveSelected);
    if (next.has(label)) {
      next.delete(label);
    } else {
      next.add(label);
    }
    setSelectedGroups(Array.from(next));
  };

  const handleExportPdf = (targetGroups: PrintableGroupList[]) => {
    exportGroupListsPdf({
      groups: targetGroups,
      title: customTitle.trim() || 'Lista de Deudores por Grupo',
      issueDate: formatShortDateEs(issueDate),
      cashierName,
      onePerPage,
      showPhone,
      showTutor,
      showBalance,
      showTracking,
      showManualCols,
      filterLabel,
      latestContactByKey,
      activePlanByKey,
    });
  };

  if (!hasSheet) {
    return (
      <div className="max-w-xl mx-auto my-8 rounded-2xl border border-[#DCE3E5] bg-white p-8 text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-[#E9F5F2] text-[#0F766E] flex items-center justify-center">
          <Printer className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-[#0F1F2E]">
          Listas imprimibles por grupo
        </h2>
        <p className="text-xs sm:text-sm text-[#526370] leading-relaxed">
          Primero carga tu archivo Excel en <strong>Reporte actual</strong> para generar hojas
          listas para imprimir por grupo (con opción de una hoja por grupo, teléfonos, seguimiento
          y espacio para anotar a mano).
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onGoToReport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Ir a subir Excel</span>
          </button>
          <button
            type="button"
            onClick={onLoadDemo}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#CBD6D8] bg-white hover:border-[#0F766E] text-[#0F1F2E] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Probar con ejemplo</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Controls Panel (Hidden on print) */}
      <section className="no-print rounded-2xl border border-[#D4DCDE] bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#0F1F2E] flex items-center gap-2">
              <Printer className="w-5 h-5 text-[#0F766E]" />
              <span>Listas imprimibles por grupo</span>
            </h2>
            <p className="text-xs text-[#526370] mt-0.5">
              Genera hojas tamaño carta en <strong>formato horizontal</strong> listas para imprimir
              o descargar en PDF (una por grupo o corridas), ideales para cajeras, prefectura o
              entrega en salón.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={printableGroups.length === 0}
              onClick={() => handleExportPdf(printableGroups)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0F766E] bg-white hover:bg-[#E9F5F2] text-[#0F766E] text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <FileDown className="w-4 h-4" />
              <span>Descargar PDF (horizontal)</span>
            </button>
            <button
              type="button"
              disabled={printableGroups.length === 0}
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F1F2E] hover:bg-[#1E354A] text-white text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir horizontal</span>
            </button>
          </div>
        </div>

        {/* Group selector */}
        <div className="space-y-2.5 pt-2 border-t border-[#EDF1F2]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0F1F2E]">
              Grupos y secciones ({effectiveSelected.length} seleccionados de {visibleGroups.length})
            </span>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() =>
                  setSelectedGroups(
                    visibleGroups.filter((g) => g.debtorsCount > 0).map((g) => g.label)
                  )
                }
                className="px-2.5 py-1 rounded-md border border-[#CBD6D8] bg-[#F8FAFA] hover:border-[#0F766E] text-[#0F1F2E] font-semibold cursor-pointer"
              >
                Con deudores
              </button>
              <button
                type="button"
                onClick={() => setSelectedGroups(visibleGroups.map((g) => g.label))}
                className="px-2.5 py-1 rounded-md border border-[#CBD6D8] bg-[#F8FAFA] hover:border-[#0F766E] text-[#0F1F2E] font-semibold cursor-pointer"
              >
                Todos visibles
              </button>
              <button
                type="button"
                onClick={() => setSelectedGroups([])}
                className="px-2.5 py-1 rounded-md border border-[#CBD6D8] bg-[#F8FAFA] hover:border-[#9F1239] text-[#526370] font-semibold cursor-pointer"
              >
                Ninguno
              </button>
            </div>
          </div>

          {/* Quick detectors for detected format: Semestre / Grupo / Turno */}
          {(availableSemesters.length > 1 ||
            availableSchedules.length > 1 ||
            availableGroupCodes.length > 1) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {availableSemesters.length > 1 && (
                <select
                  value={quickSemester}
                  onChange={(e) => {
                    setQuickSemester(e.target.value);
                    setSelectedGroups(null);
                  }}
                  className="rounded-lg border border-[#CBD6D8] bg-[#F8FAFA] px-2.5 py-1.5 text-xs text-[#0F1F2E] font-medium"
                >
                  <option value="Todos">Todos los semestres</option>
                  {availableSemesters.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              )}
              {availableGroupCodes.length > 1 && (
                <select
                  value={quickGroupCode}
                  onChange={(e) => {
                    setQuickGroupCode(e.target.value);
                    setSelectedGroups(null);
                  }}
                  className="rounded-lg border border-[#0F766E] bg-[#F2FAF8] px-2.5 py-1.5 text-xs text-[#0F1F2E] font-semibold"
                >
                  <option value="Todos">Todos los grupos</option>
                  {availableGroupCodes.map((gc) => (
                    <option key={gc} value={gc}>
                      Grupo {gc}
                    </option>
                  ))}
                </select>
              )}
              {availableSchedules.length > 1 && (
                <select
                  value={quickSchedule}
                  onChange={(e) => {
                    setQuickSchedule(e.target.value);
                    setSelectedGroups(null);
                  }}
                  className="rounded-lg border border-[#CBD6D8] bg-[#F8FAFA] px-2.5 py-1.5 text-xs text-[#0F1F2E] font-medium"
                >
                  <option value="Todos">Todos los turnos / modalidades</option>
                  {availableSchedules.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </select>
              )}
              {(quickSemester !== 'Todos' ||
                quickSchedule !== 'Todos' ||
                quickGroupCode !== 'Todos') && (
                <button
                  type="button"
                  onClick={() => {
                    setQuickSemester('Todos');
                    setQuickSchedule('Todos');
                    setQuickGroupCode('Todos');
                    setSelectedGroups(null);
                  }}
                  className="text-[11px] font-semibold text-[#0F766E] hover:underline cursor-pointer"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
            {visibleGroups.map((g) => {
              const checked = effectiveSelectedSet.has(g.label);
              return (
                <button
                  key={g.label}
                  type="button"
                  onClick={() => toggleGroup(g.label)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    checked
                      ? 'bg-[#E9F5F2] border-[#0F766E] text-[#0F1F2E]'
                      : 'bg-white border-[#DCE3E5] text-[#526370] hover:border-[#94A3B8]'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                  ) : (
                    <Square className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                  )}
                  <span className="truncate max-w-[260px]">{g.label}</span>
                  <span
                    className={`font-mono text-[10px] px-1 py-0.5 rounded leading-none ${
                      g.debtorsCount > 0
                        ? 'bg-[#FCE8EC] text-[#9F1239]'
                        : 'bg-[#EDF1F2] text-[#64748B]'
                    }`}
                  >
                    {g.debtorsCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Options grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-[#EDF1F2] text-xs">
          <label className="md:col-span-4 space-y-1">
            <span className="font-semibold text-[#3C505A]">Título del encabezado</span>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Ej. Lista de Deudores · Plantel Saltillo"
              className="w-full rounded-lg border border-[#CBD6D8] px-3 py-1.5 text-xs text-[#0F1F2E] focus:outline-none focus:border-[#0F766E]"
            />
          </label>
          <label className="md:col-span-2 space-y-1">
            <span className="font-semibold text-[#3C505A]">Fecha de emisión</span>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E] focus:outline-none focus:border-[#0F766E]"
            />
          </label>
          <label className="md:col-span-3 space-y-1">
            <span className="font-semibold text-[#3C505A]">Filtrar atraso</span>
            <select
              value={onlyDebtors ? String(minWeeks) : 'all'}
              onChange={(e) => {
                const v = e.target.value;
                if (v === 'all') {
                  setOnlyDebtors(false);
                } else {
                  setOnlyDebtors(true);
                  setMinWeeks(Number(v) as MinWeeksFilter);
                }
              }}
              className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E] bg-white focus:outline-none focus:border-[#0F766E]"
            >
              <option value="1">Solo deudores (1+ sem)</option>
              <option value="2">2+ semanas de atraso</option>
              <option value="3">3+ semanas de atraso</option>
              <option value="4">Solo críticos (4+ sem)</option>
              <option value="all">Todos (incluye al corriente)</option>
            </select>
          </label>
          <label className="md:col-span-3 space-y-1">
            <span className="font-semibold text-[#3C505A]">Orden dentro del grupo</span>
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as GroupSortMode)}
              className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E] bg-white focus:outline-none focus:border-[#0F766E]"
            >
              <option value="severity">Mayor atraso y saldo primero</option>
              <option value="name">Alfabético (A–Z)</option>
            </select>
          </label>
        </div>

        {/* Column & page toggles */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-[#3C505A]">
          <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
            <input
              type="checkbox"
              checked={onePerPage}
              onChange={(e) => setOnePerPage(e.target.checked)}
              className="accent-[#0F766E] w-3.5 h-3.5 cursor-pointer"
            />
            <span>1 grupo por hoja</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
            <input
              type="checkbox"
              checked={showBalance}
              onChange={(e) => setShowBalance(e.target.checked)}
              className="accent-[#0F766E] w-3.5 h-3.5 cursor-pointer"
            />
            <span>Mostrar saldos ($)</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
            <input
              type="checkbox"
              checked={showPhone}
              onChange={(e) => setShowPhone(e.target.checked)}
              className="accent-[#0F766E] w-3.5 h-3.5 cursor-pointer"
            />
            <span>Tel. alumno</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
            <input
              type="checkbox"
              checked={showTutor}
              onChange={(e) => setShowTutor(e.target.checked)}
              className="accent-[#0F766E] w-3.5 h-3.5 cursor-pointer"
            />
            <span>Padre / Tutor y su teléfono</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
            <input
              type="checkbox"
              checked={showTracking}
              onChange={(e) => setShowTracking(e.target.checked)}
              className="accent-[#0F766E] w-3.5 h-3.5 cursor-pointer"
            />
            <span>Últ. seguimiento / Plan</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
            <input
              type="checkbox"
              checked={showManualCols}
              onChange={(e) => setShowManualCols(e.target.checked)}
              className="accent-[#0F766E] w-3.5 h-3.5 cursor-pointer"
            />
            <span>Espacio para anotar a mano</span>
          </label>
        </div>

        {/* Summary strip */}
        <div className="rounded-xl bg-[#F4F6F5] border border-[#DCE3E5] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
          <span className="text-[#3C505A]">
            Vista previa: <strong className="text-[#0F1F2E]">{printableGroups.length}</strong>{' '}
            grupo(s) seleccionado(s) ·{' '}
            <strong className="text-[#9F1239]">{totalListedStudents}</strong> alumno(s) en lista
          </span>
          {showBalance && (
            <span className="font-mono font-bold text-[#0F1F2E]">
              Total listado: <span className="text-[#9F1239]">{formatMxn(totalListedBalance)}</span>
            </span>
          )}
        </div>
      </section>

      {/* Printable Preview Sheets */}
      {printableGroups.length === 0 ? (
        <div className="no-print rounded-2xl border border-dashed border-[#CBD6D8] bg-white p-10 text-center text-sm text-[#526370]">
          Selecciona al menos un grupo arriba para generar la vista previa imprimible.
        </div>
      ) : (
        <div className="space-y-6 print:space-y-0">
          {printableGroups.map((grp, gIdx) => (
            <article
              key={grp.groupLabel}
              className={`print-sheet print-sheet-landscape bg-white border border-[#D4DCDE] rounded-xl shadow-sm overflow-hidden print:rounded-none print:border-0 print:shadow-none print:overflow-visible ${
                gIdx > 0 && onePerPage ? 'print-break-before' : gIdx > 0 ? 'print:mt-6' : ''
              }`}
            >
              {/* Sheet header */}
              <div className="bg-[#0F1F2E] text-white px-5 py-3.5 flex flex-wrap items-start justify-between gap-3 print:bg-[#0F1F2E] print:px-3 print:py-2.5">
                <div className="min-w-0">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#99F6E4]">
                    {customTitle.trim() || 'Lista de Deudores por Grupo'}
                  </p>
                  <h3 className="text-lg font-extrabold tracking-tight leading-tight mt-0.5">
                    Grupo {grp.groupLabel}
                  </h3>
                  <p className="text-[11px] text-[#CBE4E0] mt-0.5">
                    Fecha: {formatShortDateEs(issueDate)} · {filterLabel}
                    {cashierName ? ` · Cajera: ${cashierName}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right tabular-nums">
                    <div className="text-xs font-bold text-white">
                      {grp.students.length} de {grp.totalGroupStudents} alumnos
                    </div>
                    {showBalance && (
                      <div className="font-mono text-sm font-bold text-[#99F6E4]">
                        {formatMxn(grp.totalGroupBalance)}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleExportPdf([grp])}
                    className="no-print inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold cursor-pointer"
                    title={`Descargar PDF solo del grupo ${grp.groupLabel}`}
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>

              {/* Group table */}
              <div className="overflow-x-auto print:overflow-visible">
                <table className="w-full border-collapse text-xs text-left">
                  <thead>
                    <tr className="bg-[#F4F6F5] border-b border-[#0F1F2E] text-[#0F1F2E] font-mono text-[10px] uppercase">
                      <th className="px-2 py-2 border-r border-[#DCE3E5] text-center w-8 print:w-6">#</th>
                      <th className="px-2.5 py-2 border-r border-[#DCE3E5] min-w-[165px] print:min-w-0">
                        Alumno (nombre completo)
                      </th>
                      {showPhone && (
                        <th className="px-2 py-2 border-r border-[#DCE3E5] whitespace-nowrap w-28 print:w-auto">
                          Tel. Alumno
                        </th>
                      )}
                      {showTutor && (
                        <>
                          <th className="px-2.5 py-2 border-r border-[#DCE3E5] min-w-[160px] print:min-w-0">
                            Padre / Tutor (nombre completo)
                          </th>
                          <th className="px-2 py-2 border-r border-[#DCE3E5] whitespace-nowrap w-28 print:w-auto">
                            Tel. Padre / Tutor
                          </th>
                        </>
                      )}
                      <th className="px-2 py-2 border-r border-[#DCE3E5] text-center w-16 print:w-auto">
                        Atraso
                      </th>
                      {showBalance && (
                        <th className="px-2 py-2 border-r border-[#DCE3E5] text-right w-24 print:w-auto">
                          Saldo
                        </th>
                      )}
                      {showTracking && (
                        <th className="px-2 py-2 border-r border-[#DCE3E5] w-36 print:w-auto">
                          Últ. seg. / Plan
                        </th>
                      )}
                      {showManualCols && (
                        <>
                          <th className="px-2 py-2 border-r border-[#DCE3E5] text-center w-20 print:w-16">
                            Fecha / Inv.
                          </th>
                          <th className="px-2 py-2 min-w-[130px] print:min-w-[80px]">
                            Observaciones / Acuerdo
                          </th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#CBD6D8] tabular-nums">
                    {grp.students.length === 0 ? (
                      <tr>
                        <td
                          colSpan={
                            3 +
                            (showPhone ? 1 : 0) +
                            (showTutor ? 2 : 0) +
                            (showBalance ? 1 : 0) +
                            (showTracking ? 1 : 0) +
                            (showManualCols ? 2 : 0)
                          }
                          className="px-4 py-6 text-center text-xs italic text-[#64748B]"
                        >
                          Sin alumnos que coincidan con el filtro seleccionado en este grupo.
                        </td>
                      </tr>
                    ) : (
                      grp.students.map((r, idx) => {
                        const bucket = AGING_BUCKETS.find((b) => b.id === r.bucket);
                        const key = buildStudentKey(r.id, r.student);
                        const cnt = latestContactByKey.get(key);
                        const pln = activePlanByKey.get(key);
                        const studentPhoneFmt = formatPhoneDisplay(r.phone);
                        const tutorPhoneFmt = formatPhoneDisplay(r.tutorPhone);
                        return (
                          <tr
                            key={`${r.rowNum}-${r.student}`}
                            className={`break-inside-avoid ${idx % 2 === 1 ? 'bg-[#FAFBFA]' : 'bg-white'}`}
                          >
                            <td className="px-2 py-2 border-r border-[#DCE3E5] text-center text-[#64748B] font-mono text-[11px]">
                              {idx + 1}
                            </td>
                            <td className="px-2.5 py-2 border-r border-[#DCE3E5]">
                              <div className="font-semibold text-[#0F1F2E] leading-snug whitespace-normal break-words">
                                {r.student}
                              </div>
                              {(r.id || r.schedule || (r.conceptCount && r.conceptCount > 1)) && (
                                <div className="text-[10px] print:text-[7.5px] text-[#64748B] leading-tight">
                                  {[
                                    r.id ? `Mat. ${r.id}` : '',
                                    r.schedule,
                                    r.conceptCount && r.conceptCount > 1
                                      ? `${r.conceptCount} cargos`
                                      : '',
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </div>
                              )}
                            </td>
                            {showPhone && (
                              <td className="px-2 py-2 border-r border-[#DCE3E5] font-mono text-[11px] text-[#0F1F2E] whitespace-normal break-words print:font-bold">
                                {studentPhoneFmt ? (
                                  <a
                                    href={`tel:${r.phone.replace(/\D/g, '').slice(0, 10)}`}
                                    className="hover:text-[#0F766E] hover:underline print:no-underline print:text-[#0F1F2E]"
                                  >
                                    {studentPhoneFmt}
                                  </a>
                                ) : (
                                  <div className="h-4 border-b border-dotted border-[#94A3B8]" />
                                )}
                              </td>
                            )}
                            {showTutor && (
                              <>
                                <td className="px-2.5 py-2 border-r border-[#DCE3E5] text-[#0F1F2E] leading-snug whitespace-normal break-words">
                                  {r.tutorName ? (
                                    <span className="font-medium">{r.tutorName}</span>
                                  ) : (
                                    <div className="h-4 border-b border-dotted border-[#94A3B8]" />
                                  )}
                                </td>
                                <td className="px-2 py-2 border-r border-[#DCE3E5] font-mono text-[11px] text-[#0F1F2E] whitespace-normal break-words print:font-bold">
                                  {tutorPhoneFmt ? (
                                    <a
                                      href={`tel:${(r.tutorPhone || '').replace(/\D/g, '').slice(0, 10)}`}
                                      className="font-semibold text-[#0F766E] hover:underline print:text-[#0F1F2E] print:no-underline"
                                    >
                                      {tutorPhoneFmt}
                                    </a>
                                  ) : (
                                    <div className="h-4 border-b border-dotted border-[#94A3B8]" />
                                  )}
                                </td>
                              </>
                            )}
                            <td className="px-2 py-2 border-r border-[#DCE3E5] text-center whitespace-nowrap">
                              <span
                                className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                  bucket
                                    ? `${bucket.bg} ${bucket.border} ${bucket.text}`
                                    : 'bg-[#F4F6F5] border-[#CBD6D8] text-[#0F1F2E]'
                                }`}
                              >
                                {r.bucket === 'al_corriente'
                                  ? 'Corriente'
                                  : bucket?.shortLabel || r.bucket}
                              </span>
                            </td>
                            {showBalance && (
                              <td
                                className={`px-2 py-2 border-r border-[#DCE3E5] text-right font-mono font-bold whitespace-nowrap ${
                                  r.balance > 0 ? 'text-[#9F1239]' : 'text-[#0F766E]'
                                }`}
                              >
                                {formatMxn(r.balance)}
                              </td>
                            )}
                            {showTracking && (
                              <td className="px-2 py-2 border-r border-[#DCE3E5] text-[10px] text-[#4C6069] leading-tight">
                                {cnt ? (
                                  <div>
                                    <span className="font-semibold text-[#0F1F2E]">
                                      {formatShortDateEs(cnt.contactDate)}
                                    </span>{' '}
                                    · {CHANNEL_LABELS[cnt.channel]}
                                  </div>
                                ) : null}
                                {pln ? (
                                  <div className="text-[#0F766E] font-semibold">
                                    Plan: {PLAN_STATUS_META[pln.status].label}
                                  </div>
                                ) : null}
                                {!cnt && !pln && <span className="text-[#94A3B8]">—</span>}
                              </td>
                            )}
                            {showManualCols && (
                              <>
                                <td className="px-2 py-3 border-r border-[#DCE3E5] align-bottom">
                                  <div className="h-4 border-b border-dotted border-[#94A3B8]" />
                                </td>
                                <td className="px-2 py-3 align-bottom">
                                  <div className="h-4 border-b border-dotted border-[#94A3B8]" />
                                </td>
                              </>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                  {showBalance && grp.students.length > 0 && (
                    <tfoot>
                      <tr className="bg-[#F4F6F5] border-t-2 border-[#0F1F2E] font-bold text-xs tabular-nums">
                        <td
                          colSpan={3 + (showPhone ? 1 : 0) + (showTutor ? 2 : 0)}
                          className="px-3 py-2 text-[#0F1F2E]"
                        >
                          Subtotal grupo {grp.groupLabel} ({grp.students.length} alumno(s))
                        </td>
                        <td className="px-2 py-2 text-right font-mono text-[#9F1239] whitespace-nowrap">
                          {formatMxn(grp.totalGroupBalance)}
                        </td>
                        {(showTracking || showManualCols) && (
                          <td
                            colSpan={(showTracking ? 1 : 0) + (showManualCols ? 2 : 0)}
                          />
                        )}
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              {/* Signature footer when manual columns are active */}
              {showManualCols && (
                <div className="px-6 py-5 border-t border-[#DCE3E5] grid grid-cols-2 gap-12 text-center text-[11px] text-[#4C6069] bg-white">
                  <div>
                    <div className="h-8 border-b border-[#0F1F2E]/70" />
                    <p className="mt-1.5 font-semibold text-[#0F1F2E]">
                      {cashierName ? `Elaboró: ${cashierName}` : 'Elaboró / Cajera en turno'}
                    </p>
                  </div>
                  <div>
                    <div className="h-8 border-b border-[#0F1F2E]/70" />
                    <p className="mt-1.5 font-semibold text-[#0F1F2E]">
                      Recibió / Dirección o Prefectura
                    </p>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
