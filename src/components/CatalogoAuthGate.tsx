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
  BookOpen,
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
import { CATALOG_INSTITUTION, CATALOG_SPECIALTIES } from '../data/catalogoData';

interface CatalogoAuthGateProps {
  firebaseUser: User | null;
  profile: StaffUserProfile | null;
  isAdmin: boolean;
  deskConfig: PublicDeskConfig | null;
  onRefreshSession: () => Promise<void>;
}

export const CatalogoAuthGate: React.FC<CatalogoAuthGateProps> = ({
  firebaseUser,
  profile,
  isAdmin,
  deskConfig,
  onRefreshSession,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'recover'>('login');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [regUsername, setRegUsername] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regCampus, setRegCampus] = useState<StaffCampusAccess>('saltillo');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [recChannel, setRecChannel] = useState<RecoveryChannel>('correo');
  const [recType, setRecType] = useState<RecoveryType>('contrasena');
  const [recContact, setRecContact] = useState('');
  const [recName, setRecName] = useState('');
  const [recoverySent, setRecoverySent] = useState(false);

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [needsProviderHint, setNeedsProviderHint] = useState(false);

  const clearFeedback = () => {
    setErrorMsg('');
    setStatusMsg('');
    setNeedsProviderHint(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!loginEmail.trim() || !loginPassword) {
      setErrorMsg('Ingresa tu correo registrado y contraseña.');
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
      setErrorMsg('Ingresa un teléfono WhatsApp/SMS a 10 dígitos para recuperación.');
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
        // Can be retried
      }
      setStatusMsg(
        'Solicitud de cuenta docente creada. Abre el enlace enviado a tu correo para verificarla.'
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
    setRecoverySent(false);
    if (!recContact.trim()) {
      setErrorMsg(
        recChannel === 'correo'
          ? 'Ingresa tu correo electrónico registrado.'
          : 'Ingresa tu teléfono de 10 dígitos.'
      );
      return;
    }
    if (recChannel !== 'correo' && !normalizeMxPhone(recContact)) {
      setErrorMsg('El teléfono debe tener 10 dígitos válidos.');
      return;
    }
    setBusy(true);
    try {
      if (recChannel === 'correo' && (recType === 'contrasena' || recType === 'ambos')) {
        try {
          await triggerPasswordResetEmail(recContact);
        } catch {
          // Do not expose account existence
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
      setRecoverySent(true);
      setStatusMsg(
        recChannel === 'correo'
          ? 'Si el correo está registrado, enviamos un enlace para restablecer tu acceso.'
          : 'Solicitud registrada. Dirección atenderá tu recuperación en el número indicado.'
      );
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err).message);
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
      setStatusMsg(`Reenviamos el enlace de verificación a ${firebaseUser.email}.`);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err).message);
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
      setErrorMsg(mapFirebaseAuthError(err).message);
    } finally {
      setBusy(false);
    }
  };

  // Gate A: email verification required
  if (firebaseUser && !firebaseUser.emailVerified) {
    return (
      <div className="min-h-screen bg-[#F8F6F1] flex items-center justify-center p-5">
        <div className="max-w-md w-full bg-white border border-[#DFD9CE] rounded-2xl p-7 space-y-5">
          <div className="w-11 h-11 rounded-xl bg-[#FEF3C7] text-[#92400E] flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#181E27]">Verifica tu correo institucional</h1>
            <p className="text-sm text-[#525B68] mt-1.5 leading-relaxed">
              Enviamos un enlace de confirmación a{' '}
              <strong className="text-[#181E27]">{firebaseUser.email}</strong>. Ábrelo antes de
              ingresar al catálogo docente.
            </p>
          </div>
          {statusMsg && (
            <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#065F46]">
              {statusMsg}
            </div>
          )}
          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {errorMsg}
            </div>
          )}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={handleCheckVerified}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#144536] hover:bg-[#0F362A] text-sm font-semibold text-white"
            >
              <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
              Ya verifiqué mi correo
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleResendVerification}
              className="w-full py-2.5 px-4 rounded-lg border border-[#D4CEC3] text-sm font-medium text-[#181E27] hover:bg-[#F8F6F1]"
            >
              Reenviar enlace
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs text-[#525B68] hover:text-[#181E27]"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Gate B: pending approval by Dirección
  if (firebaseUser && !isAdmin && (!profile || !profile.active || profile.role === 'pendiente')) {
    const waUrl = deskConfig?.supportWhatsappRaw
      ? `https://wa.me/${deskConfig.supportWhatsappRaw}?text=${encodeURIComponent(
          `Hola Dirección, soy ${profile?.fullName || firebaseUser.email}. Ya verifiqué mi correo y solicito activación para acceder al Catálogo de Planes y Programas (SEP Coahuila).`
        )}`
      : '';

    return (
      <div className="min-h-screen bg-[#F8F6F1] flex items-center justify-center p-5">
        <div className="max-w-md w-full bg-white border border-[#DFD9CE] rounded-2xl p-7 space-y-5">
          <div className="w-11 h-11 rounded-xl bg-[#ECFDF5] text-[#144536] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#181E27]">Acceso docente pendiente</h1>
            <p className="text-sm text-[#525B68] mt-1.5 leading-relaxed">
              Tu cuenta <strong className="text-[#181E27]">{firebaseUser.email}</strong> está
              verificada. Un administrador de Dirección debe autorizar tu acceso para consultar y
              descargar los manuales oficiales.
            </p>
          </div>
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={onRefreshSession}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#144536] hover:bg-[#0F362A] text-sm font-semibold text-white"
            >
              <RefreshCw className="w-4 h-4" />
              Comprobar autorización
            </button>
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#1E3A8A] hover:bg-[#1E40AF] text-sm font-semibold text-white"
              >
                <MessageCircle className="w-4 h-4" />
                Solicitar activación por WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs text-[#525B68] hover:text-[#181E27]"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Gate C: editorial institutional login split view
  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#181E27] flex flex-col">
      <div className="flex-1 max-w-[1240px] w-full mx-auto px-5 sm:px-8 py-10 sm:py-16 grid lg:grid-cols-[1.1fr_0.9fr] gap-10 items-center">
        {/* Left editorial showcase (blurred/curated institutional preview without leaking direct manual links) */}
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#7C5A24] tracking-wide">
              {CATALOG_INSTITUTION.directorate} <span aria-hidden="true">·</span>{' '}
              {CATALOG_INSTITUTION.authority}
            </p>
            <h1
              className="text-3xl sm:text-5xl font-bold tracking-tight text-[#181E27] leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Catálogo Oficial de Planes y Programas
            </h1>
            <p className="text-base text-[#525B68] leading-relaxed max-w-[54ch]">
              Acceso exclusivo para docentes y personal autorizado. Consulta en línea los 6 manuales
              ilustrados del ciclo 2027 y descarga cada especialidad completa en PDF tamaño carta.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-xl">
            {CATALOG_SPECIALTIES.map((sp) => (
              <div
                key={sp.id}
                className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#DFD9CE] bg-[#181E27]"
              >
                <img
                  src={sp.image}
                  alt={sp.shortTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#181E27]/85 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2.5 right-2 text-[11px] font-semibold text-white leading-tight">
                  {sp.shortTitle}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#525B68]">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#144536]" />6 especialidades completas
            </span>
            <span aria-hidden="true">·</span>
            <span>Descarga directa en PDF</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">1 feb – 15 jul 2027</span>
          </div>
        </div>

        {/* Right authentication card */}
        <div className="bg-white border border-[#DFD9CE] rounded-2xl p-6 sm:p-8 shadow-sm space-y-5 max-w-md w-full lg:ml-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#144536] text-white flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#181E27]">Portal de Docentes</h2>
              <p className="text-xs text-[#525B68]">Inicia sesión con tu cuenta autorizada</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 bg-[#F2EFE9] rounded-lg">
            {[
              ['login', 'Entrar'],
              ['register', 'Solicitar'],
              ['recover', 'Recuperar'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  clearFeedback();
                  setMode(id as 'login' | 'register' | 'recover');
                }}
                className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === id
                    ? 'bg-white text-[#144536] shadow-sm'
                    : 'text-[#525B68] hover:text-[#181E27]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {statusMsg && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#065F46]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{statusMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
              {needsProviderHint && (
                <a
                  href={FIREBASE_AUTH_PROVIDERS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold underline"
                >
                  Habilitar Correo/Contraseña en Firebase Console
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          )}

          {mode === 'login' && (
            <div className="space-y-4">
              <form onSubmit={handleLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#181E27] mb-1">
                    Usuario o correo electrónico
                  </label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="docente@instituto.edu.mx"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D4CEC3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#144536]/30 focus:border-[#144536]"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-[#181E27]">Contraseña</label>
                    <button
                      type="button"
                      onClick={() => {
                        clearFeedback();
                        setMode('recover');
                      }}
                      className="text-xs text-[#144536] font-medium hover:underline"
                    >
                      ¿La olvidaste?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-[#D4CEC3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#144536]/30 focus:border-[#144536]"
                    />
                    <button
                      type="button"
                      aria-label="Mostrar u ocultar contraseña"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#181E27]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#144536] hover:bg-[#0F362A] disabled:opacity-60 text-sm font-semibold text-white transition-colors"
                >
                  {busy ? 'Ingresando...' : 'Entrar al catálogo'}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[#E6E0D6]" />
                <span className="shrink mx-3 text-xs text-[#6B7280]">o continúa con</span>
                <div className="flex-grow border-t border-[#E6E0D6]" />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="w-full py-2.5 px-4 rounded-lg border border-[#D4CEC3] bg-white hover:bg-[#F8F6F1] text-sm font-medium text-[#181E27] transition-colors"
              >
                Acceder con Google
              </button>
            </div>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#181E27] mb-1">
                    Usuario *
                  </label>
                  <input
                    type="text"
                    required
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="prof.garcia"
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC3] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#181E27] mb-1">
                    Plantel *
                  </label>
                  <select
                    value={regCampus}
                    onChange={(e) => setRegCampus(e.target.value as StaffCampusAccess)}
                    className="w-full px-3 py-2 text-sm border border-[#D4CEC3] rounded-lg bg-white"
                  >
                    <option value="saltillo">Saltillo</option>
                    <option value="ramos-arizpe">Ramos Arizpe</option>
                    <option value="ambos">Ambos</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181E27] mb-1">
                  Nombre completo del docente *
                </label>
                <input
                  type="text"
                  required
                  value={regFullName}
                  onChange={(e) => setRegFullName(e.target.value)}
                  placeholder="Nombre y apellidos"
                  className="w-full px-3 py-2 text-sm border border-[#D4CEC3] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181E27] mb-1">
                  Correo electrónico *
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="docente@correo.com"
                  className="w-full px-3 py-2 text-sm border border-[#D4CEC3] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181E27] mb-1">
                  WhatsApp / Teléfono (10 dígitos) *
                </label>
                <input
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="8441234567"
                  className="w-full px-3 py-2 text-sm border border-[#D4CEC3] rounded-lg font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#181E27] mb-1">
                  Contraseña (mínimo 6 caracteres) *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-3 py-2 text-sm border border-[#D4CEC3] rounded-lg"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#144536] hover:bg-[#0F362A] text-sm font-semibold text-white"
              >
                <UserPlus className="w-4 h-4" />
                {busy ? 'Enviando...' : 'Solicitar cuenta docente'}
              </button>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Tu acceso quedará activo cuando Dirección apruebe tu registro.
              </p>
            </form>
          )}

          {mode === 'recover' && (
            <form onSubmit={handleRecoverySubmit} className="space-y-3.5">
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['contrasena', 'Contraseña'],
                    ['usuario', 'Usuario'],
                    ['ambos', 'Ambos'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRecType(id)}
                    className={`py-2 rounded-lg border text-xs font-semibold ${
                      recType === id
                        ? 'border-[#144536] bg-[#ECFDF5] text-[#144536]'
                        : 'border-[#E6E0D6] text-[#525B68]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setRecChannel('correo')}
                  className={`inline-flex items-center justify-center gap-1 py-2 rounded-lg border text-xs font-medium ${
                    recChannel === 'correo'
                      ? 'border-[#144536] bg-[#ECFDF5] text-[#144536]'
                      : 'border-[#E6E0D6] text-[#525B68]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  Correo
                </button>
                <button
                  type="button"
                  onClick={() => setRecChannel('whatsapp')}
                  className={`inline-flex items-center justify-center gap-1 py-2 rounded-lg border text-xs font-medium ${
                    recChannel === 'whatsapp'
                      ? 'border-[#144536] bg-[#ECFDF5] text-[#144536]'
                      : 'border-[#E6E0D6] text-[#525B68]'
                  }`}
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setRecChannel('sms')}
                  className={`inline-flex items-center justify-center gap-1 py-2 rounded-lg border text-xs font-medium ${
                    recChannel === 'sms'
                      ? 'border-[#144536] bg-[#ECFDF5] text-[#144536]'
                      : 'border-[#E6E0D6] text-[#525B68]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  SMS
                </button>
              </div>
              <input
                type={recChannel === 'correo' ? 'email' : 'tel'}
                required
                value={recContact}
                onChange={(e) => setRecContact(e.target.value)}
                placeholder={recChannel === 'correo' ? 'Correo registrado' : 'Teléfono a 10 dígitos'}
                className="w-full px-3 py-2 text-sm border border-[#D4CEC3] rounded-lg"
              />
              <input
                type="text"
                value={recName}
                onChange={(e) => setRecName(e.target.value)}
                placeholder="Tu nombre completo"
                className="w-full px-3 py-2 text-sm border border-[#D4CEC3] rounded-lg"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#144536] hover:bg-[#0F362A] text-sm font-semibold text-white"
              >
                <KeyRound className="w-4 h-4" />
                {busy ? 'Procesando...' : 'Recuperar acceso'}
              </button>
              {recoverySent && deskConfig?.supportWhatsappRaw && recChannel !== 'correo' && (
                <a
                  href={`https://wa.me/${deskConfig.supportWhatsappRaw}?text=${encodeURIComponent(
                    `Hola Dirección, solicito apoyo para recuperar mi acceso al Catálogo de Planes y Programas. Contacto: ${recContact}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-[#1E3A8A] text-xs font-semibold text-white"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Notificar por WhatsApp
                </a>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
