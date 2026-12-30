import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckSquare,
  Download,
  HelpCircle,
  Printer,
} from 'lucide-react';
import {
  CAMPANAS_GUIDE_META,
  CAMPANAS_GUIDE_SECTIONS,
  DAILY_CHECKLIST,
  QUICK_TROUBLESHOOTING,
} from '../data/campanasGuideData';
import { downloadCampanasGuidePdf } from '../utils/campanasGuidePdf';

interface CampanasTrainingGuideProps {
  onOpenSecundarias: () => void;
  onOpenGeneral: () => void;
}

export const CampanasTrainingGuide: React.FC<CampanasTrainingGuideProps> = ({
  onOpenSecundarias,
  onOpenGeneral,
}) => {
  const jumpTo = (id: string) => {
    document.getElementById(`guia-sec-${id}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              Capacitación para secretarias · {CAMPANAS_GUIDE_META.updatedLabel}
            </p>
            <h2 className="text-2xl font-bold text-[#0B243E] tracking-tight">
              Guía paso a paso para usar el módulo de Campañas
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Sigue cada sección en orden la primera vez. Puedes imprimir esta página o descargarla en PDF tamaño Carta para tenerla siempre junto a la computadora de inscripciones.
            </p>
          </div>

          <div className="print:hidden flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => downloadCampanasGuidePdf()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B243E] hover:bg-[#12385E] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Descargar Guía en PDF</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Imprimir</span>
            </button>
          </div>
        </div>

        {/* Quick Index */}
        <div className="print:hidden pt-4 border-t border-slate-200 space-y-2">
          <p className="text-xs font-semibold text-slate-500">Ir directo a una sección:</p>
          <div className="flex flex-wrap gap-2">
            {CAMPANAS_GUIDE_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => jumpTo(sec.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 hover:border-sky-300 text-xs font-medium text-[#0B243E] transition-colors cursor-pointer"
              >
                <span className="font-mono font-bold text-sky-800 tabular-nums">{sec.code}.</span>
                <span>{sec.title.split('(')[0].trim()}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Sections */}
      <div className="space-y-6">
        {CAMPANAS_GUIDE_SECTIONS.map((sec) => (
          <section
            key={sec.id}
            id={`guia-sec-${sec.id}`}
            className="rounded-xl border border-slate-200 bg-white overflow-hidden scroll-mt-24"
          >
            <div className="bg-[#0B243E] text-white px-5 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-amber-400 text-[#0B243E] font-mono text-sm font-bold flex items-center justify-center shrink-0 tabular-nums">
                  {sec.code}
                </span>
                <h3 className="text-base sm:text-lg font-bold leading-snug">
                  {sec.title}
                </h3>
              </div>

              {(sec.id === 'general' || sec.id === 'descargar-contactos' || sec.id === 'imprimir-qr' || sec.id === 'excel' || sec.id === 'qr-fotos' || sec.id === 'whatsapp') && (
                <button
                  type="button"
                  onClick={sec.id === 'general' || sec.id === 'descargar-contactos' ? onOpenGeneral : onOpenSecundarias}
                  className="print:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white cursor-pointer whitespace-nowrap"
                >
                  <span>Practicar aquí</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="space-y-1">
                <p className="text-sm text-slate-700 leading-relaxed">{sec.subtitle}</p>
                <p className="text-xs font-medium text-sky-800">
                  Dónde entrar: <strong className="text-[#0B243E]">{sec.whereToClick}</strong>
                </p>
              </div>

              <ol className="space-y-4">
                {sec.steps.map((step, idx) => (
                  <li key={step.title} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-sky-50 border border-sky-200 text-sky-900 font-mono text-xs font-bold flex items-center justify-center mt-0.5 shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm font-bold text-[#0B243E]">{step.title}</p>
                      <p className="text-sm text-slate-700 leading-relaxed">{step.detail}</p>
                      {step.tip && (
                        <p className="text-xs text-sky-900 bg-sky-50/80 border border-sky-200/80 rounded-lg px-3 py-2 mt-1">
                          <strong>Consejo:</strong> {step.tip}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>

              {sec.warning && (
                <div className="rounded-lg border border-amber-300 bg-amber-50/90 px-4 py-3 flex items-start gap-2.5 text-sm text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="leading-relaxed">
                    <strong>Importante:</strong> {sec.warning}
                  </p>
                </div>
              )}
            </div>
          </section>
        ))}
      </div>

      {/* Daily Checklist + Quick Troubleshooting */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#0B243E]">
            <CheckSquare className="w-5 h-5 text-emerald-700" aria-hidden="true" />
            <h3 className="text-lg font-bold">Rutina diaria recomendada</h3>
          </div>
          <ul className="space-y-3">
            {DAILY_CHECKLIST.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                <span className="w-4 h-4 rounded border border-slate-400 shrink-0 mt-1" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#0B243E]">
            <HelpCircle className="w-5 h-5 text-sky-700" aria-hidden="true" />
            <h3 className="text-lg font-bold">¿Qué hago si...? (Dudas frecuentes)</h3>
          </div>
          <div className="divide-y divide-slate-200">
            {QUICK_TROUBLESHOOTING.map((faq) => (
              <div key={faq.problem} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <p className="text-sm font-bold text-[#0B243E]">{faq.problem}</p>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.solution}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
