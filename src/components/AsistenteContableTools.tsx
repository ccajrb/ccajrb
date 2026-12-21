import React, { useMemo, useState } from 'react';
import { Calculator, CheckCircle2, AlertTriangle, Plus, Trash2, Scale } from 'lucide-react';

type RegimenType = 'normal' | 'honorarios_pf_pm' | 'arrendamiento_pf_pm' | 'resico_pf_pm';

interface PolizaLine {
  id: string;
  cuenta: string;
  concepto: string;
  debe: string;
  haber: string;
}

const PRESET_POLIZAS: { label: string; desc: string; lines: Omit<PolizaLine, 'id'>[] }[] = [
  {
    label: 'Venta al contado + IVA',
    desc: 'Cobro de factura PUE por $10,000 + 16% IVA ($1,600)',
    lines: [
      { cuenta: '102.01 Bancos Nacionales', concepto: 'Depósito cliente PUE', debe: '11600', haber: '' },
      { cuenta: '401.01 Ventas 16%', concepto: 'Ingreso gravado', debe: '', haber: '10000' },
      { cuenta: '208.01 IVA Trasladado Cobrado', concepto: 'IVA 16% efectivo', debe: '', haber: '1600' },
    ],
  },
  {
    label: 'Compra a crédito + IVA',
    desc: 'Factura PPD de proveedor por $5,000 + IVA pendiente',
    lines: [
      { cuenta: '115.01 Inventarios / Almacén', concepto: 'Mercancía recibida', debe: '5000', haber: '' },
      { cuenta: '119.01 IVA Pendiente Acreditar', concepto: 'IVA factura PPD', debe: '800', haber: '' },
      { cuenta: '201.01 Proveedores Nacionales', concepto: 'Saldo por pagar 30 días', debe: '', haber: '5800' },
    ],
  },
  {
    label: 'Honorarios PF → PM',
    desc: 'Servicio profesional $10,000 con retención ISR 10% e IVA 2/3',
    lines: [
      { cuenta: '601.32 Servicios Profesionales', concepto: 'Gasto honorarios PF', debe: '10000', haber: '' },
      { cuenta: '118.01 IVA Acreditable Pagado', concepto: 'IVA 16% facturado', debe: '1600', haber: '' },
      { cuenta: '216.03 Retención ISR 10%', concepto: 'Por enterar al SAT', debe: '', haber: '1000' },
      { cuenta: '216.10 Retención IVA 2/3', concepto: 'Por enterar al SAT', debe: '', haber: '1066.67' },
      { cuenta: '102.01 Bancos Nacionales', concepto: 'Neto pagado por SPEI', debe: '', haber: '9533.33' },
    ],
  },
  {
    label: 'Nómina quincenal básica',
    desc: 'Provisión de sueldos $25,000 con retenciones ISR e IMSS',
    lines: [
      { cuenta: '601.01 Sueldos y Salarios', concepto: 'Percepción bruta quincena', debe: '25000', haber: '' },
      { cuenta: '216.01 Retención ISR Salarios', concepto: 'Impuesto retenido', debe: '', haber: '2850' },
      { cuenta: '216.11 Retención IMSS Obrera', concepto: 'Cuota trabajador', debe: '', haber: '650' },
      { cuenta: '210.01 Sueldos por Pagar', concepto: 'Neto a dispersar', debe: '', haber: '21500' },
    ],
  },
];

const fmt = (n: number) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);

export const AsistenteContableTools: React.FC = () => {
  // Tax calculator state
  const [mode, setMode] = useState<'subtotal' | 'total'>('subtotal');
  const [amountInput, setAmountInput] = useState('10000');
  const [regimen, setRegimen] = useState<RegimenType>('honorarios_pf_pm');

  // Double-entry simulator state
  const [lines, setLines] = useState<PolizaLine[]>(() =>
    PRESET_POLIZAS[0].lines.map((l, idx) => ({ ...l, id: `init-${idx}` }))
  );
  const [activePreset, setActivePreset] = useState(0);

  const taxResult = useMemo(() => {
    const raw = Math.max(0, Number.parseFloat(amountInput) || 0);
    const subtotal = mode === 'subtotal' ? raw : raw / 1.16;
    const ivaTrasladado = subtotal * 0.16;

    let retIsrRate = 0;
    let retIvaRate = 0;
    let label = 'Operación general (Sin retenciones)';

    if (regimen === 'honorarios_pf_pm') {
      retIsrRate = 0.1;
      retIvaRate = (0.16 * 2) / 3;
      label = 'Honorarios PF → PM (ISR 10% · IVA 2/3 partes)';
    } else if (regimen === 'arrendamiento_pf_pm') {
      retIsrRate = 0.1;
      retIvaRate = (0.16 * 2) / 3;
      label = 'Arrendamiento PF → PM (ISR 10% · IVA 2/3 partes)';
    } else if (regimen === 'resico_pf_pm') {
      retIsrRate = 0.0125;
      retIvaRate = (0.16 * 2) / 3;
      label = 'RESICO PF → PM (ISR 1.25% · IVA 2/3 partes si aplica)';
    }

    const retIsr = subtotal * retIsrRate;
    const retIva = subtotal * retIvaRate;
    const totalFactura = subtotal + ivaTrasladado;
    const netoPagar = totalFactura - retIsr - retIva;

    return { subtotal, ivaTrasladado, retIsr, retIva, totalFactura, netoPagar, label };
  }, [amountInput, mode, regimen]);

  const totals = useMemo(() => {
    const debe = lines.reduce((acc, l) => acc + (Number.parseFloat(l.debe) || 0), 0);
    const haber = lines.reduce((acc, l) => acc + (Number.parseFloat(l.haber) || 0), 0);
    const diff = Math.round((debe - haber) * 100) / 100;
    return { debe, haber, diff, balanced: Math.abs(diff) < 0.01 && (debe > 0 || haber > 0) };
  }, [lines]);

  const loadPreset = (idx: number) => {
    setActivePreset(idx);
    setLines(PRESET_POLIZAS[idx].lines.map((l, i) => ({ ...l, id: `p-${idx}-${i}-${Date.now()}` })));
  };

  const updateLine = (id: string, field: keyof Omit<PolizaLine, 'id'>, value: string) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, [field]: value } : l)));
  };

  const addLine = () => {
    setLines((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, cuenta: '', concepto: '', debe: '', haber: '' },
    ]);
  };

  const removeLine = (id: string) => {
    setLines((prev) => (prev.length > 2 ? prev.filter((l) => l.id !== id) : prev));
  };

  return (
    <div className="space-y-8">
      {/* Lab 1: IVA 16% & Retenciones */}
      <section className="rounded-2xl border border-[#D8E0DC] bg-white p-5 sm:p-7 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7ECE9] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F1] text-[#0F766E]">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#102A26]">
                Laboratorio 1 · Calculadora de IVA 16% y Retenciones PF → PM
              </h3>
              <p className="text-sm text-[#465A56]">
                Herramienta de aula para comprobar facturas PUE/PPD, honorarios, arrendamiento y RESICO (Módulos 1, 2 y 4).
              </p>
            </div>
          </div>
          <span className="rounded-lg bg-[#FEF3C7] px-3 py-1 font-mono text-[11px] font-bold text-[#92400E]">
            Uso Didáctico en Clase
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#465A56]">
                Base de captura
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMode('subtotal')}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    mode === 'subtotal'
                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                      : 'border-[#D8E0DC] bg-[#F7F6F2] text-[#102A26] hover:border-[#0F766E]'
                  }`}
                >
                  Tengo Subtotal (sin IVA)
                </button>
                <button
                  type="button"
                  onClick={() => setMode('total')}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    mode === 'total'
                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                      : 'border-[#D8E0DC] bg-[#F7F6F2] text-[#102A26] hover:border-[#0F766E]'
                  }`}
                >
                  Tengo Total (con IVA)
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#465A56]">
                Importe en MXN
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full rounded-xl border border-[#CBD5D0] bg-[#F7F6F2] px-4 py-2.5 font-mono text-base font-bold text-[#102A26] focus:border-[#0F766E] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#465A56]">
                Tipo de operación fiscal
              </label>
              <select
                value={regimen}
                onChange={(e) => setRegimen(e.target.value as RegimenType)}
                className="w-full rounded-xl border border-[#CBD5D0] bg-[#F7F6F2] px-3.5 py-2.5 text-sm font-semibold text-[#102A26] focus:border-[#0F766E] focus:bg-white focus:outline-none"
              >
                <option value="normal">Venta / Compra General (IVA 16%, sin retención)</option>
                <option value="honorarios_pf_pm">Honorarios PF → Persona Moral (ISR 10% · IVA 2/3)</option>
                <option value="arrendamiento_pf_pm">Arrendamiento PF → Persona Moral (ISR 10% · IVA 2/3)</option>
                <option value="resico_pf_pm">RESICO PF → Persona Moral (ISR 1.25% · IVA 2/3*)</option>
              </select>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#D8E0DC] bg-[#F7F6F2] p-5">
              <div className="mb-3 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                {taxResult.label}
              </div>
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between border-b border-[#E2E8E5] pb-2">
                  <span className="text-[#465A56]">Subtotal (Base gravable)</span>
                  <span className="font-mono font-bold tabular-nums text-[#102A26]">
                    {fmt(taxResult.subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-[#E2E8E5] pb-2">
                  <span className="text-[#465A56]">+ IVA Trasladado (16%)</span>
                  <span className="font-mono font-bold tabular-nums text-[#0F766E]">
                    {fmt(taxResult.ivaTrasladado)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-[#E2E8E5] pb-2">
                  <span className="text-[#465A56]">− Retención de ISR</span>
                  <span className="font-mono font-bold tabular-nums text-[#92400E]">
                    {fmt(taxResult.retIsr)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-[#E2E8E5] pb-2">
                  <span className="text-[#465A56]">− Retención de IVA (2/3 partes)</span>
                  <span className="font-mono font-bold tabular-nums text-[#92400E]">
                    {fmt(taxResult.retIva)}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-[#102A26] px-4 py-3 text-white">
                  <span className="font-bold">Total Neto a Pagar / Transferir</span>
                  <span className="font-mono text-xl font-extrabold tabular-nums text-[#99F6E4]">
                    {fmt(taxResult.netoPagar)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lab 2: Double-Entry Simulator */}
      <section className="rounded-2xl border border-[#D8E0DC] bg-white p-5 sm:p-7 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7ECE9] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#92400E]">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#102A26]">
                Laboratorio 2 · Simulador de Partida Doble (Póliza Contable)
              </h3>
              <p className="text-sm text-[#465A56]">
                Carga un caso de clase o captura tus propios cargos y abonos para verificar el equilibrio <strong>Debe = Haber</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={addLine}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#102A26] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0F766E] transition"
          >
            <Plus className="h-4 w-4" />
            Agregar renglón
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {PRESET_POLIZAS.map((preset, idx) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => loadPreset(idx)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                activePreset === idx
                  ? 'border-[#0F766E] bg-[#E6F4F1] text-[#0F766E]'
                  : 'border-[#D8E0DC] bg-[#F7F6F2] text-[#465A56] hover:text-[#102A26]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <p className="mt-2.5 text-xs text-[#465A56]">
          Caso activo: <strong className="text-[#102A26]">{PRESET_POLIZAS[activePreset]?.desc}</strong>
        </p>

        <div className="mt-4 overflow-x-auto rounded-xl border border-[#D8E0DC]">
          <table className="w-full min-w-[680px] border-collapse text-sm">
            <thead>
              <tr className="bg-[#102A26] text-left text-[11px] font-bold uppercase tracking-wider text-white">
                <th className="px-3 py-2.5">Cuenta Contable</th>
                <th className="px-3 py-2.5">Concepto</th>
                <th className="px-3 py-2.5 text-right w-36">Debe (Cargo)</th>
                <th className="px-3 py-2.5 text-right w-36">Haber (Abono)</th>
                <th className="px-2 py-2.5 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7ECE9] bg-white">
              {lines.map((line) => (
                <tr key={line.id}>
                  <td className="p-2">
                    <input
                      type="text"
                      value={line.cuenta}
                      onChange={(e) => updateLine(line.id, 'cuenta', e.target.value)}
                      placeholder="Ej. 102.01 Bancos"
                      className="w-full rounded-lg border border-transparent bg-[#F7F6F2] px-2.5 py-1.5 text-xs font-semibold text-[#102A26] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="text"
                      value={line.concepto}
                      onChange={(e) => updateLine(line.id, 'concepto', e.target.value)}
                      placeholder="Referencia del movimiento"
                      className="w-full rounded-lg border border-transparent bg-[#F7F6F2] px-2.5 py-1.5 text-xs text-[#465A56] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={line.debe}
                      onChange={(e) => updateLine(line.id, 'debe', e.target.value)}
                      placeholder="0.00"
                      className="w-full rounded-lg border border-transparent bg-[#F7F6F2] px-2.5 py-1.5 text-right font-mono text-xs font-bold tabular-nums text-[#102A26] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={line.haber}
                      onChange={(e) => updateLine(line.id, 'haber', e.target.value)}
                      placeholder="0.00"
                      className="w-full rounded-lg border border-transparent bg-[#F7F6F2] px-2.5 py-1.5 text-right font-mono text-xs font-bold tabular-nums text-[#102A26] focus:border-[#0F766E] focus:bg-white focus:outline-none"
                    />
                  </td>
                  <td className="p-2 text-center">
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      className="rounded-lg p-1 text-[#6B7D78] hover:bg-red-50 hover:text-red-700 transition"
                      aria-label="Eliminar renglón"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-[#F7F6F2] font-bold">
                <td colSpan={2} className="px-3 py-3 text-right text-xs uppercase tracking-wider text-[#465A56]">
                  Sumas Iguales
                </td>
                <td className="px-3 py-3 text-right font-mono text-sm tabular-nums text-[#102A26]">
                  {fmt(totals.debe)}
                </td>
                <td className="px-3 py-3 text-right font-mono text-sm tabular-nums text-[#102A26]">
                  {fmt(totals.haber)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>

        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-bold ${
            totals.balanced
              ? 'border-[#99F6E4] bg-[#E6F4F1] text-[#0F766E]'
              : 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]'
          }`}
        >
          <div className="flex items-center gap-2">
            {totals.balanced ? (
              <CheckCircle2 className="h-5 w-5 shrink-0" />
            ) : (
              <AlertTriangle className="h-5 w-5 shrink-0" />
            )}
            <span>
              {totals.balanced
                ? 'Póliza cuadrada: el principio de Partida Doble se cumple (Debe = Haber).'
                : `Póliza descuadrada por ${fmt(Math.abs(totals.diff))}. Ajusta cargos o abonos.`}
            </span>
          </div>
          <span className="font-mono text-xs tabular-nums">
            Diferencia: {fmt(totals.diff)}
          </span>
        </div>
      </section>
    </div>
  );
};
