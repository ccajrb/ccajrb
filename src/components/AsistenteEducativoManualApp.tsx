import React, { useEffect, useMemo, useState } from 'react';
import {
  Baby,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  HeartHandshake,
  Images,
  Layers,
  PlayCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  EDU_CALENDAR_2027,
  EDU_EXAMS_2027,
  EDU_META,
  EDU_MODULES,
  TOTAL_EDU_EXERCISES,
  TOTAL_EDU_HOURS,
  TOTAL_EDU_MODULES,
  TOTAL_EDU_SESSIONS,
  TOTAL_EDU_SUBTOPICS,
  TOTAL_EDU_THEMES,
} from '../data/asistenteEducativoData';
import { EDU_ALL_GALLERY, EDU_THEME_IMAGES } from '../data/asistenteEducativoGallery';
import { EDU_VIDEOS, getEduVideosForModule, getEduVideosForSubtopic } from '../data/asistenteEducativoVideos';
import { AsistenteEducativoDiagram } from './AsistenteEducativoDiagrams';
import { AsistenteEducativoTopicVisual } from './AsistenteEducativoTopicVisuals';
import { AsistenteEducativoTools } from './AsistenteEducativoTools';
import { exportEduManualPdf, exportEduModulePdf } from '../utils/asistenteEducativoPdf';

type TabKey = 'programa' | 'materias' | 'ejercicios' | 'guia' | 'videos' | 'calendario';

const STORAGE_KEY = 'asistente_educativo_progress_v1';

interface ProgressState {
  doneSubtopics: Record<string, boolean>;
  doneExercises: Record<string, boolean>;
}

const loadProgress = (): ProgressState => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { doneSubtopics: {}, doneExercises: {} };
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      doneSubtopics: parsed.doneSubtopics ?? {},
      doneExercises: parsed.doneExercises ?? {},
    };
  } catch {
    return { doneSubtopics: {}, doneExercises: {} };
  }
};

export const AsistenteEducativoManualApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('programa');
  const [selectedMod, setSelectedMod] = useState<number>(1);
  const [videoFilterMod, setVideoFilterMod] = useState<number>(0);
  const [videoSearch, setVideoSearch] = useState('');
  const [calFilterMod, setCalFilterMod] = useState<number>(0);
  const [exportingFull, setExportingFull] = useState(false);
  const [exportingMod, setExportingMod] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<{ src: string; title: string; caption: string } | null>(null);
  const [progress, setProgress] = useState<ProgressState>(loadProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  const currentModule = useMemo(
    () => EDU_MODULES.find((m) => m.moduleNumber === selectedMod) ?? EDU_MODULES[0],
    [selectedMod]
  );

  const completedSubCount = useMemo(
    () => Object.values(progress.doneSubtopics).filter(Boolean).length,
    [progress.doneSubtopics]
  );
  const completedExCount = useMemo(
    () => Object.values(progress.doneExercises).filter(Boolean).length,
    [progress.doneExercises]
  );
  const totalPct = Math.round(
    ((completedSubCount + completedExCount) / Math.max(1, TOTAL_EDU_SUBTOPICS + TOTAL_EDU_EXERCISES)) * 100
  );

  const toggleSubtopic = (code: string) =>
    setProgress((p) => ({
      ...p,
      doneSubtopics: { ...p.doneSubtopics, [code]: !p.doneSubtopics[code] },
    }));

  const toggleExercise = (code: string) =>
    setProgress((p) => ({
      ...p,
      doneExercises: { ...p.doneExercises, [code]: !p.doneExercises[code] },
    }));

  const resetProgress = () => {
    setProgress({ doneSubtopics: {}, doneExercises: {} });
    setConfirmReset(false);
  };

  const openModule = (num: number) => {
    setSelectedMod(num);
    setActiveTab('materias');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportFull = async () => {
    if (exportingFull) return;
    setExportingFull(true);
    try {
      await exportEduManualPdf();
    } finally {
      setExportingFull(false);
    }
  };

  const handleExportModule = async () => {
    if (exportingMod) return;
    setExportingMod(true);
    try {
      await exportEduModulePdf(currentModule);
    } finally {
      setExportingMod(false);
    }
  };

  const filteredVideos = useMemo(() => {
    const q = videoSearch.trim().toLowerCase();
    return EDU_VIDEOS.filter((v) => {
      if (videoFilterMod > 0 && v.moduleNumber !== videoFilterMod) return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        v.focus.toLowerCase().includes(q) ||
        v.subtopicCode.toLowerCase().includes(q) ||
        v.channelHint.toLowerCase().includes(q)
      );
    });
  }, [videoFilterMod, videoSearch]);

  const filteredWeeks = useMemo(
    () =>
      calFilterMod === 0
        ? EDU_CALENDAR_2027
        : EDU_CALENDAR_2027.filter((w) => w.moduleNumber === calFilterMod),
    [calFilterMod]
  );

  const navTabs: { id: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'programa', label: 'Programa', icon: BookOpen },
    { id: 'materias', label: 'Materias', icon: Layers },
    { id: 'ejercicios', label: 'Prácticas', icon: ClipboardList },
    { id: 'guia', label: 'Guía por Edad', icon: Baby },
    { id: 'videos', label: 'Videos', icon: PlayCircle },
    { id: 'calendario', label: 'Calendario', icon: CalendarDays },
  ];

  return (
    <div className="min-h-screen bg-[#FBF8F3] text-[#1F2A3A] font-sans">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6DCD0] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C25E4A] text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold tracking-tight text-[#1F2A3A] sm:text-base">
                Asistente Educativo · Estimulación Temprana y Desarrollo Infantil
              </div>
              <div className="truncate font-mono text-[11px] font-medium text-[#4E7E6C]">
                {EDU_META.incorporation} · 1 feb – 15 jul 2027 · {TOTAL_EDU_SUBTOPICS} subtemas
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-2 rounded-xl border border-[#E6DCD0] bg-[#FBF8F3] px-3 py-1.5">
              <span className="text-[11px] font-semibold text-[#4E5A68]">Avance:</span>
              <span className="font-mono text-xs font-extrabold tabular-nums text-[#C25E4A]">
                {totalPct}%
              </span>
            </div>
            <button
              type="button"
              onClick={handleExportFull}
              disabled={exportingFull}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F2A3A] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#C25E4A] disabled:opacity-60 transition"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">
                {exportingFull ? 'Generando PDF…' : 'Descargar Manual PDF'}
              </span>
              <span className="sm:hidden">{exportingFull ? 'PDF…' : 'PDF'}</span>
            </button>
          </div>
        </div>

        <nav className="border-t border-[#EFE7DC] bg-[#FBF8F3]/90">
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5 sm:px-6">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'bg-[#C25E4A] text-white shadow-sm'
                      : 'text-[#4E5A68] hover:bg-white hover:text-[#1F2A3A]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/* TAB 1: PROGRAMA */}
        {activeTab === 'programa' && (
          <div className="space-y-8">
            <section className="relative overflow-hidden rounded-3xl bg-[#1F2A3A] text-white shadow-lg">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-7">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#4E7E6C] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {EDU_META.incorporation}
                    </span>
                    <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl font-sans">
                      {EDU_META.specialtyName}: {EDU_META.programName}
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E3E8EE] sm:text-base">
                      {EDU_META.introLead}
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { k: `${TOTAL_EDU_MODULES} Materias`, v: `${TOTAL_EDU_THEMES} temas oficiales` },
                      { k: `${TOTAL_EDU_SUBTOPICS} Subtemas`, v: 'Lámina + video c/u' },
                      { k: `${TOTAL_EDU_SESSIONS} Sesiones`, v: `${TOTAL_EDU_HOURS} h totales` },
                      { k: `${TOTAL_EDU_EXERCISES} Prácticas`, v: 'Eval. c/30 días' },
                    ].map((s) => (
                      <div key={s.k} className="rounded-xl border border-white/10 bg-white/5 p-3">
                        <div className="font-mono text-sm font-extrabold text-[#FDD69E]">{s.k}</div>
                        <div className="mt-0.5 text-[11px] text-[#D7E0E8]">{s.v}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openModule(1)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#C25E4A] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#D26E58] transition"
                    >
                      Iniciar Materia 1
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('calendario')}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10 transition"
                    >
                      <CalendarDays className="h-4 w-4" />
                      Ver avance semanal
                    </button>
                  </div>
                </div>

                <div className="relative min-h-[240px] lg:col-span-5">
                  <img
                    src={EDU_MODULES[0].heroImage}
                    alt="Estimulación Temprana y Desarrollo Infantil"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F2A3A]/85 via-transparent to-transparent lg:bg-gradient-to-l lg:from-transparent lg:to-[#1F2A3A]/65" />
                  <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-white/15 bg-[#1F2A3A]/85 p-3 backdrop-blur">
                    <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#FDD69E]">
                      Calendario Oficial 2027
                    </div>
                    <div className="mt-0.5 text-xs font-bold text-white">
                      Lunes 1 de febrero → Jueves 15 de julio de 2027
                    </div>
                    <div className="text-[11px] text-[#DCE4EC]">{EDU_META.evaluationPolicy}</div>
                  </div>
                </div>
              </div>
            </section>

            {/* Impact Pillars */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <HeartHandshake className="h-5 w-5 text-[#C25E4A]" />
                <h2 className="text-xl font-extrabold text-[#1F2A3A]">El Impacto del Especialista</h2>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {EDU_META.impactPillars.map((p, idx) => (
                  <div key={p.title} className="rounded-2xl border border-[#E6DCD0] bg-white p-5 shadow-sm">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FCECE7] font-mono text-xs font-extrabold text-[#C25E4A]">
                      0{idx + 1}
                    </span>
                    <h3 className="mt-3 text-sm font-extrabold text-[#1F2A3A]">{p.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4E5A68]">{p.description}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Career Areas + Community */}
            <section className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#4E7E6C]" />
                <h2 className="text-xl font-extrabold text-[#1F2A3A]">
                  Áreas de Oportunidad Laboral y Proyección Comunitaria
                </h2>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {EDU_META.careerAreas.map((area) => (
                  <div key={area.title} className="rounded-xl border border-[#EFE7DC] bg-[#FBF8F3] p-4">
                    <h3 className="text-xs font-extrabold text-[#1F2A3A]">{area.title}</h3>
                    <p className="mt-1 text-[11.5px] leading-snug text-[#4E5A68]">{area.description}</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 rounded-xl bg-[#EEF5F2] px-4 py-3 text-xs font-semibold text-[#1F2A3A]">
                {EDU_META.communityText}
              </p>
            </section>

            {/* 9 Modules Grid */}
            <section>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold text-[#1F2A3A]">
                  Mapa de las 9 Materias Oficiales
                </h2>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-[#4E5A68]">
                    {completedSubCount}/{TOTAL_EDU_SUBTOPICS} subtemas · {completedExCount}/{TOTAL_EDU_EXERCISES} prácticas
                  </span>
                  {confirmReset ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={resetProgress}
                        className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-lg border border-[#E6DCD0] bg-white px-2.5 py-1 text-[11px] font-bold text-[#4E5A68]"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E6DCD0] bg-white px-2.5 py-1 text-[11px] font-bold text-[#4E5A68] hover:text-[#1F2A3A]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reiniciar avance
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {EDU_MODULES.map((mod) => {
                  const totalSubs = mod.themes.reduce((a, t) => a + t.subtopics.length, 0);
                  const doneSubs = mod.themes.reduce(
                    (a, t) => a + t.subtopics.filter((s) => progress.doneSubtopics[s.code]).length,
                    0
                  );
                  const pct = Math.round((doneSubs / Math.max(1, totalSubs)) * 100);
                  return (
                    <button
                      key={mod.moduleNumber}
                      type="button"
                      onClick={() => openModule(mod.moduleNumber)}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#C25E4A] hover:shadow-md"
                    >
                      <div className="relative h-40 w-full overflow-hidden bg-[#1F2A3A]">
                        <img
                          src={mod.heroImage}
                          alt={mod.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1F2A3A]/85 via-transparent to-transparent" />
                        <span className="absolute left-3 top-3 rounded-lg bg-[#1F2A3A]/90 px-2.5 py-1 font-mono text-[10.5px] font-bold text-[#FDD69E]">
                          Materia {mod.moduleNumber} · {mod.weeksLabel}
                        </span>
                        <span className="absolute bottom-2.5 left-3 font-mono text-[11px] font-semibold text-white">
                          {mod.dateRange}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="text-sm font-extrabold text-[#1F2A3A] group-hover:text-[#C25E4A] transition">
                          {mod.shortTitle}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4E5A68]">
                          {mod.description}
                        </p>

                        <div className="mt-4 border-t border-[#EFE7DC] pt-3">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-[#4E5A68]">
                            <span>{totalSubs} subtemas · {mod.hours} h</span>
                            <span className="font-mono font-bold text-[#4E7E6C]">{pct}%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE7DC]">
                            <div
                              className="h-full rounded-full bg-[#4E7E6C] transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Full 18-Image Gallery */}
            <section className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Images className="h-5 w-5 text-[#C25E4A]" />
                <div>
                  <h2 className="text-lg font-extrabold text-[#1F2A3A]">
                    Galería Ilustrada del Manual ({EDU_ALL_GALLERY.length} fotografías)
                  </h2>
                  <p className="text-xs text-[#4E5A68]">
                    Haz clic en cualquier fotografía para ampliarla y proyectarla durante la clase.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {EDU_ALL_GALLERY.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setZoomedImage({ src: item.src, title: item.title, caption: item.caption })
                    }
                    className="group relative overflow-hidden rounded-xl border border-[#E6DCD0] bg-[#1F2A3A] text-left shadow-sm transition hover:border-[#C25E4A]"
                  >
                    <img
                      src={item.src}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="h-24 w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F2A3A]/85 via-transparent to-transparent" />
                    <span className="absolute left-1.5 top-1.5 rounded bg-[#1F2A3A]/90 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#FDD69E]">
                      {item.id}
                    </span>
                    <span className="absolute bottom-1.5 left-1.5 right-1.5 truncate text-[10px] font-bold text-white">
                      {item.title}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: MATERIAS */}
        {activeTab === 'materias' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              {EDU_MODULES.map((m) => (
                <button
                  key={m.moduleNumber}
                  type="button"
                  onClick={() => setSelectedMod(m.moduleNumber)}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    selectedMod === m.moduleNumber
                      ? 'border-[#C25E4A] bg-[#C25E4A] text-white shadow-sm'
                      : 'border-[#E6DCD0] bg-white text-[#4E5A68] hover:border-[#C25E4A] hover:text-[#1F2A3A]'
                  }`}
                >
                  {m.moduleNumber}. {m.shortTitle}
                </button>
              ))}
            </div>

            <section className="overflow-hidden rounded-3xl border border-[#E6DCD0] bg-white shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <button
                  type="button"
                  onClick={() =>
                    setZoomedImage({
                      src: currentModule.heroImage,
                      title: currentModule.title,
                      caption: currentModule.heroCaption,
                    })
                  }
                  className="group relative min-h-[220px] w-full overflow-hidden bg-[#1F2A3A] text-left lg:col-span-5"
                >
                  <img
                    src={currentModule.heroImage}
                    alt={currentModule.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute bottom-3 left-3 right-12 rounded-xl bg-[#1F2A3A]/85 px-3 py-2 text-[11px] text-white backdrop-blur">
                    {currentModule.heroCaption}
                  </div>
                  <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-[#1F2A3A] shadow transition group-hover:bg-[#C25E4A] group-hover:text-white">
                    <ZoomIn className="h-4 w-4" />
                  </span>
                </button>

                <div className="flex flex-col justify-between p-6 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#FCECE7] px-2.5 py-1 font-mono text-[11px] font-bold text-[#C25E4A]">
                        {currentModule.weeksLabel} · {currentModule.dateRange}
                      </span>
                      <button
                        type="button"
                        onClick={handleExportModule}
                        disabled={exportingMod}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2A3A] px-3 py-1 text-xs font-bold text-[#1F2A3A] hover:bg-[#1F2A3A] hover:text-white transition"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {exportingMod ? 'Generando…' : `PDF Materia ${currentModule.moduleNumber}`}
                      </button>
                    </div>
                    <h2 className="mt-3 text-xl font-extrabold text-[#1F2A3A] sm:text-2xl">
                      {currentModule.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#4E5A68]">
                      {currentModule.description}
                    </p>
                    <div className="mt-4 rounded-xl border border-[#CFE0D8] bg-[#EEF5F2] p-3.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#4E7E6C]">
                        Objetivo general de la materia
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#1F2A3A]">
                        {currentModule.moduleObjective}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#4E5A68]">
                    <Sparkles className="h-4 w-4 text-[#D4943A]" />
                    <span>Etapa sugerida: <strong className="text-[#1F2A3A]">{currentModule.ageFocus}</strong> · {currentModule.hours} horas ({currentModule.sessions} sesiones)</span>
                  </div>
                </div>
              </div>
            </section>

            <AsistenteEducativoDiagram moduleNumber={currentModule.moduleNumber} />

            {currentModule.themes.map((theme) => {
              const tImg = EDU_THEME_IMAGES[theme.code];
              return (
                <section key={theme.code} className="space-y-4">
                  <div className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-[#1F2A3A] text-white shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-12">
                      {tImg && (
                        <button
                          type="button"
                          onClick={() =>
                            setZoomedImage({
                              src: tImg.src,
                              title: `Tema ${theme.code}: ${theme.title}`,
                              caption: tImg.caption,
                            })
                          }
                          className="group relative h-44 w-full overflow-hidden md:col-span-4 md:h-auto"
                        >
                          <img
                            src={tImg.src}
                            alt={theme.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                          <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-[#1F2A3A] shadow transition group-hover:bg-[#C25E4A] group-hover:text-white">
                            <ZoomIn className="h-4 w-4" />
                          </span>
                        </button>
                      )}
                      <div className="flex flex-col justify-center p-5 md:col-span-8">
                        <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#FDD69E]">
                          Tema {theme.code} · {theme.subtopics.length} subtemas ilustrados
                        </div>
                        <h3 className="mt-1 text-lg font-extrabold">{theme.title}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#E3E8EE]">
                          <strong>Objetivo de aprendizaje:</strong> {theme.learningObjective}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    {theme.subtopics.map((sub) => {
                      const checked = Boolean(progress.doneSubtopics[sub.code]);
                      const vid = getEduVideosForSubtopic(sub.code)[0];
                      return (
                        <article
                          key={sub.code}
                          className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition ${
                            checked ? 'border-[#4E7E6C] bg-[#F2F8F5]' : 'border-[#E6DCD0] bg-white'
                          }`}
                        >
                          <div className="space-y-3.5">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-xs font-extrabold text-[#C25E4A]">
                                    {sub.code}
                                  </span>
                                  <span className="rounded bg-[#FBF8F3] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#4E5A68]">
                                    Semana {sub.weekRef} · {sub.hours} h
                                  </span>
                                </div>
                                <h4 className="mt-1.5 text-sm font-extrabold leading-snug text-[#1F2A3A]">
                                  {sub.title}
                                </h4>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleSubtopic(sub.code)}
                                className={`shrink-0 rounded-lg p-1.5 transition ${
                                  checked
                                    ? 'bg-[#4E7E6C] text-white'
                                    : 'bg-[#FBF8F3] text-[#8B939C] hover:text-[#4E7E6C]'
                                }`}
                                title={checked ? 'Marcar pendiente' : 'Marcar impartido'}
                              >
                                <CheckCircle2 className="h-5 w-5" />
                              </button>
                            </div>

                            <p className="text-xs leading-relaxed text-[#4E5A68]">
                              <strong className="text-[#1F2A3A]">Objetivo:</strong> {sub.objective}
                            </p>

                            <AsistenteEducativoTopicVisual
                              subtopicCode={sub.code}
                              title={sub.title}
                              onZoomImage={setZoomedImage}
                            />

                            <div>
                              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4E7E6C]">
                                Guía paso a paso para impartir
                              </div>
                              <ol className="space-y-1.5 pl-4 text-xs leading-relaxed text-[#1F2A3A] list-decimal">
                                {sub.instructorSteps.map((s, idx) => (
                                  <li key={idx}>{s}</li>
                                ))}
                              </ol>
                            </div>
                          </div>

                          <div className="mt-4 space-y-2 border-t border-[#EFE7DC] pt-3">
                            <div className="flex items-start gap-2 text-xs text-[#4E5A68]">
                              <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4E7E6C]" />
                              <span>
                                <strong className="text-[#1F2A3A]">Evidencia:</strong> {sub.keyDeliverable}
                              </span>
                            </div>
                            {vid && (
                              <a
                                href={vid.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex w-full items-center justify-between gap-2 rounded-xl border border-[#F2C9BE] bg-[#FCECE7] px-3 py-2 text-xs font-bold text-[#C25E4A] hover:bg-[#C25E4A] hover:text-white transition"
                              >
                                <span className="inline-flex items-center gap-1.5 truncate">
                                  <PlayCircle className="h-4 w-4 shrink-0" />
                                  <span className="truncate">Ver video tutorial ({vid.durationHint})</span>
                                </span>
                                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                              </a>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* TAB 3: PRÁCTICAS */}
        {activeTab === 'ejercicios' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-sm">
              <h2 className="text-xl font-extrabold text-[#1F2A3A]">
                Banco de {TOTAL_EDU_EXERCISES} Actividades y Prácticas Didácticas
              </h2>
              <p className="mt-1 text-sm text-[#4E5A68]">
                Tres prácticas guiadas por cada una de las 9 materias para evaluar desempeño real y competencias.
              </p>
            </div>

            {EDU_MODULES.map((mod) => (
              <section key={mod.moduleNumber} className="space-y-3">
                <div className="flex items-center justify-between gap-3 border-b border-[#E6DCD0] pb-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={mod.heroImage}
                      alt={mod.shortTitle}
                      referrerPolicy="no-referrer"
                      className="h-10 w-16 rounded-lg object-cover border border-[#E6DCD0]"
                    />
                    <h3 className="text-base font-extrabold text-[#1F2A3A]">
                      {mod.moduleNumber}. {mod.shortTitle}
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#C25E4A]">{mod.dateRange}</span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {mod.exercises.map((ex) => {
                    const done = Boolean(progress.doneExercises[ex.code]);
                    return (
                      <div
                        key={ex.code}
                        className={`rounded-2xl border p-4 shadow-sm transition ${
                          done ? 'border-[#4E7E6C] bg-[#F2F8F5]' : 'border-[#E6DCD0] bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-xs font-extrabold text-[#C25E4A]">{ex.code}</span>
                            <span className="ml-2 inline-flex items-center gap-1 rounded bg-[#FBF8F3] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#4E5A68]">
                              <Clock className="h-3 w-3" /> {ex.duration} · S{ex.weekRef}
                            </span>
                            <h4 className="mt-1 text-sm font-extrabold text-[#1F2A3A]">{ex.title}</h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleExercise(ex.code)}
                            className={`rounded-lg p-1.5 transition ${
                              done ? 'bg-[#4E7E6C] text-white' : 'bg-[#FBF8F3] text-[#8B939C] hover:text-[#4E7E6C]'
                            }`}
                          >
                            <CheckCircle2 className="h-5 w-5" />
                          </button>
                        </div>
                        <p className="mt-2 text-xs text-[#4E5A68]">{ex.objective}</p>
                        <ol className="mt-2.5 space-y-1 pl-4 text-xs text-[#1F2A3A] list-decimal">
                          {ex.steps.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ol>
                        <div className="mt-3 rounded-lg bg-[#FBF8F3] px-2.5 py-2 text-[11px] text-[#4E5A68]">
                          <strong className="text-[#1F2A3A]">Evaluación:</strong> {ex.evaluationCriteria}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* TAB 4: GUÍA INTERACTIVA POR EDAD */}
        {activeTab === 'guia' && <AsistenteEducativoTools />}

        {/* TAB 5: VIDEOS */}
        {activeTab === 'videos' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#1F2A3A]">
                    Videoteca en Español ({EDU_VIDEOS.length} videos)
                  </h2>
                  <p className="mt-1 text-sm text-[#4E5A68]">
                    Un video tutorial curado para cada uno de los 41 subtemas oficiales del programa.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B939C]" />
                  <input
                    type="text"
                    value={videoSearch}
                    onChange={(e) => setVideoSearch(e.target.value)}
                    placeholder="Buscar TEA, papillas, Piaget, CENDI..."
                    className="w-full rounded-xl border border-[#E6DCD0] bg-[#FBF8F3] py-2 pl-9 pr-3 text-xs font-medium text-[#1F2A3A] focus:border-[#C25E4A] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setVideoFilterMod(0)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    videoFilterMod === 0 ? 'bg-[#1F2A3A] text-white' : 'bg-[#FBF8F3] text-[#4E5A68]'
                  }`}
                >
                  Todos ({EDU_VIDEOS.length})
                </button>
                {EDU_MODULES.map((m) => (
                  <button
                    key={m.moduleNumber}
                    type="button"
                    onClick={() => setVideoFilterMod(m.moduleNumber)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                      videoFilterMod === m.moduleNumber ? 'bg-[#C25E4A] text-white' : 'bg-[#FBF8F3] text-[#4E5A68]'
                    }`}
                  >
                    M{m.moduleNumber} ({getEduVideosForModule(m.moduleNumber).length})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredVideos.map((vid) => (
                <a
                  key={vid.id}
                  href={vid.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-2xl border border-[#E6DCD0] bg-white p-4 shadow-sm transition hover:border-[#C25E4A] hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-extrabold text-[#C25E4A]">
                        {vid.id} · Subtema {vid.subtopicCode}
                      </span>
                      <span className="font-mono text-[10.5px] font-semibold text-[#4E7E6C]">
                        {vid.durationHint}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold leading-snug text-[#1F2A3A] group-hover:text-[#C25E4A] transition">
                      {vid.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4E5A68]">{vid.focus}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#EFE7DC] pt-2.5 text-[11px] font-bold text-[#4E7E6C]">
                    <span>{vid.channelHint}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: CALENDARIO */}
        {activeTab === 'calendario' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#E6DCD0] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#1F2A3A]">
                    Avance Semanal: 1 de febrero – 15 de julio de 2027
                  </h2>
                  <p className="mt-1 text-sm text-[#4E5A68]">
                    24 semanas exactas · {TOTAL_EDU_SESSIONS} sesiones ({TOTAL_EDU_HOURS} h) · Evaluaciones de competencias cada 30 días.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCalFilterMod(0)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                      calFilterMod === 0 ? 'bg-[#1F2A3A] text-white' : 'bg-[#FBF8F3] text-[#4E5A68]'
                    }`}
                  >
                    Todas (24)
                  </button>
                  {EDU_MODULES.map((m) => (
                    <button
                      key={m.moduleNumber}
                      type="button"
                      onClick={() => setCalFilterMod(m.moduleNumber)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                        calFilterMod === m.moduleNumber ? 'bg-[#C25E4A] text-white' : 'bg-[#FBF8F3] text-[#4E5A68]'
                      }`}
                    >
                      M{m.moduleNumber}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {EDU_EXAMS_2027.map((ex) => (
                <div key={ex.number} className="rounded-xl border border-[#F5DCB8] bg-[#FDF5E9] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-extrabold text-[#B2741E]">{ex.label}</span>
                    <span className="font-mono text-[11px] font-bold text-[#1F2A3A]">{ex.date}</span>
                  </div>
                  <div className="mt-1 text-xs font-bold text-[#1F2A3A]">{ex.scope}</div>
                  <div className="mt-0.5 text-[11px] text-[#4E5A68]">
                    {ex.theory} Teoría / {ex.practice} Práctica
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              {filteredWeeks.map((wk) => (
                <div key={wk.week} className="overflow-hidden rounded-2xl border border-[#E6DCD0] bg-white shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1F2A3A] px-5 py-3 text-white">
                    <div className="flex items-center gap-3">
                      <span className="rounded-lg bg-[#C25E4A] px-2.5 py-0.5 font-mono text-xs font-extrabold">
                        Semana {wk.week}
                      </span>
                      <span className="text-sm font-bold">{wk.dateRangeLabel}</span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#FDD69E]">
                      Materia {wk.moduleNumber} · {wk.themeFocus}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                      {wk.sessions.map((s) => (
                        <div
                          key={s.sessionNumber}
                          className={`rounded-xl border p-3 ${
                            s.mode === 'Evaluación'
                              ? 'border-[#F5DCB8] bg-[#FDF5E9]'
                              : s.mode === 'Teoría'
                              ? 'border-[#CFE0D8] bg-[#EEF5F2]'
                              : 'border-[#EFE7DC] bg-[#FBF8F3]'
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono text-[10.5px] font-bold">
                            <span className="text-[#4E5A68]">Ses. {s.sessionNumber} · {s.dayLabel}</span>
                            <span
                              className={
                                s.mode === 'Evaluación'
                                  ? 'text-[#B2741E]'
                                  : s.mode === 'Teoría'
                                  ? 'text-[#4E7E6C]'
                                  : 'text-[#C25E4A]'
                              }
                            >
                              {s.mode}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs font-semibold leading-snug text-[#1F2A3A]">
                            {s.topic}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE7DC] pt-2.5 text-xs">
                      <span className="text-[#4E5A68]">
                        <strong className="text-[#1F2A3A]">Entregable:</strong> {wk.weeklyDeliverable}
                      </span>
                      {wk.note && <span className="font-semibold text-[#B2741E]">{wk.note}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="mt-12 border-t border-[#E6DCD0] bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-[#4E5A68] sm:px-6">
          <div>
            <strong className="text-[#1F2A3A]">Asistente Educativo · {EDU_META.incorporation}</strong> · 1 feb – 15 jul 2027
          </div>
          <div className="font-mono text-[11px]">
            {EDU_ALL_GALLERY.length} imágenes · {TOTAL_EDU_MODULES} materias · {TOTAL_EDU_SUBTOPICS} subtemas · {EDU_VIDEOS.length} videos
          </div>
        </div>
      </footer>

      {zoomedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#121923]/90 p-4 backdrop-blur-sm"
          onClick={() => setZoomedImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#1F2A3A] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-white">
              <div className="min-w-0 pr-4">
                <div className="truncate text-sm font-extrabold">{zoomedImage.title}</div>
                <div className="truncate text-xs text-[#FDD69E]">{zoomedImage.caption}</div>
              </div>
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 transition"
                aria-label="Cerrar imagen"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={zoomedImage.src}
              alt={zoomedImage.title}
              referrerPolicy="no-referrer"
              className="max-h-[76vh] w-full bg-[#121923] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
