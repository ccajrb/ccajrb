import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  ExternalLink,
  GraduationCap,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Pause,
  Play,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  COMPLAINTS_WHATSAPP_CONTACTS,
  DEFAULT_ADVISOR_CONTACTS,
  getSharedAppUrl,
  normalizeWebUrl,
  type AdvisorContact,
  type CampusConfig,
  type CampusId,
  type ModalityItem,
  type SpecialtyItem,
} from '../campusConfig';
import { SchoolCrest } from './SchoolCrest';

interface RamosArizpeSiteProps {
  campus: CampusConfig;
  selectedSpecialtyIds: string[];
  onToggleSpecialty: (id: string) => void;
  onSelectCampus: (id: CampusId) => void;
  onOpenPayment: () => void;
  onOpenInquiry: (preselectedModality?: string) => void;
  onOpenAdmin: () => void;
  isAdminLoggedIn: boolean;
  onAdminLogout: () => void;
  onSelectModalityModal: (modality: ModalityItem) => void;
  onInspectSpecialtyModal: (specialty: SpecialtyItem) => void;
  onOpenInfoModal: (topic: 'plataforma' | 'compromisos') => void;
  onScrollToRegistration: () => void;
  advisors?: AdvisorContact[];
  visitorCount?: string;
  registrationNode: React.ReactNode;
}

export const RamosArizpeSite: React.FC<RamosArizpeSiteProps> = ({
  campus,
  selectedSpecialtyIds,
  onToggleSpecialty,
  onOpenPayment,
  onOpenInquiry,
  onOpenAdmin,
  isAdminLoggedIn,
  onAdminLogout,
  onSelectModalityModal,
  onInspectSpecialtyModal,
  onOpenInfoModal,
  onScrollToRegistration,
  advisors = DEFAULT_ADVISOR_CONTACTS,
  visitorCount,
  registrationNode,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isGalleryPaused, setIsGalleryPaused] = useState(false);
  const [activeModalityIdx, setActiveModalityIdx] = useState(0);
  const [focusedSpecialtyIdx, setFocusedSpecialtyIdx] = useState(0);

  // Institutional video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [activeChapterId, setActiveChapterId] = useState(
    campus.videoChapters[0]?.id || 'intro'
  );

  const totalSlides = campus.communitySlides.length;
  const safeSlideIndex = Math.min(
    activeSlideIndex,
    Math.max(0, totalSlides - 1)
  );
  const activeSlide = campus.communitySlides[safeSlideIndex] || campus.communitySlides[0];

  useEffect(() => {
    if (isGalleryPaused || totalSlides <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => (prev >= totalSlides - 1 ? 0 : prev + 1));
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isGalleryPaused, totalSlides]);

  const goPrevSlide = () => {
    setActiveSlideIndex((prev) => (prev <= 0 ? totalSlides - 1 : prev - 1));
  };

  const goNextSlide = () => {
    setActiveSlideIndex((prev) => (prev >= totalSlides - 1 ? 0 : prev + 1));
  };

  const activeModality = campus.modalities[activeModalityIdx] || campus.modalities[0];
  const focusedSpecialty =
    campus.specialties[focusedSpecialtyIdx] || campus.specialties[0];

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleTogglePlay = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    try {
      if (vid.paused) {
        if (vid.muted) {
          vid.muted = false;
          setIsMuted(false);
        }
        await vid.play();
        setIsPlaying(true);
      } else {
        vid.pause();
        setIsPlaying(false);
      }
    } catch {
      // Fallback muted playback if autoplay policy requires mute
      if (vid.paused) {
        vid.muted = true;
        setIsMuted(true);
        await vid.play().catch(() => {});
        setIsPlaying(true);
      }
    }
  };

  const handleToggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  const handleJumpToChapter = async (time: number, id: string) => {
    const vid = videoRef.current;
    setActiveChapterId(id);
    if (!vid) return;
    vid.currentTime = time;
    vid.muted = false;
    setIsMuted(false);
    try {
      await vid.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleVideoTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const t = vid.currentTime;
    const chapters = campus.videoChapters;
    for (let i = chapters.length - 1; i >= 0; i--) {
      if (t >= chapters[i].time - 0.25) {
        setActiveChapterId(chapters[i].id);
        break;
      }
    }
  };

  const primaryAdvisor = advisors[0] || DEFAULT_ADVISOR_CONTACTS[0];
  const classesHref = normalizeWebUrl(campus.classesUrl, 'https://cobaraenlinea.com');
  const studentPaymentsUrl = 'https://ccaramos.portalescolar.mx/';

  const displayVisits = visitorCount || campus.visitorsCount;

  return (
    <div className="ramos-shell min-h-screen max-w-full overflow-x-clip flex flex-col bg-[#F5F7F6] text-[#111827] selection:bg-[#611232] selection:text-white">
      {/* Top Institutional Utility Bar + 3-Zone Editorial Header */}
      <div className="print:hidden w-full">
        {/* Deep Gobierno Forest Green Utility Ribbon */}
        <div className="bg-[#0C231E] text-[#F4F6F5] border-b border-[#BC955C]/35">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-2.5 flex flex-col lg:flex-row items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-1 tabular-nums">
              <span className="font-bold text-[#DDC9A3]">
                Incorporado a la SEP Coahuila
              </span>
              {campus.registrations.map((reg) => (
                <React.Fragment key={`${reg.cct}-${reg.rvoe || 'sep'}`}>
                  <span aria-hidden="true" className="text-[#BC955C]">·</span>
                  <span className="text-white">
                    CCT {reg.cct}
                    {reg.rvoe ? ` / RVOE ${reg.rvoe}` : ''}
                  </span>
                </React.Fragment>
              ))}
              {campus.rvoeNote && (
                <>
                  <span aria-hidden="true" className="text-[#BC955C]">·</span>
                  <span className="text-[#DDC9A3] font-medium">{campus.rvoeNote}</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 tabular-nums">
              {advisors.map((adv) => (
                <a
                  key={adv.id}
                  href={`https://wa.me/${adv.raw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E6DAC2] hover:text-white font-medium transition-colors whitespace-nowrap"
                >
                  WhatsApp {adv.display}
                </a>
              ))}
              <span aria-hidden="true" className="text-[#BC955C]">·</span>
              <span className="inline-flex items-center gap-1.5 flex-wrap justify-center">
                <span className="text-[#E6DAC2] font-medium whitespace-nowrap">
                  ¿Ya eres alumno?
                </span>
                <a
                  href={studentPaymentsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#611232] hover:bg-[#821843] border border-[#BC955C]/60 text-white font-bold transition-colors whitespace-nowrap"
                >
                  <CreditCard className="w-3 h-3 shrink-0 text-[#DDC9A3]" />
                  <span>Pagos escolares</span>
                  <ExternalLink className="w-3 h-3 shrink-0 opacity-85" />
                </a>
              </span>
              <a
                href={getSharedAppUrl('/catalogo/')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#00897B] hover:bg-[#00695C] border border-[#4FD1C5]/50 text-white font-bold transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>Área Docente · Catálogo</span>
              </a>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 border border-[#DDC9A3]/55 font-mono tabular-nums text-[11px] shrink-0">
                <span className="uppercase tracking-wider text-[#E6DAC2] font-semibold">
                  VISITAS:
                </span>
                <span className="font-bold text-[#DDC9A3] tracking-widest">
                  {displayVisits}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky 3-Zone Dark Forest Header (Matches Reference Top Nav + Guinda Accent) */}
        <header className="sticky top-0 z-40 w-full max-w-full overflow-x-clip bg-[#13322B] backdrop-blur-md border-b-4 border-[#611232] shadow-md">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-5 xl:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3 min-w-0">
            {/* Zone 1: Brand Mark */}
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('inicio');
              }}
              className="flex items-center gap-2 min-w-0 shrink rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DDC9A3]"
            >
              <SchoolCrest
                className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-full bg-white p-0.5 shadow-sm"
                logoSrc={campus.logo}
                alt={campus.logoAlt}
              />
              <span className="ramos-display font-bold text-sm tracking-tight text-white truncate sm:hidden xl:inline 2xl:hidden">
                COBARA
              </span>
              <span className="hidden sm:inline xl:hidden ramos-display font-bold text-sm tracking-tight text-white truncate">
                COBARA · Ramos Arizpe
              </span>
              <span className="hidden 2xl:inline ramos-display font-bold text-base tracking-tight text-white whitespace-nowrap shrink-0">
                Colegio de Bachilleres de Ramos Arizpe
              </span>
            </a>

            {/* Zone 2: Concise Single-Line White Nav Links */}
            <nav
              aria-label="Navegación principal"
              className="hidden xl:flex items-center gap-2.5 2xl:gap-4 text-xs font-medium text-white/90 shrink-0"
            >
              <a
                href="#modalidades"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('modalidades');
                }}
                className="hover:text-[#DDC9A3] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#BC955C]"
              >
                Modalidades
              </a>
              <a
                href="#especialidades"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('especialidades');
                }}
                className="hover:text-[#DDC9A3] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#BC955C]"
              >
                Especialidades
              </a>
              <a
                href="#registro-aspirantes"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('registro-aspirantes');
                }}
                className="hover:text-[#DDC9A3] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#BC955C]"
              >
                Admisión
              </a>
              <button
                type="button"
                onClick={onOpenPayment}
                className="hover:text-[#DDC9A3] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#BC955C] cursor-pointer"
              >
                <span className="2xl:hidden">Pagos</span>
                <span className="hidden 2xl:inline">Pago en línea</span>
              </button>
              <a
                href={getSharedAppUrl('/catalogo/')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#611232] hover:bg-[#821843] border border-[#BC955C]/60 text-xs font-bold text-white shadow-xs transition-colors whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#DDC9A3] shrink-0" />
                <span className="2xl:hidden">Docente</span>
                <span className="hidden 2xl:inline">Área Docente</span>
              </a>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-[#DDC9A3] hover:text-white font-semibold transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#DDC9A3] cursor-pointer"
              >
                <span className="2xl:hidden">Admin</span>
                <span className="hidden 2xl:inline">Administrador</span>
              </button>
              {isAdminLoggedIn && (
                <a
                  href={getSharedAppUrl('/admin/?modulo=academico&plantel=ramos-arizpe')}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#DDC9A3] hover:bg-white text-xs font-bold text-[#611232] whitespace-nowrap shrink-0 transition-colors"
                >
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  <span>Académico</span>
                </a>
              )}
              {isAdminLoggedIn && (
                <button
                  type="button"
                  onClick={onAdminLogout}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#611232] hover:bg-[#821843] text-xs font-bold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>Salir</span>
                </button>
              )}
            </nav>

            {/* Zone 3: Student Classes Portal (Jade Turquoise) + Primary CTA (Champagne Gold) */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <a
                href={classesHref}
                target="_blank"
                rel="noopener noreferrer"
                title={`Portal de clases para alumnos activos (${classesHref})`}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 text-[11px] sm:text-xs font-bold text-white bg-[#00897B] hover:bg-[#00695C] rounded-lg shadow-xs transition-colors whitespace-nowrap shrink-0"
              >
                <GraduationCap className="w-3.5 h-3.5 text-white shrink-0" />
                <span>Entrar a clases</span>
                <ExternalLink className="w-3 h-3 hidden sm:inline shrink-0 opacity-90" />
              </a>

              <button
                type="button"
                onClick={() => onOpenInquiry()}
                className="hidden md:inline-flex items-center justify-center px-3 py-2 text-xs font-bold text-[#0C231E] bg-[#DDC9A3] hover:bg-[#CBB386] rounded-lg shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="2xl:hidden">Informes</span>
                <span className="hidden 2xl:inline">Solicitar informes</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="xl:hidden inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile / Laptop Drawer */}
          {mobileMenuOpen && (
            <div className="xl:hidden bg-[#0F2923] border-t border-[#BC955C]/30 px-5 py-4 space-y-1.5 shadow-lg text-white">
              <a
                href={classesHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm font-bold text-white bg-[#00897B] hover:bg-[#00695C] rounded-lg"
              >
                <span className="inline-flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" />
                  <span>Entrar a clases (Alumnos activos)</span>
                </span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
              <a
                href={studentPaymentsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm font-bold text-white bg-[#611232] hover:bg-[#821843] border border-[#BC955C]/55 rounded-lg"
              >
                <span className="inline-flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#DDC9A3] shrink-0" />
                  <span>¿Ya eres alumno? · Pagos escolares</span>
                </span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
              <a
                href={getSharedAppUrl('/catalogo/')}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3.5 py-2.5 text-sm font-bold text-white bg-[#13322B] hover:bg-[#0C231E] border border-[#BC955C]/45 rounded-lg"
              >
                <BookOpen className="w-4 h-4 text-[#DDC9A3] shrink-0" />
                <span>Área Docente (Catálogo de Programas)</span>
              </a>
              <a
                href="#modalidades"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('modalidades');
                }}
                className="block px-3 py-2.5 text-sm font-semibold text-white/95 hover:bg-white/10 rounded-lg"
              >
                Modalidades
              </a>
              <a
                href="#especialidades"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('especialidades');
                }}
                className="block px-3 py-2.5 text-sm font-semibold text-white/95 hover:bg-white/10 rounded-lg"
              >
                Especialidades
              </a>
              <a
                href="#registro-aspirantes"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('registro-aspirantes');
                }}
                className="block px-3 py-2.5 text-sm font-semibold text-white/95 hover:bg-white/10 rounded-lg"
              >
                Admisión y Expediente
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenPayment();
                }}
                className="w-full text-left px-3 py-2.5 text-sm font-semibold text-[#DDC9A3] hover:bg-white/10 rounded-lg cursor-pointer"
              >
                Pago en línea
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="w-full text-left px-3 py-2.5 text-sm font-bold text-white hover:bg-white/10 rounded-lg cursor-pointer"
              >
                Panel Administrador
              </button>
              {isAdminLoggedIn && (
                <a
                  href={getSharedAppUrl('/admin/?modulo=academico&plantel=ramos-arizpe')}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-bold text-[#611232] bg-[#DDC9A3] hover:bg-white rounded-lg"
                >
                  <GraduationCap className="w-4 h-4 shrink-0" />
                  <span>Control Académico y Bitácoras</span>
                </a>
              )}
              {isAdminLoggedIn && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onAdminLogout();
                  }}
                  className="w-full text-left px-3 py-2.5 text-sm font-bold text-rose-200 hover:bg-[#611232] rounded-lg cursor-pointer"
                >
                  Cerrar sesión
                </button>
              )}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenInquiry();
                  }}
                  className="w-full px-4 py-3 text-sm font-bold text-[#0C231E] bg-[#DDC9A3] hover:bg-[#CBB386] rounded-lg transition-colors cursor-pointer"
                >
                  Solicitar informes
                </button>
              </div>
            </div>
          )}
        </header>
      </div>

      <main className="flex-1">
        <div className="print:hidden">
          {/* SECTION 1: PURE WHITE & GUINDA INSTITUTIONAL HERO (Inspired by Reference Banner) */}
          <section
            id="inicio"
            className="relative bg-white text-[#111827] border-b-[6px] border-[#611232] overflow-hidden"
          >
            {/* Subtle ornamental filigree grid + right-side Guinda architectural ribbon */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(188,149,92,0.10),transparent_45%),linear-gradient(to_right,rgba(97,18,50,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(97,18,50,0.035)_1px,transparent_1px)] bg-[size:100%_100%,48px_48px,48px_48px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none hidden xl:block absolute top-0 bottom-0 right-0 w-6 z-10 bg-gradient-to-b from-[#611232] via-[#801942] to-[#4E0D27]"
            />

            {/* Full-Width Tall Centered Institutional Masthead (Large & Centered Both Horizontally and Vertically) */}
            <div className="relative border-b-[5px] border-[#611232] bg-gradient-to-b from-white/70 via-white/50 to-[#FAF6F8]/80">
              <div className="max-w-[1360px] mx-auto px-5 sm:px-10 min-h-[210px] sm:min-h-[250px] lg:min-h-[290px] py-10 sm:py-12 flex flex-col items-center justify-center text-center">
                <div className="flex flex-col md:flex-row items-center justify-center gap-5 sm:gap-7 max-w-6xl mx-auto">
                  <SchoolCrest
                    className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 shrink-0 rounded-full border-[3px] border-[#BC955C] bg-white p-1.5 shadow-md"
                    logoSrc={campus.logo}
                    alt={campus.logoAlt}
                  />
                  <div className="flex flex-col items-center text-center">
                    <h1
                      className="ramos-display font-extrabold uppercase text-[#611232] tracking-tight leading-[1.06]"
                      style={{
                        fontSize: 'clamp(2.15rem, 4.5vw, 4.05rem)',
                        textWrap: 'balance',
                      }}
                    >
                      Colegio de Bachilleres de Ramos Arizpe
                    </h1>
                    <div
                      aria-hidden="true"
                      className="mt-4 w-36 sm:w-52 h-1 rounded-full bg-gradient-to-r from-[#BC955C] via-[#611232] to-[#BC955C]"
                    />
                    <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm lg:text-base font-bold uppercase tracking-[0.14em] text-[#13322B]">
                      <span>Ramos Arizpe, Coahuila</span>
                      <span aria-hidden="true" className="text-[#BC955C]">·</span>
                      <span className="text-[#8C6D3F]">{campus.shortName}</span>
                      <span aria-hidden="true" className="text-[#BC955C]">·</span>
                      <span className="text-[#00796B]">{campus.topNotice}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative max-w-[1360px] mx-auto px-5 sm:px-8 py-10 lg:py-14">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                {/* Left Column: Highlighted Copy & Multi-Color CTAs */}
                <div className="lg:col-span-6 flex flex-col justify-between">
                  <div>
                    <h2
                      className="ramos-display font-bold text-[#611232] tracking-tight leading-[1.08]"
                      style={{
                        fontSize: 'clamp(1.95rem, 3.2vw, 2.95rem)',
                        textWrap: 'balance',
                      }}
                    >
                      Preparatoria en dos años con{' '}
                      <span className="text-[#13322B]">formación técnica</span> y{' '}
                      <span className="text-[#00796B]">seguimiento escolar real</span>.
                    </h2>

                    {/* Framed high-contrast lead text ("a fondo texto") */}
                    <div className="mt-5 rounded-xl bg-[#F4F7F6] border-l-4 border-[#611232] px-5 py-4 shadow-xs">
                      <p className="text-base sm:text-lg text-[#1F2937] leading-relaxed">
                        En el <strong className="font-bold text-[#611232]">Colegio de Bachilleres de Ramos Arizpe</strong> acompañamos a cada estudiante dentro y fuera del aula: clases presenciales o en línea, aplicación de asistencia en tiempo real para padres y cuatro especialidades técnicas al graduarte.
                      </p>
                    </div>

                    {/* Varied Vivid Buttons Aligned with Reference Palette (Guinda / Forest Pine / Jade Turquoise) */}
                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={onScrollToRegistration}
                        className="max-w-full inline-flex items-center justify-center gap-2.5 px-5 sm:px-6 py-3.5 rounded-lg bg-[#611232] hover:bg-[#821843] text-white text-sm font-bold shadow-md transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap text-center"
                      >
                        <span>Iniciar Pre-registro</span>
                        <ArrowRight className="w-4 h-4 text-[#DDC9A3] shrink-0" />
                      </button>

                      <a
                        href={studentPaymentsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="max-w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#13322B] hover:bg-[#0C231E] border border-[#BC955C]/65 text-white text-sm font-bold shadow-md transition-colors whitespace-normal sm:whitespace-nowrap text-center"
                      >
                        <CreditCard className="w-4 h-4 text-[#DDC9A3] shrink-0" />
                        <span>¿Ya eres alumno? · Pagos escolares</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-90" />
                      </a>

                      <button
                        type="button"
                        onClick={() => onOpenInquiry()}
                        className="max-w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#00897B] hover:bg-[#00695C] text-white text-sm font-bold shadow-md transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap text-center"
                      >
                        <MessageCircle className="w-4 h-4 text-white shrink-0" />
                        <span>Hablar con asesor</span>
                      </button>

                      <a
                        href={getSharedAppUrl('/catalogo/')}
                        className="max-w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-white hover:bg-[#FAF6F8] text-[#611232] border-2 border-[#611232] text-sm font-bold shadow-sm transition-colors whitespace-normal sm:whitespace-nowrap text-center"
                      >
                        <BookOpen className="w-4 h-4 shrink-0" />
                        <span>Área Docente</span>
                      </a>
                    </div>
                  </div>

                  {/* Institutional Credential Strip */}
                  <div className="mt-8 rounded-xl bg-[#FAF8F9] border border-[#611232]/25 p-5 grid grid-cols-1 sm:grid-cols-2 gap-6 shadow-2xs">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#611232]">
                        Plantel Centro
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-[#13322B] leading-snug">
                        {campus.address}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#8C6D3F]">
                        Validez Oficial SEP Coahuila
                      </p>
                      <div className="mt-1.5 font-mono tabular-nums text-xs text-[#1F2937] leading-relaxed space-y-0.5">
                        {campus.registrations.map((reg) => (
                          <p key={`hero-${reg.cct}-${reg.rvoe || 'sep'}`}>
                            CCT {reg.cct}
                            {reg.rvoe ? ` · RVOE ${reg.rvoe}` : ''}
                          </p>
                        ))}
                        {campus.rvoeNote && (
                          <p className="text-[#611232] font-bold">{campus.rvoeNote}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Framed Institutional Video Card (White + Guinda + Forest Green) */}
                <div
                  id="video-institucional"
                  className="lg:col-span-6 flex flex-col rounded-2xl bg-white border border-[#611232]/30 border-t-4 border-t-[#611232] p-4 sm:p-5 shadow-xl"
                >
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5E7EB]">
                    <div className="text-xs text-[#374151]">
                      <span className="font-bold text-[#611232]">Video informativo</span>
                      <span aria-hidden="true" className="mx-2 text-[#BC955C]">·</span>
                      <span className="font-medium text-[#13322B]">¿Por qué inscribirte en COBARA?</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleToggleMute}
                        aria-label={isMuted ? 'Activar audio' : 'Silenciar audio'}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#13322B] hover:bg-[#0C231E] text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {isMuted ? (
                          <VolumeX className="w-3.5 h-3.5 text-[#DDC9A3]" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 text-[#4FD1C5]" />
                        )}
                        <span>{isMuted ? 'Activar voz' : 'Voz activa'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-xl bg-[#0C231E] border border-[#611232]/25">
                    <video
                      ref={videoRef}
                      src={campus.videoSrc}
                      poster={campus.videoPoster}
                      muted={isMuted}
                      playsInline
                      preload="metadata"
                      onTimeUpdate={handleVideoTimeUpdate}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                      onEnded={() => setIsPlaying(false)}
                      className="w-full h-full object-cover"
                    />

                    {!isPlaying && (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent flex flex-col justify-end p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="text-white">
                            <p className="text-xs font-bold text-[#DDC9A3]">
                              Presentación institucional · Ramos Arizpe
                            </p>
                            <p className="ramos-display text-lg font-semibold leading-snug">
                              Conoce nuestro plan de estudios y acompañamiento
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleTogglePlay}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#DDC9A3] hover:bg-[#CBB386] text-[#0C231E] text-xs font-bold shadow-md transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Play className="w-4 h-4 fill-current" />
                            <span>Reproducir video</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {isPlaying && (
                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        aria-label="Pausar video"
                        className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#611232] hover:bg-[#821843] text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pausar</span>
                      </button>
                    )}
                  </div>

                  {/* Interactive Chapter Rail */}
                  <div className="mt-4 pt-3 border-t border-[#E5E7EB]">
                    <p className="text-xs font-bold text-[#13322B] mb-2.5">
                      Saltar a capítulo del video:
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {campus.videoChapters.map((chap) => {
                        const isActive = activeChapterId === chap.id;
                        return (
                          <button
                            key={chap.id}
                            type="button"
                            onClick={() => handleJumpToChapter(chap.time, chap.id)}
                            className={`px-2.5 py-2 rounded-md text-left text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                              isActive
                                ? 'bg-[#611232] text-white shadow-sm'
                                : 'bg-[#F5F7F6] border border-[#D1D5DB] text-[#13322B] hover:border-[#611232] hover:text-[#611232]'
                            }`}
                            title={chap.label}
                          >
                            {chap.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: CLEAN PEARL PROOF LEDGER + CURATED GALLERY */}
          <section className="bg-[#F5F7F6] border-b border-[#D1D5DB]">
            <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
              {/* Operational Proof Ledger */}
              <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#D1D5DB] border-b border-[#D1D5DB]">
                <div className="py-7 sm:px-6 first:pl-0">
                  <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#611232]">
                    2 Años
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#374151]">
                    Ruta escolar concentrada incorporada a SEP Coahuila
                  </p>
                </div>
                <div className="py-7 px-4 sm:px-6">
                  <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#13322B]">
                    4 de 5
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#374151]">
                    Especialidades técnicas incluidas al egresar
                  </p>
                </div>
                <div className="py-7 sm:px-6">
                  <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#00796B]">
                    24 / 7
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#374151]">
                    Clases publicadas todos los días para repaso
                  </p>
                </div>
                <div className="py-7 px-4 sm:px-6 last:pr-0">
                  <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#8C6D3F]">
                    Sin examen
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#374151]">
                    Curso de nivelación durante las primeras 3 semanas de agosto
                  </p>
                </div>
              </div>

              {/* Asymmetric Gallery & Curated Institutional Index */}
              <div className="py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7">
                  <figure
                    onMouseEnter={() => setIsGalleryPaused(true)}
                    onMouseLeave={() => setIsGalleryPaused(false)}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border-2 border-[#611232]/30 bg-[#0C231E] shadow-md">
                      <div
                        className="flex h-full w-full transition-transform duration-700 ease-in-out"
                        style={{ transform: `translateX(-${safeSlideIndex * 100}%)` }}
                      >
                        {campus.communitySlides.map((slide) => (
                          <div key={slide.id} className="w-full h-full shrink-0">
                            <img
                              src={slide.image}
                              alt={slide.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>

                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
                      />

                      <button
                        type="button"
                        onClick={goPrevSlide}
                        aria-label="Imagen anterior"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#611232] shadow-md flex items-center justify-center transition-transform duration-150 hover:scale-105 cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>

                      <button
                        type="button"
                        onClick={goNextSlide}
                        aria-label="Siguiente imagen"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#611232] shadow-md flex items-center justify-center transition-transform duration-150 hover:scale-105 cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>

                      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">
                        {campus.communitySlides.map((slide, idx) => {
                          const isActive = idx === safeSlideIndex;
                          return (
                            <button
                              key={slide.id}
                              type="button"
                              aria-label={`Ver fotografía ${idx + 1}: ${slide.title}`}
                              onClick={() => setActiveSlideIndex(idx)}
                              className={`h-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                                isActive
                                  ? 'w-6 bg-[#DDC9A3]'
                                  : 'w-2.5 bg-white/60 hover:bg-white'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>
                    <figcaption className="mt-3 flex items-center justify-between gap-4 text-xs text-[#374151] font-mono tabular-nums">
                      <span>
                        Fig. 0{safeSlideIndex + 1} — {activeSlide.caption}
                      </span>
                      <span>{campus.shortName} · Ramos Arizpe</span>
                    </figcaption>
                  </figure>
                </div>

                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#611232]">
                      Vida Escolar y Respaldo
                    </p>
                    <h2 className="mt-2 ramos-display text-2xl sm:text-3xl font-bold text-[#13322B] leading-tight">
                      Tranquilidad para las familias de Ramos Arizpe
                    </h2>
                  </div>

                  <div
                    className="divide-y divide-[#D1D5DB] border-y border-[#D1D5DB]"
                    onMouseEnter={() => setIsGalleryPaused(true)}
                    onMouseLeave={() => setIsGalleryPaused(false)}
                  >
                    {campus.communitySlides.map((slide, idx) => {
                      const isCurrent = idx === safeSlideIndex;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => setActiveSlideIndex(idx)}
                          className={`w-full py-3.5 px-3.5 text-left flex items-start gap-4 transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-white border-l-4 border-[#611232] shadow-2xs'
                              : 'hover:bg-white/70'
                          }`}
                        >
                          <span
                            className={`font-mono tabular-nums text-xs font-bold pt-0.5 ${
                              isCurrent ? 'text-[#611232]' : 'text-[#6B7280]'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-bold ${
                                isCurrent ? 'text-[#13322B]' : 'text-[#374151]'
                              }`}
                            >
                              {slide.caption}
                            </p>
                            <p className="mt-0.5 text-xs text-[#4B5563] leading-relaxed">
                              {slide.title}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => onOpenInfoModal('plataforma')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#00897B] hover:bg-[#00695C] text-white transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Cómo funciona nuestra plataforma y app</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenInfoModal('compromisos')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#611232] hover:bg-[#821843] text-white transition-colors cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#DDC9A3]" />
                      <span>Compromisos con tu familia</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: DEEP GOBIERNO FOREST PINE BAND — MODALITIES & FAMILY COMMITMENTS */}
          <section
            id="modalidades"
            className="bg-[#13322B] bg-gradient-to-b from-[#0C231E] via-[#13322B] to-[#0B1E19] text-white border-b-4 border-[#611232]"
          >
            <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 lg:py-20">
              {/* Interactive Modality Selector + Showcase */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#DDC9A3]">
                      Modalidades de Estudio
                    </p>
                    <h2 className="mt-2 ramos-display text-3xl sm:text-4xl font-bold text-white leading-tight">
                      Tres rutas para concluir la preparatoria en tiempo y forma
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-[#D1DCD9] leading-relaxed">
                      Elige el formato que mejor se adapte a tu ritmo diario, con docentes calificados y la misma validez oficial en Coahuila.
                    </p>
                  </div>

                  {/* Clean Tabbed Modality Selector */}
                  <div className="space-y-2.5">
                    {campus.modalities.map((mod, idx) => {
                      const active = idx === activeModalityIdx;
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => setActiveModalityIdx(idx)}
                          className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1D443B] border-[#DDC9A3] text-white shadow-md'
                              : 'bg-[#0B1E19] border-[#BC955C]/25 text-[#D1DCD9] hover:border-[#DDC9A3]/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-mono tabular-nums text-xs font-bold text-[#DDC9A3]">
                              0{idx + 1} · {mod.title}
                            </span>
                            <ArrowRight
                              className={`w-4 h-4 transition-transform ${
                                active ? 'translate-x-0 text-[#DDC9A3]' : 'opacity-50'
                              }`}
                            />
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#E9F0EE]">
                            {mod.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Modality Detail Panel */}
                <div className="lg:col-span-7 rounded-2xl bg-[#0B1E19] border-2 border-[#BC955C]/35 overflow-hidden shadow-xl">
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#071410]">
                    <img
                      src={activeModality.image}
                      alt={activeModality.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 sm:p-8 space-y-5">
                    <div>
                      <p className="text-xs font-mono font-bold text-[#4FD1C5]">
                        {activeModality.schedule}
                      </p>
                      <h3 className="mt-1.5 ramos-display text-2xl font-bold text-white">
                        Modalidad {activeModality.title}
                      </h3>
                    </div>

                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#E2ECE9]">
                      {activeModality.details.map((detail) => (
                        <li key={detail} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#4FD1C5] shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{detail}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-4 border-t border-[#BC955C]/25 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenInquiry(activeModality.title)}
                        className="px-5 py-2.5 rounded-lg bg-[#DDC9A3] hover:bg-[#CBB386] text-[#0C231E] text-xs font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Solicitar informes de {activeModality.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectModalityModal(activeModality)}
                        className="px-4 py-2.5 rounded-lg bg-[#611232] hover:bg-[#821843] border border-[#BC955C]/40 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Ver ficha completa
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Numbered Family Value Grid */}
              <div className="mt-16 pt-12 border-t border-[#BC955C]/25">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#DDC9A3]">
                      Modelo Educativo Familiar
                    </p>
                    <h3 className="mt-1.5 ramos-display text-2xl sm:text-3xl font-bold text-white">
                      Seis pilares de tranquilidad para madres, padres y tutores
                    </h3>
                  </div>
                  <p className="text-xs text-[#4FD1C5] font-mono font-semibold tabular-nums">
                    COBARA · Seguimiento Integral
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#BC955C]/25">
                  {campus.familyValues.map((val, idx) => (
                    <div
                      key={val.id}
                      className="p-6 sm:p-7 border-r border-b border-[#BC955C]/25 bg-[#0E2620] flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#DDC9A3]">
                          <span className="font-bold">0{idx + 1}</span>
                          <span className="text-[#4FD1C5]">{val.highlight}</span>
                        </div>
                        <h4 className="mt-3 ramos-display text-xl font-bold text-white">
                          {val.title}
                        </h4>
                        <p className="mt-2 text-sm text-[#D6E3DF] leading-relaxed">
                          {val.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 4: ASYMMETRIC 5-SPECIALTY STUDIO (CLEAN WHITE WITH GUINDA & JADE ACCENTS) */}
          <section
            id="especialidades"
            className="bg-white border-b-4 border-[#611232]/25 py-14 lg:py-20"
          >
            <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#D1D5DB]">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#611232]">
                    Capacitación Técnica Oficial · Plantel Ramos Arizpe
                  </p>
                  <h2 className="mt-2 ramos-display text-3xl sm:text-4xl font-bold text-[#13322B] leading-tight">
                    Cinco especialidades técnicas. Elige hasta cuatro.
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-base text-[#374151] max-w-2xl">
                    Al concluir tu bachillerato recibirás tu certificado de preparatoria y certificados en cuatro de nuestras cinco especialidades técnicas de alta demanda laboral.
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-[#6B7280]">Tu selección actual</p>
                    <p className="font-mono tabular-nums text-lg font-bold text-[#611232]">
                      {selectedSpecialtyIds.length} / 4 elegidas
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onScrollToRegistration}
                    className="px-4 py-2.5 rounded-lg bg-[#611232] hover:bg-[#821843] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Aplicar al registro
                  </button>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left 7 cols: 5 Interactive Specialty Rows */}
                <div className="lg:col-span-7 divide-y divide-[#E5E7EB] border border-[#D1D5DB] rounded-2xl bg-white overflow-hidden shadow-xs">
                  {campus.specialties.map((spec, idx) => {
                    const isSelected = selectedSpecialtyIds.includes(spec.id);
                    const isFocused = idx === focusedSpecialtyIdx;
                    const maxReached = !isSelected && selectedSpecialtyIds.length >= 4;

                    return (
                      <div
                        key={spec.id}
                        className={`p-5 transition-colors flex flex-col sm:flex-row sm:items-center gap-4 ${
                          isFocused ? 'bg-[#FAF5F7] border-l-4 border-[#611232]' : 'hover:bg-[#F5F7F6]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setFocusedSpecialtyIdx(idx)}
                          className="w-24 h-20 rounded-lg overflow-hidden border border-[#D1D5DB] shrink-0 bg-[#13322B] cursor-pointer"
                        >
                          <img
                            src={spec.image}
                            alt={spec.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>

                        <div
                          className="flex-1 min-w-0 cursor-pointer"
                          onClick={() => setFocusedSpecialtyIdx(idx)}
                        >
                          <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[#6B7280]">
                            <span>Especialidad 0{idx + 1}</span>
                            {isSelected && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-bold text-[#00796B]">
                                  Incluida en tu expediente
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="mt-1 ramos-display text-lg font-bold text-[#13322B]">
                            {spec.title}
                          </h3>
                          <p className="mt-1 text-xs sm:text-sm text-[#374151] leading-relaxed">
                            {spec.description}
                          </p>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={maxReached}
                            onClick={() => onToggleSpecialty(spec.id)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
                              isSelected
                                ? 'bg-[#13322B] hover:bg-[#0C231E] text-white'
                                : 'bg-[#00897B] hover:bg-[#00695C] text-white'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#DDC9A3]" />}
                            <span>{isSelected ? 'Seleccionada' : 'Elegir'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onInspectSpecialtyModal(spec)}
                            className="text-xs font-bold text-[#611232] hover:text-[#13322B] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                          >
                            Ver temario
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Right 5 cols: Crisp Spotlight Syllabus Preview */}
                <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl bg-[#F7F9F8] border border-[#611232]/25 border-t-4 border-t-[#611232] p-6 space-y-5 shadow-md">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#D1D5DB] bg-[#13322B]">
                    <img
                      src={focusedSpecialty.image}
                      alt={focusedSpecialty.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-mono font-bold tabular-nums text-[#611232]">
                      Plan de estudios técnico · COBARA
                    </p>
                    <h3 className="mt-1 ramos-display text-2xl font-bold text-[#13322B]">
                      {focusedSpecialty.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#374151] leading-relaxed">
                      {focusedSpecialty.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#D1D5DB] space-y-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#00796B]">
                        Competencias clave
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-[#1F2937]">
                        {focusedSpecialty.skills.map((sk) => (
                          <li key={sk} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-[#00897B] shrink-0 mt-0.5" />
                            <span>{sk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#8C6D3F]">
                        Campo de trabajo
                      </p>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#374151] leading-relaxed">
                        {focusedSpecialty.workFields.join(' · ')}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleSpecialty(focusedSpecialty.id)}
                      disabled={
                        !selectedSpecialtyIds.includes(focusedSpecialty.id) &&
                        selectedSpecialtyIds.length >= 4
                      }
                      className="flex-1 px-4 py-2.5 rounded-lg bg-[#611232] hover:bg-[#821843] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap"
                    >
                      {selectedSpecialtyIds.includes(focusedSpecialty.id)
                        ? 'Quitar de mi selección'
                        : 'Agregar a mis 4 especialidades'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* SECTION 5: APPLICANT REGISTRATION, DOCUMENTS, PRINT & ADMIN (Shared Working Backend) */}
        {registrationNode}
      </main>

      {/* SECTION 6: RAMOS ARIZPE LOCATION & GOBIERNO FOREST FOOTER */}
      <footer
        id="ubicacion"
        className="print:hidden bg-[#0C231E] text-[#F3F4F6] border-t-4 border-[#611232]"
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-[#BC955C]/25">
            {/* Left 7 cols: Identity, Address & Official CCT / RVOE */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-4">
                <SchoolCrest
                  className="w-14 h-14 shrink-0 rounded-full bg-white p-0.5 shadow-sm"
                  logoSrc={campus.logo}
                  alt={campus.logoAlt}
                />
                <div>
                  <p className="text-xs font-mono font-bold text-[#DDC9A3]">
                    {campus.shortName} · {campus.incorporation}
                  </p>
                  <h2 className="ramos-display text-2xl font-bold text-white">
                    {campus.name}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#DDC9A3]">
                    Dirección del Plantel
                  </p>
                  <p className="text-sm text-white leading-relaxed">
                    {campus.address}
                  </p>
                  <a
                    href={campus.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4FD1C5] hover:underline pt-1"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Abrir ubicación en Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#DDC9A3]">
                    Registros Oficiales
                  </p>
                  <div className="font-mono tabular-nums text-xs text-white space-y-1">
                    {campus.registrations.map((reg) => (
                      <p key={`footer-${reg.cct}-${reg.rvoe || 'sep'}`}>
                        CCT: {reg.cct}
                        {reg.rvoe ? ` · RVOE: ${reg.rvoe}` : ''}
                      </p>
                    ))}
                    {campus.rvoeNote && (
                      <p className="text-[#DDC9A3] font-semibold">{campus.rvoeNote}</p>
                    )}
                  </div>
                  <p className="text-xs text-[#C5D3CF] pt-1">
                    Plan de estudios de dos años incorporado a la SEP Coahuila.
                  </p>
                </div>
              </div>
            </div>

            {/* Right 5 cols: Advisors & Direct Actions */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6 rounded-2xl bg-[#13322B] border border-[#BC955C]/35 p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#DDC9A3]">
                  Atención Directa a Familias
                </p>
                <p className="mt-1.5 text-sm text-[#E5ECEA]">
                  Resuelve dudas sobre horarios presenciales, plataforma en línea o inscripción sin examen de admisión.
                </p>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {advisors.map((adv) => (
                    <a
                      key={adv.id}
                      href={`https://wa.me/${adv.raw}?text=${encodeURIComponent(
                        campus.whatsappGreeting
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#00897B] hover:bg-[#00695C] text-xs font-bold text-white transition-colors tabular-nums"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{adv.display}</span>
                    </a>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-[#BC955C]/25">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#DDC9A3]">
                    Quejas y Sugerencias (WhatsApp)
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2.5">
                    {COMPLAINTS_WHATSAPP_CONTACTS.map((contact) => (
                      <a
                        key={contact.id}
                        href={`https://wa.me/${contact.raw}?text=${encodeURIComponent(
                          `Hola, me comunico desde la página de ${campus.name} para enviar una queja o sugerencia:`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#611232] hover:bg-[#7E1842] border border-[#BC955C]/45 text-xs font-bold text-white transition-colors tabular-nums"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#DDC9A3]" />
                        <span>{contact.display}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#BC955C]/25 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onScrollToRegistration}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#DDC9A3] hover:bg-[#CBB386] text-[#0C231E] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Registrar aspirante</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>

                <a
                  href={getSharedAppUrl('/catalogo/')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#00897B] hover:bg-[#00695C] border border-[#4FD1C5]/40 text-xs font-bold text-white transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>Área Docente</span>
                </a>

                <a
                  href={studentPaymentsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#611232] hover:bg-[#821843] border border-[#BC955C]/45 text-xs font-bold text-white transition-colors whitespace-nowrap"
                >
                  <CreditCard className="w-3.5 h-3.5 shrink-0 text-[#DDC9A3]" />
                  <span>Pagos escolares</span>
                  <ExternalLink className="w-3 h-3 shrink-0 opacity-85" />
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#C5D3CF] tabular-nums text-center md:text-left">
            <p className="max-w-full">
              © {new Date().getFullYear()} Colegio de Bachilleres de Ramos Arizpe (COBARA) · Manuel Acuña 102, Centro.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#DDC9A3] shrink-0" />
                <span>Plan 2 años</span>
              </span>
              <span aria-hidden="true">·</span>
              <a
                href={`https://wa.me/${primaryAdvisor.raw}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#DDC9A3] transition-colors"
              >
                Atención: {primaryAdvisor.display}
              </a>
              <span aria-hidden="true">·</span>
              <div className="inline-flex items-center gap-2 font-mono tabular-nums shrink-0">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white">
                  VISITAS:
                </span>
                <span className="px-2.5 py-1 rounded border border-[#DDC9A3]/60 bg-white/10 text-[#DDC9A3] text-sm font-bold tracking-widest">
                  {displayVisits}
                </span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
