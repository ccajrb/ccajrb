import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { StaffCampusAccess } from './campanasFirebaseService';

export type AdminModuleId =
  | 'escolar'
  | 'cobranza'
  | 'campanas'
  | 'academico'
  | 'contratos_rh'
  | 'rvoe'
  | 'catalogo'
  | 'manuales';

export interface AdminModuleDef {
  id: AdminModuleId;
  label: string;
  shortLabel: string;
  description: string;
  badgeColor: string;
}

export const SCHOOL_ADMIN_MODULES: AdminModuleDef[] = [
  {
    id: 'escolar',
    label: 'Control Escolar',
    shortLabel: 'Escolar',
    description: 'Aspirantes, expedientes, precios, asesores, logos y avisos.',
    badgeColor: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  {
    id: 'cobranza',
    label: 'Cobranza y Cortes de Caja',
    shortLabel: 'Cobranza',
    description: 'Seguimiento de adeudos, convenios, ingresos y cortes diarios.',
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    id: 'campanas',
    label: 'Campañas WhatsApp',
    shortLabel: 'Campañas',
    description: 'Prospección, Secundarias 2027 y envíos por WhatsApp.',
    badgeColor: 'bg-teal-50 text-teal-800 border-teal-200',
  },
  {
    id: 'academico',
    label: 'Control Académico',
    shortLabel: 'Académico',
    description: 'Programas SEP, planeaciones, clases diarias y docentes.',
    badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    id: 'contratos_rh',
    label: 'Contratos Laborales y Servicios',
    shortLabel: 'Contratos RH',
    description: 'Contratos LFT (determinado/indeterminado) y honorarios para ambas escuelas.',
    badgeColor: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  {
    id: 'rvoe',
    label: 'RVOE Coahuila',
    shortLabel: 'RVOE',
    description: 'Editor y documentos de trámites RVOE estatal.',
    badgeColor: 'bg-slate-100 text-slate-800 border-slate-200',
  },
  {
    id: 'catalogo',
    label: 'Catálogo / Área Docente',
    shortLabel: 'Catálogo',
    description: 'Programas de estudio y material de consulta docente.',
    badgeColor: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  },
  {
    id: 'manuales',
    label: 'Manuales de Especialidades',
    shortLabel: 'Manuales',
    description: 'Acceso a los 6 manuales interactivos de especialidades técnicas.',
    badgeColor: 'bg-purple-50 text-purple-800 border-purple-200',
  },
];

export const ALL_MODULE_IDS: AdminModuleId[] = SCHOOL_ADMIN_MODULES.map((m) => m.id);

export interface StaffPermissionRecord {
  uid: string;
  active: boolean;
  campus: StaffCampusAccess;
  allowedModules: AdminModuleId[];
  notes: string;
  updatedByUid: string;
  createdAt: string;
  updatedAt: string;
}

const COLLECTION = 'staffPermissions';

function toIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function normalizeModules(raw: unknown): AdminModuleId[] {
  if (!Array.isArray(raw)) return [];
  const validSet = new Set<string>(ALL_MODULE_IDS);
  return Array.from(new Set(raw.map((x) => String(x)).filter((x) => validSet.has(x)))) as AdminModuleId[];
}

export async function fetchMyStaffPermissions(uid: string): Promise<StaffPermissionRecord | null> {
  try {
    const snap = await getDoc(doc(db, COLLECTION, uid));
    if (!snap.exists()) return null;
    const d = snap.data() as Record<string, unknown>;
    return {
      uid: String(d.uid || uid),
      active: Boolean(d.active),
      campus: (d.campus as StaffCampusAccess) || 'saltillo',
      allowedModules: normalizeModules(d.allowedModules),
      notes: String(d.notes || ''),
      updatedByUid: String(d.updatedByUid || ''),
      createdAt: toIso(d.createdAt),
      updatedAt: toIso(d.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `${COLLECTION}/${uid}`);
  }
}

export async function listAllStaffPermissions(): Promise<Map<string, StaffPermissionRecord>> {
  try {
    const snap = await getDocs(collection(db, COLLECTION));
    const map = new Map<string, StaffPermissionRecord>();
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      map.set(docSnap.id, {
        uid: String(d.uid || docSnap.id),
        active: Boolean(d.active),
        campus: (d.campus as StaffCampusAccess) || 'saltillo',
        allowedModules: normalizeModules(d.allowedModules),
        notes: String(d.notes || ''),
        updatedByUid: String(d.updatedByUid || ''),
        createdAt: toIso(d.createdAt),
        updatedAt: toIso(d.updatedAt),
      });
    });
    return map;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, COLLECTION);
  }
}

export async function saveStaffPermissions(
  input: {
    uid: string;
    active: boolean;
    campus: StaffCampusAccess;
    allowedModules: AdminModuleId[];
    notes?: string;
  },
  adminUid: string
): Promise<void> {
  const ref = doc(db, COLLECTION, input.uid);
  const existing = await getDoc(ref);
  const cleanModules = normalizeModules(input.allowedModules);
  const cleanNotes = String(input.notes || '').trim().slice(0, 240);

  try {
    if (existing.exists()) {
      await updateDoc(ref, {
        active: Boolean(input.active),
        campus: input.campus,
        allowedModules: cleanModules,
        notes: cleanNotes,
        updatedByUid: adminUid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: input.uid,
        active: Boolean(input.active),
        campus: input.campus,
        allowedModules: cleanModules,
        notes: cleanNotes,
        updatedByUid: adminUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(
      err,
      existing.exists() ? OperationType.UPDATE : OperationType.CREATE,
      `${COLLECTION}/${input.uid}`
    );
  }
}
