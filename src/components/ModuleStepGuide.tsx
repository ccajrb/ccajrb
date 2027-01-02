import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  HelpCircle,
  MessageCircle,
  Printer,
  Search,
  ExternalLink,
} from 'lucide-react';
import {
  MODULE_GUIDES,
  buildFullDirectorGuideText,
  buildSingleGuideWhatsAppText,
  getGuideById,
  type GuideModuleId,
} from '../data/directorGuides';

interface ModuleStepGuideProps {
  moduleId: GuideModuleId;
  defaultOpen?: boolean;
  compact?: boolean;
  className?: string;
}

export const ModuleStepGuide: React.FC<ModuleStepGuideProps> = ({
  moduleId,
  defaultOpen = false,
  compact = false,
  className = '',
}) => {
  const guide = getGuideById(moduleId);
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState(false);

  if (!guide) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildSingleGuideWhatsAppText(guide));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const waUrl = `https://wa.me/?text=${encodeURIComponent(buildSingleGuideWhatsAppText(guide))}`;

  return (
    <div
      className={`rounded-2xl border border-sky-200 bg-sky-50/70 shadow-sm overflow-hidden print:hidden ${className}`}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-3 text-left hover:bg-sky-100/60 transition-colors cursor-pointer ${
          compact ? 'px-3.5 py-2.5' : 'px-4 py-3'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#0B243E] text-amber-400 flex items-center justify-center shrink-0">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-[#0B243E] truncate">
              Guía paso a paso: {guide.shortTitle}
            </p>
            {!open && (
              <p className="text-[11px] text-slate-600 truncate">
                Toca aquí para ver cómo usar este módulo o enviarlo por WhatsApp.
              </p>
            )}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B243E] shrink-0">
          <span className="hidden sm:inline">{open ? 'Ocultar' : 'Ver pasos'}</span>
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </span>
      </button>

      {open && (
        <div className="border-t border-sky-200 bg-white px-4 py-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              <strong className="text-slate-900">Acceso:</strong> {guide.accessPath} ·{' '}
              <strong className="text-slate-900">Uso:</strong> {guide.audience}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-800 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copiado' : 'Copiar pasos'}</span>
              </button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb85a] text-[11px] font-bold text-white"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Enviar por WhatsApp</span>
              </a>
            </div>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed">{guide.summary}</p>

          <ol className="space-y-1.5 text-xs text-slate-800">
            {guide.steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-md bg-[#0B243E] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>

          <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            <strong>Recomendación:</strong> {guide.tip}
          </p>
        </div>
      )}
    </div>
  );
};

interface DirectorGuideViewProps {
  onOpenAdminModule?: (moduleId: string) => void;
}

export const DirectorGuideView: React.FC<DirectorGuideViewProps> = ({
  onOpenAdminModule,
}) => {
  const [search, setSearch] = useState('');
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return MODULE_GUIDES;
    return MODULE_GUIDES.filter((g) => {
      const hay = `${g.title} ${g.summary} ${g.audience} ${g.accessPath} ${g.steps.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [search]);

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(buildFullDirectorGuideText());
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2500);
    } catch {
      setCopiedAll(false);
    }
  };

  const handleCopySingle = async (id: GuideModuleId) => {
    const guide = getGuideById(id);
    if (!guide) return;
    try {
      await navigator.clipboard.writeText(buildSingleGuideWhatsAppText(guide));
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const fullWaUrl = `https://wa.me/?text=${encodeURIComponent(
    '*GUÍA RÁPIDA DE MÓDULOS · DIRECCIÓN*\n' +
      'Panel único: https://prepaenlinea.com.mx/admin/\n' +
      'Saltillo: https://prepaenlinea.com.mx\n' +
      'Ramos Arizpe: https://prepaenlinea.live\n\n' +
      'Entra a /admin/ y abre "Guía paso a paso" en el menú izquierdo para consultar las instrucciones de cada módulo e imprimirlas en PDF.'
  )}`;

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="bg-[#0B243E] text-white rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wide">
            <BookOpen className="w-4 h-4" />
            <span>Manual de Inicio Rápido</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold">
            Guía paso a paso para la Directora
          </h2>
          <p className="text-xs sm:text-sm text-sky-100">
            Instrucciones prácticas de los {MODULE_GUIDES.length} módulos del sistema (Saltillo y Ramos Arizpe). Puedes copiarlas, enviarlas por WhatsApp o imprimirlas en PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden shrink-0">
          <button
            type="button"
            onClick={() => void handleCopyAll()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B243E] text-xs font-bold cursor-pointer"
          >
            {copiedAll ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedAll ? 'Guía copiada' : 'Copiar guía completa'}</span>
          </button>
          <a
            href={fullWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1fb85a] text-white text-xs font-bold"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Enviar enlace por WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative print:hidden">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Buscar módulo o tarea (ej. bitácora, foto, corte de caja, contrato, WhatsApp)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-[#0B243E] focus:outline-none shadow-sm"
        />
      </div>

      {/* Module cards */}
      <div className="space-y-3.5">
        {filtered.map((guide) => {
          const singleWaUrl = `https://wa.me/?text=${encodeURIComponent(
            buildSingleGuideWhatsAppText(guide)
          )}`;
          return (
            <section
              key={guide.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3 break-inside-avoid"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-[#0B243E]">
                    {guide.order}. {guide.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    <strong className="text-slate-700">Acceso:</strong> {guide.accessPath} ·{' '}
                    <strong className="text-slate-700">Quién lo usa:</strong> {guide.audience}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 print:hidden shrink-0">
                  {onOpenAdminModule && guide.adminModuleLink && (
                    <button
                      type="button"
                      onClick={() => onOpenAdminModule(guide.adminModuleLink!)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B243E] hover:bg-[#13355A] text-white text-[11px] font-bold cursor-pointer"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Abrir módulo</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleCopySingle(guide.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
                  >
                    {copiedId === guide.id ? (
                      <Check className="w-3 h-3 text-emerald-700" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    <span>{copiedId === guide.id ? 'Copiado' : 'Copiar'}</span>
                  </button>
                  <a
                    href={singleWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb85a] text-[11px] font-bold text-white"
                  >
                    <MessageCircle className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">{guide.summary}</p>

              <ol className="space-y-2 text-xs text-slate-800">
                {guide.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-md bg-slate-100 border border-slate-300 text-[#0B243E] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>

              <p className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                <strong>Recomendación:</strong> {guide.tip}
              </p>
            </section>
          );
        })}
      </div>
    </div>
  );
};
