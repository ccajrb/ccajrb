import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Briefcase,
  Calculator,
  Cpu,
  DollarSign,
  ExternalLink,
  FileBadge2,
  GraduationCap,
  Home,
  LayoutGrid,
  Loader2,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
  Scissors,
  ShieldCheck,
  Snowflake,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  applyCampusOverride,
  CAMPUSES,
  DEFAULT_ADVISOR_CONTACTS,
  DEFAULT_PAYMENT_CONCEPTS,
  type AdvisorContact,
  type CampusId,
  type CampusOverridesMap,
  type PaymentConcept,
} from '../campusConfig';
import { auth, googleProvider, mapFirebaseAuthError } from '../firebase';
import { checkUserIsAdmin, fetchUserProfile, type StaffCampusAccess } from '../utils/campanasFirebaseService';
import {
  fetchPublicAdvisors,
  fetchPublicCampusOverrides,
  fetchPublicPricing,
} from '../utils/controlEscolarFirebase';
import {
  ALL_MODULE_IDS,
  fetchMyStaffPermissions,
  SCHOOL_ADMIN_MODULES,
  type AdminModuleId,
} from '../utils/staffPermissionsService';
import { AdminUsersPermissionsApp } from './AdminUsersPermissionsApp';
import { ApplicantRegistrationSection } from './ApplicantRegistrationSection';
import { ContratosLaboralesApp } from './ContratosLaboralesApp';
import { ControlAcademicoApp } from './ControlAcademicoApp';
import { DirectorGuideView, ModuleStepGuide } from './ModuleStepGuide';
import type { GuideModuleId } from '../data/directorGuides';

type AdminHubSection = 'inicio' | AdminModuleId | 'usuarios' | 'guia';

interface HubAuthState {
  uid: string;
  email: string;
  fullName: string;
  isAdmin: boolean;
  campusAccess: StaffCampusAccess;
  allowedModules: AdminModuleId[];
  active: boolean;
}

const SPECIALTY_MANUALS = [
  { href: '/minisplit/', label: 'Instalación de Minisplit', desc: 'Guía técnica interactiva y prácticas.', icon: Snowflake, tone: 'bg-sky-50 text-sky-800 border-sky-200' },
  { href: '/belleza/', label: 'Estilismo y Belleza', desc: 'Diagramas, colorimetría y laboratorios.', icon: Scissors, tone: 'bg-rose-50 text-rose-800 border-rose-200' },
  { href: '/mantenimientopc/', label: 'Reparación de PC', desc: 'Hardware, diagnóstico y mantenimiento.', icon: Cpu, tone: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  { href: '/asistentecontable/', label: 'Asistente Contable', desc: 'Contabilidad práctica, pólizas y herramientas.', icon: Calculator, tone: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { href: '/asistenteeducativo/', label: 'Asistente Educativo', desc: 'Planeación inicial, didáctica y apoyo escolar.', icon: BookOpen, tone: 'bg-amber-50 text-amber-800 border-amber-200' },
  { href: '/captura/', label: 'Capturista de Datos', desc: 'Productividad, hojas de cálculo y captura.', icon: Wrench, tone: 'bg-slate-100 text-slate-800 border-slate-200' },
];

const MODULE_ICONS: Record<AdminHubSection, React.ComponentType<{ className?: string }>> = {
  inicio: LayoutGrid,
  escolar: ShieldCheck,
  cobranza: DollarSign,
  campanas: MessageCircle,
  academico: GraduationCap,
  contratos_rh: Briefcase,
  rvoe: FileBadge2,
  catalogo: BookOpen,
  manuales: Wrench,
  usuarios: Users,
  guia: BookOpen,
};

function getInitialSection(): AdminHubSection {
  if (typeof window === 'undefined') return 'inicio';
  const mod = new URLSearchParams(window.location.search).get('modulo') || '';
  const valid: AdminHubSection[] = [
    'inicio',
    'escolar',
    'cobranza',
    'campanas',
    'academico',
    'contratos_rh',
    'rvoe',
    'catalogo',
    'manuales',
    'usuarios',
    'guia',
  ];
  return valid.includes(mod as AdminHubSection) ? (mod as AdminHubSection) : 'inicio';
}

function getInitialCampusId(): CampusId {
  if (typeof window === 'undefined') return 'saltillo';
  const plantel = new URLSearchParams(window.location.search).get('plantel') || '';
  return plantel === 'ramos-arizpe' ? 'ramos-arizpe' : 'saltillo';
}

export const StandaloneAdminApp: React.FC = () => {
  const [authLoading, setAuthLoading] = useState(true);
  const [authState, setAuthState] = useState<HubAuthState | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [section, setSection] = useState<AdminHubSection>(getInitialSection);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [campusId, setCampusId] = useState<CampusId>(getInitialCampusId);

  const [paymentConcepts, setPaymentConcepts] = useState<PaymentConcept[]>(DEFAULT_PAYMENT_CONCEPTS);
  const [advisors, setAdvisors] = useState<AdvisorContact[]>(DEFAULT_ADVISOR_CONTACTS);
  const [campusOverrides, setCampusOverrides] = useState<CampusOverridesMap>({});
  const [selectedSpecialtyIds, setSelectedSpecialtyIds] = useState<string[]>([]);

  const resolveAuth = useCallback(async (user: User | null): Promise<HubAuthState | null> => {
    if (!user || !user.email) return null;
    if (!user.emailVerified) {
      return null;
    }
    const isAdmin = await checkUserIsAdmin(user);
    if (isAdmin) {
      return {
        uid: user.uid,
        email: user.email,
        fullName: user.displayName || 'Dirección / Administrador',
        isAdmin: true,
        campusAccess: 'ambos',
        allowedModules: ALL_MODULE_IDS,
        active: true,
      };
    }

    const [profile, perm] = await Promise.all([
      fetchUserProfile(user.uid).catch(() => null),
      fetchMyStaffPermissions(user.uid).catch(() => null),
    ]);

    const active = Boolean(perm?.active ?? profile?.active);
    const campusAccess: StaffCampusAccess = perm?.campus || profile?.campus || 'saltillo';
    const allowedModules: AdminModuleId[] = perm?.allowedModules || [];

    return {
      uid: user.uid,
      email: user.email,
      fullName: profile?.fullName || user.displayName || user.email,
      isAdmin: false,
      campusAccess,
      allowedModules,
      active,
    };
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      try {
        const resolved = await resolveAuth(user);
        setAuthState(resolved);
        if (resolved && resolved.campusAccess !== 'ambos') {
          setCampusId(resolved.campusAccess);
        }
      } catch {
        setAuthState(null);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, [resolveAuth]);

  useEffect(() => {
    fetchPublicPricing().then((c) => { if (c?.length) setPaymentConcepts(c); }).catch(() => {});
    fetchPublicAdvisors().then((l) => { if (l?.length) setAdvisors(l); }).catch(() => {});
    fetchPublicCampusOverrides().then((ov) => { if (ov && Object.keys(ov).length) setCampusOverrides(ov); }).catch(() => {});
  }, []);

  const canAccess = useCallback(
    (id: AdminHubSection): boolean => {
      if (!authState || !authState.active) return false;
      if (authState.isAdmin) return true;
      if (id === 'inicio' || id === 'guia') return true;
      if (id === 'usuarios') return false;
      return authState.allowedModules.includes(id);
    },
    [authState]
  );

  // Redirect if current URL section is not permitted
  useEffect(() => {
    if (authState && authState.active && !canAccess(section)) {
      setSection('inicio');
    }
  }, [authState, section, canAccess]);

  const handleSwitchSection = (next: AdminHubSection) => {
    if (!canAccess(next)) return;
    setSection(next);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (next === 'inicio') {
        url.searchParams.delete('modulo');
      } else {
        url.searchParams.set('modulo', next);
      }
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!cred.user.emailVerified) {
        await signOut(auth);
        setAuthError('Verifica tu correo electrónico antes de entrar.');
        return;
      }
      const resolved = await resolveAuth(cred.user);
      if (!resolved || !resolved.active) {
        await signOut(auth);
        setAuthError('Tu cuenta no está activa o no tiene módulos asignados. Solicita acceso a Dirección.');
        return;
      }
      setAuthState(resolved);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, loginEmail.trim(), loginPassword);
      if (!cred.user.emailVerified) {
        await signOut(auth);
        setAuthError('Por seguridad, confirma primero el enlace de verificación que llegó a tu correo.');
        return;
      }
      const resolved = await resolveAuth(cred.user);
      if (!resolved || !resolved.active) {
        await signOut(auth);
        setAuthError('Tu cuenta está pendiente de activación o fue suspendida por Dirección.');
        return;
      }
      setAuthState(resolved);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err).message);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setAuthState(null);
    setSection('inicio');
  };

  const navItems = useMemo(() => {
    const items: Array<{ id: AdminHubSection; label: string }> = [
      { id: 'inicio', label: 'Panel Principal' },
    ];
    for (const m of SCHOOL_ADMIN_MODULES) {
      if (canAccess(m.id)) {
        items.push({ id: m.id, label: m.label });
      }
    }
    if (authState?.isAdmin) {
      items.push({ id: 'usuarios', label: 'Usuarios y Permisos' });
    }
    items.push({ id: 'guia', label: 'Guía paso a paso' });
    return items;
  }, [authState, canAccess]);

  const campus = applyCampusOverride(CAMPUSES[campusId], campusOverrides[campusId]);

  const handleToggleSpecialty = (id: string) => {
    setSelectedSpecialtyIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  // Loading Screen
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center gap-3 text-slate-600 p-4">
        <Loader2 className="w-8 h-8 animate-spin text-[#0B243E]" />
        <p className="text-sm font-medium">Cargando Área de Administración…</p>
      </div>
    );
  }

  // Unified Login Screen (PC & Android friendly)
  if (!authState || !authState.active) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
          <div className="bg-[#0B243E] text-white p-6 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-400 text-[#0B243E] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">Área de Administración</h1>
              <p className="text-xs text-sky-200">Saltillo y Ramos Arizpe · Acceso del Personal</p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Inicia sesión con tu cuenta asignada para acceder únicamente a los módulos autorizados para tu puesto y escuela.
            </p>

            {authError && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 px-3 py-2.5 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleEmailLogin} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Correo institucional / usuario
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="usuario@escuela.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B243E]/25"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B243E]/25"
                />
              </div>
              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 rounded-xl bg-[#0B243E] hover:bg-[#13365a] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {authBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4 text-amber-400" />}
                <span>Ingresar al Panel</span>
              </button>
            </form>

            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span className="flex-1 h-px bg-slate-200" />
              <span>o acceso Dirección</span>
              <span className="flex-1 h-px bg-slate-200" />
            </div>

            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleLogin}
              className="w-full py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-sm font-bold text-slate-800 cursor-pointer"
            >
              Entrar con Google (Administrador)
            </button>

            <a
              href="/"
              className="block text-center text-xs text-slate-500 hover:text-slate-800 pt-1"
            >
              ← Volver al sitio principal
            </a>
          </div>
        </div>
      </div>
    );
  }

  const renderEmbeddedModule = (title: string, url: string, description: string) => (
    <div className="space-y-3">
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-slate-900 truncate">{title}</h2>
          <p className="text-xs text-slate-500 truncate">{description}</p>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B243E] text-white text-xs font-bold shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
          <span>Pantalla completa</span>
        </a>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <iframe
          title={title}
          src={url}
          className="w-full h-[78vh] min-h-[540px] border-0"
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen max-w-full overflow-x-clip bg-slate-100 text-slate-900 flex flex-col">
      {/* Top Bar (PC + Android) */}
      <header className="sticky top-0 z-30 bg-[#0B243E] text-white border-b border-white/10 shadow-sm">
        <div className="px-3 sm:px-5 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Abrir menú de módulos"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-[#0B243E] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold leading-tight truncate">
                Área de Administración
              </h1>
              <p className="text-[11px] text-sky-200 truncate">
                {authState.isAdmin ? 'Dirección' : 'Personal'} · {campus.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Campus Switcher */}
            {authState.campusAccess === 'ambos' && (
              <div className="hidden sm:inline-flex items-center gap-1 p-1 rounded-lg bg-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setCampusId('saltillo');
                    setSelectedSpecialtyIds([]);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    campusId === 'saltillo' ? 'bg-amber-400 text-[#0B243E]' : 'text-white/85'
                  }`}
                >
                  Saltillo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCampusId('ramos-arizpe');
                    setSelectedSpecialtyIds([]);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                    campusId === 'ramos-arizpe' ? 'bg-amber-400 text-[#0B243E]' : 'text-white/85'
                  }`}
                >
                  Ramos Arizpe
                </button>
              </div>
            )}

            <a
              href="/"
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Sitio</span>
            </a>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/30 text-xs font-semibold text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white border-r border-slate-200 p-3 justify-between">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = MODULE_ICONS[item.id];
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwitchSection(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer text-left ${
                    active
                      ? 'bg-[#0B243E] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 mt-3 border-t border-slate-200 text-[11px] text-slate-500 px-2 space-y-1">
            <p className="font-bold text-slate-700 truncate">{authState.fullName}</p>
            <p className="truncate">{authState.email}</p>
            <p className="text-sky-700 font-semibold">
              Escuelas: {authState.campusAccess === 'ambos' ? 'Saltillo y Ramos Arizpe' : authState.campusAccess}
            </p>
          </div>
        </aside>

        {/* Mobile Slide-Out Drawer (Android) */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-xl flex flex-col p-4">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
                <div>
                  <p className="text-sm font-bold text-[#0B243E]">Módulos</p>
                  <p className="text-[11px] text-slate-500 truncate">{authState.fullName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {authState.campusAccess === 'ambos' && (
                <div className="flex gap-1 p-1 rounded-lg bg-slate-100 mb-3">
                  <button
                    type="button"
                    onClick={() => setCampusId('saltillo')}
                    className={`flex-1 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                      campusId === 'saltillo' ? 'bg-[#0B243E] text-white' : 'text-slate-600'
                    }`}
                  >
                    Saltillo
                  </button>
                  <button
                    type="button"
                    onClick={() => setCampusId('ramos-arizpe')}
                    className={`flex-1 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                      campusId === 'ramos-arizpe' ? 'bg-[#0B243E] text-white' : 'text-slate-600'
                    }`}
                  >
                    Ramos Arizpe
                  </button>
                </div>
              )}

              <nav className="flex-1 overflow-y-auto space-y-1">
                {navItems.map((item) => {
                  const Icon = MODULE_ICONS[item.id];
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSwitchSection(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold cursor-pointer text-left ${
                        active ? 'bg-[#0B243E] text-white' : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-amber-400' : 'text-slate-500'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <a
                href="/"
                className="mt-3 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
              >
                <Home className="w-4 h-4" />
                <span>Volver al sitio</span>
              </a>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 p-3 sm:p-5 overflow-x-hidden">
          {section === 'inicio' && (
            <div className="max-w-6xl mx-auto space-y-5">
              <div className="bg-[#0B243E] text-white rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-amber-400 uppercase tracking-wide">
                    Bienvenido(a), {authState.fullName}
                  </p>
                  <h2 className="text-xl sm:text-2xl font-bold mt-0.5">
                    Todos tus módulos escolares en un solo lugar
                  </h2>
                  <p className="text-xs sm:text-sm text-sky-100 mt-1">
                    Compatible con PC y celular Android · Planteles Saltillo y Ramos Arizpe.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSwitchSection('guia')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    <BookOpen className="w-4 h-4 text-amber-300" />
                    <span>Guía paso a paso</span>
                  </button>
                  {authState.isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleSwitchSection('usuarios')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B243E] text-xs font-bold cursor-pointer shrink-0"
                    >
                      <Users className="w-4 h-4" />
                      <span>Gestionar Usuarios y Permisos</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {SCHOOL_ADMIN_MODULES.filter((m) => canAccess(m.id)).map((mod) => {
                  const Icon = MODULE_ICONS[mod.id];
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => handleSwitchSection(mod.id)}
                      className="text-left bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#0B243E]/40 rounded-2xl p-4 shadow-sm transition-all cursor-pointer space-y-2"
                    >
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${mod.badgeColor}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">{mod.label}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{mod.description}</p>
                    </button>
                  );
                })}

                {authState.isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleSwitchSection('usuarios')}
                    className="text-left bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-2xl p-4 shadow-sm transition-all cursor-pointer space-y-2"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#0B243E] flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-bold text-amber-950">Usuarios y Permisos</h3>
                    <p className="text-xs text-amber-900 leading-relaxed">
                      Da de alta a tu personal con usuario y contraseña y decide a qué módulos entra.
                    </p>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleSwitchSection('guia')}
                  className="text-left bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-2xl p-4 shadow-sm transition-all cursor-pointer space-y-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#0B243E] text-amber-400 flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-[#0B243E]">Guía paso a paso (Dirección)</h3>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Instrucciones de cada módulo listas para copiar, imprimir en PDF o enviar por WhatsApp.
                  </p>
                </button>
              </div>

              {authState.allowedModules.length === 0 && !authState.isAdmin && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-sm text-amber-900">
                  Tu cuenta está activa, pero aún no tienes módulos asignados. Pide a Dirección que habilite tus permisos en <strong>Usuarios y Permisos</strong>.
                </div>
              )}
            </div>
          )}

          {section !== 'inicio' && section !== 'guia' && (
            <div className="mb-4 max-w-6xl mx-auto">
              <ModuleStepGuide moduleId={section as GuideModuleId} compact />
            </div>
          )}

          {section === 'guia' && (
            <DirectorGuideView
              onOpenAdminModule={(modId) => handleSwitchSection(modId as AdminHubSection)}
            />
          )}

          {section === 'escolar' && canAccess('escolar') && (
            <ApplicantRegistrationSection
              campus={campus}
              selectedSpecialtyIds={selectedSpecialtyIds}
              onToggleSpecialty={handleToggleSpecialty}
              openAdminSignal={1}
              paymentConcepts={paymentConcepts}
              onPricingUpdated={setPaymentConcepts}
              advisors={advisors}
              onAdvisorsUpdated={setAdvisors}
              campusOverrides={campusOverrides}
              onCampusOverridesUpdated={setCampusOverrides}
            />
          )}

          {section === 'cobranza' &&
            canAccess('cobranza') &&
            renderEmbeddedModule(
              'Cobranza y Cortes de Caja',
              '/cobranza/',
              'Gestión de adeudos, convenios, reportes y cortes de caja para ambos planteles.'
            )}

          {section === 'campanas' &&
            canAccess('campanas') &&
            renderEmbeddedModule(
              'Campañas WhatsApp y Secundarias 2027',
              '/campanas/',
              'Prospección, registro rápido y seguimiento por WhatsApp.'
            )}

          {section === 'academico' && canAccess('academico') && (
            <ControlAcademicoApp defaultCampusId={campusId} />
          )}

          {section === 'contratos_rh' && canAccess('contratos_rh') && (
            <ContratosLaboralesApp
              actorUid={authState.uid}
              actorName={authState.fullName}
              isAdmin={authState.isAdmin}
              campusAccess={authState.campusAccess}
              defaultCampusId={campusId}
            />
          )}

          {section === 'rvoe' &&
            canAccess('rvoe') &&
            renderEmbeddedModule(
              'RVOE Coahuila',
              '/revoe/',
              'Editor y vista previa de documentación RVOE estatal.'
            )}

          {section === 'catalogo' &&
            canAccess('catalogo') &&
            renderEmbeddedModule(
              'Catálogo / Área Docente',
              '/catalogo/',
              'Consulta y descarga de programas de estudio.'
            )}

          {section === 'manuales' && canAccess('manuales') && (
            <div className="max-w-5xl mx-auto space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">Manuales Interactivos de Especialidades</h2>
                <p className="text-xs text-slate-500">
                  Disponibles en PC y Android. Toca cualquier manual para abrirlo.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {SPECIALTY_MANUALS.map((m) => {
                  const Icon = m.icon;
                  return (
                    <a
                      key={m.href}
                      href={m.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-sm space-y-2 transition-colors"
                    >
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${m.tone}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between gap-2">
                        <span>{m.label}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </h3>
                      <p className="text-xs text-slate-600">{m.desc}</p>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {section === 'usuarios' && authState.isAdmin && (
            <AdminUsersPermissionsApp adminUid={authState.uid} />
          )}
        </main>
      </div>
    </div>
  );
};
