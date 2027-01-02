import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  LogOut,
  Search,
  Users,
  X,
} from 'lucide-react';
import { auth } from '../firebase';
import { ModuleStepGuide } from './ModuleStepGuide';
import {
  checkUserIsAdmin,
  createOrEnsureUserProfile,
  fetchPublicDeskConfig,
  fetchUserProfile,
  type PublicDeskConfig,
  type StaffUserProfile,
} from '../utils/campanasFirebaseService';
import {
  CATALOG_AREAS,
  CATALOG_INSTITUTION,
  CATALOG_SPECIALTIES,
  CATALOG_SUMMARY,
  type CatalogSpecialty,
  type SpecialtyArea,
} from '../data/catalogoData';
import { CatalogoAuthGate } from './CatalogoAuthGate';
import { CampanasUsersModal } from './CampanasUsersModal';

export const CatalogoApp: React.FC = () => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StaffUserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [deskConfig, setDeskConfig] = useState<PublicDeskConfig | null>(null);

  const [selectedArea, setSelectedArea] = useState<SpecialtyArea>('Todas');
  const [queryText, setQueryText] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(null);
  const [toastMsg, setToastMsg] = useState('');
  const [errorBanner, setErrorBanner] = useState('');
  const [detailSpecialty, setDetailSpecialty] = useState<CatalogSpecialty | null>(null);
  const [usersModalOpen, setUsersModalOpen] = useState(false);

  const hydrateSession = useCallback(async (user: User | null) => {
    setFirebaseUser(user);
    if (!user) {
      setProfile(null);
      setIsAdmin(false);
      setAuthReady(true);
      return;
    }
    if (!user.emailVerified) {
      setProfile(null);
      setIsAdmin(false);
      setAuthReady(true);
      return;
    }
    try {
      const adminFlag = await checkUserIsAdmin(user);
      setIsAdmin(adminFlag);
      let loadedProfile = await fetchUserProfile(user.uid);
      if (!loadedProfile) {
        loadedProfile = await createOrEnsureUserProfile(user, { isAdminUser: adminFlag });
      }
      setProfile(loadedProfile);
    } catch {
      setProfile(null);
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    void fetchPublicDeskConfig().then((cfg) => {
      if (cfg) setDeskConfig(cfg);
    });
    const unsub = onAuthStateChanged(auth, (user) => {
      void hydrateSession(user);
    });
    return () => unsub();
  }, [hydrateSession]);

  const handleRefreshSession = useCallback(async () => {
    setAuthReady(false);
    await hydrateSession(auth.currentUser);
  }, [hydrateSession]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(''), 4000);
  };

  const filteredSpecialties = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return CATALOG_SPECIALTIES.filter((sp) => {
      const matchArea = selectedArea === 'Todas' || sp.area === selectedArea;
      const matchQ =
        !q ||
        sp.title.toLowerCase().includes(q) ||
        sp.shortTitle.toLowerCase().includes(q) ||
        sp.description.toLowerCase().includes(q) ||
        sp.area.toLowerCase().includes(q) ||
        sp.modulesPreview.some((m) => m.toLowerCase().includes(q));
      return matchArea && matchQ;
    });
  }, [selectedArea, queryText]);

  const handleDownloadOne = async (sp: CatalogSpecialty) => {
    setErrorBanner('');
    setDownloadingId(sp.id);
    try {
      await sp.downloadPdf();
      showToast(`Descarga lista: ${sp.shortTitle} (PDF).`);
    } catch {
      setErrorBanner(
        `No se pudo generar el PDF de ${sp.shortTitle}. Intenta abrir el manual en línea y descargarlo desde ahí.`
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadAll = async () => {
    setErrorBanner('');
    const list = CATALOG_SPECIALTIES;
    setBatchProgress({ current: 0, total: list.length });
    try {
      for (let i = 0; i < list.length; i++) {
        setBatchProgress({ current: i + 1, total: list.length });
        await list[i].downloadPdf();
        await new Promise((r) => window.setTimeout(r, 450));
      }
      showToast('Se descargaron los 6 manuales completos en PDF.');
    } catch {
      setErrorBanner(
        'Una de las descargas falló. Puedes descargar cada especialidad de forma individual.'
      );
    } finally {
      setBatchProgress(null);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8F6F1] flex items-center justify-center p-6">
        <div className="text-sm text-[#525B68]">Verificando sesión docente...</div>
      </div>
    );
  }

  const isAuthorized =
    Boolean(firebaseUser?.emailVerified) &&
    (isAdmin || Boolean(profile?.active && profile?.role !== 'pendiente'));

  if (!firebaseUser || !isAuthorized) {
    return (
      <CatalogoAuthGate
        firebaseUser={firebaseUser}
        profile={profile}
        isAdmin={isAdmin}
        deskConfig={deskConfig}
        onRefreshSession={handleRefreshSession}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#181E27] font-sans">
      {/* 3-zone top bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#DFD9CE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3 sm:gap-8">
          <a
            href="#inicio"
            className="text-sm sm:text-lg font-bold tracking-tight text-[#144536] whitespace-nowrap shrink-0"
          >
            Área Docente<span className="hidden sm:inline"> · SEP Coahuila</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#525B68]">
            <a href="#especialidades" className="hover:text-[#181E27] whitespace-nowrap shrink-0">
              Especialidades
            </a>
            <a href="#descargas" className="hover:text-[#181E27] whitespace-nowrap shrink-0">
              Descargas
            </a>
            <a href="../" className="hover:text-[#181E27] whitespace-nowrap shrink-0">
              Sitio principal
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setUsersModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-white bg-[#144536] hover:bg-[#0F362A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{isAdmin ? 'Gestionar cuentas' : 'Mi cuenta'}</span>
              <span className="sm:hidden">{isAdmin ? 'Cuentas' : 'Cuenta'}</span>
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Cerrar sesión</span>
              <span className="sm:hidden">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main id="inicio" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-12">
        <ModuleStepGuide moduleId="catalogo" compact />
        {/* Institutional Header Band */}
        <section className="bg-white border border-[#DFD9CE] rounded-2xl p-7 sm:p-10 grid lg:grid-cols-[1.35fr_0.65fr] gap-8 items-end">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#7C5A24] tracking-wide">
              {CATALOG_INSTITUTION.directorate} <span aria-hidden="true">·</span>{' '}
              {CATALOG_INSTITUTION.authority} <span aria-hidden="true">·</span>{' '}
              {CATALOG_INSTITUTION.cycle}
            </p>
            <h1
              className="text-3xl sm:text-5xl font-bold tracking-tight text-[#181E27] leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              {CATALOG_INSTITUTION.portalTitle}
            </h1>
            <p className="text-base text-[#525B68] leading-relaxed max-w-[65ch]">
              {CATALOG_INSTITUTION.subtitle}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-end gap-3">
            <button
              type="button"
              onClick={handleDownloadAll}
              disabled={batchProgress !== null || downloadingId !== null}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#144536] hover:bg-[#0F362A] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              {batchProgress
                ? `Descargando ${batchProgress.current} de ${batchProgress.total}...`
                : 'Descargar los 6 PDF'}
            </button>
            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 text-xs text-[#525B68]">
              <span>
                Sesión: <strong className="text-[#181E27]">{profile?.fullName || firebaseUser.email}</strong>
              </span>
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#991B1B] font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Cerrar sesión
              </button>
            </div>
          </div>
        </section>

        {/* Feedback Banners */}
        {toastMsg && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-sm text-[#065F46]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {toastMsg}
          </div>
        )}
        {errorBanner && (
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
            <span>{errorBanner}</span>
            <button type="button" onClick={() => setErrorBanner('')} aria-label="Cerrar aviso">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Operational Utility Strip */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Especialidades publicadas', value: `${CATALOG_SUMMARY.totalSpecialties}`, sub: 'Planes oficiales completos' },
            { label: 'Carga horaria total', value: `${CATALOG_SUMMARY.totalHours} h`, sub: '192 h por especialidad' },
            { label: 'Calendario vigente', value: `${CATALOG_SUMMARY.weeksPerCourse} sem`, sub: `${CATALOG_SUMMARY.cycleStart} – ${CATALOG_SUMMARY.cycleEnd}` },
            { label: 'Formato de entrega', value: 'Web + PDF', sub: 'Tamaño carta descargable' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-[#DFD9CE] rounded-xl p-5">
              <div className="text-xs text-[#525B68]">{stat.label}</div>
              <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[#181E27]">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-[#6B7280]">{stat.sub}</div>
            </div>
          ))}
        </section>

        {/* Visual Catalog Grid */}
        <section id="especialidades" className="scroll-mt-24 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#ECE7DD] rounded-lg">
              {CATALOG_AREAS.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => setSelectedArea(area)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    selectedArea === area
                      ? 'bg-white text-[#144536] shadow-sm'
                      : 'text-[#525B68] hover:text-[#181E27]'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Buscar especialidad o materia..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D4CEC3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#144536]/25 focus:border-[#144536]"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSpecialties.map((sp) => {
              const isBusy = downloadingId === sp.id;
              return (
                <article
                  key={sp.id}
                  className="bg-white border border-[#DFD9CE] rounded-2xl overflow-hidden flex flex-col justify-between transition-colors hover:border-[#144536]/60"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setDetailSpecialty(sp)}
                      className="block w-full text-left group relative aspect-video bg-[#181E27] overflow-hidden"
                    >
                      <img
                        src={sp.image}
                        alt={sp.imageAlt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#181E27]/75 via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-4 text-xs font-mono text-white/95">
                        {sp.code} · {sp.area}
                      </span>
                    </button>

                    <div className="p-5 space-y-2.5">
                      <p className="text-xs text-[#6B7280] font-mono tabular-nums">
                        {sp.dateRange} <span aria-hidden="true">·</span> {sp.weeks} semanas{' '}
                        <span aria-hidden="true">·</span> {sp.hours} h
                      </p>
                      <h2 className="text-lg font-bold text-[#181E27] leading-snug">
                        {sp.title}
                      </h2>
                      <p className="text-sm text-[#525B68] leading-relaxed">{sp.description}</p>
                      <p className="text-xs text-[#144536] font-medium pt-1">
                        {sp.modulesLabel} <span aria-hidden="true">·</span> {sp.evaluationNote}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 border-t border-[#F0ECE4] space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <a
                        href={sp.manualPath}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#181E27] bg-[#F8F6F1] hover:bg-[#ECE7DD] border border-[#D4CEC3] rounded-lg transition-colors whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Abrir manual
                      </a>
                      <button
                        type="button"
                        disabled={isBusy || batchProgress !== null}
                        onClick={() => handleDownloadOne(sp)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-[#144536] hover:bg-[#0F362A] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {isBusy ? 'Generando...' : 'Descargar PDF'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailSpecialty(sp)}
                      className="w-full text-xs text-[#525B68] hover:text-[#144536] font-medium inline-flex items-center justify-center gap-1 py-1"
                    >
                      Ver ficha de módulos y detalles
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {filteredSpecialties.length === 0 && (
            <div className="bg-white border border-[#DFD9CE] rounded-2xl p-10 text-center text-sm text-[#525B68]">
              No se encontraron especialidades que coincidan con tu búsqueda.
            </div>
          )}
        </section>

        {/* Centralized Downloads Table */}
        <section id="descargas" className="scroll-mt-24 space-y-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#181E27]">
              Resumen rápido de descargas y acceso directo
            </h2>
            <p className="text-sm text-[#525B68] mt-1">
              Tabla maestra para docentes y coordinadores académicos con acceso en línea y PDF individual.
            </p>
          </div>

          <div className="overflow-x-auto bg-white border border-[#DFD9CE] rounded-2xl">
            <table className="w-full text-sm">
              <thead className="bg-[#F8F6F1] border-b border-[#DFD9CE] text-[#525B68]">
                <tr>
                  <th className="py-3 px-4 text-left font-medium">Clave</th>
                  <th className="py-3 px-4 text-left font-medium">Especialidad</th>
                  <th className="py-3 px-4 text-left font-medium">Estructura</th>
                  <th className="py-3 px-4 text-left font-medium">Fechas</th>
                  <th className="py-3 px-4 text-right font-medium">Horas</th>
                  <th className="py-3 px-4 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0ECE4]">
                {CATALOG_SPECIALTIES.map((sp) => (
                  <tr key={sp.id} className="hover:bg-[#FBF9F5]">
                    <td className="py-3 px-4 font-mono text-xs text-[#7C5A24] font-semibold">
                      {sp.code}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#181E27]">{sp.shortTitle}</td>
                    <td className="py-3 px-4 text-[#525B68]">{sp.modulesLabel}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#525B68] whitespace-nowrap">
                      {sp.dateRange}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#181E27]">
                      {sp.hours} h
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={sp.manualPath}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1E3A8A] hover:underline"
                        >
                          Ver
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          disabled={downloadingId === sp.id || batchProgress !== null}
                          onClick={() => handleDownloadOne(sp)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#144536] hover:bg-[#0F362A] rounded-md disabled:opacity-60"
                        >
                          <Download className="w-3 h-3" />
                          {downloadingId === sp.id ? '...' : 'PDF'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <footer className="mt-14 border-t border-[#DFD9CE] bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-7 flex flex-wrap items-center justify-between gap-4 text-xs text-[#525B68]">
          <div>
            {CATALOG_INSTITUTION.directorate} · {CATALOG_INSTITUTION.authority} ·{' '}
            {CATALOG_INSTITUTION.cycle}
          </div>
          <a href="../" className="inline-flex items-center gap-1.5 text-[#144536] font-medium hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" />
            Regresar a la página principal
          </a>
        </div>
      </footer>

      {/* Specialty Detail Modal */}
      {detailSpecialty && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#181E27]/80 flex items-center justify-center p-4"
          onClick={() => setDetailSpecialty(null)}
        >
          <div
            className="max-w-2xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video bg-[#181E27] shrink-0">
              <img
                src={detailSpecialty.image}
                alt={detailSpecialty.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181E27]/85 via-[#181E27]/20 to-transparent" />
              <button
                type="button"
                aria-label="Cerrar detalle"
                onClick={() => setDetailSpecialty(null)}
                className="absolute top-4 right-4 p-2 rounded-lg bg-white/90 text-[#181E27] hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-5 right-5 text-white">
                <p className="text-xs font-mono text-white/85">
                  {detailSpecialty.code} · {detailSpecialty.area}
                </p>
                <h3 className="text-xl sm:text-2xl font-bold mt-0.5">{detailSpecialty.title}</h3>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <p className="text-sm text-[#334155] leading-relaxed">{detailSpecialty.description}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#525B68]">
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-[#144536]" />
                  {detailSpecialty.dateRange}
                </span>
                <span>·</span>
                <span className="font-mono tabular-nums">{detailSpecialty.weeks} semanas</span>
                <span>·</span>
                <span className="font-mono tabular-nums">{detailSpecialty.sessions} sesiones</span>
                <span>·</span>
                <span className="font-mono tabular-nums">{detailSpecialty.hours} h</span>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-[#7C5A24] uppercase tracking-wider mb-2">
                  Estructura de módulos y temas
                </h4>
                <ul className="space-y-1.5 text-sm text-[#181E27]">
                  {detailSpecialty.modulesPreview.map((item) => (
                    <li key={item} className="pb-1.5 border-b border-[#F0ECE4] last:border-b-0">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-xs text-[#525B68]">{detailSpecialty.extrasLabel}</p>
            </div>

            <div className="px-6 py-4 bg-[#F8F6F1] border-t border-[#DFD9CE] flex flex-wrap items-center justify-end gap-3">
              <a
                href={detailSpecialty.manualPath}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#181E27] bg-white border border-[#D4CEC3] hover:bg-[#ECE7DD] rounded-lg"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Abrir manual interactivo
              </a>
              <button
                type="button"
                disabled={downloadingId === detailSpecialty.id}
                onClick={() => handleDownloadOne(detailSpecialty)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#144536] hover:bg-[#0F362A] rounded-lg disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5" />
                {downloadingId === detailSpecialty.id ? 'Generando PDF...' : 'Descargar PDF'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin / Account Management Modal (reuses existing Firebase accounts & recovery system) */}
      <CampanasUsersModal
        open={usersModalOpen}
        onClose={() => setUsersModalOpen(false)}
        firebaseUser={firebaseUser}
        profile={profile}
        isAdmin={isAdmin}
        deskConfig={deskConfig}
        onDeskConfigUpdated={setDeskConfig}
        onProfileUpdated={handleRefreshSession}
      />
    </div>
  );
};
