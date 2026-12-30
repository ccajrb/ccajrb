import React from 'react';
import { MapPin, MessageCircle, MessageSquare, ExternalLink } from 'lucide-react';
import {
  COMPLAINTS_WHATSAPP_CONTACTS,
  DEFAULT_ADVISOR_CONTACTS,
  type AdvisorContact,
  type CampusConfig,
  type CampusId,
} from '../campusConfig';
import { SepCoahuilaMark } from './SchoolCrest';

interface EnrollmentAndFooterProps {
  campus: CampusConfig;
  onSelectCampus?: (id: CampusId) => void;
  onOpenPayment: () => void;
  onOpenRegister: () => void;
  onOpenInfoModal: (topic: 'plataforma' | 'compromisos') => void;
  visitorCount: string;
  advisors?: AdvisorContact[];
}

export const EnrollmentAndFooter: React.FC<EnrollmentAndFooterProps> = ({
  campus,
  onSelectCampus,
  onOpenPayment,
  onOpenRegister,
  onOpenInfoModal,
  visitorCount,
  advisors = DEFAULT_ADVISOR_CONTACTS,
}) => {
  const primaryAdvisor = advisors[0] || DEFAULT_ADVISOR_CONTACTS[0];
  const { theme } = campus;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const otherCampusId: CampusId = campus.id === 'saltillo' ? 'ramos-arizpe' : 'saltillo';
  const otherCampusLabel =
    campus.id === 'saltillo'
      ? 'Ir a Plantel Ramos Arizpe (COBARA)'
      : 'Ir a Plantel Saltillo (CBDS · Eficiencia Comercial)';

  return (
    <>
      {/* Conversion Banner: ¿LISTO PARA INSCRIBIRTE? */}
      <section className={`${theme.calloutSectionBg} py-14 sm:py-18`}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className={`rounded-2xl ${theme.conversionCardBg} text-white px-6 py-10 sm:px-12 sm:py-12 text-center shadow-xl border`}>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight uppercase text-white">
              ¿LISTO PARA INSCRIBIRTE?
            </h2>
            <p className={`mt-2 text-xs sm:text-sm font-medium uppercase tracking-wider ${theme.conversionSubText}`}>
              PULSA ESTE BOTÓN PARA CONTINUAR CON TU INSCRIPCIÓN.
            </p>

            {/* Primary Payment & Registration Buttons */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={onOpenPayment}
                className={`px-6 py-3 text-sm font-bold ${theme.primaryText} bg-amber-400 hover:bg-amber-300 rounded-lg shadow-sm transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300`}
              >
                Pagar con Mercado Pago
              </button>
              <button
                type="button"
                onClick={onOpenRegister}
                className={`px-6 py-3 text-sm font-semibold ${theme.primaryText} ${theme.heroSecondaryBtnBg} rounded-lg shadow-sm transition-all duration-150 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
              >
                Registrarte
              </button>
            </div>

            {/* Direct WhatsApp Info & Button */}
            <div className={`mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs sm:text-sm ${theme.conversionText} tabular-nums`}>
              <span className="font-semibold text-amber-300">WhatsApp:</span>
              {advisors.map((adv, idx) => (
                <React.Fragment key={adv.id}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="opacity-60">·</span>
                  )}
                  <a
                    href={`https://wa.me/${adv.raw}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-amber-300 transition-colors underline-offset-2 hover:underline"
                  >
                    {adv.display}
                  </a>
                </React.Fragment>
              ))}
            </div>

            <div className="mt-4">
              <a
                href={`https://wa.me/${primaryAdvisor.raw}?text=${encodeURIComponent(
                  campus.whatsappGreeting
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-semibold ${theme.primaryText} ${theme.heroSecondaryBtnBg} rounded-lg shadow-xs transition-colors whitespace-nowrap`}
              >
                <MessageCircle className={`w-4 h-4 ${theme.secondaryText}`} />
                <span>Solicitar información por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Footer */}
      <footer id="contacto" className={`${theme.footerBg} text-slate-300 border-t border-white/10`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {/* Column 1: Campus / SEP Coahuila & Institutional Credentials */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="inline-flex items-center justify-center rounded-xl bg-white p-1.5 shadow-sm shrink-0">
                  <img
                    src={campus.logo}
                    alt={campus.logoAlt}
                    referrerPolicy="no-referrer"
                    className="w-12 h-14 object-contain"
                  />
                </div>
                <SepCoahuilaMark className="w-11 h-11 shrink-0" />
                <span className="text-sm font-bold text-white tracking-wide">
                  SEP Coahuila
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {campus.name}
                {campus.institute ? ` · ${campus.institute}` : ''}.
                <br />
                Incorporado a la SEP Coahuila.
              </p>
              <div className="mt-4 space-y-1.5 text-xs font-mono text-slate-300 tabular-nums">
                {campus.registrations.map((reg) => (
                  <p key={reg.cct}>
                    <span className="text-slate-400">CCT:</span> {reg.cct}
                    {reg.rvoe ? (
                      <>
                        {' '}
                        <span className="text-slate-500">·</span>{' '}
                        <span className="text-slate-400">RVOE:</span> {reg.rvoe}
                      </>
                    ) : null}
                  </p>
                ))}
                {campus.rvoeNote && (
                  <p>
                    <span className="text-slate-400">REVOE:</span> {campus.rvoeNote}
                  </p>
                )}
              </div>
            </div>

            {/* Column 2: Campus & Ubicación del Plantel */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                {campus.institute ? `${campus.shortName} · ${campus.institute}` : campus.shortName}
              </p>
              <h3 className="mt-1 text-xs font-bold uppercase tracking-wider text-white">
                UBICACIÓN DEL PLANTEL
              </h3>
              <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                {campus.address}
              </p>
              <div className="mt-4">
                <a
                  href={campus.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white ${theme.primaryText} hover:bg-slate-100 text-xs font-semibold transition-colors whitespace-nowrap`}
                >
                  <MapPin className="w-3.5 h-3.5 text-red-600" />
                  <span>Abrir en Google Maps</span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </div>
              <p className="mt-3 text-[11px] text-slate-400">
                Atención presencial para alumnos y padres de familia.
              </p>
            </div>

            {/* Column 3: Atención e Informes */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                ATENCIÓN E INFORMES
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm font-mono tabular-nums">
                {advisors.map((num) => (
                  <li key={num.id}>
                    <a
                      href={`https://wa.me/${num.raw}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-slate-200 hover:text-amber-300 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{num.display}</span>
                      <span className="font-sans text-[11px] text-slate-400">
                        ({num.name})
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-slate-400 leading-relaxed">
                Resuelve tus dudas sobre horarios, colegiaturas y el curso de nivelación de agosto.
              </p>

              <div className="mt-5 pt-4 border-t border-white/10">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                  <span>QUEJAS Y SUGERENCIAS</span>
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm font-mono tabular-nums">
                  {COMPLAINTS_WHATSAPP_CONTACTS.map((contact) => (
                    <li key={contact.id}>
                      <a
                        href={`https://wa.me/${contact.raw}?text=${encodeURIComponent(
                          `Hola, me comunico desde la página de ${campus.name} para enviar una queja o sugerencia:`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-slate-200 hover:text-amber-300 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>{contact.display}</span>
                        <span className="font-sans text-[11px] text-slate-400">
                          (WhatsApp)
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Column 4: Accesos Directos */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                ACCESOS DIRECTOS
              </h3>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('plataforma')}
                    className={`text-left ${theme.footerLinkText} hover:text-amber-300 transition-colors cursor-pointer`}
                  >
                    Plataforma Educativa (Clases 24/7)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal('compromisos')}
                    className="text-left text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    Compromisos con Padres y Alumnos
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('galeria')}
                    className="text-left text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    Galería Vida Activa {campus.shortName}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenPayment}
                    className="text-left text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    Inscripción y Pago en Línea
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('registro-aspirantes')}
                    className="text-left text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    Registro de Aspirantes y Documentos
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('especialidades')}
                    className="text-left text-slate-300 hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    Especialidades Técnicas
                  </button>
                </li>
                <li>
                  <a
                    href="/catalogo/"
                    className="text-left text-emerald-300 hover:text-amber-300 font-semibold transition-colors"
                  >
                    Área Docente (Catálogo de Programas)
                  </a>
                </li>
                {onSelectCampus && (
                  <li className="pt-1 border-t border-white/10">
                    <a
                      href={otherCampusId === 'ramos-arizpe' ? 'https://prepaenlinea.live' : 'https://prepaenlinea.com.mx'}
                      onClick={(e) => {
                        const host = window.location.hostname.toLowerCase();
                        if (!host.includes('prepaenlinea.com.mx') && !host.includes('prepaenlinea.live')) {
                          e.preventDefault();
                          onSelectCampus(otherCampusId);
                        }
                      }}
                      className="text-left text-amber-300 hover:text-amber-200 font-semibold transition-colors inline-flex items-center gap-1"
                    >
                      <span>
                        {otherCampusId === 'ramos-arizpe'
                          ? '¿Buscas Ramos Arizpe? Ir a prepaenlinea.live ↗'
                          : otherCampusLabel}
                      </span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Bottom Copyright & Visitor Strip */}
          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400 text-center md:text-left">
            <p className="max-w-full">
              © 2026 {campus.name} ({campus.shortName}). Todos los derechos reservados.
            </p>
            <p className="max-w-full">Incorporado a la Secretaría de Educación Pública de Coahuila</p>
            <div className="inline-flex items-center gap-2 font-mono tabular-nums shrink-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-200">
                VISITAS:
              </span>
              <span className={`px-2.5 py-1 rounded border ${theme.footerBadgeBg} text-sm font-bold tracking-widest`}>
                {visitorCount}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};
