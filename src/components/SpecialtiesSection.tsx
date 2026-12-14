import React from 'react';
import { Check, Info } from 'lucide-react';
import type { CampusConfig, SpecialtyItem } from '../campusConfig';

interface SpecialtiesSectionProps {
  campus: CampusConfig;
  selectedSpecialtyIds: string[];
  onToggleSpecialty: (id: string) => void;
  onInspectSpecialty: (specialty: SpecialtyItem) => void;
  onProceedWithSelection: () => void;
}

export const SpecialtiesSection: React.FC<SpecialtiesSectionProps> = ({
  campus,
  selectedSpecialtyIds,
  onToggleSpecialty,
  onInspectSpecialty,
  onProceedWithSelection,
}) => {
  const { theme } = campus;

  return (
    <section
      id="especialidades"
      className={`relative overflow-hidden ${theme.specialtiesSectionBg} py-16 sm:py-20 border-y`}
    >
      {theme.specialtiesDotPattern && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45 bg-[radial-gradient(#124538_0.85px,transparent_0.85px)] [background-size:26px_26px]"
        />
      )}
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className={`text-2xl sm:text-3xl font-bold ${theme.primaryText} tracking-tight text-balance`}>
            Nuestras especialidades técnicas
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600">
            Desarrolla habilidades útiles para tu futuro.
          </p>
        </div>

        {/* Interactive Specialty Picker Bar */}
        <div className={`mt-8 rounded-xl bg-white/95 border ${theme.specialtiesPickerBorder} px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-xs`}>
          <div className="text-xs sm:text-sm text-slate-700">
            <span className={`font-semibold ${theme.primaryText}`}>
              Arma tu ruta de especialidades:
            </span>{' '}
            {campus.specialtiesCountLabel} ({selectedSpecialtyIds.length}/4 seleccionadas)
          </div>
          {selectedSpecialtyIds.length > 0 && (
            <button
              type="button"
              onClick={onProceedWithSelection}
              className={`px-4 py-2 text-xs font-semibold ${theme.primaryText} bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer`}
            >
              Inscribirme con {selectedSpecialtyIds.length}{' '}
              {selectedSpecialtyIds.length === 1 ? 'especialidad' : 'especialidades'}
            </button>
          )}
        </div>

        {/* Technical Specialties Grid */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campus.specialties.map((specialty) => {
            const isSelected = selectedSpecialtyIds.includes(specialty.id);
            const isMaxReached = !isSelected && selectedSpecialtyIds.length >= 4;

            return (
              <article
                key={specialty.id}
                className={`group rounded-2xl bg-white p-4 shadow-xs border transition-all duration-200 flex flex-col justify-between ${
                  isSelected
                    ? 'border-amber-500 ring-2 ring-amber-400/40'
                    : `${theme.specialtiesCardBorder} hover:shadow-md`
                }`}
              >
                <div>
                  <div className="aspect-[16/8.2] w-full overflow-hidden rounded-xl bg-slate-100">
                    <img
                      src={specialty.image}
                      alt={specialty.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="pt-4 px-1">
                    <h3 className={`text-base sm:text-lg font-bold ${theme.primaryText}`}>
                      {specialty.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {specialty.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 px-1 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectSpecialty(specialty)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>Temario</span>
                  </button>

                  <button
                    type="button"
                    disabled={isMaxReached}
                    onClick={() => onToggleSpecialty(specialty.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      isSelected
                        ? `${theme.primaryBg} text-white`
                        : `bg-slate-100 ${theme.primaryText} hover:bg-amber-100`
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                    <span>{isSelected ? 'Seleccionada' : 'Elegir'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
