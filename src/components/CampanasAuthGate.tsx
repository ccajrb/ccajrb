import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  UserPlus,
} from 'lucide-react';
import {
  auth,
  FIREBASE_AUTH_PROVIDERS_URL,
  googleProvider,
  mapFirebaseAuthError,
} from '../firebase';
import { normalizeMxPhone } from '../utils/campaignContacts';
import {
  checkUserIsAdmin,
  createOrEnsureUserProfile,
  sanitizeUsername,
  submitRecoveryTicket,
  triggerPasswordResetEmail,
  type PublicDeskConfig,
  type RecoveryChannel,
  type RecoveryType,
  type StaffCampusAccess,
  type StaffUserProfile,
} from '../utils/campanasFirebaseService';

interface CampanasAuthGateProps {
  firebaseUser: User | null;
  profile: StaffUserProfile | null;
  isAdmin: boolean;
  deskConfig: PublicDeskConfig | null;
  onRefreshSession: () => Promise<void>;
}

export const CampanasAuthGate: React.FC<CampanasAuthGateProps> = ({
  firebaseUser,
  profile,
  isAdmin,
  deskConfig,
  onRefreshSession,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'recover'>('login');

  // Login fields
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Register fields
  const [regUsername, setRegUsername] = useState<string>('');
  const [regFullName, setRegFullName] = useState<string>('');
  const [regCampus, setRegCampus] = useState<StaffCampusAccess>('saltillo');
  const [regEmail, setRegEmail] = useState<string>('');
  const [regPhone, setRegPhone] = useState<string>('');
  const [regPassword, setRegPassword] = useState<string>('');

  // Recovery fields
  const [recChannel, setRecChannel] = useState<RecoveryChannel>('correo');
  const [recType, setRecType] = useState<RecoveryType>('contrasena');
  const [recContact, setRecContact] = useState<string>('');
  const [recName, setRecName] = useState<string>('');
  const [recoveryDispatched, setRecoveryDispatched] = useState<boolean>(false);

  const [busy, setBusy] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [needsProviderHint, setNeedsProviderHint] = useState<boolean>(false);

  const clearFeedback = () => {
    setErrorMsg('');
    setStatusMsg('');
    setNeedsProviderHint(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!loginEmail.trim() || !loginPassword) {
      setErrorMsg('Ingresa tu correo electrónico registrado y tu contraseña.');
      return;
    }
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, loginEmail.trim().toLowerCase(), loginPassword);
      await onRefreshSession();
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
      setNeedsProviderHint(Boolean(mapped.needsEmailProviderEnable));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    clearFeedback();
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const adminFlag = await checkUserIsAdmin(cred.user);
      await createOrEnsureUserProfile(cred.user, { isAdminUser: adminFlag });
      await onRefreshSession();
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();

    const cleanUser = sanitizeUsername(regUsername);
    const cleanName = regFullName.trim();
    const cleanEmail = regEmail.trim().toLowerCase();
    const phone = regPhone.trim() ? normalizeMxPhone(regPhone) : null;

    if (cleanUser.length < 3) {
      setErrorMsg('El nombre de usuario debe tener al menos 3 letras o números.');
      return;
    }
    if (cleanName.length < 2) {
      setErrorMsg('Ingresa tu nombre completo.');
      return;
    }
    if (!cleanEmail.includes('@')) {
      setErrorMsg('Ingresa un correo electrónico válido.');
      return;
    }
    if (!phone) {
      setErrorMsg(
        'Ingresa tu teléfono WhatsApp / SMS a 10 dígitos para poder recuperar tu cuenta.'
      );
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, regPassword);
      try {
        await updateProfile(cred.user, { displayName: cleanName });
      } catch {
        // Non-fatal
      }
      try {
        await sendEmailVerification(cred.user);
      } catch {
        // Verification can be retried from the verification gate
      }
      // Save initial profile once email is verified, or let verification step create it
      setStatusMsg(
        'Cuenta creada. Te enviamos un correo de verificación para activar tu acceso.'
      );
      await onRefreshSession();
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
      setNeedsProviderHint(Boolean(mapped.needsEmailProviderEnable));
    } finally {
      setBusy(false);
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setRecoveryDispatched(false);

    if (!recContact.trim()) {
      setErrorMsg(
        recChannel === 'correo'
          ? 'Ingresa el correo electrónico con el que te registraste.'
          : 'Ingresa el número de 10 dígitos registrado en tu cuenta.'
      );
      return;
    }

    if (recChannel !== 'correo') {
      const phone = normalizeMxPhone(recContact);
      if (!phone) {
        setErrorMsg('El teléfono registrado debe tener 10 dígitos válidos.');
        return;
      }
    }

    setBusy(true);
    try {
      if (recChannel === 'correo' && (recType === 'contrasena' || recType === 'ambos')) {
        try {
          await triggerPasswordResetEmail(recContact);
        } catch {
          // Do not reveal account existence; still log ticket for username/help if needed
        }
      }

      if (recChannel !== 'correo' || recType === 'usuario' || recType === 'ambos') {
        await submitRecoveryTicket({
          channel: recChannel,
          recoveryType: recType,
          contactInput: recContact.trim(),
          requesterName: recName.trim(),
        });
      }

      setRecoveryDispatched(true);
      setStatusMsg(
        recChannel === 'correo'
          ? recType === 'contrasena'
            ? 'Si ese correo está registrado, enviamos un enlace para restablecer tu contraseña (revisa Bandeja y Spam).'
            : 'Se procesó tu solicitud por correo. Si olvidaste tu usuario, Dirección confirmará tu @usuario al correo registrado.'
          : `Solicitud registrada para recuperación por ${
              recChannel === 'whatsapp' ? 'WhatsApp' : 'Mensaje SMS'
            }. Dirección recibirá tu petición para enviarte tu usuario/acceso al número registrado.`
      );
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!firebaseUser) return;
    clearFeedback();
    setBusy(true);
    try {
      await sendEmailVerification(firebaseUser);
      setStatusMsg(
        `Reenviamos el correo de verificación a ${firebaseUser.email}. Revisa también tu carpeta de Spam.`
      );
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    if (!firebaseUser) return;
    clearFeedback();
    setBusy(true);
    try {
      await firebaseUser.reload();
      if (auth.currentUser?.emailVerified) {
        const adminFlag = await checkUserIsAdmin(auth.currentUser);
        await createOrEnsureUserProfile(auth.currentUser, {
          username: regUsername || undefined,
          fullName: regFullName || undefined,
          campus: regCampus,
          phoneInput: regPhone || undefined,
          isAdminUser: adminFlag,
        });
      }
      await onRefreshSession();
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
    } finally {
      setBusy(false);
    }
  };

  // Gate A: Signed in but email not verified yet
  if (firebaseUser && !firebaseUser.emailVerified) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Verifica tu correo electrónico</h1>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Por seguridad, abre el enlace de verificación que enviamos a{' '}
              <strong className="text-slate-900">{firebaseUser.email}</strong> antes de entrar al
              sistema de campañas.
            </p>
          </div>

          {statusMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
              {statusMsg}
            </div>
          )}
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          <div className="space-y-2 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={handleCheckVerified}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B243E] hover:bg-[#12365c] text-xs font-semibold text-white cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
              <span>Ya verifiqué mi correo (Entrar)</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleResendVerification}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Reenviar correo de verificación
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Gate B: Verified user, waiting for Admin approval
  if (firebaseUser && !isAdmin && (!profile || !profile.active || profile.role === 'pendiente')) {
    const waSupportUrl = deskConfig?.supportWhatsappRaw
      ? `https://wa.me/${deskConfig.supportWhatsappRaw}?text=${encodeURIComponent(
          `Hola, soy ${profile?.fullName || firebaseUser.email} (usuario: ${
            profile?.username || 'nuevo'
          }). Ya verifiqué mi correo en el Gestor de Campañas y solicito activación de mi acceso.`
        )}`
      : '';

    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-900 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Acceso pendiente de autorización
            </h1>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Tu cuenta (<strong className="text-slate-900">{firebaseUser.email}</strong>) ya está
              verificada. Un administrador de Dirección debe asignarte tu rol (Secretaria o Asesor)
              y plantel (Saltillo / Ramos Arizpe).
            </p>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              disabled={busy}
              onClick={onRefreshSession}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B243E] hover:bg-[#12365c] text-xs font-semibold text-white cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Comprobar si ya me activaron</span>
            </button>

            {waSupportUrl && (
              <a
                href={waSupportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-xs font-semibold text-white"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Avisar por WhatsApp a Dirección</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Gate C: Unauthenticated Login / Register / Recovery Screen
  const supportWaMsg = `Hola Dirección, solicito apoyo para recuperar mi ${
    recType === 'usuario' ? 'usuario' : recType === 'contrasena' ? 'contraseña' : 'usuario y contraseña'
  } del sistema de campañas. Mi contacto registrado es: ${recContact || '(indicar aquí)'}`;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center p-4 sm:p-6">
      <div className="max-w-md w-full mx-auto space-y-4">
        {/* Top Institutional Card */}
        <div className="bg-[#0B243E] text-white rounded-xl p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">
                Acceso · Campañas y Secundarias
              </h1>
              <p className="text-xs text-sky-200 mt-0.5">
                Saltillo y Ramos Arizpe · Personal autorizado
              </p>
            </div>
          </div>
          <a
            href="../"
            title="Volver al sitio escolar"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </a>
        </div>

        {/* Main Auth Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          {/* Segmented Mode Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setMode('login');
              }}
              className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setMode('register');
              }}
              className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Crear cuenta
            </button>
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setMode('recover');
              }}
              className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'recover'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Recuperar
            </button>
          </div>

          {statusMsg && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700 mt-0.5" />
              <span>{statusMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-700 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
              {needsProviderHint && (
                <a
                  href={FIREBASE_AUTH_PROVIDERS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-red-900 underline"
                >
                  <span>Abrir Firebase Authentication (Activar Correo/Contraseña)</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}

          {/* MODE 1: LOGIN */}
          {mode === 'login' && (
            <div className="space-y-4">
              <form onSubmit={handleLogin} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Correo electrónico registrado
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="ejemplo@correo.com"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">Contraseña</label>
                    <button
                      type="button"
                      onClick={() => {
                        clearFeedback();
                        setMode('recover');
                      }}
                      className="text-xs font-semibold text-sky-800 hover:underline cursor-pointer"
                    >
                      ¿Olvidaste usuario o contraseña?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full pl-3 pr-9 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#0B243E] hover:bg-[#12365c] disabled:opacity-50 text-sm font-semibold text-white cursor-pointer"
                >
                  {busy ? 'Verificando...' : 'Iniciar sesión'}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-slate-200" />
                <span className="shrink mx-3 text-[11px] text-slate-400">o entra rápido con</span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                Continuar con Google
              </button>
            </div>
          )}

          {/* MODE 2: REGISTER */}
          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Usuario (alias) *
                  </label>
                  <input
                    type="text"
                    required
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="ej. maria.sec"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Plantel asignado *
                  </label>
                  <select
                    value={regCampus}
                    onChange={(e) => setRegCampus(e.target.value as StaffCampusAccess)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="saltillo">Saltillo</option>
                    <option value="ramos-arizpe">Ramos Arizpe</option>
                    <option value="ambos">Ambos planteles</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  required
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  placeholder="Nombre y apellidos"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Correo electrónico (para acceso y recuperación) *
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="nombre@correo.com"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Teléfono WhatsApp / SMS (10 dígitos, para recuperación) *
                </label>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="8441234567"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contraseña (mínimo 6 caracteres) *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-sm font-semibold text-white cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{busy ? 'Creando cuenta...' : 'Registrar cuenta'}</span>
              </button>
            </form>
          )}

          {/* MODE 3: RECOVER USERNAME OR PASSWORD */}
          {mode === 'recover' && (
            <form onSubmit={handleRecoverySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ¿Qué necesitas recuperar?
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'contrasena', label: 'Contraseña' },
                      { id: 'usuario', label: 'Usuario / Correo' },
                      { id: 'ambos', label: 'Ambos' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRecType(opt.id)}
                      className={`py-2 px-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                        recType === opt.id
                          ? 'border-[#0B243E] bg-sky-50 text-[#0B243E]'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Medio de recuperación registrado
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRecChannel('correo')}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                      recChannel === 'correo'
                        ? 'border-[#0B243E] bg-sky-50 text-[#0B243E]'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Correo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecChannel('whatsapp')}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                      recChannel === 'whatsapp'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRecChannel('sms')}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                      recChannel === 'sms'
                        ? 'border-sky-700 bg-sky-50 text-sky-900'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mensaje SMS</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {recChannel === 'correo'
                    ? 'Correo electrónico registrado *'
                    : 'Teléfono de 10 dígitos registrado *'}
                </label>
                <input
                  type={recChannel === 'correo' ? 'email' : 'tel'}
                  required
                  value={recContact}
                  onChange={(e) => setRecContact(e.target.value)}
                  placeholder={recChannel === 'correo' ? 'nombre@correo.com' : '8441234567'}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tu nombre completo (para verificar identidad)
                </label>
                <input
                  type="text"
                  value={recName}
                  onChange={(e) => setRecName(e.target.value)}
                  placeholder="Nombre y plantel"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#0B243E] hover:bg-[#12365c] disabled:opacity-50 text-sm font-semibold text-white cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>
                  {busy
                    ? 'Procesando...'
                    : recChannel === 'correo' && recType === 'contrasena'
                    ? 'Enviar enlace al correo'
                    : 'Enviar solicitud de recuperación'}
                </span>
              </button>

              {recoveryDispatched && deskConfig?.supportWhatsappRaw && recChannel !== 'correo' && (
                <div className="pt-1 space-y-2">
                  {recChannel === 'whatsapp' ? (
                    <a
                      href={`https://wa.me/${deskConfig.supportWhatsappRaw}?text=${encodeURIComponent(
                        supportWaMsg
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-xs font-semibold text-white"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Notificar por WhatsApp a {deskConfig.deskLabel}</span>
                    </a>
                  ) : (
                    <a
                      href={`sms:${deskConfig.supportWhatsappRaw.slice(-10)}?body=${encodeURIComponent(
                        supportWaMsg
                      )}`}
                      className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-sky-800 hover:bg-sky-900 text-xs font-semibold text-white"
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>Enviar SMS a {deskConfig.deskLabel}</span>
                    </a>
                  )}
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
