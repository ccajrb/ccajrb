import React, { useState } from 'react';
import { ArrowLeft, Building2, MessageCircle } from 'lucide-react';
import { CAMPUSES, type CampusId } from '../campusConfig';
import { WhatsAppCampaignModule } from './WhatsAppCampaignModule';

export const StandaloneCampaignsApp: React.FC = () => {
  const [campusId, setCampusId] = useState<CampusId>('saltillo');
  const campus = CAMPUSES[campusId];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      {/* Independent App Top Header */}
      <header className="bg-[#0B243E] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                Gestor de Campañas WhatsApp · Inscripciones
              </h1>
              <p className="text-xs text-sky-200">
                Aplicación independiente · Cola controlada por lotes y carga Excel / CSV / Celular (.vcf)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#07192C] border border-white/15 p-1">
              <Building2 className="w-3.5 h-3.5 text-amber-300 ml-2 shrink-0" />
              {(['saltillo', 'ramos-arizpe'] as const).map((cid) => {
                const active = campusId === cid;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => setCampusId(cid)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-amber-400 text-[#0B243E]'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {CAMPUSES[cid].label}
                  </button>
                );
              })}
            </div>

            <a
              href="../"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white text-[#0B243E] hover:bg-slate-100 text-xs font-bold transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ir al sitio escolar</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Campaign Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <WhatsAppCampaignModule campus={campus} localOnlyMode />
      </main>

      <footer className="py-4 text-center text-[11px] text-slate-500">
        Tus listas y estados de campaña se guardan en el almacenamiento local de este navegador (puedes respaldarlas en CSV en cualquier momento).
      </footer>
    </div>
  );
};
