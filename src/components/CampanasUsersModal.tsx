import React, { useEffect, useState } from 'react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogOut,
  Mail,
  MessageCircle,
  Plus,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { auth, mapFirebaseAuthError } from '../firebase';
import {
  adminCreateStaffUser,
  adminUpdateStaffUser,
  isBootstrapAdminEmail,
  listAllStaffUsers,
  listRecoveryTickets,
  resolveRecoveryTicket,
  savePublicDeskConfig,
  triggerPasswordResetEmail,
  updateOwnProfile,
  type PublicDeskConfig,
  type RecoveryRequestRecord,
  type StaffCampusAccess,
  type StaffRole,
  type StaffUserProfile,
} from '../utils/campanasFirebaseService';

interface CampanasUsersModalProps {
  open: boolean;
  onClose: () => void;
  firebaseUser: User;
  profile: StaffUserProfile | null;
  isAdmin: boolean;
  deskConfig: PublicDeskConfig | null;
  onDeskConfigUpdated: (next: PublicDeskConfig) => void;
  onProfileUpdated: () => Promise<void>;
}

export const CampanasUsersModal: React.FC<CampanasUsersModalProps> = ({
  open,
  onClose,
  firebaseUser,
  profile,
  isAdmin,
  deskConfig,
  onDeskConfigUpdated,
  onProfileUpdated,
}) => {
  const [tab, setTab] = useState<'account' | 'users' | 'recovery'>('account');

  // Own profile edit
  const [myUsername, setMyUsername] = useState<string>('');
  const [myFullName, setMyFullName] = useState<string>('');
  const [myPhone, setMyPhone] = useState<string>('');
  const [myCampus, setMyCampus] = useState<StaffCampusAccess>('saltillo');

  // Own password change
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');

  // Admin directory & recovery tickets
  const [usersList, setUsersList] = useState<StaffUserProfile[]>([]);
  const [tickets, setTickets] = useState<RecoveryRequestRecord[]>([]);
  const [loadingAdmin, setLoadingAdmin] = useState<boolean>(false);

  // Admin create staff form
  const [newUserAlias, setNewUserAlias] = useState<string>('');
  const [newUserFullName, setNewUserFullName] = useState<string>('');
  const [newUserRole, setNewUserRole] = useState<Exclude<StaffRole, 'pendiente'>>('secretaria');
  const [newUserCampus, setNewUserCampus] = useState<StaffCampusAccess>('saltillo');
  const [newUserEmail, setNewUserEmail] = useState<string>('');
  const [newUserPhone, setNewUserPhone] = useState<string>('');
  const [newUserPassword, setNewUserPassword] = useState<string>('');

  // Desk config form
  const [deskLabel, setDeskLabel] = useState<string>('Dirección Escolar');
  const [deskPhone, setDeskPhone] = useState<string>('');
  const [deskEmail, setDeskEmail] = useState<string>('');

  const [busy, setBusy] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    setMyUsername(profile?.username || '');
    setMyFullName(profile?.fullName || firebaseUser.displayName || '');
    setMyPhone(profile?.phoneDisplay || '');
    setMyCampus(profile?.campus || 'saltillo');
    setDeskLabel(deskConfig?.deskLabel || 'Dirección Escolar');
    setDeskPhone(deskConfig?.supportWhatsappDisplay || '');
    setDeskEmail(deskConfig?.supportEmail || firebaseUser.email || '');
    setFeedback('');
    setErrorMsg('');
  }, [open, profile, firebaseUser, deskConfig]);

  const loadAdminData = async () => {
    if (!isAdmin) return;
    setLoadingAdmin(true);
    try {
      const [users, recs] = await Promise.all([
        listAllStaffUsers(),
        listRecoveryTickets(),
      ]);
      setUsersList(users);
      setTickets(recs);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudieron cargar los usuarios.'
      );
    } finally {
      setLoadingAdmin(false);
    }
  };

  useEffect(() => {
    if (open && isAdmin && (tab === 'users' || tab === 'recovery')) {
      void loadAdminData();
    }
  }, [open, isAdmin, tab]);

  if (!open) return null;

  const isPasswordProvider = firebaseUser.providerData.some(
    (p) => p.providerId === 'password'
  );

  const handleSaveMyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setErrorMsg('');
    setBusy(true);
    try {
      await updateOwnProfile(firebaseUser.uid, {
        username: myUsername,
        fullName: myFullName,
        campus: myCampus,
        phoneInput: myPhone,
      });
      await onProfileUpdated();
      setFeedback('Tu perfil y teléfono de recuperación quedaron actualizados.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo actualizar tu perfil.');
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setErrorMsg('');
    if (!firebaseUser.email) return;
    if (newPassword.length < 6) {
      setErrorMsg('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setBusy(true);
    try {
      const cred = EmailAuthProvider.credential(firebaseUser.email, currentPassword);
      await reauthenticateWithCredential(firebaseUser, cred);
      await updatePassword(firebaseUser, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setFeedback('Contraseña actualizada correctamente.');
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setErrorMsg('');
    setBusy(true);
    try {
      const created = await adminCreateStaffUser({
        username: newUserAlias,
        fullName: newUserFullName,
        role: newUserRole,
        campus: newUserCampus,
        email: newUserEmail,
        phoneInput: newUserPhone,
        password: newUserPassword,
      });
      setUsersList((prev) => [created, ...prev]);
      setNewUserAlias('');
      setNewUserFullName('');
      setNewUserEmail('');
      setNewUserPhone('');
      setNewUserPassword('');
      setFeedback(
        `Usuario @${created.username} creado. Se envió correo de verificación a ${created.email}.`
      );
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateUserRow = async (
    target: StaffUserProfile,
    updates: { role?: StaffRole; campus?: StaffCampusAccess; active?: boolean }
  ) => {
    setFeedback('');
    setErrorMsg('');
    try {
      const next = {
        role: updates.role ?? target.role,
        campus: updates.campus ?? target.campus,
        active: updates.active ?? target.active,
      };
      await adminUpdateStaffUser(target, next);
      setUsersList((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, ...next } : u))
      );
      setFeedback(`Cuenta @${target.username} actualizada.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No se pudo actualizar el usuario.');
    }
  };

  const handleSaveDesk = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setErrorMsg('');
    setBusy(true);
    try {
      const saved = await savePublicDeskConfig(
        {
          deskLabel,
          supportPhoneInput: deskPhone,
          supportEmail: deskEmail,
        },
        firebaseUser.uid
      );
      onDeskConfigUpdated(saved);
      setFeedback('Contacto de Dirección para recuperación guardado.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al guardar contacto.');
    } finally {
      setBusy(false);
    }
  };

  const findMatchingUserForTicket = (t: RecoveryRequestRecord): StaffUserProfile | undefined => {
    const cleanInput = t.contactInput.trim().toLowerCase();
    const digitsInput = cleanInput.replace(/\D/g, '').slice(-10);
    return usersList.find((u) => {
      if (u.email.toLowerCase() === cleanInput) return true;
      if (u.username.toLowerCase() === cleanInput) return true;
      const userDigits = u.phoneRaw.replace(/\D/g, '').slice(-10);
      return Boolean(digitsInput && userDigits && userDigits === digitsInput);
    });
  };

  const pendingTicketsCount = tickets.filter((t) => t.status === 'pendiente').length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-[#0B243E] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-amber-300" />
            <div>
              <h2 className="text-base font-bold">Usuarios, Seguridad y Recuperación</h2>
              <p className="text-xs text-sky-200">
                Sesión: @{profile?.username || 'usuario'} · {firebaseUser.email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                void signOut(auth);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar sesión</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ventana"
              className="p-1.5 rounded-lg hover:bg-white/10 text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('account')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
              tab === 'account'
                ? 'bg-[#0B243E] text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Mi Cuenta y Contraseña</span>
          </button>

          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => setTab('users')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  tab === 'users'
                    ? 'bg-[#0B243E] text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Administrar Usuarios ({usersList.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setTab('recovery')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  tab === 'recovery'
                    ? 'bg-[#0B243E] text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Recuperaciones ({pendingTicketsCount})</span>
              </button>
            </>
          )}
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {feedback && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
              <span>{feedback}</span>
            </div>
          )}
          {errorMsg && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-700" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* TAB 1: OWN ACCOUNT */}
          {tab === 'account' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={handleSaveMyProfile}
                className="border border-slate-200 rounded-xl p-4 space-y-3"
              >
                <h3 className="text-sm font-bold text-slate-900">Mis datos y teléfono registrado</h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Usuario
                  </label>
                  <input
                    type="text"
                    value={myUsername}
                    onChange={(e) => setMyUsername(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombre completo
                  </label>
                  <input
                    type="text"
                    value={myFullName}
                    onChange={(e) => setMyFullName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Teléfono WhatsApp / SMS registrado (10 dígitos)
                  </label>
                  <input
                    type="tel"
                    value={myPhone}
                    onChange={(e) => setMyPhone(e.target.value)}
                    placeholder="8441234567"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                {!isAdmin && (
                  <p className="text-[11px] text-slate-500">
                    Rol: <strong>{profile?.role}</strong> · Plantel:{' '}
                    <strong>{profile?.campus}</strong>
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-lg bg-[#0B243E] hover:bg-[#12365c] text-xs font-semibold text-white cursor-pointer"
                >
                  Guardar mis datos
                </button>
              </form>

              <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Cambiar mi contraseña</h3>
                {isPasswordProvider ? (
                  <form onSubmit={handleChangePassword} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Contraseña actual
                      </label>
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Nueva contraseña (mínimo 6 caracteres)
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-xs font-semibold text-white cursor-pointer"
                    >
                      Actualizar contraseña
                    </button>
                  </form>
                ) : (
                  <div className="space-y-2 text-xs text-slate-600">
                    <p>
                      Iniciaste sesión con <strong>Google</strong> ({firebaseUser.email}). Tu
                      contraseña se administra desde tu cuenta Google, o también puedes enviar un
                      enlace de acceso a tu correo si habilitas Correo/Contraseña.
                    </p>
                    {firebaseUser.email && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await triggerPasswordResetEmail(firebaseUser.email!);
                            setFeedback(`Enviamos un enlace de contraseña a ${firebaseUser.email}.`);
                          } catch (err) {
                            setErrorMsg(mapFirebaseAuthError(err).message);
                          }
                        }}
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-800 cursor-pointer"
                      >
                        Enviar enlace para crear contraseña a mi correo
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ADMIN USERS */}
          {tab === 'users' && isAdmin && (
            <div className="space-y-6">
              {/* Create new staff user */}
              <form
                onSubmit={handleCreateUser}
                className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/60"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Crear nuevo usuario (Secretaria, Asesor o Dirección)
                  </h3>
                  <button
                    type="button"
                    onClick={loadAdminData}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-800 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingAdmin ? 'animate-spin' : ''}`} />
                    <span>Actualizar</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <input
                    type="text"
                    required
                    value={newUserAlias}
                    onChange={(e) => setNewUserAlias(e.target.value)}
                    placeholder="Usuario (ej. ana.saltillo)"
                    className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  />
                  <input
                    type="text"
                    required
                    value={newUserFullName}
                    onChange={(e) => setNewUserFullName(e.target.value)}
                    placeholder="Nombre completo"
                    className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  />
                  <select
                    value={newUserRole}
                    onChange={(e) =>
                      setNewUserRole(e.target.value as Exclude<StaffRole, 'pendiente'>)
                    }
                    className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="secretaria">Rol: Secretaria</option>
                    <option value="asesor">Rol: Asesor</option>
                    <option value="admin">Rol: Administrador / Dirección</option>
                  </select>

                  <select
                    value={newUserCampus}
                    onChange={(e) => setNewUserCampus(e.target.value as StaffCampusAccess)}
                    className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="saltillo">Plantel: Saltillo</option>
                    <option value="ramos-arizpe">Plantel: Ramos Arizpe</option>
                    <option value="ambos">Plantel: Ambos</option>
                  </select>
                  <input
                    type="email"
                    required
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="Correo electrónico *"
                    className="px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  />
                  <input
                    type="tel"
                    value={newUserPhone}
                    onChange={(e) => setNewUserPhone(e.target.value)}
                    placeholder="WhatsApp / SMS (10 dígitos)"
                    className="px-3 py-2 border border-slate-300 rounded-lg bg-white font-mono"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="Contraseña inicial (6+ chars)"
                    className="px-3 py-2 border border-slate-300 rounded-lg bg-white sm:col-span-2"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Crear usuario</span>
                  </button>
                </div>
              </form>

              {/* Users table */}
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-700">
                    <tr>
                      <th className="py-2.5 px-3 font-semibold">Usuario y Nombre</th>
                      <th className="py-2.5 px-3 font-semibold">Correo y WhatsApp/SMS</th>
                      <th className="py-2.5 px-3 font-semibold">Rol</th>
                      <th className="py-2.5 px-3 font-semibold">Plantel</th>
                      <th className="py-2.5 px-3 font-semibold">Estado</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Recuperar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {usersList.map((u) => {
                      const isBoot = isBootstrapAdminEmail(u.email);
                      return (
                        <tr key={u.uid} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3">
                            <p className="font-bold text-slate-900">@{u.username}</p>
                            <p className="text-slate-600">{u.fullName}</p>
                          </td>
                          <td className="py-2.5 px-3">
                            <p className="text-slate-800">{u.email}</p>
                            <p className="text-slate-500 font-mono">
                              {u.phoneDisplay || 'Sin teléfono'}
                            </p>
                          </td>
                          <td className="py-2.5 px-3">
                            <select
                              disabled={isBoot}
                              value={u.role}
                              onChange={(e) =>
                                handleUpdateUserRow(u, { role: e.target.value as StaffRole })
                              }
                              className="px-2 py-1 border border-slate-300 rounded bg-white"
                            >
                              <option value="pendiente">Pendiente</option>
                              <option value="asesor">Asesor</option>
                              <option value="secretaria">Secretaria</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="py-2.5 px-3">
                            <select
                              value={u.campus}
                              onChange={(e) =>
                                handleUpdateUserRow(u, {
                                  campus: e.target.value as StaffCampusAccess,
                                })
                              }
                              className="px-2 py-1 border border-slate-300 rounded bg-white"
                            >
                              <option value="saltillo">Saltillo</option>
                              <option value="ramos-arizpe">Ramos Arizpe</option>
                              <option value="ambos">Ambos</option>
                            </select>
                          </td>
                          <td className="py-2.5 px-3">
                            <button
                              type="button"
                              disabled={isBoot}
                              onClick={() =>
                                handleUpdateUserRow(u, { active: !u.active })
                              }
                              className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                                u.active
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              {u.active ? 'Activo' : 'Activar'}
                            </button>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await triggerPasswordResetEmail(u.email);
                                  setFeedback(`Enlace de contraseña enviado a ${u.email}.`);
                                } catch (err) {
                                  setErrorMsg(mapFirebaseAuthError(err).message);
                                }
                              }}
                              title="Enviar correo de restablecimiento"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 bg-white hover:bg-slate-50 font-semibold text-slate-700 cursor-pointer"
                            >
                              <Mail className="w-3 h-3" />
                              <span>Reset</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Support Desk Config for Recovery */}
              <form
                onSubmit={handleSaveDesk}
                className="border border-slate-200 rounded-xl p-4 space-y-3"
              >
                <h3 className="text-sm font-bold text-slate-900">
                  Teléfono WhatsApp / SMS de Dirección (visible para recuperación y activación)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <input
                    type="text"
                    value={deskLabel}
                    onChange={(e) => setDeskLabel(e.target.value)}
                    placeholder="Nombre oficina (ej. Dirección COBARA)"
                    className="px-3 py-2 border border-slate-300 rounded-lg"
                  />
                  <input
                    type="tel"
                    value={deskPhone}
                    onChange={(e) => setDeskPhone(e.target.value)}
                    placeholder="WhatsApp / SMS Dirección (10 dígitos)"
                    className="px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-4 py-2 rounded-lg bg-[#0B243E] hover:bg-[#12365c] text-white font-semibold cursor-pointer"
                  >
                    Guardar contacto Dirección
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: RECOVERY TICKETS (ADMIN) */}
          {tab === 'recovery' && isAdmin && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600">
                  Atiende solicitudes de recuperación de usuario o contraseña enviando el acceso directamente al correo, WhatsApp o SMS registrado.
                </p>
                <button
                  type="button"
                  onClick={loadAdminData}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-800 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingAdmin ? 'animate-spin' : ''}`} />
                  <span>Actualizar</span>
                </button>
              </div>

              {tickets.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-slate-300 rounded-xl text-xs text-slate-500">
                  No hay solicitudes de recuperación registradas.
                </div>
              ) : (
                <div className="space-y-3">
                  {tickets.map((t) => {
                    const matched = findMatchingUserForTicket(t);
                    const targetPhoneRaw =
                      matched?.phoneRaw ||
                      (t.channel !== 'correo'
                        ? `52${t.contactInput.replace(/\D/g, '').slice(-10)}`
                        : '');
                    const targetPhone10 = targetPhoneRaw.slice(-10);
                    const targetEmail = matched?.email || (t.channel === 'correo' ? t.contactInput : '');

                    const recoveryMessage = matched
                      ? `Hola ${matched.fullName}, de Dirección COBARA. Tu usuario registrado es "@${matched.username}" y tu correo de acceso es "${matched.email}". Si olvidaste tu contraseña, ya te enviamos un enlace a tu correo o entra con tu correo y presiona "Recuperar -> Correo".`
                      : `Hola ${t.requesterName || ''}, recibimos tu solicitud de recuperación en Dirección COBARA. Confírmanos tu nombre completo y correo para restablecer tu cuenta.`;

                    return (
                      <div
                        key={t.id}
                        className="border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 text-xs">
                          <p className="font-bold text-slate-900">
                            {t.requesterName || 'Sin nombre indicado'} · Pide:{' '}
                            <span className="uppercase">{t.recoveryType}</span> · Vía:{' '}
                            <span className="uppercase">{t.channel}</span>
                          </p>
                          <p className="text-slate-700 font-mono">
                            Dato ingresado: {t.contactInput}
                          </p>
                          {matched ? (
                            <p className="text-emerald-800 font-semibold">
                              Coincide con: @{matched.username} ({matched.email} ·{' '}
                              {matched.phoneDisplay || 'sin teléfono'})
                            </p>
                          ) : (
                            <p className="text-amber-800">
                              Sin coincidencia automática exacta en el directorio; verifica manualmente arriba.
                            </p>
                          )}
                          <p className="text-[11px] text-slate-500">
                            Estado: <strong>{t.status === 'atendido' ? 'Atendido' : 'Pendiente'}</strong> ·{' '}
                            {new Date(t.createdAt).toLocaleString('es-MX')}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {targetEmail && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await triggerPasswordResetEmail(targetEmail);
                                  setFeedback(
                                    `Enlace de recuperación enviado al correo ${targetEmail}.`
                                  );
                                } catch (err) {
                                  setErrorMsg(mapFirebaseAuthError(err).message);
                                }
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>Reset Correo</span>
                            </button>
                          )}

                          {targetPhoneRaw.length >= 12 && (
                            <>
                              <a
                                href={`https://wa.me/${targetPhoneRaw}?text=${encodeURIComponent(
                                  recoveryMessage
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-xs font-semibold text-white"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Enviar WhatsApp</span>
                              </a>
                              <a
                                href={`sms:${targetPhone10}?body=${encodeURIComponent(
                                  recoveryMessage
                                )}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-800 hover:bg-sky-900 text-xs font-semibold text-white"
                              >
                                <Smartphone className="w-3.5 h-3.5" />
                                <span>Enviar SMS</span>
                              </a>
                            </>
                          )}

                          {t.status === 'pendiente' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await resolveRecoveryTicket(t.id, `Atendido por ${firebaseUser.email}`);
                                setTickets((prev) =>
                                  prev.map((item) =>
                                    item.id === t.id ? { ...item, status: 'atendido' } : item
                                  )
                                );
                                setFeedback('Solicitud marcada como atendida.');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#0B243E] hover:bg-[#12365c] text-xs font-semibold text-white cursor-pointer"
                            >
                              Marcar atendido
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
