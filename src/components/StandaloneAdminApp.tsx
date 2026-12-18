import React, { useEffect, useState } from 'react';
import { ArrowLeft, MessageCircle, ShieldCheck } from 'lucide-react';
import {
  applyCampusOverride,
  CAMPUSES,
  DEFAULT_ADVISOR_CONTACTS,
  DEFAULT_PAYMENT_CONCEPTS,
  type AdvisorContact,
  type CampusId,
  type CampusOverridesMap,
  type PaymentConcept,
} from '../campusConfig';
import {
  fetchPublicAdvisors,
  fetchPublicCampusOverrides,
  fetchPublicPricing,
} from '../utils/controlEscolarFirebase';
import { ApplicantRegistrationSection } from './ApplicantRegistrationSection';

export const StandaloneAdminApp: React.FC = () => {
  const [campusId, setCampusId] = useState<CampusId>('saltillo');
  const [paymentConcepts, setPaymentConcepts] = useState<PaymentConcept[]>(
    DEFAULT_PAYMENT_CONCEPTS
  );
  const [advisors, setAdvisors] = useState<AdvisorContact[]>(DEFAULT_ADVISOR_CONTACTS);
  const [campusOverrides, setCampusOverrides] = useState<CampusOverridesMap>({});
  const [selectedSpecialtyIds, setSelectedSpecialtyIds] = useState<string[]>([]);

  useEffect(() => {
    fetchPublicPricing()
      .then((c) => {
        if (c && c.length > 0) setPaymentConcepts(c);
      })
      .catch(() => {});

    fetchPublicAdvisors()
      .then((list) => {
        if (list && list.length > 0) setAdvisors(list);
      })
      .catch(() => {});

    fetchPublicCampusOverrides()
      .then((ov) => {
        if (ov && Object.keys(ov).length > 0) setCampusOverrides(ov);
      })
      .catch(() => {});
  }, []);

  const campus = applyCampusOverride(CAMPUSES[campusId], campusOverrides[campusId]);

  const handleToggleSpecialty = (id: string) => {
    setSelectedSpecialtyIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-[#0B243E] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#0B243E] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold leading-tight truncate">
                Control Escolar · Panel Administrador
              </h1>
              <p className="text-[11px] text-sky-200 truncate">
                Sincronizado con Firebase · {campus.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-white/10">
              <button
                type="button"
                onClick={() => {
                  setCampusId('saltillo');
                  setSelectedSpecialtyIds([]);
                }}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  campusId === 'saltillo'
                    ? 'bg-amber-400 text-[#0B243E]'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                Saltillo
              </button>
              <button
                type="button"
                onClick={() => {
                  setCampusId('ramos-arizpe');
                  setSelectedSpecialtyIds([]);
                }}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  campusId === 'ramos-arizpe'
                    ? 'bg-amber-400 text-[#0B243E]'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                Ramos Arizpe
              </button>
            </div>

            <a
              href="/campanas/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Campañas</span>
            </a>

            <a
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Sitio</span>
            </a>
          </div>
        </div>
      </header>

      <main className="py-4">
        <ApplicantRegistrationSection
          campus={campus}
          selectedSpecialtyIds={selectedSpecialtyIds}
          onToggleSpecialty={handleToggleSpecialty}
          openAdminSignal={1}
          paymentConcepts={paymentConcepts}
          onPricingUpdated={setPaymentConcepts}
          advisors={advisors}
          onAdvisorsUpdated={setAdvisors}
          campusOverrides={campusOverrides}
          onCampusOverridesUpdated={setCampusOverrides}
        />
      </main>
    </div>
  );
};
