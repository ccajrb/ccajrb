import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Columns2,
  Download,
  Eye,
  FileDown,
  FileText,
  FolderPlus,
  PenLine,
  Search,
  Upload,
} from 'lucide-react';
import { ModuleStepGuide } from './ModuleStepGuide';
import {
  createDefaultExpediente,
  loadRvoeExpedientes,
  RVOE_COAHUILA_DOCS,
  saveRvoeExpedientes,
  type DocCompletionStatus,
  type RvoeCicloTipo,
  type RvoeExpedienteData,
  type RvoeModalidad,
  type RvoeNivel,
} from '../utils/rvoeCoahuilaDocs';
import {
  downloadFullRvoeExpedientePdf,
  downloadSingleRvoeDocPdf,
} from '../utils/rvoePdfGenerator';
import { RvoeDocumentEditor } from './RvoeDocumentEditor';
import { RvoeDocumentPreview } from './RvoeDocumentPreview';

const STATUS_TEXT: Record<DocCompletionStatus, { label: string; className: string }> = {
  pendiente: { label: 'Pendiente', className: 'text-slate-500' },
  en_edicion: { label: 'En edición', className: 'text-amber-700 font-medium' },
  completo: { label: 'Completo', className: 'text-emerald-700 font-semibold' },
};

export const RvoeCoahuilaApp: React.FC = () => {
  const [expedientes, setExpedientes] = useState<RvoeExpedienteData[]>(() =>
    loadRvoeExpedientes()
  );
  const [activeExpId, setActiveExpId] = useState<string>('');
  const [selectedDocId, setSelectedDocId] = useState<string>('doc01');
  const [docSearch, setDocSearch] = useState<string>('');
  const [viewMode, setViewMode] = useState<'edit' | 'split' | 'preview'>('split');
  const [masterOpen, setMasterOpen] = useState<boolean>(true);
  const [showNewProgramForm, setShowNewProgramForm] = useState<boolean>(false);
  const [newProgramName, setNewProgramName] = useState<string>('');
  const [feedbackMsg, setFeedbackMsg] = useState<string>('');
  const backupInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.title = 'Expediente RVOE Coahuila · SEDU / SEP Acuerdo 17/11/17';
  }, []);

  useEffect(() => {
    if (expedientes.length === 0) return;
    if (!activeExpId || !expedientes.some((e) => e.id === activeExpId)) {
      setActiveExpId(expedientes[0].id);
    }
  }, [expedientes, activeExpId]);

  const activeExp = useMemo(() => {
    return expedientes.find((e) => e.id === activeExpId) || expedientes[0];
  }, [expedientes, activeExpId]);

  const persistExpedientes = (next: RvoeExpedienteData[]) => {
    setExpedientes(next);
    saveRvoeExpedientes(next);
  };

  const updateActiveExpediente = (
    updater: (prev: RvoeExpedienteData) => RvoeExpedienteData,
    autoMarkEditing = true
  ) => {
    if (!activeExp) return;
    const nowIso = new Date().toISOString();
    const next = expedientes.map((exp) => {
      if (exp.id !== activeExp.id) return exp;
      const updated = updater(exp);
      const currentStatus = updated.docStatuses[selectedDocId] || 'pendiente';
      const nextStatuses =
        autoMarkEditing && currentStatus === 'pendiente'
          ? { ...updated.docStatuses, [selectedDocId]: 'en_edicion' as const }
          : updated.docStatuses;
      return {
        ...updated,
        tituloCorto: updated.master.nombrePrograma || updated.tituloCorto,
        docStatuses: nextStatuses,
        updatedAt: nowIso,
      };
    });
    persistExpedientes(next);
  };

  const activeDocDef = useMemo(() => {
    return RVOE_COAHUILA_DOCS.find((d) => d.id === selectedDocId) || RVOE_COAHUILA_DOCS[0];
  }, [selectedDocId]);

  const activeDocIndex = useMemo(() => {
    return RVOE_COAHUILA_DOCS.findIndex((d) => d.id === selectedDocId);
  }, [selectedDocId]);

  const filteredDocList = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    if (!q) return RVOE_COAHUILA_DOCS;
    return RVOE_COAHUILA_DOCS.filter(
      (d) =>
        d.numberLabel.includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.shortTitle.toLowerCase().includes(q)
    );
  }, [docSearch]);

  const completedCount = useMemo(() => {
    if (!activeExp) return 0;
    return RVOE_COAHUILA_DOCS.filter(
      (d) => activeExp.docStatuses[d.id] === 'completo'
    ).length;
  }, [activeExp]);

  if (!activeExp) return null;

  const handleCreateExpediente = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newProgramName.trim();
    if (!clean) return;
    const created = createDefaultExpediente(clean);
    // Inherit legal entity info from active expediente for convenience
    created.master.razonSocial = activeExp.master.razonSocial;
    created.master.tipoPersona = activeExp.master.tipoPersona;
    created.master.rfc = activeExp.master.rfc;
    created.master.representanteLegal = activeExp.master.representanteLegal;
    created.master.cargoRepresentante = activeExp.master.cargoRepresentante;
    created.master.identificacionRepresentante = activeExp.master.identificacionRepresentante;
    created.master.domicilioFiscal = activeExp.master.domicilioFiscal;
    created.master.telefonoContacto = activeExp.master.telefonoContacto;
    created.master.correoNotificaciones = activeExp.master.correoNotificaciones;
    created.master.nombrePlantelPropuesto = activeExp.master.nombrePlantelPropuesto;
    created.master.domicilioPlantel = activeExp.master.domicilioPlantel;
    created.master.municipioPlantel = activeExp.master.municipioPlantel;

    const next = [created, ...expedientes];
    persistExpedientes(next);
    setActiveExpId(created.id);
    setNewProgramName('');
    setShowNewProgramForm(false);
    setSelectedDocId('doc01');
  };

  const handleExportJsonBackup = () => {
    const blob = new Blob([JSON.stringify(expedientes, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Respaldo_RVOE_Coahuila_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFeedbackMsg('Respaldo JSON descargado en tu computadora.');
  };

  const handleImportJsonBackup = async (file: File | null) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.master) {
        persistExpedientes(parsed as RvoeExpedienteData[]);
        setActiveExpId(parsed[0].id);
        setFeedbackMsg('Respaldo restaurado correctamente.');
      } else {
        setFeedbackMsg('El archivo seleccionado no corresponde a un respaldo RVOE válido.');
      }
    } catch {
      setFeedbackMsg('No se pudo leer el archivo JSON de respaldo.');
    } finally {
      if (backupInputRef.current) backupInputRef.current.value = '';
    }
  };

  const currentDocStatus: DocCompletionStatus =
    activeExp.docStatuses[selectedDocId] || 'pendiente';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar: strict 3-zone contract */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-6">
        <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          Expediente RVOE Coahuila
        </span>

        <nav className="hidden md:flex items-center gap-6 text-xs sm:text-sm font-medium text-slate-600">
          <a
            href="#editor-rvoe"
            onClick={(e) => {
              e.preventDefault();
              setViewMode('edit');
            }}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            16 Formatos
          </a>
          <a
            href="#vista-sep"
            onClick={(e) => {
              e.preventDefault();
              setViewMode('preview');
            }}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Formato SEP
          </a>
          <a
            href="https://www.seducoahuila.gob.mx"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Portal SEDU
          </a>
          <a
            href="https://www.pagafacil.gob.mx"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            PagaFácil
          </a>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => downloadFullRvoeExpedientePdf(activeExp)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Descargar Expediente PDF</span>
          </button>
        </div>
      </header>

      {/* Workspace Toolbar: Program Selector + Master Data Toggle + Backup */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="exp-select" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
              Programa / RVOE:
            </label>
            <select
              id="exp-select"
              value={activeExp.id}
              onChange={(e) => setActiveExpId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 max-w-xs"
            >
              {expedientes.map((exp) => (
                <option key={exp.id} value={exp.id}>
                  {exp.master.nombrePrograma || exp.tituloCorto}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowNewProgramForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>Nuevo programa</span>
            </button>

            <span className="text-xs text-slate-500 tabular-nums">
              {completedCount} / {RVOE_COAHUILA_DOCS.length} documentos completos · Guardado automático
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMasterOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Datos Base Compartidos</span>
              {masterOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={handleExportJsonBackup}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Respaldo</span>
            </button>

            <input
              ref={backupInputRef}
              type="file"
              accept=".json"
              onChange={(e) => handleImportJsonBackup(e.target.files?.[0] || null)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => backupInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Restaurar</span>
            </button>
          </div>
        </div>

        {showNewProgramForm && (
          <form
            onSubmit={handleCreateExpediente}
            className="max-w-[1440px] mx-auto mt-3 pt-3 border-t border-slate-200 flex flex-col sm:flex-row gap-2"
          >
            <input
              type="text"
              value={newProgramName}
              onChange={(e) => setNewProgramName(e.target.value)}
              placeholder="Ej. Licenciatura en Derecho / Maestría en Educación"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Crear expediente
            </button>
          </form>
        )}

        {feedbackMsg && (
          <p className="max-w-[1440px] mx-auto mt-2 text-xs text-emerald-700 font-medium">
            {feedbackMsg}
          </p>
        )}
      </div>

      {/* Collapsible Shared Master Institutional Data */}
      {masterOpen && (
        <section className="bg-slate-100 border-b border-slate-200 px-4 sm:px-6 py-4">
          <div className="max-w-[1440px] mx-auto bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-100">
              <div>
                <h2 className="text-xs sm:text-sm font-bold text-slate-900">
                  Datos Base Compartidos (se rellenan automáticamente en los 16 formatos)
                </h2>
                <p className="text-[11px] text-slate-500">
                  Captura una sola vez tu A.C., representante legal, domicilio en Coahuila y nombre de la carrera.
                </p>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                Acuerdo 17/11/17 · SEDU DIREMyS
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Nombre de la Carrera / Programa *
                </label>
                <input
                  type="text"
                  value={activeExp.master.nombrePrograma}
                  onChange={(e) =>
                    updateActiveExpediente(
                      (p) => ({ ...p, master: { ...p.master, nombrePrograma: e.target.value } }),
                      false
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Nivel Educativo
                </label>
                <select
                  value={activeExp.master.nivelEducativo}
                  onChange={(e) =>
                    updateActiveExpediente(
                      (p) => ({
                        ...p,
                        master: { ...p.master, nivelEducativo: e.target.value as RvoeNivel },
                      }),
                      false
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                >
                  <option value="Técnico Superior Universitario (TSU)">TSU</option>
                  <option value="Licenciatura">Licenciatura</option>
                  <option value="Especialidad">Especialidad</option>
                  <option value="Maestría">Maestría</option>
                  <option value="Doctorado">Doctorado</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Modalidad
                </label>
                <select
                  value={activeExp.master.modalidad}
                  onChange={(e) =>
                    updateActiveExpediente(
                      (p) => ({
                        ...p,
                        master: { ...p.master, modalidad: e.target.value as RvoeModalidad },
                      }),
                      false
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                >
                  <option value="Escolarizada">Escolarizada (Presencial)</option>
                  <option value="Mixta">Mixta (Híbrida)</option>
                  <option value="No Escolarizada (En Línea)">No Escolarizada (En Línea)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Tipo y Núm. de Ciclos
                </label>
                <div className="flex gap-1.5">
                  <select
                    value={activeExp.master.tipoCiclo}
                    onChange={(e) =>
                      updateActiveExpediente(
                        (p) => ({
                          ...p,
                          master: { ...p.master, tipoCiclo: e.target.value as RvoeCicloTipo },
                        }),
                        false
                      )
                    }
                    className="w-1/2 rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-slate-900"
                  >
                    <option value="Cuatrimestral">Cuatrimestral</option>
                    <option value="Semestral">Semestral</option>
                    <option value="Trimestral">Trimestral</option>
                    <option value="Modular">Modular</option>
                  </select>
                  <input
                    type="text"
                    value={activeExp.master.numeroCiclos}
                    onChange={(e) =>
                      updateActiveExpediente(
                        (p) => ({ ...p, master: { ...p.master, numeroCiclos: e.target.value } }),
                        false
                      )
                    }
                    placeholder="9 cuatrimestres"
                    className="w-1/2 rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Razón Social (A.C. / S.C. / Particular)
                </label>
                <input
                  type="text"
                  value={activeExp.master.razonSocial}
                  onChange={(e) =>
                    updateActiveExpediente(
                      (p) => ({ ...p, master: { ...p.master, razonSocial: e.target.value } }),
                      false
                    )
                  }
                  placeholder="Ej. Instituto Educativo..., A.C."
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Representante Legal
                </label>
                <input
                  type="text"
                  value={activeExp.master.representanteLegal}
                  onChange={(e) =>
                    updateActiveExpediente(
                      (p) => ({ ...p, master: { ...p.master, representanteLegal: e.target.value } }),
                      false
                    )
                  }
                  placeholder="Nombre completo"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Nombre Propuesto de la Universidad
                </label>
                <input
                  type="text"
                  value={activeExp.master.nombrePlantelPropuesto}
                  onChange={(e) =>
                    updateActiveExpediente(
                      (p) => ({
                        ...p,
                        master: { ...p.master, nombrePlantelPropuesto: e.target.value },
                      }),
                      false
                    )
                  }
                  placeholder="Denominación del plantel"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Municipio y Fecha de Documentos
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={activeExp.master.municipioPlantel}
                    onChange={(e) =>
                      updateActiveExpediente(
                        (p) => ({
                          ...p,
                          master: { ...p.master, municipioPlantel: e.target.value },
                        }),
                        false
                      )
                    }
                    className="w-1/2 rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-slate-900"
                    placeholder="Saltillo"
                  />
                  <input
                    type="date"
                    value={activeExp.master.fechaElaboracion}
                    onChange={(e) =>
                      updateActiveExpediente(
                        (p) => ({
                          ...p,
                          master: { ...p.master, fechaElaboracion: e.target.value },
                        }),
                        false
                      )
                    }
                    className="w-1/2 rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Split Workspace: Left = 16 Numbered Docs Sidebar | Right = Editor & Live SEP Preview */}
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-4 print:hidden">
        <ModuleStepGuide moduleId="rvoe" compact />
      </div>
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row gap-5">
        {/* Left Sidebar: 16 Numbered Documents */}
        <aside className="w-full lg:w-[310px] shrink-0">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden lg:sticky lg:top-4">
            <div className="p-3.5 border-b border-slate-200">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                Documentos del Expediente (01–16)
              </h2>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder="Filtrar por número o nombre..."
                  className="w-full rounded-lg border border-slate-300 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 focus:border-slate-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100 max-h-[68vh] overflow-y-auto">
              {filteredDocList.map((doc) => {
                const isActive = doc.id === selectedDocId;
                const status = activeExp.docStatuses[doc.id] || 'pendiente';
                const statusInfo = STATUS_TEXT[status];

                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`w-full text-left px-3.5 py-2.5 transition-colors flex items-start gap-2.5 cursor-pointer ${
                      isActive ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-900'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-bold tabular-nums shrink-0 mt-0.5 ${
                        isActive ? 'text-amber-300' : 'text-slate-500'
                      }`}
                    >
                      {doc.numberLabel}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-semibold truncate ${isActive ? 'text-white' : 'text-slate-900'}`}>
                        {doc.shortTitle}
                      </p>
                      <div className="flex items-center gap-1.5 text-[11px] mt-0.5">
                        <span className={isActive ? 'text-slate-300' : 'text-slate-500'}>
                          {doc.code}
                        </span>
                        <span aria-hidden="true" className={isActive ? 'text-slate-500' : 'text-slate-300'}>
                          ·
                        </span>
                        <span className={isActive ? 'text-emerald-300 font-medium' : statusInfo.className}>
                          {statusInfo.label}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Main Content Area */}
        <section className="flex-1 min-w-0 space-y-4">
          {/* Active Document Action Header */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-bold text-slate-900">
                    Documento {activeDocDef.numberLabel} de 16
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeDocDef.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeDocDef.authorityBasis}</span>
                  {activeDocDef.blueInkSignature && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-blue-700 font-medium">Firma tinta azul</span>
                    </>
                  )}
                </div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
                  {activeDocDef.title}
                </h1>
                <p className="text-xs text-slate-600 mt-1">{activeDocDef.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  aria-label="Estado del documento"
                  value={currentDocStatus}
                  onChange={(e) => {
                    const nextSt = e.target.value as DocCompletionStatus;
                    updateActiveExpediente(
                      (p) => ({
                        ...p,
                        docStatuses: { ...p.docStatuses, [selectedDocId]: nextSt },
                      }),
                      false
                    );
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800"
                >
                  <option value="pendiente">Estado: Pendiente</option>
                  <option value="en_edicion">Estado: En edición</option>
                  <option value="completo">Estado: Completo</option>
                </select>

                <button
                  type="button"
                  onClick={() => downloadSingleRvoeDocPdf(activeExp, selectedDocId)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Descargar PDF (Doc {activeDocDef.numberLabel})</span>
                </button>
              </div>
            </div>

            {/* Bottom toolbar inside card: Edit / Split / Preview + Prev/Next Doc */}
            <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setViewMode('edit')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === 'edit'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <PenLine className="w-3.5 h-3.5" />
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('split')}
                  className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === 'split'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  <span>Editar + Vista SEP</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('preview')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    viewMode === 'preview'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Vista Oficial SEP</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeDocIndex <= 0}
                  onClick={() => {
                    if (activeDocIndex > 0) {
                      setSelectedDocId(RVOE_COAHUILA_DOCS[activeDocIndex - 1].id);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Anterior</span>
                </button>
                <button
                  type="button"
                  disabled={activeDocIndex >= RVOE_COAHUILA_DOCS.length - 1}
                  onClick={() => {
                    if (activeDocIndex < RVOE_COAHUILA_DOCS.length - 1) {
                      setSelectedDocId(RVOE_COAHUILA_DOCS[activeDocIndex + 1].id);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Editor / Preview Grid */}
          <div
            className={
              viewMode === 'split'
                ? 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-start'
                : 'block'
            }
          >
            {(viewMode === 'edit' || viewMode === 'split') && (
              <div
                className={`${
                  viewMode === 'split' ? 'xl:col-span-6' : ''
                } bg-white border border-slate-200 rounded-xl p-5`}
              >
                <RvoeDocumentEditor
                  expediente={activeExp}
                  docId={selectedDocId}
                  onUpdate={(updater) => updateActiveExpediente(updater, true)}
                />
              </div>
            )}

            {(viewMode === 'preview' || viewMode === 'split') && (
              <div className={viewMode === 'split' ? 'xl:col-span-6' : ''}>
                <RvoeDocumentPreview expediente={activeExp} docId={selectedDocId} />
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
