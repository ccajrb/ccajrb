import React, { Component, useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Cloud,
  LogOut,
  MessageCircle,
  RefreshCw,
  School,
  Users,
} from 'lucide-react';
import { CAMPUSES, type CampusId } from '../campusConfig';
import { ModuleStepGuide } from './ModuleStepGuide';
import { auth } from '../firebase';
import {
  batchCreateCloudSecondaryProspects,
  checkUserIsAdmin,
  createCloudSecondaryProspect,
  createOrEnsureUserProfile,
  deleteCloudSecondaryProspect,
  fetchCloudSecondaryProspects,
  fetchCloudSecondarySettings,
  fetchPublicDeskConfig,
  fetchUserProfile,
  saveCloudSecondarySettings,
  updateCloudSecondaryProspect,
  type PublicDeskConfig,
  type StaffUserProfile,
} from '../utils/campanasFirebaseService';
import {
  getDefaultSecondarySettings,
  loadSecondaryStore,
  saveSecondaryStore,
  type SecondaryCampaignSettings,
  type SecondaryProspect,
  type SecondaryStoreState,
} from '../utils/secundariasProspects';
import { CampanasAuthGate } from './CampanasAuthGate';
import { CampanasTrainingGuide } from './CampanasTrainingGuide';
import { CampanasUsersModal } from './CampanasUsersModal';
import { PhonePhotoDropView } from './PhonePhotoDropView';
import { SecundariasCampaignModule } from './SecundariasCampaignModule';
import { WhatsAppCampaignModule } from './WhatsAppCampaignModule';
import { isValidCapabilitySessionId } from '../utils/photoDropService';

class CampaignsErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Error inesperado' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white border border-red-200 rounded-xl p-6 space-y-3">
            <h2 className="text-base font-bold text-red-900">
              Ocurrió un problema de conexión o permisos
            </h2>
            <p className="text-xs text-slate-600 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#0B243E] text-white text-xs font-semibold cursor-pointer"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const StandaloneCampaignsWorkspace: React.FC = () => {
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StaffUserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [deskConfig, setDeskConfig] = useState<PublicDeskConfig | null>(null);

  const [campusId, setCampusId] = useState<CampusId>('saltillo');
  const [activeTab, setActiveTab] = useState<'general' | 'secundarias' | 'guia'>('secundarias');
  const [usersModalOpen, setUsersModalOpen] = useState<boolean>(false);
  const [cloudLoading, setCloudLoading] = useState<boolean>(false);
  const [cloudSyncMsg, setCloudSyncMsg] = useState<string>('');

  const [secondaryStore, setSecondaryStore] = useState<SecondaryStoreState>(() => ({
    prospectsByCampus: { saltillo: [], 'ramos-arizpe': [] },
    settings: getDefaultSecondarySettings(),
  }));

  // Track local backup migration hint
  const [localPendingCount, setLocalPendingCount] = useState<number>(() => {
    const local = loadSecondaryStore();
    return (
      local.prospectsByCampus.saltillo.length +
      local.prospectsByCampus['ramos-arizpe'].length
    );
  });

  useEffect(() => {
    void fetchPublicDeskConfig().then((cfg) => {
      if (cfg) setDeskConfig(cfg);
    });
  }, []);

  const loadAuthorizedWorkspace = useCallback(async (user: User) => {
    if (!user.emailVerified) {
      setProfile(null);
      setIsAdmin(false);
      return;
    }

    const adminFlag = await checkUserIsAdmin(user);
    setIsAdmin(adminFlag);

    let prof = await fetchUserProfile(user.uid);
    if (!prof) {
      prof = await createOrEnsureUserProfile(user, { isAdminUser: adminFlag });
    }
    setProfile(prof);

    const allowed = adminFlag || (prof.active && prof.role !== 'pendiente');
    if (!allowed) return;

    const campusAccess = adminFlag ? 'ambos' : prof.campus;
    if (campusAccess === 'saltillo' || campusAccess === 'ramos-arizpe') {
      setCampusId(campusAccess);
    }

    setCloudLoading(true);
    try {
      const [cloudProspects, cloudSettings] = await Promise.all([
        fetchCloudSecondaryProspects(campusAccess),
        fetchCloudSecondarySettings(),
      ]);
      setSecondaryStore({
        prospectsByCampus: cloudProspects,
        settings: cloudSettings,
      });
      setCloudSyncMsg('Sincronizado con la nube');
    } finally {
      setCloudLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          await loadAuthorizedWorkspace(user);
        } catch (err) {
          console.error(err);
        }
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadAuthorizedWorkspace]);

  const refreshSession = async () => {
    const current = auth.currentUser;
    setFirebaseUser(current);
    if (current) {
      await loadAuthorizedWorkspace(current);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-700">
          <RefreshCw className="w-4 h-4 animate-spin text-[#0B243E]" />
          <span>Cargando sesión y permisos...</span>
        </div>
      </div>
    );
  }

  const isAuthorized =
    Boolean(firebaseUser?.emailVerified) &&
    (isAdmin || (Boolean(profile?.active) && profile?.role !== 'pendiente'));

  if (!firebaseUser || !isAuthorized) {
    return (
      <CampanasAuthGate
        firebaseUser={firebaseUser}
        profile={profile}
        isAdmin={isAdmin}
        deskConfig={deskConfig}
        onRefreshSession={refreshSession}
      />
    );
  }

  const campusAccess = isAdmin ? 'ambos' : profile?.campus || 'saltillo';
  const availableCampuses: CampusId[] =
    campusAccess === 'ambos' ? ['saltillo', 'ramos-arizpe'] : [campusAccess];
  const activeCampusId: CampusId = availableCampuses.includes(campusId)
    ? campusId
    : availableCampuses[0];
  const campus = CAMPUSES[activeCampusId];

  const saltilloSecCount = secondaryStore.prospectsByCampus.saltillo.length;
  const ramosSecCount = secondaryStore.prospectsByCampus['ramos-arizpe'].length;

  // Diff-sync campus list updates cleanly to Firestore
  const syncCampusListToCloud = async (
    targetCampus: CampusId,
    prevList: SecondaryProspect[],
    nextList: SecondaryProspect[]
  ) => {
    if (!firebaseUser) return;
    setCloudSyncMsg('Guardando en la nube...');

    const prevMap = new Map(prevList.map((p) => [p.id, p]));
    const nextMap = new Map(nextList.map((p) => [p.id, p]));

    const added: SecondaryProspect[] = [];
    const updated: SecondaryProspect[] = [];
    const deletedIds: string[] = [];

    for (const item of nextList) {
      const old = prevMap.get(item.id);
      if (!old) {
        added.push(item);
      } else if (old.updatedAt !== item.updatedAt || old.estado !== item.estado) {
        updated.push(item);
      }
    }
    for (const old of prevList) {
      if (!nextMap.has(old.id)) {
        deletedIds.push(old.id);
      }
    }

    if (added.length === 1) {
      await createCloudSecondaryProspect(added[0], firebaseUser.uid);
    } else if (added.length > 1) {
      await batchCreateCloudSecondaryProspects(added, firebaseUser.uid);
    }

    for (const upd of updated) {
      await updateCloudSecondaryProspect(upd);
    }
    for (const delId of deletedIds) {
      await deleteCloudSecondaryProspect(delId);
    }

    setCloudSyncMsg(`Sincronizado (${targetCampus === 'ramos-arizpe' ? 'Ramos' : 'Saltillo'})`);
  };

  const handleMigrateLocalBackup = async () => {
    if (!firebaseUser) return;
    const local = loadSecondaryStore();
    const toUpload: SecondaryProspect[] = [];
    for (const cid of availableCampuses) {
      const existingIds = new Set(secondaryStore.prospectsByCampus[cid].map((p) => p.id));
      for (const item of local.prospectsByCampus[cid]) {
        if (!existingIds.has(item.id)) {
          toUpload.push(item);
        }
      }
    }
    if (toUpload.length === 0) {
      setLocalPendingCount(0);
      return;
    }
    setCloudLoading(true);
    try {
      await batchCreateCloudSecondaryProspects(toUpload, firebaseUser.uid);
      const fresh = await fetchCloudSecondaryProspects(campusAccess);
      setSecondaryStore((prev) => ({ ...prev, prospectsByCampus: fresh }));
      saveSecondaryStore({
        prospectsByCampus: { saltillo: [], 'ramos-arizpe': [] },
        settings: secondaryStore.settings,
      });
      setLocalPendingCount(0);
      setCloudSyncMsg(`Se subieron ${toUpload.length} fichas locales a la nube.`);
    } finally {
      setCloudLoading(false);
    }
  };

  return (
    <div className="min-h-screen max-w-full overflow-x-clip bg-slate-100 text-slate-900 flex flex-col">
      {/* Independent App Top Header */}
      <header className="bg-[#0B243E] text-white border-b border-white/10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                Gestor de Campañas WhatsApp · Inscripciones
              </h1>
              <p className="text-xs text-sky-200">
                @{profile?.username || firebaseUser.email} · {isAdmin ? 'Dirección' : profile?.role} ·{' '}
                {cloudSyncMsg || 'Conectado'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto max-w-full">
            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#07192C] border border-white/15 p-1 max-w-full">
              <Building2 className="w-3.5 h-3.5 text-amber-300 ml-1.5 shrink-0" />
              {availableCampuses.map((cid) => {
                const active = activeCampusId === cid;
                const count = cid === 'saltillo' ? saltilloSecCount : ramosSecCount;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => setCampusId(cid)}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-amber-400 text-[#0B243E]'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {CAMPUSES[cid].label}
                    {activeTab === 'secundarias' ? ` (${count})` : ''}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setUsersModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-800 hover:bg-sky-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>{isAdmin ? 'Usuarios y Recuperación' : 'Mi Cuenta'}</span>
            </button>

            <button
              type="button"
              onClick={() => signOut(auth)}
              title="Cerrar sesión"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Salir</span>
            </button>

            <a
              href="../"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white text-[#0B243E] hover:bg-slate-100 text-xs font-bold transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Sitio</span>
            </a>
          </div>
        </div>
      </header>

      {/* Workspace Mode Switcher */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-full sm:w-auto max-w-full">
            <button
              type="button"
              onClick={() => setActiveTab('secundarias')}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap text-left ${
                activeTab === 'secundarias'
                  ? 'bg-[#0B243E] text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <School className="w-3.5 h-3.5 shrink-0" />
              <span>Secundarias · Egreso Julio 2027</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('general')}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap text-left ${
                activeTab === 'general'
                  ? 'bg-[#0B243E] text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Campaña General WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guia')}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-normal sm:whitespace-nowrap text-left ${
                activeTab === 'guia'
                  ? 'bg-[#0B243E] text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Guía paso a paso</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            {localPendingCount > 0 && activeTab === 'secundarias' && (
              <button
                type="button"
                onClick={handleMigrateLocalBackup}
                disabled={cloudLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-100 hover:bg-amber-200 text-amber-950 font-semibold cursor-pointer"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>Subir {localPendingCount} fichas guardadas localmente a la nube</span>
              </button>
            )}
            <button
              type="button"
              disabled={cloudLoading}
              onClick={() => firebaseUser && void loadAuthorizedWorkspace(firebaseUser)}
              className="inline-flex items-center gap-1 text-sky-900 font-semibold hover:underline cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${cloudLoading ? 'animate-spin' : ''}`} />
              <span>Sincronizar</span>
            </button>
            <span>
              Plantel: <strong className="text-slate-800">{campus.name}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Campaign Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-4">
          <ModuleStepGuide moduleId="campanas" compact />
        </div>
        {activeTab === 'secundarias' ? (
          <SecundariasCampaignModule
            campus={campus}
            staffUid={firebaseUser.uid}
            prospects={secondaryStore.prospectsByCampus[activeCampusId]}
            allProspectsByCampus={secondaryStore.prospectsByCampus}
            settings={secondaryStore.settings}
            onUpdateProspects={(targetCampus, nextList) => {
              const prevList = secondaryStore.prospectsByCampus[targetCampus];
              setSecondaryStore((prev) => ({
                ...prev,
                prospectsByCampus: {
                  ...prev.prospectsByCampus,
                  [targetCampus]: nextList,
                },
              }));
              void syncCampusListToCloud(targetCampus, prevList, nextList);
            }}
            onUpdateAllProspects={(nextMap) => {
              const prevMap = secondaryStore.prospectsByCampus;
              setSecondaryStore((prev) => ({
                ...prev,
                prospectsByCampus: nextMap,
              }));
              for (const cid of ['saltillo', 'ramos-arizpe'] as const) {
                if (prevMap[cid] !== nextMap[cid]) {
                  void syncCampusListToCloud(cid, prevMap[cid], nextMap[cid]);
                }
              }
            }}
            onUpdateSettings={(nextSettings) => {
              setSecondaryStore((prev) => ({
                ...prev,
                settings: nextSettings,
              }));
              if (firebaseUser) {
                void saveCloudSecondarySettings(nextSettings, firebaseUser.uid);
              }
            }}
          />
        ) : activeTab === 'general' ? (
          <WhatsAppCampaignModule campus={campus} localOnlyMode />
        ) : (
          <CampanasTrainingGuide
            onOpenSecundarias={() => {
              setActiveTab('secundarias');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenGeneral={() => {
              setActiveTab('general');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      <footer className="py-4 text-center text-[11px] text-slate-500">
        Acceso protegido con cuentas individuales y sincronización en Firebase · COBARA / CBDS
      </footer>

      <CampanasUsersModal
        open={usersModalOpen}
        onClose={() => setUsersModalOpen(false)}
        firebaseUser={firebaseUser}
        profile={profile}
        isAdmin={isAdmin}
        deskConfig={deskConfig}
        onDeskConfigUpdated={setDeskConfig}
        onProfileUpdated={refreshSession}
      />
    </div>
  );
};

export const StandaloneCampaignsApp: React.FC = () => {
  const scanSessionId =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('scan')
      : null;

  if (isValidCapabilitySessionId(scanSessionId)) {
    return (
      <CampaignsErrorBoundary>
        <PhonePhotoDropView sessionId={scanSessionId} />
      </CampaignsErrorBoundary>
    );
  }

  return (
    <CampaignsErrorBoundary>
      <StandaloneCampaignsWorkspace />
    </CampaignsErrorBoundary>
  );
};
