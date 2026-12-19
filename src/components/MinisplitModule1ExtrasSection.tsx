import React from 'react';
import { ShieldAlert, Zap } from 'lucide-react';
import {
  ELECTRICAL_SAFETY_GOLDEN_RULES,
  ELECTRICAL_SAFETY_WORKSHOP_RULES,
  ELECTRICAL_WIRE_COLORS,
  RESIDENTIAL_BOARD_INFO,
} from '../data/minisplitModule1ExtrasData';

export const MinisplitModule1ExtrasSection: React.FC = () => {
  return (
    <div className="space-y-10">
      {/* ==================== REGLAS DE SEGURIDAD ELÉCTRICA ==================== */}
      <section
        id="seguridad-electrica"
        className="rounded-xl border border-amber-300 bg-white overflow-hidden scroll-mt-24"
      >
        <div className="bg-amber-50/90 border-b border-amber-200 px-5 sm:px-6 py-4 flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900">
              <ShieldAlert className="w-4 h-4 text-amber-700" aria-hidden="true" />
              Lectura obligatoria antes de cualquier práctica · Módulo 1
            </p>
            <h2
              style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
              className="text-xl sm:text-2xl font-bold text-[#0B243E]"
            >
              Reglas de seguridad eléctrica
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Toda práctica con foco, ventilador, tablero domiciliario o equipo minisplit exige cumplir estas diez reglas sin excepción para evitar choque eléctrico, arco o cortocircuito.
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-amber-900 tabular-nums whitespace-nowrap shrink-0">
            NOM-001-SEDE · NOM-017-STPS
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* 5 Reglas de oro */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#0B243E] pb-2 border-b border-slate-200">
                Las 5 reglas de oro antes de intervenir
              </h3>
              <ol className="space-y-3">
                {ELECTRICAL_SAFETY_GOLDEN_RULES.map((rule) => (
                  <li key={rule.number} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-bold text-amber-900 bg-amber-100 border border-amber-200 rounded-md px-2 py-0.5 mt-0.5 tabular-nums shrink-0">
                      {rule.number}
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-[#0B243E] leading-snug">
                        {rule.title}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {rule.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* 5 Reglas de taller y EPP */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#0B243E] pb-2 border-b border-slate-200">
                Seguridad personal, herramienta y taller
              </h3>
              <ol className="space-y-3">
                {ELECTRICAL_SAFETY_WORKSHOP_RULES.map((rule) => (
                  <li key={rule.number} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-bold text-[#0B243E] bg-slate-100 border border-slate-200 rounded-md px-2 py-0.5 mt-0.5 tabular-nums shrink-0">
                      {rule.number}
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-[#0B243E] leading-snug">
                        {rule.title}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {rule.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Color code reminder */}
          <div className="pt-4 border-t border-slate-200">
            <p className="text-xs font-semibold text-[#0B243E] mb-3">
              Código básico de colores de conductores (instalación residencial)
            </p>
            <div className="grid sm:grid-cols-3 gap-3">
              {ELECTRICAL_WIRE_COLORS.map((item) => (
                <div
                  key={item.role}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 space-y-1"
                >
                  <p className="text-sm font-bold text-[#0B243E]">{item.role}</p>
                  <p className="text-xs font-mono font-medium text-sky-800">{item.colors}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.rule}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== TABLERO DE INSTALACIÓN ELÉCTRICA DOMICILIARIA ==================== */}
      <section
        id="tablero-domiciliario"
        className="rounded-xl border border-slate-200 bg-white overflow-hidden scroll-mt-24"
      >
        <div className="px-5 sm:px-6 pt-5 sm:pt-6 pb-4 space-y-1.5 border-b border-slate-200">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-800">
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            Práctica visual en aula · {RESIDENTIAL_BOARD_INFO.subtitle}
          </p>
          <h2
            style={{ fontFamily: '"Bricolage Grotesque", "Plus Jakarta Sans", sans-serif' }}
            className="text-xl sm:text-2xl font-bold text-[#0B243E]"
          >
            {RESIDENTIAL_BOARD_INFO.title}
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed max-w-[76ch]">
            {RESIDENTIAL_BOARD_INFO.summary}
          </p>
        </div>

        <figure className="bg-white border-b border-slate-200">
          <div className="aspect-[16/9] bg-white">
            <img
              src={RESIDENTIAL_BOARD_INFO.image}
              alt={RESIDENTIAL_BOARD_INFO.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain"
            />
          </div>
          <figcaption className="px-5 sm:px-6 py-3 text-xs text-slate-600 bg-slate-50 border-t border-slate-200">
            {RESIDENTIAL_BOARD_INFO.imageCaption}
          </figcaption>
        </figure>

        <div className="p-5 sm:p-6 space-y-3">
          <h3 className="text-sm font-bold text-[#0B243E]">
            Componentes visibles en el tablero domiciliario
          </h3>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead className="bg-[#0B243E] text-white">
                <tr>
                  <th className="px-4 py-2.5 font-semibold whitespace-nowrap">Componente</th>
                  <th className="px-4 py-2.5 font-semibold whitespace-nowrap">Especificación típica</th>
                  <th className="px-4 py-2.5 font-semibold">Función en la instalación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {RESIDENTIAL_BOARD_INFO.components.map((comp, idx) => (
                  <tr key={comp.label} className={idx % 2 === 1 ? 'bg-slate-50/70' : ''}>
                    <td className="px-4 py-2.5 font-semibold text-[#0B243E] whitespace-nowrap">
                      {comp.label}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-sky-900 whitespace-nowrap tabular-nums">
                      {comp.wireColorOrSpec}
                    </td>
                    <td className="px-4 py-2.5 text-slate-700 leading-relaxed">
                      {comp.functionText}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
