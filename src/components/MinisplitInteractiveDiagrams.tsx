import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Gauge,
  RotateCcw,
  ShieldCheck,
  Thermometer,
  Zap,
} from 'lucide-react';

interface InteractiveLabProps {
  moduleNumber: number;
}

const ElectricalWiringLab: React.FC = () => {
  const [btu, setBtu] = useState<'12k' | '18k' | '24k' | '36k'>('12k');
  const [voltage, setVoltage] = useState<115 | 220>(220);

  const effectiveVoltage: 115 | 220 = btu === '12k' ? voltage : 220;

  const specMap: Record<
    string,
    {
      watts: number;
      amp: string;
      awg: string;
      breaker: string;
      poles: string;
      supplyLabel: string;
    }
  > = {
    '12k-115': {
      watts: 1150,
      amp: '9.5 A',
      awg: '12 AWG THW-LS',
      breaker: '1 × 15 A (o 20 A)',
      poles: 'Monofásico (1F + N + T)',
      supplyLabel: 'L1 / N / Tierra (127 V~)',
    },
    '12k-220': {
      watts: 1120,
      amp: '5.2 A',
      awg: '12 AWG THW-LS',
      breaker: '2 × 15 A',
      poles: 'Bifásico (2F + T)',
      supplyLabel: 'L1 / L2 / Tierra (220 V~)',
    },
    '18k-220': {
      watts: 1680,
      amp: '7.8 A',
      awg: '12 AWG THW-LS',
      breaker: '2 × 20 A',
      poles: 'Bifásico (2F + T)',
      supplyLabel: 'L1 / L2 / Tierra (220 V~)',
    },
    '24k-220': {
      watts: 2350,
      amp: '11.2 A',
      awg: '10 AWG THW-LS',
      breaker: '2 × 25 A',
      poles: 'Bifásico (2F + T)',
      supplyLabel: 'L1 / L2 / Tierra (220 V~)',
    },
    '36k-220': {
      watts: 3500,
      amp: '16.5 A',
      awg: '8 AWG THW-LS',
      breaker: '2 × 30 A',
      poles: 'Bifásico (2F + T)',
      supplyLabel: 'L1 / L2 / Tierra (220 V~)',
    },
  };

  const spec = specMap[`${btu}-${effectiveVoltage}`];

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#0B243E] flex items-center gap-2">
            <Zap className="w-4 h-4 text-sky-700" aria-hidden="true" />
            Práctica interactiva: selector de calibre, pastilla y diagrama
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Ajusta capacidad y voltaje para revisar el circuito derivado recomendado bajo NOM-001-SEDE.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg" role="group" aria-label="Capacidad BTU">
            {(['12k', '18k', '24k', '36k'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setBtu(item);
                  if (item !== '12k') setVoltage(220);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  btu === item ? 'bg-[#0B243E] text-white' : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {item.replace('k', ',000 BTU')}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg" role="group" aria-label="Voltaje">
            <button
              type="button"
              disabled={btu !== '12k'}
              onClick={() => setVoltage(115)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                btu !== '12k'
                  ? 'text-slate-400 cursor-not-allowed'
                  : effectiveVoltage === 115
                  ? 'bg-sky-700 text-white cursor-pointer'
                  : 'text-slate-700 hover:bg-white/70 cursor-pointer'
              }`}
            >
              115 V
            </button>
            <button
              type="button"
              onClick={() => setVoltage(220)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                effectiveVoltage === 220
                  ? 'bg-sky-700 text-white'
                  : 'text-slate-700 hover:bg-white/70'
              }`}
            >
              220 V
            </button>
          </div>
        </div>
      </div>

      <div className="p-5 grid lg:grid-cols-[1.55fr_1fr] gap-5 items-center">
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 overflow-x-auto">
          <svg
            viewBox="0 0 640 210"
            className="w-full min-w-[460px] h-auto"
            role="img"
            aria-label="Diagrama esquemático de centro de carga, pastilla termomagnética, tierra física, evaporador y condensador"
          >
            {/* Centro de carga */}
            <rect x="18" y="34" width="128" height="142" rx="8" fill="#FFFFFF" stroke="#0B243E" strokeWidth="2" />
            <text x="82" y="54" textAnchor="middle" fill="#0B243E" fontSize="10.5" fontWeight="700">Centro de Carga</text>
            <rect x="34" y="68" width="96" height="58" rx="4" fill="#F1F5F9" stroke="#334155" strokeWidth="1.5" />
            <text x="82" y="92" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="600">{spec.breaker}</text>
            <text x="82" y="109" textAnchor="middle" fill="#475569" fontSize="9">{effectiveVoltage === 115 ? '1 Polo' : '2 Polos acopl.'}</text>
            {/* Ground bar */}
            <rect x="38" y="142" width="88" height="18" rx="3" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.5" />
            <text x="82" y="155" textAnchor="middle" fill="#166534" fontSize="9.5" fontWeight="600">Barra Tierra ⏚</text>

            {/* Lines to Evaporator/Condenser */}
            <line x1="130" y1="84" x2="290" y2="84" stroke="#0F172A" strokeWidth="3" />
            <line x1="130" y1="106" x2="290" y2="106" stroke={effectiveVoltage === 115 ? '#64748B' : '#DC2626'} strokeWidth="3" />
            <line x1="126" y1="151" x2="290" y2="151" stroke="#15803D" strokeWidth="2.5" strokeDasharray="6 3" />
            <text x="210" y="76" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="600">L1 (Fase)</text>
            <text x="210" y="122" textAnchor="middle" fill={effectiveVoltage === 115 ? '#475569' : '#B91C1C'} fontSize="9.5" fontWeight="600">
              {effectiveVoltage === 115 ? 'N (Neutro)' : 'L2 (Fase 2)'}
            </text>
            <text x="210" y="167" textAnchor="middle" fill="#15803D" fontSize="9" fontWeight="600">Tierra física (Verde)</text>

            {/* Condensador */}
            <rect x="290" y="34" width="150" height="142" rx="8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
            <text x="365" y="54" textAnchor="middle" fill="#0B243E" fontSize="10.5" fontWeight="700">Condensador (Ext.)</text>
            <rect x="306" y="70" width="118" height="90" rx="4" fill="#F0F9FF" stroke="#0284C7" strokeWidth="1" />
            <text x="365" y="90" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontFamily="monospace">1 / L1   2 / {effectiveVoltage === 115 ? 'N' : 'L2'}</text>
            <text x="365" y="114" textAnchor="middle" fill="#0369A1" fontSize="9.5" fontFamily="monospace">3 / S (Comunic.)</text>
            <text x="365" y="138" textAnchor="middle" fill="#15803D" fontSize="9.5" fontFamily="monospace">⏚  Tierra física</text>

            {/* Interconnect lines */}
            <line x1="440" y1="84" x2="500" y2="84" stroke="#0F172A" strokeWidth="2.5" />
            <line x1="440" y1="104" x2="500" y2="104" stroke={effectiveVoltage === 115 ? '#64748B' : '#DC2626'} strokeWidth="2.5" />
            <line x1="440" y1="124" x2="500" y2="124" stroke="#0284C7" strokeWidth="2.5" />
            <line x1="440" y1="150" x2="500" y2="150" stroke="#15803D" strokeWidth="2.2" strokeDasharray="5 3" />

            {/* Evaporador */}
            <rect x="500" y="48" width="122" height="118" rx="8" fill="#FFFFFF" stroke="#0B243E" strokeWidth="2" />
            <text x="561" y="70" textAnchor="middle" fill="#0B243E" fontSize="10.5" fontWeight="700">Evaporador</text>
            <text x="561" y="85" textAnchor="middle" fill="#475569" fontSize="9">(Interior)</text>
            <text x="561" y="112" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontFamily="monospace">1 · 2 · 3 · ⏚</text>
            <text x="561" y="134" textAnchor="middle" fill="#64748B" fontSize="8.5">Tarjeta control</text>
            <text x="561" y="148" textAnchor="middle" fill="#64748B" fontSize="8.5">y turbina</text>
          </svg>
        </div>

        <dl className="divide-y divide-slate-200 text-sm">
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-slate-600">Alimentación</dt>
            <dd className="font-medium text-slate-900 text-right">{spec.poles}</dd>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-slate-600">Potencia aproximada</dt>
            <dd className="font-mono font-semibold text-slate-900 tabular-nums">{spec.watts.toLocaleString('es-MX')} W</dd>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-slate-600">Corriente nominal</dt>
            <dd className="font-mono font-semibold text-sky-800 tabular-nums">{spec.amp}</dd>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-slate-600">Calibre mínimo cobre</dt>
            <dd className="font-mono font-semibold text-slate-900 tabular-nums">{spec.awg}</dd>
          </div>
          <div className="py-2.5 flex justify-between gap-3">
            <dt className="text-slate-600">Pastilla recomendada</dt>
            <dd className="font-mono font-semibold text-[#0B243E] tabular-nums">{spec.breaker}</dd>
          </div>
          <p className="pt-3 text-xs text-slate-500 leading-relaxed">
            Referencia docente; confirma siempre la corriente máxima (MCA/MOCP) en la placa del fabricante. Para distancias mayores a 15 m, sube un calibre.
          </p>
        </dl>
      </div>
    </div>
  );
};

const SafetyChecklistLab: React.FC = () => {
  const items = [
    { id: 'epp', group: 'Eléctrica', label: 'Casco dieléctrico, gafas laterales, guantes aislados y calzado dieléctrico puestos' },
    { id: 'loto', group: 'Eléctrica', label: 'Pastilla desconectada, bloqueada y etiquetada (NO ENERGIZAR)' },
    { id: 'novolt', group: 'Eléctrica', label: 'Ausencia de voltaje verificada con multímetro en L1, L2, N y Tierra' },
    { id: 'short', group: 'Eléctrica', label: 'Revisión de cortocircuitos y aislamiento de cables en el paso de muro' },
    { id: 'wall', group: 'Física', label: 'Detector de metales/voltaje pasado antes de perforar muro (sin tubería oculta)' },
    { id: 'ladder', group: 'Física', label: 'Escalera de fibra de vidrio estable y arnés anclado (> 1.80 m)' },
    { id: 'cones', group: 'Física', label: 'Área inferior delimitada con conos y pisos protegidos con lona' },
  ];

  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const completedCount = items.filter((i) => checked[i.id]).length;
  const allReady = completedCount === items.length;

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#0B243E] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            Práctica interactiva: lista pre-operativa de seguridad (EPP y NOM)
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Marca cada verificación antes de perforar o energizar durante las prácticas de taller.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className={`font-semibold ${allReady ? 'text-emerald-700' : 'text-amber-700'}`}>
            {allReady ? 'AUTORIZADO PARA OPERAR' : `PENDIENTE (${completedCount}/${items.length})`}
          </span>
          <button
            type="button"
            onClick={() => setChecked({})}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar
          </button>
        </div>
      </div>

      <div className="p-5 grid md:grid-cols-2 gap-3">
        {items.map((item) => {
          const isDone = Boolean(checked[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
              className={`text-left flex items-start gap-3 p-3.5 rounded-lg border transition-colors cursor-pointer ${
                isDone
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  Seguridad {item.group.toLowerCase()} · {isDone ? 'Verificado' : 'Sin revisar'}
                </p>
                <p className="text-sm text-slate-900 mt-0.5 leading-snug">{item.label}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const ManifoldGaugeLab: React.FC = () => {
  const [gas, setGas] = useState<'R22' | 'R410A' | 'R32'>('R410A');
  const [condition, setCondition] = useState<'normal' | 'baja' | 'alta' | 'vacio'>('normal');

  const readings: Record<
    'R22' | 'R410A' | 'R32',
    Record<
      'normal' | 'baja' | 'alta' | 'vacio',
      { psi: string; needleAngle: number; ampNote: string; status: string; diagnosis: string; deltaT: string }
    >
  > = {
    R22: {
      normal: { psi: '65 PSI', needleAngle: -20, ampNote: 'Nominal de placa', status: 'NORMAL', diagnosis: 'Presión de succión y sobrecalentamiento estables en modo frío.', deltaT: '9 – 11 °C' },
      baja: { psi: '35 PSI', needleAngle: -75, ampNote: 'Por debajo de placa', status: 'ALERTA: BAJA CARGA', diagnosis: 'Posible fuga de refrigerante, válvula semicerrada o evaporador congelado.', deltaT: '4 – 6 °C' },
      alta: { psi: '95 PSI', needleAngle: 35, ampNote: 'Elevado sobre placa', status: 'ALERTA: SOBRECARGA / CALOR', diagnosis: 'Condensador sucio, exceso de refrigerante o ventilador exterior lento.', deltaT: '6 – 8 °C' },
      vacio: { psi: '-30 inHg', needleAngle: -120, ampNote: 'Equipo apagado', status: 'VACÍO / EVACUACIÓN', diagnosis: 'Verificar ≤ 500 micrones con vacuómetro digital antes de liberar gas.', deltaT: 'N/A' },
    },
    R410A: {
      normal: { psi: '125 PSI', needleAngle: 15, ampNote: 'Nominal de placa', status: 'NORMAL', diagnosis: 'Rango esperado en operación frío con evaporador y condensador limpios.', deltaT: '9 – 12 °C' },
      baja: { psi: '75 PSI', needleAngle: -50, ampNote: 'Por debajo de placa', status: 'ALERTA: BAJA CARGA', diagnosis: 'Buscar fuga en tuercas flare con nitrógeno/espuma antes de recargar en líquido.', deltaT: '4 – 6 °C' },
      alta: { psi: '170 PSI', needleAngle: 85, ampNote: 'Elevado sobre placa', status: 'ALERTA: ALTA PRESIÓN', diagnosis: 'Revisar limpieza del serpentín exterior, exceso de carga o aire no condensable.', deltaT: '5 – 7 °C' },
      vacio: { psi: '-30 inHg', needleAngle: -120, ampNote: 'Equipo apagado', status: 'VACÍO / EVACUACIÓN', diagnosis: 'Confirmar ausencia de humedad y aire con vacuómetro digital (≤ 500 µm).', deltaT: 'N/A' },
    },
    R32: {
      normal: { psi: '130 PSI', needleAngle: 22, ampNote: 'Nominal de placa', status: 'NORMAL', diagnosis: 'Operación óptima R32 (clase A2L: evitar chispas o flamas cercanas).', deltaT: '9 – 12 °C' },
      baja: { psi: '80 PSI', needleAngle: -45, ampNote: 'Por debajo de placa', status: 'ALERTA: BAJA CARGA', diagnosis: 'Detener equipo, ubicar fuga con detector compatible A2L y corregir unión.', deltaT: '4 – 6 °C' },
      alta: { psi: '178 PSI', needleAngle: 92, ampNote: 'Elevado sobre placa', status: 'ALERTA: ALTA PRESIÓN', diagnosis: 'Verificar descarga libre del condensador, ambiente muy cálido o sobrecarga.', deltaT: '5 – 7 °C' },
      vacio: { psi: '-30 inHg', needleAngle: -120, ampNote: 'Equipo apagado', status: 'VACÍO / EVACUACIÓN', diagnosis: 'Utilizar bomba de vacío segura para A2L y alcanzar ≤ 500 micrones.', deltaT: 'N/A' },
    },
  };

  const r = readings[gas][condition];
  const isNormal = condition === 'normal';
  const isAlert = condition === 'baja' || condition === 'alta';

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#0B243E] flex items-center gap-2">
            <Gauge className="w-4 h-4 text-sky-700" aria-hidden="true" />
            Práctica interactiva: lectura de manómetro de baja (succión)
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Compara lecturas típicas en modo frío por refrigerante y condición de operación.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(['R22', 'R410A', 'R32'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGas(g)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                  gas === g ? 'bg-[#0B243E] text-white' : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {([
              ['normal', 'Normal'],
              ['baja', 'Baja carga'],
              ['alta', 'Alta presión'],
              ['vacio', 'Vacío'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCondition(key)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                  condition === key ? 'bg-sky-700 text-white' : 'text-slate-700 hover:bg-white/70'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-5 grid md:grid-cols-[240px_1fr] gap-6 items-center">
        <div className="mx-auto">
          <svg viewBox="0 0 220 220" className="w-52 h-52" role="img" aria-label={`Manómetro marcando ${r.psi}`}>
            <circle cx="110" cy="110" r="98" fill="#0284C7" />
            <circle cx="110" cy="110" r="88" fill="#FFFFFF" stroke="#0B243E" strokeWidth="2.5" />
            {/* Arc bands */}
            <path d="M 48 158 A 78 78 0 0 1 60 58" fill="none" stroke="#94A3B8" strokeWidth="8" strokeLinecap="round" />
            <path d="M 62 55 A 78 78 0 0 1 158 55" fill="none" stroke="#059669" strokeWidth="8" strokeLinecap="round" />
            <path d="M 160 58 A 78 78 0 0 1 172 158" fill="none" stroke="#DC2626" strokeWidth="8" strokeLinecap="round" />
            <text x="110" y="72" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600">{gas}</text>
            <text x="110" y="160" textAnchor="middle" fill="#0B243E" fontSize="16" fontWeight="700" fontFamily="monospace">{r.psi}</text>
            <text x="110" y="176" textAnchor="middle" fill="#64748B" fontSize="9.5">Baja / Succión</text>
            <g transform={`rotate(${r.needleAngle} 110 110)`} style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}>
              <line x1="110" y1="116" x2="110" y2="42" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
            </g>
            <circle cx="110" cy="110" r="8" fill="#0B243E" />
            <circle cx="110" cy="110" r="3.5" fill="#FFFFFF" />
          </svg>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {isAlert ? (
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className={`w-4 h-4 shrink-0 ${isNormal ? 'text-emerald-700' : 'text-sky-700'}`} aria-hidden="true" />
            )}
            <span className={`text-sm font-semibold ${isAlert ? 'text-amber-800' : isNormal ? 'text-emerald-800' : 'text-sky-800'}`}>
              {r.status}
            </span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">{r.diagnosis}</p>
          <div className="grid sm:grid-cols-3 gap-4 pt-3 border-t border-slate-200 text-sm">
            <div>
              <p className="text-xs text-slate-500">Presión succión</p>
              <p className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">{r.psi}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Pinza amperimétrica</p>
              <p className="font-medium text-slate-900 mt-0.5">{r.ampNote}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Salto térmico (ΔT)</p>
              <p className="font-mono font-semibold text-slate-900 tabular-nums mt-0.5">{r.deltaT}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const RefrigerantCompareLab: React.FC = () => {
  const [selected, setSelected] = useState<'R22' | 'R410A' | 'R32'>('R32');
  const data = {
    R22: {
      name: 'R22 (Clorodifluorometano)',
      family: 'HCFC — En eliminación gradual (Protocolo de Montreal)',
      cylinderColor: 'Verde claro',
      swatchClass: 'bg-[#8DBFA6] border-[#5D9479]',
      odp: '0.055',
      gwp: '1,810',
      ashrae: 'A1 · No inflamable',
      oil: 'Aceite Mineral (MO)',
      port: '1/4" SAE',
      note: 'Equipos antiguos únicamente. No se recomienda en instalaciones nuevas ni se debe sustituir por R410A o R32.',
    },
    R410A: {
      name: 'R410A (Mezcla R32 / R125)',
      family: 'HFC — En reducción gradual (Enmienda de Kigali)',
      cylinderColor: 'Rosa pálido',
      swatchClass: 'bg-[#D79AA4] border-[#AE6A75]',
      odp: '0',
      gwp: '2,088',
      ashrae: 'A1 · No inflamable',
      oil: 'Poliol Éster (POE)',
      port: '5/16" SAE (1/2"-20 UNF)',
      note: 'Se carga SIEMPRE en fase líquida para mantener su mezcla 50/50. Presión ~1.6× mayor que R22.',
    },
    R32: {
      name: 'R32 (Difluorometano puro)',
      family: 'HFC de bajo GWP — Estándar actual de alta eficiencia',
      cylinderColor: 'Azul grisáceo / franja roja A2L',
      swatchClass: 'bg-[#94B0C2] border-[#5F7E91]',
      odp: '0',
      gwp: '675',
      ashrae: 'A2L · Ligeramente inflamable',
      oil: 'Poliol Éster (POE)',
      port: '5/16" SAE (1/2"-20 UNF)',
      note: 'Reduce 68% el impacto climático frente a R410A. Exige ventilación y cero chispas/flamas durante servicio.',
    },
  }[selected];

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#0B243E] flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-sky-700" aria-hidden="true" />
            Práctica interactiva: ficha de refrigerantes y cilindros
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Lee siempre la etiqueta oficial impresa; el color es solo referencia complementaria.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(['R22', 'R410A', 'R32'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelected(g)}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                selected === g ? 'bg-[#0B243E] text-white' : 'text-slate-700 hover:bg-white/70'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>
      <div className="p-5 grid md:grid-cols-[120px_1fr] gap-5 items-center">
        <div className="flex flex-col items-center gap-2">
          <div className={`w-16 h-24 rounded-t-2xl rounded-b-md border-2 ${data.swatchClass} flex items-center justify-center relative`}>
            <div className="w-7 h-3 bg-amber-600 rounded-t-sm absolute -top-3 border border-amber-800" />
            <span className="font-mono text-xs font-bold text-slate-900">{selected}</span>
          </div>
          <span className="text-xs text-slate-600 text-center leading-tight">{data.cylinderColor}</span>
        </div>
        <div className="space-y-3">
          <div>
            <p className="text-base font-semibold text-[#0B243E]">{data.name}</p>
            <p className="text-xs text-slate-600">{data.family}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200 text-xs">
            <div>
              <span className="text-slate-500 block">ODP (ozono)</span>
              <span className="font-mono font-semibold text-slate-900 text-sm tabular-nums">{data.odp}</span>
            </div>
            <div>
              <span className="text-slate-500 block">GWP (clima)</span>
              <span className="font-mono font-semibold text-slate-900 text-sm tabular-nums">{data.gwp}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Clase ASHRAE</span>
              <span className="font-semibold text-slate-900 text-sm">{data.ashrae}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Puerto servicio</span>
              <span className="font-mono font-semibold text-slate-900 text-sm tabular-nums">{data.port}</span>
            </div>
          </div>
          <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 leading-relaxed">
            <strong>Aceite:</strong> {data.oil} · {data.note}
          </p>
        </div>
      </div>
    </div>
  );
};

const VacuumCurveLab: React.FC = () => {
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(2);
  const stages = [
    {
      label: 'Inicio (0 min)',
      microns: '628,000 µm',
      state: 'Aire atmosférico (Saltillo)',
      detail: 'Sistema abierto o recién conectado. Contiene nitrógeno, oxígeno y vapor de agua.',
      color: 'text-slate-700',
    },
    {
      label: 'Minuto 10',
      microns: '2,200 µm',
      state: 'Evacuando humedad',
      detail: 'La aguja analógica ya marca -30 inHg, pero aún queda agua evaporándose dentro del cobre.',
      color: 'text-amber-700',
    },
    {
      label: 'Minuto 25',
      microns: '380 µm',
      state: 'META ALCANZADA (≤ 500 µm)',
      detail: 'Vacío profundo exitoso. Cierra la válvula del manifold antes de apagar la bomba.',
      color: 'text-emerald-700',
    },
    {
      label: 'Prueba +15 min',
      microns: '430 µm estable',
      state: 'ESTANCO · LISTO PARA GAS',
      detail: 'Al aislar la bomba el valor se estabiliza bajo 500 µm: no hay fugas ni humedad libre.',
      color: 'text-sky-800',
    },
  ];
  const cur = stages[stage];

  const points = [
    { x: 50, y: 28, label: 'Atm.' },
    { x: 200, y: 108, label: '2,200' },
    { x: 375, y: 152, label: '380 µm' },
    { x: 540, y: 147, label: '430 µm' },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#0B243E]">
            Práctica interactiva: curva de vacío profundo en micrones (µmHg)
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Avanza por cada etapa para distinguir cuándo un sistema está realmente seco y hermético.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {stages.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setStage(idx as 0 | 1 | 2 | 3)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                stage === idx ? 'bg-[#0B243E] text-white' : 'text-slate-700 hover:bg-white/70'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 grid lg:grid-cols-[1.5fr_1fr] gap-5 items-center">
        <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-3">
          <svg viewBox="0 0 600 190" className="w-full h-auto" role="img" aria-label="Gráfica de descenso de presión en micrones durante vacío profundo">
            <line x1="40" y1="20" x2="40" y2="165" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="40" y1="165" x2="570" y2="165" stroke="#94A3B8" strokeWidth="1.5" />
            {/* 500 micron target threshold */}
            <line x1="40" y1="145" x2="570" y2="145" stroke="#059669" strokeWidth="1.5" strokeDasharray="6 4" />
            <text x="564" y="139" textAnchor="end" fill="#047857" fontSize="9.5" fontWeight="600">Límite profesional: 500 µm</text>
            {/* Curve */}
            <polyline
              fill="none"
              stroke="#0284C7"
              strokeWidth="3"
              strokeLinejoin="round"
              points="50,28 110,68 200,108 290,136 375,152 465,149 540,147"
            />
            {points.map((pt, i) => {
              const active = i === stage;
              return (
                <g key={pt.label}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={active ? 8 : 5}
                    fill={active ? '#0B243E' : '#FFFFFF'}
                    stroke="#0284C7"
                    strokeWidth="2.5"
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 12}
                    textAnchor="middle"
                    fill={active ? '#0B243E' : '#64748B'}
                    fontSize={active ? '11' : '9.5'}
                    fontWeight={active ? '700' : '500'}
                    fontFamily="monospace"
                  >
                    {pt.label}
                  </text>
                </g>
              );
            })}
            <text x="305" y="183" textAnchor="middle" fill="#64748B" fontSize="10">Tiempo de evacuación y prueba de estabilidad</text>
          </svg>
        </div>

        <div className="space-y-3">
          <p className="text-xs text-slate-500">Lectura digital en {cur.label}</p>
          <p className="font-mono text-2xl font-bold text-[#0B243E] tabular-nums">{cur.microns}</p>
          <p className={`text-sm font-semibold ${cur.color}`}>{cur.state}</p>
          <p className="text-sm text-slate-700 leading-relaxed">{cur.detail}</p>
        </div>
      </div>
    </div>
  );
};

const BtuCalculatorLab: React.FC = () => {
  const [lengthM, setLengthM] = useState(4);
  const [widthM, setWidthM] = useState(4);
  const [sunLoad, setSunLoad] = useState<'baja' | 'media' | 'alta'>('media');
  const [people, setPeople] = useState(2);

  const area = lengthM * widthM;
  const factor = sunLoad === 'baja' ? 560 : sunLoad === 'media' ? 640 : 750;
  const extraPeople = Math.max(0, people - 2) * 500;
  const totalBtu = Math.round(area * factor + extraPeople);

  const recommended =
    totalBtu <= 12500
      ? '12,000 BTU/h (1 Ton)'
      : totalBtu <= 18500
      ? '18,000 BTU/h (1.5 Ton)'
      : totalBtu <= 24800
      ? '24,000 BTU/h (2 Ton)'
      : '36,000 BTU/h (3 Ton)';

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/80">
        <h3 className="text-sm font-semibold text-[#0B243E]">
          Práctica interactiva: calculadora de capacidad BTU/h (referencia Saltillo)
        </h3>
        <p className="text-xs text-slate-600 mt-0.5">
          Ajusta dimensiones, exposición solar y ocupantes para estimar el equipo adecuado (altura estándar 2.6 m).
        </p>
      </div>
      <div className="p-5 grid lg:grid-cols-[1.2fr_1fr] gap-6 items-center">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="btu-len" className="font-medium text-slate-700">Largo del cuarto</label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{lengthM} m</span>
            </div>
            <input
              id="btu-len"
              type="range"
              min={2}
              max={9}
              step={0.5}
              value={lengthM}
              onChange={(e) => setLengthM(Number(e.target.value))}
              className="w-full accent-[#0B243E]"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="btu-wid" className="font-medium text-slate-700">Ancho del cuarto</label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{widthM} m</span>
            </div>
            <input
              id="btu-wid"
              type="range"
              min={2}
              max={8}
              step={0.5}
              value={widthM}
              onChange={(e) => setWidthM(Number(e.target.value))}
              className="w-full accent-[#0B243E]"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <label htmlFor="btu-ppl" className="font-medium text-slate-700">Personas habituales</label>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{people} personas</span>
            </div>
            <input
              id="btu-ppl"
              type="range"
              min={1}
              max={10}
              step={1}
              value={people}
              onChange={(e) => setPeople(Number(e.target.value))}
              className="w-full accent-[#0B243E]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-700">Exposición solar / techo:</span>
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              {([
                ['baja', 'Sombreado'],
                ['media', 'Moderado'],
                ['alta', 'Sol directo'],
              ] as const).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSunLoad(val)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                    sunLoad === val ? 'bg-[#0B243E] text-white' : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3 text-xs border-b border-slate-200 pb-3">
            <div>
              <span className="text-slate-500 block">Superficie</span>
              <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">{area.toFixed(1)} m²</span>
            </div>
            <div>
              <span className="text-slate-500 block">Carga estimada</span>
              <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                {totalBtu.toLocaleString('es-MX')} BTU/h
              </span>
            </div>
          </div>
          <div>
            <span className="text-xs text-slate-500 block">Equipo sugerido</span>
            <p className="text-lg font-bold text-[#0B243E] mt-0.5">{recommended}</p>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Distancias clave: <strong>15 cm</strong> libres al techo · pendiente desagüe <strong>1–2%</strong> · longitud mínima tubería <strong>3 m</strong> · descarga exterior libre <strong>60–100 cm</strong>.
          </p>
        </div>
      </div>
    </div>
  );
};

export const MinisplitInteractiveLab: React.FC<InteractiveLabProps> = ({ moduleNumber }) => {
  switch (moduleNumber) {
    case 1:
      return <ElectricalWiringLab />;
    case 2:
      return <SafetyChecklistLab />;
    case 3:
      return <ManifoldGaugeLab />;
    case 4:
      return <RefrigerantCompareLab />;
    case 5:
      return <VacuumCurveLab />;
    case 6:
      return <BtuCalculatorLab />;
    default:
      return null;
  }
};
