import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Clock,
  CreditCard,
  ExternalLink,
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
  DEFAULT_ADVISOR_CONTACTS,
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
  registrationNode: React.ReactNode;
}

export const RamosArizpeSite: React.FC<RamosArizpeSiteProps> = ({
  campus,
  selectedSpecialtyIds,
  onToggleSpecialty,
  onSelectCampus,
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
  registrationNode,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [activeModalityIdx, setActiveModalityIdx] = useState(0);
  const [focusedSpecialtyIdx, setFocusedSpecialtyIdx] = useState(0);

  // Institutional video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [activeChapterId, setActiveChapterId] = useState(
    campus.videoChapters[0]?.id || 'intro'
  );

  const activeSlide = campus.communitySlides[activeSlideIndex] || campus.communitySlides[0];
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

  return (
    <div className="ramos-shell min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917] selection:bg-[#12372A] selection:text-white">
      {/* Top Institutional Utility Bar + 3-Zone Editorial Header */}
      <div className="print:hidden w-full">
        {/* Quiet Archival Utility Ribbon */}
        <div className="bg-[#0E2B21] text-[#E6E1D6] border-b border-[#1D4939]">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-2 flex flex-col lg:flex-row items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2.5 gap-y-1 tabular-nums">
              <span className="font-semibold text-[#F6D38B]">
                Incorporado a la SEP Coahuila
              </span>
              <span aria-hidden="true" className="text-[#5C8374]">·</span>
              <span>CCT 05PBH0384I / RVOE 0527197007</span>
              <span aria-hidden="true" className="text-[#5C8374]">·</span>
              <span>CCT 05PBH0185J / RVOE 0527163142</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 tabular-nums">
              {advisors.map((adv) => (
                <a
                  key={adv.id}
                  href={`https://wa.me/${adv.raw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#F6D38B] transition-colors whitespace-nowrap"
                >
                  WhatsApp {adv.display}
                </a>
              ))}
              <span aria-hidden="true" className="text-[#5C8374]">·</span>
              <button
                type="button"
                onClick={() => onSelectCampus('saltillo')}
                className="text-[#C7DCD2] hover:text-white underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
              >
                Ir a Campus Saltillo
              </button>
            </div>
          </div>
        </div>

        {/* Sticky 3-Zone Header (Brand Wordmark | 5 Single-Line Nav Links | 1 Primary CTA) */}
        <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-[#E4DDD0]">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Brand Mark */}
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('inicio');
              }}
              className="flex items-center gap-3 shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#12372A]"
            >
              <SchoolCrest
                className="w-10 h-10 shrink-0"
                logoSrc={campus.logo}
                alt={campus.logoAlt}
              />
              <span className="ramos-display font-semibold text-base sm:text-lg tracking-tight text-[#12372A] whitespace-nowrap shrink-0">
                Colegio de Bachilleres de Ramos Arizpe
              </span>
            </a>

            {/* Zone 2: 5 Concise Single-Line Nav Links */}
            <nav
              aria-label="Navegación principal"
              className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4A463E]"
            >
              <a
                href="#modalidades"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('modalidades');
                }}
                className="hover:text-[#12372A] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#B45309]"
              >
                Modalidades
              </a>
              <a
                href="#especialidades"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('especialidades');
                }}
                className="hover:text-[#12372A] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#B45309]"
              >
                Especialidades
              </a>
              <a
                href="#registro-aspirantes"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('registro-aspirantes');
                }}
                className="hover:text-[#12372A] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#B45309]"
              >
                Admisión
              </a>
              <button
                type="button"
                onClick={onOpenPayment}
                className="hover:text-[#12372A] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#B45309] cursor-pointer"
              >
                Pago en línea
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="hover:text-[#12372A] font-semibold text-[#12372A] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#B45309] cursor-pointer"
              >
                Administrador
              </button>
              {isAdminLoggedIn && (
                <button
                  type="button"
                  onClick={onAdminLogout}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Salir</span>
                </button>
              )}
            </nav>

            {/* Zone 3: Single Primary Action */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenInquiry()}
                className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold text-white bg-[#12372A] hover:bg-[#0B251C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Solicitar informes
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#1C1917] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
                aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden bg-[#FBF9F5] border-t border-[#E4DDD0] px-5 py-4 space-y-1.5">
              <a
                href="#modalidades"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('modalidades');
                }}
                className="block px-3 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#EFEAE0] rounded-lg"
              >
                Modalidades
              </a>
              <a
                href="#especialidades"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('especialidades');
                }}
                className="block px-3 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#EFEAE0] rounded-lg"
              >
                Especialidades
              </a>
              <a
                href="#registro-aspirantes"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('registro-aspirantes');
                }}
                className="block px-3 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#EFEAE0] rounded-lg"
              >
                Admisión y Expediente
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenPayment();
                }}
                className="w-full text-left px-3 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#EFEAE0] rounded-lg cursor-pointer"
              >
                Pago en línea
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="w-full text-left px-3 py-2.5 text-sm font-semibold text-[#12372A] hover:bg-[#EFEAE0] rounded-lg cursor-pointer"
              >
                Panel Administrador
              </button>
              {isAdminLoggedIn && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onAdminLogout();
                  }}
                  className="w-full text-left px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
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
                  className="w-full px-4 py-3 text-sm font-semibold text-white bg-[#12372A] hover:bg-[#0B251C] rounded-lg transition-colors cursor-pointer"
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
          {/* SECTION 1: ASYMMETRIC EDITORIAL BROADSHEET HERO */}
          <section
            id="inicio"
            className="relative bg-[#FBF9F5] border-b border-[#E4DDD0] overflow-hidden"
          >
            {/* Subtle architectural botanical drafting grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(18,55,42,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(18,55,42,0.035)_1px,transparent_1px)] bg-[size:48px_48px]"
            />

            <div className="relative max-w-[1360px] mx-auto px-5 sm:px-8 py-12 lg:py-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                {/* Left Column: Editorial Thesis & Actions */}
                <div className="lg:col-span-6 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-wider uppercase text-[#78716C]">
                      <span>Ramos Arizpe, Coahuila</span>
                      <span aria-hidden="true">·</span>
                      <span>COBARA</span>
                      <span aria-hidden="true">·</span>
                      <span>Inscripciones Abiertas</span>
                    </div>

                    <h1
                      className="mt-5 ramos-display font-semibold text-[#12372A] tracking-tight leading-[1.08]"
                      style={{
                        fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)',
                        textWrap: 'balance',
                      }}
                    >
                      Preparatoria en dos años con formación técnica y seguimiento escolar real.
                    </h1>

                    <p className="mt-5 text-base sm:text-lg text-[#44403C] leading-relaxed max-w-xl">
                      En el <strong className="font-semibold text-[#12372A]">Colegio de Bachilleres de Ramos Arizpe</strong> acompañamos a cada estudiante dentro y fuera del aula: clases presenciales o en línea, aplicación de asistencia en tiempo real para padres y cuatro especialidades técnicas al graduarte.
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={onScrollToRegistration}
                        className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#12372A] hover:bg-[#0B251C] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Iniciar Pre-registro</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={onOpenPayment}
                        className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-[#D4CCB8] bg-[#F3EFE6] hover:bg-[#EAE3D5] text-[#1C1917] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <CreditCard className="w-4 h-4 text-[#9A3412]" />
                        <span>Consultar cuotas y pagos</span>
                      </button>
                    </div>
                  </div>

                  {/* Institutional Credential Strip */}
                  <div className="mt-10 pt-6 border-t border-[#E4DDD0] grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                        Plantel Centro
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#1C1917] leading-snug">
                        Manuel Acuña 102, esquina con Ocampo, Centro, Ramos Arizpe, Coahuila.
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                        Validez Oficial SEP Coahuila
                      </p>
                      <p className="mt-1 font-mono tabular-nums text-xs text-[#1C1917] leading-relaxed">
                        CCT 05PBH0384I · RVOE 0527197007
                        <br />
                        CCT 05PBH0185J · RVOE 0527163142
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Column: Institutional Video Broadsheet Frame */}
                <div
                  id="video-institucional"
                  className="lg:col-span-6 flex flex-col rounded-2xl bg-[#F3EFE6] border border-[#DFD8CA] p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#DFD8CA]">
                    <div className="text-xs text-[#57534E]">
                      <span className="font-semibold text-[#12372A]">Video informativo</span>
                      <span aria-hidden="true" className="mx-2">·</span>
                      <span>¿Por qué inscribirte en COBARA?</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleToggleMute}
                        aria-label={isMuted ? 'Activar audio' : 'Silenciar audio'}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white border border-[#DFD8CA] text-xs font-medium text-[#1C1917] hover:bg-[#FBF9F5] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {isMuted ? (
                          <VolumeX className="w-3.5 h-3.5 text-[#9A3412]" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 text-[#12372A]" />
                        )}
                        <span>{isMuted ? 'Activar voz' : 'Voz activa'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-xl bg-[#0E2B21] border border-[#DFD8CA]">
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
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex flex-col justify-end p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="text-white">
                            <p className="text-xs font-medium text-[#F6D38B]">
                              Presentación institucional · Ramos Arizpe
                            </p>
                            <p className="ramos-display text-lg font-semibold leading-snug">
                              Conoce nuestro plan de estudios y acompañamiento
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleTogglePlay}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F6D38B] hover:bg-[#F2C464] text-[#0E2B21] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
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
                        className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-black/75 text-white text-xs font-medium hover:bg-black/90 transition-colors cursor-pointer"
                      >
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pausar</span>
                      </button>
                    )}
                  </div>

                  {/* Interactive Chapter Rail */}
                  <div className="mt-4 pt-3 border-t border-[#DFD8CA]">
                    <p className="text-xs font-semibold text-[#57534E] mb-2.5">
                      Saltar a capítulo del video:
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {campus.videoChapters.map((chap) => {
                        const isActive = activeChapterId === chap.id;
                        return (
                          <button
                            key={chap.id}
                            type="button"
                            onClick={() => handleJumpToChapter(chap.time, chap.id)}
                            className={`px-2.5 py-2 rounded-md text-left text-[11px] font-medium transition-colors cursor-pointer truncate ${
                              isActive
                                ? 'bg-[#12372A] text-white'
                                : 'bg-white border border-[#DFD8CA] text-[#44403C] hover:border-[#12372A]'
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

          {/* SECTION 2: 4-COLUMN INSTITUTIONAL LEDGER + CURATED GALLERY */}
          <section className="bg-[#F3EFE6]/75 border-b border-[#E4DDD0]">
            <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
              {/* Operational Proof Ledger */}
              <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#DFD8CA] border-b border-[#DFD8CA]">
                <div className="py-7 sm:px-6 first:pl-0">
                  <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#12372A]">
                    2 Años
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#57534E]">
                    Ruta escolar concentrada incorporada a SEP Coahuila
                  </p>
                </div>
                <div className="py-7 px-4 sm:px-6">
                  <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#12372A]">
                    4 de 5
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#57534E]">
                    Especialidades técnicas incluidas al egresar
                  </p>
                </div>
                <div className="py-7 sm:px-6">
                  <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#12372A]">
                    24 / 7
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#57534E]">
                    Clases publicadas todos los días para repaso
                  </p>
                </div>
                <div className="py-7 px-4 sm:px-6 last:pr-0">
                  <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#9A3412]">
                    Sin examen
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#57534E]">
                    Curso de nivelación durante las primeras 3 semanas de agosto
                  </p>
                </div>
              </div>

              {/* Asymmetric Gallery & Curated Institutional Index */}
              <div className="py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7">
                  <figure>
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#DFD8CA] bg-[#12372A]">
                      <img
                        src={activeSlide.image}
                        alt={activeSlide.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <figcaption className="mt-3 flex items-center justify-between gap-4 text-xs text-[#57534E] font-mono tabular-nums">
                      <span>
                        Fig. 0{activeSlideIndex + 1} — {activeSlide.caption}
                      </span>
                      <span>COBARA · Ramos Arizpe</span>
                    </figcaption>
                  </figure>
                </div>

                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9A3412]">
                      Vida Escolar y Respaldo
                    </p>
                    <h2 className="mt-2 ramos-display text-2xl sm:text-3xl font-semibold text-[#12372A] leading-tight">
                      Tranquilidad para las familias de Ramos Arizpe
                    </h2>
                  </div>

                  <div className="divide-y divide-[#DFD8CA] border-y border-[#DFD8CA]">
                    {campus.communitySlides.map((slide, idx) => {
                      const isCurrent = idx === activeSlideIndex;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => setActiveSlideIndex(idx)}
                          className={`w-full py-3.5 px-3 text-left flex items-start gap-4 transition-colors cursor-pointer ${
                            isCurrent ? 'bg-white' : 'hover:bg-white/60'
                          }`}
                        >
                          <span
                            className={`font-mono tabular-nums text-xs font-semibold pt-0.5 ${
                              isCurrent ? 'text-[#9A3412]' : 'text-[#78716C]'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`text-sm font-semibold ${
                                isCurrent ? 'text-[#12372A]' : 'text-[#44403C]'
                              }`}
                            >
                              {slide.caption}
                            </p>
                            <p className="mt-0.5 text-xs text-[#57534E] leading-relaxed">
                              {slide.title}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => onOpenInfoModal('plataforma')}
                      className="inline-flex items-center gap-1.5 text-[#12372A] hover:text-[#9A3412] underline underline-offset-4 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Cómo funciona nuestra plataforma y app</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenInfoModal('compromisos')}
                      className="inline-flex items-center gap-1.5 text-[#12372A] hover:text-[#9A3412] underline underline-offset-4 cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Compromisos con tu familia</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: DARK BOTANICAL FOREST BAND — MODALITIES & FAMILY COMMITMENTS */}
          <section
            id="modalidades"
            className="bg-[#102E23] text-[#FBF9F5] border-b border-[#0A1F18]"
          >
            <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 lg:py-20">
              {/* Interactive Modality Selector + Showcase */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#F6D38B]">
                      Modalidades de Estudio
                    </p>
                    <h2 className="mt-2 ramos-display text-3xl sm:text-4xl font-semibold text-white leading-tight">
                      Tres rutas para concluir la preparatoria en tiempo y forma
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-[#C7DCD2] leading-relaxed">
                      Elige el formato que mejor se adapte a tu ritmo diario, con docentes calificados y la misma validez oficial en Coahuila.
                    </p>
                  </div>

                  {/* Clean Tabbed Modality Selector */}
                  <div className="space-y-2">
                    {campus.modalities.map((mod, idx) => {
                      const active = idx === activeModalityIdx;
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => setActiveModalityIdx(idx)}
                          className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#174031] border-[#F6D38B]/60 text-white'
                              : 'bg-[#0C251C] border-white/10 text-[#C7DCD2] hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-mono tabular-nums text-xs text-[#F6D38B]">
                              0{idx + 1} · {mod.title}
                            </span>
                            <ArrowRight
                              className={`w-4 h-4 transition-transform ${
                                active ? 'translate-x-0 text-[#F6D38B]' : 'opacity-50'
                              }`}
                            />
                          </div>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#E6E1D6]">
                            {mod.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Modality Detail Panel */}
                <div className="lg:col-span-7 rounded-2xl bg-[#0C251C] border border-white/15 overflow-hidden">
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#081A14]">
                    <img
                      src={activeModality.image}
                      alt={activeModality.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 sm:p-8 space-y-5">
                    <div>
                      <p className="text-xs font-mono text-[#F6D38B]">
                        {activeModality.schedule}
                      </p>
                      <h3 className="mt-1.5 ramos-display text-2xl font-semibold text-white">
                        Modalidad {activeModality.title}
                      </h3>
                    </div>

                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#D6E6DE]">
                      {activeModality.details.map((detail) => (
                        <li key={detail} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#F6D38B] shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{detail}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenInquiry(activeModality.title)}
                        className="px-5 py-2.5 rounded-lg bg-[#F6D38B] hover:bg-[#F2C464] text-[#0E2B21] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Solicitar informes de {activeModality.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectModalityModal(activeModality)}
                        className="px-4 py-2.5 rounded-lg border border-white/25 hover:bg-white/10 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Ver ficha completa
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Numbered Family Value Grid (Clean Hairline Matrix, No Repeated Card Clones) */}
              <div className="mt-16 pt-12 border-t border-white/15">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#F6D38B]">
                      Modelo Educativo Familiar
                    </p>
                    <h3 className="mt-1.5 ramos-display text-2xl sm:text-3xl font-semibold text-white">
                      Seis pilares de tranquilidad para madres, padres y tutores
                    </h3>
                  </div>
                  <p className="text-xs text-[#C7DCD2] font-mono tabular-nums">
                    COBARA · Seguimiento Integral
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-white/15">
                  {campus.familyValues.map((val, idx) => (
                    <div
                      key={val.id}
                      className="p-6 sm:p-7 border-r border-b border-white/15 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#F6D38B]">
                          <span>0{idx + 1}</span>
                          <span className="text-[#C7DCD2]">{val.highlight}</span>
                        </div>
                        <h4 className="mt-3 ramos-display text-xl font-semibold text-white">
                          {val.title}
                        </h4>
                        <p className="mt-2 text-sm text-[#D6E6DE] leading-relaxed">
                          {val.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 4: ASYMMETRIC 5-SPECIALTY STUDIO */}
          <section
            id="especialidades"
            className="bg-[#FBF9F5] border-b border-[#E4DDD0] py-14 lg:py-20"
          >
            <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#DFD8CA]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9A3412]">
                    Capacitación Técnica Oficial · Plantel Ramos Arizpe
                  </p>
                  <h2 className="mt-2 ramos-display text-3xl sm:text-4xl font-semibold text-[#12372A] leading-tight">
                    Cinco especialidades técnicas. Elige hasta cuatro.
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-base text-[#57534E] max-w-2xl">
                    Al concluir tu bachillerato recibirás tu certificado de preparatoria y certificados en cuatro de nuestras cinco especialidades técnicas de alta demanda laboral.
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <p className="text-xs text-[#78716C]">Tu selección actual</p>
                    <p className="font-mono tabular-nums text-lg font-semibold text-[#12372A]">
                      {selectedSpecialtyIds.length} / 4 elegidas
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onScrollToRegistration}
                    className="px-4 py-2.5 rounded-lg bg-[#12372A] hover:bg-[#0B251C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Aplicar al registro
                  </button>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left 7 cols: 5 Interactive Specialty Rows */}
                <div className="lg:col-span-7 divide-y divide-[#DFD8CA] border border-[#DFD8CA] rounded-2xl bg-white overflow-hidden">
                  {campus.specialties.map((spec, idx) => {
                    const isSelected = selectedSpecialtyIds.includes(spec.id);
                    const isFocused = idx === focusedSpecialtyIdx;
                    const maxReached = !isSelected && selectedSpecialtyIds.length >= 4;

                    return (
                      <div
                        key={spec.id}
                        className={`p-5 transition-colors flex flex-col sm:flex-row sm:items-center gap-4 ${
                          isFocused ? 'bg-[#F3EFE6]/70' : 'hover:bg-[#FAF7F1]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setFocusedSpecialtyIdx(idx)}
                          className="w-24 h-20 rounded-lg overflow-hidden border border-[#DFD8CA] shrink-0 bg-[#12372A] cursor-pointer"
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
                          <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[#78716C]">
                            <span>Especialidad 0{idx + 1}</span>
                            {isSelected && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-[#12372A]">
                                  Incluida en tu expediente
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="mt-1 ramos-display text-lg font-semibold text-[#12372A]">
                            {spec.title}
                          </h3>
                          <p className="mt-1 text-xs sm:text-sm text-[#57534E] leading-relaxed">
                            {spec.description}
                          </p>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={maxReached}
                            onClick={() => onToggleSpecialty(spec.id)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
                              isSelected
                                ? 'bg-[#12372A] text-white'
                                : 'bg-[#F3EFE6] text-[#12372A] hover:bg-[#E7E0D0]'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#F6D38B]" />}
                            <span>{isSelected ? 'Seleccionada' : 'Elegir'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onInspectSpecialtyModal(spec)}
                            className="text-xs font-medium text-[#57534E] hover:text-[#12372A] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                          >
                            Ver temario
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Right 5 cols: Spotlight Syllabus Preview */}
                <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl bg-[#F3EFE6] border border-[#DFD8CA] p-6 space-y-5">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#DFD8CA] bg-[#12372A]">
                    <img
                      src={focusedSpecialty.image}
                      alt={focusedSpecialty.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-mono tabular-nums text-[#9A3412]">
                      Plan de estudios técnico · COBARA
                    </p>
                    <h3 className="mt-1 ramos-display text-2xl font-semibold text-[#12372A]">
                      {focusedSpecialty.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#44403C] leading-relaxed">
                      {focusedSpecialty.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#DFD8CA] space-y-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                        Competencias clave
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-[#1C1917]">
                        {focusedSpecialty.skills.map((sk) => (
                          <li key={sk} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-[#12372A] shrink-0 mt-0.5" />
                            <span>{sk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                        Campo de trabajo
                      </p>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#44403C] leading-relaxed">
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
                      className="flex-1 px-4 py-2.5 rounded-lg bg-[#12372A] hover:bg-[#0B251C] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap"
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

      {/* SECTION 6: RAMOS ARIZPE LOCATION & ARCHIVAL FOOTER */}
      <footer
        id="ubicacion"
        className="print:hidden bg-[#0A1F18] text-[#E6E1D6] border-t border-[#174031]"
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Left 7 cols: Identity, Address & Official CCT / RVOE */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-4">
                <SchoolCrest
                  className="w-14 h-14 shrink-0"
                  logoSrc={campus.logo}
                  alt={campus.logoAlt}
                />
                <div>
                  <p className="text-xs font-mono text-[#F6D38B]">
                    {campus.shortName} · {campus.incorporation}
                  </p>
                  <h2 className="ramos-display text-2xl font-semibold text-white">
                    {campus.name}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9BB7AB]">
                    Dirección del Plantel
                  </p>
                  <p className="text-sm text-white leading-relaxed">
                    Manuel Acuña 102, esquina con Ocampo, Centro, Ramos Arizpe, Coahuila.
                  </p>
                  <a
                    href={campus.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6D38B] hover:underline pt-1"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Abrir ubicación en Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9BB7AB]">
                    Registros Oficiales
                  </p>
                  <div className="font-mono tabular-nums text-xs text-white space-y-1">
                    <p>CCT: 05PBH0384I · RVOE: 0527197007</p>
                    <p>CCT: 05PBH0185J · RVOE: 0527163142</p>
                  </div>
                  <p className="text-xs text-[#9BB7AB] pt-1">
                    Plan de estudios de dos años incorporado a la SEP Coahuila.
                  </p>
                </div>
              </div>
            </div>

            {/* Right 5 cols: Advisors & Direct Actions */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6 rounded-2xl bg-[#0E2B21] border border-white/10 p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#F6D38B]">
                  Atención Directa a Familias
                </p>
                <p className="mt-1.5 text-sm text-[#D6E6DE]">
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
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#174031] hover:bg-[#1E523F] border border-white/15 text-xs font-semibold text-white transition-colors tabular-nums"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#F6D38B]" />
                      <span>{adv.display}</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onScrollToRegistration}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#F6D38B] hover:bg-[#F2C464] text-[#0E2B21] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Registrar aspirante</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectCampus('saltillo')}
                  className="text-xs font-medium text-[#C7DCD2] hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  Ir a Colegio de Bachilleres de Saltillo
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9BB7AB] tabular-nums">
            <p>
              © {new Date().getFullYear()} Colegio de Bachilleres de Ramos Arizpe (COBARA) · Manuel Acuña 102, Centro.
            </p>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#F6D38B]" />
                <span>Plan 2 años</span>
              </span>
              <span aria-hidden="true">·</span>
              <a
                href={`https://wa.me/${primaryAdvisor.raw}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Atención: {primaryAdvisor.display}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
