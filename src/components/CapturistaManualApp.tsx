import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Download,
  ExternalLink,
  Image as ImageIcon,
  PlayCircle,
  RotateCcw,
  Square,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Menu,
} from 'lucide-react';
import {
  CAP_CALENDAR_2027,
  CAP_EXAMS_2027,
  CAP_META,
  CAP_PROGRAMS,
  TOTAL_CAP_EXERCISES,
  TOTAL_CAP_SUBTOPICS,
  TOTAL_CAP_UNITS,
} from '../data/capturistaData';
import {
  CAP_ALL_GALLERY,
  CAP_PROGRAM_IMAGES,
  GalleryItem,
  getCapUnitPhoto,
} from '../data/capturistaGallery';
import { CAP_VIDEOS, getCapVideosForProgram } from '../data/capturistaVideos';
import { CapturistaDiagram } from './CapturistaDiagrams';
import { CapturistaTools } from './CapturistaTools';
import { exportCapManualPdf, exportCapProgramPdf } from '../utils/capturistaPdf';

const STORAGE_KEY = 'capturista_datos_progress_v1';

export const CapturistaManualApp: React.FC = () => {
  const [completed, setCompleted] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [confirmReset, setConfirmReset] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [videoFilter, setVideoFilter] = useState<number | 'all'>('all');
  const [galleryFilter, setGalleryFilter] = useState<number | 'all'>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      // Ignore storage quota errors
    }
  }, [completed]);

  const toggleDone = (id: string) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = useMemo(
    () => Object.values(completed).filter(Boolean).length,
    [completed]
  );
  const totalCheckable = TOTAL_CAP_SUBTOPICS + TOTAL_CAP_EXERCISES;
  const progressPct = Math.round((completedCount / Math.max(1, totalCheckable)) * 100);

  const filteredVideos = useMemo(
    () => (videoFilter === 'all' ? CAP_VIDEOS : CAP_VIDEOS.filter((v) => v.programNum === videoFilter)),
    [videoFilter]
  );

  const filteredGallery: GalleryItem[] = useMemo(
    () => (galleryFilter === 'all' ? CAP_ALL_GALLERY : CAP_ALL_GALLERY.filter((g) => g.programNum === galleryFilter)),
    [galleryFilter]
  );

  const handleExportAll = async () => {
    setExporting('all');
    try {
      await exportCapManualPdf();
    } finally {
      setExporting(null);
    }
  };

  const handleExportProgram = async (num: number) => {
    setExporting(`p${num}`);
    try {
      await exportCapProgramPdf(num);
    } finally {
      setExporting(null);
    }
  };

  const handleResetProgress = () => {
    setCompleted({});
    setConfirmReset(false);
  };

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % filteredGallery.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredGallery.length) % filteredGallery.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, filteredGallery.length]);

  const activeLightboxItem =
    lightboxIndex !== null ? filteredGallery[lightboxIndex] ?? null : null;

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-[#0F1B2D] font-sans">
      {/* Strict 3-zone top bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#DDE4EE]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#inicio"
            className="text-lg font-bold tracking-tight text-[#0F1B2D] whitespace-nowrap shrink-0"
          >
            Capturista de Datos
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4E607A]">
            <a href="#resumen" className="hover:text-[#0F1B2D] transition-colors whitespace-nowrap shrink-0">
              Programa
            </a>
            <a href="#programas" className="hover:text-[#0F1B2D] transition-colors whitespace-nowrap shrink-0">
              Temario
            </a>
            <a href="#laboratorio" className="hover:text-[#0F1B2D] transition-colors whitespace-nowrap shrink-0">
              Laboratorio
            </a>
            <a href="#videos" className="hover:text-[#0F1B2D] transition-colors whitespace-nowrap shrink-0">
              Videos
            </a>
            <a href="#calendario" className="hover:text-[#0F1B2D] transition-colors whitespace-nowrap shrink-0">
              Calendario
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportAll}
              disabled={exporting !== null}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              {exporting === 'all' ? 'Generando...' : 'Descargar PDF'}
            </button>
            <button
              type="button"
              aria-label="Abrir menú"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg border border-[#DDE4EE] text-[#0F1B2D]"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#DDE4EE] bg-white px-5 py-3 flex flex-col gap-2 text-sm">
            {[
              ['#resumen', 'Programa'],
              ['#programas', 'Temario (1 al 7)'],
              ['#laboratorio', 'Laboratorio'],
              ['#galeria', 'Galería'],
              ['#videos', 'Videos'],
              ['#calendario', 'Calendario'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-[#334155] font-medium border-b border-[#F1F5F9]"
              >
                {label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleExportAll();
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] rounded-lg"
            >
              <Download className="w-3.5 h-3.5" />
              Descargar PDF completo
            </button>
          </div>
        )}
      </header>

      <main id="inicio" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-16">
        {/* Hero Split */}
        <section className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 items-stretch">
          <div className="flex flex-col justify-between bg-white border border-[#DDE4EE] rounded-2xl p-7 sm:p-10">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#4E607A]">
                Manual del instructor <span aria-hidden="true">·</span> 1 feb – 15 jul 2027{' '}
                <span aria-hidden="true">·</span> 7 programas en orden oficial
              </p>
              <h1
                className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0F1B2D] leading-[1.1]"
                style={{ textWrap: 'balance' }}
              >
                Manual completo de Capturista de Datos
              </h1>
              <p className="text-base text-[#4E607A] leading-relaxed max-w-[62ch]">
                Guía ilustrada paso a paso que integra tus 7 programas de estudio oficiales en la misma página: Windows, Internet, Excel, Word, Mecanografía al Tacto, Fundamentos de Hardware y Software, y PowerPoint.
              </p>
              <p className="text-sm text-[#334155]">
                Evaluación continua cada 30 días <span aria-hidden="true">·</span> Promedio mínimo aprobatorio:{' '}
                <span className="font-mono font-semibold tabular-nums text-[#047857]">7.0</span>
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#EEF2F6] space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#programas"
                  className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Explorar los 7 programas
                </a>
                <a
                  href="#laboratorio"
                  className="inline-flex items-center px-5 py-2.5 text-sm font-semibold text-[#0F1B2D] bg-[#F6F8FB] border border-[#CBD5E1] hover:bg-[#E8EEF5] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Abrir práctica de mecanografía
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#4E607A]">
                <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                  <span className="whitespace-nowrap">Avance de impartición</span>
                  <div className="flex-1 h-2 bg-[#E8EEF5] rounded-full overflow-hidden max-w-[200px]">
                    <div
                      className="h-full bg-[#1D4ED8] transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="font-mono tabular-nums font-semibold text-[#0F1B2D]">
                    {completedCount}/{totalCheckable} ({progressPct}%)
                  </span>
                </div>
                {completedCount > 0 && !confirmReset && (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1 text-[#4E607A] hover:text-[#0F1B2D] underline"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reiniciar
                  </button>
                )}
                {confirmReset && (
                  <div className="flex items-center gap-2">
                    <span className="text-[#B45309] font-medium">¿Borrar avance?</span>
                    <button
                      type="button"
                      onClick={handleResetProgress}
                      className="text-[#B91C1C] font-semibold underline"
                    >
                      Sí
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="text-[#4E607A] underline"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-[#DDE4EE] bg-[#0F1B2D] min-h-[300px]">
            <img
              src={CAP_PROGRAM_IMAGES[3].src}
              alt={CAP_PROGRAM_IMAGES[3].alt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F1B2D]/85 via-[#0F1B2D]/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <p className="text-xs text-[#CBD5E1]">Ruta continua · 1 al 7</p>
              <p className="mt-1 text-base font-semibold">
                Windows · Internet · Excel · Word · Mecanografía · Hardware · PowerPoint
              </p>
            </div>
          </div>
        </section>

        {/* Full-width 4-column summary strip */}
        <section id="resumen" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Programas integrados', value: `${CAP_META.programsCount} módulos`, sub: `${TOTAL_CAP_UNITS} unidades y ${TOTAL_CAP_SUBTOPICS} bloques temáticos` },
            { label: 'Duración programada', value: `${CAP_META.totalWeeks} semanas`, sub: `${CAP_META.totalSessions} sesiones · ${CAP_META.totalHours} horas` },
            { label: 'Recursos didácticos', value: `${CAP_ALL_GALLERY.length} fotos`, sub: `${CAP_VIDEOS.length} videos en español y 7 diagramas` },
            { label: 'Evaluación periódica', value: '6 cortes', sub: 'Cada 30 días · Mínimo aprobatorio 7.0' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-[#DDE4EE] rounded-xl p-5">
              <div className="text-xs text-[#4E607A]">{stat.label}</div>
              <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[#0F1B2D]">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-[#64748B]">{stat.sub}</div>
            </div>
          ))}
        </section>

        {/* Quick index of the 7 programs in exact order */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F1B2D]">
                Ruta oficial de los 7 programas
              </h2>
              <p className="text-sm text-[#4E607A] mt-1">
                Haz clic en cualquier programa para ir directamente a sus unidades, fotos, objetivos y prácticas.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CAP_PROGRAMS.map((p) => (
              <a
                key={p.number}
                href={`#programa-${p.number}`}
                className="group bg-white border border-[#DDE4EE] hover:border-[#1D4ED8] rounded-xl p-4 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-mono text-[#1D4ED8] font-semibold">
                    Programa {p.number} · {p.weeksRange}
                  </div>
                  <div className="mt-1 text-base font-semibold text-[#0F1B2D] group-hover:text-[#1D4ED8] transition-colors">
                    {p.shortTitle}
                  </div>
                </div>
                <div className="mt-3 text-xs text-[#64748B] font-mono tabular-nums">
                  {p.startDate} – {p.endDate} · {p.totalHours} h
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ALL 7 PROGRAMS IN EXACT ORDER 1 -> 7 ON THE SAME PAGE */}
        <section id="programas" className="space-y-14">
          {CAP_PROGRAMS.map((prog) => {
            const hero = CAP_PROGRAM_IMAGES[prog.number];
            const progVideos = getCapVideosForProgram(prog.number);
            return (
              <article
                key={prog.number}
                id={`programa-${prog.number}`}
                className="scroll-mt-24 bg-white border border-[#DDE4EE] rounded-2xl overflow-hidden"
              >
                {/* Program Hero Split */}
                <div className="grid lg:grid-cols-[1.2fr_0.8fr] border-b border-[#DDE4EE]">
                  <div className="p-6 sm:p-8 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <p className="text-xs text-[#4E607A] font-medium">
                        Programa {prog.number} de 7 <span aria-hidden="true">·</span> {prog.weeksRange}{' '}
                        <span aria-hidden="true">·</span>{' '}
                        <span className="font-mono tabular-nums">
                          {prog.startDate} – {prog.endDate}
                        </span>{' '}
                        <span aria-hidden="true">·</span>{' '}
                        <span className="font-mono tabular-nums">
                          {prog.totalHours} h ({prog.sessionsCount} sesiones)
                        </span>
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1B2D]">
                        {prog.title}
                      </h2>
                      <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                        {prog.purpose}
                      </p>
                      {prog.legacyNote && (
                        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] leading-relaxed">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" />
                          <span>
                            <strong>Nota de actualización para el instructor:</strong> {prog.legacyNote}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleExportProgram(prog.number)}
                        disabled={exporting !== null}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {exporting === `p${prog.number}` ? 'Generando...' : `PDF Programa ${prog.number}`}
                      </button>
                      <span className="text-xs text-[#64748B]">
                        {prog.units.length} unidades · {prog.exercises.length} prácticas · {progVideos.length} videos
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const idx = filteredGallery.findIndex((g) => g.src === hero.src);
                      if (idx >= 0) setLightboxIndex(idx);
                      else {
                        setGalleryFilter('all');
                        const globalIdx = CAP_ALL_GALLERY.findIndex((g) => g.src === hero.src);
                        if (globalIdx >= 0) setLightboxIndex(globalIdx);
                      }
                    }}
                    className="relative group min-h-[240px] bg-[#0F1B2D] overflow-hidden text-left"
                  >
                    <img
                      src={hero.src}
                      alt={hero.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F1B2D]/75 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-4 right-4 text-xs text-white/95">
                      {hero.caption}
                    </span>
                  </button>
                </div>

                {/* Bespoke SVG Diagram */}
                <div className="p-6 sm:p-8 border-b border-[#EEF2F6] bg-white">
                  <CapturistaDiagram programNum={prog.number} />
                </div>

                {/* Units & Subtopics */}
                <div className="p-6 sm:p-8 space-y-8">
                  {prog.units.map((unit) => {
                    const unitPhoto = getCapUnitPhoto(prog.number, unit.number);
                    return (
                      <div key={unit.id} className="space-y-4 pb-8 border-b border-[#EEF2F6] last:border-b-0 last:pb-0">
                        <div className="grid md:grid-cols-[1fr_200px] gap-4 items-center">
                          <div className="space-y-1">
                            <p className="text-xs font-medium text-[#4E607A]">
                              {unit.label} <span aria-hidden="true">·</span> {unit.weeks}{' '}
                              <span aria-hidden="true">·</span>{' '}
                              <span className="font-mono tabular-nums">{unit.hours} h</span>
                            </p>
                            <h3 className="text-lg sm:text-xl font-semibold text-[#0F1B2D]">
                              {unit.title}
                            </h3>
                            <p className="text-sm text-[#4E607A] leading-relaxed">
                              Objetivo de unidad: {unit.objective}
                            </p>
                          </div>
                          <div className="rounded-xl overflow-hidden border border-[#DDE4EE] aspect-video bg-[#F6F8FB]">
                            <img
                              src={unitPhoto.src}
                              alt={unitPhoto.alt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>

                        <div className="grid gap-4">
                          {unit.subtopics.map((sub) => {
                            const isDone = Boolean(completed[sub.id]);
                            return (
                              <div
                                key={sub.id}
                                className={`p-5 rounded-xl border transition-colors ${
                                  isDone
                                    ? 'bg-[#ECFDF5]/50 border-[#A7F3D0]'
                                    : 'bg-[#F8FAFC] border-[#DDE4EE]'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-4">
                                  <div className="space-y-2 flex-1">
                                    <div className="text-xs font-mono font-semibold text-[#1D4ED8]">
                                      {sub.code}
                                    </div>
                                    <h4 className="text-base font-semibold text-[#0F1B2D]">
                                      {sub.title}
                                    </h4>
                                    <p className="text-sm text-[#334155]">
                                      <strong className="font-semibold text-[#0F1B2D]">Objetivo de aprendizaje:</strong>{' '}
                                      {sub.objective}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => toggleDone(sub.id)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium bg-white border-[#CBD5E1] hover:border-[#1D4ED8] text-[#334155] shrink-0 whitespace-nowrap"
                                  >
                                    {isDone ? (
                                      <>
                                        <CheckSquare className="w-4 h-4 text-[#047857]" />
                                        Impartido
                                      </>
                                    ) : (
                                      <>
                                        <Square className="w-4 h-4 text-[#64748B]" />
                                        Marcar
                                      </>
                                    )}
                                  </button>
                                </div>

                                <div className="mt-4 grid md:grid-cols-2 gap-5 text-sm">
                                  <div>
                                    <div className="text-xs font-semibold text-[#4E607A] mb-1.5">
                                      Contenidos oficiales
                                    </div>
                                    <ul className="space-y-1 text-[#334155]">
                                      {sub.details.map((d) => (
                                        <li key={d} className="leading-relaxed">
                                          • {d}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                  <div>
                                    <div className="text-xs font-semibold text-[#047857] mb-1.5">
                                      Guía paso a paso para el instructor
                                    </div>
                                    <ol className="space-y-1 text-[#334155] list-decimal list-inside">
                                      {sub.stepByStep.map((s) => (
                                        <li key={s} className="leading-relaxed">
                                          {s}
                                        </li>
                                      ))}
                                    </ol>
                                    {sub.modernNote && (
                                      <p className="mt-2.5 text-xs text-[#92400E]">
                                        Nota vigente: {sub.modernNote}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {/* Program Practical Exercises */}
                  <div className="pt-6 border-t border-[#DDE4EE] space-y-4">
                    <h3 className="text-lg font-semibold text-[#0F1B2D]">
                      Prácticas y evidencias del Programa {prog.number}
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {prog.exercises.map((ex) => {
                        const isDone = Boolean(completed[ex.id]);
                        return (
                          <div
                            key={ex.id}
                            className={`p-5 rounded-xl border ${
                              isDone
                                ? 'bg-[#ECFDF5]/50 border-[#A7F3D0]'
                                : 'bg-white border-[#DDE4EE]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="text-xs font-mono text-[#1D4ED8] font-semibold">
                                  {ex.id} · {ex.duration}
                                </div>
                                <h4 className="mt-0.5 text-sm font-semibold text-[#0F1B2D]">
                                  {ex.title}
                                </h4>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleDone(ex.id)}
                                className="text-xs inline-flex items-center gap-1 text-[#334155] shrink-0"
                                aria-label={`Marcar práctica ${ex.id}`}
                              >
                                {isDone ? (
                                  <CheckSquare className="w-4 h-4 text-[#047857]" />
                                ) : (
                                  <Square className="w-4 h-4 text-[#94A3B8]" />
                                )}
                              </button>
                            </div>
                            <ol className="mt-3 space-y-1 text-xs text-[#334155] list-decimal list-inside">
                              {ex.steps.map((s) => (
                                <li key={s}>{s}</li>
                              ))}
                            </ol>
                            <p className="mt-3 pt-2.5 border-t border-[#EEF2F6] text-xs text-[#4E607A]">
                              <strong className="text-[#0F1B2D]">Entregable:</strong> {ex.deliverable} ·{' '}
                              {ex.criteria}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Interactive Lab */}
        <section id="laboratorio" className="scroll-mt-24 space-y-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#0F1B2D]">
              Laboratorio en vivo para clase
            </h2>
            <p className="text-sm text-[#4E607A] mt-1">
              Herramientas interactivas listas para proyectar o practicar con tus alumnos sin salir del manual.
            </p>
          </div>
          <CapturistaTools />
        </section>

        {/* Visual Gallery */}
        <section id="galeria" className="scroll-mt-24 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F1B2D]">
                Galería ilustrada del curso
              </h2>
              <p className="text-sm text-[#4E607A] mt-1">
                Haz clic en cualquier lámina fotográfica para ampliarla en pantalla completa durante la clase.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E8EEF5] rounded-lg">
              <button
                type="button"
                onClick={() => setGalleryFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                  galleryFilter === 'all' ? 'bg-white text-[#1D4ED8] shadow-sm' : 'text-[#4E607A]'
                }`}
              >
                Todas ({CAP_ALL_GALLERY.length})
              </button>
              {CAP_PROGRAMS.map((p) => (
                <button
                  key={p.number}
                  type="button"
                  onClick={() => setGalleryFilter(p.number)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                    galleryFilter === p.number ? 'bg-white text-[#1D4ED8] shadow-sm' : 'text-[#4E607A]'
                  }`}
                >
                  P{p.number}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredGallery.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group text-left bg-white border border-[#DDE4EE] hover:border-[#1D4ED8] rounded-xl overflow-hidden transition-colors"
              >
                <div className="aspect-video bg-[#0F1B2D] overflow-hidden relative">
                  <img
                    src={item.src}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                  />
                  <span className="sr-only">Ampliar imagen</span>
                </div>
                <div className="p-3.5">
                  <div className="text-xs text-[#4E607A]">
                    Programa {item.programNum} · {item.category}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#0F1B2D] group-hover:text-[#1D4ED8]">
                    {item.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Videos in Spanish */}
        <section id="videos" className="scroll-mt-24 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F1B2D]">
                Videoteca recomendada en español
              </h2>
              <p className="text-sm text-[#4E607A] mt-1">
                {CAP_VIDEOS.length} referencias de búsqueda directa en YouTube organizadas por programa y unidad.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#E8EEF5] rounded-lg">
              <button
                type="button"
                onClick={() => setVideoFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                  videoFilter === 'all' ? 'bg-white text-[#1D4ED8] shadow-sm' : 'text-[#4E607A]'
                }`}
              >
                Todos ({CAP_VIDEOS.length})
              </button>
              {CAP_PROGRAMS.map((p) => (
                <button
                  key={p.number}
                  type="button"
                  onClick={() => setVideoFilter(p.number)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                    videoFilter === p.number ? 'bg-white text-[#1D4ED8] shadow-sm' : 'text-[#4E607A]'
                  }`}
                >
                  P{p.number}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredVideos.map((v) => (
              <a
                key={v.id}
                href={v.youtubeSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-4 rounded-xl bg-white border border-[#DDE4EE] hover:border-[#1D4ED8] flex items-start justify-between gap-3 transition-colors"
              >
                <div className="space-y-1">
                  <div className="text-xs text-[#4E607A] font-mono">
                    P{v.programNum} · {v.unitLabel} · {v.durationHint}
                  </div>
                  <div className="text-sm font-semibold text-[#0F1B2D] group-hover:text-[#1D4ED8]">
                    {v.title}
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[#1D4ED8] shrink-0 pt-0.5">
                  <PlayCircle className="w-4 h-4" />
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* 24-week calendar + 6 evaluation cuts */}
        <section id="calendario" className="scroll-mt-24 space-y-8">
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-[#0F1B2D]">
                Calendario semanal 2027 (1 feb – 15 jul)
              </h2>
              <p className="text-sm text-[#4E607A] mt-1">
                24 semanas consecutivas · 4 sesiones por semana (96 sesiones · 192 horas).
              </p>
            </div>

            <div className="overflow-x-auto bg-white border border-[#DDE4EE] rounded-2xl">
              <table className="w-full text-sm">
                <thead className="bg-[#F6F8FB] border-b border-[#DDE4EE] text-[#4E607A]">
                  <tr>
                    <th className="py-3 px-4 text-left font-medium">Sem.</th>
                    <th className="py-3 px-4 text-left font-medium">Fechas</th>
                    <th className="py-3 px-4 text-left font-medium">Programa</th>
                    <th className="py-3 px-4 text-left font-medium">Avance temático</th>
                    <th className="py-3 px-4 text-right font-medium">Horas</th>
                    <th className="py-3 px-4 text-left font-medium">Entregable / Hito</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {CAP_CALENDAR_2027.map((row) => (
                    <tr key={row.week} className="hover:bg-[#F8FAFC]">
                      <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-[#1D4ED8]">
                        S{row.week}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-[#334155] whitespace-nowrap">
                        {row.startDate} – {row.endDate}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-[#0F1B2D] whitespace-nowrap">
                        P{row.programNum} · {row.programShort}
                      </td>
                      <td className="py-2.5 px-4 text-[#334155]">
                        {row.unitFocus}
                        {row.note && (
                          <span className="block text-xs text-[#92400E] mt-0.5">{row.note}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#4E607A]">
                        {row.hours} h
                      </td>
                      <td className="py-2.5 px-4 text-[#334155] whitespace-nowrap">
                        {row.deliverable}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 6 evaluation cuts */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-[#0F1B2D]">
              Evaluaciones cada 30 días (promedio mínimo 7.0)
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CAP_EXAMS_2027.map((cut) => (
                <div key={cut.cut} className="bg-white border border-[#DDE4EE] rounded-xl p-5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-semibold text-[#1D4ED8]">Corte {cut.cut}</span>
                    <span className="text-[#4E607A]">{cut.date}</span>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-[#0F1B2D]">
                    {cut.programsCovered}
                  </div>
                  <p className="mt-1 text-xs text-[#4E607A] leading-relaxed">{cut.format}</p>
                  <div className="mt-3 pt-2.5 border-t border-[#EEF2F6] text-xs font-medium text-[#047857]">
                    Aprobatorio: {cut.passingGrade}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-16 border-t border-[#DDE4EE] bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#4E607A]">
          <div>
            Manual del Instructor · Capturista de Datos (7 programas oficiales · 1 feb – 15 jul 2027)
          </div>
          <div className="flex items-center gap-4">
            <a href="#inicio" className="hover:text-[#0F1B2D]">
              Volver arriba
            </a>
            <button
              type="button"
              onClick={handleExportAll}
              className="inline-flex items-center gap-1.5 text-[#1D4ED8] font-semibold hover:underline"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar PDF completo
            </button>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal */}
      {activeLightboxItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#0F1B2D]/90 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="max-w-5xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#DDE4EE]">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0F1B2D]">
                <ImageIcon className="w-4 h-4 text-[#1D4ED8]" />
                {activeLightboxItem.title}
                <span className="text-xs font-normal text-[#64748B]">
                  · Programa {activeLightboxItem.programNum}
                </span>
              </div>
              <button
                type="button"
                aria-label="Cerrar imagen"
                onClick={() => setLightboxIndex(null)}
                className="p-1.5 rounded-lg hover:bg-[#F1F5F9] text-[#334155]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#0F1B2D] flex items-center justify-center max-h-[70vh] overflow-hidden">
              <img
                src={activeLightboxItem.src}
                alt={activeLightboxItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
            <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-4 bg-[#F8FAFC]">
              <p className="text-sm text-[#334155]">{activeLightboxItem.caption}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-white border border-[#CBD5E1] rounded-lg hover:bg-[#F1F5F9]"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Anterior
                </button>
                <span className="text-xs font-mono tabular-nums text-[#4E607A]">
                  {lightboxIndex + 1} / {filteredGallery.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredGallery.length)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-white border border-[#CBD5E1] rounded-lg hover:bg-[#F1F5F9]"
                >
                  Siguiente
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
