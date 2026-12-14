import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { CampusConfig } from '../campusConfig';

interface CommunityCarouselProps {
  campus: CampusConfig;
}

export const CommunityCarousel: React.FC<CommunityCarouselProps> = ({ campus }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const slides = campus.communitySlides;
  const total = slides.length;
  const { theme } = campus;

  const goPrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (isPaused || lightboxOpen || total <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev >= total - 1 ? 0 : prev + 1));
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isPaused, lightboxOpen, total]);

  const safeIndex = Math.min(currentIndex, Math.max(0, total - 1));
  const activeSlide = slides[safeIndex] || slides[0];

  return (
    <section
      id="galeria"
      aria-label="Galería de nuestra comunidad estudiantil"
      className={`${theme.carouselSectionBg} pt-12 pb-6 sm:pt-16`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div
          className={`rounded-2xl ${theme.carouselFrameBg} p-3 sm:p-4 shadow-lg border`}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Image Viewport with Smooth Horizontal Sliding Track */}
          <div className={`relative aspect-[16/8.2] sm:aspect-[2/1] w-full overflow-hidden rounded-xl ${theme.carouselViewportBg}`}>
            <div
              className="flex h-full w-full transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${safeIndex * 100}%)` }}
            >
              {slides.map((slide) => (
                <div key={slide.id} className="w-full h-full shrink-0 relative">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>

            {/* Subtle bottom gradient scrim for optional caption contrast */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
            />

            {/* Slide Title Overlay (visible on slides 2+) */}
            {safeIndex > 0 && (
              <div className="absolute bottom-3 left-4 right-14 text-white text-xs sm:text-sm font-medium drop-shadow">
                {activeSlide.title}
              </div>
            )}

            {/* Left Arrow */}
            <button
              type="button"
              onClick={goPrev}
              aria-label="Imagen anterior"
              className={`absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-white ${theme.primaryText} shadow-md flex items-center justify-center transition-transform duration-150 hover:scale-105 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Right Arrow */}
            <button
              type="button"
              onClick={goNext}
              aria-label="Siguiente imagen"
              className={`absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-white ${theme.primaryText} shadow-md flex items-center justify-center transition-transform duration-150 hover:scale-105 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Expand Lightbox Button */}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Ampliar fotografía"
              className={`absolute top-3 right-3 w-9 h-9 rounded-lg ${theme.carouselBtnOverlay} text-white flex items-center justify-center transition-colors cursor-pointer`}
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Pagination Dots & Caption */}
          <div className="pt-3.5 pb-1.5 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2" role="tablist" aria-label="Seleccionar fotografía">
              {slides.map((slide, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Ver imagen ${idx + 1}: ${slide.title}`}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-2.5 rounded-full transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'w-5 bg-amber-400'
                        : 'w-2.5 bg-slate-400/60 hover:bg-slate-300'
                    }`}
                  />
                );
              })}
            </div>
            <p className="text-xs sm:text-sm font-medium text-white/95">
              {activeSlide.caption}
            </p>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeSlide.title}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className={`relative max-w-4xl w-full ${theme.primaryBg} rounded-2xl p-3 sm:p-4 border border-white/15 shadow-2xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Cerrar vista ampliada"
              className={`absolute top-5 right-5 z-10 w-10 h-10 rounded-full bg-white ${theme.primaryText} flex items-center justify-center shadow-md hover:bg-slate-100 cursor-pointer`}
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={activeSlide.image}
              alt={activeSlide.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[75vh] object-contain rounded-xl bg-black/30"
            />
            <div className="mt-3 flex items-center justify-between px-2 text-white">
              <p className="text-sm font-medium">{activeSlide.title}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  className="px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 rounded-lg cursor-pointer"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 rounded-lg cursor-pointer"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
