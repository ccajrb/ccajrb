import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  adminCreateStaffUser,
  adminUpdateStaffUser,
  isBootstrapAdminEmail,
  listAllStaffUsers,
  triggerPasswordResetEmail,
  type StaffCampusAccess,
  type StaffRole,
  type StaffUserProfile,
} from '../utils/campanasFirebaseService';
import {
  ALL_MODULE_IDS,
  listAllStaffPermissions,
  saveStaffPermissions,
  SCHOOL_ADMIN_MODULES,
  type AdminModuleId,
  type StaffPermissionRecord,
} from '../utils/staffPermissionsService';
import { StaffBulkImportPanel } from './StaffBulkImportPanel';

interface AdminUsersPermissionsAppProps {
  adminUid: string;
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0B243E]/25';
const labelCls = 'block text-[11px] font-bold uppercase tracking-wide text-slate-600 mb-1';

export const AdminUsersPermissionsApp: React.FC<AdminUsersPermissionsAppProps> = ({
  adminUid,
}) => {
  const [users, setUsers] = useState<StaffUserProfile[]>([]);
  const [perms, setPerms] = useState<Map<string, StaffPermissionRecord>>(new Map());
  const [loading, setLoading] = useState(false);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Create form
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Exclude<StaffRole, 'pendiente'>>('secretaria');
  const [campus, setCampus] = useState<StaffCampusAccess>('saltillo');
  const [selectedModules, setSelectedModules] = useState<AdminModuleId[]>(['escolar']);

  // Directory filter & inline editing
  const [filterMode, setFilterMode] = useState<'todos' | 'admins' | 'personal' | 'suspendidos'>('todos');
  const [editingUid, setEditingUid] = useState<string | null>(null);
  const [editUsername, setEditUsername] = useState('');
  const [editFullName, setEditFullName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState<Exclude<StaffRole, 'pendiente'>>('secretaria');
  const [editCampus, setEditCampus] = useState<StaffCampusAccess>('saltillo');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [uList, pMap] = await Promise.all([listAllStaffUsers(), listAllStaffPermissions()]);
      uList.sort((a, b) => a.fullName.localeCompare(b.fullName, 'es'));
      setUsers(uList);
      setPerms(pMap);
    } catch {
      setBanner({ type: 'error', text: 'No se pudo cargar la lista de usuarios y permisos.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const toggleCreateModule = (id: AdminModuleId) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setCreating(true);
    try {
      const created = await adminCreateStaffUser({
        username,
        fullName,
        role,
        campus,
        email,
        phoneInput: phone,
        password,
      });
      await saveStaffPermissions(
        {
          uid: created.uid,
          active: true,
          campus,
          allowedModules: role === 'admin' ? ALL_MODULE_IDS : selectedModules,
          notes: '',
        },
        adminUid
      );
      setUsername('');
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setSelectedModules(['escolar']);
      await loadAll();
      setBanner({
        type: 'success',
        text: `Usuario "${created.username}" (${created.email}) creado con sus permisos. Pídele que confirme el correo de verificación antes de su primer inicio de sesión.`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'No se pudo crear el usuario.',
      });
    } finally {
      setCreating(false);
    }
  };

  const handleToggleUserModule = async (u: StaffUserProfile, modId: AdminModuleId) => {
    setBusyUid(u.uid);
    try {
      const cur = perms.get(u.uid);
      const currentList = cur?.allowedModules || [];
      const nextList = currentList.includes(modId)
        ? currentList.filter((m) => m !== modId)
        : [...currentList, modId];
      await saveStaffPermissions(
        {
          uid: u.uid,
          active: u.active,
          campus: u.campus,
          allowedModules: nextList,
          notes: cur?.notes || '',
        },
        adminUid
      );
      setPerms((prev) => {
        const next = new Map(prev);
        next.set(u.uid, {
          uid: u.uid,
          active: u.active,
          campus: u.campus,
          allowedModules: nextList,
          notes: cur?.notes || '',
          updatedByUid: adminUid,
          createdAt: cur?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        return next;
      });
      setBanner({ type: 'success', text: `Permisos actualizados para ${u.fullName}.` });
    } catch {
      setBanner({ type: 'error', text: 'Error al guardar el permiso.' });
    } finally {
      setBusyUid(null);
    }
  };

  const handleUpdateUserMeta = async (
    u: StaffUserProfile,
    patch: {
      active?: boolean;
      campus?: StaffCampusAccess;
      role?: StaffRole;
      username?: string;
      fullName?: string;
      phoneInput?: string;
    }
  ): Promise<boolean> => {
    setBusyUid(u.uid);
    try {
      const nextActive = patch.active ?? u.active;
      const nextCampus = patch.campus ?? u.campus;
      const nextRole = patch.role ?? u.role;
      await adminUpdateStaffUser(u, {
        role: nextRole,
        campus: nextCampus,
        active: nextActive,
        ...(patch.username !== undefined ? { username: patch.username } : {}),
        ...(patch.fullName !== undefined ? { fullName: patch.fullName } : {}),
        ...(patch.phoneInput !== undefined ? { phoneInput: patch.phoneInput } : {}),
      });
      const cur = perms.get(u.uid);
      await saveStaffPermissions(
        {
          uid: u.uid,
          active: nextActive,
          campus: nextRole === 'admin' ? 'ambos' : nextCampus,
          allowedModules: nextRole === 'admin' ? ALL_MODULE_IDS : cur?.allowedModules || [],
          notes: cur?.notes || '',
        },
        adminUid
      );
      await loadAll();
      setBanner({
        type: 'success',
        text:
          nextRole === 'admin' && u.role !== 'admin'
            ? `${patch.fullName || u.fullName} ahora tiene permisos de Administrador.`
            : `Cuenta de ${patch.fullName || u.fullName} actualizada.`,
      });
      return true;
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'No se pudo actualizar la cuenta.',
      });
      return false;
    } finally {
      setBusyUid(null);
    }
  };

  const startEditingUser = (u: StaffUserProfile) => {
    setEditingUid(u.uid);
    setEditUsername(u.username);
    setEditFullName(u.fullName);
    setEditPhone(u.phoneRaw || '');
    setEditRole(u.role === 'pendiente' ? 'secretaria' : u.role);
    setEditCampus(u.campus);
    setBanner(null);
  };

  const handleSaveEdit = async (u: StaffUserProfile) => {
    const ok = await handleUpdateUserMeta(u, {
      username: editUsername,
      fullName: editFullName,
      phoneInput: editPhone,
      role: editRole,
      campus: editRole === 'admin' ? 'ambos' : editCampus,
    });
    if (ok) {
      setEditingUid(null);
    }
  };

  const handleResetPassword = async (targetEmail: string) => {
    try {
      await triggerPasswordResetEmail(targetEmail);
      setBanner({
        type: 'info',
        text: `Se envió correo para restablecer contraseña a ${targetEmail}.`,
      });
    } catch {
      setBanner({ type: 'error', text: 'No se pudo enviar el correo de recuperación.' });
    }
  };

  const activeAdminUsers = users.filter(
    (u) => u.active && (isBootstrapAdminEmail(u.email) || u.role === 'admin')
  );
  const hasRootInList = users.some((u) => isBootstrapAdminEmail(u.email));
  const totalAdminsCount = activeAdminUsers.length + (hasRootInList ? 0 : 1);

  const filteredUsers = users.filter((u) => {
    const isAdminAccount = isBootstrapAdminEmail(u.email) || u.role === 'admin';
    if (filterMode === 'admins') return isAdminAccount;
    if (filterMode === 'personal') return !isAdminAccount && u.active;
    if (filterMode === 'suspendidos') return !u.active;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0B243E] text-amber-400 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Usuarios y Permisos del Personal</h2>
            <p className="text-xs text-slate-500">
              Crea cuentas con usuario y contraseña y elige exactamente a qué módulos y escuelas entra cada persona.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {banner && (
        <div
          className={`flex items-start justify-between gap-2 rounded-xl border px-4 py-3 text-xs sm:text-sm ${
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
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{banner.text}</span>
          </span>
          <button type="button" onClick={() => setBanner(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <StaffBulkImportPanel
        adminUid={adminUid}
        defaultCampus="saltillo"
        programs={[]}
        existingTeachers={users.map((u) => ({
          uid: u.uid,
          email: u.email,
          fullName: u.fullName,
        }))}
        onCompleted={loadAll}
        title="Carga masiva de Personal (Maestros, Secretarias, Asesores, Admin)"
        compact
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Create Staff Form */}
        <form
          onSubmit={handleCreateUser}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3 h-fit"
        >
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-[#0B243E]" />
            Registrar Nuevo Personal
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className={labelCls}>Usuario (alias)</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ej. maria.lopez"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Contraseña inicial</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mín. 6 caracteres"
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Nombre completo</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Correo electrónico</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="personal@escuela.com"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>WhatsApp (10 dígitos)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="8441234567"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Rol</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Exclude<StaffRole, 'pendiente'>)}
                className={inputCls}
              >
                <option value="secretaria">Secretaría / Control</option>
                <option value="asesor">Asesor / Ventas</option>
                <option value="docente">Docente</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Escuela permitida</label>
              <select
                value={campus}
                onChange={(e) => setCampus(e.target.value as StaffCampusAccess)}
                className={inputCls}
              >
                <option value="saltillo">Solo Saltillo</option>
                <option value="ramos-arizpe">Solo Ramos Arizpe</option>
                <option value="ambos">Ambas escuelas</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <p className={labelCls}>Módulos autorizados</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {SCHOOL_ADMIN_MODULES.map((mod) => {
                const checked = role === 'admin' || selectedModules.includes(mod.id);
                return (
                  <label
                    key={mod.id}
                    className={`flex items-start gap-2 p-2 rounded-lg border text-xs cursor-pointer ${
                      checked ? 'bg-slate-50 border-[#0B243E]/40' : 'border-slate-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={role === 'admin'}
                      onChange={() => toggleCreateModule(mod.id)}
                      className="mt-0.5 shrink-0"
                    />
                    <span className="font-semibold text-slate-800 leading-tight">{mod.shortLabel}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <p className="text-[11px] text-slate-500 leading-snug">
            Nota: el personal iniciará sesión con su <strong>correo y contraseña</strong> (o usuario). Por seguridad de Firebase, debe confirmar el enlace que llega a su correo la primera vez.
          </p>

          <button
            type="submit"
            disabled={creating}
            className="w-full py-2.5 rounded-xl bg-[#0B243E] hover:bg-[#13365a] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserCheck className="w-4 h-4 text-amber-400" />}
            <span>Crear cuenta y otorgar permisos</span>
          </button>
        </form>

        {/* Directory */}
        <div className="lg:col-span-7 space-y-3">
          {/* Summary & filters */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {totalAdminsCount} {totalAdminsCount === 1 ? 'Administrador' : 'Administradores'}
              </span>
              <span className="text-slate-500 font-semibold">
                {users.length} {users.length === 1 ? 'cuenta' : 'cuentas'}
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {(
                [
                  { id: 'todos', label: 'Todos' },
                  { id: 'admins', label: 'Administradores' },
                  { id: 'personal', label: 'Personal' },
                  { id: 'suspendidos', label: 'Suspendidos' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                    filterMode === tab.id
                      ? 'bg-[#0B243E] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
              {users.length === 0
                ? 'No hay cuentas registradas todavía.'
                : 'No hay usuarios en este filtro.'}
            </div>
          ) : (
            filteredUsers.map((u) => {
              const isRootAdmin = isBootstrapAdminEmail(u.email);
              const uPerm = perms.get(u.uid);
              const allowed =
                isRootAdmin || u.role === 'admin' ? ALL_MODULE_IDS : uPerm?.allowedModules || [];
              const isBusy = busyUid === u.uid;
              const isEditing = editingUid === u.uid;

              return (
                <div
                  key={u.uid}
                  className={`bg-white rounded-2xl border p-4 shadow-sm space-y-3 ${
                    u.active ? 'border-slate-200' : 'border-rose-200 bg-rose-50/30'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className="text-sm font-bold text-slate-900 truncate">{u.fullName}</h4>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                          @{u.username}
                        </span>
                        {isRootAdmin ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                            <ShieldCheck className="w-3 h-3" /> Administrador Principal
                          </span>
                        ) : u.role === 'admin' ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-900">
                            <ShieldCheck className="w-3 h-3" /> Administrador
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 capitalize">
                            {u.role}
                          </span>
                        )}
                        {!u.active && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                            Suspendido
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {u.email} {u.phoneDisplay ? `· ${u.phoneDisplay}` : ''}
                      </p>
                    </div>

                    {!isRootAdmin && (
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <select
                          value={u.role === 'pendiente' ? 'secretaria' : u.role}
                          disabled={isBusy}
                          onChange={(e) => {
                            const nextR = e.target.value as StaffRole;
                            void handleUpdateUserMeta(u, {
                              role: nextR,
                              ...(nextR === 'admin' ? { campus: 'ambos' } : {}),
                            });
                          }}
                          className="px-2 py-1 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                          title="Cambiar rol del usuario"
                        >
                          <option value="secretaria">Secretaría</option>
                          <option value="asesor">Asesor</option>
                          <option value="docente">Docente</option>
                          <option value="admin">Administrador</option>
                        </select>
                        <select
                          value={u.role === 'admin' ? 'ambos' : u.campus}
                          disabled={isBusy || u.role === 'admin'}
                          onChange={(e) =>
                            void handleUpdateUserMeta(u, {
                              campus: e.target.value as StaffCampusAccess,
                            })
                          }
                          className="px-2 py-1 rounded-lg border border-slate-300 text-xs bg-white disabled:opacity-60"
                        >
                          <option value="saltillo">Saltillo</option>
                          <option value="ramos-arizpe">Ramos Arizpe</option>
                          <option value="ambos">Ambas</option>
                        </select>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => (isEditing ? setEditingUid(null) : startEditingUser(u))}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer border ${
                            isEditing
                              ? 'bg-slate-200 border-slate-300 text-slate-800'
                              : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                          }`}
                          title="Editar usuario, nombre, WhatsApp y rol"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleUpdateUserMeta(u, { active: !u.active })}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                            u.active
                              ? 'border border-rose-200 text-rose-700 hover:bg-rose-50'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {u.active ? 'Suspender' : 'Activar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleResetPassword(u.email)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                          title="Enviar enlace por correo para cambiar contraseña"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Inline Edit Form */}
                  {isEditing && !isRootAdmin && (
                    <div className="rounded-xl border border-[#0B243E]/20 bg-slate-50 p-3 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className={labelCls}>Usuario (alias)</label>
                          <input
                            type="text"
                            value={editUsername}
                            onChange={(e) => setEditUsername(e.target.value)}
                            placeholder="ej. maria.lopez"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>WhatsApp (10 dígitos)</label>
                          <input
                            type="tel"
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value)}
                            placeholder="8441234567"
                            className={inputCls}
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Nombre completo</label>
                          <input
                            type="text"
                            value={editFullName}
                            onChange={(e) => setEditFullName(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Rol</label>
                          <select
                            value={editRole}
                            onChange={(e) =>
                              setEditRole(e.target.value as Exclude<StaffRole, 'pendiente'>)
                            }
                            className={inputCls}
                          >
                            <option value="secretaria">Secretaría / Control</option>
                            <option value="asesor">Asesor / Ventas</option>
                            <option value="docente">Docente</option>
                            <option value="admin">Administrador</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Escuela permitida</label>
                          <select
                            value={editRole === 'admin' ? 'ambos' : editCampus}
                            disabled={editRole === 'admin'}
                            onChange={(e) => setEditCampus(e.target.value as StaffCampusAccess)}
                            className={`${inputCls} disabled:opacity-60`}
                          >
                            <option value="saltillo">Solo Saltillo</option>
                            <option value="ramos-arizpe">Solo Ramos Arizpe</option>
                            <option value="ambos">Ambas escuelas</option>
                          </select>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-snug">
                        Para cambiar su contraseña, pulsa el botón de <strong>llave</strong> para enviarle un enlace seguro a <strong>{u.email}</strong>.
                      </p>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingUid(null)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleSaveEdit(u)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B243E] hover:bg-[#13365a] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Save className="w-3.5 h-3.5 text-amber-400" />
                          )}
                          <span>Guardar cambios</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Module checkboxes */}
                  <div className="pt-1 border-t border-slate-100">
                    <p className="text-[10px] font-bold uppercase text-slate-500 mb-1.5">
                      {isRootAdmin || u.role === 'admin'
                        ? 'Acceso completo a todos los módulos (Administrador):'
                        : 'Acceso a módulos (toca para activar o quitar):'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {SCHOOL_ADMIN_MODULES.map((mod) => {
                        const on = allowed.includes(mod.id);
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            disabled={isBusy || isRootAdmin || u.role === 'admin'}
                            onClick={() => void handleToggleUserModule(u, mod.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer disabled:cursor-default ${
                              on
                                ? 'bg-[#0B243E] text-white border-[#0B243E]'
                                : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400'
                            }`}
                          >
                            {on ? '✓ ' : '+ '}
                            {mod.shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
