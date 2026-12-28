import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Briefcase,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileText,
  FolderOpen,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { CampusId } from '../campusConfig';
import { formatCurrencyMXN, formatSpanishDateLong, montoEnLetras } from '../utils/leaseContractTypes';
import {
  buildSchoolContractIntro,
  exportSchoolContractPdf,
  exportSchoolContractWordDoc,
} from '../utils/schoolContractPdf';
import {
  deleteSchoolContract,
  listSchoolContracts,
  saveSchoolContract,
  type SavedSchoolContractRecord,
} from '../utils/schoolContractService';
import {
  analyzeSchoolContractWarnings,
  buildDefaultSchoolClauses,
  computeSchoolPayment,
  createEmptySchoolContract,
  getCampusDefaults,
  getSchoolClauseOrdinal,
  resolveSchoolClauseText,
  SCHOOL_CONTRACT_TYPE_META,
  SCHOOL_STATUS_META,
  type SchoolContractClause,
  type SchoolContractData,
  type SchoolContractStatus,
  type SchoolContractType,
} from '../utils/schoolContractTypes';

type TabId = 'list' | 'form' | 'clauses' | 'preview';

interface ContratosLaboralesAppProps {
  actorUid: string;
  actorName: string;
  isAdmin: boolean;
  campusAccess: CampusId | 'ambos';
  defaultCampusId: CampusId;
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B243E]/25 focus:border-[#0B243E]';
const labelCls = 'block text-[11px] font-bold uppercase tracking-wide text-slate-600 mb-1';

export const ContratosLaboralesApp: React.FC<ContratosLaboralesAppProps> = ({
  actorUid,
  actorName,
  isAdmin,
  campusAccess,
  defaultCampusId,
}) => {
  const initialCampus: CampusId = campusAccess === 'ambos' ? defaultCampusId : campusAccess;
  const [tab, setTab] = useState<TabId>('list');
  const [contracts, setContracts] = useState<SavedSchoolContractRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCampus, setFilterCampus] = useState<'all' | CampusId>(
    campusAccess === 'ambos' ? 'all' : campusAccess
  );
  const [filterType, setFilterType] = useState<'all' | SchoolContractType>('all');
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [draft, setDraft] = useState<SchoolContractData>(() =>
    createEmptySchoolContract(initialCampus, 'laboral_determinado')
  );
  const [dirty, setDirty] = useState(false);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await listSchoolContracts();
      setContracts(
        campusAccess === 'ambos' ? rows : rows.filter((r) => r.campus === campusAccess)
      );
    } catch {
      setBanner({ type: 'error', text: 'No se pudieron cargar los contratos guardados.' });
    } finally {
      setLoading(false);
    }
  }, [campusAccess]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const patch = (p: Partial<SchoolContractData>) => {
    setDraft((prev) => ({ ...prev, ...p }));
    setDirty(true);
  };

  const handleChangeCampus = (nextCampus: CampusId) => {
    if (campusAccess !== 'ambos' && nextCampus !== campusAccess) return;
    const def = getCampusDefaults(nextCampus);
    patch({
      campus: nextCampus,
      city: def.city,
      schoolLegalName: def.schoolLegalName,
      schoolAddress: def.schoolAddress,
      workLocation: def.schoolAddress,
    });
  };

  const handleChangeType = (nextType: SchoolContractType) => {
    const isLabor = SCHOOL_CONTRACT_TYPE_META[nextType].isLaboral;
    setDraft((prev) => {
      const updated: SchoolContractData = {
        ...prev,
        contractType: nextType,
        chargeIva: !isLabor,
        isrRetentionRate: !isLabor ? 10 : 0,
        ivaRetentionRate: !isLabor ? 10.6667 : 0,
        shiftType: isLabor ? 'diurna' : 'por_objetivos',
        scheduleText: isLabor ? prev.scheduleText || 'Lunes a viernes de 08:00 a 16:00 hrs' : '',
        payPeriodicity: isLabor ? 'quincenal' : 'mensual',
        trialPeriodDays: nextType === 'laboral_indeterminado' ? 30 : 0,
        temporaryReason:
          nextType === 'laboral_determinado'
            ? prev.temporaryReason || 'Impartición de materias del ciclo escolar vigente'
            : '',
      };
      return { ...updated, clauses: buildDefaultSchoolClauses(updated) };
    });
    setDirty(true);
  };

  const handleStartNew = (type: SchoolContractType) => {
    setDraft(createEmptySchoolContract(initialCampus, type));
    setDirty(false);
    setTab('form');
    setBanner(null);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await saveSchoolContract(draft, actorUid, actorName);
      setDraft(saved.data);
      setDirty(false);
      await loadList();
      setBanner({ type: 'success', text: `Contrato "${saved.label}" guardado correctamente.` });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'No se pudo guardar el contrato.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteSchoolContract(id);
      setContracts((prev) => prev.filter((c) => c.id !== id));
      setConfirmDeleteId(null);
      setBanner({ type: 'success', text: 'Contrato eliminado.' });
    } catch {
      setBanner({ type: 'error', text: 'Solo Dirección/Administrador puede eliminar contratos.' });
    }
  };

  const handleUpdateClause = (id: string, cPatch: Partial<SchoolContractClause>) => {
    setDraft((prev) => ({
      ...prev,
      clauses: prev.clauses.map((c) => (c.id === id ? { ...c, ...cPatch } : c)),
    }));
    setDirty(true);
  };

  const handleMoveClause = (idx: number, dir: -1 | 1) => {
    setDraft((prev) => {
      const arr = [...prev.clauses];
      const tgt = idx + dir;
      if (tgt < 0 || tgt >= arr.length) return prev;
      [arr[idx], arr[tgt]] = [arr[tgt], arr[idx]];
      return { ...prev, clauses: arr };
    });
    setDirty(true);
  };

  const handleAddClause = () => {
    setDraft((prev) => ({
      ...prev,
      clauses: [
        ...prev.clauses,
        {
          id: `custom_${Date.now().toString(36)}`,
          title: 'Nueva cláusula personalizada',
          enabled: true,
          isCustom: true,
          body: 'Escribe aquí el texto de la cláusula. Puedes usar variables como {{TRABAJADOR_NOMBRE}}, {{PUESTO}} o {{MONTO_BRUTO}}.',
        },
      ],
    }));
    setDirty(true);
  };

  const isLabor = SCHOOL_CONTRACT_TYPE_META[draft.contractType].isLaboral;
  const payment = useMemo(() => computeSchoolPayment(draft), [draft]);
  const warnings = useMemo(() => analyzeSchoolContractWarnings(draft), [draft]);
  const intro = useMemo(() => buildSchoolContractIntro(draft), [draft]);
  const activeClauses = useMemo(() => draft.clauses.filter((c) => c.enabled), [draft.clauses]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return contracts.filter((c) => {
      if (filterCampus !== 'all' && c.campus !== filterCampus) return false;
      if (filterType !== 'all' && c.contractType !== filterType) return false;
      if (!q) return true;
      return (
        c.label.toLowerCase().includes(q) ||
        c.partyName.toLowerCase().includes(q) ||
        c.positionOrService.toLowerCase().includes(q)
      );
    });
  }, [contracts, searchQuery, filterCampus, filterType]);

  return (
    <div className="space-y-4">
      {/* Header bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#0B243E] text-amber-400 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 truncate">
              Contratos Laborales y Prestación de Servicios
            </h2>
            <p className="text-xs text-slate-500 truncate">
              Saltillo y Ramos Arizpe · LFT (Vacaciones Dignas) y Código Civil de Coahuila
            </p>
          </div>
        </div>

        {tab !== 'list' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B243E] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5 text-amber-400" />}
              <span>{dirty ? 'Guardar*' : 'Guardar'}</span>
            </button>
            <button
              type="button"
              onClick={() => exportSchoolContractPdf(draft)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() => exportSchoolContractWordDoc(draft)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50 text-sky-900 text-xs font-bold cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Word</span>
            </button>
          </div>
        )}
      </div>

      {banner && (
        <div
          className={`flex items-start justify-between gap-2 rounded-xl border px-4 py-3 text-xs sm:text-sm ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : banner.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}
        >
          <span className="flex items-start gap-2">
            {banner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{banner.text}</span>
          </span>
          <button type="button" onClick={() => setBanner(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm">
        {(
          [
            { id: 'list', label: 'Contratos Guardados', icon: FolderOpen, count: contracts.length },
            { id: 'form', label: '1. Datos y Condiciones', icon: FileText, count: undefined },
            { id: 'clauses', label: '2. Cláusulas (Editor)', icon: Briefcase, count: activeClauses.length },
            { id: 'preview', label: '3. Vista Previa / PDF', icon: Eye, count: undefined },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                active ? 'bg-[#0B243E] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
              {t.count !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    active ? 'bg-amber-400 text-[#0B243E]' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Live Warnings */}
      {tab !== 'list' && warnings.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-1">
          <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Alertas legales preventivas ({warnings.length})
          </p>
          <ul className="list-disc pl-5 text-xs text-amber-900 space-y-0.5">
            {warnings.map((w, i) => (
              <li key={i} className={w.severity === 'error' ? 'font-bold text-rose-800' : ''}>
                {w.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* LIST VIEW */}
      {tab === 'list' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(
              [
                { type: 'laboral_indeterminado', desc: 'Planta / indefinido · LFT Art. 35 y 39-A' },
                { type: 'laboral_determinado', desc: 'Ciclo escolar / temporal · LFT Art. 37' },
                { type: 'servicios_profesionales', desc: 'Honorarios CFDI sin relación laboral' },
                { type: 'servicios_tecnicos', desc: 'Mantenimiento / externos independientes' },
              ] as const
            ).map((card) => {
              const meta = SCHOOL_CONTRACT_TYPE_META[card.type];
              return (
                <button
                  key={card.type}
                  type="button"
                  onClick={() => handleStartNew(card.type)}
                  className={`text-left rounded-2xl p-4 shadow-sm border transition-colors cursor-pointer space-y-1 ${
                    meta.isLaboral
                      ? 'bg-[#0B243E] hover:bg-[#13365a] text-white border-[#0B243E]'
                      : 'bg-white hover:bg-amber-50 text-slate-900 border-slate-200'
                  }`}
                >
                  <p className={`text-[10px] font-bold uppercase ${meta.isLaboral ? 'text-amber-400' : 'text-sky-700'}`}>
                    {meta.isLaboral ? 'Laboral (LFT)' : 'Civil (Coahuila)'}
                  </p>
                  <p className="text-sm font-bold">{meta.shortLabel}</p>
                  <p className={`text-xs ${meta.isLaboral ? 'text-sky-200' : 'text-slate-600'}`}>{card.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row gap-2 justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nombre, puesto o etiqueta…"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {campusAccess === 'ambos' && (
                  <select
                    value={filterCampus}
                    onChange={(e) => setFilterCampus(e.target.value as 'all' | CampusId)}
                    className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  >
                    <option value="all">Ambas escuelas</option>
                    <option value="saltillo">Saltillo</option>
                    <option value="ramos-arizpe">Ramos Arizpe</option>
                  </select>
                )}
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as 'all' | SchoolContractType)}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="all">Todos los tipos</option>
                  <option value="laboral_indeterminado">Laboral Indeterminado</option>
                  <option value="laboral_determinado">Laboral Determinado</option>
                  <option value="servicios_profesionales">Servicios Profesionales</option>
                  <option value="servicios_tecnicos">Servicios Técnicos</option>
                </select>
                <button
                  type="button"
                  onClick={loadList}
                  disabled={loading}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Actualizar</span>
                </button>
              </div>
            </div>

            {filtered.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-500">
                No hay contratos laborales o de servicios registrados todavía. Elige una plantilla arriba para crear el primero.
              </p>
            ) : (
              <div className="divide-y divide-slate-200">
                {filtered.map((rec) => {
                  const st = SCHOOL_STATUS_META[rec.status] || SCHOOL_STATUS_META.borrador;
                  const tm = SCHOOL_CONTRACT_TYPE_META[rec.contractType];
                  return (
                    <div
                      key={rec.id}
                      className="py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-sm text-slate-900">{rec.label}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${st.badgeClass}`}>
                            {st.label}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {rec.campus === 'ramos-arizpe' ? 'Ramos Arizpe' : 'Saltillo'}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200">
                            {tm.shortLabel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          <strong>{rec.partyName || 'Sin nombre'}</strong> · {rec.positionOrService} ·{' '}
                          {rec.startDate} al {rec.endDate} ·{' '}
                          <strong>{formatCurrencyMXN(rec.monthlyAmount)}/mes</strong>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setDraft(JSON.parse(JSON.stringify(rec.data)) as SchoolContractData);
                            setDirty(false);
                            setTab('form');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0B243E] text-white text-xs font-semibold cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const cloned = JSON.parse(JSON.stringify(rec.data)) as SchoolContractData;
                            cloned.id = '';
                            cloned.status = 'borrador';
                            cloned.label = `${rec.label} (Copia)`;
                            setDraft(cloned);
                            setDirty(true);
                            setTab('form');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Duplicar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => exportSchoolContractPdf(rec.data)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => exportSchoolContractWordDoc(rec.data)}
                          className="px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 text-sky-900 text-xs font-semibold cursor-pointer"
                        >
                          Word
                        </button>
                        {isAdmin &&
                          (confirmDeleteId === rec.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDelete(rec.id)}
                                className="px-2 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                              >
                                Sí
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 rounded-lg border text-xs cursor-pointer"
                              >
                                No
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(rec.id)}
                              className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* FORM VIEW */}
      {tab === 'form' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Plantel y Tipo de Contrato</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Etiqueta interna</label>
                  <input
                    type="text"
                    value={draft.label}
                    onChange={(e) => patch({ label: e.target.value })}
                    placeholder="Ej. Mtro. Carlos · Ciclo Ene-Jun 2027"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Escuela / Plantel</label>
                  <select
                    value={draft.campus}
                    disabled={campusAccess !== 'ambos'}
                    onChange={(e) => handleChangeCampus(e.target.value as CampusId)}
                    className={inputCls}
                  >
                    <option value="saltillo">Saltillo</option>
                    <option value="ramos-arizpe">Ramos Arizpe</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Tipo de contrato</label>
                  <select
                    value={draft.contractType}
                    onChange={(e) => handleChangeType(e.target.value as SchoolContractType)}
                    className={inputCls}
                  >
                    {(Object.keys(SCHOOL_CONTRACT_TYPE_META) as SchoolContractType[]).map((k) => (
                      <option key={k} value={k}>
                        {SCHOOL_CONTRACT_TYPE_META[k].shortLabel}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Estado</label>
                  <select
                    value={draft.status}
                    onChange={(e) => patch({ status: e.target.value as SchoolContractStatus })}
                    className={inputCls}
                  >
                    <option value="borrador">Borrador</option>
                    <option value="vigente">Vigente</option>
                    <option value="por_vencer">Por vencer</option>
                    <option value="terminado">Terminado</option>
                    <option value="rescindido">Rescindido</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Fecha de firma</label>
                  <input
                    type="date"
                    value={draft.signDate}
                    onChange={(e) => patch({ signDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Datos de la Escuela ({isLabor ? 'El Patrón' : 'El Contratante'})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Razón social / nombre oficial</label>
                  <input
                    type="text"
                    value={draft.schoolLegalName}
                    onChange={(e) => patch({ schoolLegalName: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Representante legal / Director</label>
                  <input
                    type="text"
                    value={draft.schoolRepName}
                    onChange={(e) => patch({ schoolRepName: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={labelCls}>RFC</label>
                    <input
                      type="text"
                      value={draft.schoolRfc}
                      onChange={(e) => patch({ schoolRfc: e.target.value.toUpperCase() })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>CCT</label>
                    <input
                      type="text"
                      value={draft.schoolCct}
                      onChange={(e) => patch({ schoolCct: e.target.value.toUpperCase() })}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Domicilio del plantel</label>
                  <input
                    type="text"
                    value={draft.schoolAddress}
                    onChange={(e) => patch({ schoolAddress: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Datos de {isLabor ? 'El Trabajador' : 'El Prestador de Servicios'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Nombre completo / Razón social</label>
                  <input
                    type="text"
                    value={draft.partyName}
                    onChange={(e) => patch({ partyName: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>CURP</label>
                  <input
                    type="text"
                    value={draft.partyCurp}
                    onChange={(e) => patch({ partyCurp: e.target.value.toUpperCase() })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>RFC</label>
                  <input
                    type="text"
                    value={draft.partyRfc}
                    onChange={(e) => patch({ partyRfc: e.target.value.toUpperCase() })}
                    className={inputCls}
                  />
                </div>
                {isLabor && (
                  <>
                    <div>
                      <label className={labelCls}>NSS (IMSS)</label>
                      <input
                        type="text"
                        value={draft.partyNss}
                        onChange={(e) => patch({ partyNss: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Estado civil</label>
                      <input
                        type="text"
                        value={draft.partyMaritalStatus}
                        onChange={(e) => patch({ partyMaritalStatus: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Beneficiario (LFT Art. 25 fr. X)</label>
                      <input
                        type="text"
                        value={draft.beneficiaryName}
                        onChange={(e) => patch({ beneficiaryName: e.target.value })}
                        placeholder="Nombre completo"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Parentesco beneficiario</label>
                      <input
                        type="text"
                        value={draft.beneficiaryRelation}
                        onChange={(e) => patch({ beneficiaryRelation: e.target.value })}
                        placeholder="Esposo(a), hijo(a), madre…"
                        className={inputCls}
                      />
                    </div>
                  </>
                )}
                <div className="sm:col-span-2">
                  <label className={labelCls}>Domicilio particular</label>
                  <input
                    type="text"
                    value={draft.partyAddress}
                    onChange={(e) => patch({ partyAddress: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Teléfono</label>
                  <input
                    type="text"
                    value={draft.partyPhone}
                    onChange={(e) => patch({ partyPhone: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Correo electrónico</label>
                  <input
                    type="email"
                    value={draft.partyEmail}
                    onChange={(e) => patch({ partyEmail: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                {isLabor ? 'Puesto, Jornada y Funciones' : 'Alcance y Entregables del Servicio'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>{isLabor ? 'Puesto' : 'Servicio contratado'}</label>
                  <input
                    type="text"
                    value={draft.positionOrService}
                    onChange={(e) => patch({ positionOrService: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Área / Departamento</label>
                  <input
                    type="text"
                    value={draft.department}
                    onChange={(e) => patch({ department: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Descripción de funciones o servicio</label>
                  <textarea
                    rows={3}
                    value={draft.functionsSummary}
                    onChange={(e) => patch({ functionsSummary: e.target.value })}
                    className={inputCls}
                  />
                </div>
                {draft.contractType === 'laboral_determinado' && (
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Causa objetiva de temporalidad (LFT Art. 37)</label>
                    <input
                      type="text"
                      value={draft.temporaryReason}
                      onChange={(e) => patch({ temporaryReason: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                )}
                {isLabor ? (
                  <>
                    <div>
                      <label className={labelCls}>Horario</label>
                      <input
                        type="text"
                        value={draft.scheduleText}
                        onChange={(e) => patch({ scheduleText: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Días de descanso</label>
                      <input
                        type="text"
                        value={draft.restDays}
                        onChange={(e) => patch({ restDays: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </>
                ) : (
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Entregables Anexo A (uno por línea)</label>
                    <textarea
                      rows={3}
                      value={draft.deliverablesList}
                      onChange={(e) => patch({ deliverablesList: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                )}
                <div>
                  <label className={labelCls}>Testigo 1</label>
                  <input
                    type="text"
                    value={draft.witness1Name}
                    onChange={(e) => patch({ witness1Name: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Testigo 2</label>
                  <input
                    type="text"
                    value={draft.witness2Name}
                    onChange={(e) => patch({ witness2Name: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Pago, fechas y prestaciones */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                {isLabor ? 'Salario y Vigencia' : 'Honorarios y Vigencia'}
              </h3>
              <div>
                <label className={labelCls}>Monto mensual bruto (MXN)</label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={draft.monthlyAmount}
                  onChange={(e) => {
                    const m = Math.max(0, Number(e.target.value) || 0);
                    patch({ monthlyAmount: m, dailySalary: Math.round((m / 30) * 100) / 100 });
                  }}
                  className={inputCls}
                />
                <p className="text-[11px] text-slate-500 mt-1">{montoEnLetras(draft.monthlyAmount)}</p>
              </div>
              {!isLabor && (
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.chargeIva}
                      onChange={(e) => patch({ chargeIva: e.target.checked })}
                    />
                    <span>Más IVA ({draft.ivaRate}%)</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelCls}>Ret. ISR (%)</label>
                      <input
                        type="number"
                        step={0.5}
                        value={draft.isrRetentionRate}
                        onChange={(e) => patch({ isrRetentionRate: Number(e.target.value) || 0 })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Ret. IVA (%)</label>
                      <input
                        type="number"
                        step={0.01}
                        value={draft.ivaRetentionRate}
                        onChange={(e) => patch({ ivaRetentionRate: Number(e.target.value) || 0 })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-semibold">{formatCurrencyMXN(payment.subtotal)}</span>
                </div>
                {payment.iva > 0 && (
                  <div className="flex justify-between">
                    <span>IVA:</span>
                    <span>{formatCurrencyMXN(payment.iva)}</span>
                  </div>
                )}
                {payment.isrRetention > 0 && (
                  <div className="flex justify-between text-rose-700">
                    <span>Ret. ISR:</span>
                    <span>-{formatCurrencyMXN(payment.isrRetention)}</span>
                  </div>
                )}
                {payment.ivaRetention > 0 && (
                  <div className="flex justify-between text-rose-700">
                    <span>Ret. IVA:</span>
                    <span>-{formatCurrencyMXN(payment.ivaRetention)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 border-t font-bold text-[#0B243E]">
                  <span>Neto:</span>
                  <span>{formatCurrencyMXN(payment.netAmount)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Inicio</label>
                  <input
                    type="date"
                    value={draft.startDate}
                    onChange={(e) => patch({ startDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Término</label>
                  <input
                    type="date"
                    value={draft.endDate}
                    onChange={(e) => patch({ endDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

              {isLabor && (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className={labelCls}>Vacac. Año 1</label>
                    <input
                      type="number"
                      min={1}
                      value={draft.vacationDaysYear1}
                      onChange={(e) => patch({ vacationDaysYear1: Number(e.target.value) || 12 })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Prima (%)</label>
                    <input
                      type="number"
                      min={0}
                      value={draft.vacationPremiumPct}
                      onChange={(e) => patch({ vacationPremiumPct: Number(e.target.value) || 25 })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Aguinaldo</label>
                    <input
                      type="number"
                      min={0}
                      value={draft.christmasBonusDays}
                      onChange={(e) => patch({ christmasBonusDays: Number(e.target.value) || 15 })}
                      className={inputCls}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className={labelCls}>Banco / CLABE (opcional)</label>
                <input
                  type="text"
                  value={draft.bankClabe}
                  onChange={(e) => patch({ bankClabe: e.target.value })}
                  placeholder="18 dígitos CLABE"
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CLAUSES EDITOR */}
      {tab === 'clauses' && (
        <div className="space-y-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-slate-600">
              Edita libremente cualquier cláusula, cambia el orden o agrega cláusulas adicionales.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleAddClause}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B243E] text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>Agregar cláusula</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft((prev) => ({ ...prev, clauses: buildDefaultSchoolClauses(prev) }));
                  setDirty(true);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restablecer</span>
              </button>
            </div>
          </div>

          {draft.clauses.map((c, idx) => {
            const activeNum = draft.clauses.slice(0, idx + 1).filter((x) => x.enabled).length - 1;
            return (
              <div
                key={c.id}
                className={`bg-white rounded-2xl border p-4 space-y-2 ${c.enabled ? 'border-slate-200' : 'border-dashed opacity-65'}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="checkbox"
                    checked={c.enabled}
                    onChange={(e) => handleUpdateClause(c.id, { enabled: e.target.checked })}
                  />
                  <span className="text-xs font-bold text-[#0B243E]">
                    {c.enabled ? `${getSchoolClauseOrdinal(activeNum)}.-` : 'Omitida'}
                  </span>
                  <input
                    type="text"
                    value={c.title}
                    onChange={(e) => handleUpdateClause(c.id, { title: e.target.value })}
                    className="flex-1 min-w-[180px] px-2.5 py-1 rounded border border-slate-200 text-sm font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => handleMoveClause(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 rounded border disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveClause(idx, 1)}
                    disabled={idx === draft.clauses.length - 1}
                    className="p-1 rounded border disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft((prev) => ({ ...prev, clauses: prev.clauses.filter((x) => x.id !== c.id) }));
                      setDirty(true);
                    }}
                    className="p-1 rounded border border-rose-200 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={c.body}
                  onChange={(e) => handleUpdateClause(c.id, { body: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs leading-relaxed"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* PREVIEW */}
      {tab === 'preview' && (
        <div className="bg-white rounded-2xl border border-slate-300 shadow-md max-w-4xl mx-auto p-5 sm:p-10 space-y-4 leading-relaxed">
          <div className="border-t-4 border-[#0B243E] pt-4 text-center space-y-1">
            <h1 className="text-base sm:text-lg font-bold text-[#0B243E]">{intro.title}</h1>
            <p className="text-xs text-slate-500">{intro.subtitle}</p>
          </div>
          <p className="text-xs sm:text-sm text-justify">{intro.preamble}</p>
          <h2 className="text-center font-bold tracking-[0.2em] text-sm text-[#0B243E]">DECLARACIONES</h2>
          <div className="text-xs sm:text-sm space-y-1.5 text-justify">
            <p className="font-bold text-[#0B243E]">I. Declara “{intro.employerRoleLabel}”:</p>
            {intro.declEmployer.map((d, i) => <p key={i} className="pl-3">{d}</p>)}
            <p className="font-bold text-[#0B243E] pt-1">II. Declara “{intro.partyRoleLabel}”:</p>
            {intro.declParty.map((d, i) => <p key={i} className="pl-3">{d}</p>)}
          </div>
          <h2 className="text-center font-bold tracking-[0.2em] text-sm text-[#0B243E] pt-2">CLÁUSULAS</h2>
          <div className="text-xs sm:text-sm space-y-2.5 text-justify">
            {activeClauses.map((c, idx) => (
              <div key={c.id} className="space-y-1">
                <p className="font-bold text-[#0B243E]">
                  {getSchoolClauseOrdinal(idx).toUpperCase()}.- {c.title.toUpperCase()}.
                </p>
                {resolveSchoolClauseText(c.body, draft).split('\n').filter((l) => l.trim()).map((line, li) => (
                  <p key={li}>{line.trim()}</p>
                ))}
              </div>
            ))}
          </div>
          {draft.deliverablesList.trim() && (
            <div className="pt-3 border-t space-y-1 text-xs sm:text-sm">
              <p className="font-bold text-[#0B243E]">ANEXO A: ENTREGABLES</p>
              {draft.deliverablesList.split('\n').filter((l) => l.trim()).map((l, i) => (
                <p key={i}>{l.trim()}</p>
              ))}
            </div>
          )}
          <p className="text-xs italic pt-3">
            Firmado en {draft.city}, {draft.state}, el día {formatSpanishDateLong(draft.signDate)}.
          </p>
          <div className="grid grid-cols-2 gap-8 pt-10 text-center text-xs">
            <div>
              <div className="border-t border-slate-500 pt-1 font-bold text-[#0B243E]">{intro.employerRoleLabel}</div>
              <div>{draft.schoolRepName || draft.schoolLegalName}</div>
            </div>
            <div>
              <div className="border-t border-slate-500 pt-1 font-bold text-[#0B243E]">{intro.partyRoleLabel}</div>
              <div>{draft.partyName || '__________________'}</div>
            </div>
            <div>
              <div className="border-t border-slate-500 pt-1 font-bold text-[#0B243E]">TESTIGO 1</div>
              <div>{draft.witness1Name || '__________________'}</div>
            </div>
            <div>
              <div className="border-t border-slate-500 pt-1 font-bold text-[#0B243E]">TESTIGO 2</div>
              <div>{draft.witness2Name || '__________________'}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
