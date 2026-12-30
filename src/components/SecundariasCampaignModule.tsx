import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  FileSpreadsheet,
  MessageCircle,
  PauseCircle,
  Plus,
  Printer,
  QrCode,
  RotateCcw,
  School,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type { CampusConfig, CampusId } from '../campusConfig';
import {
  isWithinRecommendedSendHours,
  normalizeMxPhone,
  normalizeSearchText,
} from '../utils/campaignContacts';
import { PhoneContactsExportGuide } from './PhoneContactsExportGuide';
import {
  buildSlipQrUrl,
  CAMPUS_PRINT_HEADERS,
  downloadFichasPdf,
  formatConsecutiveFolio,
  generateQrDataUrl,
  getNextFolioNumber,
  prospectToPrintSpec,
  saveNextFolioNumber,
  type PrintSlipSpec,
} from '../utils/fichaPrintPdf';
import {
  buildDedupeKey,
  buildSecondaryProspect,
  downloadSecundariasTemplateXlsx,
  exportSecundariasXlsx,
  formatSecondaryAddress,
  GEMINI_SCAN_PROMPT,
  matchesSecondarySearch,
  parseCampusFromCell,
  parseSecundariasSpreadsheet,
  renderSecondaryWhatsAppMessage,
  SECONDARY_STATUS_META,
  SECONDARY_TEMPLATES,
  type SecondaryCampaignSettings,
  type SecondaryProspect,
  type SecondaryProspectDraft,
  type SecondaryProspectStatus,
  type SecondaryRecipientTarget,
} from '../utils/secundariasProspects';
import { QrPhotoDropPanel } from './QrPhotoDropPanel';

interface SecundariasCampaignModuleProps {
  campus: CampusConfig;
  staffUid?: string;
  prospects: SecondaryProspect[];
  allProspectsByCampus: Record<CampusId, SecondaryProspect[]>;
  settings: SecondaryCampaignSettings;
  onUpdateProspects: (campusId: CampusId, next: SecondaryProspect[]) => void;
  onUpdateAllProspects: (next: Record<CampusId, SecondaryProspect[]>) => void;
  onUpdateSettings: (next: SecondaryCampaignSettings) => void;
}

const EMPTY_DRAFT = (campusId: CampusId): SecondaryProspectDraft => ({
  folio: '',
  plantel: campusId,
  secundariaNombre: '',
  secundariaColonia: '',
  aspiranteNombre: '',
  aspiranteTelefono: '',
  domicilioCalle: '',
  domicilioNumero: '',
  domicilioColonia: '',
  tutorNombre: '',
  tutorTelefono: '',
  asesorNombre: '',
  notas: '',
});

export const SecundariasCampaignModule: React.FC<SecundariasCampaignModuleProps> = ({
  campus,
  staffUid,
  prospects,
  allProspectsByCampus,
  settings,
  onUpdateProspects,
  onUpdateAllProspects,
  onUpdateSettings,
}) => {
  const [intakeTab, setIntakeTab] = useState<'excel' | 'manual' | 'escaner' | 'imprimir'>('excel');
  const [draft, setDraft] = useState<SecondaryProspectDraft>(() => EMPTY_DRAFT(campus.id));
  const [keepSchoolAndAdvisor, setKeepSchoolAndAdvisor] = useState<boolean>(true);
  const [pastedCsvText, setPastedCsvText] = useState<string>('');
  const [promptCopied, setPromptCopied] = useState<boolean>(false);

  // Print slips with consecutive folios & QR state
  const [printPrefix, setPrintPrefix] = useState<string>(
    () => CAMPUS_PRINT_HEADERS[campus.id].defaultPrefix
  );
  const [printStartNumber, setPrintStartNumber] = useState<number>(() =>
    getNextFolioNumber(campus.id)
  );
  const [printCount, setPrintCount] = useState<number>(20);
  const [printQrBaseUrl, setPrintQrBaseUrl] = useState<string>(
    () => CAMPUS_PRINT_HEADERS[campus.id].defaultQrBaseUrl
  );
  const [printPrefillSecundaria, setPrintPrefillSecundaria] = useState<string>('');
  const [printPrefillColonia, setPrintPrefillColonia] = useState<string>('');
  const [printPrefillAsesor, setPrintPrefillAsesor] = useState<string>('');
  const [printPreviewQrUrl, setPrintPreviewQrUrl] = useState<string>('');
  const [generatingPdf, setGeneratingPdf] = useState<boolean>(false);

  const [importing, setImporting] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Filters & search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [schoolFilter, setSchoolFilter] = useState<string>('todas');
  const [colonyFilter, setColonyFilter] = useState<string>('todas');
  const [advisorFilter, setAdvisorFilter] = useState<string>('todos');
  const [statusFilter, setStatusFilter] = useState<'todos' | SecondaryProspectStatus>('todos');
  const [showSummaryPanel, setShowSummaryPanel] = useState<boolean>(true);
  const [visibleLimit, setVisibleLimit] = useState<number>(80);

  // WhatsApp queue state
  const [targetRecipient, setTargetRecipient] = useState<SecondaryRecipientTarget>('tutor');
  const [queueOnlyFiltered, setQueueOnlyFiltered] = useState<boolean>(true);
  const [batchSentCount, setBatchSentCount] = useState<number>(0);
  const [batchNumber, setBatchNumber] = useState<number>(1);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);

  // Edit modal
  const [editingProspect, setEditingProspect] = useState<SecondaryProspect | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const templateRef = useRef<HTMLTextAreaElement>(null);
  const queueRef = useRef<HTMLDivElement>(null);
  const intakeRef = useRef<HTMLElement>(null);

  // Keep manual draft & print config synced when user switches Saltillo <-> Ramos Arizpe
  useEffect(() => {
    setDraft((prev) => ({ ...prev, plantel: campus.id }));
    setPrintPrefix(CAMPUS_PRINT_HEADERS[campus.id].defaultPrefix);
    setPrintStartNumber(getNextFolioNumber(campus.id));
    setPrintQrBaseUrl(CAMPUS_PRINT_HEADERS[campus.id].defaultQrBaseUrl);
    setSchoolFilter('todas');
    setColonyFilter('todas');
    setAdvisorFilter('todos');
    setSkippedIds([]);
    setVisibleLimit(80);
  }, [campus.id]);

  // Live QR preview for the active campus print card
  useEffect(() => {
    let cancelled = false;
    const sampleFolio = formatConsecutiveFolio(printPrefix.trim(), printStartNumber);
    const qrUrl = buildSlipQrUrl(printQrBaseUrl, sampleFolio);
    generateQrDataUrl(qrUrl)
      .then((dataUrl) => {
        if (!cancelled) setPrintPreviewQrUrl(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setPrintPreviewQrUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [printPrefix, printStartNumber, printQrBaseUrl, campus.id]);

  // Cooldown timer
  useEffect(() => {
    if (cooldownRemaining <= 0) return;
    const id = window.setInterval(() => {
      setCooldownRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldownRemaining]);

  useEffect(() => {
    setVisibleLimit(80);
  }, [searchQuery, schoolFilter, colonyFilter, advisorFilter, statusFilter]);

  // Distinct dropdown options for active campus
  const { schoolOptions, colonyOptions, advisorOptions } = useMemo(() => {
    const schools = new Set<string>();
    const colonies = new Set<string>();
    const advisors = new Set<string>();

    for (const p of prospects) {
      if (p.secundariaNombre.trim()) schools.add(p.secundariaNombre.trim());
      if (p.secundariaColonia.trim()) colonies.add(p.secundariaColonia.trim());
      if (p.domicilioColonia.trim()) colonies.add(p.domicilioColonia.trim());
      if (p.asesorNombre.trim()) advisors.add(p.asesorNombre.trim());
    }

    const sortEs = (a: string, b: string) => a.localeCompare(b, 'es');
    return {
      schoolOptions: Array.from(schools).sort(sortEs),
      colonyOptions: Array.from(colonies).sort(sortEs),
      advisorOptions: Array.from(advisors).sort(sortEs),
    };
  }, [prospects]);

  // Summaries for Dirección (by advisor & by school)
  const { advisorBreakdown, schoolBreakdown } = useMemo(() => {
    const advMap = new Map<string, number>();
    const schMap = new Map<string, { count: number; colony: string }>();

    for (const p of prospects) {
      const adv = p.asesorNombre.trim() || 'Sin asesor asignado';
      advMap.set(adv, (advMap.get(adv) || 0) + 1);

      const sch = p.secundariaNombre.trim() || 'Secundaria sin especificar';
      const existing = schMap.get(sch);
      if (existing) {
        existing.count += 1;
        if (!existing.colony && p.secundariaColonia) {
          existing.colony = p.secundariaColonia;
        }
      } else {
        schMap.set(sch, { count: 1, colony: p.secundariaColonia });
      }
    }

    return {
      advisorBreakdown: Array.from(advMap.entries()).sort((a, b) => b[1] - a[1]),
      schoolBreakdown: Array.from(schMap.entries())
        .map(([name, info]) => ({ name, count: info.count, colony: info.colony }))
        .sort((a, b) => b.count - a.count),
    };
  }, [prospects]);

  // KPI stats
  const stats = useMemo(() => {
    let withTutorPhone = 0;
    let pendientes = 0;
    let citasOInscritos = 0;

    for (const p of prospects) {
      if (p.tutorTelefonoRaw) withTutorPhone += 1;
      if (p.estado === 'pendiente') pendientes += 1;
      if (p.estado === 'cita_plantel' || p.estado === 'inscrito') citasOInscritos += 1;
    }

    return {
      total: prospects.length,
      withTutorPhone,
      pendientes,
      citasOInscritos,
    };
  }, [prospects]);

  // Filtered list
  const filteredProspects = useMemo(() => {
    return prospects.filter((p) => {
      if (statusFilter !== 'todos' && p.estado !== statusFilter) return false;
      if (schoolFilter !== 'todas' && p.secundariaNombre.trim() !== schoolFilter) return false;
      if (advisorFilter !== 'todos' && p.asesorNombre.trim() !== advisorFilter) return false;
      if (colonyFilter !== 'todas') {
        const matchesCol =
          p.secundariaColonia.trim() === colonyFilter ||
          p.domicilioColonia.trim() === colonyFilter;
        if (!matchesCol) return false;
      }
      if (!matchesSecondarySearch(p, searchQuery)) return false;
      return true;
    });
  }, [prospects, statusFilter, schoolFilter, advisorFilter, colonyFilter, searchQuery]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    schoolFilter !== 'todas' ||
    colonyFilter !== 'todas' ||
    advisorFilter !== 'todos' ||
    statusFilter !== 'todos';

  // Queue candidates
  const activeTemplate =
    targetRecipient === 'tutor' ? settings.templateTutor : settings.templateAspirante;

  const queueSource = queueOnlyFiltered && hasActiveFilters ? filteredProspects : prospects;

  const pendingQueue = useMemo(() => {
    return queueSource.filter((p) => {
      if (p.estado !== 'pendiente') return false;
      if (skippedIds.includes(p.id)) return false;
      const hasTargetPhone =
        targetRecipient === 'tutor' ? Boolean(p.tutorTelefonoRaw) : Boolean(p.aspiranteTelefonoRaw);
      return hasTargetPhone;
    });
  }, [queueSource, skippedIds, targetRecipient]);

  const nextProspect = pendingQueue[0] || null;
  const batchLimit = Math.max(5, Math.min(50, settings.batchSize || 20));
  const batchReached = batchSentCount >= batchLimit;
  const recommendedHours = isWithinRecommendedSendHours();

  // Merge imported drafts across Saltillo / Ramos Arizpe
  const mergeDraftsIntoStore = (drafts: SecondaryProspectDraft[], originLabel: string) => {
    if (drafts.length === 0) {
      setErrorMsg(
        'No se encontraron filas válidas. Verifica que la primera fila tenga los encabezados del machote.'
      );
      return;
    }

    const nextByCampus: Record<CampusId, SecondaryProspect[]> = {
      saltillo: [...allProspectsByCampus.saltillo],
      'ramos-arizpe': [...allProspectsByCampus['ramos-arizpe']],
    };

    const existingKeys: Record<CampusId, Set<string>> = {
      saltillo: new Set(nextByCampus.saltillo.map(buildDedupeKey)),
      'ramos-arizpe': new Set(nextByCampus['ramos-arizpe'].map(buildDedupeKey)),
    };

    const addedCount: Record<CampusId, number> = { saltillo: 0, 'ramos-arizpe': 0 };
    let skippedDup = 0;

    for (const d of drafts) {
      const targetCampus = d.plantel || campus.id;
      const built = buildSecondaryProspect(d);
      const key = buildDedupeKey(built);

      if (existingKeys[targetCampus].has(key)) {
        skippedDup += 1;
        continue;
      }

      existingKeys[targetCampus].add(key);
      nextByCampus[targetCampus].unshift(built);
      addedCount[targetCampus] += 1;
    }

    onUpdateAllProspects(nextByCampus);

    const totalAdded = addedCount.saltillo + addedCount['ramos-arizpe'];
    setErrorMsg('');
    setFeedback(
      `${originLabel}: se agregaron ${totalAdded} fichas (${addedCount.saltillo} a Saltillo, ${addedCount['ramos-arizpe']} a Ramos Arizpe). Duplicados omitidos: ${skippedDup}.`
    );
  };

  const handleSpreadsheetUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setFeedback('');
    setErrorMsg('');
    try {
      const drafts = await parseSecundariasSpreadsheet(file, campus.id);
      mergeDraftsIntoStore(drafts, file.name);
    } catch {
      setErrorMsg('No se pudo leer el archivo. Usa el machote .xlsx o un CSV guardado en UTF-8.');
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const handleImportPastedCsv = async () => {
    if (!pastedCsvText.trim()) {
      setErrorMsg('Pega primero la tabla CSV generada por Gemini o copiada de Excel.');
      return;
    }
    setImporting(true);
    setFeedback('');
    setErrorMsg('');
    try {
      // Strip optional markdown code fences ```csv ... ```
      const cleaned = pastedCsvText
        .replace(/^```(?:csv|tsv|txt)?\s*/i, '')
        .replace(/```\s*$/i, '')
        .trim();

      // Convert tab-separated paste from Excel to File-like parse via XLSX
      const wb = XLSX.read(cleaned, { type: 'string' });
      const csvOut = XLSX.utils.sheet_to_csv(wb.Sheets[wb.SheetNames[0]]);
      const file = new File([csvOut], 'tabla_escaneada.csv', { type: 'text/csv' });
      const drafts = await parseSecundariasSpreadsheet(file, campus.id);
      mergeDraftsIntoStore(drafts, 'Tabla pegada / escaneada');
      if (drafts.length > 0) {
        setPastedCsvText('');
      }
    } catch {
      setErrorMsg(
        'No se pudieron interpretar las columnas. Asegúrate de incluir la fila de encabezados (Secundaria, Nombre Aspirante, Telefono Padre o Tutor, etc.).'
      );
    } finally {
      setImporting(false);
    }
  };

  const handleSaveManualDraft = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setErrorMsg('');

    if (!draft.aspiranteNombre.trim() || !draft.secundariaNombre.trim()) {
      setErrorMsg('Escribe al menos la Secundaria de procedencia y el Nombre del Aspirante.');
      return;
    }

    const aspValid = draft.aspiranteTelefono.trim()
      ? normalizeMxPhone(draft.aspiranteTelefono)
      : null;
    const tutValid = draft.tutorTelefono.trim()
      ? normalizeMxPhone(draft.tutorTelefono)
      : null;

    if (draft.aspiranteTelefono.trim() && !aspValid) {
      setErrorMsg('El teléfono del aspirante debe tener 10 dígitos válidos.');
      return;
    }
    if (draft.tutorTelefono.trim() && !tutValid) {
      setErrorMsg('El teléfono del padre o tutor debe tener 10 dígitos válidos.');
      return;
    }
    if (!aspValid && !tutValid) {
      setErrorMsg('Captura al menos un teléfono válido a 10 dígitos (Aspirante o Padre/Tutor).');
      return;
    }

    const targetCampus = parseCampusFromCell(draft.plantel, campus.id);
    const built = buildSecondaryProspect({ ...draft, plantel: targetCampus });
    const list = allProspectsByCampus[targetCampus];
    const dupKey = buildDedupeKey(built);

    if (list.some((p) => buildDedupeKey(p) === dupKey)) {
      setErrorMsg('Ya existe una ficha registrada con ese aspirante/teléfono en este plantel.');
      return;
    }

    onUpdateProspects(targetCampus, [built, ...list]);
    setFeedback(`Ficha de "${built.aspiranteNombre}" guardada en ${targetCampus === 'ramos-arizpe' ? 'Ramos Arizpe' : 'Saltillo'}.`);

    setDraft((prev) => ({
      ...EMPTY_DRAFT(targetCampus),
      secundariaNombre: keepSchoolAndAdvisor ? prev.secundariaNombre : '',
      secundariaColonia: keepSchoolAndAdvisor ? prev.secundariaColonia : '',
      asesorNombre: keepSchoolAndAdvisor ? prev.asesorNombre : '',
    }));
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(GEMINI_SCAN_PROMPT);
      setPromptCopied(true);
      window.setTimeout(() => setPromptCopied(false), 2500);
    } catch {
      setErrorMsg('No se pudo copiar automáticamente; selecciona el texto y presiona Ctrl+C.');
    }
  };

  const handleStatusChange = (id: string, estado: SecondaryProspectStatus) => {
    const now = new Date().toISOString();
    onUpdateProspects(
      campus.id,
      prospects.map((p) => (p.id === id ? { ...p, estado, updatedAt: now } : p))
    );
  };

  const handleDeleteProspect = (id: string) => {
    onUpdateProspects(
      campus.id,
      prospects.filter((p) => p.id !== id)
    );
  };

  const handleOpenWhatsApp = (
    prospect: SecondaryProspect,
    recipient: SecondaryRecipientTarget,
    fromQueue = false
  ) => {
    const phoneRaw =
      recipient === 'tutor' ? prospect.tutorTelefonoRaw : prospect.aspiranteTelefonoRaw;
    if (!phoneRaw) return;

    const template =
      recipient === 'tutor' ? settings.templateTutor : settings.templateAspirante;
    const message = renderSecondaryWhatsAppMessage(template, prospect, recipient, campus.name);
    const url = `https://wa.me/${phoneRaw}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');

    const now = new Date().toISOString();
    const nextStatus: SecondaryProspectStatus =
      prospect.estado === 'pendiente'
        ? recipient === 'tutor'
          ? 'contactado_tutor'
          : 'contactado_aspirante'
        : prospect.estado;

    onUpdateProspects(
      campus.id,
      prospects.map((p) =>
        p.id === prospect.id
          ? {
              ...p,
              estado: nextStatus,
              ultimoDestinatario: recipient,
              fechaUltimoEnvio: now,
              updatedAt: now,
            }
          : p
      )
    );

    if (fromQueue) {
      setBatchSentCount((prev) => prev + 1);
      setCooldownRemaining(Math.max(3, settings.cooldownSeconds || 12));
    }
  };

  const handleInsertVariable = (token: string) => {
    const el = templateRef.current;
    const current = activeTemplate;
    let nextText = `${current} ${token}`.trim();
    if (el) {
      const start = el.selectionStart ?? current.length;
      const end = el.selectionEnd ?? current.length;
      nextText = current.slice(0, start) + token + current.slice(end);
    }

    onUpdateSettings({
      ...settings,
      ...(targetRecipient === 'tutor'
        ? { templateTutor: nextText }
        : { templateAspirante: nextText }),
    });
  };

  const handleSaveEditedProspect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProspect) return;
    const aspPhone = normalizeMxPhone(editingProspect.aspiranteTelefonoDisplay);
    const tutPhone = normalizeMxPhone(editingProspect.tutorTelefonoDisplay);

    const updated: SecondaryProspect = {
      ...editingProspect,
      folio: (editingProspect.folio || '').trim().toUpperCase().slice(0, 40),
      aspiranteTelefonoRaw: aspPhone?.raw || '',
      aspiranteTelefonoDisplay: aspPhone?.display || editingProspect.aspiranteTelefonoDisplay.trim(),
      tutorTelefonoRaw: tutPhone?.raw || '',
      tutorTelefonoDisplay: tutPhone?.display || editingProspect.tutorTelefonoDisplay.trim(),
      updatedAt: new Date().toISOString(),
    };

    onUpdateProspects(
      campus.id,
      prospects.map((p) => (p.id === updated.id ? updated : p))
    );
    setEditingProspect(null);
    setFeedback(`Ficha de "${updated.aspiranteNombre}" actualizada.`);
  };

  const handleGeneratePrintSlips = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setErrorMsg('');

    const count = Math.max(1, Math.min(200, Math.floor(printCount || 1)));
    const startNum = Math.max(1, Math.floor(printStartNumber || 1));
    const cleanPrefix = printPrefix.trim().toUpperCase();

    setGeneratingPdf(true);
    try {
      const specs: PrintSlipSpec[] = [];
      for (let i = 0; i < count; i += 1) {
        specs.push({
          folio: formatConsecutiveFolio(cleanPrefix, startNum + i),
          plantel: campus.id,
          secundariaNombre: printPrefillSecundaria.trim(),
          secundariaColonia: printPrefillColonia.trim(),
          asesorNombre: printPrefillAsesor.trim(),
          qrTargetUrl: printQrBaseUrl.trim() || CAMPUS_PRINT_HEADERS[campus.id].defaultQrBaseUrl,
        });
      }

      const firstFolio = specs[0].folio;
      const lastFolio = specs[specs.length - 1].folio;
      const fileSlug = `${campus.id}_${firstFolio}_a_${lastFolio}`.replace(/[^a-zA-Z0-9_-]+/g, '_');

      await downloadFichasPdf(specs, `Fichas_${fileSlug}.pdf`);

      const nextStart = startNum + count;
      saveNextFolioNumber(campus.id, nextStart);
      setPrintStartNumber(nextStart);
      setFeedback(
        `PDF generado con ${count} fichas foliadas (${firstFolio} al ${lastFolio}) para ${campus.label}. El próximo folio quedó listo en #${nextStart}.`
      );
    } catch {
      setErrorMsg('No se pudo generar el PDF de fichas con QR. Intenta nuevamente.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handlePrintSingleProspect = async (p: SecondaryProspect) => {
    setErrorMsg('');
    try {
      const cfg = CAMPUS_PRINT_HEADERS[p.plantel];
      const fallbackFolio = p.folio || formatConsecutiveFolio(cfg.defaultPrefix, printStartNumber);
      const spec = prospectToPrintSpec(p, fallbackFolio, cfg.defaultQrBaseUrl);
      const slug = (p.folio || p.aspiranteNombre || 'ficha').replace(/[^a-zA-Z0-9_-]+/g, '_');
      await downloadFichasPdf([spec], `Ficha_${slug}.pdf`);
    } catch {
      setErrorMsg('No se pudo generar la ficha individual en PDF.');
    }
  };

  const handlePrintFilteredProspects = async () => {
    if (filteredProspects.length === 0) return;
    setErrorMsg('');
    setGeneratingPdf(true);
    try {
      const slice = filteredProspects.slice(0, 100);
      const cfg = CAMPUS_PRINT_HEADERS[campus.id];
      const specs = slice.map((p, idx) =>
        prospectToPrintSpec(
          p,
          p.folio || formatConsecutiveFolio(cfg.defaultPrefix, idx + 1),
          cfg.defaultQrBaseUrl
        )
      );
      await downloadFichasPdf(specs, `Fichas_Capturadas_${campus.id}.pdf`);
      setFeedback(`PDF generado con ${specs.length} fichas capturadas de ${campus.label}.`);
    } catch {
      setErrorMsg('No se pudo generar el PDF con las fichas filtradas.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const activePrintHeader = CAMPUS_PRINT_HEADERS[campus.id];
  const samplePrintFolio = formatConsecutiveFolio(
    printPrefix.trim().toUpperCase(),
    Math.max(1, Math.floor(printStartNumber || 1))
  );
  const sampleLastFolio = formatConsecutiveFolio(
    printPrefix.trim().toUpperCase(),
    Math.max(1, Math.floor(printStartNumber || 1)) +
      Math.max(1, Math.min(200, Math.floor(printCount || 1))) -
      1
  );

  return (
    <div className="space-y-6">
      {/* Header & KPI Strip */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-sky-800 tracking-wide">
              Campaña Enero · Generación Egreso Julio 2027 · Plantel {campus.label}
            </p>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Prospección de Secundarias
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Administra fichas físicas foliadas con QR y hojas de Excel por escuela, colonia y asesor, y envía invitaciones de enero por WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setIntakeTab('imprimir');
                intakeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-sky-300 bg-sky-50 hover:bg-sky-100 text-xs font-semibold text-sky-950 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4 text-sky-800" />
              <span>Imprimir Fichas QR</span>
            </button>
            <button
              type="button"
              onClick={() => downloadSecundariasTemplateXlsx(campus.label)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span>Machote Excel (.xlsx)</span>
            </button>
            <button
              type="button"
              onClick={() => exportSecundariasXlsx(prospects, campus.label)}
              disabled={prospects.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B243E] hover:bg-[#12365c] disabled:opacity-40 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Exportar {campus.label} (.xlsx)</span>
            </button>
          </div>
        </div>

        {/* 4 Tabular KPI Figures */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
          <div className="px-3 py-2 border border-slate-200 rounded-lg bg-slate-50/70">
            <p className="text-xs text-slate-600 font-medium">Fichas en {campus.label}</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{stats.total}</p>
          </div>
          <div className="px-3 py-2 border border-slate-200 rounded-lg bg-slate-50/70">
            <p className="text-xs text-slate-600 font-medium">Con Teléfono de Tutor</p>
            <p className="text-2xl font-bold text-sky-900 tabular-nums mt-1">
              {stats.withTutorPhone}
            </p>
          </div>
          <div className="px-3 py-2 border border-slate-200 rounded-lg bg-slate-50/70">
            <p className="text-xs text-slate-600 font-medium">Pendientes de Contactar</p>
            <p className="text-2xl font-bold text-amber-800 tabular-nums mt-1">{stats.pendientes}</p>
          </div>
          <div className="px-3 py-2 border border-slate-200 rounded-lg bg-slate-50/70">
            <p className="text-xs text-slate-600 font-medium">Citas e Inscritos</p>
            <p className="text-2xl font-bold text-emerald-800 tabular-nums mt-1">
              {stats.citasOInscritos}
            </p>
          </div>
        </div>
      </section>

      <PhoneContactsExportGuide defaultExpanded={false} />

      {/* Alerts */}
      {feedback && (
        <div className="flex items-start justify-between gap-3 px-4 py-3 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 text-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback('')}
            className="text-emerald-800 hover:text-emerald-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-start justify-between gap-3 px-4 py-3 rounded-xl border border-red-300 bg-red-50 text-red-900 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-700" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg('')}
            className="text-red-800 hover:text-red-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Intake Workspace: Excel Upload | Quick Manual Form | Photo/Scan OCR | Print QR Slips */}
      <section ref={intakeRef} className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <h3 className="text-base font-bold text-slate-900">
            Registro, Carga e Impresión de Fichas
          </h3>
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setIntakeTab('excel')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                intakeTab === 'excel'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Subir Excel / CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setIntakeTab('manual')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                intakeTab === 'manual'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Captura Rápida de Ficha</span>
            </button>
            <button
              type="button"
              onClick={() => setIntakeTab('escaner')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                intakeTab === 'escaner'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Fotos / Escaneo → Excel</span>
            </button>
            <button
              type="button"
              onClick={() => setIntakeTab('imprimir')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                intakeTab === 'imprimir'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir Fichas (Folio y QR)</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Upload Excel / CSV */}
        {intakeTab === 'excel' && (
          <div className="pt-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-7 space-y-2">
              <p className="text-sm font-semibold text-slate-900">
                Sube la hoja de cálculo capturada por Dirección / Secretarias
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Acepta archivos <strong>.xlsx, .xls o .csv</strong> con los 9 datos de la ficha (Secundaria, Colonia de la Escuela, Aspirante, Tel. Aspirante, Calle, Número, Colonia Domicilio, Padre/Tutor, Tel. Tutor y Asesor). Si el archivo incluye columna <strong>Plantel</strong> (Saltillo / Ramos Arizpe), el sistema separa cada registro automáticamente en su plantel; si no la trae, se guarda en <strong>{campus.label}</strong>.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv,.tsv"
                onChange={handleSpreadsheetUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => downloadSecundariasTemplateXlsx(campus.label)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-slate-600" />
                <span>Descargar Machote</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-4 h-4" />
                <span>{importing ? 'Leyendo archivo...' : 'Seleccionar Excel / CSV'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Quick Manual Entry */}
        {intakeTab === 'manual' && (
          <form onSubmit={handleSaveManualDraft} className="pt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-600">
                Orden idéntico a la ficha física. Al guardar, puedes conservar la misma secundaria y asesor para capturar todo el paquete en minutos.
              </p>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={keepSchoolAndAdvisor}
                  onChange={(e) => setKeepSchoolAndAdvisor(e.target.checked)}
                  className="rounded border-slate-300 text-sky-700"
                />
                <span>Conservar Secundaria, Colonia y Asesor para la siguiente ficha</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Folio de ficha (opcional)
                </label>
                <input
                  type="text"
                  value={draft.folio || ''}
                  onChange={(e) => setDraft({ ...draft, folio: e.target.value.toUpperCase() })}
                  placeholder={campus.id === 'ramos-arizpe' ? 'COBARA-2027-0001' : 'CBDS-2027-0001'}
                  className="w-full px-3 py-2 text-sm font-mono uppercase border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Secundaria de procedencia *
                </label>
                <input
                  type="text"
                  value={draft.secundariaNombre}
                  onChange={(e) => setDraft({ ...draft, secundariaNombre: e.target.value })}
                  placeholder="Ej. Secundaria Técnica No. 4"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Colonia ubicación escuela
                </label>
                <input
                  type="text"
                  value={draft.secundariaColonia}
                  onChange={(e) => setDraft({ ...draft, secundariaColonia: e.target.value })}
                  placeholder="Ej. Zona Centro"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre completo del aspirante *
                </label>
                <input
                  type="text"
                  value={draft.aspiranteNombre}
                  onChange={(e) => setDraft({ ...draft, aspiranteNombre: e.target.value })}
                  placeholder="Nombre y apellidos"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Teléfono del aspirante (10 dígitos)
                </label>
                <input
                  type="tel"
                  value={draft.aspiranteTelefono}
                  onChange={(e) => setDraft({ ...draft, aspiranteTelefono: e.target.value })}
                  placeholder="8441234567"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Asesor que visitó
                </label>
                <input
                  type="text"
                  value={draft.asesorNombre}
                  onChange={(e) => setDraft({ ...draft, asesorNombre: e.target.value })}
                  placeholder="Ej. Carlos Méndez"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Domicilio · Calle
                </label>
                <input
                  type="text"
                  value={draft.domicilioCalle}
                  onChange={(e) => setDraft({ ...draft, domicilioCalle: e.target.value })}
                  placeholder="Ej. Calle Hidalgo"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Número de casa
                </label>
                <input
                  type="text"
                  value={draft.domicilioNumero}
                  onChange={(e) => setDraft({ ...draft, domicilioNumero: e.target.value })}
                  placeholder="Ej. 418 / S/N"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Colonia del domicilio
                </label>
                <input
                  type="text"
                  value={draft.domicilioColonia}
                  onChange={(e) => setDraft({ ...draft, domicilioColonia: e.target.value })}
                  placeholder="Ej. Mirasierra"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre del Padre o Tutor
                </label>
                <input
                  type="text"
                  value={draft.tutorNombre}
                  onChange={(e) => setDraft({ ...draft, tutorNombre: e.target.value })}
                  placeholder="Nombre completo del papá, mamá o tutor"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Teléfono del Padre o Tutor (10 dígitos)
                </label>
                <input
                  type="tel"
                  value={draft.tutorTelefono}
                  onChange={(e) => setDraft({ ...draft, tutorTelefono: e.target.value })}
                  placeholder="8449876543"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Plantel destino
                </label>
                <select
                  value={draft.plantel}
                  onChange={(e) =>
                    setDraft({ ...draft, plantel: e.target.value as CampusId })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  <option value="saltillo">Saltillo</option>
                  <option value="ramos-arizpe">Ramos Arizpe</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#0B243E] hover:bg-[#12365c] text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Guardar Ficha</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Tab 3: Photo / Scan OCR Assistant + Paste CSV */}
        {intakeTab === 'escaner' && (
          <div className="pt-5">
            <QrPhotoDropPanel
              campusId={campus.id}
              campusLabel={campus.label}
              staffUid={staffUid}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">
                  Paso 1 · Convierte fotos de fichas manuscritas con IA
                </p>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-900 hover:bg-sky-950 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                >
                  {promptCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="w-3.5 h-3.5" />
                      <span>Copiar instrucción</span>
                    </>
                  )}
                </button>
              </div>
              <ol className="text-xs text-slate-700 space-y-1.5 list-decimal pl-4 leading-relaxed">
                <li>
                  Toma foto clara (o escanea) de <strong>5 a 8 fichas</strong> sobre la mesa.
                </li>
                <li>
                  Abre <strong>Gemini</strong> (gemini.google.com), sube las fotos y pega la instrucción de abajo.
                </li>
                <li>
                  Copia la tabla CSV que te genere (revisa si marcó algún teléfono con <code>?</code>) y pégala en el cuadro de la derecha.
                </li>
              </ol>
              <textarea
                readOnly
                rows={7}
                value={GEMINI_SCAN_PROMPT}
                className="w-full p-3 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none"
              />
            </div>

            <div className="space-y-3 flex flex-col">
              <p className="text-sm font-bold text-slate-900">
                Paso 2 · Pega aquí la tabla generada (o copiada de Excel)
              </p>
              <textarea
                rows={8}
                value={pastedCsvText}
                onChange={(e) => setPastedCsvText(e.target.value)}
                placeholder="Folio,Secundaria,Colonia Secundaria,Nombre Aspirante,Telefono Aspirante,Calle,Numero Casa,Colonia Domicilio,Nombre Padre o Tutor,Telefono Padre o Tutor,Asesor,Notas&#10;CBDS-2027-0001,Sec. Tec. 4,Centro,Juan Perez,8441234567,Hidalgo,120,Centro,Maria Lopez,8449876543,Carlos,"
                className="w-full flex-1 p-3 text-xs font-mono bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Se importará al plantel activo: <strong>{campus.label}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleImportPastedCsv}
                  disabled={importing}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-4 h-4" />
                  <span>Importar Tabla Pegada</span>
                </button>
              </div>
            </div>
            </div>
          </div>
        )}

        {/* Tab 4: Print Blank / Pre-filled Slips with Consecutive Folio & QR */}
        {intakeTab === 'imprimir' && (
          <div className="pt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleGeneratePrintSlips} className="lg:col-span-6 space-y-4">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Imprimir Talonario de Fichas con Folio Consecutivo y QR
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Genera un PDF tamaño Carta listo para imprimir (<strong>2 fichas por hoja</strong> con línea de corte). Cada ficha lleva un <strong>Folio consecutivo único</strong> y su <strong>código QR</strong> vinculado al plantel <strong>{campus.label}</strong>.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Prefijo de folio
                  </label>
                  <input
                    type="text"
                    value={printPrefix}
                    onChange={(e) => setPrintPrefix(e.target.value.toUpperCase())}
                    placeholder={activePrintHeader.defaultPrefix}
                    className="w-full px-3 py-2 text-sm font-mono uppercase border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Folio inicial (#)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99999}
                    value={printStartNumber}
                    onChange={(e) => setPrintStartNumber(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Cantidad de fichas
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={printCount}
                    onChange={(e) =>
                      setPrintCount(Math.max(1, Math.min(200, Number(e.target.value) || 1)))
                    }
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-500 mr-1">Lotes rápidos:</span>
                {[10, 20, 40, 50, 100].map((qty) => (
                  <button
                    key={qty}
                    type="button"
                    onClick={() => setPrintCount(qty)}
                    className={`px-2.5 py-1 rounded border text-xs font-mono tabular-nums cursor-pointer ${
                      printCount === qty
                        ? 'bg-[#0B243E] border-[#0B243E] text-white font-semibold'
                        : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {qty} fichas
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  URL destino del QR (se añade ?folio=... automáticamente)
                </label>
                <input
                  type="url"
                  value={printQrBaseUrl}
                  onChange={(e) => setPrintQrBaseUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
                <p className="text-xs font-semibold text-slate-700">
                  Pre-llenado opcional (dejar en blanco para fichas genéricas)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={printPrefillSecundaria}
                    onChange={(e) => setPrintPrefillSecundaria(e.target.value)}
                    placeholder="Secundaria a visitar"
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  />
                  <input
                    type="text"
                    value={printPrefillColonia}
                    onChange={(e) => setPrintPrefillColonia(e.target.value)}
                    placeholder="Colonia escuela"
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  />
                  <input
                    type="text"
                    value={printPrefillAsesor}
                    onChange={(e) => setPrintPrefillAsesor(e.target.value)}
                    placeholder="Nombre del asesor"
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-xs text-slate-600">
                  Rango: <strong className="font-mono text-slate-900">{samplePrintFolio}</strong> →{' '}
                  <strong className="font-mono text-slate-900">{sampleLastFolio}</strong>{' '}
                  <span className="text-slate-500">
                    ({Math.ceil(Math.max(1, Math.min(200, printCount || 1)) / 2)} hojas Carta)
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={generatingPdf}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B243E] hover:bg-[#12365c] disabled:opacity-50 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-4 h-4" />
                  <span>{generatingPdf ? 'Generando PDF...' : 'Generar PDF de Fichas Foliadas'}</span>
                </button>
              </div>
            </form>

            {/* Live Slip Header & QR Preview */}
            <div className="lg:col-span-6 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-sky-800" />
                  Vista previa de encabezado, Folio y QR ({campus.label})
                </span>
                <span className="text-[11px] text-slate-500">2 fichas por hoja Carta</span>
              </div>

              <div className="border border-slate-300 rounded-xl overflow-hidden bg-white shadow-sm">
                <div className="bg-[#0B243E] text-white px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold tracking-wide truncate">
                      {activePrintHeader.title}
                    </p>
                    <p className="text-[11px] text-sky-100 truncate">
                      {activePrintHeader.address}
                    </p>
                    <p className="text-[10px] font-semibold text-amber-300 mt-0.5">
                      FICHA DE DATOS · PROSPECCIÓN SECUNDARIAS · EGRESO JULIO 2027
                    </p>
                  </div>
                  <div className="bg-white rounded px-2.5 py-1 text-center shrink-0">
                    <p className="text-[9px] font-bold text-slate-500 leading-tight">
                      FOLIO DE CONTROL
                    </p>
                    <p className="text-xs font-mono font-bold text-red-700 tabular-nums">
                      {samplePrintFolio}
                    </p>
                  </div>
                </div>

                <div className="p-4 flex gap-4 items-start">
                  <div className="flex-1 space-y-2 text-[11px] text-slate-700">
                    <div className="border-b border-slate-300 pb-1 flex justify-between gap-2">
                      <span>
                        <strong>Secundaria:</strong> {printPrefillSecundaria || '____________________'}
                      </span>
                      <span>
                        <strong>Col. Esc:</strong> {printPrefillColonia || '____________'}
                      </span>
                    </div>
                    <div className="border-b border-slate-300 pb-1">
                      <strong>Nombre del Aspirante:</strong> ____________________________________
                    </div>
                    <div className="border-b border-slate-300 pb-1 flex justify-between gap-2">
                      <span>
                        <strong>Tel. Aspirante:</strong> ______________
                      </span>
                      <span>
                        <strong>Calle:</strong> ____________________
                      </span>
                    </div>
                    <div className="border-b border-slate-300 pb-1 flex justify-between gap-2">
                      <span>
                        <strong>Núm. Casa:</strong> _______
                      </span>
                      <span>
                        <strong>Colonia Domicilio:</strong> ____________________
                      </span>
                    </div>
                    <div className="border-b border-slate-300 pb-1">
                      <strong>Nombre Padre o Tutor:</strong> ____________________________________
                    </div>
                    <div className="border-b border-slate-300 pb-1 flex justify-between gap-2">
                      <span>
                        <strong>Tel. Padre/Tutor:</strong> ____________
                      </span>
                      <span>
                        <strong>Asesor:</strong> {printPrefillAsesor || '______________'}
                      </span>
                    </div>
                  </div>

                  <div className="w-28 shrink-0 border border-slate-200 bg-slate-50 rounded-lg p-2 text-center">
                    {printPreviewQrUrl ? (
                      <img
                        src={printPreviewQrUrl}
                        alt={`Código QR ${samplePrintFolio}`}
                        className="w-24 h-24 mx-auto rounded bg-white"
                      />
                    ) : (
                      <div className="w-24 h-24 mx-auto bg-white border border-slate-200 rounded flex items-center justify-center text-[10px] text-slate-400">
                        QR
                      </div>
                    )}
                    <p className="text-[9px] font-bold text-[#0B243E] leading-tight mt-1.5">
                      ESCANEA PARA REGISTRO E INFO
                    </p>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 font-mono truncate">
                QR apunta a: {buildSlipQrUrl(printQrBaseUrl, samplePrintFolio)}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Dirección Summary: Breakdown by Advisor and by School */}
      {prospects.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-sky-800" />
              <h3 className="text-sm font-bold text-slate-900">
                Reporte Rápido para Dirección · Fichas por Asesor y por Secundaria ({campus.label})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowSummaryPanel((v) => !v)}
              className="text-xs font-semibold text-sky-800 hover:underline cursor-pointer"
            >
              {showSummaryPanel ? 'Ocultar resumen' : 'Ver resumen'}
            </button>
          </div>

          {showSummaryPanel && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 mt-4 border-t border-slate-200">
              <div>
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  Por Asesor (clic para filtrar)
                </p>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-48 overflow-y-auto">
                  {advisorBreakdown.map(([name, count]) => {
                    const active = advisorFilter === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() =>
                          setAdvisorFilter((prev) =>
                            prev === name || name === 'Sin asesor asignado' ? 'todos' : name
                          )
                        }
                        className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                          active ? 'bg-sky-50 text-sky-950 font-semibold' : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <span className="truncate pr-3">{name}</span>
                        <span className="font-mono tabular-nums font-semibold shrink-0">
                          {count} fichas
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  Por Secundaria Visitada (clic para filtrar)
                </p>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-48 overflow-y-auto">
                  {schoolBreakdown.map((item) => {
                    const active = schoolFilter === item.name;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() =>
                          setSchoolFilter((prev) =>
                            prev === item.name || item.name === 'Secundaria sin especificar'
                              ? 'todas'
                              : item.name
                          )
                        }
                        className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                          active ? 'bg-sky-50 text-sky-950 font-semibold' : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <span className="truncate pr-3">
                          {item.name}
                          {item.colony ? (
                            <span className="text-slate-500 font-normal"> · {item.colony}</span>
                          ) : null}
                        </span>
                        <span className="font-mono tabular-nums font-semibold shrink-0">
                          {item.count} fichas
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Controlled 20-by-20 WhatsApp Queue */}
      <section ref={queueRef} className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Cola de Envío por WhatsApp (20 en 20) · Secundarias 2027
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Elige si la tanda actual se enviará al <strong>Padre o Tutor</strong> (recomendado para inscripciones) o al <strong>Aspirante</strong>.
              </p>
            </div>
          </div>

          {/* Recipient Toggle */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => {
                setTargetRecipient('tutor');
                setSkippedIds([]);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                targetRecipient === 'tutor'
                  ? 'bg-[#0B243E] text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Enviar a Padre / Tutor
            </button>
            <button
              type="button"
              onClick={() => {
                setTargetRecipient('aspirante');
                setSkippedIds([]);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                targetRecipient === 'aspirante'
                  ? 'bg-[#0B243E] text-white'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Enviar a Aspirante
            </button>
          </div>
        </div>

        {/* Message Template + Batch Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-700">
                Plantilla para {targetRecipient === 'tutor' ? 'Padre o Tutor' : 'Aspirante'}
              </label>
              <select
                value=""
                onChange={(e) => {
                  const chosen = SECONDARY_TEMPLATES.find((t) => t.id === e.target.value);
                  if (!chosen) return;
                  onUpdateSettings({
                    ...settings,
                    ...(targetRecipient === 'tutor'
                      ? { templateTutor: chosen.body }
                      : { templateAspirante: chosen.body }),
                  });
                }}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-800"
              >
                <option value="">Cargar plantilla sugerida...</option>
                {SECONDARY_TEMPLATES.filter((t) => t.target === targetRecipient).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              ref={templateRef}
              rows={4}
              value={activeTemplate}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  ...(targetRecipient === 'tutor'
                    ? { templateTutor: e.target.value }
                    : { templateAspirante: e.target.value }),
                })
              }
              className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500 mr-1">Insertar variable:</span>
              {[
                '{tutor}',
                '{aspirante}',
                '{secundaria}',
                '{colonia_escuela}',
                '{asesor}',
                '{plantel}',
              ].map((tok) => (
                <button
                  key={tok}
                  type="button"
                  onClick={() => handleInsertVariable(tok)}
                  className="px-2 py-1 text-[11px] font-mono bg-slate-100 hover:bg-slate-200 text-slate-800 rounded border border-slate-200 cursor-pointer"
                >
                  {tok}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Queue Card & Controls */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                Tanda #{batchNumber}: <strong className="tabular-nums">{batchSentCount}/{batchLimit}</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {recommendedHours ? 'Horario recomendado (9:00–19:00)' : 'Fuera de horario (9:00–19:00)'}
              </span>
            </div>

            {hasActiveFilters && (
              <label className="flex items-center gap-2 text-xs font-medium text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={queueOnlyFiltered}
                  onChange={(e) => setQueueOnlyFiltered(e.target.checked)}
                />
                <span>
                  Enviar solo a las fichas filtradas abajo ({pendingQueue.length} pendientes con teléfono)
                </span>
              </label>
            )}

            {batchReached ? (
              <div className="p-4 border border-amber-300 bg-amber-50 rounded-lg space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
                  <PauseCircle className="w-4 h-4" />
                  <span>Tanda de {batchLimit} completada</span>
                </div>
                <p className="text-xs text-amber-800">
                  Descansa unos minutos antes de iniciar la siguiente tanda de {batchLimit} mensajes para proteger tu número de WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBatchSentCount(0);
                    setBatchNumber((n) => n + 1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-xs font-semibold text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Iniciar tanda #{batchNumber + 1}</span>
                </button>
              </div>
            ) : nextProspect ? (
              <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/70 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {targetRecipient === 'tutor' ? 'Padre / Tutor destino' : 'Aspirante destino'} · Quedan{' '}
                      <span className="tabular-nums font-semibold">{pendingQueue.length}</span>
                    </p>
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {targetRecipient === 'tutor'
                        ? nextProspect.tutorNombre || `Padre/Tutor de ${nextProspect.aspiranteNombre}`
                        : nextProspect.aspiranteNombre}
                    </p>
                    <p className="text-xs text-slate-600 tabular-nums mt-0.5">
                      Tel:{' '}
                      <strong>
                        {targetRecipient === 'tutor'
                          ? nextProspect.tutorTelefonoDisplay
                          : nextProspect.aspiranteTelefonoDisplay}
                      </strong>{' '}
                      · Aspirante: {nextProspect.aspiranteNombre}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {nextProspect.secundariaNombre || 'Sin secundaria'} · Asesor:{' '}
                      {nextProspect.asesorNombre || 'N/D'}
                    </p>
                  </div>
                </div>

                <div className="p-2.5 bg-white border border-slate-200 rounded text-xs text-slate-700 leading-relaxed max-h-28 overflow-y-auto">
                  {renderSecondaryWhatsAppMessage(
                    activeTemplate,
                    nextProspect,
                    targetRecipient,
                    campus.name
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={cooldownRemaining > 0}
                    onClick={() => handleOpenWhatsApp(nextProspect, targetRecipient, true)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {cooldownRemaining > 0
                        ? `Espera ${cooldownRemaining}s...`
                        : 'Abrir WhatsApp y marcar enviado'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSkippedIds((prev) => [...prev, nextProspect.id])}
                    className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Saltar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(nextProspect.id, 'baja')}
                    className="px-3 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-800 cursor-pointer"
                  >
                    Baja
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 text-xs text-slate-600">
                No hay fichas pendientes con teléfono válido de{' '}
                <strong>{targetRecipient === 'tutor' ? 'Padre / Tutor' : 'Aspirante'}</strong>{' '}
                {hasActiveFilters && queueOnlyFiltered ? 'para los filtros seleccionados' : `en ${campus.label}`}.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Directory Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-700" />
            <h3 className="text-base font-bold text-slate-900">
              Base de Fichas · {campus.label}
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">
              ({filteredProspects.length} de {prospects.length})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {filteredProspects.length > 0 && (
              <button
                type="button"
                onClick={handlePrintFilteredProspects}
                disabled={generatingPdf}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5 text-sky-800" />
                <span>
                  {generatingPdf
                    ? 'Generando...'
                    : `Imprimir filtradas (.pdf)${filteredProspects.length > 100 ? ' (100 máx)' : ''}`}
                </span>
              </button>
            )}
            {hasActiveFilters && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setQueueOnlyFiltered(true);
                    queueRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Ir a Cola de 20 en 20</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSchoolFilter('todas');
                    setColonyFilter('todas');
                    setAdvisorFilter('todos');
                    setStatusFilter('todos');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Limpiar filtros
                </button>
              </>
            )}
          </div>
        </div>

        {/* Search + 4 Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar folio, aspirante, tutor, secundaria, colonia, asesor o teléfono..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <select
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
          >
            <option value="todas">Todas las secundarias ({schoolOptions.length})</option>
            {schoolOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={colonyFilter}
            onChange={(e) => setColonyFilter(e.target.value)}
            className="px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
          >
            <option value="todas">Todas las colonias ({colonyOptions.length})</option>
            {colonyOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={advisorFilter}
              onChange={(e) => setAdvisorFilter(e.target.value)}
              className="px-2 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
            >
              <option value="todos">Asesor (Todos)</option>
              {advisorOptions.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'todos' | SecondaryProspectStatus)
              }
              className="px-2 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-800"
            >
              <option value="todos">Estado (Todos)</option>
              {(Object.keys(SECONDARY_STATUS_META) as SecondaryProspectStatus[]).map((st) => (
                <option key={st} value={st}>
                  {SECONDARY_STATUS_META[st].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        {filteredProspects.length === 0 ? (
          <div className="py-12 px-4 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50/50">
            <School className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-800">
              {prospects.length === 0
                ? `Aún no hay fichas registradas en ${campus.label}`
                : 'Ninguna ficha coincide con los filtros actuales'}
            </p>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              {prospects.length === 0
                ? 'Descarga el Machote Excel, sube el archivo de las secretarias o captura fichas manualmente arriba.'
                : 'Prueba limpiando los filtros o cambiando el texto de búsqueda.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Aspirante y Domicilio</th>
                  <th className="py-2.5 px-3 font-semibold">Secundaria y Asesor</th>
                  <th className="py-2.5 px-3 font-semibold">Padre o Tutor</th>
                  <th className="py-2.5 px-3 font-semibold">Estado</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Acciones WhatsApp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredProspects.slice(0, visibleLimit).map((p) => {
                  const address = formatSecondaryAddress(p);
                  const meta = SECONDARY_STATUS_META[p.estado];
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 align-top">
                      <td className="py-2.5 px-3">
                        {p.folio && (
                          <p className="font-mono tabular-nums text-[11px] font-bold text-red-700 mb-0.5">
                            Folio: {p.folio}
                          </p>
                        )}
                        <p className="font-semibold text-slate-900">{p.aspiranteNombre}</p>
                        {p.aspiranteTelefonoDisplay && (
                          <p className="text-slate-600 font-mono tabular-nums mt-0.5">
                            Asp: {p.aspiranteTelefonoDisplay}
                          </p>
                        )}
                        {address && (
                          <p className="text-slate-500 mt-0.5">{address}</p>
                        )}
                      </td>

                      <td className="py-2.5 px-3">
                        <p className="font-medium text-slate-900">
                          {p.secundariaNombre || 'Sin secundaria'}
                        </p>
                        {p.secundariaColonia && (
                          <p className="text-slate-500">Col. {p.secundariaColonia}</p>
                        )}
                        {p.asesorNombre && (
                          <p className="text-sky-900 font-medium mt-0.5">
                            Asesor: {p.asesorNombre}
                          </p>
                        )}
                      </td>

                      <td className="py-2.5 px-3">
                        <p className="font-medium text-slate-900">
                          {p.tutorNombre || 'Sin nombre de tutor'}
                        </p>
                        {p.tutorTelefonoDisplay ? (
                          <p className="text-slate-700 font-mono tabular-nums mt-0.5">
                            Tut: {p.tutorTelefonoDisplay}
                          </p>
                        ) : (
                          <p className="text-slate-400 mt-0.5">Sin teléfono de tutor</p>
                        )}
                      </td>

                      <td className="py-2.5 px-3">
                        <select
                          value={p.estado}
                          onChange={(e) =>
                            handleStatusChange(p.id, e.target.value as SecondaryProspectStatus)
                          }
                          className={`px-2 py-1 rounded border text-xs font-medium cursor-pointer ${meta.className}`}
                        >
                          {(Object.keys(SECONDARY_STATUS_META) as SecondaryProspectStatus[]).map(
                            (st) => (
                              <option key={st} value={st}>
                                {SECONDARY_STATUS_META[st].label}
                              </option>
                            )
                          )}
                        </select>
                        {p.notas && (
                          <p className="text-[11px] text-slate-500 mt-1 max-w-[180px] truncate" title={p.notas}>
                            {p.notas}
                          </p>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={!p.tutorTelefonoRaw}
                            onClick={() => handleOpenWhatsApp(p, 'tutor', false)}
                            title={
                              p.tutorTelefonoRaw
                                ? 'Enviar WhatsApp al Padre o Tutor'
                                : 'Sin teléfono de tutor'
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold cursor-pointer whitespace-nowrap"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Tutor</span>
                          </button>

                          <button
                            type="button"
                            disabled={!p.aspiranteTelefonoRaw}
                            onClick={() => handleOpenWhatsApp(p, 'aspirante', false)}
                            title={
                              p.aspiranteTelefonoRaw
                                ? 'Enviar WhatsApp al Aspirante'
                                : 'Sin teléfono de aspirante'
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-sky-300 bg-sky-50 hover:bg-sky-100 disabled:bg-slate-100 disabled:border-slate-200 disabled:text-slate-400 text-sky-900 font-semibold cursor-pointer whitespace-nowrap"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>Aspirante</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handlePrintSingleProspect(p)}
                            title="Imprimir ficha con Folio y QR (.pdf)"
                            className="p-1.5 rounded border border-slate-200 hover:bg-sky-50 hover:text-sky-900 text-slate-600 cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditingProspect(p)}
                            title="Editar ficha"
                            className="p-1.5 rounded border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteProspect(p.id)}
                            title="Eliminar ficha"
                            className="p-1.5 rounded border border-slate-200 hover:bg-red-50 hover:text-red-700 text-slate-500 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {filteredProspects.length > visibleLimit && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setVisibleLimit((v) => v + 80)}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              Mostrar 80 fichas más ({filteredProspects.length - visibleLimit} restantes)
            </button>
          </div>
        )}
      </section>

      {/* Edit Modal */}
      {editingProspect && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEditedProspect}
            className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h4 className="text-base font-bold text-slate-900">Editar Ficha de Secundaria</h4>
              <button
                type="button"
                onClick={() => setEditingProspect(null)}
                className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Folio de ficha</label>
                <input
                  type="text"
                  value={editingProspect.folio || ''}
                  onChange={(e) =>
                    setEditingProspect({
                      ...editingProspect,
                      folio: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder={
                    editingProspect.plantel === 'ramos-arizpe'
                      ? 'COBARA-2027-0001'
                      : 'CBDS-2027-0001'
                  }
                  className="w-full px-3 py-2 font-mono uppercase border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Secundaria</label>
                <input
                  type="text"
                  value={editingProspect.secundariaNombre}
                  onChange={(e) =>
                    setEditingProspect({ ...editingProspect, secundariaNombre: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Colonia de la escuela
                </label>
                <input
                  type="text"
                  value={editingProspect.secundariaColonia}
                  onChange={(e) =>
                    setEditingProspect({ ...editingProspect, secundariaColonia: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nombre del Aspirante
                </label>
                <input
                  type="text"
                  value={editingProspect.aspiranteNombre}
                  onChange={(e) =>
                    setEditingProspect({ ...editingProspect, aspiranteNombre: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Teléfono Aspirante
                </label>
                <input
                  type="text"
                  value={editingProspect.aspiranteTelefonoDisplay}
                  onChange={(e) =>
                    setEditingProspect({
                      ...editingProspect,
                      aspiranteTelefonoDisplay: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Calle</label>
                <input
                  type="text"
                  value={editingProspect.domicilioCalle}
                  onChange={(e) =>
                    setEditingProspect({ ...editingProspect, domicilioCalle: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Número</label>
                  <input
                    type="text"
                    value={editingProspect.domicilioNumero}
                    onChange={(e) =>
                      setEditingProspect({ ...editingProspect, domicilioNumero: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Colonia domicilio
                  </label>
                  <input
                    type="text"
                    value={editingProspect.domicilioColonia}
                    onChange={(e) =>
                      setEditingProspect({ ...editingProspect, domicilioColonia: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nombre Padre o Tutor
                </label>
                <input
                  type="text"
                  value={editingProspect.tutorNombre}
                  onChange={(e) =>
                    setEditingProspect({ ...editingProspect, tutorNombre: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Teléfono Padre o Tutor
                </label>
                <input
                  type="text"
                  value={editingProspect.tutorTelefonoDisplay}
                  onChange={(e) =>
                    setEditingProspect({
                      ...editingProspect,
                      tutorTelefonoDisplay: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Asesor</label>
                <input
                  type="text"
                  value={editingProspect.asesorNombre}
                  onChange={(e) =>
                    setEditingProspect({ ...editingProspect, asesorNombre: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notas</label>
                <input
                  type="text"
                  value={editingProspect.notas}
                  onChange={(e) =>
                    setEditingProspect({ ...editingProspect, notas: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditingProspect(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#0B243E] hover:bg-[#12365c] text-xs font-semibold text-white cursor-pointer"
              >
                Guardar cambios
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
