import React from 'react';
import {
  Award,
  BookOpen,
  Clock,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import type {
  CampusConfig,
  FamilyValueItem,
  ModalityItem,
} from '../campusConfig';

interface ModalitiesAndValuesProps {
  campus: CampusConfig;
  onSelectModality: (modality: ModalityItem) => void;
}

const ValueIcon: React.FC<{ icon: FamilyValueItem['icon']; className: string }> = ({
  icon,
  className,
}) => {
  switch (icon) {
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'graduation':
      return <GraduationCap className={className} />;
    case 'award':
      return <Award className={className} />;
  }
};

export const ModalitiesAndValues: React.FC<ModalitiesAndValuesProps> = ({
  campus,
  onSelectModality,
}) => {
  const { theme } = campus;

  return (
    <>
      {/* Trust Callout Banner 1: 90% Female Faculty */}
      <section className={`${theme.calloutSectionBg} py-6 sm:py-8`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className={`rounded-xl border ${theme.calloutCard} px-6 py-5 sm:py-6 text-center shadow-xs`}>
            <p className={`text-base sm:text-xl font-bold ${theme.primaryText} text-balance`}>
              Para su mayor confianza, nuestro personal docente es 90% femenino.
            </p>
          </div>
        </div>
      </section>

      {/* Section: Una preparación que se adapta a ti (3 Modalities) */}
      <section id="modalidades" className={`${theme.modalitiesSectionBg} py-12 sm:py-16`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className={`text-2xl sm:text-3xl font-bold ${theme.primaryText} tracking-tight text-balance`}>
              Una preparación que se adapta a ti
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600">
              Elige la modalidad y el ritmo que mejor se ajusten a tus objetivos.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {campus.modalities.map((modality) => (
              <article
                key={modality.id}
                className="group rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10.5] w-full overflow-hidden bg-slate-100">
                  <img
                    src={modality.image}
                    alt={modality.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className={`text-lg font-bold ${theme.primaryText}`}>
                      {modality.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {modality.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      {modality.id === 'dos-anos' ? 'Incorporación SEP' : 'Inscripciones abiertas'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectModality(modality)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${theme.secondaryText} hover:text-amber-600 transition-colors cursor-pointer whitespace-nowrap`}
                    >
                      <span>Ver detalles</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section: Lo que más valoran las familias (6 Value Pillars) */}
      <section className={`${theme.valuesSectionBg} py-14 sm:py-18 border-y`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className={`text-2xl sm:text-3xl font-bold ${theme.primaryText} tracking-tight text-balance`}>
              Lo que más valoran las familias
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600">
              Formación, seguimiento y tranquilidad durante el bachillerato
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campus.familyValues.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl bg-white border ${theme.valueCardBorder} p-6 shadow-xs flex flex-col justify-between`}
              >
                <div>
                  <div className={`w-10 h-10 rounded-xl border ${theme.valueIconWrap} flex items-center justify-center mb-4`}>
                    <ValueIcon icon={item.icon} className={`w-5 h-5 ${theme.secondaryText}`} />
                  </div>
                  <h3 className={`text-base sm:text-lg font-bold ${theme.primaryText}`}>
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100">
                  <span className="text-xs font-semibold text-amber-700">
                    {item.highlight}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Callout Banner 2: Job-ready Technical Specialties */}
      <section className={`${theme.calloutSectionBg} py-8 sm:py-10`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className={`rounded-xl border ${theme.calloutCard} px-6 py-5 sm:py-6 text-center shadow-xs`}>
            <p className={`text-base sm:text-xl font-bold ${theme.primaryText} leading-snug text-balance`}>
              Preparamos a tus hijos para que puedan trabajar, enseñándoles especialidades u oficios de gran demanda laboral.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};
