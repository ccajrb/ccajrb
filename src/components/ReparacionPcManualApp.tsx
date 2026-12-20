import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Loader2,
  PlayCircle,
  Printer,
  RotateCcw,
  Search,
  ShieldAlert,
  Wrench,
  X,
} from 'lucide-react';
import {
  PC_CALENDAR_2027,
  PC_EXAMS_2027,
  PC_META,
  PC_MODULES,
  PcModule,
  TOTAL_PC_EXERCISES,
  TOTAL_PC_HOURS,
  TOTAL_PC_SESSIONS,
  TOTAL_PC_SUBTOPICS,
} from '../data/reparacionPcData';
import { PC_VIDEOS, getPcVideosForModule, getPcVideosForSubtopic } from '../data/reparacionPcVideos';
import { ReparacionPcDiagram } from './ReparacionPcDiagrams';
import { ReparacionPcDeepGuides } from './ReparacionPcDeepGuides';
import { ReparacionPcTopicVisual } from './ReparacionPcTopicVisuals';
import { exportReparacionPcManualPdf, exportReparacionPcModulePdf } from '../utils/reparacionPcPdf';

type TabId = 'programa' | 'modulos' | 'ejercicios' | 'videos' | 'calendario';

const PROGRESS_KEY = 'iec_reparacion_pc_progress_v1';
const MONTHS = ['Todos', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio'];

export const ReparacionPcManualApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('programa');
  const [selectedModNum, setSelectedModNum] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState('Todos');
  const [exFilterMod, setExFilterMod] = useState(0);
  const [vidFilterMod, setVidFilterMod] = useState(0);
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [exportingFull, setExportingFull] = useState(false);
  const [exportingModNum, setExportingModNum] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setDoneIds(parsed);
      }
    } catch {
      // ignore storage read error
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(doneIds));
    } catch {
      // ignore storage write error
    }
  }, [doneIds]);

  const toggleDone = (id: string) => {
    setDoneIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const activeModule: PcModule = useMemo(
    () => PC_MODULES.find((m) => m.number === selectedModNum) ?? PC_MODULES[0],
    [selectedModNum]
  );

  const totalItems = TOTAL_PC_SUBTOPICS + TOTAL_PC_EXERCISES;
  const progressPct = Math.round((doneIds.length / Math.max(1, totalItems)) * 100);

  const openModule = (num: number) => {
    setSelectedModNum(num);
    setActiveTab('modulos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFullPdf = async () => {
    setExportingFull(true);
    try {
      await exportReparacionPcManualPdf();
    } finally {
      setExportingFull(false);
    }
  };

  const handleModPdf = async (mod: PcModule) => {
    setExportingModNum(mod.number);
    try {
      await exportReparacionPcModulePdf(mod);
    } finally {
      setExportingModNum(null);
    }
  };

  const q = searchQuery.trim().toLowerCase();

  const searchHits = useMemo(() => {
    if (!q) return [];
    const hits: { modNum: number; code: string; title: string; kind: string; date: string }[] = [];
    for (const mod of PC_MODULES) {
      for (const s of mod.subtopics) {
        if (`${s.code} ${s.title} ${s.summary} ${s.objective}`.toLowerCase().includes(q)) {
          hits.push({ modNum: mod.number, code: s.code, title: s.title, kind: `Módulo ${mod.number}`, date: s.dateRange });
        }
      }
      for (const e of mod.exercises) {
        if (`${e.code} ${e.title} ${e.objective}`.toLowerCase().includes(q)) {
          hits.push({ modNum: mod.number, code: e.code, title: e.title, kind: `Ejercicio M${mod.number}`, date: e.duration });
        }
      }
    }
    return hits;
  }, [q]);

  const filteredCalendar = useMemo(
    () =>
      PC_CALENDAR_2027.filter((w) => {
        if (monthFilter !== 'Todos' && !w.month.includes(monthFilter)) return false;
        if (!q) return true;
        return `${w.dates} ${w.focus} ${w.milestone ?? ''} ${w.holidayNote ?? ''}`.toLowerCase().includes(q);
      }),
    [monthFilter, q]
  );

  const allExercises = useMemo(
    () =>
      PC_MODULES.flatMap((m) => m.exercises.map((e) => ({ ...e, modNum: m.number, modTitle: m.shortTitle }))).filter(
        (e) => (exFilterMod === 0 || e.modNum === exFilterMod) && (!q || `${e.code} ${e.title} ${e.objective}`.toLowerCase().includes(q))
      ),
    [exFilterMod, q]
  );

  const filteredVideos = useMemo(
    () =>
      PC_VIDEOS.filter(
        (v) =>
          (vidFilterMod === 0 || v.moduleNumber === vidFilterMod) &&
          (!q || `${v.code} ${v.title} ${v.purpose}`.toLowerCase().includes(q))
      ),
    [vidFilterMod, q]
  );

  const navItems: { id: TabId; label: string }[] = [
    { id: 'programa', label: 'Programa' },
    { id: 'modulos', label: 'Módulos' },
    { id: 'ejercicios', label: 'Ejercicios y Exámenes' },
    { id: 'videos', label: 'Videos' },
    { id: 'calendario', label: 'Calendario' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F6F4] text-[#14232E] flex flex-col">
      <header className="sticky top-0 z-40 bg-[#F5F6F4]/95 backdrop-blur-md border-b border-[#D4DCDE] print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              setActiveTab('programa');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 shrink-0 text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-[#14232E] text-[#5EEAD4] flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div className="hidden sm:block leading-tight">
              <div className="font-semibold text-sm text-[#14232E] whitespace-nowrap">
                Reparación de Computadoras
              </div>
              <div className="font-mono text-[10px] tracking-wider uppercase text-[#4C6069] whitespace-nowrap">
                Instituto Eficiencia Comercial A.C.
              </div>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Navegación principal">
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
                    ? 'bg-[#14232E] text-white'
                    : 'text-[#3C505A] hover:bg-[#E4ECEB] hover:text-[#14232E]'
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
              className="p-2 rounded-lg border border-[#D4DCDE] bg-white text-[#3C505A] hover:border-[#0F766E] hover:text-[#14232E] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleFullPdf}
              disabled={exportingFull}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {exportingFull ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{exportingFull ? 'Generando...' : 'Descargar PDF'}</span>
            </button>
          </div>
        </div>

        <div className="lg:hidden border-t border-[#DCE3E5] px-3 py-2 flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id ? 'bg-[#14232E] text-white' : 'bg-white border border-[#D4DCDE] text-[#3C505A]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-9">
        <div className="mb-6 print:hidden">
          <div className="relative max-w-xl">
            <Search className="w-4 h-4 text-[#5C707A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar módulo, subtema, ejercicio, herramienta o video (ej. Ventoy, NVMe, BIOS)..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-[#D4DCDE] text-sm text-[#14232E] placeholder:text-[#7F929A] focus:outline-none focus:border-[#0F766E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C707A] hover:text-[#14232E] cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {q && activeTab === 'programa' && (
            <div className="mt-3 rounded-xl border border-[#D4DCDE] bg-white divide-y divide-[#E7ECEE]">
              {searchHits.length === 0 ? (
                <p className="p-4 text-sm text-[#5C707A]">Sin resultados para “{searchQuery}”.</p>
              ) : (
                searchHits.slice(0, 12).map((h) => (
                  <button
                    key={h.code}
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      openModule(h.modNum);
                    }}
                    className="w-full px-4 py-3 flex items-center justify-between gap-4 hover:bg-[#F5F6F4] text-left cursor-pointer"
                  >
                    <div>
                      <span className="font-mono text-xs text-[#0F766E] mr-2 font-semibold">{h.code}</span>
                      <span className="text-sm font-medium text-[#14232E]">{h.title}</span>
                      <p className="text-xs text-[#5C707A] mt-0.5">{h.kind} · {h.date}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#0F766E] shrink-0" />
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* PROGRAMA */}
        {activeTab === 'programa' && (
          <div className="space-y-9">
            <section className="rounded-2xl bg-[#14232E] text-white overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5EEAD4]">
                      {PC_META.institution} · Plan Oficial 6 Meses
                    </p>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-[1.12] mt-3">
                      {PC_META.programTitle}
                    </h1>
                    <p className="text-sm sm:text-base text-[#CBD8DC] mt-4 leading-relaxed max-w-xl">
                      Manual paso a paso para el instructor con 12 módulos prácticos, ejercicios reales en laboratorio y calendarización de exámenes teórico-prácticos cada 30 días.
                    </p>
                  </div>

                  <div className="mt-8 pt-6 border-t border-white/15">
                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-[#E2ECEF] tabular-nums">
                      <span>{PC_META.period}</span>
                      <span className="text-[#5EEAD4]">·</span>
                      <span>{PC_META.schedule}</span>
                      <span className="text-[#5EEAD4]">·</span>
                      <span>90% Práctica / 10% Teoría</span>
                    </div>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => openModule(1)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F766E] hover:bg-[#0D5F59] text-white text-sm font-medium cursor-pointer"
                      >
                        <Wrench className="w-4 h-4" />
                        <span>Iniciar Módulo 1</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('ejercicios')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium cursor-pointer"
                      >
                        <ClipboardCheck className="w-4 h-4" />
                        <span>Ejercicios y Exámenes</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 bg-[#1B2F3D] p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="rounded-xl overflow-hidden bg-white border border-white/15">
                    <img
                      src={PC_MODULES[0].image}
                      alt={PC_MODULES[0].imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[16/9] object-cover"
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-3 border-t border-white/15 pt-5 tabular-nums">
                    <div>
                      <div className="font-mono text-2xl font-bold">12</div>
                      <div className="text-[10px] uppercase tracking-wider text-[#9BB2BA]">Módulos</div>
                    </div>
                    <div>
                      <div className="font-mono text-2xl font-bold">24</div>
                      <div className="text-[10px] uppercase tracking-wider text-[#9BB2BA]">Semanas</div>
                    </div>
                    <div>
                      <div className="font-mono text-2xl font-bold">{TOTAL_PC_EXERCISES}</div>
                      <div className="text-[10px] uppercase tracking-wider text-[#9BB2BA]">Ejercicios</div>
                    </div>
                    <div>
                      <div className="font-mono text-2xl font-bold">6</div>
                      <div className="text-[10px] uppercase tracking-wider text-[#9BB2BA]">Exámenes</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Disposiciones oficiales */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#C6DCDA] bg-[#EBF4F3] p-5">
                <div className="flex items-center gap-2 text-[#0F766E] mb-2">
                  <FileText className="w-4 h-4" />
                  <span className="font-mono text-[11px] uppercase tracking-wider font-semibold">
                    Entrega previa a Dirección
                  </span>
                </div>
                <p className="text-sm text-[#14232E] leading-relaxed">{PC_META.teacherMandate}</p>
              </div>
              <div className="rounded-xl border border-[#F0D399] bg-[#FEF8E8] p-5">
                <div className="flex items-center gap-2 text-[#B45309] mb-2">
                  <Calendar className="w-4 h-4" />
                  <span className="font-mono text-[11px] uppercase tracking-wider font-semibold">
                    Evaluación cada 30 días
                  </span>
                </div>
                <p className="text-sm text-[#14232E] leading-relaxed">{PC_META.examMandate}</p>
              </div>
            </section>

            {/* Progress bar */}
            <section className="rounded-xl border border-[#D4DCDE] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#0F766E] font-semibold">
                  Avance de temas y ejercicios
                </p>
                <p className="text-sm text-[#3C505A] mt-1 tabular-nums">
                  {doneIds.length} de {totalItems} elementos completados ({progressPct}%) · Guardado en este dispositivo.
                </p>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="w-full sm:w-56 h-2.5 rounded-full bg-[#E4ECEB] overflow-hidden">
                  <div className="h-full bg-[#0F766E] transition-all duration-300" style={{ width: `${progressPct}%` }} />
                </div>
                {doneIds.length > 0 && !confirmReset && (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    title="Reiniciar avance"
                    className="p-1.5 text-[#5C707A] hover:text-[#B45309] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                {confirmReset && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setDoneIds([]);
                        setConfirmReset(false);
                      }}
                      className="px-2.5 py-1 rounded bg-[#B45309] text-white font-medium cursor-pointer"
                    >
                      Reiniciar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2 py-1 rounded border border-[#D4DCDE] text-[#3C505A] cursor-pointer"
                    >
                      No
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* 12 módulos grid */}
            <section>
              <div className="flex items-end justify-between gap-4 mb-5">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#0F766E]">
                    Plan oficial · 24 semanas
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#14232E] mt-1">
                    12 Módulos · {TOTAL_PC_HOURS} horas prácticas
                  </h2>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {PC_MODULES.map((mod) => {
                  const totalM = mod.subtopics.length + mod.exercises.length;
                  const doneM =
                    mod.subtopics.filter((s) => doneIds.includes(s.code)).length +
                    mod.exercises.filter((e) => doneIds.includes(e.code)).length;
                  return (
                    <article
                      key={mod.id}
                      onClick={() => openModule(mod.number)}
                      className="group rounded-xl border border-[#D4DCDE] bg-white overflow-hidden hover:border-[#0F766E] transition-colors cursor-pointer flex flex-col"
                    >
                      <div className="aspect-[16/9] bg-[#F5F6F4] border-b border-[#E5EAEB] overflow-hidden">
                        <img
                          src={mod.image}
                          alt={mod.imageAlt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between text-[11px] font-mono text-[#5C707A]">
                            <span className="text-[#0F766E] font-semibold">MÓDULO {mod.number}</span>
                            <span className="tabular-nums">{mod.dateRange}</span>
                          </div>
                          <h3 className="text-base font-bold text-[#14232E] mt-1.5 group-hover:text-[#0F766E] transition-colors">
                            {mod.shortTitle}
                          </h3>
                          <p className="text-xs text-[#4C6069] mt-1.5 line-clamp-2">{mod.objective}</p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-[#EDF1F2] flex items-center justify-between text-xs text-[#3C505A] tabular-nums">
                          <span>{mod.subtopics.length} temas · {mod.exercises.length} ej.</span>
                          <span className="font-mono text-[#0F766E] font-semibold">{doneM}/{totalM}</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Habilidades adquiridas */}
            <section className="rounded-2xl border border-[#D4DCDE] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2.5 mb-4">
                <GraduationCap className="w-5 h-5 text-[#0F766E]" />
                <h2 className="text-xl sm:text-2xl font-bold text-[#14232E]">
                  Habilidades Adquiridas al Finalizar
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {PC_META.skillsAcquired.map((sk) => (
                  <div key={sk.title} className="rounded-xl bg-[#F5F6F4] border border-[#DCE3E5] p-4">
                    <h3 className="text-sm font-bold text-[#14232E]">{sk.title}</h3>
                    <p className="text-xs text-[#4C6069] mt-1.5 leading-relaxed">{sk.detail}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* MÓDULOS */}
        {activeTab === 'modulos' && (
          <div className="space-y-6">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 print:hidden">
              {PC_MODULES.map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setSelectedModNum(mod.number)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border cursor-pointer ${
                    selectedModNum === mod.number
                      ? 'bg-[#14232E] text-white border-[#14232E]'
                      : 'bg-white text-[#3C505A] border-[#D4DCDE] hover:border-[#0F766E]'
                  }`}
                >
                  M{mod.number} · {mod.shortTitle}
                </button>
              ))}
            </div>

            <section className="rounded-2xl border border-[#D4DCDE] bg-white overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#0F766E] font-semibold">
                      {activeModule.monthLabel} · {activeModule.weeksLabel} · {activeModule.dateRange}
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-bold text-[#14232E] mt-2 leading-tight">
                      {activeModule.title}
                    </h1>
                    <p className="text-sm text-[#3C505A] mt-3 leading-relaxed">{activeModule.objective}</p>
                    <p className="text-xs text-[#5C707A] mt-4">
                      <span className="font-semibold text-[#14232E]">Materiales del aula: </span>
                      {activeModule.materials.join(' · ')}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#E5EAEB] flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xs text-[#4C6069] tabular-nums">
                      {activeModule.totalHours} h ({activeModule.theoryHours} h T / {activeModule.practiceHours} h P)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleModPdf(activeModule)}
                      disabled={exportingModNum === activeModule.number}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#14232E] hover:bg-[#22394A] text-white text-xs font-medium disabled:opacity-60 cursor-pointer print:hidden"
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
                <div className="lg:col-span-6 bg-[#F5F6F4] border-t lg:border-t-0 lg:border-l border-[#D4DCDE] flex flex-col">
                  <img
                    src={activeModule.image}
                    alt={activeModule.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[16/9] object-cover"
                  />
                  <p className="text-xs text-[#4C6069] px-5 py-3 bg-white border-t border-[#E5EAEB]">
                    {activeModule.imageCaption}
                  </p>
                </div>
              </div>
            </section>

            <ReparacionPcDiagram moduleNumber={activeModule.number} />

            <ReparacionPcDeepGuides moduleNumber={activeModule.number} />

            {/* Subtopics */}
            <div className="space-y-4">
              {activeModule.subtopics.map((sub) => {
                const done = doneIds.includes(sub.code);
                const subVideos = getPcVideosForSubtopic(sub.code);
                return (
                  <article key={sub.code} className="rounded-xl border border-[#D4DCDE] bg-white overflow-hidden">
                    <div className="px-5 py-4 bg-[#F7F9F9] border-b border-[#E5EAEB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-mono text-[#5C707A] tabular-nums">
                          <span className="text-[#0F766E] font-bold">{sub.code}</span>
                          <span>·</span>
                          <span>{sub.weekLabel}</span>
                          <span>·</span>
                          <span>{sub.dateRange}</span>
                        </div>
                        <h2 className="text-lg font-bold text-[#14232E] mt-1">{sub.title}</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleDone(sub.code)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer print:hidden ${
                          done ? 'bg-[#E6F4EE] border-[#A7D9C1] text-[#0F6148]' : 'bg-white border-[#D4DCDE] text-[#3C505A] hover:border-[#0F766E]'
                        }`}
                      >
                        {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                        <span>{done ? 'Impartido' : 'Marcar visto'}</span>
                      </button>
                    </div>
                    <div className="p-5 space-y-4">
                      <div className="rounded-lg bg-[#EBF4F3] border border-[#C6DCDA] px-4 py-3">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E] font-semibold">
                          Objetivo de aprendizaje
                        </p>
                        <p className="text-sm text-[#14232E] mt-0.5 font-medium">{sub.objective}</p>
                      </div>
                      <p className="text-sm text-[#3C505A] leading-relaxed">{sub.summary}</p>
                      {sub.image ? (
                        <figure className="rounded-xl overflow-hidden border border-[#D4DCDE] bg-[#F5F6F4]">
                          <img
                            src={sub.image}
                            alt={sub.imageAlt || sub.title}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-[16/9] object-cover"
                          />
                          {sub.imageCaption && (
                            <figcaption className="px-3.5 py-2 text-xs text-[#4C6069] border-t border-[#E5EAEB] bg-white">
                              {sub.imageCaption}
                            </figcaption>
                          )}
                        </figure>
                      ) : (
                        <ReparacionPcTopicVisual subtopicCode={sub.code} title={sub.title} />
                      )}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <ul className="space-y-1.5 text-sm text-[#3C505A]">
                          {sub.keyPoints.map((kp) => (
                            <li key={kp} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#0F766E] mt-2 shrink-0" />
                              <span>{kp}</span>
                            </li>
                          ))}
                        </ul>
                        <ol className="space-y-2 text-sm text-[#3C505A]">
                          {sub.steps.map((st, idx) => (
                            <li key={st} className="flex items-start gap-2.5">
                              <span className="font-mono text-[10px] font-bold w-5 h-5 rounded bg-[#14232E] text-white flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <span>{st}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                      {sub.safetyNote && (
                        <div className="rounded-lg bg-[#FEF8E8] border border-[#F0D399] px-4 py-2.5 flex items-start gap-2.5">
                          <ShieldAlert className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                          <p className="text-xs sm:text-sm text-[#78350F]">
                            <span className="font-semibold">Seguridad: </span>
                            {sub.safetyNote}
                          </p>
                        </div>
                      )}
                      {subVideos.length > 0 && (
                        <div className="pt-3 border-t border-[#E8EEEF] space-y-2 print:hidden">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E] font-semibold">
                            Video recomendado para este tema
                          </p>
                          <div className="grid grid-cols-1 gap-2">
                            {subVideos.map((v) => (
                              <a
                                key={v.id}
                                href={v.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between gap-3 rounded-lg border border-[#D4DCDE] bg-[#F7F9F9] hover:border-[#0F766E] hover:bg-[#EBF4F3] px-3.5 py-2.5 transition-colors group"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <PlayCircle className="w-5 h-5 text-[#0F766E] shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-[#14232E] group-hover:text-[#0F766E] truncate">
                                      {v.title}
                                    </p>
                                    <p className="text-xs text-[#5C707A] truncate">
                                      {v.code} · {v.durationHint} · {v.purpose}
                                    </p>
                                  </div>
                                </div>
                                <ExternalLink className="w-4 h-4 text-[#5C707A] group-hover:text-[#0F766E] shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Ejercicios prácticos del módulo */}
            <section className="space-y-4 pt-2">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-[#0F766E]" />
                <h2 className="text-xl font-bold text-[#14232E]">
                  Ejercicios Prácticos · Módulo {activeModule.number}
                </h2>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {activeModule.exercises.map((ex) => {
                  const done = doneIds.includes(ex.code);
                  return (
                    <article key={ex.code} className="rounded-xl border border-[#BBD6D3] bg-[#F4FAF9] p-5 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#0F766E]">
                            EJERCICIO {ex.code} · {ex.duration}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleDone(ex.code)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border cursor-pointer print:hidden ${
                              done ? 'bg-[#0F766E] text-white border-[#0F766E]' : 'bg-white text-[#14232E] border-[#BBD6D3]'
                            }`}
                          >
                            {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                            <span>{done ? 'Realizado' : 'Marcar hecho'}</span>
                          </button>
                        </div>
                        <h3 className="text-base font-bold text-[#14232E]">{ex.title}</h3>
                        <p className="text-xs text-[#3C505A]"><span className="font-semibold">Objetivo:</span> {ex.objective}</p>
                        <ol className="space-y-1.5 text-xs sm:text-sm text-[#14232E]">
                          {ex.steps.map((s, i) => (
                            <li key={s} className="flex items-start gap-2">
                              <span className="font-mono font-bold text-[#0F766E]">{i + 1}.</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                      <p className="text-xs text-[#0F6148] bg-white border border-[#C6DCDA] rounded-lg px-3 py-2">
                        <span className="font-semibold">Verificación: </span>
                        {ex.verification}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Videos + Exam notice */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#D4DCDE] bg-white p-5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E] font-semibold mb-2">
                  Videos sugeridos del Módulo {activeModule.number}
                </p>
                <div className="space-y-2.5">
                  {getPcVideosForModule(activeModule.number).map((v) => (
                    <a
                      key={v.id}
                      href={v.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-2.5 text-sm text-[#14232E] hover:text-[#0F766E]"
                    >
                      <PlayCircle className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>
                        <span className="font-semibold">{v.code} · {v.title}</span>{' '}
                        <span className="text-xs text-[#5C707A]">({v.durationHint})</span>
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-1 opacity-60" />
                    </a>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-[#F0D399] bg-[#FEF8E8] p-5 flex flex-col justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#B45309] font-semibold">
                    Evaluación del módulo
                  </p>
                  <p className="text-sm text-[#14232E] mt-1.5 leading-relaxed">{activeModule.evaluationNote}</p>
                </div>
                {activeModule.examAtEnd && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('ejercicios')}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] hover:text-[#14232E] cursor-pointer"
                  >
                    <span>Ver rúbrica de {activeModule.examAtEnd.title}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* EJERCICIOS Y EXÁMENES */}
        {activeTab === 'ejercicios' && (
          <div className="space-y-8">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#B45309] font-semibold">
                Evaluación continua cada 30 días
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#14232E] mt-1">
                Calendario de 6 Exámenes Teórico-Prácticos
              </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {PC_EXAMS_2027.map((ex) => (
                <article key={ex.number} className="rounded-xl border border-[#D4DCDE] bg-white p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[#B45309] font-bold">EXAMEN {ex.number}</span>
                      <span className="text-[#5C707A]">{ex.date}</span>
                    </div>
                    <h2 className="text-base font-bold text-[#14232E] mt-1.5">{ex.title}</h2>
                    <p className="text-xs text-[#0F766E] font-medium mt-1">{ex.modulesCovered} · {ex.dayWindow}</p>
                    <p className="text-xs text-[#3C505A] mt-2.5 leading-relaxed">
                      <span className="font-semibold text-[#14232E]">Reto práctico: </span>
                      {ex.practicalChallenge}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#EDF1F2] text-[11px] text-[#4C6069] space-y-1">
                    {ex.rubric.map((r) => (
                      <div key={r}>· {r}</div>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className="pt-2 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#14232E]">
                    Banco de Ejercicios Prácticos ({allExercises.length})
                  </h2>
                  <p className="text-sm text-[#5C707A] mt-1">Todos los ejercicios listos para imprimir o proyectar en taller.</p>
                </div>
                <select
                  value={exFilterMod}
                  onChange={(e) => setExFilterMod(Number(e.target.value))}
                  className="px-3 py-2 rounded-lg border border-[#D4DCDE] bg-white text-xs font-medium text-[#14232E]"
                >
                  <option value={0}>Todos los módulos ({TOTAL_PC_EXERCISES})</option>
                  {PC_MODULES.map((m) => (
                    <option key={m.id} value={m.number}>Módulo {m.number}: {m.shortTitle}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {allExercises.map((ex) => {
                  const done = doneIds.includes(ex.code);
                  return (
                    <article key={ex.code} className="rounded-xl border border-[#D4DCDE] bg-white p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#0F766E]">
                          {ex.code} · M{ex.modNum} ({ex.duration})
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleDone(ex.code)}
                          className={`text-xs px-2.5 py-1 rounded border cursor-pointer ${
                            done ? 'bg-[#0F766E] text-white border-[#0F766E]' : 'bg-[#F5F6F4] text-[#3C505A] border-[#D4DCDE]'
                          }`}
                        >
                          {done ? 'Realizado' : 'Marcar'}
                        </button>
                      </div>
                      <h3 className="text-base font-bold text-[#14232E]">{ex.title}</h3>
                      <p className="text-xs text-[#4C6069]">{ex.objective}</p>
                      <ol className="text-xs text-[#14232E] space-y-1">
                        {ex.steps.map((s, i) => (
                          <li key={s}>{i + 1}. {s}</li>
                        ))}
                      </ol>
                      <p className="text-xs text-[#0F6148] bg-[#EBF4F3] rounded-lg px-3 py-2">
                        <span className="font-semibold">Verificación: </span>{ex.verification}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* VIDEOS */}
        {activeTab === 'videos' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#0F766E]">
                  Biblioteca audiovisual
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#14232E] mt-1">
                  Videos de Apoyo en Español ({filteredVideos.length})
                </h1>
              </div>
              <select
                value={vidFilterMod}
                onChange={(e) => setVidFilterMod(Number(e.target.value))}
                className="px-3 py-2 rounded-lg border border-[#D4DCDE] bg-white text-xs font-medium text-[#14232E]"
              >
                <option value={0}>Todos los módulos ({PC_VIDEOS.length})</option>
                {PC_MODULES.map((m) => (
                  <option key={m.id} value={m.number}>Módulo {m.number}: {m.shortTitle}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredVideos.map((v) => (
                <article key={v.id} className="rounded-xl border border-[#D4DCDE] bg-white p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#5C707A]">
                      <span className="text-[#0F766E] font-semibold">{v.code} · M{v.moduleNumber}</span>
                      <span>{v.durationHint}</span>
                    </div>
                    <h2 className="text-base font-bold text-[#14232E] mt-2 leading-snug">{v.title}</h2>
                    <p className="text-xs text-[#4C6069] mt-2 leading-relaxed">{v.purpose}</p>
                    <p className="text-[11px] text-[#5C707A] mt-2"><span className="font-semibold">Uso:</span> {v.whenToWatch}</p>
                  </div>
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#F5F6F4] hover:bg-[#14232E] text-[#14232E] hover:text-white border border-[#D4DCDE] text-xs font-medium transition-colors"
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

        {/* CALENDARIO */}
        {activeTab === 'calendario' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#0F766E]">
                  Avances semanales · 6 meses
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#14232E] mt-1">
                  Calendario de 24 Semanas (1 feb – 15 jul 2027)
                </h1>
                <p className="text-sm text-[#5C707A] mt-1 tabular-nums">
                  {PC_META.schedule} · {TOTAL_PC_SESSIONS} sesiones · {TOTAL_PC_HOURS} horas totales.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MONTHS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMonthFilter(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                      monthFilter === m ? 'bg-[#14232E] text-white border-[#14232E]' : 'bg-white text-[#3C505A] border-[#D4DCDE]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#D4DCDE] bg-white">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-[#14232E] text-white text-xs">
                  <tr>
                    <th className="px-4 py-3 font-medium">Sem</th>
                    <th className="px-4 py-3 font-medium">Fechas</th>
                    <th className="px-4 py-3 font-medium">Mes</th>
                    <th className="px-4 py-3 font-medium">Mód.</th>
                    <th className="px-4 py-3 font-medium">Enfoque semanal / Exámenes</th>
                    <th className="px-4 py-3 font-medium text-right">Horas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7ECEE]">
                  {filteredCalendar.map((w, idx) => (
                    <tr
                      key={w.week}
                      onClick={() => openModule(w.moduleNumber)}
                      className={`hover:bg-[#EBF4F3]/70 cursor-pointer ${idx % 2 === 1 ? 'bg-[#F8FAFA]' : 'bg-white'}`}
                    >
                      <td className="px-4 py-3 font-mono text-xs text-[#5C707A] tabular-nums">{w.week}</td>
                      <td className="px-4 py-3 font-medium text-[#14232E] whitespace-nowrap tabular-nums">{w.dates}</td>
                      <td className="px-4 py-3 text-xs text-[#4C6069] whitespace-nowrap">{w.month}</td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#0F766E] whitespace-nowrap">M{w.moduleNumber}</td>
                      <td className="px-4 py-3 text-xs sm:text-sm text-[#14232E]">
                        <div>{w.focus}</div>
                        {w.milestone && (
                          <span className="inline-block mt-1 font-mono text-[11px] font-semibold text-[#B45309]">
                            {w.milestone}
                          </span>
                        )}
                        {w.holidayNote && (
                          <div className="text-[11px] text-[#5C707A] mt-0.5">{w.holidayNote}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-[#4C6069] tabular-nums">{w.hours} h</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#D4DCDE] bg-white py-6 mt-8 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5C707A]">
          <span>{PC_META.institution} · {PC_META.programTitle}</span>
          <span className="tabular-nums">{PC_META.period} · {TOTAL_PC_HOURS} h</span>
        </div>
      </footer>
    </div>
  );
};
