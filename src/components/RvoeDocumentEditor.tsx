import React, { useState } from 'react';
import { Plus, RefreshCw, Trash2 } from 'lucide-react';
import {
  computeMapaTotals,
  SEP_CREDIT_RECOMMENDATIONS,
  type AcervoLibroItem,
  type DocentePlantillaItem,
  type InstalacionEspacioItem,
  type MapaAsignaturaItem,
  type ProgramaAsignaturaItem,
  type RvoeExpedienteData,
} from '../utils/rvoeCoahuilaDocs';

interface RvoeDocumentEditorProps {
  expediente: RvoeExpedienteData;
  docId: string;
  onUpdate: (updater: (prev: RvoeExpedienteData) => RvoeExpedienteData) => void;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-slate-700 focus:outline-none';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-700 mb-1';

export const RvoeDocumentEditor: React.FC<RvoeDocumentEditorProps> = ({
  expediente,
  docId,
  onUpdate,
}) => {
  const [selectedProgramIdx, setSelectedProgramIdx] = useState<number>(0);

  const updateMaster = <K extends keyof RvoeExpedienteData['master']>(
    key: K,
    value: RvoeExpedienteData['master'][K]
  ) => {
    onUpdate((prev) => ({
      ...prev,
      master: { ...prev.master, [key]: value },
    }));
  };

  const renderField = (
    label: string,
    value: string,
    onChange: (val: string) => void,
    options?: {
      type?: 'text' | 'date' | 'textarea' | 'email';
      rows?: number;
      placeholder?: string;
      mono?: boolean;
    }
  ) => (
    <div>
      <label className={LABEL_CLASS}>{label}</label>
      {options?.type === 'textarea' ? (
        <textarea
          rows={options.rows || 3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={options.placeholder}
          className={`${INPUT_CLASS} leading-relaxed`}
        />
      ) : (
        <input
          type={options?.type || 'text'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={options?.placeholder}
          className={`${INPUT_CLASS} ${options?.mono ? 'font-mono' : ''}`}
        />
      )}
    </div>
  );

  // Sync doc05 study programs from doc04 curriculum map
  const handleSyncProgramsFromMapa = () => {
    onUpdate((prev) => {
      const existingByClave = new Map(
        prev.doc05.programas.map((p) => [p.clave.trim().toLowerCase(), p])
      );
      const synced: ProgramaAsignaturaItem[] = prev.doc04.asignaturas.map((a) => {
        const match = existingByClave.get(a.clave.trim().toLowerCase());
        const hrs = (Number(a.horasDocente) || 0) + (Number(a.horasIndependientes) || 0);
        if (match) {
          return {
            ...match,
            nombre: a.nombre,
            ciclo: a.ciclo,
            horasTotales: hrs,
            creditos: a.creditos,
          };
        }
        return {
          id: `prog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          clave: a.clave,
          nombre: a.nombre,
          ciclo: a.ciclo,
          horasTotales: hrs,
          creditos: a.creditos,
          objetivoGeneral: `Analizar y aplicar los fundamentos teóricos y prácticos de ${a.nombre}.`,
          contenidoTematico:
            'Unidad 1. Fundamentos conceptuales.\nUnidad 2. Desarrollo metodológico.\nUnidad 3. Aplicación práctica y evaluación.',
          actividadesDocente:
            'Exposición guiada, estudio de casos y retroalimentación académica.',
          actividadesIndependientes:
            'Lectura de fuentes bibliográficas, ejercicios prácticos y proyecto integrador.',
          criteriosEvaluacion:
            'Exámenes parciales 40%, proyecto integrador 40%, actividades y participación 20%.',
          bibliografiaBasica:
            '1. Autor (Año). Título de obra básica principal. Editorial.\n2. Autor (Año). Título de segunda obra básica. Editorial.',
          bibliografiaComplementaria:
            '3. Autor (Año). Título de obra complementaria. Editorial.',
        };
      });

      return {
        ...prev,
        doc05: { programas: synced },
      };
    });
    setSelectedProgramIdx(0);
  };

  if (docId === 'doc01') {
    return (
      <div className="space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h3 className="text-sm font-bold text-slate-900">
            I. Datos del Solicitante y Tipo de Trámite (Formato 1)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Los datos generales de la institución y del programa se sincronizan automáticamente con los demás formatos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderField('Tipo de solicitud', expediente.doc01.tipoSolicitud, (v) =>
            onUpdate((p) => ({ ...p, doc01: { ...p.doc01, tipoSolicitud: v } }))
          )}
          <div>
            <label className={LABEL_CLASS}>Tipo de persona</label>
            <select
              value={expediente.master.tipoPersona}
              onChange={(e) =>
                updateMaster('tipoPersona', e.target.value as 'Persona Moral' | 'Persona Física')
              }
              className={INPUT_CLASS}
            >
              <option value="Persona Moral">Persona Moral (A.C. / S.C. / S.A.)</option>
              <option value="Persona Física">Persona Física</option>
            </select>
          </div>
          {renderField('Razón social o nombre del particular', expediente.master.razonSocial, (v) =>
            updateMaster('razonSocial', v)
          , { placeholder: 'Ej. Patronato Educativo de Coahuila, A.C.' })}
          {renderField('RFC', expediente.master.rfc, (v) => updateMaster('rfc', v), {
            mono: true,
            placeholder: 'PEC240101XXX',
          })}
          {renderField('Representante legal', expediente.master.representanteLegal, (v) =>
            updateMaster('representanteLegal', v)
          )}
          {renderField('Cargo / Carácter legal', expediente.master.cargoRepresentante, (v) =>
            updateMaster('cargoRepresentante', v)
          )}
          {renderField('Identificación oficial (INE / Pasaporte)', expediente.master.identificacionRepresentante, (v) =>
            updateMaster('identificacionRepresentante', v)
          , { mono: true })}
          {renderField('Teléfono de contacto', expediente.master.telefonoContacto, (v) =>
            updateMaster('telefonoContacto', v)
          , { mono: true })}
          {renderField('Correo electrónico para notificaciones', expediente.master.correoNotificaciones, (v) =>
            updateMaster('correoNotificaciones', v)
          , { type: 'email' })}
          {renderField('Domicilio fiscal', expediente.master.domicilioFiscal, (v) =>
            updateMaster('domicilioFiscal', v)
          )}
        </div>

        <div className="border-t border-slate-200 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderField('Denominación propuesta del plantel', expediente.master.nombrePlantelPropuesto, (v) =>
            updateMaster('nombrePlantelPropuesto', v)
          , { placeholder: 'Ej. Universidad Tecnológica de Coahuila...' })}
          {renderField('Domicilio exacto donde operará el plantel', expediente.master.domicilioPlantel, (v) =>
            updateMaster('domicilioPlantel', v)
          )}
          {renderField('Personas autorizadas para oír y recibir notificaciones', expediente.doc01.personasAutorizadas, (v) =>
            onUpdate((p) => ({ ...p, doc01: { ...p.doc01, personasAutorizadas: v } }))
          , { placeholder: 'Nombres completos separados por coma' })}
          {renderField('Observaciones y anexos que se acompañan', expediente.doc01.observacionesSolicitud, (v) =>
            onUpdate((p) => ({ ...p, doc01: { ...p.doc01, observacionesSolicitud: v } }))
          , { type: 'textarea', rows: 3 })}
        </div>
      </div>
    );
  }

  if (docId === 'doc02') {
    return (
      <div className="space-y-4">
        <p className="text-xs text-slate-600">
          Propón 3 nombres en orden de preferencia para tu universidad y redacta la fundamentación de cada opción (en Coahuila suele solicitarse mínimo media a una cuartilla y fuentes de consulta).
        </p>
        <div className="space-y-4">
          {renderField('Opción 1 (Nombre preferente)', expediente.doc02.opcion1, (v) =>
            onUpdate((p) => ({ ...p, doc02: { ...p.doc02, opcion1: v } }))
          , { placeholder: expediente.master.nombrePlantelPropuesto || 'Primera opción de denominación' })}
          {renderField('Fundamentación académica / histórica (Opción 1)', expediente.doc02.fundamento1, (v) =>
            onUpdate((p) => ({ ...p, doc02: { ...p.doc02, fundamento1: v } }))
          , { type: 'textarea', rows: 4 })}

          {renderField('Opción 2 (Segunda opción)', expediente.doc02.opcion2, (v) =>
            onUpdate((p) => ({ ...p, doc02: { ...p.doc02, opcion2: v } }))
          )}
          {renderField('Fundamentación (Opción 2)', expediente.doc02.fundamento2, (v) =>
            onUpdate((p) => ({ ...p, doc02: { ...p.doc02, fundamento2: v } }))
          , { type: 'textarea', rows: 3 })}

          {renderField('Opción 3 (Tercera opción)', expediente.doc02.opcion3, (v) =>
            onUpdate((p) => ({ ...p, doc02: { ...p.doc02, opcion3: v } }))
          )}
          {renderField('Fundamentación (Opción 3)', expediente.doc02.fundamento3, (v) =>
            onUpdate((p) => ({ ...p, doc02: { ...p.doc02, fundamento3: v } }))
          , { type: 'textarea', rows: 3 })}

          {renderField('Fuentes bibliográficas de consulta que sustentan la terna', expediente.doc02.bibliografiaSustento, (v) =>
            onUpdate((p) => ({ ...p, doc02: { ...p.doc02, bibliografiaSustento: v } }))
          , { type: 'textarea', rows: 3 })}
        </div>
      </div>
    );
  }

  if (docId === 'doc03') {
    const sections: Array<{ key: keyof RvoeExpedienteData['doc03']; label: string; rows?: number }> = [
      { key: 'antecedentes', label: '1. Antecedentes institucionales y disciplinares', rows: 3 },
      { key: 'justificacionSocial', label: '2. Justificación social, laboral y pertinencia en Coahuila', rows: 3 },
      { key: 'objetivoGeneral', label: '3. Objetivo general del plan de estudios', rows: 3 },
      { key: 'objetivosParticulares', label: '4. Objetivos particulares', rows: 4 },
      { key: 'perfilIngreso', label: '5. Perfil de ingreso', rows: 3 },
      { key: 'perfilEgreso', label: '6. Perfil de egreso (conocimientos, habilidades y actitudes)', rows: 4 },
      { key: 'campoLaboral', label: '7. Campo laboral y áreas de desempeño', rows: 2 },
      { key: 'criteriosEvaluacion', label: '8. Criterios y procedimientos de evaluación y acreditación', rows: 3 },
      { key: 'requisitosPermanencia', label: '9. Requisitos de permanencia', rows: 2 },
      { key: 'requisitosTitulacion', label: '10. Requisitos y opciones de titulación / obtención de grado', rows: 3 },
      { key: 'criteriosEquivalencia', label: '11. Criterios de equivalencia y revalidación', rows: 2 },
    ];
    return (
      <div className="space-y-4">
        {sections.map((s) =>
          renderField(
            s.label,
            expediente.doc03[s.key],
            (v) => onUpdate((p) => ({ ...p, doc03: { ...p.doc03, [s.key]: v } })),
            { type: 'textarea', rows: s.rows }
          )
        )}
      </div>
    );
  }

  if (docId === 'doc04') {
    const totals = computeMapaTotals(expediente.doc04.asignaturas);
    const updateSubject = (id: string, patch: Partial<MapaAsignaturaItem>) => {
      onUpdate((prev) => ({
        ...prev,
        doc04: {
          ...prev.doc04,
          asignaturas: prev.doc04.asignaturas.map((a) =>
            a.id === id ? { ...a, ...patch } : a
          ),
        },
      }));
    };

    const addSubject = () => {
      const nextNum = expediente.doc04.asignaturas.length + 1;
      onUpdate((prev) => ({
        ...prev,
        doc04: {
          ...prev.doc04,
          asignaturas: [
            ...prev.doc04.asignaturas,
            {
              id: `asig-${Date.now()}`,
              ciclo: '1°',
              clave: `ASIG-${String(nextNum).padStart(3, '0')}`,
              nombre: 'Nueva Asignatura',
              seriacion: 'Sin seriación',
              horasDocente: 48,
              horasIndependientes: 48,
              creditos: 6,
              areaFormacion: 'Básica',
            },
          ],
        },
      }));
    };

    const autoCalculateCredits = () => {
      onUpdate((prev) => ({
        ...prev,
        doc04: {
          ...prev.doc04,
          asignaturas: prev.doc04.asignaturas.map((a) => {
            const totalHrs = (Number(a.horasDocente) || 0) + (Number(a.horasIndependientes) || 0);
            return { ...a, creditos: Math.round((totalHrs * 0.0625) * 100) / 100 };
          }),
        },
      }));
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Asignaturas capturadas</p>
            <p className="text-lg font-bold text-slate-900 tabular-nums">{totals.count}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Horas totales (Doc. + Ind.)</p>
            <p className="text-lg font-bold text-slate-900 tabular-nums">
              {totals.horasDocente + totals.horasIndependientes} hrs
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Créditos acumulados</p>
            <p className="text-lg font-bold text-emerald-700 tabular-nums">{totals.creditos}</p>
            <p className="text-[11px] text-slate-500">
              {SEP_CREDIT_RECOMMENDATIONS[expediente.master.nivelEducativo]}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={addSubject}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Agregar asignatura</span>
            </button>
            <button
              type="button"
              onClick={autoCalculateCredits}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Calcular créditos SEP (hrs × 0.0625)</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700">
                <th className="px-2 py-2 text-left w-16">Ciclo</th>
                <th className="px-2 py-2 text-left w-24">Clave</th>
                <th className="px-2 py-2 text-left min-w-[180px]">Asignatura</th>
                <th className="px-2 py-2 text-left w-28">Seriación</th>
                <th className="px-2 py-2 text-left w-28">Área</th>
                <th className="px-2 py-2 text-right w-20">H. Doc</th>
                <th className="px-2 py-2 text-right w-20">H. Ind</th>
                <th className="px-2 py-2 text-right w-20">Créd.</th>
                <th className="px-2 py-2 w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expediente.doc04.asignaturas.map((a) => (
                <tr key={a.id} className="bg-white">
                  <td className="p-1.5">
                    <input
                      type="text"
                      value={a.ciclo}
                      onChange={(e) => updateSubject(a.id, { ciclo: e.target.value })}
                      className="w-full rounded border border-slate-300 px-2 py-1 text-xs tabular-nums"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="text"
                      value={a.clave}
                      onChange={(e) => updateSubject(a.id, { clave: e.target.value })}
                      className="w-full rounded border border-slate-300 px-2 py-1 text-xs font-mono"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="text"
                      value={a.nombre}
                      onChange={(e) => updateSubject(a.id, { nombre: e.target.value })}
                      className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="text"
                      value={a.seriacion}
                      onChange={(e) => updateSubject(a.id, { seriacion: e.target.value })}
                      className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="text"
                      value={a.areaFormacion}
                      onChange={(e) => updateSubject(a.id, { areaFormacion: e.target.value })}
                      className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="number"
                      min={0}
                      value={a.horasDocente}
                      onChange={(e) =>
                        updateSubject(a.id, { horasDocente: Number(e.target.value) || 0 })
                      }
                      className="w-full rounded border border-slate-300 px-2 py-1 text-xs text-right tabular-nums"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="number"
                      min={0}
                      value={a.horasIndependientes}
                      onChange={(e) =>
                        updateSubject(a.id, { horasIndependientes: Number(e.target.value) || 0 })
                      }
                      className="w-full rounded border border-slate-300 px-2 py-1 text-xs text-right tabular-nums"
                    />
                  </td>
                  <td className="p-1.5">
                    <input
                      type="number"
                      step="0.25"
                      min={0}
                      value={a.creditos}
                      onChange={(e) =>
                        updateSubject(a.id, { creditos: Number(e.target.value) || 0 })
                      }
                      className="w-full rounded border border-slate-300 px-2 py-1 text-xs text-right font-bold tabular-nums"
                    />
                  </td>
                  <td className="p-1.5 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate((prev) => ({
                          ...prev,
                          doc04: {
                            ...prev.doc04,
                            asignaturas: prev.doc04.asignaturas.filter((x) => x.id !== a.id),
                          },
                        }))
                      }
                      className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      title="Eliminar asignatura"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {renderField('Nota metodológica de créditos (Acuerdo 17/11/17)', expediente.doc04.notaCurricular, (v) =>
          onUpdate((p) => ({ ...p, doc04: { ...p.doc04, notaCurricular: v } }))
        , { type: 'textarea', rows: 2 })}
      </div>
    );
  }

  if (docId === 'doc05') {
    const programas = expediente.doc05.programas;
    const safeIdx = Math.min(selectedProgramIdx, Math.max(0, programas.length - 1));
    const currentProg = programas[safeIdx];

    const updateProg = (patch: Partial<ProgramaAsignaturaItem>) => {
      if (!currentProg) return;
      onUpdate((prev) => ({
        ...prev,
        doc05: {
          programas: prev.doc05.programas.map((pr, idx) =>
            idx === safeIdx ? { ...pr, ...patch } : pr
          ),
        },
      }));
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs font-semibold text-slate-700">Asignatura a editar:</label>
            <select
              value={safeIdx}
              onChange={(e) => setSelectedProgramIdx(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 max-w-xs"
            >
              {programas.map((p, idx) => (
                <option key={p.id} value={idx}>
                  {idx + 1}. {p.clave} · {p.nombre}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSyncProgramsFromMapa}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sincronizar materias desde Anexo 2 ({expediente.doc04.asignaturas.length})</span>
          </button>
        </div>

        {currentProg ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {renderField('Clave', currentProg.clave, (v) => updateProg({ clave: v }), { mono: true })}
              <div className="sm:col-span-2">
                {renderField('Nombre de asignatura', currentProg.nombre, (v) =>
                  updateProg({ nombre: v })
                )}
              </div>
              {renderField('Ciclo', currentProg.ciclo, (v) => updateProg({ ciclo: v }))}
            </div>
            {renderField('Objetivo general de la asignatura', currentProg.objetivoGeneral, (v) =>
              updateProg({ objetivoGeneral: v })
            , { type: 'textarea', rows: 2 })}
            {renderField('Contenido temático (Unidades y temas)', currentProg.contenidoTematico, (v) =>
              updateProg({ contenidoTematico: v })
            , { type: 'textarea', rows: 4 })}
            {renderField('Actividades de aprendizaje con docente', currentProg.actividadesDocente, (v) =>
              updateProg({ actividadesDocente: v })
            , { type: 'textarea', rows: 2 })}
            {renderField('Actividades de aprendizaje independientes', currentProg.actividadesIndependientes, (v) =>
              updateProg({ actividadesIndependientes: v })
            , { type: 'textarea', rows: 2 })}
            {renderField('Criterios y procedimientos de evaluación', currentProg.criteriosEvaluacion, (v) =>
              updateProg({ criteriosEvaluacion: v })
            , { type: 'textarea', rows: 2 })}
            {renderField('Bibliografía básica (mínimo 2–3 títulos)', currentProg.bibliografiaBasica, (v) =>
              updateProg({ bibliografiaBasica: v })
            , { type: 'textarea', rows: 3 })}
            {renderField('Bibliografía complementaria', currentProg.bibliografiaComplementaria, (v) =>
              updateProg({ bibliografiaComplementaria: v })
            , { type: 'textarea', rows: 2 })}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Presiona &ldquo;Sincronizar materias desde Anexo 2&rdquo; para crear las fichas técnicas.
          </p>
        )}
      </div>
    );
  }

  if (docId === 'doc06') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>Aplicabilidad en este trámite</label>
            <select
              value={expediente.doc06.aplicaModalidad}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  doc06: {
                    ...p.doc06,
                    aplicaModalidad: e.target.value as RvoeExpedienteData['doc06']['aplicaModalidad'],
                  },
                }))
              }
              className={INPUT_CLASS}
            >
              <option value="Aplica (Mixta o No Escolarizada)">Aplica (Mixta o No Escolarizada)</option>
              <option value="No Aplica (100% Escolarizada)">No Aplica (100% Escolarizada)</option>
            </select>
          </div>
          {renderField('Nombre del LMS / Plataforma', expediente.doc06.nombreLms, (v) =>
            onUpdate((p) => ({ ...p, doc06: { ...p.doc06, nombreLms: v } }))
          )}
          {renderField('URL de acceso al campus virtual', expediente.doc06.urlPlataforma, (v) =>
            onUpdate((p) => ({ ...p, doc06: { ...p.doc06, urlPlataforma: v } }))
          , { mono: true })}
          {renderField('Usuario demo para evaluador SEP/SEDU', expediente.doc06.usuarioEvaluador, (v) =>
            onUpdate((p) => ({ ...p, doc06: { ...p.doc06, usuarioEvaluador: v } }))
          , { mono: true })}
          {renderField('Contraseña demo para evaluador', expediente.doc06.contrasenaEvaluador, (v) =>
            onUpdate((p) => ({ ...p, doc06: { ...p.doc06, contrasenaEvaluador: v } }))
          , { mono: true })}
        </div>
        {renderField('Modelo pedagógico e instruccional en línea', expediente.doc06.modeloPedagogico, (v) =>
          onUpdate((p) => ({ ...p, doc06: { ...p.doc06, modeloPedagogico: v } }))
        , { type: 'textarea', rows: 3 })}
        {renderField('Arquitectura tecnológica, hosting y respaldo', expediente.doc06.arquitecturaHosting, (v) =>
          onUpdate((p) => ({ ...p, doc06: { ...p.doc06, arquitecturaHosting: v } }))
        , { type: 'textarea', rows: 3 })}
        {renderField('Mecanismos de interacción síncrona y asíncrona', expediente.doc06.interaccionDocenteAlumno, (v) =>
          onUpdate((p) => ({ ...p, doc06: { ...p.doc06, interaccionDocenteAlumno: v } }))
        , { type: 'textarea', rows: 3 })}
        {renderField('Seguridad informática y protección de datos', expediente.doc06.seguridadRespaldo, (v) =>
          onUpdate((p) => ({ ...p, doc06: { ...p.doc06, seguridadRespaldo: v } }))
        , { type: 'textarea', rows: 2 })}
      </div>
    );
  }

  if (docId === 'doc07') {
    const updateSpace = (id: string, patch: Partial<InstalacionEspacioItem>) => {
      onUpdate((prev) => ({
        ...prev,
        doc07: {
          ...prev.doc07,
          espacios: prev.doc07.espacios.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        },
      }));
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label className={LABEL_CLASS}>Régimen del inmueble</label>
            <select
              value={expediente.doc07.regimenInmueble}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  doc07: {
                    ...p.doc07,
                    regimenInmueble: e.target.value as RvoeExpedienteData['doc07']['regimenInmueble'],
                  },
                }))
              }
              className={INPUT_CLASS}
            >
              <option value="Propio (Escritura)">Propio (Escritura)</option>
              <option value="Arrendamiento">Arrendamiento</option>
              <option value="Comodato">Comodato</option>
            </select>
          </div>
          {renderField('Superficie terreno (m²)', expediente.doc07.superficieTerrenoM2, (v) =>
            onUpdate((p) => ({ ...p, doc07: { ...p.doc07, superficieTerrenoM2: v } }))
          , { mono: true })}
          {renderField('Superficie construida (m²)', expediente.doc07.superficieConstruidaM2, (v) =>
            onUpdate((p) => ({ ...p, doc07: { ...p.doc07, superficieConstruidaM2: v } }))
          , { mono: true })}
          {renderField('Capacidad simultánea', expediente.doc07.capacidadSimultanea, (v) =>
            onUpdate((p) => ({ ...p, doc07: { ...p.doc07, capacidadSimultanea: v } }))
          )}
        </div>

        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-900">Espacios físicos e instalaciones especiales</h4>
          <button
            type="button"
            onClick={() =>
              onUpdate((p) => ({
                ...p,
                doc07: {
                  ...p.doc07,
                  espacios: [
                    ...p.doc07.espacios,
                    {
                      id: `esp-${Date.now()}`,
                      tipoEspacio: 'Nuevo espacio / taller',
                      cantidad: '1',
                      superficieM2: '30',
                      capacidadAlumnos: '20',
                      equipamiento: 'Mobiliario y equipo acorde al área',
                      observaciones: '',
                    },
                  ],
                },
              }))
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar espacio</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {expediente.doc07.espacios.map((e) => (
            <div key={e.id} className="border border-slate-200 rounded-xl p-3 bg-slate-50 grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={e.tipoEspacio}
                  onChange={(ev) => updateSpace(e.id, { tipoEspacio: ev.target.value })}
                  className={INPUT_CLASS}
                  placeholder="Espacio"
                />
              </div>
              <div className="md:col-span-1">
                <input
                  type="text"
                  value={e.cantidad}
                  onChange={(ev) => updateSpace(e.id, { cantidad: ev.target.value })}
                  className={`${INPUT_CLASS} text-center tabular-nums`}
                  placeholder="Cant."
                />
              </div>
              <div className="md:col-span-2">
                <input
                  type="text"
                  value={e.superficieM2}
                  onChange={(ev) => updateSpace(e.id, { superficieM2: ev.target.value })}
                  className={`${INPUT_CLASS} tabular-nums`}
                  placeholder="m²"
                />
              </div>
              <div className="md:col-span-2">
                <input
                  type="text"
                  value={e.capacidadAlumnos}
                  onChange={(ev) => updateSpace(e.id, { capacidadAlumnos: ev.target.value })}
                  className={INPUT_CLASS}
                  placeholder="Capacidad"
                />
              </div>
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={e.equipamiento}
                  onChange={(ev) => updateSpace(e.id, { equipamiento: ev.target.value })}
                  className={INPUT_CLASS}
                  placeholder="Equipamiento"
                />
              </div>
              <div className="md:col-span-1 text-right">
                <button
                  type="button"
                  onClick={() =>
                    onUpdate((p) => ({
                      ...p,
                      doc07: {
                        ...p.doc07,
                        espacios: p.doc07.espacios.filter((x) => x.id !== e.id),
                      },
                    }))
                  }
                  className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {renderField('Accesibilidad universal (rampas, señalización, sanitario adaptado)', expediente.doc07.accesibilidadUniversal, (v) =>
          onUpdate((p) => ({ ...p, doc07: { ...p.doc07, accesibilidadUniversal: v } }))
        , { type: 'textarea', rows: 2 })}
        {renderField('Servicios básicos y seguridad física', expediente.doc07.serviciosBasicos, (v) =>
          onUpdate((p) => ({ ...p, doc07: { ...p.doc07, serviciosBasicos: v } }))
        , { type: 'textarea', rows: 2 })}
      </div>
    );
  }

  if (docId === 'doc08') {
    const updateDocente = (id: string, patch: Partial<DocentePlantillaItem>) => {
      onUpdate((prev) => ({
        ...prev,
        doc08: {
          ...prev.doc08,
          docentes: prev.doc08.docentes.map((d) => (d.id === id ? { ...d, ...patch } : d)),
        },
      }));
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {renderField('Nombre Rector(a) / Director(a)', expediente.doc08.nombreRectorDirector, (v) =>
            onUpdate((p) => ({ ...p, doc08: { ...p.doc08, nombreRectorDirector: v } }))
          )}
          {renderField('Grado académico dirección', expediente.doc08.gradoRectorDirector, (v) =>
            onUpdate((p) => ({ ...p, doc08: { ...p.doc08, gradoRectorDirector: v } }))
          )}
          {renderField('Cédula profesional dirección', expediente.doc08.cedulaRectorDirector, (v) =>
            onUpdate((p) => ({ ...p, doc08: { ...p.doc08, cedulaRectorDirector: v } }))
          , { mono: true })}
          {renderField('Nombre Coordinador(a) Académico(a)', expediente.doc08.nombreCoordAcademico, (v) =>
            onUpdate((p) => ({ ...p, doc08: { ...p.doc08, nombreCoordAcademico: v } }))
          )}
          {renderField('Grado académico coordinación', expediente.doc08.gradoCoordAcademico, (v) =>
            onUpdate((p) => ({ ...p, doc08: { ...p.doc08, gradoCoordAcademico: v } }))
          )}
          {renderField('Cédula profesional coordinación', expediente.doc08.cedulaCoordAcademico, (v) =>
            onUpdate((p) => ({ ...p, doc08: { ...p.doc08, cedulaCoordAcademico: v } }))
          , { mono: true })}
        </div>

        <div className="flex items-center justify-between pt-2">
          <h4 className="text-xs font-bold text-slate-900">Docentes propuestos</h4>
          <button
            type="button"
            onClick={() =>
              onUpdate((p) => ({
                ...p,
                doc08: {
                  ...p.doc08,
                  docentes: [
                    ...p.doc08.docentes,
                    {
                      id: `doc-${Date.now()}`,
                      nombre: '',
                      gradoMaximo: 'Maestría',
                      cedulaProfesional: '',
                      asignaturas: '',
                      experienciaDocente: '3 años',
                      experienciaProfesional: '5 años',
                    },
                  ],
                },
              }))
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar docente</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {expediente.doc08.docentes.map((d) => (
            <div key={d.id} className="border border-slate-200 rounded-xl p-3 bg-slate-50 grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={d.nombre}
                  onChange={(e) => updateDocente(d.id, { nombre: e.target.value })}
                  className={INPUT_CLASS}
                  placeholder="Nombre completo"
                />
              </div>
              <div className="md:col-span-2">
                <input
                  type="text"
                  value={d.gradoMaximo}
                  onChange={(e) => updateDocente(d.id, { gradoMaximo: e.target.value })}
                  className={INPUT_CLASS}
                  placeholder="Grado académico"
                />
              </div>
              <div className="md:col-span-2">
                <input
                  type="text"
                  value={d.cedulaProfesional}
                  onChange={(e) => updateDocente(d.id, { cedulaProfesional: e.target.value })}
                  className={`${INPUT_CLASS} font-mono`}
                  placeholder="Cédula prof."
                />
              </div>
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={d.asignaturas}
                  onChange={(e) => updateDocente(d.id, { asignaturas: e.target.value })}
                  className={INPUT_CLASS}
                  placeholder="Claves / Asignaturas"
                />
              </div>
              <div className="md:col-span-1">
                <input
                  type="text"
                  value={d.experienciaDocente}
                  onChange={(e) => updateDocente(d.id, { experienciaDocente: e.target.value })}
                  className={INPUT_CLASS}
                  placeholder="Exp."
                />
              </div>
              <div className="md:col-span-1 text-right">
                <button
                  type="button"
                  onClick={() =>
                    onUpdate((p) => ({
                      ...p,
                      doc08: {
                        ...p.doc08,
                        docentes: p.doc08.docentes.filter((x) => x.id !== d.id),
                      },
                    }))
                  }
                  className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (docId === 'doc09') {
    const updateBook = (id: string, patch: Partial<AcervoLibroItem>) => {
      onUpdate((prev) => ({
        ...prev,
        doc09: {
          ...prev.doc09,
          acervo: prev.doc09.acervo.map((b) => (b.id === id ? { ...b, ...patch } : b)),
        },
      }));
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>Modalidad de biblioteca</label>
            <select
              value={expediente.doc09.tipoBiblioteca}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  doc09: {
                    ...p.doc09,
                    tipoBiblioteca: e.target.value as RvoeExpedienteData['doc09']['tipoBiblioteca'],
                  },
                }))
              }
              className={INPUT_CLASS}
            >
              <option value="Física y Digital">Física y Digital</option>
              <option value="Biblioteca Digital Institucional">Biblioteca Digital Institucional</option>
              <option value="Biblioteca Física">Biblioteca Física</option>
            </select>
          </div>
          {renderField('Horario de servicio', expediente.doc09.horarioServicio, (v) =>
            onUpdate((p) => ({ ...p, doc09: { ...p.doc09, horarioServicio: v } }))
          )}
          {renderField('Bases de datos digitales / Licencias', expediente.doc09.baseDatosDigitales, (v) =>
            onUpdate((p) => ({ ...p, doc09: { ...p.doc09, baseDatosDigitales: v } }))
          )}
          {renderField('Política de actualización bibliográfica', expediente.doc09.politicaActualizacion, (v) =>
            onUpdate((p) => ({ ...p, doc09: { ...p.doc09, politicaActualizacion: v } }))
          )}
        </div>

        <div className="flex items-center justify-between pt-2">
          <h4 className="text-xs font-bold text-slate-900">Títulos del acervo bibliográfico</h4>
          <button
            type="button"
            onClick={() =>
              onUpdate((p) => ({
                ...p,
                doc09: {
                  ...p.doc09,
                  acervo: [
                    ...p.doc09.acervo,
                    {
                      id: `lib-${Date.now()}`,
                      titulo: '',
                      autor: '',
                      editorial: '',
                      anio: '2023',
                      formato: 'Físico y Digital',
                      ejemplaresOLicencias: '3 ejemplares',
                      asignaturaRelacionada: '',
                    },
                  ],
                },
              }))
            }
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar título</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {expediente.doc09.acervo.map((b) => (
            <div key={b.id} className="border border-slate-200 rounded-xl p-3 bg-slate-50 grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <div className="md:col-span-3">
                <input
                  type="text"
                  value={b.titulo}
                  onChange={(e) => updateBook(b.id, { titulo: e.target.value })}
                  className={INPUT_CLASS}
                  placeholder="Título"
                />
              </div>
              <div className="md:col-span-2">
                <input
                  type="text"
                  value={b.autor}
                  onChange={(e) => updateBook(b.id, { autor: e.target.value })}
                  className={INPUT_CLASS}
                  placeholder="Autor"
                />
              </div>
              <div className="md:col-span-2">
                <input
                  type="text"
                  value={b.editorial}
                  onChange={(e) => updateBook(b.id, { editorial: e.target.value })}
                  className={INPUT_CLASS}
                  placeholder="Editorial"
                />
              </div>
              <div className="md:col-span-1">
                <input
                  type="text"
                  value={b.anio}
                  onChange={(e) => updateBook(b.id, { anio: e.target.value })}
                  className={`${INPUT_CLASS} tabular-nums`}
                  placeholder="Año"
                />
              </div>
              <div className="md:col-span-2">
                <input
                  type="text"
                  value={b.ejemplaresOLicencias}
                  onChange={(e) => updateBook(b.id, { ejemplaresOLicencias: e.target.value })}
                  className={INPUT_CLASS}
                  placeholder="Ejemp./Lic."
                />
              </div>
              <div className="md:col-span-1">
                <input
                  type="text"
                  value={b.asignaturaRelacionada}
                  onChange={(e) => updateBook(b.id, { asignaturaRelacionada: e.target.value })}
                  className={INPUT_CLASS}
                  placeholder="Clave"
                />
              </div>
              <div className="md:col-span-1 text-right">
                <button
                  type="button"
                  onClick={() =>
                    onUpdate((p) => ({
                      ...p,
                      doc09: {
                        ...p.doc09,
                        acervo: p.doc09.acervo.filter((x) => x.id !== b.id),
                      },
                    }))
                  }
                  className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (docId === 'doc10') {
    return (
      <div className="space-y-4">
        {renderField('Porcentaje mínimo de becas comprometido', expediente.doc10.porcentajeBecasOfrecido, (v) =>
          onUpdate((p) => ({ ...p, doc10: { ...p.doc10, porcentajeBecasOfrecido: v } }))
        )}
        {renderField('Compromisos adicionales ante SEDU Coahuila', expediente.doc10.compromisosAdicionales, (v) =>
          onUpdate((p) => ({ ...p, doc10: { ...p.doc10, compromisosAdicionales: v } }))
        , { type: 'textarea', rows: 4 })}
      </div>
    );
  }

  if (docId === 'doc11') {
    return (
      <div className="space-y-4">
        <div>
          <label className={LABEL_CLASS}>¿Acudirá gestor / apoderado a ventanilla DIREMyS?</label>
          <select
            value={expediente.doc11.aplicaGestor}
            onChange={(e) =>
              onUpdate((p) => ({
                ...p,
                doc11: {
                  ...p.doc11,
                  aplicaGestor: e.target.value as RvoeExpedienteData['doc11']['aplicaGestor'],
                },
              }))
            }
            className={INPUT_CLASS}
          >
            <option value="No, acude directamente el Representante Legal">No, acude directamente el Representante Legal</option>
            <option value="Sí, se autoriza gestor/apoderado">Sí, se autoriza gestor/apoderado</option>
          </select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {renderField('Nombre del apoderado / gestor', expediente.doc11.apoderadoNombre, (v) =>
            onUpdate((p) => ({ ...p, doc11: { ...p.doc11, apoderadoNombre: v } }))
          )}
          {renderField('Clave INE / Identificación', expediente.doc11.apoderadoIne, (v) =>
            onUpdate((p) => ({ ...p, doc11: { ...p.doc11, apoderadoIne: v } }))
          , { mono: true })}
          {renderField('Teléfono del gestor', expediente.doc11.apoderadoTelefono, (v) =>
            onUpdate((p) => ({ ...p, doc11: { ...p.doc11, apoderadoTelefono: v } }))
          , { mono: true })}
        </div>
        {renderField('Alcance de facultades otorgadas', expediente.doc11.alcancePoder, (v) =>
          onUpdate((p) => ({ ...p, doc11: { ...p.doc11, alcancePoder: v } }))
        , { type: 'textarea', rows: 3 })}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {renderField('Testigo 1 (Nombre completo)', expediente.doc11.testigo1Nombre, (v) =>
            onUpdate((p) => ({ ...p, doc11: { ...p.doc11, testigo1Nombre: v } }))
          )}
          {renderField('Testigo 1 (Núm. INE)', expediente.doc11.testigo1Ine, (v) =>
            onUpdate((p) => ({ ...p, doc11: { ...p.doc11, testigo1Ine: v } }))
          , { mono: true })}
          {renderField('Testigo 2 (Nombre completo)', expediente.doc11.testigo2Nombre, (v) =>
            onUpdate((p) => ({ ...p, doc11: { ...p.doc11, testigo2Nombre: v } }))
          )}
          {renderField('Testigo 2 (Núm. INE)', expediente.doc11.testigo2Ine, (v) =>
            onUpdate((p) => ({ ...p, doc11: { ...p.doc11, testigo2Ine: v } }))
          , { mono: true })}
        </div>
      </div>
    );
  }

  if (docId === 'doc12') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderField('Escritura pública constitutiva núm.', expediente.doc12.escrituraNumero, (v) =>
            onUpdate((p) => ({ ...p, doc12: { ...p.doc12, escrituraNumero: v } }))
          , { mono: true })}
          {renderField('Fecha de escritura', expediente.doc12.fechaEscritura, (v) =>
            onUpdate((p) => ({ ...p, doc12: { ...p.doc12, fechaEscritura: v } }))
          , { type: 'date' })}
          {renderField('Notario Público (Nombre y número)', expediente.doc12.notarioNombreNumero, (v) =>
            onUpdate((p) => ({ ...p, doc12: { ...p.doc12, notarioNombreNumero: v } }))
          )}
          {renderField('Distrito notarial', expediente.doc12.distritoNotarial, (v) =>
            onUpdate((p) => ({ ...p, doc12: { ...p.doc12, distritoNotarial: v } }))
          )}
          {renderField('Folio Mercantil / Registro Público', expediente.doc12.folioRegistroPublico, (v) =>
            onUpdate((p) => ({ ...p, doc12: { ...p.doc12, folioRegistroPublico: v } }))
          , { mono: true })}
          <div>
            <label className={LABEL_CLASS}>Revisión de Objeto Social (A.C. / Sociedad)</label>
            <select
              value={expediente.doc12.incluyeEducacionSuperior}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  doc12: {
                    ...p.doc12,
                    incluyeEducacionSuperior: e.target.value as RvoeExpedienteData['doc12']['incluyeEducacionSuperior'],
                  },
                }))
              }
              className={INPUT_CLASS}
            >
              <option value="Sí, ya incluye Educación Superior">Sí, ya incluye Educación Superior</option>
              <option value="Requiere ampliación de Objeto Social ante Notario">Requiere ampliación de Objeto Social ante Notario</option>
            </select>
          </div>
          {renderField('Poder notarial del representante (núm. y fecha)', expediente.doc12.poderNotarialNumero, (v) =>
            onUpdate((p) => ({ ...p, doc12: { ...p.doc12, poderNotarialNumero: v } }))
          )}
        </div>
        {renderField('Texto de la cláusula del Objeto Social (para cotejo)', expediente.doc12.clausulaObjetoSocial, (v) =>
          onUpdate((p) => ({ ...p, doc12: { ...p.doc12, clausulaObjetoSocial: v } }))
        , { type: 'textarea', rows: 3 })}
        {renderField('Notas de soporte documental (Acta, Poder, RFC, INE)', expediente.doc12.notasSoporteLegal, (v) =>
          onUpdate((p) => ({ ...p, doc12: { ...p.doc12, notasSoporteLegal: v } }))
        , { type: 'textarea', rows: 2 })}
      </div>
    );
  }

  if (docId === 'doc13') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderField('Concepto estatal PagaFácil', expediente.doc13.conceptoTramite, (v) =>
            onUpdate((p) => ({ ...p, doc13: { ...p.doc13, conceptoTramite: v } }))
          )}
          {renderField('Folio PagaFácil Coahuila', expediente.doc13.folioPagaFacil, (v) =>
            onUpdate((p) => ({ ...p, doc13: { ...p.doc13, folioPagaFacil: v } }))
          , { mono: true })}
          {renderField('Línea de captura', expediente.doc13.lineaCaptura, (v) =>
            onUpdate((p) => ({ ...p, doc13: { ...p.doc13, lineaCaptura: v } }))
          , { mono: true })}
          {renderField('Fecha de pago', expediente.doc13.fechaPago, (v) =>
            onUpdate((p) => ({ ...p, doc13: { ...p.doc13, fechaPago: v } }))
          , { type: 'date' })}
          {renderField('Banco / Caja recaudadora', expediente.doc13.bancoOCaja, (v) =>
            onUpdate((p) => ({ ...p, doc13: { ...p.doc13, bancoOCaja: v } }))
          )}
          {renderField('Monto pagado (MXN)', expediente.doc13.montoPagadoMxn, (v) =>
            onUpdate((p) => ({ ...p, doc13: { ...p.doc13, montoPagadoMxn: v } }))
          , { mono: true, placeholder: 'Ej. 12500.00' })}
          {renderField('Estatus del comprobante original', expediente.doc13.estatusComprobante, (v) =>
            onUpdate((p) => ({ ...p, doc13: { ...p.doc13, estatusComprobante: v } }))
          )}
        </div>
      </div>
    );
  }

  if (docId === 'doc14') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderField('Documento de ocupación legal (Escritura / Arrendamiento / Comodato)', expediente.doc14.tipoOcupacionDoc, (v) =>
            onUpdate((p) => ({ ...p, doc14: { ...p.doc14, tipoOcupacionDoc: v } }))
          )}
          {renderField('Vigencia del contrato / ocupación', expediente.doc14.vigenciaOcupacion, (v) =>
            onUpdate((p) => ({ ...p, doc14: { ...p.doc14, vigenciaOcupacion: v } }))
          )}
          {renderField('Folio Constancia de Uso de Suelo', expediente.doc14.folioUsoSuelo, (v) =>
            onUpdate((p) => ({ ...p, doc14: { ...p.doc14, folioUsoSuelo: v } }))
          , { mono: true })}
          {renderField('Municipio expedidor (Saltillo / Ramos Arizpe / etc.)', expediente.doc14.municipioUsoSuelo, (v) =>
            onUpdate((p) => ({ ...p, doc14: { ...p.doc14, municipioUsoSuelo: v } }))
          )}
          {renderField('Fecha de emisión Uso de Suelo', expediente.doc14.fechaUsoSuelo, (v) =>
            onUpdate((p) => ({ ...p, doc14: { ...p.doc14, fechaUsoSuelo: v } }))
          , { type: 'date' })}
          {renderField('Vigencia Uso de Suelo', expediente.doc14.vigenciaUsoSuelo, (v) =>
            onUpdate((p) => ({ ...p, doc14: { ...p.doc14, vigenciaUsoSuelo: v } }))
          )}
          {renderField('Perito que firma plano arquitectónico', expediente.doc14.peritoPlanoNombre, (v) =>
            onUpdate((p) => ({ ...p, doc14: { ...p.doc14, peritoPlanoNombre: v } }))
          )}
          {renderField('Cédula del perito del plano', expediente.doc14.peritoPlanoCedula, (v) =>
            onUpdate((p) => ({ ...p, doc14: { ...p.doc14, peritoPlanoCedula: v } }))
          , { mono: true })}
        </div>
        {renderField('Observaciones del inmueble y planos 1:100', expediente.doc14.notasInmueble, (v) =>
          onUpdate((p) => ({ ...p, doc14: { ...p.doc14, notasInmueble: v } }))
        , { type: 'textarea', rows: 2 })}
      </div>
    );
  }

  if (docId === 'doc15') {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderField('Perito de Seguridad Estructural', expediente.doc15.peritoEstructuralNombre, (v) =>
            onUpdate((p) => ({ ...p, doc15: { ...p.doc15, peritoEstructuralNombre: v } }))
          )}
          {renderField('Registro de Perito Estructural', expediente.doc15.registroPeritoEstructural, (v) =>
            onUpdate((p) => ({ ...p, doc15: { ...p.doc15, registroPeritoEstructural: v } }))
          , { mono: true })}
          {renderField('Vigencia Dictamen Seguridad Estructural', expediente.doc15.vigenciaSeguridadEstructural, (v) =>
            onUpdate((p) => ({ ...p, doc15: { ...p.doc15, vigenciaSeguridadEstructural: v } }))
          )}
          {renderField('Folio Visto Bueno y Plan de Contingencia (Protección Civil)', expediente.doc15.folioProteccionCivil, (v) =>
            onUpdate((p) => ({ ...p, doc15: { ...p.doc15, folioProteccionCivil: v } }))
          , { mono: true })}
          {renderField('Vigencia Protección Civil Estatal', expediente.doc15.vigenciaProteccionCivil, (v) =>
            onUpdate((p) => ({ ...p, doc15: { ...p.doc15, vigenciaProteccionCivil: v } }))
          )}
          {renderField('Aseguradora (Póliza Responsabilidad Civil)', expediente.doc15.aseguradoraPoliza, (v) =>
            onUpdate((p) => ({ ...p, doc15: { ...p.doc15, aseguradoraPoliza: v } }))
          )}
          {renderField('Número de Póliza', expediente.doc15.numeroPolizaSeguro, (v) =>
            onUpdate((p) => ({ ...p, doc15: { ...p.doc15, numeroPolizaSeguro: v } }))
          , { mono: true })}
          {renderField('Vigencia de la Póliza', expediente.doc15.vigenciaPolizaSeguro, (v) =>
            onUpdate((p) => ({ ...p, doc15: { ...p.doc15, vigenciaPolizaSeguro: v } }))
          )}
        </div>
        {renderField('Estatus del álbum fotográfico rubricado', expediente.doc15.evidenciaFotograficaLista, (v) =>
          onUpdate((p) => ({ ...p, doc15: { ...p.doc15, evidenciaFotograficaLista: v } }))
        , { type: 'textarea', rows: 2 })}
      </div>
    );
  }

  // doc16
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Opinión Técnica Académica CIFRHS (Área de la Salud)</label>
          <select
            value={expediente.doc16.aplicaCifrhs}
            onChange={(e) =>
              onUpdate((p) => ({
                ...p,
                doc16: {
                  ...p.doc16,
                  aplicaCifrhs: e.target.value as RvoeExpedienteData['doc16']['aplicaCifrhs'],
                },
              }))
            }
            className={INPUT_CLASS}
          >
            <option value="No aplica (Programa fuera del área de la Salud)">
              No aplica (Programa fuera del área de la Salud)
            </option>
            <option value="Sí aplica (Requiere Opinión Técnica Favorable CIFRHS)">
              Sí aplica (Requiere Opinión Técnica Favorable CIFRHS)
            </option>
          </select>
        </div>
        {renderField('Folio / Estatus CIFRHS', expediente.doc16.folioCifrhs, (v) =>
          onUpdate((p) => ({ ...p, doc16: { ...p.doc16, folioCifrhs: v } }))
        )}
        <div>
          <label className={LABEL_CLASS}>Programa de Investigación (Doctorado / Maestría)</label>
          <select
            value={expediente.doc16.aplicaProgramaInvestigacion}
            onChange={(e) =>
              onUpdate((p) => ({
                ...p,
                doc16: {
                  ...p.doc16,
                  aplicaProgramaInvestigacion: e.target.value as RvoeExpedienteData['doc16']['aplicaProgramaInvestigacion'],
                },
              }))
            }
            className={INPUT_CLASS}
          >
            <option value="No aplica">No aplica</option>
            <option value="Sí aplica (Posgrado / Doctorado con línea de investigación)">
              Sí aplica (Posgrado / Doctorado con línea de investigación)
            </option>
          </select>
        </div>
      </div>

      {expediente.doc16.aplicaProgramaInvestigacion.startsWith('Sí') &&
        renderField('Resumen de líneas y proyectos de investigación', expediente.doc16.resumenInvestigacion, (v) =>
          onUpdate((p) => ({ ...p, doc16: { ...p.doc16, resumenInvestigacion: v } }))
        , { type: 'textarea', rows: 3 })}

      <div className="border-t border-slate-200 pt-4">
        <h4 className="text-xs font-bold text-slate-900 mb-2">
          Checklist final de entrega física (Carpeta de aros) y digital (USB) en DIREMyS Saltillo
        </h4>
        <div className="space-y-2">
          {expediente.doc16.checklistEntrega.map((item) => (
            <label
              key={item.id}
              className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white cursor-pointer text-xs text-slate-800"
            >
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => {
                  const checked = e.target.checked;
                  onUpdate((p) => ({
                    ...p,
                    doc16: {
                      ...p.doc16,
                      checklistEntrega: p.doc16.checklistEntrega.map((c) =>
                        c.id === item.id ? { ...c, checked } : c
                      ),
                    },
                  }));
                }}
                className="mt-0.5 rounded border-slate-400"
              />
              <span className={item.checked ? 'line-through text-slate-500' : 'text-slate-900'}>
                {item.label}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};
