import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { ModuleStepGuide } from './ModuleStepGuide';
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Building2,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileCheck2,
  FileText,
  FolderOpen,
  Home,
  Loader2,
  Lock,
  LogOut,
  PackageCheck,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { auth, db, googleProvider, mapFirebaseAuthError } from '../firebase';
import { isBootstrapAdminEmail } from '../utils/campanasFirebaseService';
import {
  buildContractIntroParagraphs,
  exportLeaseContractPdf,
  exportLeaseContractWordDoc,
} from '../utils/leaseContractPdf';
import {
  deleteLeaseContract,
  listLeaseContracts,
  saveLeaseContract,
  type SavedLeaseContractRecord,
} from '../utils/leaseContractService';
import {
  addMonthsToYmd,
  analyzeContractWarnings,
  buildDefaultClauses,
  computeRentBreakdown,
  createEmptyContractData,
  createPdfExampleContractData,
  FECHA_CIERTA_LABELS,
  formatCurrencyMXN,
  formatSpanishDateLong,
  getClauseOrdinal,
  getFullPropertyAddress,
  getInventoryPreset,
  getPdfAuditFindings,
  montoEnLetras,
  resolveClauseText,
  STATUS_META,
  type ContractStatus,
  type FechaCiertaMethod,
  type InventoryCondition,
  type InventoryItem,
  type LeaseClause,
  type LeaseContractData,
  type PropertyType,
} from '../utils/leaseContractTypes';

type TabId = 'list' | 'form' | 'clauses' | 'inventory' | 'preview' | 'audit';

interface AdminSession {
  uid: string;
  email: string;
  fullName: string;
}

const VARIABLE_CHIPS = [
  '{{RENTA_SUBTOTAL}}',
  '{{RENTA_LETRA}}',
  '{{DEPOSITO_MONTO}}',
  '{{FECHA_INICIO}}',
  '{{FECHA_FIN}}',
  '{{INMUEBLE_DIRECCION}}',
  '{{ARRENDADOR_NOMBRE}}',
  '{{ARRENDATARIO_NOMBRE}}',
  '{{AVAL_NOMBRE}}',
  '{{PENA_MORA_TXT}}',
  '{{DIAS_AVISO}}',
  '{{INVENTARIO_TOTAL}}',
  '{{INVENTARIO_VALOR}}',
];

const SEVERITY_STYLES = {
  critico: 'bg-rose-50 text-rose-800 border-rose-200',
  alto: 'bg-amber-50 text-amber-800 border-amber-200',
  medio: 'bg-sky-50 text-sky-800 border-sky-200',
  mejora: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

const SEVERITY_LABELS = {
  critico: 'CRÍTICO',
  alto: 'ALTO',
  medio: 'MEDIO',
  mejora: 'MEJORA',
};

const CATEGORY_LABELS: Record<LeaseClause['category'], string> = {
  general: 'General',
  pago: 'Pago y penas',
  seguridad_lned: 'Extinción / Vandalismo',
  desocupacion: 'Desocupación / CEMASC',
  garantia: 'Garantías / Aval',
  inventario: 'Inventario',
};

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B243E]/25 focus:border-[#0B243E]';
const labelCls = 'block text-[11px] font-bold uppercase tracking-wide text-slate-600 mb-1';

export const ContratosArrendamientoApp: React.FC = () => {
  // Auth state
  const [authLoading, setAuthLoading] = useState(true);
  const [session, setSession] = useState<AdminSession | null>(null);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Data state
  const [tab, setTab] = useState<TabId>('list');
  const [contracts, setContracts] = useState<SavedLeaseContractRecord[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | PropertyType>('all');
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Active contract draft
  const [draft, setDraft] = useState<LeaseContractData>(() => createEmptyContractData('local_comercial'));
  const [dirty, setDirty] = useState(false);
  const [clausePreviewResolved, setClausePreviewResolved] = useState(true);
  const [includePagaresInPdf, setIncludePagaresInPdf] = useState(true);

  const showBanner = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    setBanner({ type, text });
  }, []);

  const verifyAdminUser = useCallback(async (user: User | null): Promise<AdminSession | null> => {
    if (!user || !user.emailVerified || !user.email) return null;
    if (isBootstrapAdminEmail(user.email)) {
      return {
        uid: user.uid,
        email: user.email,
        fullName: user.displayName || 'Dirección / Administrador',
      };
    }
    try {
      const adminSnap = await getDoc(doc(db, 'admins', user.uid));
      if (adminSnap.exists()) {
        return {
          uid: user.uid,
          email: user.email,
          fullName: user.displayName || user.email,
        };
      }
    } catch {
      return null;
    }
    return null;
  }, []);

  const loadContracts = useCallback(async () => {
    setLoadingList(true);
    try {
      const rows = await listLeaseContracts();
      setContracts(rows);
    } catch (err) {
      showBanner(
        'error',
        err instanceof Error ? 'No se pudieron cargar los contratos guardados.' : 'Error de lectura.'
      );
    } finally {
      setLoadingList(false);
    }
  }, [showBanner]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      try {
        const verified = await verifyAdminUser(user);
        setSession(verified);
        if (verified) {
          void loadContracts();
        }
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, [verifyAdminUser, loadContracts]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const verified = await verifyAdminUser(cred.user);
      if (!verified) {
        await signOut(auth);
        setAuthError('Esta cuenta no tiene permisos de Administrador para el módulo de Contratos.');
        return;
      }
      setSession(verified);
      void loadContracts();
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, loginEmail.trim(), loginPassword);
      const verified = await verifyAdminUser(cred.user);
      if (!verified) {
        await signOut(auth);
        setAuthError('Solo cuentas Administradoras verificadas pueden acceder a Contratos.');
        return;
      }
      setSession(verified);
      void loadContracts();
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setSession(null);
    setContracts([]);
  };

  // Draft updaters
  const patchDraft = useCallback((patch: Partial<LeaseContractData>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  }, []);

  const handlePropertyTypeChange = (nextType: PropertyType) => {
    const isCommercial = nextType === 'local_comercial';
    setDraft((prev) => {
      const updated: LeaseContractData = {
        ...prev,
        propertyType: nextType,
        chargeIva: isCommercial,
        requireInsurance: isCommercial,
        insuranceCoverageAmount: isCommercial ? 500000 : 250000,
        propertyIntendedUse: isCommercial
          ? prev.propertyIntendedUse.toLowerCase().includes('casa')
            ? 'Local comercial / giro autorizado'
            : prev.propertyIntendedUse
          : 'Casa habitación familiar',
      };
      return {
        ...updated,
        clauses: buildDefaultClauses(updated),
      };
    });
    setDirty(true);
    showBanner(
      'info',
      isCommercial
        ? 'Modo Local Comercial activado: incluye 16% IVA, licencias, responsabilidad laboral y plazo de desahucio de 40 días.'
        : 'Modo Casa Habitación activado: exento de IVA (sin amueblar, Art. 20 fr. II LIVA) y plazo de desahucio de 30 días.'
    );
  };

  const handleStartNew = (type: PropertyType) => {
    setDraft(createEmptyContractData(type));
    setDirty(false);
    setTab('form');
    setBanner(null);
  };

  const handleLoadPdfExample = () => {
    setDraft(createPdfExampleContractData());
    setDirty(true);
    setTab('form');
    showBanner(
      'info',
      'Se cargaron los datos base de tu PDF (C. Juan Reyes Briseño · Calle Candelilla 879, Ramos Arizpe) con todas las cláusulas ya corregidas y blindadas.'
    );
  };

  const handleEditSaved = (rec: SavedLeaseContractRecord) => {
    setDraft(JSON.parse(JSON.stringify(rec.data)) as LeaseContractData);
    setDirty(false);
    setTab('form');
    setBanner(null);
  };

  const handleDuplicateSaved = (rec: SavedLeaseContractRecord, renew12Months = false) => {
    const cloned = JSON.parse(JSON.stringify(rec.data)) as LeaseContractData;
    cloned.id = '';
    cloned.status = 'borrador';
    if (renew12Months) {
      const nextStart = rec.endDate || new Date().toISOString().slice(0, 10);
      cloned.startDate = nextStart;
      cloned.endDate = addMonthsToYmd(nextStart, cloned.durationMonths || 12);
      cloned.signDate = new Date().toISOString().slice(0, 10);
      cloned.monthlyRent = Math.round(cloned.monthlyRent * (1 + (cloned.annualIncreasePct || 0) / 100));
      cloned.depositAmount = Math.round(cloned.monthlyRent * (cloned.depositMonths || 1));
      cloned.label = `${rec.label} (Renovación)`;
    } else {
      cloned.label = `${rec.label} (Copia)`;
    }
    setDraft(cloned);
    setDirty(true);
    setTab('form');
    showBanner(
      'info',
      renew12Months
        ? 'Renovación preparada con ajuste anual de renta y nuevas fechas. Revisa los datos y guarda.'
        : 'Copia lista para editar como nuevo contrato.'
    );
  };

  const handleSave = async () => {
    if (!session) return;
    setSaving(true);
    try {
      const saved = await saveLeaseContract(draft, session.uid, session.fullName);
      setDraft(saved.data);
      setDirty(false);
      await loadContracts();
      showBanner('success', `Contrato "${saved.label}" guardado correctamente en la nube.`);
    } catch (err) {
      showBanner(
        'error',
        err instanceof Error ? err.message : 'No se pudo guardar el contrato.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteLeaseContract(id);
      setContracts((prev) => prev.filter((c) => c.id !== id));
      if (draft.id === id) {
        setDraft(createEmptyContractData('local_comercial'));
        setDirty(false);
      }
      setConfirmDeleteId(null);
      showBanner('success', 'Contrato eliminado.');
    } catch {
      showBanner('error', 'No se pudo eliminar el contrato.');
    }
  };

  // Clause editing
  const handleUpdateClause = (id: string, patch: Partial<LeaseClause>) => {
    setDraft((prev) => ({
      ...prev,
      clauses: prev.clauses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
    setDirty(true);
  };

  const handleMoveClause = (index: number, dir: -1 | 1) => {
    setDraft((prev) => {
      const next = [...prev.clauses];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, clauses: next };
    });
    setDirty(true);
  };

  const handleAddCustomClause = () => {
    const newClause: LeaseClause = {
      id: `custom_${Date.now().toString(36)}`,
      title: 'Nueva cláusula personalizada',
      category: 'general',
      enabled: true,
      isCustom: true,
      body: 'Escribe aquí el contenido de tu cláusula. Puedes usar variables como {{ARRENDATARIO_NOMBRE}} o {{INMUEBLE_DIRECCION}}.',
    };
    setDraft((prev) => ({ ...prev, clauses: [...prev.clauses, newClause] }));
    setDirty(true);
  };

  const handleDeleteClause = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      clauses: prev.clauses.filter((c) => c.id !== id),
    }));
    setDirty(true);
  };

  const handleResetClauses = () => {
    setDraft((prev) => ({ ...prev, clauses: buildDefaultClauses(prev) }));
    setDirty(true);
    showBanner('info', 'Cláusulas restablecidas a la plantilla legal recomendada para Coahuila.');
  };

  // Inventory editing
  const handleAddInventoryItem = () => {
    const item: InventoryItem = {
      id: `inv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      area: '',
      item: '',
      quantity: 1,
      condition: 'Bueno',
      estimatedValue: 0,
      notes: '',
    };
    setDraft((prev) => ({ ...prev, inventory: [...prev.inventory, item] }));
    setDirty(true);
  };

  const handleUpdateInventory = (id: string, patch: Partial<InventoryItem>) => {
    setDraft((prev) => ({
      ...prev,
      inventory: prev.inventory.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    }));
    setDirty(true);
  };

  const handleDeleteInventory = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((it) => it.id !== id),
    }));
    setDirty(true);
  };

  const handleApplyInventoryPreset = (preset: 'casa_habitacion' | 'local_comercial' | 'restaurante') => {
    setDraft((prev) => ({ ...prev, inventory: getInventoryPreset(preset) }));
    setDirty(true);
    showBanner('info', `Inventario cargado con plantilla base de ${preset.replace('_', ' ')}.`);
  };

  // Computed metrics
  const breakdown = useMemo(() => computeRentBreakdown(draft), [draft]);
  const warnings = useMemo(() => analyzeContractWarnings(draft), [draft]);
  const auditFindings = useMemo(() => getPdfAuditFindings(), []);
  const previewIntro = useMemo(() => buildContractIntroParagraphs(draft), [draft]);
  const activeClauses = useMemo(() => draft.clauses.filter((c) => c.enabled), [draft.clauses]);
  const inventoryTotal = useMemo(
    () =>
      draft.inventory.reduce(
        (sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.estimatedValue) || 0),
        0
      ),
    [draft.inventory]
  );

  const filteredContracts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return contracts.filter((c) => {
      if (filterType !== 'all' && c.propertyType !== filterType) return false;
      if (!q) return true;
      return (
        c.label.toLowerCase().includes(q) ||
        c.tenantName.toLowerCase().includes(q) ||
        c.propertyAddress.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
      );
    });
  }, [contracts, searchQuery, filterType]);

  const kpis = useMemo(() => {
    const vigentes = contracts.filter((c) => c.status === 'vigente').length;
    const porVencer = contracts.filter((c) => c.status === 'por_vencer').length;
    const conFechaCierta = contracts.filter((c) => c.hasFechaCierta).length;
    const rentaActiva = contracts
      .filter((c) => c.status === 'vigente' || c.status === 'por_vencer')
      .reduce((s, c) => s + (c.monthlyRent || 0), 0);
    return { vigentes, porVencer, conFechaCierta, rentaActiva };
  }, [contracts]);

  // Loading & Auth Gate
  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 flex flex-col items-center gap-3 text-slate-600">
        <Loader2 className="w-7 h-7 animate-spin text-[#0B243E]" />
        <p className="text-sm">Verificando acceso administrativo…</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="max-w-md mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-[#0B243E] text-white p-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#0B243E] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold leading-tight">Contratos de Arrendamiento</h2>
              <p className="text-xs text-sky-200">Acceso exclusivo para Administrador</p>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Inicia sesión con tu cuenta administradora para redactar, editar cláusulas, guardar e imprimir contratos blindados para locales comerciales y casas habitación.
            </p>

            {authError && (
              <div className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 px-3 py-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleLogin}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0B243E] hover:bg-[#13365a] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {authBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4 text-amber-400" />}
              <span>Entrar con Google (Administrador)</span>
            </button>

            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span className="flex-1 h-px bg-slate-200" />
              <span>o con correo y contraseña</span>
              <span className="flex-1 h-px bg-slate-200" />
            </div>

            <form onSubmit={handleEmailLogin} className="space-y-2.5">
              <div>
                <label className={labelCls}>Correo administrador</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@ejemplo.com"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Contraseña</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputCls}
                />
              </div>
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Ingresar con correo
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4 pb-12">
      <ModuleStepGuide moduleId="arrendamientos" compact />
      {/* Top Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#0B243E] text-amber-400 flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 truncate">
              Automatización de Contratos de Arrendamiento
            </h2>
            <p className="text-xs text-slate-500 truncate">
              Coahuila · LNED Art. 15 (Extinción de Dominio) · CEMASC · {session.email}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tab !== 'list' && tab !== 'audit' && (
            <>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B243E] hover:bg-[#13365a] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5 text-amber-400" />}
                <span>{dirty ? 'Guardar cambios*' : 'Guardar en nube'}</span>
              </button>
              <button
                type="button"
                onClick={() => exportLeaseContractPdf(draft, includePagaresInPdf)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
              <button
                type="button"
                onClick={() => exportLeaseContractWordDoc(draft)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-900 text-xs font-bold cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Word (.doc)</span>
              </button>
            </>
          )}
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
      {banner && (
        <div
          className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : banner.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}
        >
          <div className="flex items-start gap-2">
            {banner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{banner.text}</span>
          </div>
          <button type="button" onClick={() => setBanner(null)} className="opacity-70 hover:opacity-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-xl border border-slate-200 shadow-sm">
        {(
          [
            { id: 'list', label: 'Mis Contratos', icon: FolderOpen, count: contracts.length },
            { id: 'form', label: '1. Datos y Condiciones', icon: FileText, count: undefined },
            { id: 'clauses', label: '2. Cláusulas (Editor)', icon: ShieldCheck, count: activeClauses.length },
            { id: 'inventory', label: '3. Inventario (Anexo A)', icon: PackageCheck, count: draft.inventory.length },
            { id: 'preview', label: '4. Vista Previa y PDF', icon: Eye, count: undefined },
            { id: 'audit', label: 'Dictamen Legal del PDF', icon: ShieldAlert, count: auditFindings.length },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0B243E] text-white shadow-sm'
                  : t.id === 'audit'
                  ? 'text-rose-700 hover:bg-rose-50'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
              {t.count !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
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

      {/* Live Legal Warnings (shown on editing tabs) */}
      {(tab === 'form' || tab === 'clauses' || tab === 'preview') && warnings.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-1.5">
          <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Revisión preventiva automática ({warnings.length} alerta{warnings.length > 1 ? 's' : ''})
          </p>
          <ul className="space-y-1 text-xs text-amber-900 list-disc pl-5">
            {warnings.map((w, idx) => (
              <li key={idx} className={w.severity === 'error' ? 'font-bold text-rose-800' : ''}>
                {w.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 1: MIS CONTRATOS (PANEL PRINCIPAL)                            */}
      {/* ================================================================= */}
      {tab === 'list' && (
        <div className="space-y-4">
          {/* Quick start cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => handleStartNew('local_comercial')}
              className="text-left bg-[#0B243E] hover:bg-[#13365a] text-white rounded-2xl p-4 shadow-sm transition-colors cursor-pointer space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <Building2 className="w-5 h-5 text-amber-400" />
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-400 text-[#0B243E]">
                  Nuevo
                </span>
              </div>
              <p className="text-sm font-bold">Contrato de Local Comercial</p>
              <p className="text-xs text-sky-200">
                16% IVA, licencias, responsabilidad laboral, seguro, vandalismo, LNED y desahucio 40 días.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleStartNew('casa_habitacion')}
              className="text-left bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-sm transition-colors cursor-pointer space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <Home className="w-5 h-5 text-[#0B243E]" />
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  Nuevo
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900">Contrato de Casa Habitación</p>
              <p className="text-xs text-slate-600">
                Exento de IVA (sin amueblar), depósito, aval solidario, LNED Art. 15 y desahucio 30 días.
              </p>
            </button>

            <button
              type="button"
              onClick={handleLoadPdfExample}
              className="text-left bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-2xl p-4 shadow-sm transition-colors cursor-pointer space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <FileCheck2 className="w-5 h-5 text-amber-800" />
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-200 text-amber-900">
                  Desde tu PDF
                </span>
              </div>
              <p className="text-sm font-bold text-amber-950">Cargar Candelilla 879 corregido</p>
              <p className="text-xs text-amber-900">
                Precarga los datos de tu contrato adjunto con todos los errores graves ya corregidos.
              </p>
            </button>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm">
              <p className="text-[11px] text-slate-500 font-medium">Contratos vigentes</p>
              <p className="text-2xl font-bold text-emerald-700 mt-0.5">{kpis.vigentes}</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm">
              <p className="text-[11px] text-slate-500 font-medium">Por vencer</p>
              <p className="text-2xl font-bold text-amber-700 mt-0.5">{kpis.porVencer}</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm">
              <p className="text-[11px] text-slate-500 font-medium">Con Fecha Cierta (LNED)</p>
              <p className="text-2xl font-bold text-[#0B243E] mt-0.5">
                {kpis.conFechaCierta} / {contracts.length}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm">
              <p className="text-[11px] text-slate-500 font-medium">Renta mensual activa</p>
              <p className="text-2xl font-bold text-slate-900 mt-0.5">
                {formatCurrencyMXN(kpis.rentaActiva)}
              </p>
            </div>
          </div>

          {/* Search & list */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por dirección, inquilino o ciudad…"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#0B243E]"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as 'all' | PropertyType)}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-medium bg-white"
                >
                  <option value="all">Todos los tipos</option>
                  <option value="local_comercial">Local Comercial</option>
                  <option value="casa_habitacion">Casa Habitación</option>
                </select>
                <button
                  type="button"
                  onClick={loadContracts}
                  disabled={loadingList}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
                  <span>Actualizar</span>
                </button>
              </div>
            </div>

            {filteredContracts.length === 0 ? (
              <div className="text-center py-10 text-sm text-slate-500 space-y-2">
                <p>No hay contratos guardados todavía.</p>
                <p className="text-xs">
                  Haz clic en <strong>Contrato de Local Comercial</strong>, <strong>Casa Habitación</strong> o <strong>Cargar Candelilla 879 corregido</strong> para comenzar.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {filteredContracts.map((rec) => {
                  const st = STATUS_META[rec.status] || STATUS_META.borrador;
                  return (
                    <div
                      key={rec.id}
                      className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 truncate">
                            {rec.label}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${st.badgeClass}`}>
                            {st.label}
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {rec.propertyType === 'local_comercial' ? 'Local Comercial' : 'Casa Habitación'}
                          </span>
                          {rec.hasFechaCierta ? (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Fecha Cierta
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                              Sin Fecha Cierta
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600">
                          Arrendatario: <strong>{rec.tenantName || 'Sin asignar'}</strong> ·{' '}
                          {rec.propertyAddress || 'Sin dirección'} ({rec.city}) · Vigencia:{' '}
                          {rec.startDate} al {rec.endDate} ·{' '}
                          <strong>{formatCurrencyMXN(rec.monthlyRent)}/mes</strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditSaved(rec)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0B243E] text-white text-xs font-semibold cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateSaved(rec, true)}
                          title="Renovar 12 meses aplicando aumento anual"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Renovar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => exportLeaseContractPdf(rec.data, true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          <span>PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => exportLeaseContractWordDoc(rec.data)}
                          className="px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 text-sky-900 text-xs font-semibold cursor-pointer"
                        >
                          Word
                        </button>
                        {confirmDeleteId === rec.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(rec.id)}
                              className="px-2 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 rounded-lg border border-slate-300 text-xs cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(rec.id)}
                            className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: FORMULARIO PRINCIPAL (DATOS Y CONDICIONES)                 */}
      {/* ================================================================= */}
      {tab === 'form' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 space-y-4">
            {/* Tipo y control */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">Identificación y Tipo de Contrato</h3>
                <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => handlePropertyTypeChange('local_comercial')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      draft.propertyType === 'local_comercial'
                        ? 'bg-[#0B243E] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Local Comercial</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePropertyTypeChange('casa_habitacion')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      draft.propertyType === 'casa_habitacion'
                        ? 'bg-[#0B243E] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>Casa Habitación</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Nombre interno del contrato</label>
                  <input
                    type="text"
                    value={draft.label}
                    onChange={(e) => patchDraft({ label: e.target.value })}
                    placeholder="Ej. Local Centro #102 · Restaurante"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Estado</label>
                  <select
                    value={draft.status}
                    onChange={(e) => patchDraft({ status: e.target.value as ContractStatus })}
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
                  <label className={labelCls}>Ciudad de firma</label>
                  <input
                    type="text"
                    value={draft.city}
                    onChange={(e) => patchDraft({ city: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Estado</label>
                  <input
                    type="text"
                    value={draft.state}
                    onChange={(e) => patchDraft({ state: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Fecha de firma</label>
                  <input
                    type="date"
                    value={draft.signDate}
                    onChange={(e) => patchDraft({ signDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            {/* Arrendador */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">Datos del Arrendador (Propietario)</h3>
                <select
                  value={draft.landlordType}
                  onChange={(e) => patchDraft({ landlordType: e.target.value as 'fisica' | 'moral' })}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="fisica">Persona Física</option>
                  <option value="moral">Persona Moral</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Nombre completo / Razón social</label>
                  <input
                    type="text"
                    value={draft.landlordName}
                    onChange={(e) => patchDraft({ landlordName: e.target.value })}
                    className={inputCls}
                  />
                </div>
                {draft.landlordType === 'moral' && (
                  <div>
                    <label className={labelCls}>Representante legal</label>
                    <input
                      type="text"
                      value={draft.landlordRepName}
                      onChange={(e) => patchDraft({ landlordRepName: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                )}
                <div>
                  <label className={labelCls}>RFC</label>
                  <input
                    type="text"
                    value={draft.landlordRfc}
                    onChange={(e) => patchDraft({ landlordRfc: e.target.value.toUpperCase() })}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className={labelCls}>Tipo ID</label>
                    <select
                      value={draft.landlordIdType}
                      onChange={(e) => patchDraft({ landlordIdType: e.target.value })}
                      className={inputCls}
                    >
                      <option>INE</option>
                      <option>Pasaporte</option>
                      <option>Cédula</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className={labelCls}>No. Identificación</label>
                    <input
                      type="text"
                      value={draft.landlordIdNumber}
                      onChange={(e) => patchDraft({ landlordIdNumber: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Domicilio para notificaciones</label>
                  <input
                    type="text"
                    value={draft.landlordAddress}
                    onChange={(e) => patchDraft({ landlordAddress: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Teléfono</label>
                  <input
                    type="text"
                    value={draft.landlordPhone}
                    onChange={(e) => patchDraft({ landlordPhone: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Correo electrónico</label>
                  <input
                    type="email"
                    value={draft.landlordEmail}
                    onChange={(e) => patchDraft({ landlordEmail: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            {/* Arrendatario */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">Datos del Arrendatario (Inquilino)</h3>
                <select
                  value={draft.tenantType}
                  onChange={(e) => patchDraft({ tenantType: e.target.value as 'fisica' | 'moral' })}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="fisica">Persona Física</option>
                  <option value="moral">Persona Moral</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Nombre completo / Razón social</label>
                  <input
                    type="text"
                    value={draft.tenantName}
                    onChange={(e) => patchDraft({ tenantName: e.target.value })}
                    className={inputCls}
                  />
                </div>
                {draft.tenantType === 'moral' && (
                  <div>
                    <label className={labelCls}>Representante legal</label>
                    <input
                      type="text"
                      value={draft.tenantRepName}
                      onChange={(e) => patchDraft({ tenantRepName: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                )}
                <div>
                  <label className={labelCls}>RFC (Constancia Situación Fiscal)</label>
                  <input
                    type="text"
                    value={draft.tenantRfc}
                    onChange={(e) => patchDraft({ tenantRfc: e.target.value.toUpperCase() })}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className={labelCls}>Tipo ID</label>
                    <select
                      value={draft.tenantIdType}
                      onChange={(e) => patchDraft({ tenantIdType: e.target.value })}
                      className={inputCls}
                    >
                      <option>INE</option>
                      <option>Pasaporte</option>
                      <option>Forma Migratoria</option>
                      <option>Visa</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className={labelCls}>No. Identificación</label>
                    <input
                      type="text"
                      value={draft.tenantIdNumber}
                      onChange={(e) => patchDraft({ tenantIdNumber: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Estado civil</label>
                  <input
                    type="text"
                    value={draft.tenantMaritalStatus}
                    onChange={(e) => patchDraft({ tenantMaritalStatus: e.target.value })}
                    placeholder="Soltero / Casado / Unión libre"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Esposo(a) / pareja (si aplica)</label>
                  <input
                    type="text"
                    value={draft.tenantSpouseName}
                    onChange={(e) => patchDraft({ tenantSpouseName: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Domicilio particular (comprobante actual)</label>
                  <input
                    type="text"
                    value={draft.tenantAddress}
                    onChange={(e) => patchDraft({ tenantAddress: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Teléfono / WhatsApp</label>
                  <input
                    type="text"
                    value={draft.tenantPhone}
                    onChange={(e) => patchDraft({ tenantPhone: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Correo electrónico</label>
                  <input
                    type="email"
                    value={draft.tenantEmail}
                    onChange={(e) => patchDraft({ tenantEmail: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            {/* Aval / Fiador */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <h3 className="text-sm font-bold text-slate-900">Aval / Fiador Solidario</h3>
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={draft.hasGuarantor}
                    onChange={(e) => patchDraft({ hasGuarantor: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  <span>Incluir Fiador solidario</span>
                </span>
              </label>

              {draft.hasGuarantor && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className={labelCls}>Nombre completo del aval</label>
                    <input
                      type="text"
                      value={draft.guarantorName}
                      onChange={(e) => patchDraft({ guarantorName: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Relación / parentesco</label>
                    <input
                      type="text"
                      value={draft.guarantorRelation}
                      onChange={(e) => patchDraft({ guarantorRelation: e.target.value })}
                      placeholder="Esposo(a), familiar, socio…"
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className={labelCls}>Tipo ID</label>
                      <select
                        value={draft.guarantorIdType}
                        onChange={(e) => patchDraft({ guarantorIdType: e.target.value })}
                        className={inputCls}
                      >
                        <option>INE</option>
                        <option>Pasaporte</option>
                        <option>Forma Migratoria</option>
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className={labelCls}>No. ID</label>
                      <input
                        type="text"
                        value={draft.guarantorIdNumber}
                        onChange={(e) => patchDraft({ guarantorIdNumber: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Teléfono del aval</label>
                    <input
                      type="text"
                      value={draft.guarantorPhone}
                      onChange={(e) => patchDraft({ guarantorPhone: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Domicilio del aval</label>
                    <input
                      type="text"
                      value={draft.guarantorAddress}
                      onChange={(e) => patchDraft({ guarantorAddress: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Bien inmueble / solvencia en respaldo (opcional)</label>
                    <input
                      type="text"
                      value={draft.guarantorPropertyGuarantee}
                      onChange={(e) => patchDraft({ guarantorPropertyGuarantee: e.target.value })}
                      placeholder="Ej. Escritura / predio libre de gravamen en Ramos Arizpe"
                      className={inputCls}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Inmueble */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Datos del Inmueble</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Calle y número</label>
                  <input
                    type="text"
                    value={draft.propertyAddress}
                    onChange={(e) => patchDraft({ propertyAddress: e.target.value })}
                    placeholder="Calle Candelilla 879"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Colonia</label>
                  <input
                    type="text"
                    value={draft.propertyColony}
                    onChange={(e) => patchDraft({ propertyColony: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>C.P.</label>
                  <input
                    type="text"
                    value={draft.propertyPostalCode}
                    onChange={(e) => patchDraft({ propertyPostalCode: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Ciudad</label>
                  <input
                    type="text"
                    value={draft.propertyCity}
                    onChange={(e) => patchDraft({ propertyCity: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Estado</label>
                  <input
                    type="text"
                    value={draft.propertyState}
                    onChange={(e) => patchDraft({ propertyState: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Uso o giro específico autorizado</label>
                  <input
                    type="text"
                    value={draft.propertyIntendedUse}
                    onChange={(e) => patchDraft({ propertyIntendedUse: e.target.value })}
                    placeholder={
                      draft.propertyType === 'local_comercial'
                        ? 'Restaurante / cafetería / oficina / comercio'
                        : 'Casa habitación familiar'
                    }
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Superficie (m²)</label>
                  <input
                    type="text"
                    value={draft.propertySurfaceM2}
                    onChange={(e) => patchDraft({ propertySurfaceM2: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Cajones estacionamiento</label>
                  <input
                    type="text"
                    value={draft.parkingSpaces}
                    onChange={(e) => patchDraft({ parkingSpaces: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Clave catastral / predial</label>
                  <input
                    type="text"
                    value={draft.propertyPredialKey}
                    onChange={(e) => patchDraft({ propertyPredialKey: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.propertyFurnished}
                    onChange={(e) => patchDraft({ propertyFurnished: e.target.checked })}
                  />
                  <span>Inmueble amueblado</span>
                </label>
              </div>
            </div>

            {/* Testigos */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Testigos (2 recomendados)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Testigo 1 · Nombre</label>
                  <input
                    type="text"
                    value={draft.witness1Name}
                    onChange={(e) => patchDraft({ witness1Name: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Testigo 1 · ID</label>
                  <input
                    type="text"
                    value={draft.witness1Id}
                    onChange={(e) => patchDraft({ witness1Id: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Testigo 2 · Nombre</label>
                  <input
                    type="text"
                    value={draft.witness2Name}
                    onChange={(e) => patchDraft({ witness2Name: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Testigo 2 · ID</label>
                  <input
                    type="text"
                    value={draft.witness2Id}
                    onChange={(e) => patchDraft({ witness2Id: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: RENTA, PLAZO Y BLINDAJE */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Renta, Impuestos y Depósito</h3>
              <div>
                <label className={labelCls}>Renta mensual base (MXN)</label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={draft.monthlyRent}
                  onChange={(e) => {
                    const rent = Math.max(0, Number(e.target.value) || 0);
                    patchDraft({
                      monthlyRent: rent,
                      depositAmount: Math.round(rent * (draft.depositMonths || 1)),
                    });
                  }}
                  className={inputCls}
                />
                <p className="text-[11px] text-slate-500 mt-1">{montoEnLetras(draft.monthlyRent)}</p>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.chargeIva}
                  onChange={(e) => patchDraft({ chargeIva: e.target.checked })}
                />
                <span>Cobrar IVA ({draft.ivaRate}%)</span>
              </label>

              {draft.chargeIva && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={labelCls}>Ret. ISR (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={35}
                      step={0.5}
                      value={draft.isrRetentionRate}
                      onChange={(e) => patchDraft({ isrRetentionRate: Number(e.target.value) || 0 })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Ret. IVA (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={16}
                      step={0.01}
                      value={draft.ivaRetentionRate}
                      onChange={(e) => patchDraft({ ivaRetentionRate: Number(e.target.value) || 0 })}
                      className={inputCls}
                    />
                  </div>
                </div>
              )}

              <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600">Subtotal renta:</span>
                  <span className="font-semibold">{formatCurrencyMXN(breakdown.subtotal)}</span>
                </div>
                {draft.chargeIva && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">IVA ({draft.ivaRate}%):</span>
                    <span className="font-semibold">{formatCurrencyMXN(breakdown.iva)}</span>
                  </div>
                )}
                {breakdown.isrRetention > 0 && (
                  <div className="flex justify-between text-rose-700">
                    <span>Ret. ISR:</span>
                    <span>-{formatCurrencyMXN(breakdown.isrRetention)}</span>
                  </div>
                )}
                {breakdown.ivaRetention > 0 && (
                  <div className="flex justify-between text-rose-700">
                    <span>Ret. IVA:</span>
                    <span>-{formatCurrencyMXN(breakdown.ivaRetention)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1 border-t border-slate-200 font-bold text-[#0B243E] text-sm">
                  <span>Pago neto mensual:</span>
                  <span>{formatCurrencyMXN(breakdown.totalNet)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Meses depósito</label>
                  <input
                    type="number"
                    min={0}
                    max={6}
                    value={draft.depositMonths}
                    onChange={(e) => {
                      const m = Math.max(0, Number(e.target.value) || 0);
                      patchDraft({ depositMonths: m, depositAmount: Math.round(draft.monthlyRent * m) });
                    }}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Monto depósito</label>
                  <input
                    type="number"
                    min={0}
                    value={draft.depositAmount}
                    onChange={(e) => patchDraft({ depositAmount: Math.max(0, Number(e.target.value) || 0) })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Aumento anual (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={draft.annualIncreasePct}
                    onChange={(e) => patchDraft({ annualIncreasePct: Math.max(0, Number(e.target.value) || 0) })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Día de pago</label>
                  <input
                    type="number"
                    min={1}
                    max={28}
                    value={draft.paymentDay}
                    onChange={(e) => patchDraft({ paymentDay: Math.min(28, Math.max(1, Number(e.target.value) || 1)) })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Inicio vigencia</label>
                  <input
                    type="date"
                    value={draft.startDate}
                    onChange={(e) => {
                      const start = e.target.value;
                      patchDraft({ startDate: start, endDate: addMonthsToYmd(start, draft.durationMonths || 12) });
                    }}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Duración (meses)</label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={draft.durationMonths}
                    onChange={(e) => {
                      const m = Math.max(1, Number(e.target.value) || 12);
                      patchDraft({ durationMonths: m, endDate: addMonthsToYmd(draft.startDate, m) });
                    }}
                    className={inputCls}
                  />
                </div>
                <div className="col-span-2">
                  <label className={labelCls}>Fin vigencia (calculado)</label>
                  <input
                    type="date"
                    value={draft.endDate}
                    onChange={(e) => patchDraft({ endDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            {/* Datos bancarios */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">Pago y Trazabilidad Bancaria</h3>
              <div>
                <label className={labelCls}>Método de pago</label>
                <select
                  value={draft.paymentMethod}
                  onChange={(e) =>
                    patchDraft({ paymentMethod: e.target.value as LeaseContractData['paymentMethod'] })
                  }
                  className={inputCls}
                >
                  <option value="transferencia">Transferencia SPEI (Recomendado LNED)</option>
                  <option value="deposito_bancario">Depósito bancario</option>
                  <option value="cheque">Cheque nominativo</option>
                  <option value="efectivo">Efectivo (no recomendado)</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Banco</label>
                <input
                  type="text"
                  value={draft.bankName}
                  onChange={(e) => patchDraft({ bankName: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Titular</label>
                <input
                  type="text"
                  value={draft.bankHolder}
                  onChange={(e) => patchDraft({ bankHolder: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>CLABE (18 dígitos)</label>
                <input
                  type="text"
                  value={draft.bankClabe}
                  onChange={(e) => patchDraft({ bankClabe: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>

            {/* Blindaje legal y penalidades */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Blindaje Legal y Penalidades</h3>
              <div>
                <label className={labelCls}>Método de Fecha Cierta (LNED Art. 15)</label>
                <select
                  value={draft.fechaCiertaMethod}
                  onChange={(e) => patchDraft({ fechaCiertaMethod: e.target.value as FechaCiertaMethod })}
                  className={inputCls}
                >
                  {(Object.keys(FECHA_CIERTA_LABELS) as FechaCiertaMethod[]).map((k) => (
                    <option key={k} value={k}>
                      {FECHA_CIERTA_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Modo mora</label>
                  <select
                    value={draft.lateFeeMode}
                    onChange={(e) => patchDraft({ lateFeeMode: e.target.value as 'diario' | 'mensual_fijo' })}
                    className={inputCls}
                  >
                    <option value="diario">% diario</option>
                    <option value="mensual_fijo">% mensual</option>
                  </select>
                </div>
                {draft.lateFeeMode === 'diario' ? (
                  <div>
                    <label className={labelCls}>% mora diaria</label>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      step={0.1}
                      value={draft.lateFeeDailyPct}
                      onChange={(e) => patchDraft({ lateFeeDailyPct: Math.max(0, Number(e.target.value) || 0) })}
                      className={inputCls}
                    />
                  </div>
                ) : (
                  <div>
                    <label className={labelCls}>% mora mensual</label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      step={0.5}
                      value={draft.lateFeeMonthlyPct}
                      onChange={(e) => patchDraft({ lateFeeMonthlyPct: Math.max(0, Number(e.target.value) || 0) })}
                      className={inputCls}
                    />
                  </div>
                )}
                <div>
                  <label className={labelCls}>Pena term. anticip. (meses)</label>
                  <input
                    type="number"
                    min={0}
                    max={6}
                    value={draft.earlyTerminationMonths}
                    onChange={(e) => patchDraft({ earlyTerminationMonths: Math.max(0, Number(e.target.value) || 0) })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Días de preaviso</label>
                  <input
                    type="number"
                    min={15}
                    max={90}
                    value={draft.noticeDays}
                    onChange={(e) => patchDraft({ noticeDays: Math.max(15, Number(e.target.value) || 30) })}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.useCemascCoahuila}
                    onChange={(e) => patchDraft({ useCemascCoahuila: e.target.checked })}
                  />
                  <span>Incluir convenio CEMASC (ejecución rápida)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.issuePromissoryNotes}
                    onChange={(e) => patchDraft({ issuePromissoryNotes: e.target.checked })}
                  />
                  <span>Incluir pagarés seriados (Anexo B)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.requireInsurance}
                    onChange={(e) => patchDraft({ requireInsurance: e.target.checked })}
                  />
                  <span>Exigir póliza de seguro de daños/RC</span>
                </label>
              </div>

              {draft.requireInsurance && (
                <div>
                  <label className={labelCls}>Suma asegurada mínima (MXN)</label>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={draft.insuranceCoverageAmount}
                    onChange={(e) => patchDraft({ insuranceCoverageAmount: Math.max(0, Number(e.target.value) || 0) })}
                    className={inputCls}
                  />
                </div>
              )}

              <div>
                <label className={labelCls}>Jurisdicción (tribunales)</label>
                <input
                  type="text"
                  value={draft.jurisdictionCity}
                  onChange={(e) => patchDraft({ jurisdictionCity: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: EDITOR COMPLETO DE CLÁUSULAS                               */}
      {/* ================================================================= */}
      {tab === 'clauses' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h3 className="text-sm font-bold text-slate-900">
                Editor Total de Cláusulas ({activeClauses.length} activas de {draft.clauses.length})
              </h3>
              <p className="text-xs text-slate-500">
                Puedes modificar cualquier palabra, activar/desactivar, reordenar o agregar nuevas cláusulas. La numeración (Primera, Segunda…) se actualiza sola.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer px-2.5 py-1.5 rounded-lg border border-slate-200">
                <input
                  type="checkbox"
                  checked={clausePreviewResolved}
                  onChange={(e) => setClausePreviewResolved(e.target.checked)}
                />
                <span>Ver texto final abajo</span>
              </label>
              <button
                type="button"
                onClick={handleAddCustomClause}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B243E] text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>Agregar cláusula</span>
              </button>
              <button
                type="button"
                onClick={handleResetClauses}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restablecer plantilla</span>
              </button>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3">
            <p className="text-[11px] font-bold text-slate-600 mb-1.5">
              Variables automáticas disponibles (se reemplazan con los datos del formulario):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {VARIABLE_CHIPS.map((chip) => (
                <code
                  key={chip}
                  className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-[#0B243E]"
                >
                  {chip}
                </code>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {draft.clauses.map((clause, idx) => {
              const activeIdx = draft.clauses.slice(0, idx + 1).filter((c) => c.enabled).length - 1;
              return (
                <div
                  key={clause.id}
                  className={`bg-white rounded-2xl border p-4 shadow-sm space-y-2.5 ${
                    clause.enabled ? 'border-slate-200' : 'border-dashed border-slate-300 opacity-65'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={clause.enabled}
                        onChange={(e) => handleUpdateClause(clause.id, { enabled: e.target.checked })}
                        className="shrink-0"
                        title="Incluir en el contrato"
                      />
                      <span className="text-xs font-bold uppercase text-[#0B243E] shrink-0">
                        {clause.enabled ? `${getClauseOrdinal(activeIdx)}.-` : 'Omitida'}
                      </span>
                      <input
                        type="text"
                        value={clause.title}
                        onChange={(e) => handleUpdateClause(clause.id, { title: e.target.value })}
                        className="flex-1 min-w-0 px-2.5 py-1 rounded-lg border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#0B243E]"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {CATEGORY_LABELS[clause.category] || 'General'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleMoveClause(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                        title="Subir"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveClause(idx, 1)}
                        disabled={idx === draft.clauses.length - 1}
                        className="p-1 rounded border border-slate-200 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                        title="Bajar"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteClause(clause.id)}
                        className="p-1 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Eliminar cláusula"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={4}
                    value={clause.body}
                    onChange={(e) => handleUpdateClause(clause.id, { body: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0B243E]/20"
                  />

                  {clausePreviewResolved && clause.enabled && (
                    <div className="bg-slate-50 rounded-lg border border-slate-200 p-3 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                        Texto final con datos aplicados:
                      </span>
                      {resolveClauseText(clause.body, draft)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
            <label className={labelCls}>Estipulaciones / notas adicionales al final del contrato (opcional)</label>
            <textarea
              rows={3}
              value={draft.extraNotes}
              onChange={(e) => patchDraft({ extraNotes: e.target.value })}
              placeholder="Ej. El arrendatario podrá colocar un anuncio luminoso en fachada previo permiso municipal..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: INVENTARIO AUTOMATIZADO (ANEXO A)                          */}
      {/* ================================================================= */}
      {tab === 'inventory' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Anexo A: Inventario y Acta de Entrega-Recepción
              </h3>
              <p className="text-xs text-slate-500">
                Todo lo que incluyas aquí se imprime automáticamente como tabla firmable al final del contrato.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleApplyInventoryPreset('casa_habitacion')}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Plantilla Casa
              </button>
              <button
                type="button"
                onClick={() => handleApplyInventoryPreset('local_comercial')}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
              >
                Plantilla Local
              </button>
              <button
                type="button"
                onClick={() => handleApplyInventoryPreset('restaurante')}
                className="px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold cursor-pointer"
              >
                Plantilla Restaurante
              </button>
              <button
                type="button"
                onClick={handleAddInventoryItem}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B243E] text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>Agregar partida</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[#0B243E] text-white text-left">
                  <th className="p-2 rounded-tl-lg">Área</th>
                  <th className="p-2">Bien / Concepto</th>
                  <th className="p-2 w-16">Cant.</th>
                  <th className="p-2 w-28">Estado</th>
                  <th className="p-2 w-28">Valor unit. ($)</th>
                  <th className="p-2">Observaciones</th>
                  <th className="p-2 rounded-tr-lg w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {draft.inventory.map((it) => (
                  <tr key={it.id} className="hover:bg-slate-50">
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={it.area}
                        onChange={(e) => handleUpdateInventory(it.id, { area: e.target.value })}
                        placeholder="Cocina / Baño"
                        className="w-full px-2 py-1 rounded border border-slate-200 text-xs"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={it.item}
                        onChange={(e) => handleUpdateInventory(it.id, { item: e.target.value })}
                        placeholder="Descripción del bien o accesorio"
                        className="w-full px-2 py-1 rounded border border-slate-200 text-xs"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="number"
                        min={1}
                        value={it.quantity}
                        onChange={(e) => handleUpdateInventory(it.id, { quantity: Math.max(1, Number(e.target.value) || 1) })}
                        className="w-full px-2 py-1 rounded border border-slate-200 text-xs text-center"
                      />
                    </td>
                    <td className="p-1.5">
                      <select
                        value={it.condition}
                        onChange={(e) =>
                          handleUpdateInventory(it.id, { condition: e.target.value as InventoryCondition })
                        }
                        className="w-full px-2 py-1 rounded border border-slate-200 text-xs bg-white"
                      >
                        <option value="Excelente">Excelente</option>
                        <option value="Bueno">Bueno</option>
                        <option value="Regular">Regular</option>
                        <option value="Con detalle">Con detalle</option>
                      </select>
                    </td>
                    <td className="p-1.5">
                      <input
                        type="number"
                        min={0}
                        value={it.estimatedValue}
                        onChange={(e) =>
                          handleUpdateInventory(it.id, { estimatedValue: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className="w-full px-2 py-1 rounded border border-slate-200 text-xs text-right"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={it.notes}
                        onChange={(e) => handleUpdateInventory(it.id, { notes: e.target.value })}
                        placeholder="Llaves, lectura, etc."
                        className="w-full px-2 py-1 rounded border border-slate-200 text-xs"
                      />
                    </td>
                    <td className="p-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleDeleteInventory(it.id)}
                        className="p-1 rounded text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-200 text-sm">
            <span className="text-slate-600 text-xs">
              Tip: Toma fotografías con fecha de cada área y medidor (CFE / agua / gas) el día de la firma.
            </span>
            <span className="font-bold text-[#0B243E]">
              Valor estimado total: {formatCurrencyMXN(inventoryTotal)}
            </span>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 5: VISTA PREVIA Y EXPORTACIÓN PDF / WORD                      */}
      {/* ================================================================= */}
      {tab === 'preview' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includePagaresInPdf}
                onChange={(e) => setIncludePagaresInPdf(e.target.checked)}
              />
              <span>Incluir Anexo B (Pagaré modelo seriado) en PDF</span>
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B243E] text-white text-xs font-bold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-amber-400" />
                <span>Guardar en nube</span>
              </button>
              <button
                type="button"
                onClick={() => exportLeaseContractPdf(draft, includePagaresInPdf)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar PDF listo para firmar</span>
              </button>
              <button
                type="button"
                onClick={() => exportLeaseContractWordDoc(draft)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-900 text-xs font-bold cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Descargar Word (.doc)</span>
              </button>
            </div>
          </div>

          {/* Paper preview */}
          <div className="bg-white rounded-2xl border border-slate-300 shadow-md max-w-4xl mx-auto p-6 sm:p-10 text-slate-900 space-y-4 leading-relaxed">
            <div className="border-t-4 border-[#0B243E] pt-4 text-center space-y-1">
              <h1 className="text-lg sm:text-xl font-bold text-[#0B243E]">{previewIntro.title}</h1>
              <p className="text-xs text-slate-500">{previewIntro.subtitle}</p>
            </div>

            <p className="text-xs sm:text-sm text-justify">{previewIntro.preamble}</p>

            <h2 className="text-center font-bold tracking-[0.2em] text-sm text-[#0B243E] pt-2">
              DECLARACIONES
            </h2>
            <div className="text-xs sm:text-sm space-y-2 text-justify">
              <p className="font-bold text-[#0B243E]">I. Declara “EL ARRENDADOR”:</p>
              {previewIntro.declarationsLandlord.map((d, i) => (
                <p key={i} className="pl-3">{d}</p>
              ))}
              <p className="font-bold text-[#0B243E] pt-1">II. Declara “EL ARRENDATARIO”:</p>
              {previewIntro.declarationsTenant.map((d, i) => (
                <p key={i} className="pl-3">{d}</p>
              ))}
              {previewIntro.declarationsGuarantor.length > 0 && (
                <>
                  <p className="font-bold text-[#0B243E] pt-1">III. Declara “EL FIADOR / AVAL SOLIDARIO”:</p>
                  {previewIntro.declarationsGuarantor.map((d, i) => (
                    <p key={i} className="pl-3">{d}</p>
                  ))}
                </>
              )}
            </div>

            <h2 className="text-center font-bold tracking-[0.2em] text-sm text-[#0B243E] pt-3">
              CLÁUSULAS
            </h2>
            <div className="text-xs sm:text-sm space-y-3 text-justify">
              {activeClauses.map((clause, idx) => (
                <div key={clause.id} className="space-y-1">
                  <p className="font-bold text-[#0B243E]">
                    {getClauseOrdinal(idx).toUpperCase()}.- {clause.title.toUpperCase()}.
                  </p>
                  {resolveClauseText(clause.body, draft)
                    .split('\n')
                    .filter((l) => l.trim())
                    .map((line, li) => (
                      <p key={li}>{line.trim()}</p>
                    ))}
                </div>
              ))}
              {draft.extraNotes.trim() && (
                <div className="space-y-1">
                  <p className="font-bold text-[#0B243E]">ESTIPULACIONES ADICIONALES.</p>
                  <p>{draft.extraNotes.trim()}</p>
                </div>
              )}
            </div>

            <p className="text-xs sm:text-sm italic pt-4">
              Leído el presente contrato y enteradas las partes de su alcance y fuerza legal, lo firman por duplicado en {draft.city}, {draft.state}, el día {formatSpanishDateLong(draft.signDate)}.
            </p>

            {/* Signatures */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-10 text-center text-xs">
              <div>
                <div className="border-t border-slate-500 pt-1.5 font-bold text-[#0B243E]">EL ARRENDADOR</div>
                <div>{draft.landlordName || '_______________________'}</div>
              </div>
              <div>
                <div className="border-t border-slate-500 pt-1.5 font-bold text-[#0B243E]">EL ARRENDATARIO</div>
                <div>{draft.tenantName || '_______________________'}</div>
              </div>
              {draft.hasGuarantor && (
                <div className="sm:col-span-2 max-w-xs mx-auto w-full pt-4">
                  <div className="border-t border-slate-500 pt-1.5 font-bold text-[#0B243E]">
                    EL FIADOR / AVAL SOLIDARIO
                  </div>
                  <div>{draft.guarantorName || '_______________________'}</div>
                </div>
              )}
              <div>
                <div className="border-t border-slate-500 pt-1.5 font-bold text-[#0B243E]">TESTIGO 1</div>
                <div>{draft.witness1Name || '_______________________'}</div>
              </div>
              <div>
                <div className="border-t border-slate-500 pt-1.5 font-bold text-[#0B243E]">TESTIGO 2</div>
                <div>{draft.witness2Name || '_______________________'}</div>
              </div>
            </div>

            {/* Anexo A preview */}
            <div className="pt-8 mt-8 border-t-2 border-dashed border-slate-300 space-y-3">
              <div className="text-center">
                <h3 className="font-bold text-[#0B243E] text-sm">
                  ANEXO A: INVENTARIO Y ACTA DE ENTREGA-RECEPCIÓN
                </h3>
                <p className="text-xs text-slate-500">{getFullPropertyAddress(draft)}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse border border-slate-300">
                  <thead>
                    <tr className="bg-[#0B243E] text-white">
                      <th className="p-1.5 text-left">Área</th>
                      <th className="p-1.5 text-left">Bien</th>
                      <th className="p-1.5">Cant.</th>
                      <th className="p-1.5">Estado</th>
                      <th className="p-1.5 text-right">Valor</th>
                      <th className="p-1.5 text-left">Notas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {draft.inventory.map((it) => (
                      <tr key={it.id} className="border-t border-slate-200">
                        <td className="p-1.5">{it.area}</td>
                        <td className="p-1.5">{it.item}</td>
                        <td className="p-1.5 text-center">{it.quantity}</td>
                        <td className="p-1.5 text-center">{it.condition}</td>
                        <td className="p-1.5 text-right">
                          {it.estimatedValue > 0 ? formatCurrencyMXN(it.quantity * it.estimatedValue) : '—'}
                        </td>
                        <td className="p-1.5">{it.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-right text-xs font-bold text-[#0B243E]">
                Valor estimado total: {formatCurrencyMXN(inventoryTotal)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 6: DICTAMEN LEGAL DE TU PDF ADJUNTO                           */}
      {/* ================================================================= */}
      {tab === 'audit' && (
        <div className="space-y-4">
          <div className="bg-[#0B243E] text-white rounded-2xl p-5 space-y-2">
            <h3 className="text-base font-bold flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-amber-400" />
              Revisión Jurídica de tu PDF (`CONTRATO_RESTAURANT`) · Coahuila y Federal
            </h3>
            <p className="text-xs text-sky-100 leading-relaxed">
              Revisamos línea por línea las 2 páginas de tu contrato actual frente al <strong>Código Civil y Procesal Civil de Coahuila</strong>, la <strong>Ley Nacional de Extinción de Dominio (Art. 15)</strong>, la <strong>Ley de Medios Alternos de Coahuila (CEMASC)</strong>, la <strong>Ley del IVA (Art. 20 fr. II)</strong> y la <strong>Constitución (Arts. 14, 16 y 17)</strong>. Esta revisión es informativa y preventiva; para inmuebles de alto valor conviene validar y ratificar firmas ante Notario o CEMASC en Coahuila.
            </p>
          </div>

          <div className="space-y-3">
            {auditFindings.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border ${SEVERITY_STYLES[item.severity]}`}
                  >
                    {SEVERITY_LABELS[item.severity]}
                  </span>
                  <span className="text-xs font-bold text-slate-500">{item.clauseRef}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">{item.issueTitle}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                  <div className="bg-rose-50/70 border border-rose-200 rounded-lg p-3 space-y-1">
                    <p className="font-bold text-rose-900">Qué encontramos en tu PDF:</p>
                    <p className="text-rose-900 leading-relaxed">{item.foundInPdf}</p>
                    <p className="text-[11px] text-rose-700 pt-1">
                      <strong>Fundamento:</strong> {item.legalBasis}
                    </p>
                  </div>
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3 space-y-1">
                    <p className="font-bold text-emerald-900">Cómo quedó resuelto aquí:</p>
                    <p className="text-emerald-900 leading-relaxed">{item.solutionApplied}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
