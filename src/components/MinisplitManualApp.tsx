import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Circle,
  Download,
  FileText,
  Printer,
  RotateCcw,
  Search,
  ShieldAlert,
  Video,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  COURSE_CALENDAR_2027,
  COURSE_META,
  COURSE_MODULES,
  TOTAL_COURSE_HOURS,
  TOTAL_COURSE_SESSIONS,
  TOTAL_SUBTOPICS,
} from '../data/minisplitManualData';
import {
  getVideosForModule,
  getVideosForSubtopic,
  MANUAL_VIDEOS,
} from '../data/minisplitVideos';
import { MinisplitInteractiveLab } from './MinisplitInteractiveDiagrams';
import { MinisplitInstallGuideSection } from './MinisplitInstallGuideSection';
import { MinisplitModule1ExtrasSection } from './MinisplitModule1ExtrasSection';
import { ManualVideoCard, ModuleVideosStrip } from './MinisplitVideoSection';
import {
  downloadCompleteManualPdf,
  downloadSingleModulePdf,
} from '../utils/minisplitManualPdf';

type ActiveSection = 'programa' | 'modulos' | 'videos' | 'calendario' | 'recursos';

const STORAGE_KEY = 'cbds_minisplit_progress_v1';

export const MinisplitManualApp: React.FC = () => {
  const [activeSection, setActiveSection] = useState<ActiveSection>('programa');
  const [selectedModuleId, setSelectedModuleId] = useState<string>(COURSE_MODULES[0].id);
  const [calendarMonthFilter, setCalendarMonthFilter] = useState<string>('Todos');
  const [videoModuleFilter, setVideoModuleFilter] = useState<number | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [pdfBusy, setPdfBusy] = useState<'none' | 'all' | 'module'>('none');
  const [pdfError, setPdfError] = useState<string>('');
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completedMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedMap]);

  const currentModule =
    COURSE_MODULES.find((m) => m.id === selectedModuleId) || COURSE_MODULES[0];
  const currentModuleIndex = COURSE_MODULES.findIndex((m) => m.id === currentModule.id);

  const completedTotal = useMemo(() => {
    return COURSE_MODULES.reduce(
      (sum, mod) =>
        sum + mod.subtopics.filter((s) => Boolean(completedMap[s.code])).length,
      0
    );
  }, [completedMap]);

  const progressPercent = Math.round((completedTotal / TOTAL_SUBTOPICS) * 100);

  const filteredCalendar = useMemo(() => {
    if (calendarMonthFilter === 'Todos') return COURSE_CALENDAR_2027;
    return COURSE_CALENDAR_2027.filter((w) => w.month === calendarMonthFilter);
  }, [calendarMonthFilter]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const hits: Array<{ moduleId: string; moduleNumber: number; moduleTitle: string; code: string; title: string; objective: string }> = [];
    for (const mod of COURSE_MODULES) {
      for (const sub of mod.subtopics) {
        const hay = `${sub.code} ${sub.title} ${sub.objective} ${sub.summary} ${sub.keyPoints.join(' ')}`.toLowerCase();
        if (hay.includes(q)) {
          hits.push({
            moduleId: mod.id,
            moduleNumber: mod.number,
            moduleTitle: mod.shortTitle,
            code: sub.code,
            title: sub.title,
            objective: sub.objective,
          });
        }
      }
    }
    return hits.slice(0, 12);
  }, [searchQuery]);

  const toggleSubtopicDone = (code: string) => {
    setCompletedMap((prev) => ({
      ...prev,
      [code]: !prev[code],
    }));
  };

  const resetProgress = () => {
    setCompletedMap({});
  };

  const openModule = (modId: string, anchorCode?: string, customElementId?: string) => {
    setSelectedModuleId(modId);
    setActiveSection('modulos');
    setSearchQuery('');
    window.setTimeout(() => {
      if (customElementId) {
        const el = document.getElementById(customElementId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      if (anchorCode) {
        const el = document.getElementById(`subtema-${anchorCode.replace('.', '-')}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 60);
  };

  const handleDownloadFullPdf = async () => {
    setPdfError('');
    setPdfBusy('all');
    try {
      await downloadCompleteManualPdf();
    } catch {
      setPdfError('No se pudo generar el PDF completo. Intenta nuevamente o usa la opción Imprimir.');
    } finally {
      setPdfBusy('none');
    }
  };

  const handleDownloadModulePdf = async () => {
    setPdfError('');
    setPdfBusy('module');
    try {
      await downloadSingleModulePdf(currentModule);
    } catch {
      setPdfError('No se pudo generar el PDF del módulo. Intenta nuevamente o usa la opción Imprimir.');
    } finally {
      setPdfBusy('none');
    }
  };

  const months = ['Todos', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio'];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Bar Contract: 3 zones, 1 row, single-line controls */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              setActiveSection('programa');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
            className="text-base sm:text-lg font-bold tracking-tight text-[#0B243E] whitespace-nowrap shrink-0"
          >
            Manual Minisplit CBDS
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600" aria-label="Navegación del manual">
            {([
              ['programa', 'Programa'],
              ['modulos', 'Módulos'],
              ['videos', 'Videos'],
              ['calendario', 'Calendario'],
              ['recursos', 'Recursos'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setActiveSection(key);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`py-1 transition-colors border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeSection === key
                    ? 'text-[#0B243E] border-[#0B243E]'
                    : 'text-slate-600 border-transparent hover:text-[#0B243E]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={handleDownloadFullPdf}
            disabled={pdfBusy !== 'none'}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0B243E] hover:bg-[#12385E] disabled:bg-slate-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{pdfBusy === 'all' ? 'Generando...' : 'Descargar PDF'}</span>
          </button>
        </div>

        {/* Mobile single-row section nav */}
        <div className="md:hidden border-t border-slate-200 px-3 py-2 flex items-center gap-1 overflow-x-auto bg-slate-50">
          {([
            ['programa', 'Programa'],
            ['modulos', 'Módulos'],
            ['videos', 'Videos'],
            ['calendario', 'Calendario'],
            ['recursos', 'Recursos'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveSection(key);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === key
                  ? 'bg-[#0B243E] text-white'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {pdfError && (
        <div className="no-print max-w-[1360px] w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{pdfError}</span>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* ==================== VISTA: PROGRAMA / PORTADA ==================== */}
        {activeSection === 'programa' && (
          <div id="inicio" className="space-y-12">
            {/* Hero 2-column split */}
            <section className="grid lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-10 items-stretch">
              <div className="flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="flex items-center gap-3">
                    <img
                      src={COURSE_META.logo}
                      alt="Escudo Colegio de Bachilleres de Saltillo"
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 object-contain rounded-lg bg-white border border-slate-200 p-0.5"
                    />
                    <div className="text-xs text-slate-600 leading-snug">
                      <p className="font-semibold text-[#0B243E]">{COURSE_META.institution}</p>
                      <p>{COURSE_META.institute} · {COURSE_META.incorporation}</p>
                    </div>
                  </div>

                  <p className="text-xs font-medium text-sky-800">
                    {COURSE_META.programSubtitle} · Saltillo, Coahuila
                  </p>

                  <h1
                    style={{
                      fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif',
                      textWrap: 'balance',
                    }}
                    className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0B243E] leading-[1.08]"
                  >
                    Instalación de Equipos Minisplit
                  </h1>

                  <p className="text-base text-slate-700 leading-relaxed max-w-[64ch]">
                    {COURSE_META.generalObjective}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openModule(COURSE_MODULES[0].id)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B243E] hover:bg-[#12385E] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      Iniciar en Módulo 1
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('calendario')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B243E] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <CalendarDays className="w-4 h-4" aria-hidden="true" />
                      Ver calendario 2027
                    </button>
                  </div>

                  <p className="text-xs text-slate-600">
                    Modalidad {COURSE_META.modality.toLowerCase()} · {COURSE_META.schedule} · {COURSE_META.period}
                  </p>
                </div>
              </div>

              <figure className="rounded-xl overflow-hidden border border-slate-200 bg-white flex flex-col">
                <div className="relative flex-1 min-h-[260px] bg-slate-100">
                  <img
                    src={COURSE_MODULES[5].image}
                    alt={COURSE_MODULES[5].imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="px-4 py-3 text-xs text-slate-600 border-t border-slate-200 bg-white">
                  {COURSE_MODULES[5].imageCaption}
                </figcaption>
              </figure>
            </section>

            {/* Full-width 4-column Course Summary Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-white rounded-xl overflow-hidden">
              <div className="p-5">
                <p className="text-xs text-slate-500">Duración total</p>
                <p className="text-2xl font-bold text-[#0B243E] tabular-nums mt-1">6 meses</p>
                <p className="text-xs text-slate-600 mt-1">1 feb – 29 jul 2027</p>
              </div>
              <div className="p-5">
                <p className="text-xs text-slate-500">Carga horaria</p>
                <p className="text-2xl font-bold text-[#0B243E] tabular-nums mt-1">{TOTAL_COURSE_HOURS} horas</p>
                <p className="text-xs text-slate-600 mt-1">{TOTAL_COURSE_SESSIONS} sesiones de 2 h (L–J)</p>
              </div>
              <div className="p-5">
                <p className="text-xs text-slate-500">Contenido del manual</p>
                <p className="text-2xl font-bold text-[#0B243E] tabular-nums mt-1">{TOTAL_SUBTOPICS} subtemas</p>
                <p className="text-xs text-slate-600 mt-1">6 módulos ilustrados</p>
              </div>
              <div className="p-5">
                <p className="text-xs text-slate-500">Avance en clase</p>
                <p className="text-2xl font-bold text-sky-800 tabular-nums mt-1">{progressPercent}%</p>
                <p className="text-xs text-slate-600 mt-1">{completedTotal} de {TOTAL_SUBTOPICS} temas vistos</p>
              </div>
            </section>

            {/* Quick topic search */}
            <section className="max-w-2xl">
              <label htmlFor="manual-search" className="block text-sm font-semibold text-[#0B243E] mb-2">
                Buscar tema, norma, herramienta o refrigerante
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="manual-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ej. R32, tierra física, 500 micrones, BTU, NOM-001..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600/30 focus:border-sky-600"
                />
              </div>
              {searchQuery.trim() && (
                <div className="mt-3 rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
                  {searchResults.length === 0 ? (
                    <p className="px-4 py-3 text-sm text-slate-600">
                      Sin coincidencias para &ldquo;{searchQuery}&rdquo;.
                    </p>
                  ) : (
                    searchResults.map((hit) => (
                      <button
                        key={hit.code}
                        type="button"
                        onClick={() => openModule(hit.moduleId, hit.code)}
                        className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <p className="text-xs text-sky-800 font-medium">
                          Módulo {hit.moduleNumber} · {hit.moduleTitle} · Subtema {hit.code}
                        </p>
                        <p className="text-sm font-semibold text-[#0B243E] mt-0.5">{hit.title}</p>
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{hit.objective}</p>
                      </button>
                    ))
                  )}
                </div>
              )}
            </section>

            {/* 6 Illustrated Module Cards */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2
                    style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                    className="text-2xl font-bold text-[#0B243E]"
                  >
                    Los 6 módulos del programa
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Selecciona cualquier módulo para proyectar su ilustración, objetivos, subtemas y práctica interactiva.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {COURSE_MODULES.map((mod) => {
                  const doneInMod = mod.subtopics.filter((s) => completedMap[s.code]).length;
                  return (
                    <article
                      key={mod.id}
                      className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col hover:border-sky-300 transition-colors"
                    >
                      <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                        <img
                          src={mod.image}
                          alt={mod.imageAlt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-2">
                          <p className="text-xs text-slate-500">
                            {mod.monthLabel} · {mod.totalHours} h · {mod.subtopics.length} subtemas
                          </p>
                          <h3
                            style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                            className="text-lg font-bold text-[#0B243E] leading-snug"
                          >
                            {mod.title}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                            {mod.objective}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                          <span className="text-xs text-slate-500 tabular-nums">
                            {doneInMod}/{mod.subtopics.length} completados
                          </span>
                          <div className="flex items-center gap-3">
                            {mod.number === 6 && (
                              <button
                                type="button"
                                onClick={() => openModule(mod.id, undefined, 'banco-practicas')}
                                className="text-xs font-medium text-slate-600 hover:text-[#0B243E] underline underline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
                              >
                                Banco 1–2 Ton
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openModule(mod.id)}
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-800 hover:text-[#0B243E] cursor-pointer whitespace-nowrap shrink-0"
                            >
                              Abrir módulo
                              <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Graduate Profile */}
            <section className="pt-6 border-t border-slate-200 grid lg:grid-cols-[0.85fr_1.15fr] gap-8 items-start">
              <div>
                <h2
                  style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                  className="text-2xl font-bold text-[#0B243E]"
                >
                  Perfil de egreso
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed max-w-md">
                  Al concluir las 26 semanas de formación teórico-práctica, el egresado contará con competencias técnicas y de seguridad para desempeñarse de forma independiente o en empresas del ramo HVAC.
                </p>
              </div>
              <ul className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-xl px-5">
                {COURSE_META.graduateProfile.map((item, idx) => (
                  <li key={idx} className="py-3.5 flex items-start gap-3 text-sm text-slate-800">
                    <span className="font-mono text-xs font-semibold text-sky-800 mt-0.5 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {/* ==================== VISTA: MÓDULOS DETALLADOS ==================== */}
        {activeSection === 'modulos' && (
          <div className="grid lg:grid-cols-[270px_minmax(0,1fr)] gap-8 items-start">
            {/* Desktop sidebar module selector */}
            <aside className="no-print lg:sticky lg:top-24 space-y-5">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0B243E]">Índice del manual</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">{progressPercent}%</span>
                </div>
                <div className="divide-y divide-slate-200">
                  {COURSE_MODULES.map((mod) => {
                    const active = mod.id === currentModule.id;
                    const doneInMod = mod.subtopics.filter((s) => completedMap[s.code]).length;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => openModule(mod.id)}
                        className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                          active ? 'bg-[#0B243E] text-white' : 'hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <p className={`text-xs ${active ? 'text-sky-200' : 'text-slate-500'}`}>
                          Módulo {mod.number} · {mod.monthLabel.split('·')[1]?.trim()}
                        </p>
                        <p className="text-sm font-semibold mt-0.5 leading-snug">
                          {mod.shortTitle}
                        </p>
                        <p className={`text-xs font-mono tabular-nums mt-1 ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                          {doneInMod}/{mod.subtopics.length} temas · {mod.totalHours} h
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {completedTotal > 0 && (
                <button
                  type="button"
                  onClick={resetProgress}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reiniciar avance de clase
                </button>
              )}
            </aside>

            {/* Main module content */}
            <article className="space-y-8 min-w-0">
              {/* Module header */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-medium text-sky-800">
                    {currentModule.monthLabel} · {currentModule.coreDurationLabel} · {currentModule.calendarNote}
                  </p>
                  <div className="no-print flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadModulePdf}
                      disabled={pdfBusy !== 'none'}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B243E] hover:bg-[#12385E] disabled:bg-slate-400 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      {pdfBusy === 'module' ? 'Generando...' : 'PDF del módulo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                      Imprimir
                    </button>
                  </div>
                </div>

                <h1
                  style={{
                    fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif',
                    textWrap: 'balance',
                  }}
                  className="text-2xl sm:text-4xl font-bold text-[#0B243E] leading-tight"
                >
                  {currentModule.title}
                </h1>

                <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-[72ch]">
                  <strong className="text-[#0B243E]">Objetivo del módulo:</strong> {currentModule.objective}
                </p>

                {currentModule.number === 1 && (
                  <div className="no-print flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        document
                          .getElementById('seguridad-electrica')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 hover:bg-amber-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                      Reglas de seguridad eléctrica
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        document
                          .getElementById('tablero-domiciliario')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B243E] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Zap className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                      Tablero instalación domiciliaria
                    </button>
                  </div>
                )}

                {currentModule.number === 6 && (
                  <div className="no-print flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        document
                          .getElementById('guia-paso-a-paso')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B243E] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                      Guía ilustrada paso a paso
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        document
                          .getElementById('banco-practicas')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B243E] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Wrench className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                      Banco de prácticas (1–2 Ton)
                    </button>
                  </div>
                )}
              </div>

              {/* Module technical illustration */}
              <figure className="rounded-xl overflow-hidden border border-slate-200 bg-white">
                <div className={`aspect-[16/9] ${currentModule.number === 1 ? 'bg-white' : 'bg-slate-100'}`}>
                  <img
                    src={currentModule.image}
                    alt={currentModule.imageAlt}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full ${currentModule.number === 1 ? 'object-contain' : 'object-cover'}`}
                  />
                </div>
                <figcaption className="px-4 py-3 text-xs text-slate-600 border-t border-slate-200">
                  {currentModule.imageCaption}
                </figcaption>
              </figure>

              {/* Interactive Classroom Lab for this module */}
              <section className="no-print">
                <MinisplitInteractiveLab moduleNumber={currentModule.number} />
              </section>

              {/* Module 1 Extra: Electrical Safety Rules + Residential Installation Training Board */}
              {currentModule.number === 1 && <MinisplitModule1ExtrasSection />}

              {/* All 10 Subtopics */}
              <section className="space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
                  <h2
                    style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                    className="text-xl font-bold text-[#0B243E]"
                  >
                    Temas y subtemas ({currentModule.subtopics.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Marca la casilla conforme impartas cada subtema en aula o taller.
                  </p>
                </div>

                <div className="space-y-6">
                  {currentModule.subtopics.map((sub) => {
                    const isDone = Boolean(completedMap[sub.code]);
                    return (
                      <section
                        key={sub.code}
                        id={`subtema-${sub.code.replace('.', '-')}`}
                        className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 scroll-mt-24"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <p className="text-xs text-slate-500 tabular-nums">
                              Subtema {sub.code} · {sub.weekLabel} · {sub.sessionHours} h sugeridas
                            </p>
                            <h3
                              style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                              className="text-lg font-bold text-[#0B243E] leading-snug"
                            >
                              {sub.code}. {sub.title}
                            </h3>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleSubtopicDone(sub.code)}
                            aria-pressed={isDone}
                            className={`no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isDone
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-400" aria-hidden="true" />
                            )}
                            <span>{isDone ? 'Impartido' : 'Marcar visto'}</span>
                          </button>
                        </div>

                        <p className="text-sm text-sky-900 bg-sky-50/70 border border-sky-200/80 rounded-lg px-3.5 py-2.5">
                          <strong className="font-semibold">Objetivo de aprendizaje:</strong> {sub.objective}
                        </p>

                        <p className="text-sm text-slate-700 leading-relaxed max-w-[75ch]">
                          {sub.summary}
                        </p>

                        <ul className="space-y-2 text-sm text-slate-800">
                          {sub.keyPoints.map((kp, i) => (
                            <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                              <span className="font-mono text-xs font-semibold text-slate-400 mt-1 shrink-0">
                                —
                              </span>
                              <span>{kp}</span>
                            </li>
                          ))}
                        </ul>

                        {sub.steps && sub.steps.length > 0 && (
                          <div className="pt-3 border-t border-slate-200 space-y-2">
                            <p className="text-xs font-semibold text-[#0B243E]">
                              Procedimiento paso a paso
                            </p>
                            <ol className="space-y-1.5 text-sm text-slate-700">
                              {sub.steps.map((st, idx) => (
                                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                                  <span className="font-mono text-xs font-semibold text-sky-800 mt-0.5 tabular-nums shrink-0">
                                    {idx + 1}.
                                  </span>
                                  <span>{st}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}

                        {sub.formulaOrSpec && (
                          <div className="font-mono text-xs sm:text-sm font-medium text-[#0B243E] bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 overflow-x-auto">
                            {sub.formulaOrSpec}
                          </div>
                        )}

                        {sub.safetyNote && (
                          <div className="rounded-lg border border-amber-300 bg-amber-50/90 px-4 py-3 flex items-start gap-2.5 text-sm text-amber-950">
                            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                            <p className="leading-relaxed">
                              <strong className="font-semibold">Atención de seguridad:</strong> {sub.safetyNote}
                            </p>
                          </div>
                        )}

                        {sub.table && (
                          <div className="pt-2 space-y-2">
                            <p className="text-xs font-semibold text-[#0B243E]">
                              {sub.table.caption}
                            </p>
                            <div className="overflow-x-auto rounded-lg border border-slate-200">
                              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                                <thead className="bg-[#0B243E] text-white">
                                  <tr>
                                    {sub.table.headers.map((h) => (
                                      <th key={h} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 bg-white">
                                  {sub.table.rows.map((row, rIdx) => (
                                    <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-50/70' : ''}>
                                      {row.map((cell, cIdx) => (
                                        <td
                                          key={cIdx}
                                          className={`px-3.5 py-2.5 text-slate-800 whitespace-nowrap ${
                                            cIdx > 0 ? 'tabular-nums' : 'font-medium text-slate-900'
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
                        {(() => {
                          const linkedVideos = getVideosForSubtopic(sub.code);
                          if (linkedVideos.length === 0) return null;
                          return (
                            <div className="no-print pt-3 border-t border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B243E]">
                                <Video className="w-3.5 h-3.5 text-sky-700" aria-hidden="true" />
                                Video de apoyo:
                              </span>
                              {linkedVideos.map((vid) => (
                                <button
                                  key={vid.id}
                                  type="button"
                                  onClick={() => {
                                    const el = document.getElementById(
                                      `videos-modulo-${currentModule.number}`
                                    );
                                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                  }}
                                  className="text-sky-800 hover:text-[#0B243E] underline underline-offset-2 cursor-pointer"
                                >
                                  {vid.code} · {vid.title}
                                </button>
                              ))}
                            </div>
                          );
                        })()}
                      </section>
                    );
                  })}
                </div>
              </section>

              {/* Module Illustrative Videos */}
              <div className="no-print">
                <ModuleVideosStrip
                  moduleNumber={currentModule.number}
                  videos={getVideosForModule(currentModule.number)}
                />
              </div>

              {/* Module 6 Extra: Step-by-Step Illustrated Guide + 1-2 Ton Training Stand */}
              {currentModule.number === 6 && <MinisplitInstallGuideSection />}

              {/* Practical Workshop & Evaluation */}
              <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
                <div className="flex items-center gap-2 text-[#0B243E]">
                  <Wrench className="w-5 h-5 text-sky-700" aria-hidden="true" />
                  <h2
                    style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                    className="text-xl font-bold"
                  >
                    Práctica de taller y criterios de evaluación
                  </h2>
                </div>

                {currentModule.practicals.map((prac) => (
                  <div key={prac.title} className="space-y-3 pb-5 border-b border-slate-200">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-semibold text-[#0B243E]">{prac.title}</h3>
                      <span className="text-xs font-mono text-slate-600 tabular-nums">{prac.duration}</span>
                    </div>
                    <p className="text-sm text-slate-700">
                      <strong className="text-slate-900">Materiales requeridos:</strong> {prac.materials.join(', ')}.
                    </p>
                    <ol className="space-y-1.5 text-sm text-slate-700">
                      {prac.steps.map((s, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="font-mono text-xs font-semibold text-sky-800 mt-0.5 tabular-nums">
                            {i + 1}.
                          </span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ol>
                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-800">Evidencia de evaluación:</strong> {prac.evidence}
                    </p>
                  </div>
                ))}

                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#0B243E]">Ponderación sugerida del módulo</h3>
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {currentModule.evaluationCriteria.map((crit, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs text-slate-400 mt-1">—</span>
                        <span>{crit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* Prev / Next navigation */}
              <div className="no-print flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
                {currentModuleIndex > 0 ? (
                  <button
                    type="button"
                    onClick={() => openModule(COURSE_MODULES[currentModuleIndex - 1].id)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#0B243E] bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    Módulo {currentModuleIndex}: {COURSE_MODULES[currentModuleIndex - 1].shortTitle}
                  </button>
                ) : (
                  <span />
                )}
                {currentModuleIndex < COURSE_MODULES.length - 1 && (
                  <button
                    type="button"
                    onClick={() => openModule(COURSE_MODULES[currentModuleIndex + 1].id)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0B243E] hover:bg-[#12385E] rounded-lg cursor-pointer"
                  >
                    Módulo {currentModuleIndex + 2}: {COURSE_MODULES[currentModuleIndex + 1].shortTitle}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </article>
          </div>
        )}

        {/* ==================== VISTA: VIDEOTECA DEL CURSO ==================== */}
        {activeSection === 'videos' && (
          <section className="space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-sky-800">
                Material audiovisual de apoyo · {MANUAL_VIDEOS.length} referencias para los 6 módulos
              </p>
              <h1
                style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                className="text-2xl sm:text-3xl font-bold text-[#0B243E]"
              >
                Videos ilustrativos y referencias por módulo
              </h1>
              <p className="text-sm text-slate-600 max-w-3xl">
                Incluye videos directos listos para reproducir en clase (Módulo 5) y referencias guiadas de YouTube para reforzar cada procedimiento práctico. Todas las referencias aparecen también al final de cada módulo en el manual PDF.
              </p>
            </div>

            <div className="no-print flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto w-fit max-w-full">
              <button
                type="button"
                onClick={() => setVideoModuleFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  videoModuleFilter === 'all'
                    ? 'bg-[#0B243E] text-white'
                    : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                Todos ({MANUAL_VIDEOS.length})
              </button>
              {COURSE_MODULES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setVideoModuleFilter(m.number)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    videoModuleFilter === m.number
                      ? 'bg-[#0B243E] text-white'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  Módulo {m.number}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(videoModuleFilter === 'all'
                ? MANUAL_VIDEOS
                : getVideosForModule(videoModuleFilter)
              ).map((vid) => (
                <ManualVideoCard key={vid.id} video={vid} />
              ))}
            </div>
          </section>
        )}

        {/* ==================== VISTA: CALENDARIO 2027 ==================== */}
        {activeSection === 'calendario' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-sky-800">
                  {COURSE_META.schedule} · {COURSE_META.period}
                </p>
                <h1
                  style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                  className="text-2xl sm:text-3xl font-bold text-[#0B243E]"
                >
                  Cronograma de 26 semanas (febrero – julio 2027)
                </h1>
                <p className="text-sm text-slate-600 max-w-2xl">
                  Distribución real lunes a jueves (2 horas por sesión = 8 horas semanales · {TOTAL_COURSE_SESSIONS} sesiones · {TOTAL_COURSE_HOURS} horas totales). Haz clic en cualquier módulo para abrir sus temas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                Imprimir calendario
              </button>
            </div>

            <div className="no-print flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto w-fit max-w-full">
              {months.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setCalendarMonthFilter(m)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    calendarMonthFilter === m
                      ? 'bg-[#0B243E] text-white'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-[#0B243E] text-white text-xs">
                  <tr>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">Semana</th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">Mes</th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">Fechas (L–J)</th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">Módulo</th>
                    <th className="px-4 py-3 font-semibold whitespace-nowrap">Horas</th>
                    <th className="px-4 py-3 font-semibold">Contenidos y prácticas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredCalendar.map((row, idx) => (
                    <tr key={row.week} className={idx % 2 === 1 ? 'bg-slate-50/70' : ''}>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        Semana {row.week}
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{row.month}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {row.dates}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openModule(`modulo-${row.moduleNumber}`)}
                          className="text-xs font-semibold text-sky-800 hover:underline cursor-pointer"
                        >
                          Módulo {row.moduleNumber}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {row.hours} h
                      </td>
                      <td className="px-4 py-3 text-slate-800 leading-snug">
                        <span className="font-mono text-xs text-slate-500 mr-2">{row.subtopicRange}</span>
                        <span>{row.focus}</span>
                        {row.holidayNote && (
                          <p className="text-xs text-amber-800 mt-1">{row.holidayNote}</p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ==================== VISTA: RECURSOS Y NORMATIVA ==================== */}
        {activeSection === 'recursos' && (
          <section className="space-y-8">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-sky-800">
                Bibliografía, normativas y taller · {COURSE_META.institution}
              </p>
              <h1
                style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                className="text-2xl sm:text-3xl font-bold text-[#0B243E]"
              >
                Recursos recomendados y lineamientos de taller
              </h1>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {COURSE_META.recommendedResources.map((res) => (
                <article key={res.category} className="rounded-xl border border-slate-200 bg-white p-6 space-y-2">
                  <h2
                    style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                    className="text-lg font-bold text-[#0B243E]"
                  >
                    {res.category}
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed">{res.detail}</p>
                </article>
              ))}
            </div>

            <div className="no-print rounded-xl border border-slate-200 bg-white p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <h2
                  style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                  className="text-lg font-bold text-[#0B243E]"
                >
                  Plano del banco móvil de prácticas (1 a 2 Toneladas)
                </h2>
                <p className="text-sm text-slate-600">
                  Incluye medidas en centímetros, lista de materiales (PTR, triplay fenólico, ruedas con freno y centro de carga), herramientas, pasos de soldadura y reglas de seguridad para montar en el taller del plantel.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openModule('modulo-6', undefined, 'banco-practicas')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0B243E] hover:bg-[#12385E] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Wrench className="w-4 h-4" aria-hidden="true" />
                Abrir planos y materiales
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h2
                style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                className="text-lg font-bold text-[#0B243E]"
              >
                Distribución oficial por mes
              </h2>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-[#0B243E] text-white text-xs">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold whitespace-nowrap">Mes</th>
                      <th className="px-4 py-2.5 font-semibold">Módulo</th>
                      <th className="px-4 py-2.5 font-semibold whitespace-nowrap">Duración base</th>
                      <th className="px-4 py-2.5 font-semibold whitespace-nowrap">Horas calendario</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {COURSE_MODULES.map((mod, idx) => (
                      <tr key={mod.id} className={idx % 2 === 1 ? 'bg-slate-50/70' : ''}>
                        <td className="px-4 py-2.5 whitespace-nowrap font-medium text-slate-900">
                          {mod.monthLabel}
                        </td>
                        <td className="px-4 py-2.5 text-slate-800">{mod.title}</td>
                        <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap">{mod.coreDurationLabel}</td>
                        <td className="px-4 py-2.5 font-mono text-slate-900 tabular-nums whitespace-nowrap">
                          {mod.totalHours} h
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <div>
            <p className="font-semibold text-[#0B243E]">
              {COURSE_META.institution} · {COURSE_META.institute}
            </p>
            <p className="mt-0.5">{COURSE_META.address}</p>
          </div>
          <div className="no-print flex items-center gap-4">
            <button
              type="button"
              onClick={handleDownloadFullPdf}
              disabled={pdfBusy !== 'none'}
              className="font-semibold text-sky-800 hover:text-[#0B243E] cursor-pointer"
            >
              Descargar manual completo (PDF)
            </button>
            <a href="/" className="hover:text-[#0B243E]">
              Volver al sitio principal
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
