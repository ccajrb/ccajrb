import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Filter,
  MessageCircle,
  PauseCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import type { CampusConfig } from '../campusConfig';
import {
  CAMPAIGN_TEMPLATES,
  createDefaultCampaign,
  exportCampaignCsv,
  isWithinRecommendedSendHours,
  matchesContactSearch,
  normalizeMxPhone,
  parsePastedContactsText,
  parseSpreadsheetFile,
  parseVCardText,
  renderCampaignMessage,
  type CampaignContact,
  type CampaignContactStatus,
  type ParsedContactCandidate,
  type WhatsAppCampaign,
} from '../utils/campaignContacts';
import { PhoneContactsExportGuide } from './PhoneContactsExportGuide';

export interface PlantApplicantImportItem {
  id: string;
  nombreCompleto: string;
  telefono: string;
  modalidad: string;
  folio: string;
}

export interface PlantInquiryImportItem {
  id: string;
  studentName: string;
  phone: string;
  modality: string;
  folio: string;
}

interface WhatsAppCampaignModuleProps {
  campus: CampusConfig;
  staffToken?: string;
  localOnlyMode?: boolean;
  staffApplicants?: PlantApplicantImportItem[];
  staffInquiries?: PlantInquiryImportItem[];
  onCloseLocalMode?: () => void;
}

const LOCAL_STORAGE_KEY = 'cobara_whatsapp_campaigns_v1';

const STATUS_BADGE: Record<
  CampaignContactStatus,
  { label: string; className: string }
> = {
  pendiente: {
    label: 'Pendiente',
    className: 'bg-slate-100 border-slate-300 text-slate-800',
  },
  enviado: {
    label: 'Enviado',
    className: 'bg-sky-50 border-sky-300 text-sky-900',
  },
  respondio: {
    label: 'Respondió',
    className: 'bg-amber-50 border-amber-300 text-amber-900',
  },
  inscrito: {
    label: 'Inscrito',
    className: 'bg-emerald-50 border-emerald-300 text-emerald-900',
  },
  baja: {
    label: 'Baja (No enviar)',
    className: 'bg-red-50 border-red-300 text-red-800',
  },
};

function readLocalCampaigns(defaultCampusName: string): WhatsAppCampaign[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [createDefaultCampaign(defaultCampusName)];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as WhatsAppCampaign[];
    }
  } catch {
    // Ignore localStorage parse failures
  }
  return [createDefaultCampaign(defaultCampusName)];
}

function writeLocalCampaigns(campaigns: WhatsAppCampaign[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(campaigns));
  } catch {
    // Ignore storage quota errors
  }
}

export const WhatsAppCampaignModule: React.FC<WhatsAppCampaignModuleProps> = ({
  campus,
  staffToken = '',
  localOnlyMode = false,
  staffApplicants = [],
  staffInquiries = [],
  onCloseLocalMode,
}) => {
  const { theme } = campus;

  const [campaigns, setCampaigns] = useState<WhatsAppCampaign[]>(() =>
    readLocalCampaigns(campus.name)
  );
  const [activeCampaignId, setActiveCampaignId] = useState<string>('');
  const [loadingServer, setLoadingServer] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<string>('');
  const [syncError, setSyncError] = useState<string>('');

  // Campaign creation / renaming
  const [newCampaignName, setNewCampaignName] = useState<string>('');
  const [showNewCampaignInput, setShowNewCampaignInput] = useState<boolean>(false);

  // Import panel tabs
  const [importMode, setImportMode] = useState<'archivo' | 'vcf' | 'pegar' | 'manual'>('archivo');
  const [pastedText, setPastedText] = useState<string>('');
  const [manualName, setManualName] = useState<string>('');
  const [manualPhone, setManualPhone] = useState<string>('');
  const [manualCampus, setManualCampus] = useState<string>(campus.label);
  const [manualInterest, setManualInterest] = useState<string>('Preparatoria');
  const [importingFile, setImportingFile] = useState<boolean>(false);
  const [importFeedback, setImportFeedback] = useState<string>('');
  const [importError, setImportError] = useState<string>('');

  // Controlled batch & queue state
  const [batchSentCount, setBatchSentCount] = useState<number>(0);
  const [batchNumber, setBatchNumber] = useState<number>(1);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);

  // Contact table search, filters & queue sync
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'todos' | CampaignContactStatus>('todos');
  const [queueOnlyFiltered, setQueueOnlyFiltered] = useState<boolean>(true);
  const [visibleLimit, setVisibleLimit] = useState<number>(80);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const vcfInputRef = useRef<HTMLInputElement>(null);
  const templateRef = useRef<HTMLTextAreaElement>(null);
  const queueCardRef = useRef<HTMLDivElement>(null);
  const hasLoadedServerRef = useRef<boolean>(false);

  // Ensure activeCampaignId stays valid
  useEffect(() => {
    if (campaigns.length === 0) return;
    if (!activeCampaignId || !campaigns.some((c) => c.id === activeCampaignId)) {
      setActiveCampaignId(campaigns[0].id);
    }
  }, [campaigns, activeCampaignId]);

  // Load campaigns from server when staffToken is present
  useEffect(() => {
    if (!staffToken || localOnlyMode) return;
    let cancelled = false;
    setLoadingServer(true);
    setSyncError('');

    fetch('/api/staff/campaigns', {
      headers: { Authorization: `Bearer ${staffToken}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('No se pudieron cargar las campañas.');
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        hasLoadedServerRef.current = true;
        if (Array.isArray(data?.campaigns) && data.campaigns.length > 0) {
          setCampaigns(data.campaigns);
          writeLocalCampaigns(data.campaigns);
        } else {
          const local = readLocalCampaigns(campus.name);
          setCampaigns(local);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSyncError('Trabajando con respaldo local; no se pudo sincronizar con el servidor.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingServer(false);
      });

    return () => {
      cancelled = true;
    };
  }, [staffToken, localOnlyMode, campus.name]);

  // Persist campaigns helper (localStorage + server PUT if authenticated)
  const saveTimeoutRef = useRef<number | null>(null);
  const persistCampaigns = (next: WhatsAppCampaign[], immediate = false) => {
    setCampaigns(next);
    writeLocalCampaigns(next);

    if (!staffToken || localOnlyMode) {
      setSyncStatus('Guardado en esta computadora');
      return;
    }

    if (saveTimeoutRef.current) {
      window.clearTimeout(saveTimeoutRef.current);
    }

    const pushToServer = async () => {
      try {
        const res = await fetch('/api/staff/campaigns', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${staffToken}`,
          },
          body: JSON.stringify({ campaigns: next }),
        });
        if (!res.ok) throw new Error('Error al guardar');
        setSyncStatus('Sincronizado con el servidor');
        setSyncError('');
      } catch {
        setSyncError('Guardado localmente; pendiente de sincronizar con el servidor.');
      }
    };

    if (immediate) {
      void pushToServer();
    } else {
      setSyncStatus('Guardando...');
      saveTimeoutRef.current = window.setTimeout(pushToServer, 450);
    }
  };

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        window.clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Cooldown countdown ticker
  useEffect(() => {
    if (cooldownRemaining <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownRemaining]);

  const activeCampaign = useMemo(() => {
    return campaigns.find((c) => c.id === activeCampaignId) || campaigns[0];
  }, [campaigns, activeCampaignId]);

  const updateActiveCampaign = (
    updater: (prev: WhatsAppCampaign) => WhatsAppCampaign,
    immediate = false
  ) => {
    if (!activeCampaign) return;
    const now = new Date().toISOString();
    const next = campaigns.map((c) =>
      c.id === activeCampaign.id ? { ...updater(c), updatedAt: now } : c
    );
    persistCampaigns(next, immediate);
  };

  // Merge parsed candidates into active campaign with strict deduplication
  const mergeCandidatesIntoCampaign = (
    candidates: ParsedContactCandidate[],
    sourceLabel: string
  ) => {
    if (!activeCampaign) return;
    setImportError('');
    setImportFeedback('');

    const existingKeys = new Set(
      activeCampaign.contacts.map((c) => normalizeMxPhone(c.phoneRaw)?.key10 || c.phoneRaw)
    );
    const seenInBatch = new Set<string>();
    const toAdd: CampaignContact[] = [];
    let duplicates = 0;
    let invalid = 0;
    const now = new Date().toISOString();

    for (const item of candidates) {
      const normalized = normalizeMxPhone(item.phoneInput);
      if (!normalized) {
        invalid += 1;
        continue;
      }
      if (existingKeys.has(normalized.key10) || seenInBatch.has(normalized.key10)) {
        duplicates += 1;
        continue;
      }
      seenInBatch.add(normalized.key10);

      toAdd.push({
        id: `cnt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: (item.name || 'Aspirante').trim().slice(0, 100),
        phoneRaw: normalized.raw,
        phoneDisplay: normalized.display,
        campus: (item.campus || campus.label).trim().slice(0, 60),
        interest: (item.interest || 'Inscripción Enero').trim().slice(0, 80),
        source: item.source || sourceLabel,
        status: 'pendiente',
        notes: (item.notes || '').trim().slice(0, 180),
        updatedAt: now,
      });
    }

    if (toAdd.length === 0) {
      setImportError(
        `No se agregaron contactos nuevos desde ${sourceLabel}. Duplicados omitidos: ${duplicates} · Sin teléfono válido de 10 dígitos: ${invalid}.`
      );
      return;
    }

    updateActiveCampaign(
      (prev) => ({
        ...prev,
        contacts: [...prev.contacts, ...toAdd],
      }),
      true
    );

    setImportFeedback(
      `Se importaron ${toAdd.length} contactos nuevos desde ${sourceLabel}. Duplicados omitidos: ${duplicates} · Sin teléfono válido: ${invalid}.`
    );
  };

  const handleSpreadsheetUpload = async (file: File | null) => {
    if (!file) return;
    setImportingFile(true);
    setImportError('');
    setImportFeedback('');
    try {
      const candidates = await parseSpreadsheetFile(file);
      if (candidates.length === 0) {
        setImportError(
          'No se detectaron teléfonos mexicanos válidos (10 dígitos) en el archivo seleccionado.'
        );
        return;
      }
      mergeCandidatesIntoCampaign(candidates, file.name);
    } catch {
      setImportError(
        'No se pudo leer el archivo. Asegúrate de que sea un Excel (.xlsx / .xls) o CSV válido.'
      );
    } finally {
      setImportingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleVCardUpload = async (file: File | null) => {
    if (!file) return;
    setImportingFile(true);
    setImportError('');
    setImportFeedback('');
    try {
      const text = await file.text();
      const candidates = parseVCardText(text);
      if (candidates.length === 0) {
        setImportError('No se encontraron teléfonos válidos dentro del archivo .vcf.');
        return;
      }
      mergeCandidatesIntoCampaign(candidates, file.name);
    } catch {
      setImportError('No se pudo leer el archivo de contactos (.vcf).');
    } finally {
      setImportingFile(false);
      if (vcfInputRef.current) vcfInputRef.current.value = '';
    }
  };

  const handleImportPasted = () => {
    if (!pastedText.trim()) {
      setImportError('Pega al menos un nombre o teléfono para importar.');
      return;
    }
    const candidates = parsePastedContactsText(pastedText);
    if (candidates.length === 0) {
      setImportError('No se encontraron números válidos de 10 dígitos en el texto pegado.');
      return;
    }
    mergeCandidatesIntoCampaign(candidates, 'lista pegada');
    setPastedText('');
  };

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!normalizeMxPhone(manualPhone)) {
      setImportError('Ingresa un teléfono válido de 10 dígitos.');
      return;
    }
    mergeCandidatesIntoCampaign(
      [
        {
          name: manualName.trim() || 'Aspirante',
          phoneInput: manualPhone,
          campus: manualCampus,
          interest: manualInterest,
          source: 'manual',
        },
      ],
      'registro manual'
    );
    setManualName('');
    setManualPhone('');
  };

  const handleImportFromPlant = () => {
    const candidates: ParsedContactCandidate[] = [
      ...staffApplicants.map((a) => ({
        name: a.nombreCompleto,
        phoneInput: a.telefono,
        campus: campus.label,
        interest: a.modalidad,
        notes: `Folio ${a.folio}`,
        source: 'aspirantes',
      })),
      ...staffInquiries.map((inq) => ({
        name: inq.studentName,
        phoneInput: inq.phone,
        campus: campus.label,
        interest: inq.modality,
        notes: `Solicitud ${inq.folio}`,
        source: 'solicitudes',
      })),
    ];

    if (candidates.length === 0) {
      setImportError('Aún no hay aspirantes o solicitudes cargados en este plantel.');
      return;
    }
    mergeCandidatesIntoCampaign(candidates, `registros de ${campus.label}`);
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCampaignName.trim();
    if (!clean) return;
    const base = createDefaultCampaign(campus.label);
    const created: WhatsAppCampaign = {
      ...base,
      name: clean.slice(0, 80),
    };
    const next = [created, ...campaigns];
    persistCampaigns(next, true);
    setActiveCampaignId(created.id);
    setNewCampaignName('');
    setShowNewCampaignInput(false);
    setBatchSentCount(0);
    setBatchNumber(1);
    setSkippedIds([]);
  };

  const handleDeleteCampaign = () => {
    if (!activeCampaign || campaigns.length <= 1) return;
    const remaining = campaigns.filter((c) => c.id !== activeCampaign.id);
    persistCampaigns(remaining, true);
    setActiveCampaignId(remaining[0]?.id || '');
    setBatchSentCount(0);
    setBatchNumber(1);
    setSkippedIds([]);
  };

  const insertTemplateVariable = (token: string) => {
    if (!activeCampaign) return;
    const el = templateRef.current;
    if (!el) {
      updateActiveCampaign((prev) => ({
        ...prev,
        template: `${prev.template} ${token}`.trim(),
      }));
      return;
    }
    const start = el.selectionStart ?? activeCampaign.template.length;
    const end = el.selectionEnd ?? start;
    const nextVal =
      activeCampaign.template.slice(0, start) +
      token +
      activeCampaign.template.slice(end);
    updateActiveCampaign((prev) => ({ ...prev, template: nextVal }));
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  // Statistics
  const stats = useMemo(() => {
    const contacts = activeCampaign?.contacts || [];
    return contacts.reduce(
      (acc, c) => {
        acc.total += 1;
        acc[c.status] += 1;
        return acc;
      },
      { total: 0, pendiente: 0, enviado: 0, respondio: 0, inscrito: 0, baja: 0 }
    );
  }, [activeCampaign]);

  const trimmedSearch = searchQuery.trim();
  const isQueueFilteredBySearch = Boolean(trimmedSearch) && queueOnlyFiltered;

  // Queue contacts: pending, optionally filtered by active search, not skipped in current cycle
  const pendingQueue = useMemo(() => {
    if (!activeCampaign) return [];
    return activeCampaign.contacts.filter((c) => {
      if (c.status !== 'pendiente' || skippedIds.includes(c.id)) return false;
      if (isQueueFilteredBySearch) {
        return matchesContactSearch(c, trimmedSearch);
      }
      return true;
    });
  }, [activeCampaign, skippedIds, isQueueFilteredBySearch, trimmedSearch]);

  const currentQueueContact = pendingQueue[0] || null;
  const batchLimit = activeCampaign?.batchSize || 20;
  const batchPaused = batchSentCount >= batchLimit && pendingQueue.length > 0;
  const withinRecommendedHours = isWithinRecommendedSendHours();

  const markContactStatus = (
    contactId: string,
    status: CampaignContactStatus,
    recordSentTimestamp = false
  ) => {
    const now = new Date().toISOString();
    updateActiveCampaign((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) =>
        c.id === contactId
          ? {
              ...c,
              status,
              sentAt: recordSentTimestamp ? now : c.sentAt,
              updatedAt: now,
            }
          : c
      ),
    }));
  };

  const handleQueueSendClick = (contact: CampaignContact) => {
    markContactStatus(contact.id, 'enviado', true);
    setBatchSentCount((prev) => prev + 1);
    const cd = activeCampaign?.cooldownSeconds ?? 12;
    if (cd > 0) {
      setCooldownRemaining(cd);
    }
  };

  const handleSkipInQueue = (contactId: string) => {
    setSkippedIds((prev) => [...prev, contactId]);
  };

  const handleStartNextBatch = () => {
    setBatchSentCount(0);
    setBatchNumber((prev) => prev + 1);
    setCooldownRemaining(0);
    setSkippedIds([]);
  };

  const handleResetSentToPending = () => {
    if (!activeCampaign) return;
    const now = new Date().toISOString();
    updateActiveCampaign(
      (prev) => ({
        ...prev,
        contacts: prev.contacts.map((c) =>
          c.status === 'enviado' ? { ...c, status: 'pendiente', updatedAt: now } : c
        ),
      }),
      true
    );
    setBatchSentCount(0);
    setBatchNumber(1);
    setSkippedIds([]);
  };

  const handleClearPending = () => {
    if (!activeCampaign) return;
    updateActiveCampaign(
      (prev) => ({
        ...prev,
        contacts: prev.contacts.filter((c) => c.status !== 'pendiente'),
      }),
      true
    );
    setSkippedIds([]);
  };

  const filteredContacts = useMemo(() => {
    if (!activeCampaign) return [];
    return activeCampaign.contacts.filter((c) => {
      if (statusFilter !== 'todos' && c.status !== statusFilter) return false;
      if (!trimmedSearch) return true;
      return matchesContactSearch(c, trimmedSearch);
    });
  }, [activeCampaign, trimmedSearch, statusFilter]);

  const filteredPendingCount = useMemo(() => {
    if (!activeCampaign || !trimmedSearch) return 0;
    return activeCampaign.contacts.filter(
      (c) => c.status === 'pendiente' && matchesContactSearch(c, trimmedSearch)
    ).length;
  }, [activeCampaign, trimmedSearch]);

  const visibleContacts = useMemo(
    () => filteredContacts.slice(0, visibleLimit),
    [filteredContacts, visibleLimit]
  );

  if (!activeCampaign) return null;

  const currentPreviewMessage = currentQueueContact
    ? renderCampaignMessage(activeCampaign.template, currentQueueContact, campus.name)
    : renderCampaignMessage(
        activeCampaign.template,
        {
          id: 'preview',
          name: 'Sofía Martínez',
          phoneRaw: '528440000000',
          phoneDisplay: '844-000-00-00',
          campus: campus.label,
          interest: 'Preparatoria Presencial',
          source: 'manual',
          status: 'pendiente',
          notes: '',
          updatedAt: '',
        },
        campus.name
      );

  const currentWaUrl = currentQueueContact
    ? `https://wa.me/${currentQueueContact.phoneRaw}?text=${encodeURIComponent(
        currentPreviewMessage
      )}`
    : '#';

  return (
    <div className="space-y-5">
      {/* Header + Safety Banner */}
      <div className={`rounded-2xl ${theme.primaryBg} text-white p-5 shadow-sm space-y-4`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                Campañas WhatsApp · Cola Controlada de Inscripciones
              </h3>
              <p className="text-xs text-slate-200 leading-relaxed">
                Importa contactos desde tu celular (.vcf), Excel/CSV o registros del plantel y envía por lotes seguros sin bots prohibidos.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            {localOnlyMode && onCloseLocalMode && (
              <button
                type="button"
                onClick={onCloseLocalMode}
                className="px-3.5 py-2 rounded-lg bg-white text-slate-900 text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                Volver a acceso
              </button>
            )}
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border ${
                withinRecommendedHours
                  ? 'bg-emerald-600 border-emerald-400 text-white'
                  : 'bg-amber-400 border-amber-300 text-slate-900'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>
                {withinRecommendedHours
                  ? 'Horario óptimo de envío (9:00–19:00)'
                  : 'Fuera de horario (recomendado 9:00–19:00)'}
              </span>
            </span>
          </div>
        </div>

        {/* Campaign Selector Bar */}
        <div className="pt-3 border-t border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="campaign-select" className="text-xs font-semibold text-amber-300">
              Campaña activa:
            </label>
            <select
              id="campaign-select"
              value={activeCampaign.id}
              onChange={(e) => {
                setActiveCampaignId(e.target.value);
                setBatchSentCount(0);
                setBatchNumber(1);
                setSkippedIds([]);
                setCooldownRemaining(0);
              }}
              className="rounded-lg bg-white text-slate-900 px-3 py-1.5 text-xs font-bold border border-slate-200 focus:outline-none max-w-xs"
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.contacts.length})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowNewCampaignInput((prev) => !prev)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nueva campaña</span>
            </button>

            {campaigns.length > 1 && (
              <button
                type="button"
                onClick={handleDeleteCampaign}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer"
                title="Eliminar campaña actual"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Eliminar</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-200">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span>
              {loadingServer
                ? 'Cargando campañas...'
                : syncError || syncStatus || 'Listo (sin riesgo de bloqueo)'}
            </span>
          </div>
        </div>

        {showNewCampaignInput && (
          <form
            onSubmit={handleCreateCampaign}
            className="flex flex-col sm:flex-row gap-2 pt-2"
          >
            <input
              type="text"
              value={newCampaignName}
              onChange={(e) => setNewCampaignName(e.target.value)}
              placeholder="Nombre de la nueva campaña (ej. Prepa Abierta Enero Saltillo)"
              className="flex-1 rounded-lg bg-white text-slate-900 px-3 py-2 text-xs font-semibold border border-slate-200 focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold cursor-pointer"
            >
              Crear campaña
            </button>
          </form>
        )}
      </div>

      {/* End-to-End Workflow & Phone Contacts Export Guide */}
      <PhoneContactsExportGuide
        defaultExpanded={activeCampaign.contacts.length === 0}
        onSelectImportMode={(mode) => {
          setImportMode(mode);
          setImportError('');
          setImportFeedback('');
        }}
      />

      {/* KPI Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total lista', value: stats.total, color: theme.primaryText },
          { label: 'Pendientes', value: stats.pendiente, color: 'text-slate-800' },
          { label: 'Enviados', value: stats.enviado, color: 'text-sky-800' },
          { label: 'Respondieron', value: stats.respondio, color: 'text-amber-800' },
          { label: 'Inscritos', value: stats.inscrito, color: 'text-emerald-700' },
          { label: 'Baja / Omitir', value: stats.baja, color: 'text-red-700' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-xs"
          >
            <p className="text-[11px] font-medium text-slate-500">{kpi.label}</p>
            <p className={`mt-1 text-xl font-bold ${kpi.color} tabular-nums`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Main 2-column Workspace: Left = Queue & Template | Right = Importer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* LEFT (7 cols): Message Template + Active Controlled Queue */}
        <div className="xl:col-span-7 space-y-5">
          {/* Active Queue Card */}
          <div
            ref={queueCardRef}
            className="rounded-2xl bg-white border border-slate-200 shadow-xs p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h4 className={`text-sm sm:text-base font-bold ${theme.primaryText}`}>
                  Cola de Envío Controlado · Lote #{batchNumber}
                </h4>
                <p className="text-xs text-slate-500">
                  Enviados en este lote:{' '}
                  <strong className="font-mono tabular-nums">
                    {batchSentCount} / {batchLimit}
                  </strong>{' '}
                  · Pendientes en cola:{' '}
                  <strong className="font-mono tabular-nums">{pendingQueue.length}</strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                  <span>Lote:</span>
                  <select
                    value={activeCampaign.batchSize}
                    onChange={(e) =>
                      updateActiveCampaign((prev) => ({
                        ...prev,
                        batchSize: Number(e.target.value),
                      }))
                    }
                    className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-bold text-slate-800"
                  >
                    <option value={10}>10</option>
                    <option value={20}>20 (Rec.)</option>
                    <option value={30}>30</option>
                    <option value={50}>50</option>
                  </select>
                </label>

                <label className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                  <span>Pausa:</span>
                  <select
                    value={activeCampaign.cooldownSeconds}
                    onChange={(e) =>
                      updateActiveCampaign((prev) => ({
                        ...prev,
                        cooldownSeconds: Number(e.target.value),
                      }))
                    }
                    className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-bold text-slate-800"
                  >
                    <option value={0}>Sin pausa</option>
                    <option value={8}>8 seg</option>
                    <option value={12}>12 seg (Rec.)</option>
                    <option value={20}>20 seg</option>
                  </select>
                </label>
              </div>
            </div>

            {trimmedSearch && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs ${
                  isQueueFilteredBySearch
                    ? 'bg-sky-50 border-sky-200 text-sky-950'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Filter className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isQueueFilteredBySearch ? (
                      <>
                        Cola filtrada por búsqueda: <strong>&ldquo;{trimmedSearch}&rdquo;</strong> (
                        {pendingQueue.length} pendientes)
                      </>
                    ) : (
                      <>
                        Mostrando toda la campaña en cola (búsqueda activa:{' '}
                        <strong>&ldquo;{trimmedSearch}&rdquo;</strong>)
                      </>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setQueueOnlyFiltered((prev) => !prev);
                      setSkippedIds([]);
                    }}
                    className="px-2.5 py-1 rounded-md bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-bold text-slate-800 cursor-pointer"
                  >
                    {isQueueFilteredBySearch ? 'Usar toda la lista' : `Filtrar cola (${filteredPendingCount})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSkippedIds([]);
                    }}
                    className="px-2.5 py-1 rounded-md bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-semibold text-slate-600 cursor-pointer"
                  >
                    Quitar búsqueda
                  </button>
                </div>
              </div>
            )}

            {/* Batch Progress Bar */}
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round((batchSentCount / batchLimit) * 100))}%`,
                }}
              />
            </div>

            {batchPaused ? (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <PauseCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-amber-950">
                      Completaste el lote de {batchLimit} mensajes
                    </p>
                    <p className="text-xs text-amber-900 mt-0.5">
                      Para proteger tu línea, descansa unos minutos antes de continuar con el siguiente bloque (quedan {pendingQueue.length} pendientes).
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleStartNextBatch}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-bold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Iniciar Lote #{batchNumber + 1}</span>
                </button>
              </div>
            ) : currentQueueContact ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      Siguiente en cola
                    </span>
                    <h5 className={`text-base font-bold ${theme.primaryText}`}>
                      {currentQueueContact.name}
                    </h5>
                    <p className="text-xs text-slate-700 font-mono tabular-nums">
                      WhatsApp: {currentQueueContact.phoneDisplay} · {currentQueueContact.campus} ·{' '}
                      {currentQueueContact.interest}
                    </p>
                  </div>

                  {cooldownRemaining > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-100 border border-amber-300 text-xs font-bold text-amber-900 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Pausa sugerida: {cooldownRemaining}s</span>
                    </span>
                  )}
                </div>

                <div className="rounded-lg bg-white border border-emerald-200 p-3">
                  <p className="text-[11px] font-semibold text-slate-500 mb-1">
                    Vista previa del mensaje que se enviará:
                  </p>
                  <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                    {currentPreviewMessage}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={currentWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleQueueSendClick(currentQueueContact)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>
                      {cooldownRemaining > 0
                        ? `Abrir WhatsApp (${cooldownRemaining}s)`
                        : 'Enviar por WhatsApp y avanzar'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleSkipInQueue(currentQueueContact.id)}
                    className="px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Saltar por ahora
                  </button>

                  <button
                    type="button"
                    onClick={() => markContactStatus(currentQueueContact.id, 'baja')}
                    className="px-3.5 py-2.5 rounded-lg bg-white border border-red-200 hover:bg-red-50 text-xs font-semibold text-red-700 cursor-pointer"
                  >
                    Marcar Baja
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center space-y-2">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
                <p className="text-sm font-bold text-slate-800">
                  {stats.total === 0
                    ? 'Aún no hay contactos en esta campaña'
                    : 'No quedan contactos pendientes en la cola'}
                </p>
                <p className="text-xs text-slate-500">
                  {stats.total === 0
                    ? 'Importa tu archivo de Excel, CSV, contactos .vcf del celular o pega tu lista en el panel derecho.'
                    : 'Todos los contactos activos ya fueron enviados, respondieron o están marcados como Baja.'}
                </p>
              </div>
            )}
          </div>

          {/* Template Editor */}
          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className={`text-sm sm:text-base font-bold ${theme.primaryText}`}>
                  Plantilla del Mensaje Personalizado
                </h4>
                <p className="text-xs text-slate-500">
                  Elige una plantilla base para enero o personaliza tu propio texto con variables.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CAMPAIGN_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() =>
                    updateActiveCampaign((prev) => ({ ...prev, template: tpl.body }))
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-800 cursor-pointer"
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <textarea
              ref={templateRef}
              rows={4}
              value={activeCampaign.template}
              onChange={(e) =>
                updateActiveCampaign((prev) => ({ ...prev, template: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-slate-600 focus:outline-none leading-relaxed"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500 mr-1">
                Insertar dato:
              </span>
              {[
                { token: '{nombre}', label: 'Primer nombre' },
                { token: '{nombre_completo}', label: 'Nombre completo' },
                { token: '{plantel}', label: 'Plantel' },
                { token: '{modalidad}', label: 'Modalidad' },
              ].map((v) => (
                <button
                  key={v.token}
                  type="button"
                  onClick={() => insertTemplateVariable(v.token)}
                  className={`px-2 py-1 rounded-md border text-[11px] font-mono font-semibold cursor-pointer ${theme.tintBg} ${theme.tintBorder} ${theme.tintText} hover:opacity-85`}
                >
                  + {v.label} ({v.token})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT (5 cols): Multi-Source Importer */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className={`text-sm sm:text-base font-bold ${theme.primaryText}`}>
                  Importar Prospectos del Teléfono o Excel
                </h4>
                <p className="text-xs text-slate-500">
                  Detecta automáticamente teléfonos de 10 dígitos y omite duplicados.
                </p>
              </div>
            </div>

            {/* One-click import from school database if available */}
            {(staffApplicants.length > 0 || staffInquiries.length > 0) && (
              <button
                type="button"
                onClick={handleImportFromPlant}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-bold transition-colors cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>
                  Importar registros de este plantel ({staffApplicants.length + staffInquiries.length})
                </span>
              </button>
            )}

            {/* Source Selector Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
              {[
                { id: 'archivo', label: 'Excel / CSV', icon: <FileSpreadsheet className="w-3.5 h-3.5" /> },
                { id: 'vcf', label: 'Celular (.vcf)', icon: <Smartphone className="w-3.5 h-3.5" /> },
                { id: 'pegar', label: 'Pegar lista', icon: <Upload className="w-3.5 h-3.5" /> },
                { id: 'manual', label: 'Manual', icon: <UserPlus className="w-3.5 h-3.5" /> },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setImportMode(t.id as typeof importMode);
                    setImportError('');
                    setImportFeedback('');
                  }}
                  className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    importMode === t.id
                      ? `${theme.primaryBg} text-white shadow-xs`
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {importMode === 'archivo' && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 space-y-3 text-center">
                <FileSpreadsheet className="w-8 h-8 text-emerald-700 mx-auto" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-800">
                    Sube un archivo Excel (.xlsx, .xls) o CSV
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Compatible con exportaciones de <strong>Google Contacts</strong> (contacts.google.com) o tus hojas de Excel con columnas Nombre y Teléfono.
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv,.ods,.txt"
                  onChange={(e) => handleSpreadsheetUpload(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={importingFile}
                  onClick={() => fileInputRef.current?.click()}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs font-bold cursor-pointer disabled:opacity-50`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{importingFile ? 'Procesando archivo...' : 'Seleccionar Excel o CSV'}</span>
                </button>
              </div>
            )}

            {importMode === 'vcf' && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 space-y-3 text-center">
                <Smartphone className="w-8 h-8 text-sky-700 mx-auto" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-800">
                    Sube archivo de contactos (.vcf) de tu teléfono
                  </p>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    <strong>Android:</strong> Contactos → Corregir y administrar → Exportar a archivo (.vcf).<br />
                    <strong>Samsung:</strong> Contactos → ≡ → Administrar contactos → Exportar.<br />
                    <strong>iPhone:</strong> icloud.com/contacts → ⚙ → Exportar vCard (.vcf).<br />
                    Revisa arriba la guía detallada por dispositivo.
                  </p>
                </div>
                <input
                  ref={vcfInputRef}
                  type="file"
                  accept=".vcf,.vcard,text/vcard"
                  onChange={(e) => handleVCardUpload(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={importingFile}
                  onClick={() => vcfInputRef.current?.click()}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs font-bold cursor-pointer disabled:opacity-50`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{importingFile ? 'Leyendo contactos...' : 'Seleccionar archivo .vcf'}</span>
                </button>
              </div>
            )}

            {importMode === 'pegar' && (
              <div className="space-y-2.5">
                <p className="text-[11px] text-slate-600">
                  Pega renglones desde Excel, WhatsApp o notas (ejemplo: <code>Juan Pérez, 8441234567</code> o solo números por línea):
                </p>
                <textarea
                  rows={5}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder={'Juan Pérez, 8441226323, Saltillo, Prepa Abierta\nMaría López\t8448802874\n8444435511'}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono text-slate-800 focus:border-slate-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleImportPasted}
                  className={`w-full py-2 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs font-bold cursor-pointer`}
                >
                  Importar lista pegada
                </button>
              </div>
            )}

            {importMode === 'manual' && (
              <form onSubmit={handleAddManual} className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Nombre del prospecto
                  </label>
                  <input
                    type="text"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="Ej. Carlos Mendoza"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-slate-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    WhatsApp (10 dígitos) *
                  </label>
                  <input
                    type="tel"
                    value={manualPhone}
                    onChange={(e) => setManualPhone(e.target.value)}
                    placeholder="8441234567"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-mono focus:border-slate-600 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Plantel
                    </label>
                    <input
                      type="text"
                      value={manualCampus}
                      onChange={(e) => setManualCampus(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-slate-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Modalidad / Interés
                    </label>
                    <input
                      type="text"
                      value={manualInterest}
                      onChange={(e) => setManualInterest(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-slate-600 focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className={`w-full py-2 rounded-lg ${theme.primaryBg} ${theme.primaryHoverBg} text-white text-xs font-bold cursor-pointer`}
                >
                  Agregar a la campaña
                </button>
              </form>
            )}

            {importError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{importError}</span>
              </div>
            )}
            {importFeedback && (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{importFeedback}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contact List & Management Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setQueueOnlyFiltered(true);
                    setSkippedIds([]);
                    setVisibleLimit(80);
                  }}
                  placeholder="Buscar ej. prepa abierta, 844..."
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs focus:border-slate-600 focus:outline-none"
                />
              </div>

              <div className="inline-flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as 'todos' | CampaignContactStatus);
                    setVisibleLimit(80);
                  }}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-800"
                >
                  <option value="todos">Todos ({stats.total})</option>
                  <option value="pendiente">Pendientes ({stats.pendiente})</option>
                  <option value="enviado">Enviados ({stats.enviado})</option>
                  <option value="respondio">Respondieron ({stats.respondio})</option>
                  <option value="inscrito">Inscritos ({stats.inscrito})</option>
                  <option value="baja">Bajas ({stats.baja})</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={activeCampaign.contacts.length === 0}
                onClick={() => exportCampaignCsv(activeCampaign)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar Excel (CSV)</span>
              </button>

              {stats.enviado > 0 && (
                <button
                  type="button"
                  onClick={handleResetSentToPending}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
                  title="Permite volver a enviar a quienes estaban marcados como Enviado (respeta Bajas)"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reabrir enviados</span>
                </button>
              )}

              {stats.pendiente > 0 && (
                <button
                  type="button"
                  onClick={handleClearPending}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Limpiar pendientes</span>
                </button>
              )}
            </div>
          </div>

          {trimmedSearch && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
              <p className="text-slate-600">
                Coinciden{' '}
                <strong className="text-slate-900 tabular-nums">
                  {filteredContacts.length}
                </strong>{' '}
                de <span className="tabular-nums">{activeCampaign.contacts.length}</span>{' '}
                contactos ({filteredPendingCount} pendientes)
              </p>

              <div className="flex flex-wrap items-center gap-2">
                {filteredPendingCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setQueueOnlyFiltered(true);
                      setSkippedIds([]);
                      queueCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Ir a Cola de 20 en 20 ({filteredPendingCount} pendientes)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSkippedIds([]);
                    setVisibleLimit(80);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Limpiar búsqueda
                </button>
              </div>
            </div>
          )}
        </div>

        {filteredContacts.length === 0 ? (
          <div className="p-8 text-center text-xs sm:text-sm text-slate-500">
            No hay contactos que coincidan con el filtro actual.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
            {visibleContacts.map((contact) => {
              const badge = STATUS_BADGE[contact.status];
              const msg = renderCampaignMessage(
                activeCampaign.template,
                contact,
                campus.name
              );
              const waLink = `https://wa.me/${contact.phoneRaw}?text=${encodeURIComponent(
                msg
              )}`;

              return (
                <div
                  key={contact.id}
                  className="p-3.5 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0 space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={`text-sm font-bold ${theme.primaryText} truncate`}>
                        {contact.name}
                      </p>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Origen: {contact.source}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span className="font-mono font-semibold tabular-nums text-slate-800">
                        {contact.phoneDisplay}
                      </span>
                      <span>· {contact.campus}</span>
                      <span>· {contact.interest}</span>
                      {contact.sentAt && (
                        <span className="text-[11px] text-sky-700">
                          · Enviado: {new Date(contact.sentAt).toLocaleString('es-MX')}
                        </span>
                      )}
                    </div>

                    <input
                      type="text"
                      value={contact.notes}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateActiveCampaign((prev) => ({
                          ...prev,
                          contacts: prev.contacts.map((c) =>
                            c.id === contact.id ? { ...c, notes: val } : c
                          ),
                        }));
                      }}
                      placeholder="Nota de seguimiento (ej. Pide informes el sábado)..."
                      className="w-full max-w-md rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 focus:border-slate-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Estado de ${contact.name}`}
                      value={contact.status}
                      onChange={(e) =>
                        markContactStatus(
                          contact.id,
                          e.target.value as CampaignContactStatus,
                          e.target.value === 'enviado'
                        )
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="enviado">Enviado</option>
                      <option value="respondio">Respondió</option>
                      <option value="inscrito">Inscrito</option>
                      <option value="baja">Baja (No enviar)</option>
                    </select>

                    {contact.status !== 'baja' && (
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleQueueSendClick(contact)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        updateActiveCampaign(
                          (prev) => ({
                            ...prev,
                            contacts: prev.contacts.filter((c) => c.id !== contact.id),
                          }),
                          true
                        )
                      }
                      aria-label={`Eliminar ${contact.name}`}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
            {filteredContacts.length > visibleLimit && (
              <div className="p-4 bg-slate-50 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((prev) => prev + 100)}
                  className="px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  Mostrar 100 más (mostrando {visibleContacts.length} de {filteredContacts.length})
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
