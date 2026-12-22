import React, { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  Calendar,
  Check,
  CheckCircle2,
  Download,
  FileText,
  Handshake,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { formatMxn } from '../utils/cobranzaParser';
import {
  CAMPUS_LABELS,
  CobranzaCampus,
  CobranzaCashier,
  CobranzaContact,
  CobranzaPlan,
  CobranzaSnapshot,
  PLAN_STATUS_META,
  PlanStatus,
  SnapshotComparison,
  buildPaymentPlanWhatsappMessage,
  compareSnapshots,
  createCobranzaCashier,
  deleteCobranzaCashier,
  deleteCobranzaPlan,
  deleteCobranzaSnapshot,
  formatShortDateEs,
  loadCobranzaSnapshotRows,
  updateCobranzaCashier,
  updateCobranzaPlan,
} from '../utils/cobranzaFirebaseService';
import {
  exportComparisonExcel,
  exportComparisonPdf,
  exportConvenioPdf,
} from '../utils/cobranzaExport';

function normalizeWaPhone(raw: string): string {
  const d = String(raw || '').replace(/\D/g, '');
  if (d.length === 10) return `52${d}`;
  return d;
}

// =========================================================
// 1. HISTORIAL Y COMPARATIVA SEMANAL
// =========================================================

interface CobranzaHistoryTabProps {
  snapshots: CobranzaSnapshot[];
  isAdmin: boolean;
  onSnapshotDeleted: (id: string) => void;
  onOpenSaveModal?: () => void;
  hasActiveSheet: boolean;
}

export const CobranzaHistoryTab: React.FC<CobranzaHistoryTabProps> = ({
  snapshots,
  isAdmin,
  onSnapshotDeleted,
  onOpenSaveModal,
  hasActiveSheet,
}) => {
  const sorted = useMemo(
    () => [...snapshots].sort((a, b) => b.cutoffDate.localeCompare(a.cutoffDate) || b.createdAt.localeCompare(a.createdAt)),
    [snapshots]
  );
  const [baseId, setBaseId] = useState<string>(sorted[1]?.id || '');
  const [currId, setCurrId] = useState<string>(sorted[0]?.id || '');
  const [comparing, setComparing] = useState(false);
  const [cmpResult, setCmpResult] = useState<SnapshotComparison | null>(null);
  const [cmpFilter, setCmpFilter] = useState<'todos' | 'liquido' | 'abono' | 'empeoro' | 'nuevo_deudor' | 'igual'>('todos');
  const [errorMsg, setErrorMsg] = useState('');

  const effectiveCurrId = currId || sorted[0]?.id || '';
  const effectiveBaseId = baseId || sorted[1]?.id || '';

  const handleCompare = async () => {
    setErrorMsg('');
    const b = sorted.find((s) => s.id === effectiveBaseId);
    const c = sorted.find((s) => s.id === effectiveCurrId);
    if (!b || !c) {
      setErrorMsg('Selecciona dos reportes distintos para comparar.');
      return;
    }
    if (b.id === c.id) {
      setErrorMsg('Elige dos fechas o reportes diferentes.');
      return;
    }
    setComparing(true);
    try {
      const [bRows, cRows] = await Promise.all([
        loadCobranzaSnapshotRows(b.id),
        loadCobranzaSnapshotRows(c.id),
      ]);
      setCmpResult(compareSnapshots(b, bRows, c, cRows));
      setCmpFilter('todos');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudieron cargar los reportes para comparar.');
    } finally {
      setComparing(false);
    }
  };

  const handleDelete = async (snap: CobranzaSnapshot) => {
    try {
      await deleteCobranzaSnapshot(snap.id, snap.chunkCount);
      onSnapshotDeleted(snap.id);
      if (cmpResult?.base.id === snap.id || cmpResult?.curr.id === snap.id) {
        setCmpResult(null);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo eliminar el corte.');
    }
  };

  const filteredCmpRows = useMemo(() => {
    if (!cmpResult) return [];
    if (cmpFilter === 'todos') return cmpResult.rows;
    return cmpResult.rows.filter((r) => r.status === cmpFilter);
  }, [cmpResult, cmpFilter]);

  const maxTrendBalance = Math.max(...sorted.map((s) => s.totalBalance), 1);

  return (
    <div className="space-y-5">
      {/* Header action strip */}
      <div className="rounded-xl border border-[#D4DCDE] bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#0F1F2E]">
            Historial de Cortes y Comparativa de Recuperación
          </h2>
          <p className="text-xs text-[#526370]">
            Compara cuánto se recuperó entre una semana y otra: quién liquidó, quién abonó y quién subió de adeudo.
          </p>
        </div>
        {hasActiveSheet && onOpenSaveModal && (
          <button
            type="button"
            onClick={onOpenSaveModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Guardar corte actual</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-[#F1B6B6] bg-[#FEEEEE] px-4 py-2.5 text-xs text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      {/* Comparison selector */}
      {sorted.length >= 2 ? (
        <section className="rounded-xl border border-[#A7D8CE] bg-[#F2FAF8] p-4 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0F766E] uppercase tracking-wider">
            <ArrowRightLeft className="w-4 h-4" />
            <span>Comparar recuperación entre dos fechas</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <label className="md:col-span-5 block space-y-1">
              <span className="text-xs font-semibold text-[#3C505A]">Reporte base (anterior)</span>
              <select
                value={effectiveBaseId}
                onChange={(e) => setBaseId(e.target.value)}
                className="w-full rounded-lg border border-[#A7D8CE] bg-white px-3 py-2 text-xs text-[#0F1F2E]"
              >
                {sorted.map((s) => (
                  <option key={s.id} value={s.id}>
                    {formatShortDateEs(s.cutoffDate)} · {s.label} ({formatMxn(s.totalBalance)})
                  </option>
                ))}
              </select>
            </label>
            <label className="md:col-span-5 block space-y-1">
              <span className="text-xs font-semibold text-[#3C505A]">Reporte actual (reciente)</span>
              <select
                value={effectiveCurrId}
                onChange={(e) => setCurrId(e.target.value)}
                className="w-full rounded-lg border border-[#A7D8CE] bg-white px-3 py-2 text-xs text-[#0F1F2E]"
              >
                {sorted.map((s) => (
                  <option key={s.id} value={s.id}>
                    {formatShortDateEs(s.cutoffDate)} · {s.label} ({formatMxn(s.totalBalance)})
                  </option>
                ))}
              </select>
            </label>
            <div className="md:col-span-2">
              <button
                type="button"
                onClick={handleCompare}
                disabled={comparing}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F1F2E] hover:bg-[#1E354A] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>{comparing ? 'Comparando...' : 'Comparar'}</span>
              </button>
            </div>
          </div>

          {cmpResult && (
            <div className="space-y-4 pt-2 border-t border-[#CBEAE2]">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className={`rounded-xl border p-3.5 bg-white ${cmpResult.netRecovered >= 0 ? 'border-[#A7D8CE]' : 'border-[#F1B6B6]'}`}>
                  <p className="font-mono text-[10px] uppercase font-bold text-[#526370]">
                    {cmpResult.netRecovered >= 0 ? 'Recuperación neta' : 'Aumento de cartera'}
                  </p>
                  <p className={`text-xl font-extrabold font-mono mt-1 tabular-nums flex items-center gap-1.5 ${cmpResult.netRecovered >= 0 ? 'text-[#0F766E]' : 'text-[#9F1239]'}`}>
                    {cmpResult.netRecovered >= 0 ? (
                      <TrendingDown className="w-4 h-4 shrink-0" />
                    ) : (
                      <TrendingUp className="w-4 h-4 shrink-0" />
                    )}
                    <span>{formatMxn(Math.abs(cmpResult.netRecovered))}</span>
                  </p>
                  <p className="text-[11px] text-[#526370] mt-0.5 tabular-nums">
                    {formatMxn(cmpResult.base.totalBalance)} → {formatMxn(cmpResult.curr.totalBalance)}
                  </p>
                </div>

                <div className="rounded-xl border border-[#A7D8CE] bg-white p-3.5">
                  <p className="font-mono text-[10px] uppercase font-bold text-[#0F766E]">
                    Liquidaron adeudo
                  </p>
                  <p className="text-xl font-extrabold text-[#0F766E] mt-1 tabular-nums">
                    {cmpResult.paidOffCount}
                  </p>
                  <p className="text-[11px] text-[#526370] mt-0.5">
                    Pasaron a estar al corriente
                  </p>
                </div>

                <div className="rounded-xl border border-[#BFDBFE] bg-white p-3.5">
                  <p className="font-mono text-[10px] uppercase font-bold text-[#1D4ED8]">
                    Abonaron parcialmente
                  </p>
                  <p className="text-xl font-extrabold text-[#1D4ED8] mt-1 tabular-nums">
                    {cmpResult.partialCount}
                  </p>
                  <p className="text-[11px] text-[#526370] mt-0.5 tabular-nums">
                    Cobro de mejoras: {formatMxn(cmpResult.recoveredFromImproved)}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E6A3B0] bg-white p-3.5">
                  <p className="font-mono text-[10px] uppercase font-bold text-[#9F1239]">
                    Nuevos / Empeoraron
                  </p>
                  <p className="text-xl font-extrabold text-[#9F1239] mt-1 tabular-nums">
                    {cmpResult.newDebtorsCount} / {cmpResult.worsenedCount}
                  </p>
                  <p className="text-[11px] text-[#526370] mt-0.5 tabular-nums">
                    Mora: {cmpResult.base.delinquencyPct}% → {cmpResult.curr.delinquencyPct}%
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {[
                    { id: 'todos', label: `Todos (${cmpResult.rows.length})` },
                    { id: 'liquido', label: `Liquidaron (${cmpResult.paidOffCount})` },
                    { id: 'abono', label: `Abonaron (${cmpResult.partialCount})` },
                    { id: 'empeoro', label: `Empeoraron (${cmpResult.worsenedCount})` },
                    { id: 'nuevo_deudor', label: `Nuevos (${cmpResult.newDebtorsCount})` },
                    { id: 'igual', label: `Sin cambio (${cmpResult.unchangedCount})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setCmpFilter(f.id as typeof cmpFilter)}
                      className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                        cmpFilter === f.id
                          ? 'bg-[#0F1F2E] text-white'
                          : 'bg-white border border-[#CBD6D8] text-[#3C505A] hover:border-[#0F766E]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => exportComparisonExcel(cmpResult)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Excel comparativo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => exportComparisonPdf(cmpResult)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F1F2E] hover:bg-[#1E354A] text-white text-xs font-semibold cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF comparativo</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#DCE3E5] bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#F4F6F5] border-b border-[#DCE3E5] font-mono text-[10px] uppercase text-[#4C6069]">
                      <tr>
                        <th className="px-4 py-2.5">Alumno</th>
                        <th className="px-3 py-2.5">Grupo</th>
                        <th className="px-3 py-2.5">Estatus</th>
                        <th className="px-3 py-2.5 text-right">Saldo ant.</th>
                        <th className="px-3 py-2.5 text-right">Saldo act.</th>
                        <th className="px-4 py-2.5 text-right">Recuperado / Dif.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDF1F2] tabular-nums">
                      {filteredCmpRows.slice(0, 250).map((r) => (
                        <tr key={r.studentKey} className="hover:bg-[#F7FAFA]">
                          <td className="px-4 py-2">
                            <p className="font-semibold text-[#0F1F2E]">{r.studentName}</p>
                            {r.studentId && <p className="font-mono text-[10px] text-[#64748B]">{r.studentId}</p>}
                          </td>
                          <td className="px-3 py-2 text-[#4C6069]">{r.group}</td>
                          <td className="px-3 py-2">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${
                                r.status === 'liquido'
                                  ? 'bg-[#E9F5F2] text-[#0F766E]'
                                  : r.status === 'abono'
                                  ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                                  : r.status === 'igual'
                                  ? 'bg-[#F3F4F6] text-[#4B5563]'
                                  : 'bg-[#FEEEEE] text-[#991B1B]'
                              }`}
                            >
                              {r.status === 'liquido'
                                ? 'Liquidó'
                                : r.status === 'abono'
                                ? 'Abonó'
                                : r.status === 'igual'
                                ? 'Sin cambio'
                                : r.status === 'empeoro'
                                ? 'Empeoró'
                                : 'Nuevo deudor'}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-[#526370]">
                            {formatMxn(r.baseBalance)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-semibold text-[#0F1F2E]">
                            {formatMxn(r.currBalance)}
                          </td>
                          <td
                            className={`px-4 py-2 text-right font-mono font-bold ${
                              r.delta > 0 ? 'text-[#0F766E]' : r.delta < 0 ? 'text-[#9F1239]' : 'text-[#64748B]'
                            }`}
                          >
                            {r.delta > 0 ? '+' : ''}
                            {formatMxn(r.delta)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </section>
      ) : (
        <div className="rounded-xl border border-dashed border-[#B8C7CB] bg-white p-6 text-center text-xs text-[#526370]">
          Guarda al menos <strong>2 reportes (cortes)</strong> de distintas fechas o semanas para activar la comparativa automática de recuperación.
        </div>
      )}

      {/* Trend Chart across snapshots */}
      {sorted.length >= 2 && (
        <section className="rounded-xl border border-[#D4DCDE] bg-white p-4 space-y-3">
          <h3 className="text-sm font-bold text-[#0F1F2E]">Evolución del saldo pendiente en el tiempo</h3>
          <div className="space-y-2.5">
            {[...sorted].reverse().slice(-12).map((s) => (
              <div key={s.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-semibold text-[#0F1F2E] truncate">
                    {formatShortDateEs(s.cutoffDate)} · {s.label}{' '}
                    <span className="font-normal text-[#64748B]">({s.debtorsCount} deudores · {s.cashierName || '—'})</span>
                  </span>
                  <span className="font-mono font-bold text-[#9F1239] tabular-nums shrink-0">
                    {formatMxn(s.totalBalance)}
                  </span>
                </div>
                <div className="h-3 rounded-lg bg-[#EDF1F2] overflow-hidden">
                  <div
                    className="h-full rounded-lg bg-[#0F766E]"
                    style={{ width: `${Math.max(3, Math.round((s.totalBalance / maxTrendBalance) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* List of Saved Snapshots */}
      <section className="rounded-xl border border-[#D4DCDE] bg-white overflow-hidden">
        <div className="px-4 py-3 bg-[#0F1F2E] text-white flex items-center justify-between">
          <h3 className="text-sm font-bold">Reportes guardados ({sorted.length})</h3>
        </div>
        {sorted.length === 0 ? (
          <p className="p-8 text-center text-xs text-[#526370]">
            Aún no hay reportes guardados en el historial. Sube tu Excel y presiona <strong>Guardar corte en historial</strong>.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F4F6F5] border-b border-[#DCE3E5] font-mono text-[10px] uppercase text-[#4C6069]">
                <tr>
                  <th className="px-4 py-2.5">Fecha corte</th>
                  <th className="px-3 py-2.5">Etiqueta / Archivo</th>
                  <th className="px-3 py-2.5">Plantel</th>
                  <th className="px-3 py-2.5">Cajera</th>
                  <th className="px-3 py-2.5 text-right">Deudores</th>
                  <th className="px-3 py-2.5 text-right">% Mora</th>
                  <th className="px-4 py-2.5 text-right">Saldo pendiente</th>
                  {isAdmin && <th className="px-3 py-2.5 text-right">Acción</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F2] tabular-nums">
                {sorted.map((s) => (
                  <tr key={s.id} className="hover:bg-[#F7FAFA]">
                    <td className="px-4 py-2.5 font-mono font-bold text-[#0F1F2E] whitespace-nowrap">
                      {formatShortDateEs(s.cutoffDate)}
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-[#0F1F2E]">{s.label}</p>
                      <p className="text-[10px] text-[#64748B] truncate max-w-xs">
                        {s.fileName} {s.notes ? `· ${s.notes}` : ''}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 text-[#4C6069]">{CAMPUS_LABELS[s.campus]}</td>
                    <td className="px-3 py-2.5 text-[#0F1F2E] font-medium">{s.cashierName || '—'}</td>
                    <td className="px-3 py-2.5 text-right font-semibold text-[#9F1239]">
                      {s.debtorsCount} / {s.totalStudents}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono">{s.delinquencyPct}%</td>
                    <td className="px-4 py-2.5 text-right font-mono font-bold text-[#0F1F2E]">
                      {formatMxn(s.totalBalance)}
                    </td>
                    {isAdmin && (
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(s)}
                          className="p-1.5 rounded hover:bg-[#FEEEEE] text-[#991B1B] cursor-pointer"
                          title="Eliminar corte"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

// =========================================================
// 2. ACUERDOS Y PLANES DE PAGO
// =========================================================

interface CobranzaPlansTabProps {
  plans: CobranzaPlan[];
  cashiers: CobranzaCashier[];
  activeCashierId: string;
  activeCashierName: string;
  isAdmin: boolean;
  onPlanSaved: (plan: CobranzaPlan) => void;
  onPlanDeleted: (planId: string) => void;
}

export const CobranzaPlansTab: React.FC<CobranzaPlansTabProps> = ({
  plans,
  activeCashierId,
  activeCashierName,
  isAdmin,
  onPlanSaved,
  onPlanDeleted,
}) => {
  const [statusFilter, setStatusFilter] = useState<'todos' | PlanStatus>('todos');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return plans.filter((p) => {
      if (statusFilter !== 'todos' && p.status !== statusFilter) return false;
      if (q && !`${p.studentName} ${p.studentId} ${p.group} ${p.cashierName}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [plans, statusFilter, search]);

  const kpis = useMemo(() => {
    const activos = plans.filter((p) => p.status === 'activo').length;
    const atrasados = plans.filter((p) => p.status === 'atrasado').length;
    const cumplidos = plans.filter((p) => p.status === 'cumplido').length;
    const totalAgreed = plans
      .filter((p) => p.status !== 'cancelado')
      .reduce((s, p) => s + p.originalDebt, 0);
    const totalPaid = plans
      .filter((p) => p.status !== 'cancelado')
      .reduce((s, p) => s + p.paidAmount, 0);
    return { activos, atrasados, cumplidos, totalAgreed, totalPaid };
  }, [plans]);

  const handleToggleInst = async (plan: CobranzaPlan, num: number) => {
    setErrorMsg('');
    setBusyId(plan.id);
    try {
      const nextInst = plan.installments.map((inst) => {
        if (inst.number !== num) return inst;
        const paid = !inst.paid;
        return {
          ...inst,
          paid,
          paidDate: paid ? new Date().toISOString().slice(0, 10) : '',
          paidByCashier: paid ? activeCashierName || 'Personal de caja' : '',
        };
      });
      const updated = await updateCobranzaPlan(plan, {
        installments: nextInst,
        cashierId: activeCashierId,
        cashierName: activeCashierName || plan.cashierName,
      });
      onPlanSaved(updated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo actualizar el pago.');
    } finally {
      setBusyId('');
    }
  };

  const handleChangeStatus = async (plan: CobranzaPlan, status: PlanStatus) => {
    setBusyId(plan.id);
    try {
      const updated = await updateCobranzaPlan(plan, { status });
      onPlanSaved(updated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo cambiar el estatus.');
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCobranzaPlan(id);
      onPlanDeleted(id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo eliminar el convenio.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-[#A7D8CE] bg-white p-4">
          <p className="font-mono text-[10px] uppercase font-bold text-[#0F766E]">Planes activos</p>
          <p className="text-2xl font-extrabold text-[#0F1F2E] mt-1 tabular-nums">{kpis.activos}</p>
          <p className="text-xs text-[#526370] mt-0.5">{kpis.cumplidos} cumplidos</p>
        </div>
        <div className="rounded-xl border border-[#F1B6B6] bg-[#FFF8F9] p-4">
          <p className="font-mono text-[10px] uppercase font-bold text-[#991B1B]">En atraso</p>
          <p className="text-2xl font-extrabold text-[#9F1239] mt-1 tabular-nums">{kpis.atrasados}</p>
          <p className="text-xs text-[#881337] mt-0.5">Requieren llamada</p>
        </div>
        <div className="rounded-xl border border-[#D4DCDE] bg-white p-4">
          <p className="font-mono text-[10px] uppercase font-bold text-[#526370]">Total en convenios</p>
          <p className="text-xl font-extrabold font-mono text-[#0F1F2E] mt-1 tabular-nums">
            {formatMxn(kpis.totalAgreed)}
          </p>
        </div>
        <div className="rounded-xl border border-[#A7D8CE] bg-white p-4">
          <p className="font-mono text-[10px] uppercase font-bold text-[#0F766E]">Recuperado en planes</p>
          <p className="text-xl font-extrabold font-mono text-[#0F766E] mt-1 tabular-nums">
            {formatMxn(kpis.totalPaid)}
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-[#F1B6B6] bg-[#FEEEEE] px-4 py-2 text-xs text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      <div className="rounded-xl border border-[#D4DCDE] bg-white overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E5EAEB] bg-[#F8FAFA] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(['todos', 'activo', 'atrasado', 'cumplido', 'cancelado'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#0F1F2E] text-white'
                    : 'text-[#3C505A] hover:bg-[#EBF0F1]'
                }`}
              >
                {st === 'todos' ? 'Todos' : PLAN_STATUS_META[st].label}
              </button>
            ))}
          </div>
          <label className="relative flex items-center w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar alumno o cajera..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#CBD6D8] text-xs text-[#0F1F2E]"
            />
          </label>
        </div>

        <div className="p-4 space-y-3">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#526370]">
              No hay planes de pago en esta categoría. Para crear uno, abre el botón <strong>Seguimiento</strong> en cualquier deudor del listado.
            </p>
          ) : (
            filtered.map((plan) => {
              const meta = PLAN_STATUS_META[plan.status];
              const isOpen = expandedId === plan.id;
              const waPhone = normalizeWaPhone(plan.phone);
              const msg = buildPaymentPlanWhatsappMessage(plan);
              const pct = plan.originalDebt > 0 ? Math.min(100, Math.round((plan.paidAmount / plan.originalDebt) * 100)) : 0;
              return (
                <div
                  key={plan.id}
                  className="rounded-xl border border-[#DCE3E5] bg-[#FAFCFB] overflow-hidden"
                >
                  <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${meta.bg} ${meta.border} ${meta.text}`}>
                          {meta.label}
                        </span>
                        <h3 className="text-sm font-bold text-[#0F1F2E]">{plan.studentName}</h3>
                        <span className="text-xs text-[#526370]">{plan.group} · {plan.semester}</span>
                      </div>
                      <p className="text-xs text-[#4C6069] tabular-nums">
                        Deuda: <strong>{formatMxn(plan.originalDebt)}</strong> · Enganche:{' '}
                        <strong>{formatMxn(plan.downPaymentAmount)}</strong> ({Math.round(plan.downPaymentPct)}%) ·{' '}
                        {plan.weeksCount} sem de <strong>{formatMxn(plan.weeklyAmount)}</strong> · Pagado:{' '}
                        <strong className="text-[#0F766E]">{formatMxn(plan.paidAmount)}</strong> ({pct}%)
                      </p>
                      <p className="text-[11px] text-[#64748B] flex flex-wrap items-center gap-x-3 gap-y-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> Inicio: {formatShortDateEs(plan.startDate)}
                        </span>
                        <span>Cajera: <strong>{plan.cashierName || '—'}</strong></span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : plan.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#CBD6D8] bg-white hover:border-[#0F766E] text-xs font-semibold text-[#0F1F2E] cursor-pointer"
                      >
                        <Handshake className="w-3.5 h-3.5" />
                        <span>{isOpen ? 'Ocultar pagos' : 'Ver abonos'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => exportConvenioPdf(plan)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F1F2E] hover:bg-[#1E354A] text-white text-xs font-semibold cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      {waPhone.length >= 10 && (
                        <a
                          href={`https://wa.me/${waPhone}?text=${encodeURIComponent(msg)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WA</span>
                        </a>
                      )}
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleDelete(plan.id)}
                          className="p-1.5 rounded-lg hover:bg-[#FEEEEE] text-[#991B1B] cursor-pointer"
                          title="Eliminar convenio"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {isOpen && (
                    <div className="px-4 pb-4 space-y-3 border-t border-[#E5EAEB] pt-3">
                      {plan.keepCurrentCondition && (
                        <p className="text-[11px] text-[#92400E] bg-[#FEF8E8] border border-[#F2D591] rounded-lg px-3 py-2 font-medium">
                          <strong>Condición:</strong> {plan.conditionText}
                        </p>
                      )}
                      {plan.agreementNotes && (
                        <p className="text-xs text-[#0F1F2E] bg-white border border-[#DCE3E5] rounded-lg px-3 py-2">
                          <strong>Acuerdo:</strong> {plan.agreementNotes}
                        </p>
                      )}
                      <div className="divide-y divide-[#E5EAEB] rounded-lg border border-[#DCE3E5] bg-white overflow-hidden">
                        {plan.installments.map((inst) => (
                          <label
                            key={inst.number}
                            className="px-3 py-2 flex items-center justify-between gap-2 text-xs hover:bg-[#F7FAFA] cursor-pointer"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <input
                                type="checkbox"
                                checked={inst.paid}
                                disabled={busyId === plan.id}
                                onChange={() => handleToggleInst(plan, inst.number)}
                                className="rounded border-[#CBD6D8] accent-[#0F766E]"
                              />
                              <span className={inst.paid ? 'line-through text-[#64748B]' : 'font-semibold text-[#0F1F2E]'}>
                                {inst.label}
                              </span>
                              <span className="text-[11px] text-[#64748B]">
                                · Límite {formatShortDateEs(inst.dueDate)}
                              </span>
                            </span>
                            <span className="flex items-center gap-3 shrink-0 tabular-nums">
                              {inst.paid && (
                                <span className="text-[10px] text-[#0F766E] font-semibold">
                                  Pagado {formatShortDateEs(inst.paidDate)} · {inst.paidByCashier || '—'}
                                </span>
                              )}
                              <span className="font-mono font-bold text-[#0F1F2E]">
                                {formatMxn(inst.amount)}
                              </span>
                            </span>
                          </label>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {plan.status !== 'cancelado' ? (
                          <button
                            type="button"
                            onClick={() => handleChangeStatus(plan, 'cancelado')}
                            className="px-3 py-1 rounded-lg border border-[#E6A3B0] text-xs font-semibold text-[#9F1239] hover:bg-[#FEEEEE] cursor-pointer"
                          >
                            Marcar como cancelado / incumplido
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleChangeStatus(plan, 'activo')}
                            className="px-3 py-1 rounded-lg border border-[#A7D8CE] text-xs font-semibold text-[#0F766E] hover:bg-[#E9F5F2] cursor-pointer"
                          >
                            Reactivar plan
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

// =========================================================
// 3. REGISTRO Y PRODUCTIVIDAD DE CAJERAS
// =========================================================

interface CobranzaCashiersTabProps {
  cashiers: CobranzaCashier[];
  snapshots: CobranzaSnapshot[];
  contacts: CobranzaContact[];
  plans: CobranzaPlan[];
  activeCashierId: string;
  isAdmin: boolean;
  onSelectActiveCashier: (id: string) => void;
  onCashierSaved: (cashier: CobranzaCashier) => void;
  onCashierDeleted: (cashierId: string) => void;
}

export const CobranzaCashiersTab: React.FC<CobranzaCashiersTabProps> = ({
  cashiers,
  snapshots,
  contacts,
  plans,
  activeCashierId,
  isAdmin,
  onSelectActiveCashier,
  onCashierSaved,
  onCashierDeleted,
}) => {
  const [name, setName] = useState('');
  const [campus, setCampus] = useState<CobranzaCampus>('saltillo');
  const [shift, setShift] = useState('Matutino');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [okMsg, setOkMsg] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setOkMsg('');
    if (name.trim().length < 2) {
      setErrorMsg('Escribe el nombre completo de la cajera.');
      return;
    }
    setSaving(true);
    try {
      const created = await createCobranzaCashier({ name: name.trim(), campus, shift, phone });
      onCashierSaved(created);
      if (!activeCashierId) onSelectActiveCashier(created.id);
      setName('');
      setPhone('');
      setOkMsg(`Cajera "${created.name}" registrada correctamente.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo registrar la cajera.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (c: CobranzaCashier) => {
    try {
      const updated = await updateCobranzaCashier(c, { active: !c.active });
      onCashierSaved(updated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo actualizar el estado.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCobranzaCashier(id);
      onCashierDeleted(id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo eliminar la cajera.');
    }
  };

  const getStats = (c: CobranzaCashier) => {
    const snapCount = snapshots.filter((s) => s.cashierId === c.id || s.cashierName === c.name).length;
    const contactCount = contacts.filter((x) => x.cashierId === c.id || x.cashierName === c.name).length;
    const myPlans = plans.filter((p) => p.cashierId === c.id || p.cashierName === c.name);
    const recovered = myPlans.reduce((s, p) => s + p.paidAmount, 0);
    return { snapCount, contactCount, planCount: myPlans.length, recovered };
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-[#D4DCDE] bg-white p-5 space-y-4"
      >
        <div>
          <h2 className="text-sm sm:text-base font-bold text-[#0F1F2E] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#0F766E]" />
            <span>Registrar cajera / responsable de caja</span>
          </h2>
          <p className="text-xs text-[#526370] mt-0.5">
            Cada reporte guardado, llamada, invitación por WhatsApp y plan de pagos queda registrado a nombre de la cajera en turno.
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-[#F1B6B6] bg-[#FEEEEE] px-3 py-2 text-xs text-[#991B1B]">
            {errorMsg}
          </div>
        )}
        {okMsg && (
          <div className="rounded-lg border border-[#A7D8CE] bg-[#E9F5F2] px-3 py-2 text-xs text-[#0F766E] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{okMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <label className="lg:col-span-2 block space-y-1">
            <span className="text-xs font-semibold text-[#3C505A]">Nombre completo *</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Ana Laura Garza"
              className="w-full rounded-lg border border-[#CBD6D8] px-3 py-2 text-xs text-[#0F1F2E]"
              required
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#3C505A]">Plantel</span>
            <select
              value={campus}
              onChange={(e) => setCampus(e.target.value as CobranzaCampus)}
              className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-2 text-xs bg-white text-[#0F1F2E]"
            >
              <option value="saltillo">Saltillo</option>
              <option value="ramos-arizpe">Ramos Arizpe</option>
              <option value="ambos">Ambos</option>
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[#3C505A]">Turno</span>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-2 text-xs bg-white text-[#0F1F2E]"
            >
              <option value="Matutino">Matutino</option>
              <option value="Vespertino">Vespertino</option>
              <option value="Sabatino">Sabatino</option>
              <option value="Mixto">Mixto / Completo</option>
            </select>
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Guardando...' : 'Agregar'}</span>
          </button>
        </div>
        <label className="block max-w-xs space-y-1">
          <span className="text-xs font-semibold text-[#3C505A]">Teléfono / WhatsApp (opcional)</span>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="8441234567"
            className="w-full rounded-lg border border-[#CBD6D8] px-3 py-1.5 text-xs text-[#0F1F2E]"
          />
        </label>
      </form>

      <div className="rounded-xl border border-[#D4DCDE] bg-white overflow-hidden">
        <div className="px-4 py-3 bg-[#0F1F2E] text-white flex items-center justify-between">
          <h3 className="text-sm font-bold">Cajeras registradas ({cashiers.length})</h3>
        </div>
        {cashiers.length === 0 ? (
          <p className="p-8 text-center text-xs text-[#526370]">
            Aún no hay cajeras registradas. Agrega a las encargadas arriba para identificar quién realiza cada cobro o llamada.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F4F6F5] border-b border-[#DCE3E5] font-mono text-[10px] uppercase text-[#4C6069]">
                <tr>
                  <th className="px-4 py-2.5">Cajera</th>
                  <th className="px-3 py-2.5">Plantel / Turno</th>
                  <th className="px-3 py-2.5 text-center">Estado</th>
                  <th className="px-3 py-2.5 text-right">Cortes</th>
                  <th className="px-3 py-2.5 text-right">Contactos</th>
                  <th className="px-3 py-2.5 text-right">Planes</th>
                  <th className="px-3 py-2.5 text-right">Cobrado en planes</th>
                  <th className="px-4 py-2.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F2] tabular-nums">
                {cashiers.map((c) => {
                  const st = getStats(c);
                  const isCurrent = activeCashierId === c.id;
                  return (
                    <tr key={c.id} className="hover:bg-[#F7FAFA]">
                      <td className="px-4 py-2.5">
                        <p className="font-bold text-[#0F1F2E] flex items-center gap-1.5">
                          <span>{c.name}</span>
                          {isCurrent && (
                            <span className="px-1.5 py-0.5 rounded bg-[#E9F5F2] text-[#0F766E] text-[9px] font-bold">
                              En turno
                            </span>
                          )}
                        </p>
                        {c.phone && <p className="text-[10px] text-[#64748B]">{c.phone}</p>}
                      </td>
                      <td className="px-3 py-2.5 text-[#4C6069]">
                        {CAMPUS_LABELS[c.campus]} · {c.shift || '—'}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold ${
                            c.active
                              ? 'bg-[#E9F5F2] text-[#0F766E]'
                              : 'bg-[#F3F4F6] text-[#6B7280]'
                          }`}
                        >
                          {c.active ? 'Activa' : 'Inactiva'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono">{st.snapCount}</td>
                      <td className="px-3 py-2.5 text-right font-mono">{st.contactCount}</td>
                      <td className="px-3 py-2.5 text-right font-mono">{st.planCount}</td>
                      <td className="px-3 py-2.5 text-right font-mono font-bold text-[#0F766E]">
                        {formatMxn(st.recovered)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {c.active && !isCurrent && (
                            <button
                              type="button"
                              onClick={() => onSelectActiveCashier(c.id)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#A7D8CE] bg-white hover:bg-[#E9F5F2] text-[10px] font-bold text-[#0F766E] cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              <span>Seleccionar</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleActive(c)}
                            className="p-1.5 rounded border border-[#CBD6D8] bg-white hover:bg-[#F3F4F6] text-[#4C6069] cursor-pointer"
                            title={c.active ? 'Desactivar' : 'Reactivar'}
                          >
                            {c.active ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDelete(c.id)}
                              className="p-1.5 rounded hover:bg-[#FEEEEE] text-[#991B1B] cursor-pointer"
                              title="Eliminar cajera"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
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
  );
};
