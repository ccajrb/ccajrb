import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Headphones, MessageCircle, MessageSquare, Phone, Send, X } from 'lucide-react';
import {
  COMPLAINTS_WHATSAPP_CONTACTS,
  DEFAULT_ADVISOR_CONTACTS,
  type AdvisorContact,
  type CampusConfig,
} from '../campusConfig';

interface FloatingAdvisorButtonProps {
  campus: CampusConfig;
  advisors?: AdvisorContact[];
  onOpenInquiry: () => void;
}

export const FloatingAdvisorButton: React.FC<FloatingAdvisorButtonProps> = ({
  campus,
  advisors = DEFAULT_ADVISOR_CONTACTS,
  onOpenInquiry,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { theme } = campus;

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const primaryAdvisor = advisors[0] || DEFAULT_ADVISOR_CONTACTS[0];

  const prefilledMessage = encodeURIComponent(
    `Hola, soy aspirante de ${campus.name} y me gustaría recibir orientación de un asesor sobre inscripciones y modalidades.`
  );

  const complaintsMessage = encodeURIComponent(
    `Hola, me comunico desde la página de ${campus.name} para enviar una queja o sugerencia:`
  );

  return (
    <div
      ref={containerRef}
      className="fixed bottom-5 right-5 z-40 print:hidden flex flex-col items-end gap-3"
    >
      {/* Floating Advisor Contact Popover */}
      {open && (
        <div
          role="dialog"
          aria-label="Contacto directo con asesores"
          className="w-[calc(100vw-2.5rem)] max-w-xs sm:w-80 rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-slate-900"
        >
          <div className={`${theme.primaryBg} text-white px-4 py-3.5 flex items-center justify-between gap-3`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`w-8 h-8 rounded-lg bg-amber-400 ${theme.primaryText} flex items-center justify-center shrink-0`}>
                <Headphones className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold leading-tight truncate">
                  Asesores Académicos
                </p>
                <p className="text-[11px] text-sky-200 truncate">
                  Atención inmediata · {campus.label}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar menú de contacto"
              className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-2.5 max-h-[65vh] overflow-y-auto">
            <p className="text-xs text-slate-600 leading-relaxed">
              ¿Tienes dudas sobre requisitos, horarios, pagos o tu folio? Contáctanos en este momento:
            </p>

            {/* WhatsApp Lines */}
            {advisors.map((adv) => (
              <a
                key={adv.id}
                href={`https://wa.me/${adv.raw}?text=${prefilledMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/80 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MessageCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div className="min-w-0">
                    <p className={`text-xs font-bold ${theme.primaryText} truncate`}>
                      {adv.name}
                    </p>
                    <p className="text-xs font-mono text-emerald-800 tabular-nums">
                      {adv.display}
                    </p>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              </a>
            ))}

            {/* Direct Phone Call */}
            <a
              href={`tel:+${primaryAdvisor.raw}`}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Phone className={`w-4 h-4 ${theme.secondaryText} shrink-0`} />
                <div className="min-w-0">
                  <p className={`text-xs font-bold ${theme.primaryText}`}>
                    Llamar al plantel
                  </p>
                  <p className="text-xs font-mono text-slate-600 tabular-nums">
                    {primaryAdvisor.display}
                  </p>
                </div>
              </div>
              <span className={`text-[11px] font-semibold ${theme.secondaryText}`}>Marcar</span>
            </a>

            {/* Open Inquiry Form Modal */}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenInquiry();
              }}
              className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs font-bold transition-colors cursor-pointer`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Solicitar que un asesor me contacte</span>
            </button>

            {/* Quejas y Sugerencias WhatsApp */}
            <div className="pt-2.5 mt-1 border-t border-slate-200 space-y-2">
              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-800">
                  Quejas y Sugerencias (WhatsApp)
                </p>
              </div>
              {COMPLAINTS_WHATSAPP_CONTACTS.map((contact) => (
                <a
                  key={contact.id}
                  href={`https://wa.me/${contact.raw}?text=${complaintsMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MessageCircle className="w-4 h-4 text-amber-700 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-slate-900 truncate">
                        {contact.name}
                      </p>
                      <p className="text-xs font-mono text-amber-900 tabular-nums">
                        {contact.display}
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Contactar con un asesor"
        className={`inline-flex items-center gap-2.5 pl-4 pr-5 py-3 rounded-full ${theme.primaryBg} ${theme.primaryHoverBg} text-white border border-amber-400/60 shadow-xl transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400`}
      >
        <span className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-xs">
          {open ? <X className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
        </span>
        <span className="text-xs sm:text-sm font-bold whitespace-nowrap">
          {open ? 'Cerrar contacto' : 'Contactar asesor'}
        </span>
      </button>
    </div>
  );
};
