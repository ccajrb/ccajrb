import React, { useMemo, useRef, useState } from 'react';
import type * as XLSX from 'xlsx';
import {
  AlertCircle,
  BookUser,
  CheckCircle2,
  Cloud,
  FileSpreadsheet,
  LogIn,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DirectoryEntry,
  DirectoryMapping,
  RawSheetData,
  autoDetectDirectoryMapping,
  extractSheetRows,
  formatPhoneDisplay,
  processDirectoryRows,
  readWorkbookFromFile,
} from '../utils/cobranzaParser';
import {
  CobranzaDirectoryMeta,
  deleteCobranzaDirectory,
  formatShortDateEs,
  saveCobranzaDirectory,
} from '../utils/cobranzaFirebaseService';

interface CobranzaDirectoryTabProps {
  meta: CobranzaDirectoryMeta | null;
  entries: DirectoryEntry[];
  matchedDebtorsCount: number;
  phonesFilledCount: number;
  totalDebtorsLoaded: number;
  isStaffAuthorized: boolean;
  isAdmin: boolean;
  staffLabel: string;
  onDirectoryUpdated: (meta: CobranzaDirectoryMeta | null, entries: DirectoryEntry[]) => void;
  onRequestAuth: (reason: string) => void;
  onShowToast: (msg: string) => void;
}

const DIR_MAPPING_FIELDS: {
  key: keyof DirectoryMapping;
  label: string;
  hint?: string;
}[] = [
  { key: 'clave', label: 'CLAVE' },
  { key: 'matricula', label: 'MATRÍCULA' },
  { key: 'lastNameP', label: 'APELLIDO P.' },
  { key: 'lastNameM', label: 'APELLIDO M.' },
  { key: 'firstName', label: 'NOMBRE' },
  { key: 'nivel', label: 'NIVEL' },
  { key: 'group', label: 'GRADO-GRUPO' },
  { key: 'cellPhone', label: 'CELULAR', hint: 'Principal / WhatsApp' },
  { key: 'phone', label: 'TELEFONO', hint: 'Casa / Fijo / Alterno' },
  { key: 'tutorName', label: 'PADRE / TUTOR (opcional)' },
  { key: 'tutorPhone', label: 'TEL. TUTOR (opcional)' },
];

export const CobranzaDirectoryTab: React.FC<CobranzaDirectoryTabProps> = ({
  meta,
  entries,
  matchedDebtorsCount,
  phonesFilledCount,
  totalDebtorsLoaded,
  isStaffAuthorized,
  isAdmin,
  staffLabel,
  onDirectoryUpdated,
  onRequestAuth,
  onShowToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [stagedSheet, setStagedSheet] = useState<RawSheetData | null>(null);
  const [mapping, setMapping] = useState<DirectoryMapping>({
    clave: '',
    matricula: '',
    lastNameP: '',
    lastNameM: '',
    firstName: '',
    nivel: '',
    group: '',
    phone: '',
    cellPhone: '',
    tutorName: '',
    tutorPhone: '',
  });
  const [showMapper, setShowMapper] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const stagedEntries = useMemo(() => {
    if (!stagedSheet) return null;
    return processDirectoryRows(stagedSheet.rows, mapping);
  }, [stagedSheet, mapping]);

  const activeEntries = stagedEntries ?? entries;
  const isStaged = stagedEntries !== null;

  const stats = useMemo(() => {
    const total = activeEntries.length;
    const withPhone = activeEntries.filter((e) => Boolean(e.phone)).length;
    const withAlt = activeEntries.filter((e) => Boolean(e.altPhone)).length;
    const withTutor = activeEntries.filter((e) => Boolean(e.tutorName || e.tutorPhone)).length;
    return { total, withPhone, withAlt, withTutor };
  }, [activeEntries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeEntries;
    return activeEntries.filter((e) => {
      const hay = `${e.clave} ${e.matricula} ${e.fullName} ${e.nivel} ${e.group} ${e.phone} ${e.altPhone} ${e.tutorName} ${e.tutorPhone}`.toLowerCase();
      return hay.includes(q);
    });
  }, [activeEntries, searchQuery]);

  const handleFile = async (file: File) => {
    setErrorMsg('');
    setConfirmDelete(false);
    try {
      const wb = await readWorkbookFromFile(file);
      if (!wb.SheetNames.length) {
        setErrorMsg('El archivo no contiene hojas de cálculo.');
        return;
      }
      const raw = extractSheetRows(wb, wb.SheetNames[0], file.name);
      if (raw.rows.length === 0) {
        setErrorMsg('No se encontraron filas de alumnos en la primera hoja.');
        return;
      }
      const detected = autoDetectDirectoryMapping(raw.headers);
      setWorkbook(wb);
      setStagedSheet(raw);
      setMapping(detected);
      const parsed = processDirectoryRows(raw.rows, detected);
      // Apply immediately in-session so matching works right away
      onDirectoryUpdated(meta, parsed);
      setShowMapper(!detected.cellPhone && !detected.phone);
      onShowToast(
        isStaffAuthorized
          ? `Se leyeron ${parsed.length} alumnos. Revisa las columnas y pulsa "Guardar en la nube".`
          : `Se cargaron ${parsed.length} alumnos en esta sesión para completar teléfonos.`
      );
    } catch {
      setErrorMsg(
        'No se pudo leer el archivo. Sube un Excel (.xlsx, .xls) o CSV válido con el listado general.'
      );
    }
  };

  const handleSheetChange = (nextSheet: string) => {
    if (!workbook || !stagedSheet) return;
    const raw = extractSheetRows(workbook, nextSheet, stagedSheet.fileName);
    const detected = autoDetectDirectoryMapping(raw.headers);
    setStagedSheet(raw);
    setMapping(detected);
    const parsed = processDirectoryRows(raw.rows, detected);
    onDirectoryUpdated(meta, parsed);
  };

  const handleUpdateMapping = (key: keyof DirectoryMapping, value: string) => {
    const next = { ...mapping, [key]: value };
    setMapping(next);
    if (stagedSheet) {
      onDirectoryUpdated(meta, processDirectoryRows(stagedSheet.rows, next));
    }
  };

  const handleSaveCloud = async () => {
    if (!isStaffAuthorized) {
      onRequestAuth(
        'Inicia sesión con tu cuenta de Control Escolar para guardar el directorio y reutilizarlo cada semana sin volver a subirlo.'
      );
      return;
    }
    if (activeEntries.length === 0) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const savedMeta = await saveCobranzaDirectory({
        fileName: stagedSheet?.fileName || meta?.fileName || 'Listado_General.xlsx',
        entries: activeEntries,
        updatedByName: staffLabel || 'Personal de caja',
      });
      onDirectoryUpdated(savedMeta, activeEntries);
      setStagedSheet(null);
      setWorkbook(null);
      setShowMapper(false);
      onShowToast(`Directorio guardado en la nube (${savedMeta.totalEntries} alumnos).`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo guardar el directorio en la nube.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCloud = async () => {
    if (!meta || !isAdmin) return;
    setDeleting(true);
    setErrorMsg('');
    try {
      await deleteCobranzaDirectory(meta.chunkCount);
      onDirectoryUpdated(null, []);
      setStagedSheet(null);
      setWorkbook(null);
      setConfirmDelete(false);
      onShowToast('Directorio eliminado de la nube.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo eliminar el directorio.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleFile(f);
          e.target.value = '';
        }}
      />

      {/* Header & Upload Section */}
      <section className="rounded-2xl border border-[#D4DCDE] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[#0F1F2E] flex items-center gap-2">
              <BookUser className="w-5 h-5 text-[#0F766E] shrink-0" />
              <span>Directorio de contactos (Padrón General)</span>
            </h2>
            <p className="text-xs text-[#526370] mt-1 max-w-2xl leading-relaxed">
              Sube tu listado general <strong>una sola vez</strong> para cruzar automáticamente{' '}
              <strong>CELULAR</strong> (principal / WhatsApp) y <strong>TELEFONO</strong> (alterno /
              casa) contra cada reporte semanal de deudores por Clave, Matrícula o nombre completo.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#0F766E] bg-white hover:bg-[#E9F5F2] text-[#0F766E] text-xs font-bold cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{activeEntries.length > 0 ? 'Reemplazar Excel' : 'Subir listado general'}</span>
            </button>
            {isStaged && activeEntries.length > 0 && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveCloud()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {isStaffAuthorized ? <Cloud className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                <span>
                  {saving
                    ? 'Guardando...'
                    : isStaffAuthorized
                      ? 'Guardar en la nube'
                      : 'Iniciar sesión y guardar'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Saved metadata banner */}
        {meta && !isStaged && (
          <div className="rounded-xl border border-[#A7D8CE] bg-[#F2FAF8] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#0F766E] min-w-0">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="truncate">
                Guardado en la nube: <strong className="text-[#0F1F2E]">{meta.fileName}</strong> ·{' '}
                Actualizado el {formatShortDateEs(meta.updatedAt.slice(0, 10))}
                {meta.updatedByName ? ` por ${meta.updatedByName}` : ''}
              </span>
            </div>
            {isAdmin &&
              (!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9F1239] hover:underline cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar</span>
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 shrink-0">
                  <span className="text-[#9F1239] font-semibold">¿Borrar directorio?</span>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => void handleDeleteCloud()}
                    className="px-2.5 py-1 rounded bg-[#9F1239] text-white text-[11px] font-bold cursor-pointer"
                  >
                    {deleting ? 'Borrando...' : 'Sí, borrar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2 py-1 rounded border border-[#CBD6D8] bg-white text-[#3C505A] text-[11px] cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              ))}
          </div>
        )}

        {/* Staged unsaved warning */}
        {isStaged && (
          <div className="rounded-xl border border-[#F2D591] bg-[#FEF8E8] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#92400E]">
            <span>
              Vista previa cargada: <strong>{stagedSheet?.fileName}</strong> ({activeEntries.length}{' '}
              alumnos). Ya está cruzando teléfonos en esta sesión;{' '}
              {isStaffAuthorized
                ? 'pulsa "Guardar en la nube" para conservarlo permanentemente.'
                : 'inicia sesión para guardarlo y no volver a subirlo cada semana.'}
            </span>
            <button
              type="button"
              onClick={() => setShowMapper((s) => !s)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E6C570] bg-white text-[#0F1F2E] font-semibold cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Ajustar columnas</span>
            </button>
          </div>
        )}

        {/* Dropzone when empty */}
        {activeEntries.length === 0 && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) void handleFile(f);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-[#0F766E] bg-[#E9F5F2]'
                : 'border-[#B8C7CB] bg-[#FAFCFB] hover:border-[#0F766E] hover:bg-[#F2FAF8]'
            }`}
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#E9F5F2] text-[#0F766E] flex items-center justify-center mb-3">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <p className="text-sm sm:text-base font-bold text-[#0F1F2E]">
              Haz clic para seleccionar tu listado general (.xlsx, .xls, .csv) o arrástralo aquí
            </p>
            <p className="text-xs text-[#526370] mt-2 max-w-xl mx-auto">
              Detecta automáticamente tus columnas:{' '}
              <strong>
                CLAVE, MATRICULA, APELLIDO P., APELLIDO M., NOMBRE, NIVEL, GRADO-GRUPO, TELEFONO,
                CELULAR
              </strong>
              .
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-[#F1B6B6] bg-[#FEEEEE] px-4 py-3 text-xs text-[#991B1B] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Column mapper for staged Excel */}
        {stagedSheet && showMapper && (
          <div className="pt-3 border-t border-[#E5EAEB] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-[#4C6069]">
                Verifica cómo se asignaron las columnas de <strong>{stagedSheet.fileName}</strong>:
              </p>
              {stagedSheet.sheetNames.length > 1 && (
                <select
                  value={stagedSheet.activeSheet}
                  onChange={(e) => handleSheetChange(e.target.value)}
                  className="text-xs border border-[#CBD6D8] rounded-md px-2.5 py-1 bg-white text-[#0F1F2E]"
                >
                  {stagedSheet.sheetNames.map((sn) => (
                    <option key={sn} value={sn}>
                      Hoja: {sn}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {DIR_MAPPING_FIELDS.map((f) => (
                <label key={f.key} className="block space-y-1">
                  <span className="text-[11px] font-semibold text-[#3C505A]">
                    {f.label}
                    {f.hint && <span className="font-normal text-[#64748B]"> · {f.hint}</span>}
                  </span>
                  <select
                    value={mapping[f.key]}
                    onChange={(e) => handleUpdateMapping(f.key, e.target.value)}
                    className="w-full text-xs border border-[#CBD6D8] rounded-lg px-2.5 py-1.5 bg-white text-[#0F1F2E]"
                  >
                    <option value="">— No usar —</option>
                    {stagedSheet.headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* KPI Strip */}
      {activeEntries.length > 0 && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-xl border border-[#D4DCDE] bg-white p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#526370] font-semibold">
              Alumnos en directorio
            </p>
            <p className="text-2xl font-extrabold text-[#0F1F2E] mt-1 tabular-nums">
              {stats.total}
            </p>
            <p className="text-[11px] text-[#526370] mt-0.5">Base reutilizable</p>
          </div>
          <div className="rounded-xl border border-[#A7D8CE] bg-white p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E] font-semibold">
              Con celular / teléfono
            </p>
            <p className="text-2xl font-extrabold text-[#0F766E] mt-1 tabular-nums">
              {stats.withPhone}
            </p>
            <p className="text-[11px] text-[#0F766E] mt-0.5">
              {stats.total > 0 ? Math.round((stats.withPhone / stats.total) * 100) : 0}% con número
              principal
            </p>
          </div>
          <div className="rounded-xl border border-[#D4DCDE] bg-white p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#526370] font-semibold">
              Con 2° teléfono
            </p>
            <p className="text-2xl font-extrabold text-[#0F1F2E] mt-1 tabular-nums">
              {stats.withAlt + stats.withTutor}
            </p>
            <p className="text-[11px] text-[#526370] mt-0.5">Teléfono fijo o tutor</p>
          </div>
          <div className="rounded-xl border border-[#D4DCDE] bg-[#F2FAF8] p-4">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#0F766E] font-semibold">
              Cruce reporte actual
            </p>
            <p className="text-2xl font-extrabold text-[#0F1F2E] mt-1 tabular-nums">
              {totalDebtorsLoaded > 0 ? `${matchedDebtorsCount}/${totalDebtorsLoaded}` : '—'}
            </p>
            <p className="text-[11px] text-[#0F766E] mt-0.5">
              {totalDebtorsLoaded > 0
                ? `${phonesFilledCount} teléfonos completados`
                : 'Sube tu reporte de deudores'}
            </p>
          </div>
        </section>
      )}

      {/* Searchable preview table */}
      {activeEntries.length > 0 && (
        <section className="rounded-xl border border-[#D4DCDE] bg-white overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5EAEB] bg-[#F8FAFA] flex flex-wrap items-center justify-between gap-2.5">
            <label className="relative flex-1 min-w-[220px] max-w-md flex items-center">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por clave, matrícula, nombre, grupo o teléfono..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#CBD6D8] text-xs bg-white text-[#0F1F2E] focus:outline-none focus:border-[#0F766E]"
              />
            </label>
            <span className="text-xs text-[#526370] tabular-nums">
              Mostrando <strong className="text-[#0F1F2E]">{Math.min(filteredEntries.length, 150)}</strong>{' '}
              de {filteredEntries.length} registro(s)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F4F6F5] border-b border-[#DCE3E5] font-mono text-[10px] uppercase text-[#4C6069]">
                <tr>
                  <th className="px-4 py-2.5">Clave / Matrícula</th>
                  <th className="px-3 py-2.5">Alumno (nombre completo)</th>
                  <th className="px-3 py-2.5">Nivel / Grado-Grupo</th>
                  <th className="px-3 py-2.5">Celular / Principal</th>
                  <th className="px-4 py-2.5">Teléfono alterno / Tutor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1F2]">
                {filteredEntries.slice(0, 150).map((e, idx) => (
                  <tr key={`${e.clave}-${e.matricula}-${idx}`} className="hover:bg-[#F7FAFA]">
                    <td className="px-4 py-2 font-mono text-[11px] text-[#3C505A] whitespace-nowrap">
                      {[e.clave, e.matricula && e.matricula !== e.clave ? e.matricula : '']
                        .filter(Boolean)
                        .join(' · ') || '—'}
                    </td>
                    <td className="px-3 py-2 font-semibold text-[#0F1F2E]">{e.fullName || '—'}</td>
                    <td className="px-3 py-2 text-[#4C6069]">
                      {[e.nivel, e.group].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] text-[#0F766E] font-semibold whitespace-nowrap">
                      {formatPhoneDisplay(e.phone) || <span className="text-[#94A3B8]">—</span>}
                    </td>
                    <td className="px-4 py-2 text-[#3C505A]">
                      {e.tutorName && <span className="font-medium mr-1.5">{e.tutorName}</span>}
                      {formatPhoneDisplay(e.tutorPhone || e.altPhone) ? (
                        <span className="font-mono text-[11px]">
                          {formatPhoneDisplay(e.tutorPhone || e.altPhone)}
                        </span>
                      ) : !e.tutorName ? (
                        <span className="text-[#94A3B8]">—</span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredEntries.length > 150 && (
            <div className="px-4 py-2 bg-[#F8FAFA] border-t border-[#E5EAEB] text-[11px] text-[#526370]">
              Se muestran los primeros 150 registros. Usa el buscador para verificar cualquier alumno.
            </div>
          )}
        </section>
      )}
    </div>
  );
};
