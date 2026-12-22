import React, { useState } from 'react';
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import { AlertCircle, CheckCircle2, Lock, X } from 'lucide-react';
import {
  auth,
  googleProvider,
  mapFirebaseAuthError,
} from '../firebase';

interface CobranzaAuthModalProps {
  open: boolean;
  onClose: () => void;
  onSignedIn?: () => void;
  reason?: string;
}

export const CobranzaAuthModal: React.FC<CobranzaAuthModalProps> = ({
  open,
  onClose,
  onSignedIn,
  reason,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  if (!open) return null;

  const handleGoogle = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onSignedIn?.();
      onClose();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err).message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (!email.trim() || !password) {
      setErrorMsg('Escribe tu correo electrónico y contraseña.');
      return;
    }
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      onSignedIn?.();
      onClose();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err).message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setErrorMsg('');
    setInfoMsg('');
    if (!email.trim()) {
      setErrorMsg('Escribe primero tu correo electrónico para enviarte el enlace de recuperación.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg('Te enviamos un correo para restablecer tu contraseña.');
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1F2E]/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#DCE3E5] bg-white shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-[#0F1F2E] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0F766E] flex items-center justify-center">
              <Lock className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold leading-tight">Acceso de Personal · Cobranza</h2>
              <p className="text-[11px] text-[#99F6E4]">Historial, cajeras, seguimiento y convenios</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {reason && (
            <p className="text-xs text-[#3C505A] bg-[#F4F6F5] border border-[#DCE3E5] rounded-lg px-3 py-2">
              {reason}
            </p>
          )}

          {errorMsg && (
            <div className="rounded-lg border border-[#F1B6B6] bg-[#FEEEEE] px-3 py-2 text-xs text-[#991B1B] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="rounded-lg border border-[#A7D8CE] bg-[#E9F5F2] px-3 py-2 text-xs text-[#0F766E] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#CBD6D8] bg-white hover:bg-[#F8FAFA] text-sm font-semibold text-[#0F1F2E] cursor-pointer disabled:opacity-60"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Continuar con Google</span>
          </button>

          <div className="flex items-center gap-3 text-[11px] text-[#64748B]">
            <span className="flex-1 h-px bg-[#DCE3E5]" />
            <span>o con correo institucional</span>
            <span className="flex-1 h-px bg-[#DCE3E5]" />
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#3C505A]">Correo electrónico</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@escuela.mx"
                className="w-full rounded-lg border border-[#CBD6D8] px-3 py-2 text-sm text-[#0F1F2E] focus:outline-none focus:border-[#0F766E]"
                required
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#3C505A]">Contraseña</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-[#CBD6D8] px-3 py-2 text-sm text-[#0F1F2E] focus:outline-none focus:border-[#0F766E]"
                required
              />
            </label>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleResetPassword}
                className="text-xs text-[#0F766E] hover:underline cursor-pointer"
              >
                Olvidé mi contraseña
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Entrando...' : 'Iniciar sesión'}
              </button>
            </div>
          </form>

          <p className="text-[11px] text-[#64748B] leading-relaxed">
            Usa la misma cuenta de Control Escolar (Admin, Secretaría o Asesor). El análisis local de archivos Excel sigue disponible sin iniciar sesión.
          </p>
        </div>
      </div>
    </div>
  );
};
