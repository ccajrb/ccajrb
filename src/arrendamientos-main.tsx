import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, Scale } from 'lucide-react';
import { ContratosArrendamientoApp } from './components/ContratosArrendamientoApp';
import { StandaloneErrorBoundary } from './components/StandaloneErrorBoundary';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StandaloneErrorBoundary title="Contratos de Arrendamiento">
      <div className="min-h-screen bg-slate-100 text-slate-900">
        <header className="bg-[#0B243E] text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#0B243E] flex items-center justify-center shrink-0">
                <Scale className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold leading-tight truncate">
                  Contratos de Arrendamiento · Módulo Independiente
                </h1>
                <p className="text-[11px] text-sky-200 truncate">
                  Locales Comerciales y Casas Habitación · Coahuila
                </p>
              </div>
            </div>

            <a
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Inicio</span>
            </a>
          </div>
        </header>
        <main className="py-4">
          <ContratosArrendamientoApp />
        </main>
      </div>
    </StandaloneErrorBoundary>
  </StrictMode>
);
