import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import type { CampusId } from '../campusConfig';
import {
  provisionTeacherAccount,
  saveAcademicAssignment,
  type AcademicCampusScope,
  type AcademicProgram,
} from '../utils/academicService';
import { adminCreateStaffUser } from '../utils/campanasFirebaseService';
import {
  ALL_MODULE_IDS,
  saveStaffPermissions,
  type AdminModuleId,
} from '../utils/staffPermissionsService';
import {
  downloadStaffImportTemplate,
  exportImportedCredentialsExcel,
  formatSemesterLabel,
  matchProgramsForTeacher,
  normalizeSemesterNumber,
  parseStaffImportFile,
  saveTeacherProfileMeta,
  sortStaffImportRows,
  STANDARD_TEACHER_PROFILES,
  type ImportedCredentialRow,
  type ImportedStaffRole,
  type ParsedStaffRow,
} from '../utils/staffBulkImport';

interface StaffBulkImportPanelProps {
  adminUid: string;
  defaultCampus: CampusId;
  programs?: AcademicProgram[];
  existingTeachers: Array<{ uid: string; email: string; fullName: string }>;
  onCompleted: () => Promise<void> | void;
  title?: string;
  compact?: boolean;
}

const ROLE_LABELS: Record<ImportedStaffRole, string> = {
  docente: 'Docente',
  secretaria: 'Administrativo / Secretaria',
  asesor: 'Asesor / Promotor',
  admin: 'Administrador',
};

const ROLE_BADGE_CLASSES: Record<ImportedStaffRole, string> = {
  docente: 'bg-sky-50 border-sky-200 text-sky-800',
  secretaria: 'bg-amber-50 border-amber-200 text-amber-800',
  asesor: 'bg-teal-50 border-teal-200 text-teal-800',
  admin: 'bg-indigo-50 border-indigo-200 text-indigo-800',
};

function defaultModulesForRole(role: ImportedStaffRole): AdminModuleId[] {
  if (role === 'admin') return ALL_MODULE_IDS;
  if (role === 'secretaria') return ['escolar', 'cobranza'];
  if (role === 'asesor') return ['campanas', 'escolar'];
  return ['academico'];
}

function campusLabel(c: AcademicCampusScope): string {
  if (c === 'ramos-arizpe') return 'Ramos Arizpe';
  if (c === 'ambos') return 'Ambos';
  return 'Saltillo';
}

export const StaffBulkImportPanel: React.FC<StaffBulkImportPanelProps> = ({
  adminUid,
  defaultCampus,
  programs = [],
  existingTeachers,
  onCompleted,
  title = 'Carga masiva de Maestros y Personal desde archivo',
  compact = false,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [rows, setRows] = useState<ParsedStaffRow[]>([]);
  const [autoAssignSubjects, setAutoAssignSubjects] = useState<boolean>(programs.length > 0);
  const [roleFilter, setRoleFilter] = useState<'todos' | 'docente' | 'personal'>('todos');
  const [sortView, setSortView] = useState<'maestro' | 'perfil_semestre'>('maestro');
  const [parsing, setParsing] = useState(false);
  const [importing, setImporting] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [sourceFileName, setSourceFileName] = useState('');
  const [banner, setBanner] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [exportedCreds, setExportedCreds] = useState<ImportedCredentialRow[]>([]);

  const programMap = useMemo(() => {
    const map = new Map<string, AcademicProgram>();
    programs.forEach((p) => map.set(p.id, p));
    return map;
  }, [programs]);

  const sortedPrograms = useMemo(() => {
    return [...programs].sort((a, b) => {
      const sa = normalizeSemesterNumber(a.semester);
      const sb = normalizeSemesterNumber(b.semester);
      if (sa !== sb) return sa - sb;
      return a.subject.localeCompare(b.subject, 'es');
    });
  }, [programs]);

  const stats = useMemo(() => {
    const selected = rows.filter((r) => r.selected);
    const teachers = rows.filter((r) => r.role === 'docente');
    const staff = rows.filter((r) => r.role !== 'docente');
    const matched = teachers.filter((r) => r.matchedProgramIds.length > 0);
    const missingEmail = selected.filter(
      (r) => !r.existingTeacherUid && (!r.email.trim() || !r.email.includes('@'))
    );
    return {
      total: rows.length,
      selectedCount: selected.length,
      teachersCount: teachers.length,
      staffCount: staff.length,
      matchedCount: matched.length,
      missingEmailCount: missingEmail.length,
    };
  }, [rows]);

  const visibleRows = useMemo(() => {
    const filtered = rows.filter((r) => {
      if (roleFilter === 'docente') return r.role === 'docente';
      if (roleFilter === 'personal') return r.role !== 'docente';
      return true;
    });
    if (sortView === 'perfil_semestre') {
      return [...filtered].sort((a, b) => {
        if ((a.role === 'docente') !== (b.role === 'docente')) {
          return a.role === 'docente' ? -1 : 1;
        }
        const profCmp = (a.profile || 'zzz').localeCompare(b.profile || 'zzz', 'es');
        if (profCmp !== 0) return profCmp;
        const pA = a.matchedProgramIds[0] ? programMap.get(a.matchedProgramIds[0]) : undefined;
        const pB = b.matchedProgramIds[0] ? programMap.get(b.matchedProgramIds[0]) : undefined;
        const semA = normalizeSemesterNumber(a.semesterHint || pA?.semester || '');
        const semB = normalizeSemesterNumber(b.semesterHint || pB?.semester || '');
        if (semA !== semB) return semA - semB;
        return a.fullName.localeCompare(b.fullName, 'es');
      });
    }
    return sortStaffImportRows(filtered, programs);
  }, [rows, roleFilter, sortView, programMap, programs]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBanner(null);
    setExportedCreds([]);
    setParsing(true);
    try {
      const parsed = await parseStaffImportFile(file, programs, defaultCampus, existingTeachers);
      setRows(parsed);
      setSourceFileName(file.name);
      const tCount = parsed.filter((r) => r.role === 'docente').length;
      const mCount = parsed.filter((r) => r.role === 'docente' && r.matchedProgramIds.length > 0).length;
      setBanner({
        type: 'info',
        text: `Se detectaron ${parsed.length} registros en "${file.name}" (${tCount} docentes, ${parsed.length - tCount} personal administrativo/apoyo). ${
          programs.length > 0
            ? `${mCount} docentes recibieron materia sugerida automáticamente según su perfil.`
            : 'Puedes revisar y ajustar roles, perfiles y correos antes de importar.'
        }`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'No se pudo leer el archivo.',
      });
    } finally {
      setParsing(false);
    }
  };

  const updateRow = (
    id: string,
    patch: Partial<ParsedStaffRow>,
    rematch = false
  ) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated: ParsedStaffRow = { ...r, ...patch };
        if (rematch && programs.length > 0) {
          const match = matchProgramsForTeacher(updated, programs);
          updated.matchedProgramIds = match.programIds;
          updated.matchReason = match.reason;
          if (!patch.semesterHint && updated.role === 'docente' && match.inferredSemester && !updated.semesterHint) {
            updated.semesterHint = match.inferredSemester;
          }
        }
        return updated;
      })
    );
  };

  const handleRematchAll = () => {
    if (programs.length === 0) return;
    setRows((prev) =>
      sortStaffImportRows(
        prev.map((r) => {
          if (r.role !== 'docente') return r;
          const match = matchProgramsForTeacher(r, programs);
          return {
            ...r,
            matchedProgramIds: match.programIds,
            matchReason: match.reason,
            semesterHint: r.semesterHint || match.inferredSemester,
          };
        }),
        programs
      )
    );
    setBanner({
      type: 'info',
      text: 'Se recalculó la asignación automática de materias por Perfil y Semestre.',
    });
  };

  const handleToggleProgram = (row: ParsedStaffRow, programId: string) => {
    if (!programId) return;
    const exists = row.matchedProgramIds.includes(programId);
    const next = exists
      ? row.matchedProgramIds.filter((x) => x !== programId)
      : [...row.matchedProgramIds, programId].slice(0, 4);
    const firstProg = next[0] ? programMap.get(next[0]) : undefined;
    updateRow(row.id, {
      matchedProgramIds: next,
      matchReason: next.length > 0 ? 'Selección ajustada' : 'Sin materia asignada',
      semesterHint: row.semesterHint || firstProg?.semester || '',
    });
  };

  const handleImport = async () => {
    const targets = rows.filter((r) => r.selected);
    if (targets.length === 0) {
      setBanner({ type: 'error', text: 'Selecciona al menos una fila para importar.' });
      return;
    }

    setImporting(true);
    setBanner(null);
    const credentials: ImportedCredentialRow[] = [];
    let accountsCreated = 0;
    let existingLinked = 0;
    let assignmentsCreated = 0;
    let errorsCount = 0;

    for (let i = 0; i < targets.length; i++) {
      const row = targets[i];
      setProgressText(`Procesando ${i + 1} de ${targets.length}: ${row.fullName}…`);
      try {
        let uid = row.existingTeacherUid || '';
        const cleanEmail = row.email.trim().toLowerCase();
        const assignedNames: string[] = [];

        if (!uid) {
          if (!cleanEmail || !cleanEmail.includes('@')) {
            credentials.push({
              fullName: row.fullName,
              role: row.role,
              profile: row.profile,
              campus: campusLabel(row.campus),
              email: row.email,
              username: row.username,
              password: row.password,
              assignedSubjects: '',
              status: 'Omitido: falta correo válido',
            });
            errorsCount++;
            continue;
          }

          const safePassword =
            row.password && row.password.length >= 6 ? row.password : 'Cbds2026!';
          if (row.role === 'docente') {
            const created = await provisionTeacherAccount({
              username: row.username || cleanEmail.split('@')[0],
              fullName: row.fullName,
              campus: row.campus,
              email: cleanEmail,
              phone: row.phone,
              password: safePassword,
            });
            uid = created.uid;
          } else {
            const created = await adminCreateStaffUser({
              username: row.username || cleanEmail.split('@')[0],
              fullName: row.fullName,
              role: row.role,
              campus: row.campus,
              email: cleanEmail,
              phoneInput: row.phone,
              password: safePassword,
            });
            uid = created.uid;
          }
          accountsCreated++;

          const profileNote = row.profile ? `Perfil: ${row.profile}`.slice(0, 240) : '';
          await saveStaffPermissions(
            {
              uid,
              active: true,
              campus: row.campus,
              allowedModules: defaultModulesForRole(row.role),
              notes: profileNote,
            },
            adminUid
          ).catch(() => {});
        } else {
          existingLinked++;
        }

        if (row.profile) {
          saveTeacherProfileMeta(uid, row.profile);
          if (cleanEmail) saveTeacherProfileMeta(cleanEmail, row.profile);
        }

        if (row.role === 'docente' && autoAssignSubjects && row.matchedProgramIds.length > 0) {
          const assignmentCampus: CampusId =
            row.campus === 'ramos-arizpe'
              ? 'ramos-arizpe'
              : row.campus === 'saltillo'
              ? 'saltillo'
              : defaultCampus;

          for (const pid of row.matchedProgramIds) {
            const prog = programMap.get(pid);
            if (!prog) continue;
            const semLabel = row.semesterHint
              ? formatSemesterLabel(row.semesterHint)
              : prog.semester || '1° Semestre';
            const groupLabel =
              row.groupName.trim() ||
              `${normalizeSemesterNumber(semLabel) <= 6 ? `${normalizeSemesterNumber(semLabel)}° ` : ''}Grupo A`;

            await saveAcademicAssignment({
              teacherUid: uid,
              teacherName: row.fullName,
              teacherEmail: cleanEmail || 'sin-correo@cbds.edu.mx',
              programId: prog.id,
              subject: prog.subject,
              groupName: groupLabel,
              semester: semLabel,
              campus: assignmentCampus,
              scheduleDays: row.scheduleDays.length > 0 ? row.scheduleDays : ['Lun', 'Mié', 'Vie'],
              expectedWeeklyClasses: row.expectedWeeklyClasses || 3,
              moodleCourseName: '',
              moodleCourseUrl: '',
              active: true,
              createdByUid: adminUid,
            });
            assignmentsCreated++;
            assignedNames.push(`${prog.subject} (${semLabel})`);
          }
        }

        credentials.push({
          fullName: row.fullName,
          role: row.role,
          profile: row.profile,
          campus: campusLabel(row.campus),
          email: cleanEmail,
          username: row.username,
          password: row.existingTeacherUid ? '(ya tenía cuenta)' : row.password,
          assignedSubjects: assignedNames.join(' | '),
          status: row.existingTeacherUid ? 'Vinculado' : 'Cuenta creada',
        });
      } catch (err) {
        errorsCount++;
        credentials.push({
          fullName: row.fullName,
          role: row.role,
          profile: row.profile,
          campus: campusLabel(row.campus),
          email: row.email,
          username: row.username,
          password: row.password,
          assignedSubjects: '',
          status: `Error: ${err instanceof Error ? err.message.slice(0, 60) : 'no guardado'}`,
        });
      }
    }

    setExportedCreds(credentials);
    setImporting(false);
    setProgressText('');
    await onCompleted();

    setBanner({
      type: errorsCount > 0 && accountsCreated === 0 && assignmentsCreated === 0 ? 'error' : 'success',
      text: `Listo: ${accountsCreated} cuentas nuevas, ${existingLinked} existentes vinculadas y ${assignmentsCreated} materias asignadas automáticamente${
        errorsCount > 0 ? ` (${errorsCount} con aviso o correo faltante — descarga el reporte Excel para revisarlos)` : ''
      }.`,
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-4.5 h-4.5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">{title}</h3>
            <p className="text-[11px] text-slate-500">
              Sube Excel, CSV, Word, PDF o TXT con maestros y personal administrativo. El sistema
              ordena <strong>Maestro → Perfil → Semestre</strong> y asigna automáticamente las
              materias del catálogo que coinciden con su perfil.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadStaffImportTemplate(defaultCampus)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Plantilla Excel</span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={parsing || importing}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0B243E] hover:bg-[#13365a] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
          >
            {parsing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            <span>{rows.length > 0 ? 'Cargar otro archivo' : 'Subir archivo'}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls,.csv,.txt,.docx,.pdf"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      <datalist id="cbds-standard-profiles">
        {STANDARD_TEACHER_PROFILES.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>

      {banner && (
        <div
          className={`flex items-start justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : banner.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}
        >
          <span className="flex items-start gap-2">
            {banner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : banner.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{banner.text}</span>
          </span>
          <button type="button" onClick={() => setBanner(null)} className="cursor-pointer opacity-70 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {exportedCreds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
          <p className="text-xs text-emerald-900 font-medium">
            Reporte de usuarios, contraseñas iniciales y materias asignadas listo para guardar.
          </p>
          <button
            type="button"
            onClick={() => exportImportedCredentialsExcel(exportedCreds)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar accesos en Excel</span>
          </button>
        </div>
      )}

      {rows.length > 0 && (
        <div className="space-y-3">
          {/* Summary KPIs + Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                Archivo: {sourceFileName}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-sky-800">
                Docentes: {stats.teachersCount}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800">
                Admin / Apoyo: {stats.staffCount}
              </span>
              {programs.length > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800">
                  Con materia auto-asignada: {stats.matchedCount}
                </span>
              )}
              {stats.missingEmailCount > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-800">
                  Sin correo: {stats.missingEmailCount}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {programs.length > 0 && (
                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoAssignSubjects}
                    onChange={(e) => setAutoAssignSubjects(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Auto-asignar materias</span>
                </label>
              )}
              {programs.length > 0 && (
                <button
                  type="button"
                  onClick={handleRematchAll}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-[11px] font-semibold text-indigo-800 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Re-emparejar</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setRows([]);
                  setSourceFileName('');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-600 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Limpiar</span>
              </button>
            </div>
          </div>

          {/* Filters & Sort Mode */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'todos', label: `Todos (${stats.total})` },
                  { id: 'docente', label: `Docentes (${stats.teachersCount})` },
                  { id: 'personal', label: `Admin / Apoyo (${stats.staffCount})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setRoleFilter(f.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer ${
                    roleFilter === f.id
                      ? 'bg-[#0B243E] text-white border-[#0B243E]'
                      : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 text-[11px]">
              <span className="text-slate-500 font-medium">Orden:</span>
              <select
                value={sortView}
                onChange={(e) => setSortView(e.target.value as 'maestro' | 'perfil_semestre')}
                className="px-2 py-1 rounded-md border border-slate-300 bg-white text-[11px] font-semibold text-slate-700"
              >
                <option value="maestro">Maestro → Perfil → Semestre</option>
                <option value="perfil_semestre">Perfil → Semestre → Maestro</option>
              </select>
            </div>
          </div>

          {/* Editable Preview Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className={`w-full text-left border-collapse ${compact ? 'min-w-[820px]' : 'min-w-[1040px]'}`}>
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-2 py-2 w-8">
                    <input
                      type="checkbox"
                      checked={rows.every((r) => r.selected)}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setRows((prev) => prev.map((r) => ({ ...r, selected: checked })));
                      }}
                    />
                  </th>
                  <th className="px-2 py-2">Maestro / Personal</th>
                  <th className="px-2 py-2">Rol</th>
                  <th className="px-2 py-2">Perfil / Área</th>
                  <th className="px-2 py-2">Semestre / Grupo</th>
                  {programs.length > 0 && <th className="px-2 py-2">Materia auto-asignada</th>}
                  <th className="px-2 py-2">Plantel</th>
                  <th className="px-2 py-2">Correo y Clave inicial</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {visibleRows.map((row) => {
                  const needsEmail = !row.existingTeacherUid && (!row.email.trim() || !row.email.includes('@'));
                  return (
                    <tr
                      key={row.id}
                      className={`${row.selected ? 'bg-white' : 'bg-slate-50/70 opacity-60'} hover:bg-slate-50/80 align-top`}
                    >
                      <td className="px-2 py-2.5">
                        <input
                          type="checkbox"
                          checked={row.selected}
                          onChange={(e) => updateRow(row.id, { selected: e.target.checked })}
                        />
                      </td>
                      <td className="px-2 py-2 min-w-[170px] space-y-1">
                        <input
                          type="text"
                          value={row.fullName}
                          onChange={(e) => updateRow(row.id, { fullName: e.target.value })}
                          className="w-full px-2 py-1 text-xs font-semibold rounded border border-slate-200 bg-white"
                        />
                        {row.existingTeacherUid ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-700">
                            <Users className="w-2.5 h-2.5" />
                            <span>Ya registrado (solo asigna)</span>
                          </span>
                        ) : (
                          <input
                            type="tel"
                            value={row.phone}
                            onChange={(e) => updateRow(row.id, { phone: e.target.value })}
                            placeholder="Teléfono (10 díg.)"
                            className="w-full px-2 py-0.5 text-[11px] rounded border border-slate-200 bg-white"
                          />
                        )}
                      </td>
                      <td className="px-2 py-2 min-w-[130px]">
                        <select
                          value={row.role}
                          onChange={(e) =>
                            updateRow(row.id, { role: e.target.value as ImportedStaffRole }, true)
                          }
                          className={`w-full px-2 py-1 text-[11px] font-semibold rounded border ${ROLE_BADGE_CLASSES[row.role]}`}
                        >
                          {(Object.keys(ROLE_LABELS) as ImportedStaffRole[]).map((rk) => (
                            <option key={rk} value={rk}>
                              {ROLE_LABELS[rk]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-2 py-2 min-w-[165px]">
                        <input
                          type="text"
                          list="cbds-standard-profiles"
                          value={row.profile}
                          onChange={(e) => updateRow(row.id, { profile: e.target.value }, true)}
                          placeholder="Ej. Ciencias Sociales"
                          className="w-full px-2 py-1 text-xs rounded border border-slate-200 bg-white"
                        />
                      </td>
                      <td className="px-2 py-2 min-w-[145px] space-y-1">
                        {row.role === 'docente' ? (
                          <>
                            <select
                              value={row.semesterHint}
                              onChange={(e) => updateRow(row.id, { semesterHint: e.target.value }, true)}
                              className="w-full px-2 py-1 text-[11px] rounded border border-slate-200 bg-white"
                            >
                              <option value="">Auto-detectar sem.</option>
                              {[1, 2, 3, 4, 5, 6].map((n) => (
                                <option key={n} value={`${n}° Semestre`}>
                                  {n}° Semestre
                                </option>
                              ))}
                            </select>
                            <input
                              type="text"
                              value={row.groupName}
                              onChange={(e) => updateRow(row.id, { groupName: e.target.value })}
                              placeholder="Grupo (ej. 1° Mat A)"
                              className="w-full px-2 py-0.5 text-[11px] rounded border border-slate-200 bg-white"
                            />
                          </>
                        ) : (
                          <span className="text-[11px] text-slate-400">N/A (Personal)</span>
                        )}
                      </td>
                      {programs.length > 0 && (
                        <td className="px-2 py-2 min-w-[230px] space-y-1">
                          {row.role === 'docente' ? (
                            <>
                              {row.matchedProgramIds.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {row.matchedProgramIds.map((pid) => {
                                    const p = programMap.get(pid);
                                    if (!p) return null;
                                    return (
                                      <span
                                        key={pid}
                                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-800"
                                      >
                                        <span className="truncate max-w-[175px]">
                                          {p.semester ? `${p.semester} · ` : ''}{p.subject}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => handleToggleProgram(row, pid)}
                                          className="cursor-pointer hover:text-rose-700"
                                          title="Quitar materia"
                                        >
                                          <X className="w-2.5 h-2.5" />
                                        </button>
                                      </span>
                                    );
                                  })}
                                </div>
                              ) : (
                                <p className="text-[10px] text-amber-700 font-medium">
                                  {row.matchReason || 'Sin coincidencia'}
                                </p>
                              )}
                              <select
                                value=""
                                onChange={(e) => handleToggleProgram(row, e.target.value)}
                                className="w-full px-2 py-0.5 text-[10px] rounded border border-slate-200 bg-white text-slate-600"
                              >
                                <option value="">+ Agregar / cambiar materia…</option>
                                {sortedPrograms.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.semester} — {p.subject}
                                  </option>
                                ))}
                              </select>
                            </>
                          ) : (
                            <span className="text-[11px] text-slate-400">—</span>
                          )}
                        </td>
                      )}
                      <td className="px-2 py-2 min-w-[115px]">
                        <select
                          value={row.campus}
                          onChange={(e) =>
                            updateRow(row.id, { campus: e.target.value as AcademicCampusScope }, true)
                          }
                          className="w-full px-2 py-1 text-[11px] rounded border border-slate-200 bg-white"
                        >
                          <option value="saltillo">Saltillo</option>
                          <option value="ramos-arizpe">Ramos Arizpe</option>
                          <option value="ambos">Ambos</option>
                        </select>
                      </td>
                      <td className="px-2 py-2 min-w-[190px] space-y-1">
                        <input
                          type="email"
                          value={row.email}
                          onChange={(e) => updateRow(row.id, { email: e.target.value })}
                          placeholder="correo@escuela.com"
                          className={`w-full px-2 py-1 text-[11px] rounded border bg-white ${
                            needsEmail ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200'
                          }`}
                        />
                        {!row.existingTeacherUid && (
                          <input
                            type="text"
                            value={row.password}
                            onChange={(e) => updateRow(row.id, { password: e.target.value })}
                            placeholder="Clave mín. 6"
                            className="w-full px-2 py-0.5 text-[10px] font-mono rounded border border-slate-200 bg-slate-50"
                          />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-slate-500">
              {importing
                ? progressText
                : 'Al terminar podrás descargar un Excel con los usuarios, contraseñas iniciales y materias asignadas.'}
            </p>
            <button
              type="button"
              onClick={handleImport}
              disabled={importing || stats.selectedCount === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
            >
              {importing && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {importing
                  ? 'Importando…'
                  : `Importar y asignar seleccionados (${stats.selectedCount})`}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
