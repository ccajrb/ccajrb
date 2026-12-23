import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  Banknote,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  Globe,
  History,
  Lock,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  CashExpenseItem,
  CortePeriodType,
  DEFAULT_EXPENSE_METHODS,
  EXPENSE_CATEGORIES,
  MXN_DENOMINATIONS,
  ParsedPaymentsFile,
  PaymentRecord,
  buildCorteSummary,
  formatDateShortEs,
  formatMxnExact,
  getBucketMeta,
  listAvailablePeriods,
  parseExpensesFile,
  parsePaymentsFile,
  roundMoney,
} from '../utils/cortesCajaParser';
import {
  ArqueoCountEntry,
  SavedCashCut,
  createCashExpense,
  deleteCashExpense,
  deleteSavedCashCut,
  fetchCashCutRecords,
  listCashExpenses,
  listSavedCashCuts,
  saveCashCut,
  updateCashExpense,
} from '../utils/cortesCajaService';
import { exportCorteCajaExcel, exportCorteCajaPdf } from '../utils/cortesCajaExport';
import { CobranzaCampus, CobranzaCashier } from '../utils/cobranzaFirebaseService';

interface CortesCajaTabProps {
  authReady: boolean;
  isSignedIn: boolean;
  isAdmin: boolean;
  staffLabel: string;
  cashiersCatalog: CobranzaCashier[];
  onRequestAuth: (reason: string) => void;
  onShowToast: (msg: string) => void;
}

type SubTab = 'arqueo' | 'cajeras' | 'egresos' | 'movimientos' | 'historial';
type MovView = 'activos' | 'conceptos' | 'cancelados' | 'global';

const PERIOD_LABELS: Record<CortePeriodType, string> = {
  diario: 'Diario',
  semanal: 'Semanal',
  mensual: 'Mensual',
  anual: 'Anual',
  rango: 'Rango',
};

const EMPTY_EXPENSE_FORM = {
  expenseDate: new Date().toISOString().slice(0, 10),
  concept: '',
  category: EXPENSE_CATEGORIES[0],
  paymentMethod: 'CAJA::EFECTIVO',
  amount: '',
  cashierName: '',
  recipient: '',
  folioRef: '',
  campus: 'ambos' as CobranzaCampus,
  notes: '',
};

export const CortesCajaTab: React.FC<CortesCajaTabProps> = ({
  authReady,
  isSignedIn,
  isAdmin,
  staffLabel,
  cashiersCatalog,
  onRequestAuth,
  onShowToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const expFileInputRef = useRef<HTMLInputElement | null>(null);

  const [subTab, setSubTab] = useState<SubTab>('arqueo');
  const [movView, setMovView] = useState<MovView>('activos');
  const [isDragging, setIsDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState('');

  // Loaded data
  const [parsedFile, setParsedFile] = useState<ParsedPaymentsFile | null>(null);
  const [records, setRecords] = useState<PaymentRecord[]>([]);
  const [expenses, setExpenses] = useState<CashExpenseItem[]>([]);
  const [savedCuts, setSavedCuts] = useState<SavedCashCut[]>([]);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudError, setCloudError] = useState('');

  // Filters
  const [periodType, setPeriodType] = useState<CortePeriodType>('rango');
  const [selectedPeriodKey, setSelectedPeriodKey] = useState<string>('');
  const [customFrom, setCustomFrom] = useState<string>('');
  const [customTo, setCustomTo] = useState<string>('');
  const [scopeType, setScopeType] = useState<'general' | 'cajera'>('general');
  const [cashierFilter, setCashierFilter] = useState<string>('TODAS');
  const [formatFilter, setFormatFilter] = useState<string>('TODOS');
  const [bucketFilter, setBucketFilter] = useState<string>('TODAS');
  const [includeGlobalInvoice, setIncludeGlobalInvoice] = useState<boolean>(false);
  const [movSearch, setMovSearch] = useState<string>('');
  const [showAllExpenses, setShowAllExpenses] = useState<boolean>(false);

  // Arqueo state
  const [physicalByBucket, setPhysicalByBucket] = useState<Record<string, string>>({});
  const [bucketNotes, setBucketNotes] = useState<Record<string, string>>({});
  const [cashierPhysical, setCashierPhysical] = useState<Record<string, string>>({});
  const [showDenomCounter, setShowDenomCounter] = useState<boolean>(true);
  const [denominations, setDenominations] = useState<Record<string, number>>({});
  const [autoApplyDenoms, setAutoApplyDenoms] = useState<boolean>(true);
  const [cutTitle, setCutTitle] = useState<string>('');
  const [cutNotes, setCutNotes] = useState<string>('');
  const [cutCampus, setCutCampus] = useState<CobranzaCampus>('ambos');
  const [savingCut, setSavingCut] = useState<boolean>(false);

  // Expense form state
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);
  const [expenseForm, setExpenseForm] = useState(EMPTY_EXPENSE_FORM);
  const [savingExpense, setSavingExpense] = useState<boolean>(false);
  const [importingExpenses, setImportingExpenses] = useState<boolean>(false);

  // Load expenses & saved cuts ONLY for verified Admin
  const loadAdminCloudData = async () => {
    if (!isAdmin) return;
    setCloudLoading(true);
    setCloudError('');
    try {
      const [expList, cutList] = await Promise.all([listCashExpenses(), listSavedCashCuts()]);
      setExpenses(expList);
      setSavedCuts(cutList);
    } catch (err) {
      setCloudError(
        err instanceof Error ? err.message : 'No se pudieron cargar los datos de Cortes de Caja.'
      );
    } finally {
      setCloudLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminCloudData();
    } else if (!isAdmin) {
      setExpenses([]);
      setSavedCuts([]);
    }
  }, [authReady, isAdmin]);

  // Available periods based on loaded records + expenses
  const periodOptions = useMemo(
    () => listAvailablePeriods(records, expenses, periodType),
    [records, expenses, periodType]
  );

  // Keep selectedPeriodKey / custom dates synced when options change
  useEffect(() => {
    if (periodType === 'rango') {
      if (parsedFile && !customFrom && !customTo) {
        setCustomFrom(parsedFile.minDate);
        setCustomTo(parsedFile.maxDate);
      }
      return;
    }
    if (periodOptions.length > 0 && !periodOptions.some((o) => o.key === selectedPeriodKey)) {
      setSelectedPeriodKey(periodOptions[0].key);
    }
  }, [periodType, periodOptions, selectedPeriodKey, parsedFile, customFrom, customTo]);

  const activeRange = useMemo(() => {
    if (periodType === 'rango') {
      const f = customFrom || parsedFile?.minDate || '';
      const t = customTo || parsedFile?.maxDate || f;
      const lbl =
        f && t
          ? f === t
            ? formatDateShortEs(f)
            : `${formatDateShortEs(f)} al ${formatDateShortEs(t)}`
          : 'Sin fechas';
      return { key: `${f || 'all'}_${t || 'all'}`, label: lbl, dateFrom: f, dateTo: t };
    }
    if (selectedPeriodKey === 'TODOS') {
      const dates = records.map((r) => r.dateIso).filter(Boolean).sort();
      const f = dates[0] || '';
      const t = dates[dates.length - 1] || '';
      return { key: 'TODOS', label: 'Todos los periodos', dateFrom: f, dateTo: t };
    }
    const found = periodOptions.find((o) => o.key === selectedPeriodKey);
    if (found) {
      return { key: found.key, label: found.label, dateFrom: found.dateFrom, dateTo: found.dateTo };
    }
    return { key: 'all', label: 'Sin periodo', dateFrom: '', dateTo: '' };
  }, [periodType, selectedPeriodKey, periodOptions, customFrom, customTo, parsedFile, records]);

  // All cashiers list (from loaded file + catalog)
  const allCashiers = useMemo(() => {
    const s = new Set<string>();
    records.forEach((r) => s.add(r.usuario));
    expenses.forEach((e) => {
      if (e.cashierName) s.add(e.cashierName.toUpperCase());
    });
    cashiersCatalog.forEach((c) => {
      if (c.name) s.add(c.name.trim().toUpperCase());
    });
    return Array.from(s).sort((a, b) => a.localeCompare(b, 'es'));
  }, [records, expenses, cashiersCatalog]);

  const allFormats = useMemo(
    () => Array.from(new Set(records.map((r) => r.formato))).sort((a, b) => a.localeCompare(b, 'es')),
    [records]
  );

  const allBuckets = useMemo(() => {
    const map = new Map<string, string>();
    DEFAULT_EXPENSE_METHODS.forEach((m) => map.set(m.bucketKey, m.label));
    records.forEach((r) => map.set(r.bucketKey, r.bucketLabel));
    expenses.forEach((e) => {
      const meta = getBucketMeta(e.paymentMethod);
      map.set(meta.bucketKey, meta.label);
    });
    return Array.from(map.entries()).map(([bucketKey, label]) => ({ bucketKey, label }));
  }, [records, expenses]);

  // Main summary calculation
  const effectiveCashierFilter = scopeType === 'cajera' ? cashierFilter : 'TODAS';
  const summary = useMemo(
    () =>
      buildCorteSummary({
        records,
        expenses,
        dateFrom: activeRange.dateFrom,
        dateTo: activeRange.dateTo,
        includeGlobalInvoice,
        cashierFilter: effectiveCashierFilter,
        formatFilter,
        bucketFilter,
      }),
    [
      records,
      expenses,
      activeRange.dateFrom,
      activeRange.dateTo,
      includeGlobalInvoice,
      effectiveCashierFilter,
      formatFilter,
      bucketFilter,
    ]
  );

  // Denomination calculator total
  const denomTotal = useMemo(
    () =>
      roundMoney(
        MXN_DENOMINATIONS.reduce(
          (s, d) => s + (Number(denominations[String(d.value)] || 0) * d.value),
          0
        )
      ),
    [denominations]
  );

  useEffect(() => {
    if (autoApplyDenoms && denomTotal > 0) {
      setPhysicalByBucket((prev) => ({
        ...prev,
        'CAJA::EFECTIVO': denomTotal.toFixed(2),
      }));
    }
  }, [denomTotal, autoApplyDenoms]);

  // Build Arqueo entries for EVERY detected payment method
  const arqueoEntries: ArqueoCountEntry[] = useMemo(() => {
    return summary.buckets.map((b) => {
      const raw = physicalByBucket[b.bucketKey];
      const parsed = raw !== undefined && raw.trim() !== '' ? parseFloat(raw.replace(/[$,\s]/g, '')) : 0;
      const fisico = Number.isFinite(parsed) && parsed >= 0 ? roundMoney(parsed) : 0;
      return {
        bucketKey: b.bucketKey,
        label: b.label,
        isOnline: b.isOnline,
        isPhysicalCash: b.isPhysicalCash,
        ingresos: b.ingresos,
        egresos: b.egresos,
        esperado: b.esperado,
        fisico,
        diferencia: roundMoney(fisico - b.esperado),
        note: bucketNotes[b.bucketKey] || '',
      };
    });
  }, [summary.buckets, physicalByBucket, bucketNotes]);

  const arqueoTotals = useMemo(() => {
    const fisico = roundMoney(arqueoEntries.reduce((s, e) => s + e.fisico, 0));
    const esperado = summary.netoEsperado;
    const diff = roundMoney(fisico - esperado);
    const anyEntered = Object.values(physicalByBucket).some((v) => v && v.trim() !== '');
    const cashEntry = arqueoEntries.find((e) => e.isPhysicalCash);
    return {
      fisico,
      esperado,
      diff,
      anyEntered,
      cashFisico: cashEntry?.fisico || 0,
      cashEsperado: summary.efectivoEsperado,
      cashDiff: roundMoney((cashEntry?.fisico || 0) - summary.efectivoEsperado),
    };
  }, [arqueoEntries, summary.netoEsperado, summary.efectivoEsperado, physicalByBucket]);

  // Auto-generate suggested title
  const effectiveTitle = useMemo(() => {
    if (cutTitle.trim()) return cutTitle.trim();
    const scopeTxt =
      scopeType === 'cajera' && cashierFilter !== 'TODAS' ? `Cajera ${cashierFilter}` : 'General';
    return `Corte ${PERIOD_LABELS[periodType]} ${scopeTxt} · ${activeRange.label}`;
  }, [cutTitle, scopeType, cashierFilter, periodType, activeRange.label]);

  const scopeLabel =
    scopeType === 'cajera' && cashierFilter !== 'TODAS'
      ? `Cajera: ${cashierFilter}`
      : 'Corte General (Todas las cajeras)';

  // Movements search
  const visibleMovements = useMemo(() => {
    const q = movSearch.trim().toLowerCase();
    const list =
      movView === 'cancelados'
        ? summary.cancelledRecords
        : movView === 'global'
        ? summary.globalInvoiceRecords
        : summary.activeRecords;
    if (!q) return list;
    return list.filter(
      (r) =>
        r.folio.toLowerCase().includes(q) ||
        r.nombre.toLowerCase().includes(q) ||
        r.clave.toLowerCase().includes(q) ||
        r.concepto.toLowerCase().includes(q) ||
        r.usuario.toLowerCase().includes(q) ||
        r.referencia.toLowerCase().includes(q) ||
        r.formaPago.toLowerCase().includes(q) ||
        r.gradoGrupo.toLowerCase().includes(q)
    );
  }, [summary, movView, movSearch]);

  // Handlers
  const handlePaymentsFile = async (file: File) => {
    setParsing(true);
    setParseError('');
    try {
      const parsed = await parsePaymentsFile(file);
      setParsedFile(parsed);
      setRecords(parsed.records);
      setPeriodType('rango');
      setCustomFrom(parsed.minDate);
      setCustomTo(parsed.maxDate);
      setSelectedPeriodKey('');
      setScopeType('general');
      setCashierFilter('TODAS');
      setFormatFilter('TODOS');
      setBucketFilter('TODAS');
      setIncludeGlobalInvoice(false);
      setPhysicalByBucket({});
      setCashierPhysical({});
      setDenominations({});
      setCutTitle('');
      onShowToast(
        `Archivo cargado: ${parsed.records.length} movimientos (${parsed.encodingUsed})`
      );
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'No se pudo leer el archivo de pagos.');
    } finally {
      setParsing(false);
    }
  };

  const handleEqualizeBucket = (bucketKey: string, esperado: number) => {
    if (bucketKey === 'CAJA::EFECTIVO') setAutoApplyDenoms(false);
    setPhysicalByBucket((prev) => ({ ...prev, [bucketKey]: Math.max(0, esperado).toFixed(2) }));
  };

  const handleEqualizeAllDigital = () => {
    const next = { ...physicalByBucket };
    summary.buckets.forEach((b) => {
      if (!b.isPhysicalCash) {
        next[b.bucketKey] = Math.max(0, b.esperado).toFixed(2);
      }
    });
    setPhysicalByBucket(next);
    onShowToast('Formas de pago digitales igualadas al sistema para verificación.');
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(String(expenseForm.amount).replace(/[$,\s]/g, ''));
    if (!expenseForm.concept.trim() || !(amount > 0)) {
      onShowToast('Captura concepto y un monto válido mayor a $0.00.');
      return;
    }
    setSavingExpense(true);
    try {
      if (editingExpenseId) {
        await updateCashExpense(editingExpenseId, {
          ...expenseForm,
          amount,
        });
        setExpenses((prev) =>
          prev.map((it) =>
            it.id === editingExpenseId
              ? {
                  ...it,
                  ...expenseForm,
                  amount: roundMoney(amount),
                  cashierName: expenseForm.cashierName.trim().toUpperCase(),
                  updatedAt: new Date().toISOString(),
                }
              : it
          )
        );
        onShowToast('Egreso actualizado.');
      } else {
        const created = await createCashExpense({
          ...expenseForm,
          amount,
          createdByName: staffLabel || 'Administrador',
        });
        setExpenses((prev) =>
          [created, ...prev].sort((a, b) => b.expenseDate.localeCompare(a.expenseDate))
        );
        onShowToast('Egreso registrado y descontado del corte.');
      }
      setEditingExpenseId(null);
      setExpenseForm({ ...EMPTY_EXPENSE_FORM, expenseDate: expenseForm.expenseDate });
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Error al guardar egreso.');
    } finally {
      setSavingExpense(false);
    }
  };

  const handleEditExpense = (exp: CashExpenseItem) => {
    setEditingExpenseId(exp.id);
    setExpenseForm({
      expenseDate: exp.expenseDate,
      concept: exp.concept,
      category: exp.category,
      paymentMethod: exp.paymentMethod,
      amount: String(exp.amount),
      cashierName: exp.cashierName,
      recipient: exp.recipient,
      folioRef: exp.folioRef,
      campus: exp.campus,
      notes: exp.notes,
    });
    setSubTab('egresos');
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      await deleteCashExpense(id);
      setExpenses((prev) => prev.filter((e) => e.id !== id));
      onShowToast('Egreso eliminado.');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'No se pudo eliminar el egreso.');
    }
  };

  const handleImportExpenses = async (file: File) => {
    setImportingExpenses(true);
    try {
      const items = await parseExpensesFile(file);
      const created: CashExpenseItem[] = [];
      for (const it of items) {
        const saved = await createCashExpense({
          ...it,
          campus: cutCampus,
          createdByName: staffLabel || 'Administrador',
        });
        created.push(saved);
      }
      setExpenses((prev) =>
        [...created, ...prev].sort((a, b) => b.expenseDate.localeCompare(a.expenseDate))
      );
      onShowToast(`Se importaron ${created.length} egresos correctamente.`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'Error al importar archivo de egresos.');
    } finally {
      setImportingExpenses(false);
    }
  };

  const handleSaveCut = async () => {
    if (records.length === 0 && summary.filteredExpenses.length === 0) {
      onShowToast('Carga un archivo de pagos o registra egresos antes de guardar el corte.');
      return;
    }
    const dFrom = activeRange.dateFrom || new Date().toISOString().slice(0, 10);
    const dTo = activeRange.dateTo || dFrom;
    setSavingCut(true);
    try {
      const cashierPhysNum: Record<string, number> = {};
      Object.entries(cashierPhysical).forEach(([k, v]) => {
        const n = parseFloat(String(v).replace(/[$,\s]/g, ''));
        if (Number.isFinite(n) && n >= 0) cashierPhysNum[k] = roundMoney(n);
      });
      const saved = await saveCashCut({
        title: effectiveTitle,
        periodType,
        periodKey: activeRange.key,
        periodLabel: activeRange.label,
        dateFrom: dFrom,
        dateTo: dTo,
        campus: cutCampus,
        scopeType,
        cashierFilter: scopeType === 'cajera' ? cashierFilter : 'TODAS',
        sourceFileName: parsedFile?.fileName || 'Manual',
        includeGlobalInvoice,
        totalRows: summary.totalRows,
        totalFolios: summary.totalFolios,
        cancelledCount: summary.cancelledCount,
        globalInvoiceTotal: summary.globalInvoiceTotal,
        totalIngresos: summary.totalIngresos,
        totalEgresos: summary.totalEgresos,
        totalEsperado: summary.netoEsperado,
        totalFisico: arqueoTotals.fisico,
        diffTotal: arqueoTotals.diff,
        efectivoEsperado: summary.efectivoEsperado,
        efectivoFisico: arqueoTotals.cashFisico,
        openpayTotal: summary.openpayTotal,
        summaryObj: {
          buckets: summary.buckets,
          cashiers: summary.cashiers,
          days: summary.days,
          formats: summary.formats,
        },
        arqueoObj: {
          entries: arqueoEntries,
          denominations,
          cashierPhysicalCash: cashierPhysNum,
        },
        notes: cutNotes,
        recordsToStore: [
          ...summary.activeRecords,
          ...summary.cancelledRecords,
          ...summary.globalInvoiceRecords,
        ],
        createdByName: staffLabel || 'Administrador',
      });
      setSavedCuts((prev) => [saved, ...prev]);
      onShowToast('Corte de caja y arqueo guardados en la nube.');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'No se pudo guardar el corte.');
    } finally {
      setSavingCut(false);
    }
  };

  const handleOpenSavedCut = async (cut: SavedCashCut) => {
    setCloudLoading(true);
    try {
      const loadedRecords = cut.chunkCount > 0 ? await fetchCashCutRecords(cut.id) : [];
      setRecords(loadedRecords);
      setParsedFile({
        fileName: cut.sourceFileName || `${cut.title} (Guardado)`,
        encodingUsed: 'Historial en la nube',
        sheetName: 'Guardado',
        records: loadedRecords,
        minDate: cut.dateFrom,
        maxDate: cut.dateTo,
        detectedMethods: Array.from(new Set(loadedRecords.map((r) => r.bucketKey))),
        detectedCashiers: Array.from(new Set(loadedRecords.map((r) => r.usuario))),
        detectedFormats: Array.from(new Set(loadedRecords.map((r) => r.formato))),
        cancelledCount: cut.cancelledCount,
        globalInvoiceCount: loadedRecords.filter((r) => r.isGlobalInvoice).length,
        globalInvoiceTotal: cut.globalInvoiceTotal,
        skippedHeaderLines: 0,
      });
      setPeriodType('rango');
      setCustomFrom(cut.dateFrom);
      setCustomTo(cut.dateTo);
      setScopeType(cut.scopeType);
      setCashierFilter(cut.cashierFilter || 'TODAS');
      setIncludeGlobalInvoice(cut.includeGlobalInvoice);
      setCutTitle(cut.title);
      setCutNotes(cut.notes);
      setCutCampus(cut.campus);
      try {
        const arq = JSON.parse(cut.arqueoJson) as {
          entries?: ArqueoCountEntry[];
          denominations?: Record<string, number>;
          cashierPhysicalCash?: Record<string, number>;
        };
        const physMap: Record<string, string> = {};
        const noteMap: Record<string, string> = {};
        (arq.entries || []).forEach((e) => {
          physMap[e.bucketKey] = e.fisico > 0 ? e.fisico.toFixed(2) : '';
          if (e.note) noteMap[e.bucketKey] = e.note;
        });
        setAutoApplyDenoms(false);
        setPhysicalByBucket(physMap);
        setBucketNotes(noteMap);
        setDenominations(arq.denominations || {});
        const cPhys: Record<string, string> = {};
        Object.entries(arq.cashierPhysicalCash || {}).forEach(([k, v]) => {
          cPhys[k] = v > 0 ? v.toFixed(2) : '';
        });
        setCashierPhysical(cPhys);
      } catch {
        // ignore JSON parse issues
      }
      setSubTab('arqueo');
      onShowToast(`Corte "${cut.title}" abierto para revisión.`);
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'No se pudo abrir el corte.');
    } finally {
      setCloudLoading(false);
    }
  };

  const handleDeleteCut = async (cut: SavedCashCut) => {
    try {
      await deleteSavedCashCut(cut);
      setSavedCuts((prev) => prev.filter((c) => c.id !== cut.id));
      onShowToast('Corte eliminado del historial.');
    } catch (err) {
      onShowToast(err instanceof Error ? err.message : 'No se pudo eliminar el corte.');
    }
  };

  const handleExportExcel = () => {
    const cashierPhysNum: Record<string, number> = {};
    Object.entries(cashierPhysical).forEach(([k, v]) => {
      const n = parseFloat(String(v).replace(/[$,\s]/g, ''));
      if (Number.isFinite(n) && n >= 0) cashierPhysNum[k] = roundMoney(n);
    });
    exportCorteCajaExcel({
      title: effectiveTitle,
      periodLabel: activeRange.label,
      scopeLabel,
      sourceFileName: parsedFile?.fileName || 'Manual',
      includeGlobalInvoice,
      summary,
      arqueoEntries,
      denominations,
      cashierPhysicalCash: cashierPhysNum,
      notes: cutNotes,
      preparedBy: staffLabel || 'Administrador',
    });
    onShowToast('Excel del corte descargado.');
  };

  const handleExportPdf = () => {
    exportCorteCajaPdf({
      title: effectiveTitle,
      periodLabel: activeRange.label,
      scopeLabel,
      sourceFileName: parsedFile?.fileName || 'Manual',
      includeGlobalInvoice,
      summary,
      arqueoEntries,
      notes: cutNotes,
      preparedBy: staffLabel || 'Administrador',
    });
    onShowToast('PDF horizontal del corte descargado.');
  };

  // Strict Admin Gate
  if (!authReady) {
    return (
      <div className="rounded-2xl border border-[#D6DFE1] bg-white p-12 text-center text-sm text-[#4C6069]">
        Verificando permisos de administrador...
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="max-w-xl mx-auto my-8 rounded-2xl border border-[#D6DFE1] bg-white p-8 text-center shadow-sm space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#0F1F2E] text-white flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-extrabold text-[#0F1F2E]">
            Módulo de Cortes de Caja y Arqueo
          </h2>
          <p className="text-sm text-[#4C6069] leading-relaxed">
            Esta sección contiene información financiera sensible (ingresos, egresos, arqueos de
            efectivo, tarjetas y portal en línea) y está protegida exclusivamente para{' '}
            <strong>usuario y contraseña de Administrador</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onRequestAuth('Inicia sesión con tu cuenta de Administrador para abrir Cortes de Caja.')
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F1F2E] hover:bg-[#1B3349] text-white text-sm font-semibold cursor-pointer transition-colors"
        >
          <Lock className="w-4 h-4" />
          <span>Iniciar sesión como Administrador</span>
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto my-8 rounded-2xl border border-[#F1B6B6] bg-[#FEEEEE] p-8 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-[#9F1239] text-white flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-extrabold text-[#9F1239]">Acceso restringido a Dirección</h2>
        <p className="text-sm text-[#7F1D1D] leading-relaxed">
          Tu sesión actual ({staffLabel || 'Personal'}) no tiene privilegios de{' '}
          <strong>Administrador</strong>. El módulo de Cortes de Caja, Egresos y Arqueos está
          protegido tanto en pantalla como en la base de datos.
        </p>
      </div>
    );
  }

  const expensesForTable = showAllExpenses ? expenses : summary.filteredExpenses;
  const diffBadge = (diff: number, hasValue = true) => {
    if (!hasValue) {
      return (
        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#EEF2F3] text-[#5B6E77]">
          SIN CAPTURAR
        </span>
      );
    }
    if (Math.abs(diff) < 0.01) {
      return (
        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#E6F4F1] text-[#0F766E] border border-[#99D6C9]">
          CUADRA
        </span>
      );
    }
    if (diff > 0) {
      return (
        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
          SOBRANTE
        </span>
      );
    }
    return (
      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#FEEEEE] text-[#9F1239] border border-[#F5C2C7]">
        FALTANTE
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls,.txt"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handlePaymentsFile(f);
          e.target.value = '';
        }}
      />
      <input
        ref={expFileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleImportExpenses(f);
          e.target.value = '';
        }}
      />

      {/* Screen UI (Hidden on Print) */}
      <div className="no-print space-y-5">
        {/* Top Action & Title Card */}
        <div className="rounded-2xl border border-[#D6DFE1] bg-white p-5 shadow-sm space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0F1F2E] text-white text-[10px] font-bold uppercase tracking-wider">
                  <Lock className="w-3 h-3" /> Solo Admin
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#0F766E] font-semibold">
                  Ingresos · Egresos · Arqueo
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F1F2E] tracking-tight">
                Cortes de Caja y Arqueo Comparativo
              </h2>
              <p className="text-xs sm:text-sm text-[#4C6069]">
                Detecta automáticamente todas las formas de pago (efectivo en caja, tarjetas,
                transferencias y portal en línea Openpay), descuenta egresos y compara sistema contra
                lo físico.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={parsing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0F766E] bg-[#E9F5F2] hover:bg-[#D5ECE6] text-[#0F766E] text-xs font-bold cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{parsedFile ? 'Cambiar archivo' : 'Subir corte CSV / Excel'}</span>
              </button>
              <button
                type="button"
                onClick={handleSaveCut}
                disabled={savingCut || (records.length === 0 && summary.filteredExpenses.length === 0)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0B5D56] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingCut ? 'Guardando...' : 'Guardar corte'}</span>
              </button>
              <button
                type="button"
                onClick={handleExportExcel}
                disabled={records.length === 0 && summary.filteredExpenses.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CBD6D8] bg-white hover:bg-[#F3F6F6] disabled:opacity-50 text-[#0F1F2E] text-xs font-semibold cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#0F766E]" />
                <span>Excel</span>
              </button>
              <button
                type="button"
                onClick={handleExportPdf}
                disabled={records.length === 0 && summary.filteredExpenses.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F1F2E] hover:bg-[#1B3349] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>PDF</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                disabled={records.length === 0 && summary.filteredExpenses.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CBD6D8] bg-white hover:bg-[#F3F6F6] disabled:opacity-50 text-[#0F1F2E] text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimir</span>
              </button>
            </div>
          </div>

          {/* Dropzone when no file loaded */}
          {!parsedFile && (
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
                if (f) handlePaymentsFile(f);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-[#0F766E] bg-[#E9F5F2]'
                  : 'border-[#B9C8CB] bg-[#F8FAFA] hover:border-[#0F766E] hover:bg-[#F1F8F6]'
              }`}
            >
              <Upload className="w-8 h-8 text-[#0F766E] mx-auto mb-2" />
              <p className="text-sm font-bold text-[#0F1F2E]">
                Arrastra aquí tu archivo &ldquo;Lista de Pagos&rdquo; (.csv, .xlsx o .xls)
              </p>
              <p className="text-xs text-[#4C6069] mt-1">
                Acepta exportaciones con acentos Windows-1252, fila de título, montos con comas,
                múltiples cajeras, Openpay / Pagos en Línea, cancelados y factura global.
              </p>
            </div>
          )}

          {parseError && (
            <div className="rounded-xl border border-[#F1B6B6] bg-[#FEEEEE] px-4 py-2.5 text-xs text-[#9F1239] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {cloudError && (
            <div className="rounded-xl border border-[#F1B6B6] bg-[#FEEEEE] px-4 py-2.5 text-xs text-[#9F1239] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{cloudError}</span>
            </div>
          )}

          {/* File Loaded Info + Global Invoice Toggle */}
          {parsedFile && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE5E7] bg-[#F6F8F8] px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#2A3F49]">
                <span className="font-bold text-[#0F1F2E]">{parsedFile.fileName}</span>
                <span>
                  Rango: <strong>{formatDateShortEs(parsedFile.minDate)}</strong> al{' '}
                  <strong>{formatDateShortEs(parsedFile.maxDate)}</strong>
                </span>
                <span>
                  Codificación: <strong>{parsedFile.encodingUsed}</strong>
                </span>
                <span>
                  Cancelados excluidos:{' '}
                  <strong className="text-[#9F1239]">{parsedFile.cancelledCount}</strong>
                </span>
              </div>

              {parsedFile.globalInvoiceCount > 0 && (
                <label className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border border-[#F2C98A] bg-[#FFF8EB] text-[#92400E] cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={includeGlobalInvoice}
                    onChange={(e) => setIncludeGlobalInvoice(e.target.checked)}
                    className="accent-[#B45309]"
                  />
                  <span>
                    Incluir Factura Global ({formatMxnExact(parsedFile.globalInvoiceTotal)})
                  </span>
                </label>
              )}
            </div>
          )}
        </div>

        {/* Period & Scope Filters */}
        <div className="rounded-2xl border border-[#D6DFE1] bg-white p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#4C6069] mr-1">
              <Calendar className="w-3.5 h-3.5" /> Periodo:
            </span>
            {(['diario', 'semanal', 'mensual', 'anual', 'rango'] as CortePeriodType[]).map((pt) => (
              <button
                key={pt}
                type="button"
                onClick={() => setPeriodType(pt)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  periodType === pt
                    ? 'bg-[#0F1F2E] text-white'
                    : 'bg-[#F0F4F4] text-[#3C505A] hover:bg-[#E1E9EB]'
                }`}
              >
                {PERIOD_LABELS[pt]}
              </button>
            ))}

            <div className="h-5 w-px bg-[#D6DFE1] mx-1 hidden sm:block" />

            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#4C6069]">
              <Users className="w-3.5 h-3.5" /> Vista:
            </span>
            <button
              type="button"
              onClick={() => {
                setScopeType('general');
                setCashierFilter('TODAS');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                scopeType === 'general'
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-[#F0F4F4] text-[#3C505A] hover:bg-[#E1E9EB]'
              }`}
            >
              Corte General
            </button>
            <button
              type="button"
              onClick={() => {
                setScopeType('cajera');
                if (cashierFilter === 'TODAS' && allCashiers.length > 0) {
                  setCashierFilter(allCashiers[0]);
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                scopeType === 'cajera'
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-[#F0F4F4] text-[#3C505A] hover:bg-[#E1E9EB]'
              }`}
            >
              Por Cajera
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {periodType === 'rango' ? (
              <>
                <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
                  <span>Desde</span>
                  <input
                    type="date"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD6D8] bg-white px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                  />
                </label>
                <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
                  <span>Hasta</span>
                  <input
                    type="date"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                    className="w-full rounded-lg border border-[#CBD6D8] bg-white px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                  />
                </label>
              </>
            ) : (
              <label className="text-[11px] font-semibold text-[#4C6069] space-y-1 sm:col-span-2">
                <span>Seleccionar {PERIOD_LABELS[periodType].toLowerCase()}</span>
                <select
                  value={selectedPeriodKey}
                  onChange={(e) => setSelectedPeriodKey(e.target.value)}
                  className="w-full rounded-lg border border-[#CBD6D8] bg-white px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                >
                  <option value="TODOS">Todos los periodos ({records.length} movs)</option>
                  {periodOptions.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label} ({o.count} movs)
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
              <span>Cajera / Usuario</span>
              <select
                value={scopeType === 'cajera' ? cashierFilter : 'TODAS'}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'TODAS') {
                    setScopeType('general');
                    setCashierFilter('TODAS');
                  } else {
                    setScopeType('cajera');
                    setCashierFilter(val);
                  }
                }}
                className="w-full rounded-lg border border-[#CBD6D8] bg-white px-2.5 py-1.5 text-xs text-[#0F1F2E]"
              >
                <option value="TODAS">Todas las cajeras</option>
                {allCashiers.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
              <span>Forma de pago</span>
              <select
                value={bucketFilter}
                onChange={(e) => setBucketFilter(e.target.value)}
                className="w-full rounded-lg border border-[#CBD6D8] bg-white px-2.5 py-1.5 text-xs text-[#0F1F2E]"
              >
                <option value="TODAS">Todas las formas</option>
                {allBuckets.map((b) => (
                  <option key={b.bucketKey} value={b.bucketKey}>
                    {b.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
              <span>Formato / Origen</span>
              <select
                value={formatFilter}
                onChange={(e) => setFormatFilter(e.target.value)}
                className="w-full rounded-lg border border-[#CBD6D8] bg-white px-2.5 py-1.5 text-xs text-[#0F1F2E]"
              >
                <option value="TODOS">Todos los formatos</option>
                {allFormats.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* KPI Executive Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="rounded-xl border border-[#D6DFE1] bg-white p-3.5 shadow-sm">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#4C6069]">
              <span>Ingresos</span>
              <ArrowUpCircle className="w-3.5 h-3.5 text-[#0F766E]" />
            </div>
            <p className="mt-1.5 font-mono text-lg font-extrabold text-[#0F766E] tabular-nums">
              {formatMxnExact(summary.totalIngresos)}
            </p>
            <p className="text-[11px] text-[#5B6E77] mt-0.5">
              {summary.totalFolios} tickets · {summary.totalRows} ops
            </p>
          </div>

          <div className="rounded-xl border border-[#D6DFE1] bg-white p-3.5 shadow-sm">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#4C6069]">
              <span>Egresos</span>
              <ArrowDownCircle className="w-3.5 h-3.5 text-[#9F1239]" />
            </div>
            <p className="mt-1.5 font-mono text-lg font-extrabold text-[#9F1239] tabular-nums">
              {formatMxnExact(summary.totalEgresos)}
            </p>
            <p className="text-[11px] text-[#5B6E77] mt-0.5">
              {summary.filteredExpenses.length} salida(s)
            </p>
          </div>

          <div className="rounded-xl border border-[#0F1F2E]/20 bg-[#0F1F2E] p-3.5 shadow-sm text-white">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#CBD6D8]">
              <span>Neto sistema</span>
              <Wallet className="w-3.5 h-3.5 text-[#5EEAD4]" />
            </div>
            <p className="mt-1.5 font-mono text-lg font-extrabold tabular-nums">
              {formatMxnExact(summary.netoEsperado)}
            </p>
            <p className="text-[11px] text-[#CBD6D8] mt-0.5">Ingresos − Egresos</p>
          </div>

          <div className="rounded-xl border border-[#A7D8CE] bg-[#F1FAF8] p-3.5 shadow-sm">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
              <span>Efectivo caja</span>
              <Banknote className="w-3.5 h-3.5 text-[#0F766E]" />
            </div>
            <p className="mt-1.5 font-mono text-lg font-extrabold text-[#0F1F2E] tabular-nums">
              {formatMxnExact(summary.efectivoEsperado)}
            </p>
            <p className="text-[11px] text-[#4C6069] mt-0.5">Sin Openpay · neto</p>
          </div>

          <div className="rounded-xl border border-[#BFDBFE] bg-[#F2F7FF] p-3.5 shadow-sm">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#1D4ED8]">
              <span>Portal línea</span>
              <Globe className="w-3.5 h-3.5 text-[#1D4ED8]" />
            </div>
            <p className="mt-1.5 font-mono text-lg font-extrabold text-[#0F1F2E] tabular-nums">
              {formatMxnExact(summary.openpayTotal)}
            </p>
            <p className="text-[11px] text-[#4C6069] mt-0.5">
              Openpay · {summary.openpayFolios} tickets
            </p>
          </div>

          <div
            className={`rounded-xl border p-3.5 shadow-sm ${
              !arqueoTotals.anyEntered
                ? 'border-[#D6DFE1] bg-white'
                : Math.abs(arqueoTotals.diff) < 0.01
                ? 'border-[#99D6C9] bg-[#E6F4F1]'
                : arqueoTotals.diff > 0
                ? 'border-[#BFDBFE] bg-[#EFF6FF]'
                : 'border-[#F5C2C7] bg-[#FEEEEE]'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#4C6069]">
              <span>Diferencia</span>
              <Calculator className="w-3.5 h-3.5" />
            </div>
            <p
              className={`mt-1.5 font-mono text-lg font-extrabold tabular-nums ${
                !arqueoTotals.anyEntered
                  ? 'text-[#5B6E77]'
                  : Math.abs(arqueoTotals.diff) < 0.01
                  ? 'text-[#0F766E]'
                  : arqueoTotals.diff > 0
                  ? 'text-[#1D4ED8]'
                  : 'text-[#9F1239]'
              }`}
            >
              {arqueoTotals.anyEntered ? formatMxnExact(arqueoTotals.diff) : '—'}
            </p>
            <div className="mt-0.5">{diffBadge(arqueoTotals.diff, arqueoTotals.anyEntered)}</div>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[#D6DFE1] pb-2">
          {[
            { id: 'arqueo' as SubTab, label: 'Resumen y Arqueo', icon: Calculator, badge: summary.buckets.length },
            { id: 'cajeras' as SubTab, label: 'Por Cajera', icon: Users, badge: summary.cashiers.length },
            { id: 'egresos' as SubTab, label: 'Egresos / Salidas', icon: ArrowDownCircle, badge: summary.filteredExpenses.length },
            { id: 'movimientos' as SubTab, label: 'Movimientos y Conceptos', icon: CreditCard, badge: summary.totalRows },
            { id: 'historial' as SubTab, label: 'Historial guardado', icon: History, badge: savedCuts.length },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  active ? 'bg-[#0F1F2E] text-white' : 'bg-white border border-[#D6DFE1] text-[#3C505A] hover:bg-[#F1F5F6]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                    active ? 'bg-white/20 text-white' : 'bg-[#E9EEF0] text-[#0F1F2E]'
                  }`}
                >
                  {t.badge}
                </span>
              </button>
            );
          })}
          {cloudLoading && (
            <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-[#0F766E] font-semibold">
              <RefreshCw className="w-3 h-3 animate-spin" /> Sincronizando...
            </span>
          )}
        </div>

        {/* SUB-TAB 1: RESUMEN Y ARQUEO */}
        {subTab === 'arqueo' && (
          <div className="space-y-5">
            {/* Arqueo Table */}
            <div className="rounded-2xl border border-[#D6DFE1] bg-white shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E7EEF0] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F1F2E]">
                    Arqueo comparativo por forma de pago (Sistema vs Físico)
                  </h3>
                  <p className="text-[11px] text-[#4C6069]">
                    Captura el efectivo contado y los cierres de terminal / transferencias / portal
                    en línea para verificar si cuadra o hay sobrante/faltante.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleEqualizeAllDigital}
                  disabled={summary.buckets.length === 0}
                  className="px-3 py-1.5 rounded-lg border border-[#CBD6D8] bg-[#F8FAFA] hover:bg-[#EBF2F3] text-xs font-semibold text-[#0F1F2E] cursor-pointer disabled:opacity-50"
                >
                  Igualar métodos digitales al sistema
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#0F1F2E] text-white uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="text-left px-4 py-2.5">Forma de pago detectada</th>
                      <th className="text-left px-3 py-2.5">Canal</th>
                      <th className="text-right px-3 py-2.5">Folios</th>
                      <th className="text-right px-3 py-2.5">Ingresos</th>
                      <th className="text-right px-3 py-2.5">Egresos</th>
                      <th className="text-right px-3 py-2.5">Esperado sistema</th>
                      <th className="text-right px-3 py-2.5 w-44">Físico / Reportado</th>
                      <th className="text-right px-3 py-2.5">Diferencia</th>
                      <th className="text-center px-3 py-2.5">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF1F2]">
                    {arqueoEntries.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="px-4 py-8 text-center text-[#5B6E77]">
                          Sube un archivo CSV/Excel de pagos o registra egresos para ver las formas
                          de pago detectadas.
                        </td>
                      </tr>
                    ) : (
                      arqueoEntries.map((e) => {
                        const rawVal = physicalByBucket[e.bucketKey] ?? '';
                        const hasVal = rawVal.trim() !== '';
                        const meta = summary.buckets.find((b) => b.bucketKey === e.bucketKey);
                        return (
                          <tr
                            key={e.bucketKey}
                            className={
                              e.isPhysicalCash
                                ? 'bg-[#F3FAF8]'
                                : e.isOnline
                                ? 'bg-[#F7FAFF]'
                                : 'bg-white'
                            }
                          >
                            <td className="px-4 py-2.5 font-bold text-[#0F1F2E]">{e.label}</td>
                            <td className="px-3 py-2.5 text-[11px] font-semibold">
                              {e.isOnline ? (
                                <span className="text-[#1D4ED8]">Portal en línea</span>
                              ) : e.isPhysicalCash ? (
                                <span className="text-[#0F766E]">Caja física</span>
                              ) : (
                                <span className="text-[#4C6069]">Ventanilla / Banco</span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#4C6069]">
                              {meta?.folioCount || 0}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#0F766E] font-semibold">
                              {formatMxnExact(e.ingresos)}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#9F1239]">
                              {e.egresos > 0 ? formatMxnExact(e.egresos) : '—'}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono tabular-nums font-bold text-[#0F1F2E]">
                              {formatMxnExact(e.esperado)}
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex items-center justify-end gap-1">
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  placeholder="0.00"
                                  value={rawVal}
                                  onChange={(ev) => {
                                    if (e.isPhysicalCash) setAutoApplyDenoms(false);
                                    setPhysicalByBucket((prev) => ({
                                      ...prev,
                                      [e.bucketKey]: ev.target.value,
                                    }));
                                  }}
                                  className="w-28 text-right font-mono font-bold rounded-lg border border-[#B9C8CB] bg-white px-2 py-1 text-xs text-[#0F1F2E] focus:border-[#0F766E] focus:outline-none"
                                />
                                <button
                                  type="button"
                                  title="Igualar al esperado por sistema"
                                  onClick={() => handleEqualizeBucket(e.bucketKey, e.esperado)}
                                  className="p-1 rounded border border-[#CBD6D8] bg-white hover:bg-[#E9F5F2] text-[#0F766E] cursor-pointer"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                            <td
                              className={`px-3 py-2.5 text-right font-mono tabular-nums font-extrabold ${
                                !hasVal
                                  ? 'text-[#9AA8B0]'
                                  : Math.abs(e.diferencia) < 0.01
                                  ? 'text-[#0F766E]'
                                  : e.diferencia > 0
                                  ? 'text-[#1D4ED8]'
                                  : 'text-[#9F1239]'
                              }`}
                            >
                              {hasVal ? formatMxnExact(e.diferencia) : '—'}
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              {diffBadge(e.diferencia, hasVal)}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                  {arqueoEntries.length > 0 && (
                    <tfoot className="bg-[#EEF3F4] border-t-2 border-[#0F1F2E] font-extrabold text-[#0F1F2E]">
                      <tr>
                        <td className="px-4 py-2.5" colSpan={2}>
                          TOTAL GENERAL
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                          {summary.totalFolios}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#0F766E]">
                          {formatMxnExact(summary.totalIngresos)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#9F1239]">
                          {formatMxnExact(summary.totalEgresos)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                          {formatMxnExact(summary.netoEsperado)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">
                          {formatMxnExact(arqueoTotals.fisico)}
                        </td>
                        <td
                          className={`px-3 py-2.5 text-right font-mono tabular-nums ${
                            !arqueoTotals.anyEntered
                              ? 'text-[#5B6E77]'
                              : Math.abs(arqueoTotals.diff) < 0.01
                              ? 'text-[#0F766E]'
                              : arqueoTotals.diff > 0
                              ? 'text-[#1D4ED8]'
                              : 'text-[#9F1239]'
                          }`}
                        >
                          {arqueoTotals.anyEntered ? formatMxnExact(arqueoTotals.diff) : '—'}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          {diffBadge(arqueoTotals.diff, arqueoTotals.anyEntered)}
                        </td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              {/* Financial breakdown strip */}
              {summary.totalRows > 0 && (
                <div className="px-5 py-2.5 bg-[#F8FAFA] border-t border-[#E7EEF0] flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-[#4C6069]">
                  <span>Importe bruto: <strong className="font-mono text-[#0F1F2E]">{formatMxnExact(summary.importe)}</strong></span>
                  <span>(+) Cargos / Recargos: <strong className="font-mono text-[#0F1F2E]">{formatMxnExact(summary.cargos)}</strong></span>
                  <span>(−) Descuentos: <strong className="font-mono text-[#9F1239]">{formatMxnExact(summary.descuento)}</strong></span>
                  <span>(−) Becas: <strong className="font-mono text-[#9F1239]">{formatMxnExact(summary.beca)}</strong></span>
                  <span>(+) IVA: <strong className="font-mono text-[#0F1F2E]">{formatMxnExact(summary.iva)}</strong></span>
                  <span>Abonos incluidos: <strong className="font-mono text-[#0F766E]">{summary.abonoCount} ({formatMxnExact(summary.abonoTotal)})</strong></span>
                </div>
              )}
            </div>

            {/* Bill & Coin Counter */}
            <div className="rounded-2xl border border-[#D6DFE1] bg-white shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setShowDenomCounter((v) => !v)}
                className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-[#F8FAFA] cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-[#0F766E]" />
                  <span className="text-sm font-extrabold text-[#0F1F2E]">
                    Contador de billetes y monedas MXN (Efectivo físico en caja)
                  </span>
                  <span className="font-mono text-xs font-bold text-[#0F766E] bg-[#E9F5F2] px-2 py-0.5 rounded">
                    {formatMxnExact(denomTotal)}
                  </span>
                </div>
                {showDenomCounter ? (
                  <ChevronUp className="w-4 h-4 text-[#4C6069]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#4C6069]" />
                )}
              </button>

              {showDenomCounter && (
                <div className="px-5 pb-4 pt-2 border-t border-[#E7EEF0] space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                    {MXN_DENOMINATIONS.map((d) => {
                      const key = String(d.value);
                      const qty = denominations[key] || 0;
                      const sub = roundMoney(qty * d.value);
                      return (
                        <div
                          key={key}
                          className="rounded-xl border border-[#D6DFE1] bg-[#F8FAFA] p-2.5 space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-[#0F1F2E]">{d.label}</span>
                            <span className="text-[10px] uppercase text-[#6B7E87]">{d.type}</span>
                          </div>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={qty || ''}
                            placeholder="0"
                            onChange={(e) => {
                              const n = Math.max(0, Math.floor(Number(e.target.value) || 0));
                              setDenominations((prev) => ({ ...prev, [key]: n }));
                              setAutoApplyDenoms(true);
                            }}
                            className="w-full text-right font-mono font-bold rounded border border-[#B9C8CB] bg-white px-2 py-1 text-xs text-[#0F1F2E]"
                          />
                          <div className="text-right font-mono text-[11px] text-[#0F766E] font-semibold">
                            {formatMxnExact(sub)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3 text-xs">
                      <label className="inline-flex items-center gap-1.5 text-[#3C505A] cursor-pointer font-medium">
                        <input
                          type="checkbox"
                          checked={autoApplyDenoms}
                          onChange={(e) => setAutoApplyDenoms(e.target.checked)}
                          className="accent-[#0F766E]"
                        />
                        <span>Aplicar automáticamente a &ldquo;Efectivo en caja&rdquo;</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setDenominations({});
                          setPhysicalByBucket((prev) => ({ ...prev, 'CAJA::EFECTIVO': '' }));
                        }}
                        className="text-xs text-[#9F1239] hover:underline font-semibold cursor-pointer"
                      >
                        Limpiar conteo
                      </button>
                    </div>
                    <div className="text-xs font-semibold text-[#0F1F2E]">
                      Total efectivo contado:{' '}
                      <span className="font-mono text-sm font-extrabold text-[#0F766E]">
                        {formatMxnExact(denomTotal)}
                      </span>{' '}
                      <span className="text-[#5B6E77]">
                        (vs {formatMxnExact(summary.efectivoEsperado)} esperado)
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Days + Formats Side-by-Side */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 rounded-2xl border border-[#D6DFE1] bg-white shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E7EEF0] text-xs font-extrabold text-[#0F1F2E] uppercase tracking-wider">
                  Desglose por día
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-[#F4F7F7] text-[#3C505A] uppercase text-[10px]">
                      <tr>
                        <th className="text-left px-3 py-2">Fecha</th>
                        <th className="text-right px-3 py-2">Folios</th>
                        <th className="text-right px-3 py-2">Ingresos</th>
                        <th className="text-right px-3 py-2">Egresos</th>
                        <th className="text-right px-3 py-2">Efectivo caja</th>
                        <th className="text-right px-3 py-2">Openpay</th>
                        <th className="text-right px-3 py-2">Neto</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDF1F2]">
                      {summary.days.map((d) => (
                        <tr key={d.dateIso} className="hover:bg-[#F8FAFA]">
                          <td className="px-3 py-2 font-semibold text-[#0F1F2E]">
                            {formatDateShortEs(d.dateIso)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono">{d.folioCount}</td>
                          <td className="px-3 py-2 text-right font-mono text-[#0F766E]">
                            {formatMxnExact(d.ingresos)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-[#9F1239]">
                            {d.egresos > 0 ? formatMxnExact(d.egresos) : '—'}
                          </td>
                          <td className="px-3 py-2 text-right font-mono">
                            {formatMxnExact(d.efectivoCaja)}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-[#1D4ED8]">
                            {d.openpayTotal > 0 ? formatMxnExact(d.openpayTotal) : '—'}
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-bold text-[#0F1F2E]">
                            {formatMxnExact(d.neto)}
                          </td>
                        </tr>
                      ))}
                      {summary.days.length === 0 && (
                        <tr>
                          <td colSpan={7} className="px-3 py-6 text-center text-[#5B6E77]">
                            Sin movimientos en el periodo seleccionado.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl border border-[#D6DFE1] bg-white shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E7EEF0] text-xs font-extrabold text-[#0F1F2E] uppercase tracking-wider">
                  Por formato / origen
                </div>
                <div className="divide-y divide-[#EDF1F2] text-xs">
                  {summary.formats.map((fm) => (
                    <div key={fm.formato} className="px-4 py-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-bold text-[#0F1F2E]">{fm.formato}</p>
                        <p className="text-[11px] text-[#5B6E77]">
                          {fm.folioCount} folios · {fm.rowCount} ops
                        </p>
                      </div>
                      <span className="font-mono font-bold text-[#0F766E]">
                        {formatMxnExact(fm.total)}
                      </span>
                    </div>
                  ))}
                  {summary.formats.length === 0 && (
                    <div className="px-4 py-6 text-center text-[#5B6E77]">Sin datos.</div>
                  )}
                </div>
              </div>
            </div>

            {/* Metadata & Notes for Saving */}
            <div className="rounded-2xl border border-[#D6DFE1] bg-white p-4 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-3">
              <label className="md:col-span-2 text-[11px] font-semibold text-[#4C6069] space-y-1">
                <span>Título del corte (para PDF / Historial)</span>
                <input
                  type="text"
                  value={cutTitle}
                  onChange={(e) => setCutTitle(e.target.value)}
                  placeholder={effectiveTitle}
                  className="w-full rounded-lg border border-[#CBD6D8] px-3 py-1.5 text-xs text-[#0F1F2E]"
                />
              </label>
              <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
                <span>Plantel</span>
                <select
                  value={cutCampus}
                  onChange={(e) => setCutCampus(e.target.value as CobranzaCampus)}
                  className="w-full rounded-lg border border-[#CBD6D8] px-3 py-1.5 text-xs text-[#0F1F2E]"
                >
                  <option value="ambos">Ambos planteles</option>
                  <option value="saltillo">Saltillo</option>
                  <option value="ramos-arizpe">Ramos Arizpe</option>
                </select>
              </label>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleSaveCut}
                  disabled={savingCut || (records.length === 0 && summary.filteredExpenses.length === 0)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0B5D56] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingCut ? 'Guardando...' : 'Guardar corte y arqueo'}</span>
                </button>
              </div>
              <label className="md:col-span-4 text-[11px] font-semibold text-[#4C6069] space-y-1">
                <span>Observaciones / Notas del arqueo</span>
                <textarea
                  rows={2}
                  value={cutNotes}
                  onChange={(e) => setCutNotes(e.target.value)}
                  placeholder="Ej: Sobrante por redondeo, voucher de terminal revisado, retiro parcial enviado a dirección..."
                  className="w-full rounded-lg border border-[#CBD6D8] px-3 py-1.5 text-xs text-[#0F1F2E]"
                />
              </label>
            </div>
          </div>
        )}

        {/* SUB-TAB 2: POR CAJERA */}
        {subTab === 'cajeras' && (
          <div className="rounded-2xl border border-[#D6DFE1] bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E7EEF0]">
              <h3 className="text-sm font-extrabold text-[#0F1F2E]">
                Corte desglosado por cajera / usuario
              </h3>
              <p className="text-[11px] text-[#4C6069]">
                Los nombres se unifican automáticamente (mayúsculas y sin espacios extras). Captura
                el efectivo que entrega cada cajera para detectar diferencias individuales.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#0F1F2E] text-white uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="text-left px-4 py-2.5">Cajera / Usuario</th>
                    <th className="text-right px-3 py-2.5">Folios</th>
                    <th className="text-right px-3 py-2.5">Efectivo caja</th>
                    <th className="text-right px-3 py-2.5">Tarjetas / Transf. / Línea</th>
                    <th className="text-right px-3 py-2.5">Total ingresos</th>
                    <th className="text-right px-3 py-2.5">Egresos</th>
                    <th className="text-right px-3 py-2.5">Efec. esperado</th>
                    <th className="text-right px-3 py-2.5 w-36">Efec. entregado</th>
                    <th className="text-right px-3 py-2.5">Diferencia</th>
                    <th className="text-center px-3 py-2.5">Corte ind.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF1F2]">
                  {summary.cashiers.map((c) => {
                    const nonCash = roundMoney(c.ingresos - c.efectivoIngresos);
                    const rawEnt = cashierPhysical[c.usuario] ?? '';
                    const hasEnt = rawEnt.trim() !== '';
                    const ent = hasEnt ? parseFloat(rawEnt.replace(/[$,\s]/g, '')) || 0 : 0;
                    const diff = roundMoney(ent - c.efectivoEsperado);
                    return (
                      <tr
                        key={c.usuario}
                        className={c.isOnlineSystem ? 'bg-[#F7FAFF]' : 'hover:bg-[#F8FAFA]'}
                      >
                        <td className="px-4 py-2.5 font-extrabold text-[#0F1F2E]">
                          {c.usuario}
                          {c.isOnlineSystem && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] bg-[#DBEAFE] text-[#1D4ED8] font-bold">
                              EN LÍNEA
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono">{c.folioCount}</td>
                        <td className="px-3 py-2.5 text-right font-mono text-[#0F766E]">
                          {formatMxnExact(c.efectivoIngresos)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-[#4C6069]">
                          {formatMxnExact(nonCash)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold text-[#0F1F2E]">
                          {formatMxnExact(c.ingresos)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-[#9F1239]">
                          {c.egresos > 0 ? formatMxnExact(c.egresos) : '—'}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold text-[#0F766E]">
                          {formatMxnExact(c.efectivoEsperado)}
                        </td>
                        <td className="px-3 py-2">
                          {c.isOnlineSystem ? (
                            <span className="block text-right text-[10px] text-[#5B6E77] italic">
                              Directo a banco
                            </span>
                          ) : (
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="0.00"
                              value={rawEnt}
                              onChange={(ev) =>
                                setCashierPhysical((prev) => ({
                                  ...prev,
                                  [c.usuario]: ev.target.value,
                                }))
                              }
                              className="w-28 ml-auto block text-right font-mono font-bold rounded border border-[#B9C8CB] bg-white px-2 py-1 text-xs"
                            />
                          )}
                        </td>
                        <td
                          className={`px-3 py-2.5 text-right font-mono font-extrabold ${
                            c.isOnlineSystem || !hasEnt
                              ? 'text-[#9AA8B0]'
                              : Math.abs(diff) < 0.01
                              ? 'text-[#0F766E]'
                              : diff > 0
                              ? 'text-[#1D4ED8]'
                              : 'text-[#9F1239]'
                          }`}
                        >
                          {c.isOnlineSystem || !hasEnt ? '—' : formatMxnExact(diff)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => {
                              setScopeType('cajera');
                              setCashierFilter(c.usuario);
                              setSubTab('arqueo');
                            }}
                            className="px-2 py-1 rounded border border-[#0F766E] text-[#0F766E] hover:bg-[#E9F5F2] text-[10px] font-bold cursor-pointer"
                          >
                            Ver corte
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {summary.cashiers.length === 0 && (
                    <tr>
                      <td colSpan={10} className="px-4 py-8 text-center text-[#5B6E77]">
                        Sin registros de cajeras en este periodo.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: EGRESOS / SALIDAS */}
        {subTab === 'egresos' && (
          <div className="space-y-4">
            <form
              onSubmit={handleSaveExpense}
              className="rounded-2xl border border-[#D6DFE1] bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F1F2E]">
                    {editingExpenseId ? 'Editar egreso / salida' : 'Registrar egreso / salida de caja'}
                  </h3>
                  <p className="text-[11px] text-[#4C6069]">
                    Se descuenta automáticamente del neto esperado y de la forma de pago elegida.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => expFileInputRef.current?.click()}
                    disabled={importingExpenses}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CBD6D8] bg-[#F8FAFA] hover:bg-[#E9EEF0] text-xs font-semibold text-[#0F1F2E] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{importingExpenses ? 'Importando...' : 'Importar CSV/Excel de egresos'}</span>
                  </button>
                  {editingExpenseId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingExpenseId(null);
                        setExpenseForm(EMPTY_EXPENSE_FORM);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-[#9F1239] hover:bg-[#FEEEEE] font-semibold cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Cancelar edición
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
                  <span>Fecha *</span>
                  <input
                    type="date"
                    required
                    value={expenseForm.expenseDate}
                    onChange={(e) => setExpenseForm((f) => ({ ...f, expenseDate: e.target.value }))}
                    className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                  />
                </label>
                <label className="text-[11px] font-semibold text-[#4C6069] space-y-1 lg:col-span-2">
                  <span>Concepto / Descripción *</span>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Compra de papelería, retiro parcial a dirección, pago luz..."
                    value={expenseForm.concept}
                    onChange={(e) => setExpenseForm((f) => ({ ...f, concept: e.target.value }))}
                    className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                  />
                </label>
                <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
                  <span>Monto (MXN) *</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="0.00"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm((f) => ({ ...f, amount: e.target.value }))}
                    className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs font-mono font-bold text-[#9F1239]"
                  />
                </label>

                <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
                  <span>Categoría</span>
                  <select
                    value={expenseForm.category}
                    onChange={(e) => setExpenseForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
                  <span>Forma de pago</span>
                  <select
                    value={expenseForm.paymentMethod}
                    onChange={(e) =>
                      setExpenseForm((f) => ({ ...f, paymentMethod: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                  >
                    {DEFAULT_EXPENSE_METHODS.map((m) => (
                      <option key={m.bucketKey} value={m.bucketKey}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
                  <span>Cajera / Responsable</span>
                  <input
                    list="cortes-cashiers-list"
                    placeholder="Ej: RUBI (opcional)"
                    value={expenseForm.cashierName}
                    onChange={(e) => setExpenseForm((f) => ({ ...f, cashierName: e.target.value }))}
                    className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                  />
                  <datalist id="cortes-cashiers-list">
                    {allCashiers.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </label>
                <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
                  <span>Folio / Comprobante</span>
                  <input
                    type="text"
                    placeholder="Nota / Factura #"
                    value={expenseForm.folioRef}
                    onChange={(e) => setExpenseForm((f) => ({ ...f, folioRef: e.target.value }))}
                    className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                  />
                </label>
                <label className="text-[11px] font-semibold text-[#4C6069] space-y-1 lg:col-span-2">
                  <span>Beneficiario / Proveedor</span>
                  <input
                    type="text"
                    placeholder="A quién se le pagó / entregó"
                    value={expenseForm.recipient}
                    onChange={(e) => setExpenseForm((f) => ({ ...f, recipient: e.target.value }))}
                    className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                  />
                </label>
                <label className="text-[11px] font-semibold text-[#4C6069] space-y-1">
                  <span>Plantel</span>
                  <select
                    value={expenseForm.campus}
                    onChange={(e) =>
                      setExpenseForm((f) => ({ ...f, campus: e.target.value as CobranzaCampus }))
                    }
                    className="w-full rounded-lg border border-[#CBD6D8] px-2.5 py-1.5 text-xs text-[#0F1F2E]"
                  >
                    <option value="ambos">Ambos planteles</option>
                    <option value="saltillo">Saltillo</option>
                    <option value="ramos-arizpe">Ramos Arizpe</option>
                  </select>
                </label>
                <div className="flex items-end">
                  <button
                    type="submit"
                    disabled={savingExpense}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#9F1239] hover:bg-[#881337] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{savingExpense ? 'Guardando...' : editingExpenseId ? 'Guardar cambios' : 'Registrar salida'}</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Expenses List */}
            <div className="rounded-2xl border border-[#D6DFE1] bg-white shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-[#E7EEF0] flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#0F1F2E] uppercase tracking-wider">
                  {showAllExpenses
                    ? `Todos los egresos registrados (${expenses.length})`
                    : `Egresos del periodo activo (${summary.filteredExpenses.length})`}
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs text-[#3C505A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showAllExpenses}
                    onChange={(e) => setShowAllExpenses(e.target.checked)}
                    className="accent-[#0F766E]"
                  />
                  <span>Mostrar histórico completo</span>
                </label>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#9F1239] text-white uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="text-left px-3 py-2">Fecha</th>
                      <th className="text-left px-3 py-2">Concepto</th>
                      <th className="text-left px-3 py-2">Categoría</th>
                      <th className="text-left px-3 py-2">Forma pago</th>
                      <th className="text-left px-3 py-2">Cajera</th>
                      <th className="text-left px-3 py-2">Beneficiario / Ref</th>
                      <th className="text-right px-3 py-2">Monto</th>
                      <th className="text-center px-3 py-2">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF1F2]">
                    {expensesForTable.map((exp) => (
                      <tr key={exp.id} className="hover:bg-[#FDF5F7]">
                        <td className="px-3 py-2 whitespace-nowrap font-medium">
                          {formatDateShortEs(exp.expenseDate)}
                        </td>
                        <td className="px-3 py-2 font-bold text-[#0F1F2E]">{exp.concept}</td>
                        <td className="px-3 py-2 text-[#4C6069]">{exp.category}</td>
                        <td className="px-3 py-2 text-[#4C6069]">
                          {getBucketMeta(exp.paymentMethod).label}
                        </td>
                        <td className="px-3 py-2 font-semibold">
                          {exp.cashierName || 'GENERAL'}
                        </td>
                        <td className="px-3 py-2 text-[#4C6069]">
                          {[exp.recipient, exp.folioRef].filter(Boolean).join(' · ') || '—'}
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-bold text-[#9F1239]">
                          {formatMxnExact(exp.amount)}
                        </td>
                        <td className="px-3 py-2 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleEditExpense(exp)}
                            className="p-1 text-[#0F1F2E] hover:text-[#0F766E] cursor-pointer"
                            title="Editar"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteExpense(exp.id)}
                            className="p-1 text-[#9F1239] hover:text-[#7F1D1D] cursor-pointer ml-1"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {expensesForTable.length === 0 && (
                      <tr>
                        <td colSpan={8} className="px-4 py-8 text-center text-[#5B6E77]">
                          No hay egresos registrados para este periodo.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* SUB-TAB 4: MOVIMIENTOS Y CONCEPTOS */}
        {subTab === 'movimientos' && (
          <div className="rounded-2xl border border-[#D6DFE1] bg-white shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E7EEF0] flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'activos' as MovView, label: `Activos (${summary.totalRows})` },
                  { id: 'conceptos' as MovView, label: `Por concepto (${summary.concepts.length})` },
                  { id: 'cancelados' as MovView, label: `Cancelados (${summary.cancelledCount})` },
                  { id: 'global' as MovView, label: `Factura global (${summary.globalInvoiceCount})` },
                ].map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setMovView(v.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      movView === v.id
                        ? 'bg-[#0F1F2E] text-white'
                        : 'bg-[#F0F4F4] text-[#3C505A] hover:bg-[#E1E9EB]'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
              {movView !== 'conceptos' && (
                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-[#6B7E87] absolute left-2.5 top-2" />
                  <input
                    type="text"
                    value={movSearch}
                    onChange={(e) => setMovSearch(e.target.value)}
                    placeholder="Buscar folio, alumno, concepto, ref..."
                    className="w-full rounded-lg border border-[#CBD6D8] pl-8 pr-3 py-1.5 text-xs"
                  />
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              {movView === 'conceptos' ? (
                <table className="w-full text-xs">
                  <thead className="bg-[#0F1F2E] text-white uppercase text-[10px] tracking-wider">
                    <tr>
                      <th className="text-left px-4 py-2.5">Concepto</th>
                      <th className="text-left px-3 py-2.5">Tipo</th>
                      <th className="text-right px-3 py-2.5">Folios</th>
                      <th className="text-right px-3 py-2.5">Ops</th>
                      <th className="text-right px-3 py-2.5">Importe</th>
                      <th className="text-right px-3 py-2.5">Cargos</th>
                      <th className="text-right px-3 py-2.5">Desc / Beca</th>
                      <th className="text-right px-3 py-2.5">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF1F2]">
                    {summary.concepts.map((c) => (
                      <tr key={c.concepto} className="hover:bg-[#F8FAFA]">
                        <td className="px-4 py-2 font-bold text-[#0F1F2E]">{c.concepto}</td>
                        <td className="px-3 py-2 text-[#4C6069]">{c.tipoVenta}</td>
                        <td className="px-3 py-2 text-right font-mono">{c.folioCount}</td>
                        <td className="px-3 py-2 text-right font-mono">{c.rowCount}</td>
                        <td className="px-3 py-2 text-right font-mono">{formatMxnExact(c.importe)}</td>
                        <td className="px-3 py-2 text-right font-mono">{c.cargos > 0 ? formatMxnExact(c.cargos) : '—'}</td>
                        <td className="px-3 py-2 text-right font-mono text-[#9F1239]">
                          {c.descuento + c.beca > 0 ? formatMxnExact(c.descuento + c.beca) : '—'}
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-bold text-[#0F766E]">
                          {formatMxnExact(c.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <>
                  <table className="w-full text-xs">
                    <thead className="bg-[#0F1F2E] text-white uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="text-left px-3 py-2">Folio / Fmt</th>
                        <th className="text-left px-3 py-2">Fecha</th>
                        <th className="text-left px-3 py-2">Alumno</th>
                        <th className="text-left px-3 py-2">Concepto</th>
                        <th className="text-left px-3 py-2">Forma pago</th>
                        <th className="text-left px-3 py-2">Cajera</th>
                        <th className="text-left px-3 py-2">Status / Ref</th>
                        <th className="text-right px-3 py-2">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDF1F2]">
                      {visibleMovements.slice(0, 200).map((r) => (
                        <tr key={r.idx} className="hover:bg-[#F8FAFA]">
                          <td className="px-3 py-2 whitespace-nowrap">
                            <span className="font-mono font-bold text-[#0F1F2E]">{r.folio}</span>
                            <span className="block text-[10px] text-[#5B6E77]">{r.formato}</span>
                          </td>
                          <td className="px-3 py-2 whitespace-nowrap text-[#4C6069]">
                            {r.dateDisplay}
                            {r.hora && <span className="block text-[10px]">{r.hora}</span>}
                          </td>
                          <td className="px-3 py-2 max-w-[200px] truncate font-medium text-[#0F1F2E]">
                            {r.nombre}
                            {r.gradoGrupo && (
                              <span className="block text-[10px] text-[#5B6E77] truncate">
                                {r.gradoGrupo}
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2 max-w-[210px] truncate text-[#3C505A]">
                            {r.concepto}
                            {r.periodo && (
                              <span className="block text-[10px] text-[#5B6E77]">{r.periodo}</span>
                            )}
                          </td>
                          <td className="px-3 py-2 whitespace-nowrap">
                            <span className={r.isOnline ? 'text-[#1D4ED8] font-bold' : 'text-[#0F1F2E] font-semibold'}>
                              {r.isOnline ? `OPENPAY · ${r.formaPago}` : r.formaPago}
                            </span>
                          </td>
                          <td className="px-3 py-2 font-semibold">{r.usuario}</td>
                          <td className="px-3 py-2 text-[10px] text-[#4C6069]">
                            {r.status && (
                              <span
                                className={`inline-block px-1.5 py-0.5 rounded font-bold mr-1 ${
                                  r.isCancelled
                                    ? 'bg-[#FEEEEE] text-[#9F1239]'
                                    : r.isGlobalInvoice
                                    ? 'bg-[#FFF8EB] text-[#B45309]'
                                    : 'bg-[#E9F5F2] text-[#0F766E]'
                                }`}
                              >
                                {r.status}
                              </span>
                            )}
                            {r.referencia && <span className="font-mono">{r.referencia}</span>}
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-bold text-[#0F1F2E]">
                            {formatMxnExact(r.total)}
                          </td>
                        </tr>
                      ))}
                      {visibleMovements.length === 0 && (
                        <tr>
                          <td colSpan={8} className="px-4 py-8 text-center text-[#5B6E77]">
                            Sin movimientos en esta vista.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  {visibleMovements.length > 200 && (
                    <div className="px-4 py-2 text-[11px] text-[#5B6E77] bg-[#F8FAFA] border-t border-[#E7EEF0]">
                      Mostrando 200 de {visibleMovements.length} registros. El botón{' '}
                      <strong>Excel</strong> descarga el 100%.
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* SUB-TAB 5: HISTORIAL GUARDADO */}
        {subTab === 'historial' && (
          <div className="rounded-2xl border border-[#D6DFE1] bg-white shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E7EEF0] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#0F1F2E]">
                  Historial de cortes guardados (Solo Administrador)
                </h3>
                <p className="text-[11px] text-[#4C6069]">
                  Reabre cualquier corte previo con su arqueo y desglose exacto.
                </p>
              </div>
              <button
                type="button"
                onClick={loadAdminCloudData}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#CBD6D8] text-xs font-semibold text-[#0F1F2E] hover:bg-[#F3F6F6] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Actualizar
              </button>
            </div>

            <div className="divide-y divide-[#EDF1F2]">
              {savedCuts.map((cut) => (
                <div
                  key={cut.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8FAFA]"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-sm text-[#0F1F2E]">{cut.title}</span>
                      {diffBadge(cut.diffTotal, cut.totalFisico > 0)}
                    </div>
                    <p className="text-[11px] text-[#4C6069]">
                      {cut.periodLabel} ·{' '}
                      {cut.scopeType === 'cajera' ? `Cajera: ${cut.cashierFilter}` : 'General'} ·{' '}
                      Guardado por {cut.createdByName}
                    </p>
                    <div className="flex flex-wrap gap-x-4 text-[11px] font-mono pt-0.5">
                      <span className="text-[#0F766E]">Ing: {formatMxnExact(cut.totalIngresos)}</span>
                      <span className="text-[#9F1239]">Egr: {formatMxnExact(cut.totalEgresos)}</span>
                      <span className="text-[#0F1F2E] font-bold">Esp: {formatMxnExact(cut.totalEsperado)}</span>
                      <span className="text-[#0F1F2E]">Fís: {formatMxnExact(cut.totalFisico)}</span>
                      <span
                        className={
                          Math.abs(cut.diffTotal) < 0.01
                            ? 'text-[#0F766E] font-bold'
                            : cut.diffTotal > 0
                            ? 'text-[#1D4ED8] font-bold'
                            : 'text-[#9F1239] font-bold'
                        }
                      >
                        Dif: {formatMxnExact(cut.diffTotal)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenSavedCut(cut)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F1F2E] text-white text-xs font-semibold cursor-pointer hover:bg-[#1B3349]"
                    >
                      <Download className="w-3.5 h-3.5" /> Abrir
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCut(cut)}
                      className="p-1.5 rounded-lg border border-[#F1B6B6] text-[#9F1239] hover:bg-[#FEEEEE] cursor-pointer"
                      title="Eliminar corte"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {savedCuts.length === 0 && (
                <div className="px-5 py-10 text-center text-xs text-[#5B6E77]">
                  Aún no has guardado cortes de caja en la nube.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* PRINTABLE HORIZONTAL SUMMARY SHEET */}
      <div className="hidden print:block text-black space-y-4">
        <div className="border-b-2 border-black pb-2 flex items-start justify-between">
          <div>
            <h1 className="text-lg font-extrabold uppercase">{effectiveTitle}</h1>
            <p className="text-xs">
              Periodo: <strong>{activeRange.label}</strong> | Alcance:{' '}
              <strong>{scopeLabel}</strong> | Factura global:{' '}
              <strong>{includeGlobalInvoice ? 'Incluida' : 'Excluida'}</strong>
            </p>
          </div>
          <div className="text-right text-xs">
            <p>Elaboró: <strong>{staffLabel || 'Administrador'}</strong></p>
            <p>Emisión: {new Date().toLocaleString('es-MX')}</p>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-2 text-xs">
          {[
            ['Ingresos', formatMxnExact(summary.totalIngresos)],
            ['Egresos', formatMxnExact(summary.totalEgresos)],
            ['Neto sistema', formatMxnExact(summary.netoEsperado)],
            ['Efectivo caja', formatMxnExact(summary.efectivoEsperado)],
            ['Openpay / Línea', formatMxnExact(summary.openpayTotal)],
            ['Diferencia', arqueoTotals.anyEntered ? formatMxnExact(arqueoTotals.diff) : '—'],
          ].map(([l, v]) => (
            <div key={l} className="border border-black p-2">
              <div className="text-[9px] uppercase font-bold">{l}</div>
              <div className="font-mono font-extrabold text-sm">{v}</div>
            </div>
          ))}
        </div>

        <div>
          <h2 className="text-xs font-extrabold uppercase mb-1">
            1. Arqueo comparativo por forma de pago
          </h2>
          <table className="w-full text-[10px] border-collapse border border-black">
            <thead>
              <tr className="bg-gray-200">
                <th className="border border-black px-2 py-1 text-left">Forma de pago</th>
                <th className="border border-black px-2 py-1 text-right">Ingresos</th>
                <th className="border border-black px-2 py-1 text-right">Egresos</th>
                <th className="border border-black px-2 py-1 text-right">Esperado</th>
                <th className="border border-black px-2 py-1 text-right">Físico / Rep.</th>
                <th className="border border-black px-2 py-1 text-right">Diferencia</th>
              </tr>
            </thead>
            <tbody>
              {arqueoEntries.map((e) => (
                <tr key={e.bucketKey}>
                  <td className="border border-black px-2 py-1 font-bold">{e.label}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono">{formatMxnExact(e.ingresos)}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono">{formatMxnExact(e.egresos)}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono font-bold">{formatMxnExact(e.esperado)}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono">{formatMxnExact(e.fisico)}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono font-bold">{formatMxnExact(e.diferencia)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h2 className="text-xs font-extrabold uppercase mb-1">2. Resumen por cajera / usuario</h2>
          <table className="w-full text-[10px] border-collapse border border-black">
            <thead>
              <tr className="bg-gray-200">
                <th className="border border-black px-2 py-1 text-left">Cajera / Usuario</th>
                <th className="border border-black px-2 py-1 text-right">Folios</th>
                <th className="border border-black px-2 py-1 text-right">Efectivo caja</th>
                <th className="border border-black px-2 py-1 text-right">Tarjetas/Transf/Línea</th>
                <th className="border border-black px-2 py-1 text-right">Ingresos</th>
                <th className="border border-black px-2 py-1 text-right">Egresos</th>
                <th className="border border-black px-2 py-1 text-right">Neto</th>
              </tr>
            </thead>
            <tbody>
              {summary.cashiers.map((c) => (
                <tr key={c.usuario}>
                  <td className="border border-black px-2 py-1 font-bold">{c.usuario}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono">{c.folioCount}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono">{formatMxnExact(c.efectivoIngresos)}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono">{formatMxnExact(c.ingresos - c.efectivoIngresos)}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono font-bold">{formatMxnExact(c.ingresos)}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono">{formatMxnExact(c.egresos)}</td>
                  <td className="border border-black px-2 py-1 text-right font-mono font-bold">{formatMxnExact(c.neto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {summary.filteredExpenses.length > 0 && (
          <div>
            <h2 className="text-xs font-extrabold uppercase mb-1">3. Egresos y salidas</h2>
            <table className="w-full text-[10px] border-collapse border border-black">
              <thead>
                <tr className="bg-gray-200">
                  <th className="border border-black px-2 py-1 text-left">Fecha</th>
                  <th className="border border-black px-2 py-1 text-left">Concepto</th>
                  <th className="border border-black px-2 py-1 text-left">Forma pago</th>
                  <th className="border border-black px-2 py-1 text-left">Beneficiario / Ref</th>
                  <th className="border border-black px-2 py-1 text-right">Monto</th>
                </tr>
              </thead>
              <tbody>
                {summary.filteredExpenses.map((e) => (
                  <tr key={e.id}>
                    <td className="border border-black px-2 py-1">{formatDateShortEs(e.expenseDate)}</td>
                    <td className="border border-black px-2 py-1 font-bold">{e.concept}</td>
                    <td className="border border-black px-2 py-1">{getBucketMeta(e.paymentMethod).label}</td>
                    <td className="border border-black px-2 py-1">{[e.recipient, e.folioRef].filter(Boolean).join(' · ') || '—'}</td>
                    <td className="border border-black px-2 py-1 text-right font-mono font-bold">{formatMxnExact(e.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {cutNotes && (
          <p className="text-xs border border-black p-2">
            <strong>Observaciones:</strong> {cutNotes}
          </p>
        )}

        <div className="grid grid-cols-3 gap-8 pt-10 text-center text-xs">
          <div className="border-t border-black pt-1 font-bold">Elaboró / Administración</div>
          <div className="border-t border-black pt-1 font-bold">Revisó / Contabilidad</div>
          <div className="border-t border-black pt-1 font-bold">Autorizó / Dirección</div>
        </div>
      </div>
    </div>
  );
};
