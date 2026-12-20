import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  Heart,
  Loader2,
  PlayCircle,
  Printer,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Users,
  Briefcase,
  X,
} from 'lucide-react';
import {
  BELLEZA_CALENDAR_2027,
  BELLEZA_META,
  BELLEZA_MODULES,
  BellezaModule,
  TOTAL_BELLEZA_HOURS,
  TOTAL_BELLEZA_SESSIONS,
  TOTAL_BELLEZA_SUBTOPICS,
} from '../data/bellezaManualData';
import { BELLEZA_VIDEOS, getBellezaVideosForModule, getBellezaVideosForSubtopic } from '../data/bellezaVideos';
import { BellezaInteractiveLabs } from './BellezaInteractiveLabs';
import { BellezaClassDiagram } from './BellezaClassDiagrams';
import { exportBellezaManualPdf, exportBellezaModulePdf } from '../utils/bellezaManualPdf';

type TabId = 'programa' | 'modulos' | 'videos' | 'calendario' | 'perfil';

const PROGRESS_KEY = 'cbds_belleza_progress_v1';
const MONTHS = ['Todos', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio'];

export const BellezaManualApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('programa');
  const [selectedModuleNum, setSelectedModuleNum] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [videoModuleFilter, setVideoModuleFilter] = useState<number>(0);
  const [monthFilter, setMonthFilter] = useState<string>('Todos');
  const [completedSubtopics, setCompletedSubtopics] = useState<string[]>([]);
  const [exportingFull, setExportingFull] = useState(false);
  const [exportingModNum, setExportingModNum] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCompletedSubtopics(parsed);
      }
    } catch {
      // ignore storage read errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(completedSubtopics));
    } catch {
      // ignore storage write errors
    }
  }, [completedSubtopics]);

  const toggleSubtopicDone = (code: string) => {
    setCompletedSubtopics((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const activeModule: BellezaModule = useMemo(
    () => BELLEZA_MODULES.find((m) => m.number === selectedModuleNum) ?? BELLEZA_MODULES[0],
    [selectedModuleNum]
  );

  const progressPct = useMemo(
    () => Math.round((completedSubtopics.length / TOTAL_BELLEZA_SUBTOPICS) * 100),
    [completedSubtopics]
  );

  const openModule = (num: number) => {
    setSelectedModuleNum(num);
    setActiveTab('modulos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadFullPdf = async () => {
    setExportingFull(true);
    try {
      await exportBellezaManualPdf();
    } finally {
      setExportingFull(false);
    }
  };

  const handleDownloadModulePdf = async (mod: BellezaModule) => {
    setExportingModNum(mod.number);
    try {
      await exportBellezaModulePdf(mod);
    } finally {
      setExportingModNum(null);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    const out: { moduleNum: number; code: string; title: string; dateRange: string; matchType: string }[] = [];
    for (const mod of BELLEZA_MODULES) {
      for (const sub of mod.subtopics) {
        const hay = `${sub.code} ${sub.title} ${sub.summary} ${sub.objective} ${sub.keyPoints.join(' ')}`.toLowerCase();
        if (hay.includes(normalizedQuery)) {
          out.push({
            moduleNum: mod.number,
            code: sub.code,
            title: sub.title,
            dateRange: sub.dateRange,
            matchType: mod.shortTitle,
          });
        }
      }
    }
    return out;
  }, [normalizedQuery]);

  const filteredVideos = useMemo(() => {
    return BELLEZA_VIDEOS.filter((v) => {
      if (videoModuleFilter !== 0 && v.moduleNumber !== videoModuleFilter) return false;
      if (!normalizedQuery) return true;
      return `${v.code} ${v.title} ${v.purpose} ${v.whenToWatch}`.toLowerCase().includes(normalizedQuery);
    });
  }, [videoModuleFilter, normalizedQuery]);

  const filteredCalendar = useMemo(() => {
    return BELLEZA_CALENDAR_2027.filter((w) => {
      if (monthFilter !== 'Todos' && !w.month.includes(monthFilter)) return false;
      if (!normalizedQuery) return true;
      return `${w.dates} ${w.focus} ${w.subtopicRange} ${w.holidayNote ?? ''}`.toLowerCase().includes(normalizedQuery);
    });
  }, [monthFilter, normalizedQuery]);

  const navItems: { id: TabId; label: string }[] = [
    { id: 'programa', label: 'Programa' },
    { id: 'modulos', label: 'Módulos' },
    { id: 'videos', label: 'Videos' },
    { id: 'calendario', label: 'Calendario' },
    { id: 'perfil', label: 'Perfil e Impacto' },
  ];

  return (
    <div className="min-h-screen bg-[#FCF9F7] text-[#2D1B2E] flex flex-col">
      {/* Sticky editorial header */}
      <header className="sticky top-0 z-40 bg-[#FCF9F7]/95 backdrop-blur-md border-b border-[#E5D8D5] print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setActiveTab('programa');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 shrink-0 cursor-pointer text-left"
          >
            <img
              src={BELLEZA_META.logo}
              alt="Logo CBDS"
              referrerPolicy="no-referrer"
              className="w-9 h-9 object-contain"
            />
            <div className="hidden sm:block leading-tight">
              <div className="font-serif font-semibold text-base text-[#2D1B2E] whitespace-nowrap">
                Belleza Integral
              </div>
              <div className="font-mono text-[10px] tracking-wider uppercase text-[#8C7076] whitespace-nowrap">
                CBDS · Manual Docente
              </div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1" aria-label="Navegación principal">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-[#2D1B2E] text-white'
                    : 'text-[#5A424E] hover:bg-[#F3E6E3] hover:text-[#2D1B2E]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              title="Imprimir vista actual"
              className="p-2 rounded-lg border border-[#E5D8D5] bg-white text-[#5A424E] hover:border-[#A65D57] hover:text-[#2D1B2E] transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleDownloadFullPdf}
              disabled={exportingFull}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#A65D57] hover:bg-[#8E4C47] text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {exportingFull ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>{exportingFull ? 'Generando...' : 'Descargar PDF'}</span>
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <div className="md:hidden border-t border-[#EFE5E2] px-3 py-2 flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#2D1B2E] text-white'
                  : 'text-[#5A424E] bg-white border border-[#E5D8D5]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-9">
        {/* Compact search strip */}
        <div className="mb-6 print:hidden">
          <div className="relative max-w-xl">
            <Search className="w-4 h-4 text-[#8C7076] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar tema, subtema, técnica, fecha o video (ej. balayage, cejas, gel)..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-[#E5D8D5] text-sm text-[#2D1B2E] placeholder:text-[#A48D94] focus:outline-none focus:border-[#A65D57]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C7076] hover:text-[#2D1B2E] cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {normalizedQuery && activeTab === 'programa' && (
            <div className="mt-3 rounded-xl border border-[#E5D8D5] bg-white divide-y divide-[#F1E6E3]">
              {searchResults.length === 0 ? (
                <p className="p-4 text-sm text-[#7B6470]">
                  No se encontraron subtemas para “{searchQuery}”.
                </p>
              ) : (
                searchResults.map((res) => (
                  <button
                    key={res.code}
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      openModule(res.moduleNum);
                    }}
                    className="w-full px-4 py-3 flex items-center justify-between gap-4 hover:bg-[#FCF9F7] text-left cursor-pointer"
                  >
                    <div>
                      <span className="font-mono text-xs text-[#A65D57] mr-2">{res.code}</span>
                      <span className="text-sm font-medium text-[#2D1B2E]">{res.title}</span>
                      <p className="text-xs text-[#7B6470] mt-0.5">
                        Módulo {res.moduleNum} · {res.matchType} · {res.dateRange}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#A65D57] shrink-0" />
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* PROGRAMA VIEW */}
        {activeTab === 'programa' && (
          <div className="space-y-10">
            <section className="rounded-3xl bg-[#2D1B2E] text-white overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E6BDB7]">
                      {BELLEZA_META.institution} · Manual Docente
                    </p>
                    <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] font-semibold mt-3">
                      {BELLEZA_META.programTitle}
                    </h1>
                    <p className="text-[#E8DCDF] text-sm sm:text-base mt-4 leading-relaxed max-w-xl">
                      {BELLEZA_META.introText}
                    </p>
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/15">
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-[#F4EAE7] tabular-nums">
                      <span>{BELLEZA_META.period}</span>
                      <span className="text-[#E6BDB7]">·</span>
                      <span>{BELLEZA_META.schedule}</span>
                      <span className="text-[#E6BDB7]">·</span>
                      <span>{BELLEZA_META.modality}</span>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openModule(1)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#A65D57] hover:bg-[#8E4C47] text-white text-sm font-medium transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>Iniciar Módulo 1</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('calendario')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors cursor-pointer"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>Ver 24 semanas</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-[#3B253C] p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="rounded-2xl overflow-hidden border border-white/15 bg-white">
                    <img
                      src={BELLEZA_MODULES[1].image}
                      alt={BELLEZA_MODULES[1].imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[16/9] object-cover"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-5 tabular-nums">
                    <div>
                      <div className="font-serif text-2xl sm:text-3xl font-semibold">24</div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#DEC5C1]">Semanas</div>
                    </div>
                    <div>
                      <div className="font-serif text-2xl sm:text-3xl font-semibold">{TOTAL_BELLEZA_HOURS}</div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#DEC5C1]">Horas totales</div>
                    </div>
                    <div>
                      <div className="font-serif text-2xl sm:text-3xl font-semibold">{TOTAL_BELLEZA_SUBTOPICS}</div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#DEC5C1]">Subtemas</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Progress bar */}
            <section className="rounded-2xl border border-[#E5D8D5] bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#A65D57]">
                  Avance de impartición docente
                </p>
                <p className="text-sm text-[#4A3844] mt-1 tabular-nums">
                  {completedSubtopics.length} de {TOTAL_BELLEZA_SUBTOPICS} subtemas marcados como impartidos ({progressPct}%) · Guardado en este dispositivo.
                </p>
              </div>
              <div className="w-full sm:w-64 h-2.5 rounded-full bg-[#F3E6E3] overflow-hidden shrink-0">
                <div
                  className="h-full bg-[#A65D57] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </section>

            {/* 6 modules gallery */}
            <section>
              <div className="flex items-end justify-between gap-4 mb-5">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#A65D57]">
                    Estructura curricular
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D1B2E] mt-1">
                    6 Módulos · {TOTAL_BELLEZA_SESSIONS} sesiones ilustradas
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('perfil')}
                  className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[#A65D57] hover:text-[#2D1B2E] cursor-pointer"
                >
                  <span>Oportunidades e impacto</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {BELLEZA_MODULES.map((mod) => {
                  const doneCount = mod.subtopics.filter((s) =>
                    completedSubtopics.includes(s.code)
                  ).length;
                  return (
                    <article
                      key={mod.id}
                      onClick={() => openModule(mod.number)}
                      className="group rounded-2xl border border-[#E5D8D5] bg-white overflow-hidden hover:border-[#A65D57] transition-colors cursor-pointer flex flex-col"
                    >
                      <div className="aspect-[16/9] bg-[#F6EBE8] overflow-hidden border-b border-[#EFE5E2]">
                        <img
                          src={mod.image}
                          alt={mod.imageAlt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#8C7076]">
                            <span>MÓDULO {mod.number}</span>
                            <span className="tabular-nums">{mod.dateRange}</span>
                          </div>
                          <h3 className="font-serif text-lg font-semibold text-[#2D1B2E] mt-2 leading-snug group-hover:text-[#A65D57] transition-colors">
                            {mod.shortTitle}
                          </h3>
                          <p className="text-xs text-[#6B5662] mt-2 line-clamp-2 leading-relaxed">
                            {mod.objective}
                          </p>
                        </div>
                        <div className="mt-4 pt-3.5 border-t border-[#F1E6E3] flex items-center justify-between text-xs text-[#5A424E] tabular-nums">
                          <span>
                            {mod.totalHours} h · {mod.subtopics.length} subtemas
                          </span>
                          <span className="font-mono text-[#A65D57]">
                            {doneCount}/{mod.subtopics.length} listos
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* MODULOS VIEW */}
        {activeTab === 'modulos' && (
          <div className="space-y-6">
            {/* Horizontal module selector */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 print:hidden">
              {BELLEZA_MODULES.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setSelectedModuleNum(mod.number)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    selectedModuleNum === mod.number
                      ? 'bg-[#2D1B2E] text-white border-[#2D1B2E]'
                      : 'bg-white text-[#5A424E] border-[#E5D8D5] hover:border-[#A65D57]'
                  }`}
                >
                  M{mod.number} · {mod.shortTitle}
                </button>
              ))}
            </div>

            {/* Module hero */}
            <section className="rounded-3xl border border-[#E5D8D5] bg-white overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#A65D57]">
                      {activeModule.monthLabel} · {activeModule.dateRange}
                    </p>
                    <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D1B2E] mt-2 leading-tight">
                      {activeModule.title}
                    </h1>
                    <p className="text-sm text-[#5A424E] mt-3 leading-relaxed">
                      {activeModule.objective}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#F1E6E3] flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs font-mono text-[#7B6470] tabular-nums">
                      {activeModule.durationLabel} · {activeModule.totalHours} h
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadModulePdf(activeModule)}
                      disabled={exportingModNum === activeModule.number}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2D1B2E] hover:bg-[#3F2841] text-white text-xs font-medium transition-colors disabled:opacity-60 cursor-pointer print:hidden"
                    >
                      {exportingModNum === activeModule.number ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      <span>PDF Módulo {activeModule.number}</span>
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6 bg-[#F6EBE8] border-t lg:border-t-0 lg:border-l border-[#E5D8D5] flex flex-col">
                  <img
                    src={activeModule.image}
                    alt={activeModule.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[16/9] object-cover"
                  />
                  <p className="text-xs text-[#6B5662] px-5 py-3 bg-[#FCF9F7] border-t border-[#EFE5E2]">
                    {activeModule.imageCaption}
                  </p>
                </div>
              </div>
            </section>

            {/* Interactive lab for active module */}
            <BellezaInteractiveLabs moduleNumber={activeModule.number} />

            {/* Subtopics */}
            <div className="space-y-5">
              {activeModule.subtopics.map((sub) => {
                const isDone = completedSubtopics.includes(sub.code);
                const subVideos = getBellezaVideosForSubtopic(sub.code);
                return (
                  <article
                    key={sub.code}
                    className="rounded-2xl border border-[#E5D8D5] bg-white overflow-hidden"
                  >
                    <div className="px-5 sm:px-6 py-4 bg-[#FCF9F7] border-b border-[#EFE5E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono text-[#8C7076] tabular-nums">
                          <span className="text-[#A65D57] font-semibold">{sub.code}</span>
                          <span>·</span>
                          <span>{sub.weekLabel}</span>
                          <span>·</span>
                          <span>{sub.dateRange}</span>
                          <span>·</span>
                          <span>{sub.theoryHours}h teoría / {sub.practiceHours}h práctica</span>
                        </div>
                        <h2 className="font-serif text-xl font-semibold text-[#2D1B2E] mt-1">
                          {sub.title}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSubtopicDone(sub.code)}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer print:hidden ${
                          isDone
                            ? 'bg-[#EAF3EC] border-[#B6D4BD] text-[#356341]'
                            : 'bg-white border-[#E5D8D5] text-[#5A424E] hover:border-[#A65D57]'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Circle className="w-3.5 h-3.5" />
                        )}
                        <span>{isDone ? 'Impartido' : 'Marcar visto'}</span>
                      </button>
                    </div>

                    <div className="p-5 sm:p-6 space-y-5">
                      <div className="rounded-xl bg-[#F6EBE8]/65 border border-[#EBDAD5] p-4">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#8B4843]">
                          Objetivo de aprendizaje
                        </p>
                        <p className="text-sm text-[#2D1B2E] mt-1 font-medium leading-relaxed">
                          {sub.objective}
                        </p>
                      </div>

                      <p className="text-sm text-[#4A3844] leading-relaxed">{sub.summary}</p>

                      {sub.image ? (
                        <figure className="rounded-xl border border-[#E5D8D5] bg-[#FCF9F7] overflow-hidden">
                          <img
                            src={sub.image}
                            alt={sub.imageAlt || sub.title}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-[16/9] object-cover"
                          />
                          {sub.imageCaption && (
                            <figcaption className="px-4 py-2.5 text-xs text-[#6B5662] border-t border-[#EFE5E2] bg-white">
                              {sub.imageCaption}
                            </figcaption>
                          )}
                        </figure>
                      ) : (
                        <BellezaClassDiagram subtopicCode={sub.code} />
                      )}

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div>
                          <h3 className="text-xs font-mono uppercase tracking-wider text-[#2D1B2E] font-semibold mb-2.5">
                            Conceptos clave para explicar
                          </h3>
                          <ul className="space-y-2 text-sm text-[#4A3844]">
                            {sub.keyPoints.map((kp) => (
                              <li key={kp} className="flex items-start gap-2.5 leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#A65D57] mt-2 shrink-0" />
                                <span>{kp}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-xs font-mono uppercase tracking-wider text-[#2D1B2E] font-semibold mb-2.5">
                            Paso a paso de la clase
                          </h3>
                          <ol className="space-y-2.5 text-sm text-[#4A3844]">
                            {sub.steps.map((st, idx) => (
                              <li key={st} className="flex items-start gap-2.5 leading-relaxed">
                                <span className="font-mono text-[11px] font-semibold w-5 h-5 rounded-full bg-[#2D1B2E] text-white flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                                  {idx + 1}
                                </span>
                                <span>{st}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>

                      {sub.materials.length > 0 && (
                        <div className="pt-3 border-t border-[#F1E6E3]">
                          <p className="text-xs text-[#6B5662]">
                            <span className="font-semibold text-[#2D1B2E]">Materiales sugeridos: </span>
                            {sub.materials.join(' · ')}
                          </p>
                        </div>
                      )}

                      {sub.hygieneNote && (
                        <div className="rounded-xl bg-[#FDF2F0] border border-[#EBC6C1] px-4 py-3 flex items-start gap-2.5">
                          <ShieldAlert className="w-4 h-4 text-[#A65D57] shrink-0 mt-0.5" />
                          <p className="text-xs sm:text-sm text-[#6E3430] leading-relaxed">
                            <span className="font-semibold">Higiene y bioseguridad: </span>
                            {sub.hygieneNote}
                          </p>
                        </div>
                      )}

                      {sub.table && (
                        <div className="pt-1">
                          <p className="text-xs font-mono uppercase tracking-wider text-[#8C7076] mb-2">
                            {sub.table.caption}
                          </p>
                          <div className="overflow-x-auto rounded-xl border border-[#E5D8D5]">
                            <table className="w-full text-sm text-left border-collapse">
                              <thead className="bg-[#2D1B2E] text-white text-xs">
                                <tr>
                                  {sub.table.headers.map((h) => (
                                    <th key={h} className="px-3.5 py-2.5 font-medium whitespace-nowrap">
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#EFE5E2]">
                                {sub.table.rows.map((row, ri) => (
                                  <tr key={ri} className={ri % 2 === 1 ? 'bg-[#FCF9F7]' : 'bg-white'}>
                                    {row.map((cell, ci) => (
                                      <td
                                        key={ci}
                                        className={`px-3.5 py-2.5 text-xs sm:text-sm ${
                                          ci === 0 ? 'font-semibold text-[#2D1B2E]' : 'text-[#4A3844]'
                                        }`}
                                      >
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {subVideos.length > 0 && (
                        <div className="pt-3 border-t border-[#F1E6E3] flex flex-wrap items-center gap-3 print:hidden">
                          <span className="text-[11px] font-mono uppercase text-[#8C7076]">
                            Videos de apoyo:
                          </span>
                          {subVideos.map((v) => (
                            <a
                              key={v.id}
                              href={v.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A65D57] hover:text-[#2D1B2E]"
                            >
                              <PlayCircle className="w-3.5 h-3.5" />
                              <span>{v.code} · {v.title}</span>
                              <ExternalLink className="w-3 h-3 opacity-70" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Practicals and evaluation */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {activeModule.practicals.map((pr) => (
                <section key={pr.title} className="rounded-2xl border border-[#E5D8D5] bg-white p-5 sm:p-6">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#A65D57]">
                    Práctica integradora · {pr.duration}
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-[#2D1B2E] mt-1">
                    {pr.title}
                  </h3>
                  <ol className="mt-3 space-y-2 text-sm text-[#4A3844]">
                    {pr.steps.map((s, i) => (
                      <li key={s} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-semibold text-[#A65D57] mt-0.5 tabular-nums">
                          {i + 1}.
                        </span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-4 pt-3 border-t border-[#F1E6E3] text-xs text-[#5A424E]">
                    <span className="font-semibold text-[#2D1B2E]">Evidencia esperada: </span>
                    {pr.evidence}
                  </p>
                </section>
              ))}

              <section className="rounded-2xl border border-[#E5D8D5] bg-[#2D1B2E] text-white p-5 sm:p-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#E6BDB7]">
                  Rúbrica sugerida · Módulo {activeModule.number}
                </p>
                <h3 className="font-serif text-xl font-semibold mt-1">
                  Criterios de evaluación
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#F4EAE7]">
                  {activeModule.evaluationCriteria.map((ec) => (
                    <li key={ec} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#E6BDB7] shrink-0 mt-0.5" />
                      <span>{ec}</span>
                    </li>
                  ))}
                </ul>

                {getBellezaVideosForModule(activeModule.number).length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setVideoModuleFilter(activeModule.number);
                      setActiveTab('videos');
                    }}
                    className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-[#E6BDB7] hover:text-white cursor-pointer print:hidden"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>Ver todos los videos del Módulo {activeModule.number}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </section>
            </div>
          </div>
        )}

        {/* VIDEOS VIEW */}
        {activeTab === 'videos' && (
          <div className="space-y-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#A65D57]">
                Biblioteca audiovisual sugerida
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D1B2E] mt-1">
                Videos en español para proyectar en clase ({BELLEZA_VIDEOS.length})
              </h1>
              <p className="text-sm text-[#6B5662] mt-1.5 max-w-2xl">
                Cada tarjeta abre una búsqueda guiada en YouTube con el tema exacto en español para que la maestra elija el tutorial vigente con mejor audio e iluminación.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setVideoModuleFilter(0)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  videoModuleFilter === 0
                    ? 'bg-[#2D1B2E] text-white border-[#2D1B2E]'
                    : 'bg-white text-[#5A424E] border-[#E5D8D5] hover:border-[#A65D57]'
                }`}
              >
                Todos ({BELLEZA_VIDEOS.length})
              </button>
              {BELLEZA_MODULES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setVideoModuleFilter(m.number)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    videoModuleFilter === m.number
                      ? 'bg-[#2D1B2E] text-white border-[#2D1B2E]'
                      : 'bg-white text-[#5A424E] border-[#E5D8D5] hover:border-[#A65D57]'
                  }`}
                >
                  M{m.number} · {m.shortTitle}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredVideos.map((v) => (
                <article
                  key={v.id}
                  className="rounded-2xl border border-[#E5D8D5] bg-white p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#8C7076]">
                      <span className="text-[#A65D57] font-semibold">{v.code} · Módulo {v.moduleNumber}</span>
                      <span>{v.durationHint}</span>
                    </div>
                    <h2 className="font-serif text-lg font-semibold text-[#2D1B2E] mt-2 leading-snug">
                      {v.title}
                    </h2>
                    <p className="text-xs text-[#6B5662] mt-2 leading-relaxed">{v.purpose}</p>
                    <p className="text-[11px] text-[#8C7076] mt-2.5">
                      <span className="font-semibold text-[#5A424E]">Cuándo usar:</span> {v.whenToWatch}
                    </p>
                  </div>
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full px-4 py-2 rounded-lg bg-[#FCF9F7] hover:bg-[#2D1B2E] text-[#2D1B2E] hover:text-white border border-[#E5D8D5] hover:border-[#2D1B2E] text-xs font-medium transition-colors"
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>Abrir tutoriales en YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* CALENDARIO VIEW */}
        {activeTab === 'calendario' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#A65D57]">
                  Dosificación semanal · 2027
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D1B2E] mt-1">
                  Calendario de 24 Semanas (1 feb – 15 jul 2027)
                </h1>
                <p className="text-sm text-[#6B5662] mt-1 tabular-nums">
                  {BELLEZA_META.schedule} · {TOTAL_BELLEZA_SESSIONS} sesiones · {TOTAL_BELLEZA_HOURS} horas totales.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MONTHS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMonthFilter(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      monthFilter === m
                        ? 'bg-[#2D1B2E] text-white border-[#2D1B2E]'
                        : 'bg-white text-[#5A424E] border-[#E5D8D5] hover:border-[#A65D57]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E5D8D5] bg-white">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-[#2D1B2E] text-white text-xs">
                  <tr>
                    <th className="px-4 py-3 font-medium">Sem</th>
                    <th className="px-4 py-3 font-medium">Fechas</th>
                    <th className="px-4 py-3 font-medium">Mes</th>
                    <th className="px-4 py-3 font-medium">Módulo</th>
                    <th className="px-4 py-3 font-medium">Subtema</th>
                    <th className="px-4 py-3 font-medium">Enfoque semanal</th>
                    <th className="px-4 py-3 font-medium text-right">Horas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE5E2]">
                  {filteredCalendar.map((w, idx) => (
                    <tr
                      key={w.week}
                      onClick={() => openModule(w.moduleNumber)}
                      className={`hover:bg-[#F6EBE8]/60 transition-colors cursor-pointer ${
                        idx % 2 === 1 ? 'bg-[#FCF9F7]' : 'bg-white'
                      }`}
                    >
                      <td className="px-4 py-3 font-mono text-xs text-[#8C7076] tabular-nums">{w.week}</td>
                      <td className="px-4 py-3 font-medium text-[#2D1B2E] whitespace-nowrap tabular-nums">
                        {w.dates}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5A424E] whitespace-nowrap">{w.month}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-mono text-xs font-semibold text-[#A65D57]">
                          M{w.moduleNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#5A424E] whitespace-nowrap">
                        {w.subtopicRange}
                      </td>
                      <td className="px-4 py-3 text-xs sm:text-sm text-[#2D1B2E]">
                        <div>{w.focus}</div>
                        {w.holidayNote && (
                          <div className="text-[11px] text-[#A65D57] mt-0.5 font-medium">
                            {w.holidayNote}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-[#5A424E] tabular-nums">
                        {w.hours} h
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PERFIL E IMPACTO VIEW */}
        {activeTab === 'perfil' && (
          <div className="space-y-8">
            <section className="rounded-3xl bg-[#2D1B2E] text-white p-7 sm:p-10">
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#E6BDB7]">
                Visión y proyección profesional
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold mt-2 max-w-3xl leading-tight">
                Áreas de Oportunidad Laboral, Proyección Comunitaria e Impacto del Especialista
              </h1>
              <p className="text-sm sm:text-base text-[#E8DCDF] mt-4 max-w-3xl leading-relaxed">
                {BELLEZA_META.introText}
              </p>
            </section>

            <section>
              <div className="flex items-center gap-2.5 mb-4">
                <Briefcase className="w-5 h-5 text-[#A65D57]" />
                <h2 className="font-serif text-2xl font-semibold text-[#2D1B2E]">
                  1. Áreas de Oportunidad Laboral
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {BELLEZA_META.opportunityAreas.map((item) => (
                  <div key={item.title} className="rounded-2xl border border-[#E5D8D5] bg-white p-5">
                    <h3 className="font-serif text-lg font-semibold text-[#2D1B2E] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#5A424E] mt-2 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2.5 mb-4">
                <Users className="w-5 h-5 text-[#A65D57]" />
                <h2 className="font-serif text-2xl font-semibold text-[#2D1B2E]">
                  2. Proyección hacia la Comunidad
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {BELLEZA_META.communityProjection.map((item) => (
                  <div key={item.title} className="rounded-2xl border border-[#E5D8D5] bg-[#F6EBE8]/55 p-5">
                    <h3 className="font-serif text-lg font-semibold text-[#2D1B2E]">{item.title}</h3>
                    <p className="text-sm text-[#4A3844] mt-2 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <div className="flex items-center gap-2.5 mb-4">
                <Heart className="w-5 h-5 text-[#A65D57]" />
                <h2 className="font-serif text-2xl font-semibold text-[#2D1B2E]">
                  3. El Impacto del Especialista (El Transformador)
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {BELLEZA_META.transformationalImpact.map((item) => (
                  <div key={item.title} className="rounded-2xl border border-[#E5D8D5] bg-white p-5">
                    <Sparkles className="w-4.5 h-4.5 text-[#A65D57] mb-2.5" />
                    <h3 className="font-serif text-lg font-semibold text-[#2D1B2E]">{item.title}</h3>
                    <p className="text-sm text-[#5A424E] mt-2 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[#E5D8D5] bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#2D1B2E]">
                  Reiniciar progreso de impartición
                </h3>
                <p className="text-xs text-[#6B5662] mt-1">
                  Limpia los subtemas marcados como vistos en este navegador ({completedSubtopics.length}/{TOTAL_BELLEZA_SUBTOPICS}).
                </p>
              </div>
              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCompletedSubtopics([]);
                      setConfirmReset(false);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#A65D57] text-white text-xs font-medium cursor-pointer"
                  >
                    Sí, reiniciar
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3.5 py-2 rounded-lg border border-[#E5D8D5] text-[#5A424E] text-xs font-medium cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5D8D5] text-xs font-medium text-[#5A424E] hover:border-[#A65D57] hover:text-[#2D1B2E] cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reiniciar marcas</span>
                </button>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-[#E5D8D5] bg-white py-6 mt-8 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#7B6470]">
          <span>{BELLEZA_META.institution} · {BELLEZA_META.programTitle}</span>
          <span className="tabular-nums">{BELLEZA_META.period} · {TOTAL_BELLEZA_HOURS} h</span>
        </div>
      </footer>
    </div>
  );
};
