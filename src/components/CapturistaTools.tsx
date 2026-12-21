import React, { useEffect, useMemo, useState } from 'react';
import { Keyboard, Calculator, RotateCcw, Search, CheckCircle2 } from 'lucide-react';

interface TypingStage {
  id: string;
  label: string;
  sample: string;
  tip: string;
}

const TYPING_STAGES: TypingStage[] = [
  {
    id: 'guia',
    label: 'Fila guía',
    sample: 'asdf jklñ asdf jklñ ad fk jl ñs falla salada las alas dadas',
    tip: 'Mantén los índices sobre F y J (relieves táctiles). No mires el teclado.',
  },
  {
    id: 'tres-filas',
    label: 'Tres filas',
    sample: 'La oficina organiza carpetas, tablas y documentos formales cada mañana.',
    tip: 'Usa Shift cruzado para la mayúscula inicial y regresa siempre a la fila guía.',
  },
  {
    id: 'numeros',
    label: 'Números y acentos',
    sample: 'Corte #3: 23/04/2027 · Total $1,480.50 · ¿Confirmas el envío? ¡Listo!',
    tip: 'Presiona primero la tecla de acento (´) y enseguida la vocal correspondiente.',
  },
  {
    id: 'profesional',
    label: 'Digitalización',
    sample: 'Estimado equipo, adjunto el archivo comprimido en formato ZIP con los 100 registros capturados en Excel y el respaldo correspondiente.',
    tip: 'Prioriza precisión sobre velocidad: meta profesional de aula ≥ 95% de exactitud.',
  },
];

interface ShortcutItem {
  keys: string;
  action: string;
  app: 'Windows' | 'Word' | 'Excel' | 'PowerPoint';
}

const SHORTCUTS: ShortcutItem[] = [
  { keys: 'Ctrl + C', action: 'Copiar selección', app: 'Windows' },
  { keys: 'Ctrl + X', action: 'Cortar para mover', app: 'Windows' },
  { keys: 'Ctrl + V', action: 'Pegar contenido', app: 'Windows' },
  { keys: 'Ctrl + Z', action: 'Deshacer última acción', app: 'Windows' },
  { keys: 'Ctrl + S', action: 'Guardar documento', app: 'Windows' },
  { keys: 'Win + E', action: 'Abrir Explorador de archivos', app: 'Windows' },
  { keys: 'Win + P', action: 'Modo de proyector (duplicar/ampliar)', app: 'Windows' },
  { keys: 'Alt + Tab', action: 'Alternar entre ventanas abiertas', app: 'Windows' },
  { keys: 'F2', action: 'Renombrar archivo o editar celda', app: 'Windows' },
  { keys: 'Ctrl + Enter', action: 'Insertar salto de página', app: 'Word' },
  { keys: 'Ctrl + L', action: 'Buscar y reemplazar texto', app: 'Word' },
  { keys: 'F7', action: 'Revisión ortográfica y gramatical', app: 'Word' },
  { keys: 'Ctrl + J', action: 'Justificar párrafo', app: 'Word' },
  { keys: 'Ctrl + Shift + L', action: 'Activar o quitar autofiltros', app: 'Excel' },
  { keys: 'Alt + =', action: 'Autosuma rápida de columna', app: 'Excel' },
  { keys: 'F4', action: 'Fijar referencia absoluta ($A$1)', app: 'Excel' },
  { keys: 'Ctrl + 1', action: 'Abrir formato de celdas', app: 'Excel' },
  { keys: 'F5', action: 'Iniciar presentación desde el principio', app: 'PowerPoint' },
  { keys: 'Shift + F5', action: 'Iniciar desde la diapositiva actual', app: 'PowerPoint' },
  { keys: 'Ctrl + G', action: 'Agrupar objetos seleccionados', app: 'PowerPoint' },
];

interface ExcelRow {
  id: string;
  nombre: string;
  parcial1: number;
  parcial2: number;
  parcial3: number;
}

const INITIAL_ROWS: ExcelRow[] = [
  { id: '101', nombre: 'Ana Morales', parcial1: 8.5, parcial2: 9.0, parcial3: 9.2 },
  { id: '102', nombre: 'Luis Hernández', parcial1: 6.5, parcial2: 7.0, parcial3: 7.5 },
  { id: '103', nombre: 'Sofía Castro', parcial1: 9.5, parcial2: 9.2, parcial3: 9.8 },
  { id: '104', nombre: 'Diego Torres', parcial1: 6.0, parcial2: 6.4, parcial3: 6.8 },
];

export const CapturistaTools: React.FC = () => {
  const [activeTool, setActiveTool] = useState<'typing' | 'excel' | 'shortcuts'>('typing');

  // Typing lab state
  const [stageId, setStageId] = useState<string>('guia');
  const [typed, setTyped] = useState<string>('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [now, setNow] = useState<number>(Date.now());

  const stage = useMemo(
    () => TYPING_STAGES.find((s) => s.id === stageId) ?? TYPING_STAGES[0],
    [stageId]
  );

  useEffect(() => {
    if (!startedAt || finishedAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [startedAt, finishedAt]);

  const handleTypingChange = (value: string) => {
    if (!startedAt && value.length > 0) {
      const ts = Date.now();
      setStartedAt(ts);
      setNow(ts);
    }
    const clamped = value.slice(0, stage.sample.length);
    setTyped(clamped);
    if (clamped.length === stage.sample.length && !finishedAt) {
      setFinishedAt(Date.now());
    }
  };

  const resetTyping = (nextStageId?: string) => {
    if (nextStageId) setStageId(nextStageId);
    setTyped('');
    setStartedAt(null);
    setFinishedAt(null);
  };

  const elapsedSeconds = startedAt
    ? Math.max(1, Math.floor(((finishedAt ?? now) - startedAt) / 1000))
    : 0;

  let correctChars = 0;
  let errorChars = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === stage.sample[i]) correctChars++;
    else errorChars++;
  }
  const accuracy = typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 100;
  const ppm =
    elapsedSeconds > 0 ? Math.round((correctChars / 5) / (elapsedSeconds / 60)) : 0;
  const isComplete = typed.length === stage.sample.length;

  // Excel simulator state
  const [rows, setRows] = useState<ExcelRow[]>(INITIAL_ROWS);
  const [minPass, setMinPass] = useState<number>(7.0);
  const [lookupId, setLookupId] = useState<string>('101');

  const updateScore = (rowIdx: number, field: 'parcial1' | 'parcial2' | 'parcial3', raw: string) => {
    const val = Math.min(10, Math.max(0, parseFloat(raw) || 0));
    setRows((prev) => prev.map((r, i) => (i === rowIdx ? { ...r, [field]: val } : r)));
  };

  const computedRows = rows.map((r) => {
    const sum = r.parcial1 + r.parcial2 + r.parcial3;
    const avg = sum / 3;
    const status = avg >= minPass ? 'Aprobado' : 'Revisar';
    return { ...r, sum, avg, status };
  });
  const groupAvg =
    computedRows.reduce((acc, r) => acc + r.avg, 0) / Math.max(1, computedRows.length);
  const lookupRow = computedRows.find((r) => r.id === lookupId);

  // Shortcuts filter state
  const [shortcutApp, setShortcutApp] = useState<string>('Todos');
  const [shortcutQuery, setShortcutQuery] = useState<string>('');
  const filteredShortcuts = SHORTCUTS.filter((s) => {
    const matchApp = shortcutApp === 'Todos' || s.app === shortcutApp;
    const q = shortcutQuery.trim().toLowerCase();
    const matchQ = !q || s.keys.toLowerCase().includes(q) || s.action.toLowerCase().includes(q);
    return matchApp && matchQ;
  });

  return (
    <div className="bg-white border border-[#DDE4EE] rounded-2xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#DDE4EE] bg-[#F8FAFC]">
        <div>
          <h3 className="text-lg font-semibold text-[#0F1B2D]">Laboratorio práctico interactivo</h3>
          <p className="text-sm text-[#4E607A]">
            Practica mecanografía con cronómetro, prueba fórmulas de Excel y consulta atajos clave.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#E8EEF5] rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTool('typing')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              activeTool === 'typing'
                ? 'bg-white text-[#1D4ED8] shadow-sm'
                : 'text-[#4E607A] hover:text-[#0F1B2D]'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            Mecanografía
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('excel')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              activeTool === 'excel'
                ? 'bg-white text-[#1D4ED8] shadow-sm'
                : 'text-[#4E607A] hover:text-[#0F1B2D]'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            Fórmulas Excel
          </button>
          <button
            type="button"
            onClick={() => setActiveTool('shortcuts')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              activeTool === 'shortcuts'
                ? 'bg-white text-[#1D4ED8] shadow-sm'
                : 'text-[#4E607A] hover:text-[#0F1B2D]'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            Atajos
          </button>
        </div>
      </div>

      {activeTool === 'typing' && (
        <div className="p-6 grid lg:grid-cols-[1.5fr_1fr] gap-6 items-start">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {TYPING_STAGES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => resetTyping(st.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      st.id === stageId
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-white text-[#334155] border-[#DDE4EE] hover:border-[#94A3B8]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => resetTyping()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#334155] border border-[#DDE4EE] rounded-md hover:bg-[#F8FAFC] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#F6F8FB] border border-[#DDE4EE] font-mono text-base sm:text-lg leading-relaxed tracking-wide select-none">
              {stage.sample.split('').map((ch, idx) => {
                let cls = 'text-[#64748B]';
                if (idx < typed.length) {
                  cls =
                    typed[idx] === ch
                      ? 'text-[#047857] bg-[#ECFDF5]'
                      : 'text-[#B91C1C] bg-[#FEE2E2] underline';
                } else if (idx === typed.length) {
                  cls = 'text-[#0F1B2D] bg-[#DBEAFE] border-b-2 border-[#1D4ED8]';
                }
                return (
                  <span key={idx} className={`${cls} rounded-[2px]`}>
                    {ch}
                  </span>
                );
              })}
            </div>

            <textarea
              value={typed}
              onChange={(e) => handleTypingChange(e.target.value)}
              rows={3}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              placeholder="Haz clic aquí y escribe exactamente el texto de arriba..."
              className="w-full p-3.5 rounded-xl border border-[#CBD5E1] focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20 focus:outline-none font-mono text-sm text-[#0F1B2D]"
            />

            {isComplete && (
              <div className="flex items-center gap-2 text-sm font-medium text-[#047857] bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg px-4 py-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Ejercicio completado en {elapsedSeconds} s · {ppm} PPM · {accuracy}% de precisión.
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-[#F6F8FB] border border-[#DDE4EE]">
                <div className="text-xs text-[#4E607A]">Velocidad (PPM)</div>
                <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0F1B2D]">{ppm}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#F6F8FB] border border-[#DDE4EE]">
                <div className="text-xs text-[#4E607A]">Precisión</div>
                <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#047857]">{accuracy}%</div>
              </div>
              <div className="p-4 rounded-xl bg-[#F6F8FB] border border-[#DDE4EE]">
                <div className="text-xs text-[#4E607A]">Errores</div>
                <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#B45309]">{errorChars}</div>
              </div>
              <div className="p-4 rounded-xl bg-[#F6F8FB] border border-[#DDE4EE]">
                <div className="text-xs text-[#4E607A]">Tiempo</div>
                <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0F1B2D]">{elapsedSeconds} s</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-sm text-[#1E3A8A]">
              <div className="font-semibold mb-1">Guía postural del instructor</div>
              <p className="text-[#1E40AF] leading-relaxed">{stage.tip}</p>
              <p className="mt-2 text-xs text-[#334155]">
                Progreso: {typed.length} / {stage.sample.length} caracteres · Meta de aula: 35–45 PPM con ≥ 95% de precisión.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTool === 'excel' && (
        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h4 className="text-sm font-semibold text-[#0F1B2D]">
                Simulador vivo de SUMA, PROMEDIO, SI y BUSCARV
              </h4>
              <p className="text-xs text-[#4E607A] mt-0.5">
                Edita cualquier calificación (0–10) o cambia el mínimo aprobatorio para ver el recálculo inmediato.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2 text-[#334155] font-medium">
                Mínimo aprobatorio ($F$1):
                <input
                  type="number"
                  min={5}
                  max={10}
                  step={0.5}
                  value={minPass}
                  onChange={(e) => setMinPass(Math.min(10, Math.max(5, parseFloat(e.target.value) || 7)))}
                  className="w-16 px-2 py-1 border border-[#CBD5E1] rounded-md font-mono tabular-nums"
                />
              </label>
              <label className="flex items-center gap-2 text-[#334155] font-medium">
                BUSCARV ID:
                <select
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  className="px-2 py-1 border border-[#CBD5E1] rounded-md font-mono"
                >
                  {rows.map((r) => (
                    <option key={r.id} value={r.id}>{r.id}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#DDE4EE] rounded-xl">
            <table className="w-full text-sm">
              <thead className="bg-[#F6F8FB] text-[#4E607A] border-b border-[#DDE4EE]">
                <tr>
                  <th className="py-2.5 px-3 text-left font-medium">ID (A)</th>
                  <th className="py-2.5 px-3 text-left font-medium">Alumno (B)</th>
                  <th className="py-2.5 px-3 text-right font-medium">P1 (C)</th>
                  <th className="py-2.5 px-3 text-right font-medium">P2 (D)</th>
                  <th className="py-2.5 px-3 text-right font-medium">P3 (E)</th>
                  <th className="py-2.5 px-3 text-right font-medium">SUMA (F)</th>
                  <th className="py-2.5 px-3 text-right font-medium">PROMEDIO (G)</th>
                  <th className="py-2.5 px-3 text-left font-medium">SI (H)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {computedRows.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2 px-3 font-mono tabular-nums text-[#4E607A]">{r.id}</td>
                    <td className="py-2 px-3 font-medium text-[#0F1B2D]">{r.nombre}</td>
                    {(['parcial1', 'parcial2', 'parcial3'] as const).map((field) => (
                      <td key={field} className="py-2 px-3 text-right">
                        <input
                          type="number"
                          min={0}
                          max={10}
                          step={0.1}
                          value={r[field]}
                          onChange={(e) => updateScore(idx, field, e.target.value)}
                          className="w-16 text-right px-2 py-1 border border-[#DDE4EE] rounded-md font-mono tabular-nums focus:border-[#1D4ED8] focus:outline-none"
                        />
                      </td>
                    ))}
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-[#334155]">
                      {r.sum.toFixed(1)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-[#0F1B2D]">
                      {r.avg.toFixed(2)}
                    </td>
                    <td
                      className={`py-2 px-3 font-medium ${
                        r.status === 'Aprobado' ? 'text-[#047857]' : 'text-[#B45309]'
                      }`}
                    >
                      {r.status}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-[#F6F8FB] border-t border-[#DDE4EE]">
                <tr>
                  <td colSpan={6} className="py-2.5 px-3 text-xs text-[#4E607A] font-medium">
                    Promedio general del grupo · =PROMEDIO(G2:G5)
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-[#1D4ED8]">
                    {groupAvg.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-xs text-[#4E607A]">
                    {computedRows.filter((r) => r.status === 'Aprobado').length} / {computedRows.length} aprob.
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#F6F8FB] border border-[#DDE4EE] space-y-1.5">
              <div className="font-semibold text-[#0F1B2D]">Fórmulas aplicadas en la fila 2</div>
              <div className="font-mono text-[#1D4ED8]">F2: =SUMA(C2:E2)</div>
              <div className="font-mono text-[#1D4ED8]">G2: =PROMEDIO(C2:E2)</div>
              <div className="font-mono text-[#1D4ED8]">H2: =SI(G2&gt;=$F$1,&quot;Aprobado&quot;,&quot;Revisar&quot;)</div>
            </div>
            <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] space-y-1.5">
              <div className="font-semibold text-[#1E3A8A]">Resultado de BUSCARV(&quot;{lookupId}&quot;, A2:H5, 2, FALSO)</div>
              {lookupRow ? (
                <div className="text-sm text-[#0F1B2D]">
                  <span className="font-semibold">{lookupRow.nombre}</span> · Promedio{' '}
                  <span className="font-mono tabular-nums font-semibold">{lookupRow.avg.toFixed(2)}</span> ·{' '}
                  <span className={lookupRow.status === 'Aprobado' ? 'text-[#047857]' : 'text-[#B45309]'}>
                    {lookupRow.status}
                  </span>
                </div>
              ) : (
                <div>Sin coincidencia.</div>
              )}
              <div className="font-mono text-[#1E40AF]">=CONCAT(B2,&quot; — &quot;,H2)</div>
            </div>
          </div>
        </div>
      )}

      {activeTool === 'shortcuts' && (
        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {['Todos', 'Windows', 'Word', 'Excel', 'PowerPoint'].map((app) => (
                <button
                  key={app}
                  type="button"
                  onClick={() => setShortcutApp(app)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 transition-colors ${
                    shortcutApp === app
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-white text-[#334155] border-[#DDE4EE] hover:border-[#94A3B8]'
                  }`}
                >
                  {app}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={shortcutQuery}
                onChange={(e) => setShortcutQuery(e.target.value)}
                placeholder="Buscar atajo..."
                className="pl-8 pr-3 py-1.5 text-xs border border-[#CBD5E1] rounded-md focus:border-[#1D4ED8] focus:outline-none w-52"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredShortcuts.map((s) => (
              <div
                key={`${s.app}-${s.keys}`}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F6F8FB] border border-[#DDE4EE]"
              >
                <div>
                  <div className="text-sm font-medium text-[#0F1B2D]">{s.action}</div>
                  <div className="text-xs text-[#64748B] mt-0.5">{s.app}</div>
                </div>
                <kbd className="px-2.5 py-1 text-xs font-mono font-semibold text-[#1D4ED8] bg-white border border-[#CBD5E1] rounded-md whitespace-nowrap shrink-0">
                  {s.keys}
                </kbd>
              </div>
            ))}
          </div>
          {filteredShortcuts.length === 0 && (
            <p className="text-sm text-[#64748B] py-4 text-center">No hay atajos que coincidan con tu búsqueda.</p>
          )}
        </div>
      )}
    </div>
  );
};
