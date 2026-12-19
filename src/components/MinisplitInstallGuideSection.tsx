import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Hammer,
  Layers,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import {
  INSTALLATION_STEPS,
  TRAINING_STAND_PLAN,
} from '../data/minisplitInstallGuideData';

export const MinisplitInstallGuideSection: React.FC = () => {
  const [viewMode, setViewMode] = useState<'all' | 'carousel'>('all');
  const [stepIdx, setStepIdx] = useState(0);

  const activeStep = INSTALLATION_STEPS[stepIdx];

  return (
    <div className="space-y-10">
      {/* ==================== GUÍA ILUSTRADA PASO A PASO ==================== */}
      <section id="guia-paso-a-paso" className="space-y-5 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-sky-800">
              Anexo visual del Módulo 6 · 6 etapas con ilustraciones
            </p>
            <h2
              style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
              className="text-xl sm:text-2xl font-bold text-[#0B243E] mt-0.5 flex items-center gap-2"
            >
              <Layers className="w-5 h-5 text-sky-700" aria-hidden="true" />
              Guía ilustrada paso a paso: cómo instalar un minisplit
            </h2>
          </div>

          <div className="no-print flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'all' ? 'bg-[#0B243E] text-white' : 'text-slate-700 hover:bg-white/70'
              }`}
            >
              Ver los 6 pasos
            </button>
            <button
              type="button"
              onClick={() => setViewMode('carousel')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'carousel' ? 'bg-[#0B243E] text-white' : 'text-slate-700 hover:bg-white/70'
              }`}
            >
              Modo proyección
            </button>
          </div>
        </div>

        {viewMode === 'carousel' ? (
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="aspect-[16/9] bg-slate-100">
              <img
                src={activeStep.image}
                alt={activeStep.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xs font-medium text-sky-800">
                  Paso {activeStep.stepNumber} de {INSTALLATION_STEPS.length} · Tiempo aprox. {activeStep.durationHint} · Subtemas {activeStep.linkedSubtopics}
                </p>
              </div>
              <h3
                style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                className="text-xl font-bold text-[#0B243E]"
              >
                {activeStep.stepNumber}. {activeStep.title}
              </h3>
              <ul className="space-y-2 text-sm text-slate-800">
                {activeStep.actions.map((act, i) => (
                  <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="font-mono text-xs font-semibold text-sky-800 mt-0.5 tabular-nums shrink-0">
                      {i + 1}.
                    </span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
              <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 flex items-start gap-2.5 text-sm text-amber-950">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  <strong>Error común a evitar:</strong> {activeStep.avoidMistake}
                </p>
              </div>
              <div className="no-print pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B243E] bg-white border border-slate-300 rounded-lg disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  Paso anterior
                </button>
                <div className="flex items-center gap-1.5">
                  {INSTALLATION_STEPS.map((st, idx) => (
                    <button
                      key={st.stepNumber}
                      type="button"
                      onClick={() => setStepIdx(idx)}
                      className={`w-7 h-7 text-xs font-mono font-semibold rounded-md cursor-pointer ${
                        idx === stepIdx
                          ? 'bg-[#0B243E] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {st.stepNumber}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={stepIdx === INSTALLATION_STEPS.length - 1}
                  onClick={() =>
                    setStepIdx((i) => Math.min(INSTALLATION_STEPS.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B243E] hover:bg-[#12385E] rounded-lg disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Siguiente paso
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {INSTALLATION_STEPS.map((step) => (
              <article
                key={step.stepNumber}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col"
              >
                <figure>
                  <div className="aspect-[16/9] bg-slate-100">
                    <img
                      src={step.image}
                      alt={step.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="px-4 py-2 text-[11px] text-slate-500 border-b border-slate-200 bg-slate-50/60">
                    {step.caption}
                  </figcaption>
                </figure>
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Paso {step.stepNumber} · {step.durationHint} · Subtemas {step.linkedSubtopics}
                      </p>
                      <h3
                        style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
                        className="text-base sm:text-lg font-bold text-[#0B243E] mt-0.5 leading-snug"
                      >
                        {step.title}
                      </h3>
                    </div>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {step.actions.map((act, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="font-mono text-xs font-semibold text-sky-800 mt-0.5 tabular-nums shrink-0">
                            {idx + 1}.
                          </span>
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-xs text-amber-950 bg-amber-50/90 border border-amber-200 rounded-lg px-3.5 py-2.5 leading-relaxed">
                    <strong>Evita este error:</strong> {step.avoidMistake}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ==================== BANCO / TABLERO DE PRÁCTICAS 1 A 2 TON ==================== */}
      <section id="banco-practicas" className="space-y-6 scroll-mt-24 pt-2">
        <div className="pb-2 border-b border-slate-200 space-y-1">
          <p className="text-xs font-medium text-sky-800">
            Infraestructura de taller · Capacidad 12,000 a 24,000 BTU/h (1 a 2 Toneladas)
          </p>
          <h2
            style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
            className="text-xl sm:text-2xl font-bold text-[#0B243E] flex items-center gap-2"
          >
            <Hammer className="w-5 h-5 text-sky-700" aria-hidden="true" />
            {TRAINING_STAND_PLAN.title}
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed max-w-[76ch]">
            {TRAINING_STAND_PLAN.summary}
          </p>
        </div>

        {/* Isometric Illustration + Key Specs */}
        <div className="grid lg:grid-cols-[1.25fr_1fr] gap-6 items-stretch">
          <figure className="rounded-xl overflow-hidden border border-slate-200 bg-white flex flex-col">
            <div className="flex-1 bg-slate-100 min-h-[240px]">
              <img
                src={TRAINING_STAND_PLAN.image}
                alt={TRAINING_STAND_PLAN.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="px-4 py-3 text-xs text-slate-600 border-t border-slate-200">
              {TRAINING_STAND_PLAN.imageCaption}
            </figcaption>
          </figure>

          <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#0B243E] mb-3">
                Especificaciones estructurales
              </h3>
              <dl className="divide-y divide-slate-200 text-sm">
                {TRAINING_STAND_PLAN.specs.map((sp) => (
                  <div key={sp.label} className="py-2.5 flex justify-between gap-3">
                    <dt className="text-slate-600">{sp.label}</dt>
                    <dd className="font-medium text-[#0B243E] text-right tabular-nums">{sp.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 leading-relaxed">
              {TRAINING_STAND_PLAN.budgetNote}
            </p>
          </div>
        </div>

        {/* Dimensioned SVG Blueprint (Front + Side views for blacksmith/herrería) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 overflow-x-auto">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#0B243E]">
              Plano esquemático acotado para fabricación (cotas en centímetros)
            </h3>
            <span className="text-xs font-mono text-slate-500">
              PTR 2&quot; × 2&quot; cal. 14 · Tablero triplay 18 mm
            </span>
          </div>
          <svg
            viewBox="0 0 760 280"
            className="w-full min-w-[600px] h-auto bg-[#F8FAFC] border border-slate-200 rounded-lg"
            role="img"
            aria-label="Plano con medidas en centímetros del banco de prácticas: vista frontal 150 cm ancho por 205 cm alto y vista lateral con base 110 cm y repisa trasera a 35 cm"
          >
            {/* FRONT VIEW */}
            <text x="195" y="26" textAnchor="middle" fill="#0B243E" fontSize="11.5" fontWeight="700">
              Vista frontal (lado evaporador)
            </text>
            {/* Main frame */}
            <rect x="85" y="48" width="220" height="175" fill="#E2E8F0" stroke="#0B243E" strokeWidth="3" />
            <rect x="93" y="56" width="204" height="148" fill="#FFFFFF" stroke="#64748B" strokeWidth="1" />
            {/* Evaporator */}
            <rect x="122" y="72" width="128" height="32" rx="4" fill="#F0F9FF" stroke="#0284C7" strokeWidth="2" />
            <text x="186" y="91" textAnchor="middle" fill="#0369A1" fontSize="9.5" fontWeight="600">Evaporador (1–2 Ton)</text>
            {/* Hole sleeve */}
            <circle cx="242" cy="126" r="10" fill="#CBD5E1" stroke="#334155" strokeWidth="1.5" />
            <text x="242" y="148" textAnchor="middle" fill="#475569" fontSize="8">PVC 3&quot;</text>
            {/* Breaker box */}
            <rect x="108" y="122" width="32" height="44" rx="2" fill="#F1F5F9" stroke="#334155" strokeWidth="1.5" />
            <text x="124" y="176" textAnchor="middle" fill="#475569" fontSize="7.8">Centro carga</text>
            {/* Base bar */}
            <rect x="80" y="220" width="230" height="10" fill="#334155" />
            {/* Wheels */}
            <circle cx="96" cy="239" r="9" fill="#1E293B" />
            <circle cx="294" cy="239" r="9" fill="#1E293B" />
            {/* Front width dim */}
            <line x1="85" y1="262" x2="305" y2="262" stroke="#0284C7" strokeWidth="1.5" />
            <text x="195" y="257" textAnchor="middle" fill="#0369A1" fontSize="10" fontWeight="700" fontFamily="monospace">150 cm</text>
            {/* Height dim */}
            <line x1="56" y1="48" x2="56" y2="248" stroke="#0284C7" strokeWidth="1.5" />
            <text x="48" y="152" textAnchor="middle" fill="#0369A1" fontSize="10" fontWeight="700" fontFamily="monospace" transform="rotate(-90 48 152)">205 cm</text>
            {/* Evap height dim */}
            <line x1="322" y1="72" x2="322" y2="248" stroke="#475569" strokeWidth="1" strokeDasharray="3 2" />
            <text x="331" y="162" fill="#334155" fontSize="8.5" fontFamily="monospace">175 cm</text>

            {/* Divider */}
            <line x1="395" y1="20" x2="395" y2="262" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="4 4" />

            {/* SIDE VIEW */}
            <text x="575" y="26" textAnchor="middle" fill="#0B243E" fontSize="11.5" fontWeight="700">
              Vista lateral (perfil en A)
            </text>
            {/* Center vertical post */}
            <rect x="570" y="48" width="12" height="175" fill="#334155" />
            {/* Diagonal braces */}
            <line x1="572" y1="72" x2="488" y2="222" stroke="#334155" strokeWidth="5" />
            <line x1="580" y1="72" x2="664" y2="222" stroke="#334155" strokeWidth="5" />
            {/* Base */}
            <rect x="476" y="220" width="200" height="10" fill="#334155" />
            {/* Wheels */}
            <circle cx="494" cy="239" r="9" fill="#1E293B" />
            <circle cx="658" cy="239" r="9" fill="#1E293B" />
            {/* Evaporator (front left) */}
            <rect x="542" y="72" width="26" height="32" rx="3" fill="#F0F9FF" stroke="#0284C7" strokeWidth="2" />
            <text x="515" y="86" textAnchor="end" fill="#0369A1" fontSize="8.5" fontWeight="600">Evaporador</text>
            {/* Condenser shelf (rear right, low center of gravity) */}
            <rect x="582" y="182" width="76" height="7" fill="#0B243E" />
            <rect x="590" y="128" width="60" height="52" rx="3" fill="#F1F5F9" stroke="#0F172A" strokeWidth="2" />
            <text x="620" y="156" textAnchor="middle" fill="#0F172A" fontSize="8" fontWeight="600">Condensador</text>
            <text x="620" y="167" textAnchor="middle" fill="#475569" fontSize="7.5">30–55 kg</text>
            {/* Side base depth dim */}
            <line x1="476" y1="262" x2="676" y2="262" stroke="#0284C7" strokeWidth="1.5" />
            <text x="576" y="257" textAnchor="middle" fill="#0369A1" fontSize="10" fontWeight="700" fontFamily="monospace">110 cm (base)</text>
            {/* Shelf height dim */}
            <line x1="696" y1="186" x2="696" y2="248" stroke="#059669" strokeWidth="1.5" />
            <text x="703" y="221" fill="#047857" fontSize="8.8" fontWeight="700" fontFamily="monospace">35 cm</text>
            <text x="688" y="148" fill="#475569" fontSize="8">Centro de</text>
            <text x="688" y="159" fill="#475569" fontSize="8">gravedad bajo</text>
          </svg>
        </div>

        {/* Bill of Materials Table */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-[#0B243E]">
            Lista de materiales (BOM) por banco
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead className="bg-[#0B243E] text-white text-xs">
                <tr>
                  <th className="px-4 py-2.5 font-semibold whitespace-nowrap">Material</th>
                  <th className="px-4 py-2.5 font-semibold">Especificación / medida</th>
                  <th className="px-4 py-2.5 font-semibold whitespace-nowrap">Cantidad</th>
                  <th className="px-4 py-2.5 font-semibold">Función en el banco</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {TRAINING_STAND_PLAN.bom.map((row, idx) => (
                  <tr key={row.item} className={idx % 2 === 1 ? 'bg-slate-50/70' : ''}>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{row.item}</td>
                    <td className="px-4 py-2.5 text-slate-700">{row.spec}</td>
                    <td className="px-4 py-2.5 font-mono text-slate-900 tabular-nums whitespace-nowrap">{row.quantity}</td>
                    <td className="px-4 py-2.5 text-slate-600">{row.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Fabrication Steps & Tools */}
        <div className="grid lg:grid-cols-[1.35fr_0.9fr] gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#0B243E] flex items-center gap-2">
              <Wrench className="w-4 h-4 text-sky-700" aria-hidden="true" />
              Secuencia de fabricación (7 pasos)
            </h3>
            <ol className="space-y-3 text-sm text-slate-700">
              {TRAINING_STAND_PLAN.buildSteps.map((st) => (
                <li key={st.step} className="flex items-start gap-3">
                  <span className="font-mono text-xs font-bold text-[#0B243E] bg-slate-100 border border-slate-200 rounded px-2 py-0.5 tabular-nums shrink-0 mt-0.5">
                    {st.step}
                  </span>
                  <div className="leading-relaxed">
                    <strong className="text-[#0B243E]">{st.title}:</strong> {st.detail}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#0B243E]">
                Herramienta de armado recomendada
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {TRAINING_STAND_PLAN.tools.map((tool, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono text-xs text-slate-400 mt-1">—</span>
                    <span>{tool}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-50/90 p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-amber-950 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-700" aria-hidden="true" />
                Reglas de seguridad del banco
              </h3>
              <ul className="space-y-1.5 text-xs text-amber-950 leading-relaxed">
                {TRAINING_STAND_PLAN.safetyRules.map((rule, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono text-amber-700 shrink-0">—</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
