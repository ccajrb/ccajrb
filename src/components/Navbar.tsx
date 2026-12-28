import React, { useState } from 'react';
import { BookOpen, ExternalLink, GraduationCap, LogOut, MapPin, Menu, X } from 'lucide-react';
import {
  DEFAULT_ADVISOR_CONTACTS,
  normalizeWebUrl,
  type AdvisorContact,
  type CampusConfig,
  type CampusId,
} from '../campusConfig';
import { SchoolCrest } from './SchoolCrest';

interface NavbarProps {
  campus: CampusConfig;
  onSelectCampus: (id: CampusId) => void;
  onOpenPayment: () => void;
  onOpenInquiry: () => void;
  onOpenAdmin: () => void;
  isAdminLoggedIn?: boolean;
  onAdminLogout?: () => void;
  advisors?: AdvisorContact[];
}

export const Navbar: React.FC<NavbarProps> = ({
  campus,
  onSelectCampus,
  onOpenPayment,
  onOpenInquiry,
  onOpenAdmin,
  isAdminLoggedIn = false,
  onAdminLogout,
  advisors = DEFAULT_ADVISOR_CONTACTS,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme } = campus;
  const classesHref = normalizeWebUrl(campus.classesUrl, 'https://prepasaltillo.com.mx');

  const scrollToSection = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="w-full">
      {/* Institutional Top Utility Bar */}
      <div className={`${theme.topBarBg} ${theme.topBarText} border-b border-white/10`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 text-center text-xs leading-relaxed">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
            <p className="font-medium text-white/95">{campus.topNotice}</p>

            {/* Campus Selector (Saltillo Blue / Ramos Arizpe Green) */}
            <div
              role="group"
              aria-label="Seleccionar plantel"
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 p-0.5 border border-white/15"
            >
              <button
                type="button"
                onClick={() => onSelectCampus('saltillo')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  campus.id === 'saltillo'
                    ? 'bg-amber-400 text-[#0B243E] shadow-2xs'
                    : 'text-white/85 hover:text-white hover:bg-white/10'
                }`}
              >
                <MapPin className="w-3 h-3" />
                <span>Saltillo</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectCampus('ramos-arizpe')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  campus.id === 'ramos-arizpe'
                    ? 'bg-amber-400 text-[#0B2E26] shadow-2xs'
                    : 'text-white/85 hover:text-white hover:bg-white/10'
                }`}
              >
                <MapPin className="w-3 h-3" />
                <span>Ramos Arizpe</span>
              </button>
            </div>

            <a
              href="/catalogo/"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 border border-emerald-300/50 text-[11px] font-bold text-white shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Área Docente · Catálogo</span>
            </a>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-slate-300 tabular-nums">
            <span className="font-semibold text-amber-300 tracking-wide">
              INCORPORADO A LA SEP COAHUILA
            </span>
            {campus.registrations.map((reg) => (
              <React.Fragment key={reg.cct}>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>
                  CCT: {reg.cct}
                  {reg.rvoe ? ` · RVOE: ${reg.rvoe}` : ''}
                </span>
              </React.Fragment>
            ))}
            {advisors.map((adv) => (
              <React.Fragment key={adv.id}>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <a
                  href={`https://wa.me/${adv.raw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-300 transition-colors underline-offset-2 hover:underline"
                >
                  WhatsApp: {adv.display}
                </a>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Main 3-Zone Sticky Navigation Bar */}
      <header
        className={`sticky top-0 z-40 ${theme.stickyHeaderBg} backdrop-blur-md border-b ${theme.stickyHeaderBorder} shadow-xs`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 xl:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('inicio');
            }}
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 rounded-md"
          >
            <SchoolCrest className="w-9 h-10 shrink-0" logoSrc={campus.logo} alt={campus.logoAlt} />
            <span className={`font-bold text-sm xl:text-base tracking-tight ${theme.primaryText} whitespace-nowrap`}>
              {campus.name}
            </span>
          </a>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-2.5 xl:gap-4 text-xs xl:text-[13px] font-medium text-slate-600"
          >
            <a
              href="#modalidades"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('modalidades');
              }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-amber-500"
            >
              Modalidades
            </a>
            <a
              href="#especialidades"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('especialidades');
              }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-amber-500"
            >
              Especialidades
            </a>
            <a
              href="#registro-aspirantes"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('registro-aspirantes');
              }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-amber-500"
            >
              Aspirantes
            </a>
            <button
              type="button"
              onClick={onOpenPayment}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-amber-500 cursor-pointer"
            >
              Pago en línea
            </button>
            <a
              href="#contacto"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('contacto');
              }}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-amber-500"
            >
              Contacto
            </a>
            <a
              href="/catalogo/"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0 text-amber-300" />
              <span>Área Docente</span>
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className={`hover:opacity-80 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-amber-500 cursor-pointer font-semibold ${theme.secondaryText}`}
            >
              Administrador
            </button>
            {isAdminLoggedIn && (
              <a
                href="/admin/?modulo=academico"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-xs font-bold text-[#0B243E] transition-colors whitespace-nowrap shrink-0"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Control Académico</span>
              </a>
            )}
            {isAdminLoggedIn && onAdminLogout && (
              <button
                type="button"
                onClick={onAdminLogout}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Salir</span>
              </button>
            )}
          </nav>

          {/* Zone 3: Student Classes Portal + Primary Inquiry CTA */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={classesHref}
              target="_blank"
              rel="noopener noreferrer"
              title={`Portal de clases para alumnos activos (${classesHref})`}
              className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span>Entrar a clases</span>
              <ExternalLink className="w-3 h-3 hidden sm:inline shrink-0 opacity-85" />
            </a>

            <button
              type="button"
              onClick={onOpenInquiry}
              className={`hidden sm:inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold ${theme.primaryText} bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs`}
            >
              Solicitar información
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2">
            <a
              href={classesHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
            >
              <span className="inline-flex items-center gap-2">
                <GraduationCap className="w-4 h-4" />
                <span>Entrar a clases (Alumnos activos)</span>
              </span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
            <a
              href="/catalogo/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
            >
              <span className="inline-flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Área Docente (Catálogo de Programas)</span>
              </span>
            </a>
            <a
              href="#modalidades"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('modalidades');
              }}
              className="block px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Modalidades
            </a>
            <a
              href="#especialidades"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('especialidades');
              }}
              className="block px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Especialidades
            </a>
            <a
              href="#registro-aspirantes"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('registro-aspirantes');
              }}
              className="block px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Registro de Aspirantes
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPayment();
              }}
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              Pago en línea
            </button>
            <a
              href="#contacto"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('contacto');
              }}
              className="block px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
            >
              Contacto
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className={`w-full text-left px-3 py-2.5 text-sm font-semibold ${theme.secondaryText} hover:bg-slate-50 rounded-lg cursor-pointer`}
            >
              Panel Administrador (Control Escolar)
            </button>
            {isAdminLoggedIn && (
              <a
                href="/admin/?modulo=academico"
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-bold text-[#0B243E] bg-amber-400 hover:bg-amber-300 rounded-lg"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Control Académico (Planeación y Clases)</span>
              </a>
            )}
            {isAdminLoggedIn && onAdminLogout && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onAdminLogout();
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar sesión de Administrador (Log out)</span>
              </button>
            )}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenInquiry();
                }}
                className={`w-full px-4 py-2.5 text-sm font-semibold ${theme.primaryText} bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer`}
              >
                Solicitar información
              </button>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
