import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Download,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  Layers,
  PlayCircle,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Calculator,
  Briefcase,
  Building2,
  Rocket,
  Clock,
  Images,
  ZoomIn,
  X,
} from 'lucide-react';
import {
  CONTABLE_CALENDAR_2027,
  CONTABLE_EXAMS_2027,
  CONTABLE_META,
  CONTABLE_MODULES,
  TOTAL_CONTABLE_EXERCISES,
  TOTAL_CONTABLE_HOURS,
  TOTAL_CONTABLE_MODULES,
  TOTAL_CONTABLE_SESSIONS,
  TOTAL_CONTABLE_SUBTOPICS,
  TOTAL_CONTABLE_THEMES,
} from '../data/asistenteContableData';
import {
  CONTABLE_VIDEOS,
  getContableVideosForModule,
  getContableVideosForSubtopic,
} from '../data/asistenteContableVideos';
import {
  CONTABLE_ALL_GALLERY,
  CONTABLE_THEME_IMAGES,
} from '../data/asistenteContableGallery';
import { AsistenteContableDiagram } from './AsistenteContableDiagrams';
import { AsistenteContableTopicVisual } from './AsistenteContableTopicVisuals';
import { AsistenteContableTools } from './AsistenteContableTools';
import { exportContableManualPdf, exportContableModulePdf } from '../utils/asistenteContablePdf';

type TabKey = 'programa' | 'modulos' | 'ejercicios' | 'laboratorio' | 'videos' | 'calendario';

const STORAGE_KEY = 'contabilidad_financiera_progress_v1';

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

export const AsistenteContableManualApp: React.FC = () => {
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
      // ignore storage quota errors
    }
  }, [progress]);

  const currentModule = useMemo(
    () => CONTABLE_MODULES.find((m) => m.moduleNumber === selectedMod) ?? CONTABLE_MODULES[0],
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
    ((completedSubCount + completedExCount) /
      Math.max(1, TOTAL_CONTABLE_SUBTOPICS + TOTAL_CONTABLE_EXERCISES)) *
      100
  );

  const toggleSubtopic = (code: string) => {
    setProgress((prev) => ({
      ...prev,
      doneSubtopics: { ...prev.doneSubtopics, [code]: !prev.doneSubtopics[code] },
    }));
  };

  const toggleExercise = (code: string) => {
    setProgress((prev) => ({
      ...prev,
      doneExercises: { ...prev.doneExercises, [code]: !prev.doneExercises[code] },
    }));
  };

  const resetProgress = () => {
    setProgress({ doneSubtopics: {}, doneExercises: {} });
    setConfirmReset(false);
  };

  const handleExportFull = async () => {
    if (exportingFull) return;
    setExportingFull(true);
    try {
      await exportContableManualPdf();
    } finally {
      setExportingFull(false);
    }
  };

  const handleExportModule = async () => {
    if (exportingMod) return;
    setExportingMod(true);
    try {
      await exportContableModulePdf(currentModule);
    } finally {
      setExportingMod(false);
    }
  };

  const openModule = (num: number) => {
    setSelectedMod(num);
    setActiveTab('modulos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredVideos = useMemo(() => {
    const q = videoSearch.trim().toLowerCase();
    return CONTABLE_VIDEOS.filter((v) => {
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
        ? CONTABLE_CALENDAR_2027
        : CONTABLE_CALENDAR_2027.filter((w) => w.moduleNumber === calFilterMod),
    [calFilterMod]
  );

  const navTabs: { id: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'programa', label: 'Programa', icon: BookOpen },
    { id: 'modulos', label: 'Módulos', icon: Layers },
    { id: 'ejercicios', label: 'Ejercicios', icon: ClipboardList },
    { id: 'laboratorio', label: 'Laboratorio', icon: Calculator },
    { id: 'videos', label: 'Videos', icon: PlayCircle },
    { id: 'calendario', label: 'Calendario', icon: CalendarDays },
  ];

  const careerIcons = [Building2, Briefcase, Rocket];

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#102A26] font-sans">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[#D8E0DC] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#102A26] text-[#99F6E4]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold tracking-tight text-[#102A26] sm:text-base">
                Contabilidad Financiera para Despachos Modernos
              </div>
              <div className="truncate font-mono text-[11px] font-medium text-[#0F766E]">
                1 feb – 15 jul 2027 · 24 semanas · {TOTAL_CONTABLE_SUBTOPICS} subtemas · {TOTAL_CONTABLE_HOURS} h
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-2 rounded-xl border border-[#D8E0DC] bg-[#F7F6F2] px-3 py-1.5">
              <span className="text-[11px] font-semibold text-[#465A56]">Avance:</span>
              <span className="font-mono text-xs font-extrabold tabular-nums text-[#0F766E]">
                {totalPct}%
              </span>
            </div>
            <button
              type="button"
              onClick={handleExportFull}
              disabled={exportingFull}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#102A26] disabled:opacity-60 transition"
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">
                {exportingFull ? 'Generando PDF…' : 'Descargar Manual PDF'}
              </span>
              <span className="sm:hidden">{exportingFull ? 'PDF…' : 'PDF'}</span>
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <nav className="border-t border-[#E7ECE9] bg-[#F7F6F2]/90">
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
                      ? 'bg-[#102A26] text-white shadow-sm'
                      : 'text-[#465A56] hover:bg-white hover:text-[#102A26]'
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
            {/* Hero */}
            <section className="relative overflow-hidden rounded-3xl bg-[#102A26] text-white shadow-lg">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-7">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C453E] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#99F6E4]">
                      <Sparkles className="h-3.5 w-3.5" />
                      {CONTABLE_META.shortBadge}
                    </span>
                    <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl font-sans">
                      {CONTABLE_META.programName}
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#D7E8E4] sm:text-base">
                      {CONTABLE_META.summaryLead}
                    </p>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { k: `${TOTAL_CONTABLE_MODULES} Módulos`, v: `${TOTAL_CONTABLE_THEMES} temas oficiales` },
                      { k: `${TOTAL_CONTABLE_SUBTOPICS} Subtemas`, v: 'Lámina + video c/u' },
                      { k: `${TOTAL_CONTABLE_SESSIONS} Sesiones`, v: `${TOTAL_CONTABLE_HOURS} h totales` },
                      { k: `${TOTAL_CONTABLE_EXERCISES} Prácticas`, v: '6 exámenes' },
                    ].map((s) => (
                      <div key={s.k} className="rounded-xl border border-white/10 bg-white/5 p-3">
                        <div className="font-mono text-sm font-extrabold text-[#FDE68A]">{s.k}</div>
                        <div className="mt-0.5 text-[11px] text-[#CBE0DC]">{s.v}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openModule(1)}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0D9488] transition"
                    >
                      Iniciar Módulo 1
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
                    src={CONTABLE_MODULES[0].heroImage}
                    alt="Contabilidad Financiera Digital"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#102A26]/85 via-[#102A26]/20 to-transparent lg:bg-gradient-to-l lg:from-transparent lg:to-[#102A26]/70" />
                  <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-white/15 bg-[#102A26]/85 p-3 backdrop-blur">
                    <div className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#99F6E4]">
                      Calendario Oficial 2027
                    </div>
                    <div className="mt-0.5 text-xs font-bold text-white">
                      Lunes 1 de febrero → Jueves 15 de julio de 2027
                    </div>
                    <div className="text-[11px] text-[#CBE0DC]">{CONTABLE_META.practiceRatio}</div>
                  </div>
                </div>
              </div>
            </section>

            {/* Objectives */}
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Target className="h-5 w-5 text-[#0F766E]" />
                <h2 className="text-xl font-extrabold text-[#102A26]">Objetivos a Alcanzar</h2>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {CONTABLE_META.objectives.map((obj, idx) => (
                  <div
                    key={obj.title}
                    className="rounded-2xl border border-[#D8E0DC] bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F4F1] font-mono text-xs font-extrabold text-[#0F766E]">
                        0{idx + 1}
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold text-[#102A26]">{obj.title}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#465A56]">
                          {obj.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Career Paths */}
            <section className="rounded-2xl border border-[#D8E0DC] bg-white p-6 shadow-sm">
              <h2 className="text-xl font-extrabold text-[#102A26]">
                Proyección Profesional y Campo Laboral
              </h2>
              <p className="mt-1 text-sm text-[#465A56]">
                El enfoque tecnológico y analítico posiciona al egresado para roles de mayor responsabilidad en:
              </p>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                {CONTABLE_META.careerPaths.map((cp, idx) => {
                  const Icon = careerIcons[idx] ?? Briefcase;
                  return (
                    <div key={cp.title} className="rounded-xl border border-[#E2E8E5] bg-[#F7F6F2] p-4">
                      <Icon className="h-5 w-5 text-[#B7791F]" />
                      <h3 className="mt-2.5 text-sm font-extrabold text-[#102A26]">{cp.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#465A56]">{cp.description}</p>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 rounded-xl bg-[#E6F4F1] px-4 py-3 text-xs font-semibold text-[#102A26]">
                {CONTABLE_META.closingStatement}
              </p>
            </section>

            {/* Module Overview Cards */}
            <section>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold text-[#102A26]">
                  Mapa de los 6 Módulos Oficiales
                </h2>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-[#465A56]">
                    {completedSubCount}/{TOTAL_CONTABLE_SUBTOPICS} temas · {completedExCount}/{TOTAL_CONTABLE_EXERCISES} ejercicios
                  </span>
                  {confirmReset ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={resetProgress}
                        className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        Confirmar reinicio
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-lg border border-[#D8E0DC] bg-white px-2.5 py-1 text-[11px] font-bold text-[#465A56]"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D8E0DC] bg-white px-2.5 py-1 text-[11px] font-bold text-[#465A56] hover:text-[#102A26]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reiniciar avance
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {CONTABLE_MODULES.map((mod) => {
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
                      className="group flex flex-col overflow-hidden rounded-2xl border border-[#D8E0DC] bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#0F766E] hover:shadow-md"
                    >
                      <div className="relative h-40 w-full overflow-hidden bg-[#102A26]">
                        <img
                          src={mod.heroImage}
                          alt={mod.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#102A26]/80 via-transparent to-transparent" />
                        <span className="absolute left-3 top-3 rounded-lg bg-[#102A26]/90 px-2.5 py-1 font-mono text-[10.5px] font-bold text-[#FDE68A]">
                          Módulo {mod.moduleNumber} · {mod.weeksLabel}
                        </span>
                        <span className="absolute bottom-2.5 left-3 font-mono text-[11px] font-semibold text-white">
                          {mod.dateRange}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="text-sm font-extrabold text-[#102A26] group-hover:text-[#0F766E] transition">
                          {mod.shortTitle}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#465A56]">
                          {mod.description}
                        </p>

                        <div className="mt-4 pt-3 border-t border-[#E7ECE9]">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-[#465A56]">
                            <span>{totalSubs} subtemas · {mod.exercises.length} ejercicios</span>
                            <span className="font-mono font-bold text-[#0F766E]">{pct}%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E7ECE9]">
                            <div
                              className="h-full rounded-full bg-[#0F766E] transition-all"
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

            {/* Full Visual Gallery (18 Illustrations) */}
            <section className="rounded-2xl border border-[#D8E0DC] bg-white p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Images className="h-5 w-5 text-[#0F766E]" />
                  <div>
                    <h2 className="text-lg font-extrabold text-[#102A26]">
                      Galería Ilustrada del Manual ({CONTABLE_ALL_GALLERY.length} láminas fotográficas)
                    </h2>
                    <p className="text-xs text-[#465A56]">
                      Haz clic en cualquier imagen para proyectarla en pantalla completa durante la clase.
                    </p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {CONTABLE_ALL_GALLERY.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      setZoomedImage({ src: item.src, title: item.title, caption: item.caption })
                    }
                    className="group relative overflow-hidden rounded-xl border border-[#D8E0DC] bg-[#102A26] text-left shadow-sm transition hover:border-[#0F766E]"
                  >
                    <img
                      src={item.src}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="h-24 w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#102A26]/85 via-transparent to-transparent" />
                    <span className="absolute left-1.5 top-1.5 rounded bg-[#102A26]/90 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#FDE68A]">
                      {item.id}
                    </span>
                    <span className="absolute bottom-1.5 left-1.5 right-1.5 truncate text-[10px] font-bold text-white">
                      {item.title.replace(/^[^:]+:\s*/, '')}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: MÓDULOS (Paso a paso con imágenes, diagramas, láminas y videos) */}
        {activeTab === 'modulos' && (
          <div className="space-y-6">
            {/* Module Switcher */}
            <div className="flex flex-wrap items-center gap-2">
              {CONTABLE_MODULES.map((m) => (
                <button
                  key={m.moduleNumber}
                  type="button"
                  onClick={() => setSelectedMod(m.moduleNumber)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                    selectedMod === m.moduleNumber
                      ? 'border-[#102A26] bg-[#102A26] text-white shadow-sm'
                      : 'border-[#D8E0DC] bg-white text-[#465A56] hover:border-[#0F766E] hover:text-[#102A26]'
                  }`}
                >
                  M{m.moduleNumber} · {m.shortTitle}
                </button>
              ))}
            </div>

            {/* Module Hero Card */}
            <section className="overflow-hidden rounded-3xl border border-[#D8E0DC] bg-white shadow-sm">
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
                  className="group relative min-h-[220px] w-full text-left lg:col-span-5 overflow-hidden bg-[#102A26]"
                >
                  <img
                    src={currentModule.heroImage}
                    alt={currentModule.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute bottom-3 left-3 right-12 rounded-xl bg-[#102A26]/85 px-3 py-2 text-[11px] text-white backdrop-blur">
                    {currentModule.heroCaption}
                  </div>
                  <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-[#102A26] shadow-sm transition group-hover:bg-[#0F766E] group-hover:text-white">
                    <ZoomIn className="h-4 w-4" />
                  </span>
                </button>

                <div className="flex flex-col justify-between p-6 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#E6F4F1] px-2.5 py-1 font-mono text-[11px] font-bold text-[#0F766E]">
                        {currentModule.weeksLabel} · {currentModule.dateRange}
                      </span>
                      <button
                        type="button"
                        onClick={handleExportModule}
                        disabled={exportingMod}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F766E] px-3 py-1 text-xs font-bold text-[#0F766E] hover:bg-[#0F766E] hover:text-white transition"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {exportingMod ? 'Generando…' : `PDF Módulo ${currentModule.moduleNumber}`}
                      </button>
                    </div>

                    <h2 className="mt-3 text-xl font-extrabold text-[#102A26] sm:text-2xl">
                      {currentModule.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#465A56]">
                      {currentModule.description}
                    </p>

                    <div className="mt-4 rounded-xl border border-[#CFE4DF] bg-[#E6F4F1]/60 p-3.5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                        Objetivo de aprendizaje del módulo
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#102A26]">
                        {currentModule.moduleObjective}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold text-[#465A56]">Herramientas:</span>
                    {currentModule.softwareFocus.map((sw) => (
                      <span
                        key={sw}
                        className="rounded-lg bg-[#F7F6F2] border border-[#D8E0DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#102A26]"
                      >
                        {sw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Module SVG Diagram */}
            <AsistenteContableDiagram moduleNumber={currentModule.moduleNumber} />

            {/* Themes & Subtopics */}
            {currentModule.themes.map((theme) => {
              const themeAsset = CONTABLE_THEME_IMAGES[theme.code];
              return (
              <section key={theme.code} className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-[#D8E0DC] bg-[#102A26] text-white shadow-sm">
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    {themeAsset && (
                      <button
                        type="button"
                        onClick={() =>
                          setZoomedImage({
                            src: themeAsset.src,
                            title: `Tema ${theme.themeNumber}: ${theme.title}`,
                            caption: themeAsset.caption,
                          })
                        }
                        className="group relative h-44 w-full overflow-hidden md:col-span-4 md:h-auto"
                      >
                        <img
                          src={themeAsset.src}
                          alt={theme.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-[#102A26] shadow transition group-hover:bg-[#0F766E] group-hover:text-white">
                          <ZoomIn className="h-4 w-4" />
                        </span>
                      </button>
                    )}
                    <div className="flex flex-col justify-center p-5 md:col-span-8">
                      <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#99F6E4]">
                        Tema {theme.themeNumber} · Código {theme.code} · {theme.subtopics.length} subtemas ilustrados
                      </div>
                      <h3 className="mt-1 text-lg font-extrabold">{theme.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#D7E8E4]">
                        <strong>Objetivo de aprendizaje:</strong> {theme.learningObjective}
                      </p>
                      {themeAsset && (
                        <p className="mt-2 text-[11px] italic text-[#99F6E4]/90">
                          {themeAsset.caption}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {theme.subtopics.map((sub) => {
                    const checked = Boolean(progress.doneSubtopics[sub.code]);
                    const vid = getContableVideosForSubtopic(sub.code)[0];
                    return (
                      <article
                        key={sub.code}
                        className={`flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition ${
                          checked
                            ? 'border-[#0F766E] bg-[#F2FBF9]'
                            : 'border-[#D8E0DC] bg-white'
                        }`}
                      >
                        <div className="space-y-3.5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-extrabold text-[#0F766E]">
                                  {sub.code}
                                </span>
                                <span className="rounded bg-[#F7F6F2] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#465A56]">
                                  Semana {sub.weekRef} · {sub.hours} h
                                </span>
                              </div>
                              <h4 className="mt-1.5 text-sm font-extrabold leading-snug text-[#102A26]">
                                {sub.title}
                              </h4>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleSubtopic(sub.code)}
                              className={`shrink-0 rounded-lg p-1.5 transition ${
                                checked
                                  ? 'bg-[#0F766E] text-white'
                                  : 'bg-[#F7F6F2] text-[#6B7D78] hover:text-[#0F766E]'
                              }`}
                              title={checked ? 'Marcar como pendiente' : 'Marcar como impartido'}
                            >
                              <CheckCircle2 className="h-5 w-5" />
                            </button>
                          </div>

                          <p className="text-xs leading-relaxed text-[#465A56]">
                            <strong className="text-[#102A26]">Objetivo:</strong> {sub.objective}
                          </p>

                          {/* Per-topic visual plate */}
                          <AsistenteContableTopicVisual
                            subtopicCode={sub.code}
                            title={sub.title}
                            onZoomImage={setZoomedImage}
                          />

                          {/* Instructor step-by-step */}
                          <div>
                            <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B7791F]">
                              Guía paso a paso para impartir
                            </div>
                            <ol className="space-y-1.5 pl-4 text-xs leading-relaxed text-[#102A26] list-decimal">
                              {sub.instructorSteps.map((step, i) => (
                                <li key={i}>{step}</li>
                              ))}
                            </ol>
                          </div>
                        </div>

                        <div className="mt-4 space-y-2 border-t border-[#E7ECE9] pt-3">
                          <div className="flex items-start gap-2 text-xs text-[#465A56]">
                            <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                            <span>
                              <strong className="text-[#102A26]">Evidencia:</strong>{' '}
                              {sub.keyDeliverable}
                            </span>
                          </div>
                          {vid && (
                            <a
                              href={vid.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex w-full items-center justify-between gap-2 rounded-xl border border-[#CFE4DF] bg-[#E6F4F1] px-3 py-2 text-xs font-bold text-[#0F766E] hover:bg-[#0F766E] hover:text-white transition"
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

            {/* Module Exam Banner */}
            <div className="rounded-2xl border border-[#FDE68A] bg-[#FEF3C7] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
                    Evaluación del Módulo {currentModule.moduleNumber} · {currentModule.exam.date}
                  </div>
                  <div className="mt-1 text-base font-extrabold text-[#102A26]">
                    {currentModule.exam.title}
                  </div>
                  <div className="mt-1 text-xs text-[#465A56]">{currentModule.exam.scope}</div>
                </div>
                <div className="rounded-xl bg-white px-4 py-2.5 text-center border border-[#FCD34D]">
                  <div className="font-mono text-xs font-bold text-[#92400E]">
                    {currentModule.exam.theoryWeight} Teoría · {currentModule.exam.practiceWeight} Práctica
                  </div>
                  <div className="text-[11px] font-semibold text-[#102A26]">
                    Aprobación: {currentModule.exam.passingScore}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: EJERCICIOS */}
        {activeTab === 'ejercicios' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#D8E0DC] bg-white p-6 shadow-sm">
              <h2 className="text-xl font-extrabold text-[#102A26]">
                Banco de {TOTAL_CONTABLE_EXERCISES} Ejercicios Prácticos
              </h2>
              <p className="mt-1 text-sm text-[#465A56]">
                Diseñados para cubrir el 80% de tiempo práctico en software contable, Excel avanzado y análisis fiscal.
              </p>
            </div>

            {CONTABLE_MODULES.map((mod) => (
              <section key={mod.moduleNumber} className="space-y-3">
                <div className="flex items-center justify-between gap-3 border-b border-[#D8E0DC] pb-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={mod.heroImage}
                      alt={mod.shortTitle}
                      referrerPolicy="no-referrer"
                      className="h-10 w-16 rounded-lg object-cover border border-[#D8E0DC]"
                    />
                    <h3 className="text-base font-extrabold text-[#102A26]">
                      Módulo {mod.moduleNumber}: {mod.shortTitle}
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#0F766E]">
                    {mod.dateRange}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {mod.exercises.map((ex) => {
                    const done = Boolean(progress.doneExercises[ex.code]);
                    return (
                      <div
                        key={ex.code}
                        className={`rounded-2xl border p-5 shadow-sm transition ${
                          done ? 'border-[#0F766E] bg-[#F2FBF9]' : 'border-[#D8E0DC] bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-extrabold text-[#B7791F]">
                                {ex.code}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded bg-[#F7F6F2] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#465A56]">
                                <Clock className="h-3 w-3" /> {ex.duration} · Sem. {ex.weekRef}
                              </span>
                            </div>
                            <h4 className="mt-1 text-sm font-extrabold text-[#102A26]">{ex.title}</h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleExercise(ex.code)}
                            className={`rounded-lg p-1.5 transition ${
                              done ? 'bg-[#0F766E] text-white' : 'bg-[#F7F6F2] text-[#6B7D78] hover:text-[#0F766E]'
                            }`}
                          >
                            <CheckCircle2 className="h-5 w-5" />
                          </button>
                        </div>

                        <p className="mt-2 text-xs text-[#465A56]">{ex.objective}</p>
                        <div className="mt-2 text-[11px] font-semibold text-[#0F766E]">
                          Software: {ex.software}
                        </div>

                        <ol className="mt-3 space-y-1 pl-4 text-xs text-[#102A26] list-decimal">
                          {ex.steps.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ol>

                        <div className="mt-3 rounded-lg bg-[#F7F6F2] px-3 py-2 text-[11px] text-[#465A56]">
                          <strong className="text-[#102A26]">Criterio de evaluación:</strong>{' '}
                          {ex.evaluationCriteria}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* TAB 4: LABORATORIO */}
        {activeTab === 'laboratorio' && <AsistenteContableTools />}

        {/* TAB 5: VIDEOS */}
        {activeTab === 'videos' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-[#D8E0DC] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#102A26]">
                    Videoteca de Apoyo en Español ({CONTABLE_VIDEOS.length} videos)
                  </h2>
                  <p className="mt-1 text-sm text-[#465A56]">
                    Un video curado por cada subtema oficial del programa para reforzar demostraciones en clase o estudio autónomo.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7D78]" />
                  <input
                    type="text"
                    value={videoSearch}
                    onChange={(e) => setVideoSearch(e.target.value)}
                    placeholder="Buscar CFDI, SAT, nómina, NIF..."
                    className="w-full rounded-xl border border-[#CBD5D0] bg-[#F7F6F2] py-2 pl-9 pr-3 text-xs font-medium text-[#102A26] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setVideoFilterMod(0)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    videoFilterMod === 0
                      ? 'bg-[#102A26] text-white'
                      : 'bg-[#F7F6F2] text-[#465A56] hover:text-[#102A26]'
                  }`}
                >
                  Todos ({CONTABLE_VIDEOS.length})
                </button>
                {CONTABLE_MODULES.map((m) => (
                  <button
                    key={m.moduleNumber}
                    type="button"
                    onClick={() => setVideoFilterMod(m.moduleNumber)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      videoFilterMod === m.moduleNumber
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-[#F7F6F2] text-[#465A56] hover:text-[#102A26]'
                    }`}
                  >
                    M{m.moduleNumber} ({getContableVideosForModule(m.moduleNumber).length})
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
                  className="group flex flex-col justify-between rounded-2xl border border-[#D8E0DC] bg-white p-4 shadow-sm transition hover:border-[#0F766E] hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-extrabold text-[#0F766E]">
                        {vid.id} · Subtema {vid.subtopicCode}
                      </span>
                      <span className="font-mono text-[10.5px] font-semibold text-[#B7791F]">
                        {vid.durationHint}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold leading-snug text-[#102A26] group-hover:text-[#0F766E] transition">
                      {vid.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#465A56]">{vid.focus}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#E7ECE9] pt-2.5 text-[11px] font-bold text-[#0F766E]">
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
            <div className="rounded-2xl border border-[#D8E0DC] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#102A26]">
                    Avance Semanal Oficial: 1 feb – 15 jul 2027
                  </h2>
                  <p className="mt-1 text-sm text-[#465A56]">
                    24 semanas exactas · 4 sesiones por semana ({TOTAL_CONTABLE_SESSIONS} sesiones totales, {TOTAL_CONTABLE_HOURS} horas).
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCalFilterMod(0)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      calFilterMod === 0 ? 'bg-[#102A26] text-white' : 'bg-[#F7F6F2] text-[#465A56]'
                    }`}
                  >
                    Todas (24)
                  </button>
                  {CONTABLE_MODULES.map((m) => (
                    <button
                      key={m.moduleNumber}
                      type="button"
                      onClick={() => setCalFilterMod(m.moduleNumber)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                        calFilterMod === m.moduleNumber ? 'bg-[#0F766E] text-white' : 'bg-[#F7F6F2] text-[#465A56]'
                      }`}
                    >
                      M{m.moduleNumber}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Exam Calendar Summary */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CONTABLE_EXAMS_2027.map((ex) => (
                <div
                  key={ex.number}
                  className="rounded-xl border border-[#FDE68A] bg-[#FEF3C7] p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-extrabold text-[#92400E]">
                      Examen {ex.number} · M{ex.moduleNumber}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#102A26]">{ex.date}</span>
                  </div>
                  <div className="mt-1 text-xs font-bold text-[#102A26]">{ex.moduleShort}</div>
                  <div className="mt-0.5 text-[11px] text-[#465A56]">
                    {ex.theoryWeight} Teoría / {ex.practiceWeight} Práctica · Mín. {ex.passingScore}
                  </div>
                </div>
              ))}
            </div>

            {/* Weekly Plan Cards */}
            <div className="space-y-4">
              {filteredWeeks.map((wk) => (
                <div
                  key={wk.week}
                  className="overflow-hidden rounded-2xl border border-[#D8E0DC] bg-white shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-[#102A26] px-5 py-3 text-white">
                    <div className="flex items-center gap-3">
                      <span className="rounded-lg bg-[#0F766E] px-2.5 py-0.5 font-mono text-xs font-extrabold">
                        Semana {wk.week}
                      </span>
                      <span className="text-sm font-bold">{wk.dateRangeLabel}</span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-[#FDE68A]">
                      Módulo {wk.moduleNumber} · {wk.themeFocus}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                      {wk.sessions.map((s) => (
                        <div
                          key={s.sessionNumber}
                          className={`rounded-xl border p-3 ${
                            s.mode === 'Evaluación'
                              ? 'border-[#FCD34D] bg-[#FEF3C7]/70'
                              : s.mode === 'Teoría'
                              ? 'border-[#CFE4DF] bg-[#E6F4F1]/60'
                              : 'border-[#E2E8E5] bg-[#F7F6F2]'
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono text-[10.5px] font-bold">
                            <span className="text-[#465A56]">Ses. {s.sessionNumber} · {s.dayLabel}</span>
                            <span
                              className={
                                s.mode === 'Evaluación'
                                  ? 'text-[#92400E]'
                                  : s.mode === 'Teoría'
                                  ? 'text-[#0F766E]'
                                  : 'text-[#102A26]'
                              }
                            >
                              {s.mode}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs font-semibold leading-snug text-[#102A26]">
                            {s.topic}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E7ECE9] pt-2.5 text-xs">
                      <span className="text-[#465A56]">
                        <strong className="text-[#102A26]">Entregable semanal:</strong>{' '}
                        {wk.weeklyDeliverable}
                      </span>
                      {wk.note && (
                        <span className="font-semibold text-[#92400E]">{wk.note}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="mt-12 border-t border-[#D8E0DC] bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-[#465A56] sm:px-6">
          <div>
            <strong className="text-[#102A26]">{CONTABLE_META.programName}</strong> · Ciclo 1 feb – 15 jul 2027
          </div>
          <div className="font-mono text-[11px]">
            {CONTABLE_ALL_GALLERY.length} imágenes · {TOTAL_CONTABLE_SUBTOPICS} subtemas · {TOTAL_CONTABLE_EXERCISES} ejercicios · {CONTABLE_VIDEOS.length} videos
          </div>
        </div>
      </footer>

      {/* Classroom Lightbox Modal */}
      {zoomedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081513]/90 p-4 backdrop-blur-sm"
          onClick={() => setZoomedImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#102A26] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-white">
              <div className="min-w-0 pr-4">
                <div className="truncate text-sm font-extrabold">{zoomedImage.title}</div>
                <div className="truncate text-xs text-[#99F6E4]">{zoomedImage.caption}</div>
              </div>
              <button
                type="button"
                onClick={() => setZoomedImage(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 transition"
                aria-label="Cerrar vista ampliada"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={zoomedImage.src}
              alt={zoomedImage.title}
              referrerPolicy="no-referrer"
              className="max-h-[76vh] w-full object-contain bg-[#081513]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
