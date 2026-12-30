import React, { useRef, useState } from 'react';
import { BookOpen, PlayCircle, Volume2 } from 'lucide-react';
import type { CampusConfig } from '../campusConfig';

interface HeroSectionProps {
  campus: CampusConfig;
  onOpenPayment: () => void;
  onOpenInquiry: () => void;
  onOpenInfoModal: (topic: 'plataforma' | 'compromisos') => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  campus,
  onOpenPayment,
  onOpenInquiry,
  onOpenInfoModal,
}) => {
  const { theme } = campus;
  const topFourCards = campus.parentInfoCards.filter((c) => !c.fullWidth);
  const bottomFullCard = campus.parentInfoCards.find((c) => c.fullWidth);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = useState(0);

  const jumpToChapter = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.currentTime = seconds;
    video.play().catch(() => {});
  };

  const activeChapterId = (() => {
    let active = campus.videoChapters[0]?.id || 'intro';
    for (const ch of campus.videoChapters) {
      if (currentTime >= ch.time - 0.15) {
        active = ch.id;
      }
    }
    return active;
  })();

  return (
    <section
      id="inicio"
      className={`relative overflow-hidden ${theme.heroSectionBg} text-white pt-8 pb-14 sm:pt-10 sm:pb-16`}
    >
      {theme.heroGridOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:44px_44px]"
        />
      )}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${theme.heroGlowClass}`}
      />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
        {/* Compact Horizontal Header: Logo on the left + Main Title */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
          <div className="inline-flex items-center justify-center rounded-2xl bg-white p-2 sm:p-2.5 shadow-xl border border-white/80 shrink-0">
            <img
              src={campus.logo}
              alt={campus.logoAlt}
              referrerPolicy="no-referrer"
              className="h-20 sm:h-24 w-auto object-contain"
            />
          </div>

          <div className="text-center">
            <h1 className="font-display text-[clamp(1.85rem,4vw,3.25rem)] font-bold tracking-tight leading-[1.06] text-white">
              <span className="block">{campus.upperLine1}</span>
              <span className="block mt-0.5">{campus.upperLine2}</span>
            </h1>
            {campus.institute && (
              <p className="mt-1.5 text-sm sm:text-base font-semibold uppercase tracking-[0.16em] text-amber-300">
                {campus.institute}
              </p>
            )}
          </div>
        </div>

        {/* Clean Unboxed Institutional Credentials */}
        <div className={`mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm ${theme.heroSubText}`}>
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-300">
            {campus.incorporation}
          </span>
          {campus.registrations.map((reg) => (
            <React.Fragment key={reg.cct}>
              <span aria-hidden="true" className={theme.heroDividerText}>·</span>
              <span className="font-mono tabular-nums">
                CCT {reg.cct}
                {reg.rvoe ? ` · RVOE ${reg.rvoe}` : ''}
              </span>
            </React.Fragment>
          ))}
          <span aria-hidden="true" className={theme.heroDividerText}>·</span>
          <span className="font-medium">{campus.planLabel}</span>
        </div>

        {/* Hero Lead Copy */}
        <p className={`mt-3.5 max-w-2xl mx-auto text-sm sm:text-base ${theme.heroLeadText} leading-relaxed text-balance`}>
          Estudia la preparatoria presencial y en línea con una ruta flexible, formación práctica y acompañamiento.
        </p>

        {/* Dual Action CTAs */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenPayment}
            className={`max-w-full px-5 sm:px-6 py-2.5 text-sm font-bold ${theme.primaryText} bg-amber-400 hover:bg-amber-300 rounded-lg shadow-sm transition-all duration-150 hover:-translate-y-0.5 whitespace-normal sm:whitespace-nowrap text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300`}
          >
            Pagar en línea
          </button>
          <button
            type="button"
            onClick={onOpenInquiry}
            className={`max-w-full px-5 sm:px-6 py-2.5 text-sm font-semibold ${theme.primaryText} ${theme.heroSecondaryBtnBg} rounded-lg shadow-sm transition-all duration-150 hover:-translate-y-0.5 whitespace-normal sm:whitespace-nowrap text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}
          >
            Solicitar información
          </button>
          <a
            href="/catalogo/"
            className="max-w-full inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 border border-emerald-300/60 rounded-lg shadow-sm transition-all duration-150 hover:-translate-y-0.5 whitespace-normal sm:whitespace-nowrap text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Área Docente</span>
          </a>
        </div>

        {/* Video Highlight Module: ¿POR QUÉ INSCRIBIRTE CON NOSOTROS? (placed before Información para madres y padres de familia) */}
        <div className={`mt-8 rounded-2xl ${theme.heroVideoCardBg} backdrop-blur-md border p-4 sm:p-6 shadow-2xl text-left`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
                  Video informativo para familias
                </p>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold ${theme.heroVideoBadgeBg}`}>
                  <Volume2 className="w-3 h-3 text-amber-300" />
                  Con narración en español
                </span>
              </div>
              <h2 className="mt-0.5 text-lg sm:text-xl font-bold text-white tracking-tight">
                ¿POR QUÉ INSCRIBIRTE CON NOSOTROS?
              </h2>
            </div>
            <button
              type="button"
              onClick={() => jumpToChapter(0)}
              className={`max-w-full inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 ${theme.primaryText} text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto whitespace-normal sm:whitespace-nowrap text-left`}
            >
              <PlayCircle className="w-4 h-4 shrink-0" />
              <span>Reproducir video con audio</span>
            </button>
          </div>

          <div className="aspect-video w-full overflow-hidden rounded-xl bg-black/40 border border-white/10 shadow-inner">
            <video
              key={campus.videoSrc}
              ref={videoRef}
              controls
              playsInline
              preload="metadata"
              poster={campus.videoPoster}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              className="w-full h-full object-cover"
            >
              <source src={campus.videoSrc} type="video/mp4" />
              Tu navegador no soporta la reproducción de video HTML5.
            </video>
          </div>

          {/* Interactive Chapter Jump Bar */}
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            {campus.videoChapters.map((ch) => {
              const isActive = ch.id === activeChapterId;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToChapter(ch.time)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                    isActive
                      ? `bg-amber-400 ${theme.primaryText} border-amber-300`
                      : 'bg-white/5 text-white/90 border-white/15 hover:bg-white/15'
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Embedded Module: Información para madres y padres de familia */}
        <div className={`mt-8 rounded-2xl ${theme.heroParentBoxBg} backdrop-blur-md border p-5 sm:p-8 shadow-xl text-left`}>
          <h2 className="text-center text-base sm:text-lg font-semibold text-white mb-6">
            Información para madres y padres de familia
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topFourCards.map((card) => (
              <div
                key={card.id}
                onClick={
                  card.id === 'plataforma'
                    ? () => onOpenInfoModal('plataforma')
                    : undefined
                }
                role={card.id === 'plataforma' ? 'button' : undefined}
                tabIndex={card.id === 'plataforma' ? 0 : undefined}
                onKeyDown={
                  card.id === 'plataforma'
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onOpenInfoModal('plataforma');
                        }
                      }
                    : undefined
                }
                className={`rounded-xl bg-white text-slate-900 p-5 sm:p-6 shadow-sm border border-slate-100 text-center flex flex-col justify-center ${
                  card.id === 'plataforma'
                    ? 'cursor-pointer hover:border-amber-300 transition-colors'
                    : ''
                }`}
              >
                <h3 className={`text-sm sm:text-base font-bold ${theme.primaryText}`}>
                  {card.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {card.description}
                </p>
              </div>
            ))}
          </div>

          {bottomFullCard && (
            <div className="mt-4 rounded-xl bg-white text-slate-900 p-5 sm:p-6 shadow-sm border border-slate-100 text-center">
              <h3 className={`text-sm sm:text-base font-bold ${theme.primaryText}`}>
                {bottomFullCard.title}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl mx-auto">
                {bottomFullCard.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
