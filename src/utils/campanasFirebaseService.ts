import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { CampusId } from '../campusConfig';
import {
  auth,
  db,
  getProvisioningAuth,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { normalizeMxPhone } from './campaignContacts';
import {
  getDefaultSecondarySettings,
  type SecondaryCampaignSettings,
  type SecondaryProspect,
  type SecondaryProspectStatus,
  type SecondaryRecipientTarget,
} from './secundariasProspects';

export type StaffRole = 'admin' | 'secretaria' | 'asesor' | 'pendiente';
export type StaffCampusAccess = CampusId | 'ambos';
export type RecoveryChannel = 'correo' | 'whatsapp' | 'sms';
export type RecoveryType = 'usuario' | 'contrasena' | 'ambos';

export interface StaffUserProfile {
  uid: string;
  username: string;
  fullName: string;
  role: StaffRole;
  campus: StaffCampusAccess;
  email: string;
  phoneRaw: string;
  phoneDisplay: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecoveryRequestRecord {
  id: string;
  channel: RecoveryChannel;
  recoveryType: RecoveryType;
  contactInput: string;
  requesterName: string;
  status: 'pendiente' | 'atendido';
  resolutionNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicDeskConfig {
  deskLabel: string;
  supportWhatsappRaw: string;
  supportWhatsappDisplay: string;
  supportEmail: string;
}

export const BOOTSTRAP_ADMIN_EMAIL = 'ccajrbking@gmail.com';

export function isBootstrapAdminEmail(email: string | null | undefined): boolean {
  return String(email || '').trim().toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;
}

export function sanitizeUsername(raw: string): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 40);
}

function toIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export async function checkUserIsAdmin(user: User): Promise<boolean> {
  if (!user.emailVerified) return false;
  if (isBootstrapAdminEmail(user.email)) return true;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchUserProfile(uid: string): Promise<StaffUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid || uid),
      username: String(d.username || ''),
      fullName: String(d.fullName || ''),
      role: (d.role as StaffRole) || 'pendiente',
      campus: (d.campus as StaffCampusAccess) || 'saltillo',
      email: String(d.email || ''),
      phoneRaw: String(d.phoneRaw || ''),
      phoneDisplay: String(d.phoneDisplay || ''),
      active: Boolean(d.active),
      createdAt: toIso(d.createdAt),
      updatedAt: toIso(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createOrEnsureUserProfile(
  user: User,
  opts: {
    username?: string;
    fullName?: string;
    campus?: StaffCampusAccess;
    phoneInput?: string;
    isAdminUser: boolean;
  }
): Promise<StaffUserProfile> {
  const existing = await fetchUserProfile(user.uid);
  if (existing) return existing;

  const email = String(user.email || '').trim().toLowerCase().slice(0, 160);
  const emailPrefix = sanitizeUsername(email.split('@')[0] || 'usuario');
  const username = sanitizeUsername(opts.username || emailPrefix) || `user_${user.uid.slice(0, 6)}`;
  const fullName = String(opts.fullName || user.displayName || username)
    .trim()
    .slice(0, 120);
  const normalizedPhone = opts.phoneInput ? normalizeMxPhone(opts.phoneInput) : null;
  const role: StaffRole = opts.isAdminUser ? 'admin' : 'pendiente';
  const campus: StaffCampusAccess = opts.isAdminUser ? 'ambos' : opts.campus || 'saltillo';
  const active = opts.isAdminUser;

  const path = `users/${user.uid}`;
  try {
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      username,
      fullName: fullName.length >= 2 ? fullName : 'Usuario COBARA',
      role,
      campus,
      email,
      phoneRaw: normalizedPhone?.raw || '',
      phoneDisplay: normalizedPhone?.display || '',
      active,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    uid: user.uid,
    username,
    fullName: fullName.length >= 2 ? fullName : 'Usuario COBARA',
    role,
    campus,
    email,
    phoneRaw: normalizedPhone?.raw || '',
    phoneDisplay: normalizedPhone?.display || '',
    active,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function updateOwnProfile(
  uid: string,
  input: {
    username: string;
    fullName: string;
    campus: StaffCampusAccess;
    phoneInput: string;
  }
): Promise<void> {
  const path = `users/${uid}`;
  const cleanUser = sanitizeUsername(input.username);
  const cleanName = input.fullName.trim().slice(0, 120);
  const phone = input.phoneInput.trim() ? normalizeMxPhone(input.phoneInput) : null;
  if (input.phoneInput.trim() && !phone) {
    throw new Error('Ingresa un teléfono WhatsApp/SMS válido de 10 dígitos.');
  }
  if (cleanUser.length < 3) {
    throw new Error('El usuario debe tener al menos 3 caracteres.');
  }
  if (cleanName.length < 2) {
    throw new Error('Ingresa tu nombre completo.');
  }

  try {
    await updateDoc(doc(db, 'users', uid), {
      username: cleanUser,
      fullName: cleanName,
      campus: input.campus,
      phoneRaw: phone?.raw || '',
      phoneDisplay: phone?.display || '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listAllStaffUsers(): Promise<StaffUserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        uid: String(d.uid || docSnap.id),
        username: String(d.username || ''),
        fullName: String(d.fullName || ''),
        role: (d.role as StaffRole) || 'pendiente',
        campus: (d.campus as StaffCampusAccess) || 'saltillo',
        email: String(d.email || ''),
        phoneRaw: String(d.phoneRaw || ''),
        phoneDisplay: String(d.phoneDisplay || ''),
        active: Boolean(d.active),
        createdAt: toIso(d.createdAt),
        updatedAt: toIso(d.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminCreateStaffUser(input: {
  username: string;
  fullName: string;
  role: Exclude<StaffRole, 'pendiente'>;
  campus: StaffCampusAccess;
  email: string;
  phoneInput: string;
  password: string;
}): Promise<StaffUserProfile> {
  const cleanUser = sanitizeUsername(input.username);
  const cleanName = input.fullName.trim().slice(0, 120);
  const cleanEmail = input.email.trim().toLowerCase().slice(0, 160);
  const phone = input.phoneInput.trim() ? normalizeMxPhone(input.phoneInput) : null;

  if (cleanUser.length < 3) throw new Error('El usuario debe tener al menos 3 caracteres.');
  if (cleanName.length < 2) throw new Error('Ingresa el nombre completo.');
  if (!cleanEmail.includes('@')) throw new Error('Ingresa un correo electrónico válido.');
  if (input.phoneInput.trim() && !phone) {
    throw new Error('El teléfono WhatsApp/SMS debe ser de 10 dígitos.');
  }
  if (input.password.length < 6) {
    throw new Error('La contraseña inicial debe tener al menos 6 caracteres.');
  }

  const secAuth = getProvisioningAuth();
  const cred = await createUserWithEmailAndPassword(secAuth, cleanEmail, input.password);
  try {
    await sendEmailVerification(cred.user);
  } catch {
    // Non-fatal if verification email rate-limited
  }
  const newUid = cred.user.uid;
  await signOut(secAuth);

  const path = `users/${newUid}`;
  try {
    await setDoc(doc(db, 'users', newUid), {
      uid: newUid,
      username: cleanUser,
      fullName: cleanName,
      role: input.role,
      campus: input.campus,
      email: cleanEmail,
      phoneRaw: phone?.raw || '',
      phoneDisplay: phone?.display || '',
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (input.role === 'admin' && auth.currentUser) {
      await setDoc(doc(db, 'admins', newUid), {
        uid: newUid,
        email: cleanEmail,
        grantedBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    uid: newUid,
    username: cleanUser,
    fullName: cleanName,
    role: input.role,
    campus: input.campus,
    email: cleanEmail,
    phoneRaw: phone?.raw || '',
    phoneDisplay: phone?.display || '',
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export async function adminUpdateStaffUser(
  target: StaffUserProfile,
  updates: {
    role: StaffRole;
    campus: StaffCampusAccess;
    active: boolean;
    phoneInput?: string;
    fullName?: string;
    username?: string;
  }
): Promise<void> {
  const path = `users/${target.uid}`;
  const nextPhone =
    updates.phoneInput !== undefined
      ? updates.phoneInput.trim()
        ? normalizeMxPhone(updates.phoneInput)
        : null
      : null;

  if (updates.phoneInput !== undefined && updates.phoneInput.trim() && !nextPhone) {
    throw new Error('Teléfono inválido; debe tener 10 dígitos.');
  }

  const nextUsername =
    updates.username !== undefined ? sanitizeUsername(updates.username) : target.username;
  if (nextUsername.length < 3 || nextUsername.length > 40) {
    throw new Error('El usuario (alias) debe tener entre 3 y 40 caracteres válidos.');
  }

  const nextFullName =
    updates.fullName !== undefined ? updates.fullName.trim().slice(0, 120) : target.fullName;
  if (nextFullName.length < 2) {
    throw new Error('Ingresa el nombre completo (mínimo 2 caracteres).');
  }

  try {
    await updateDoc(doc(db, 'users', target.uid), {
      username: nextUsername,
      fullName: nextFullName,
      role: updates.role,
      campus: updates.campus,
      active: updates.active,
      phoneRaw:
        updates.phoneInput !== undefined ? nextPhone?.raw || '' : target.phoneRaw,
      phoneDisplay:
        updates.phoneInput !== undefined
          ? nextPhone?.display || ''
          : target.phoneDisplay,
      updatedAt: serverTimestamp(),
    });

    if (auth.currentUser) {
      const grantRef = doc(db, 'admins', target.uid);
      const grantSnap = await getDoc(grantRef);
      if (updates.role === 'admin' && updates.active) {
        if (!grantSnap.exists()) {
          await setDoc(grantRef, {
            uid: target.uid,
            email: target.email,
            grantedBy: auth.currentUser.uid,
            createdAt: serverTimestamp(),
          });
        }
      } else if (!isBootstrapAdminEmail(target.email) && grantSnap.exists()) {
        await deleteDoc(grantRef);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function triggerPasswordResetEmail(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function submitRecoveryTicket(input: {
  channel: RecoveryChannel;
  recoveryType: RecoveryType;
  contactInput: string;
  requesterName: string;
}): Promise<void> {
  const id = `rec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `recoveryRequests/${id}`;
  try {
    await setDoc(doc(db, 'recoveryRequests', id), {
      channel: input.channel,
      recoveryType: input.recoveryType,
      contactInput: input.contactInput.trim().slice(0, 160),
      requesterName: input.requesterName.trim().slice(0, 120),
      status: 'pendiente',
      resolutionNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listRecoveryTickets(): Promise<RecoveryRequestRecord[]> {
  const path = 'recoveryRequests';
  try {
    const q = query(
      collection(db, 'recoveryRequests'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        channel: (d.channel as RecoveryChannel) || 'whatsapp',
        recoveryType: (d.recoveryType as RecoveryType) || 'ambos',
        contactInput: String(d.contactInput || ''),
        requesterName: String(d.requesterName || ''),
        status: d.status === 'atendido' ? 'atendido' : 'pendiente',
        resolutionNote: String(d.resolutionNote || ''),
        createdAt: toIso(d.createdAt),
        updatedAt: toIso(d.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function resolveRecoveryTicket(
  id: string,
  resolutionNote: string
): Promise<void> {
  const path = `recoveryRequests/${id}`;
  try {
    await updateDoc(doc(db, 'recoveryRequests', id), {
      status: 'atendido',
      resolutionNote: resolutionNote.trim().slice(0, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchPublicDeskConfig(): Promise<PublicDeskConfig | null> {
  const path = 'appSettings/public';
  try {
    const snap = await getDoc(doc(db, 'appSettings', 'public'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      deskLabel: String(d.deskLabel || 'Dirección / Soporte'),
      supportWhatsappRaw: String(d.supportWhatsappRaw || ''),
      supportWhatsappDisplay: String(d.supportWhatsappDisplay || ''),
      supportEmail: String(d.supportEmail || ''),
    };
  } catch {
    return null;
  }
}

export async function savePublicDeskConfig(
  cfg: { deskLabel: string; supportPhoneInput: string; supportEmail: string },
  adminUid: string
): Promise<PublicDeskConfig> {
  const path = 'appSettings/public';
  const phone = cfg.supportPhoneInput.trim()
    ? normalizeMxPhone(cfg.supportPhoneInput)
    : null;
  if (cfg.supportPhoneInput.trim() && !phone) {
    throw new Error('El WhatsApp/teléfono de Dirección debe tener 10 dígitos.');
  }

  const next: PublicDeskConfig = {
    deskLabel: cfg.deskLabel.trim().slice(0, 80) || 'Dirección Escolar',
    supportWhatsappRaw: phone?.raw || '',
    supportWhatsappDisplay: phone?.display || '',
    supportEmail: cfg.supportEmail.trim().toLowerCase().slice(0, 160),
  };

  try {
    await setDoc(doc(db, 'appSettings', 'public'), {
      ...next,
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
    return next;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudSecondarySettings(): Promise<SecondaryCampaignSettings> {
  const path = 'campaignSettings/secondary';
  try {
    const snap = await getDoc(doc(db, 'campaignSettings', 'secondary'));
    if (!snap.exists()) return getDefaultSecondarySettings();
    const d = snap.data();
    return {
      templateTutor: String(d.templateTutor || getDefaultSecondarySettings().templateTutor),
      templateAspirante: String(
        d.templateAspirante || getDefaultSecondarySettings().templateAspirante
      ),
      batchSize: Number(d.batchSize) || 20,
      cooldownSeconds: Number(d.cooldownSeconds) || 12,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudSecondarySettings(
  settings: SecondaryCampaignSettings,
  uid: string
): Promise<void> {
  const path = 'campaignSettings/secondary';
  try {
    await setDoc(doc(db, 'campaignSettings', 'secondary'), {
      templateTutor: settings.templateTutor.slice(0, 1000),
      templateAspirante: settings.templateAspirante.slice(0, 1000),
      batchSize: Math.max(5, Math.min(50, Math.round(settings.batchSize || 20))),
      cooldownSeconds: Math.max(3, Math.min(120, Math.round(settings.cooldownSeconds || 12))),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function serializeProspectPayload(
  p: SecondaryProspect,
  createdByUid: string,
  includeCreatedAt: boolean
) {
  const base = {
    id: p.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128),
    folio: (p.folio || '').slice(0, 40),
    plantel: p.plantel,
    secundariaNombre: p.secundariaNombre.slice(0, 160),
    secundariaColonia: p.secundariaColonia.slice(0, 120),
    aspiranteNombre: p.aspiranteNombre.slice(0, 140),
    aspiranteTelefonoRaw: p.aspiranteTelefonoRaw.slice(0, 15),
    aspiranteTelefonoDisplay: p.aspiranteTelefonoDisplay.slice(0, 24),
    domicilioCalle: p.domicilioCalle.slice(0, 140),
    domicilioNumero: p.domicilioNumero.slice(0, 30),
    domicilioColonia: p.domicilioColonia.slice(0, 120),
    tutorNombre: p.tutorNombre.slice(0, 140),
    tutorTelefonoRaw: p.tutorTelefonoRaw.slice(0, 15),
    tutorTelefonoDisplay: p.tutorTelefonoDisplay.slice(0, 24),
    asesorNombre: p.asesorNombre.slice(0, 120),
    estado: p.estado,
    notas: p.notas.slice(0, 400),
    ultimoDestinatario: (p.ultimoDestinatario || '') as '' | SecondaryRecipientTarget,
    fechaUltimoEnvio: (p.fechaUltimoEnvio || '').slice(0, 40),
    createdByUid,
    updatedAt: serverTimestamp(),
  };

  if (includeCreatedAt) {
    return { ...base, createdAt: serverTimestamp() };
  }
  return base;
}

export async function fetchCloudSecondaryProspects(
  campusAccess: StaffCampusAccess
): Promise<Record<CampusId, SecondaryProspect[]>> {
  const path = 'secondaryProspects';
  try {
    const colRef = collection(db, 'secondaryProspects');
    const q =
      campusAccess === 'ambos'
        ? query(colRef, limit(500))
        : query(colRef, where('plantel', '==', campusAccess), limit(500));

    const snap = await getDocs(q);
    const result: Record<CampusId, SecondaryProspect[]> = {
      saltillo: [],
      'ramos-arizpe': [],
    };

    for (const docSnap of snap.docs) {
      const d = docSnap.data();
      const plantel: CampusId = d.plantel === 'ramos-arizpe' ? 'ramos-arizpe' : 'saltillo';
      result[plantel].push({
        id: String(d.id || docSnap.id),
        folio: String(d.folio || ''),
        plantel,
        secundariaNombre: String(d.secundariaNombre || ''),
        secundariaColonia: String(d.secundariaColonia || ''),
        aspiranteNombre: String(d.aspiranteNombre || ''),
        aspiranteTelefonoRaw: String(d.aspiranteTelefonoRaw || ''),
        aspiranteTelefonoDisplay: String(d.aspiranteTelefonoDisplay || ''),
        domicilioCalle: String(d.domicilioCalle || ''),
        domicilioNumero: String(d.domicilioNumero || ''),
        domicilioColonia: String(d.domicilioColonia || ''),
        tutorNombre: String(d.tutorNombre || ''),
        tutorTelefonoRaw: String(d.tutorTelefonoRaw || ''),
        tutorTelefonoDisplay: String(d.tutorTelefonoDisplay || ''),
        asesorNombre: String(d.asesorNombre || ''),
        estado: (d.estado as SecondaryProspectStatus) || 'pendiente',
        notas: String(d.notas || ''),
        ultimoDestinatario: (d.ultimoDestinatario as SecondaryRecipientTarget | undefined) || undefined,
        fechaUltimoEnvio: d.fechaUltimoEnvio ? String(d.fechaUltimoEnvio) : undefined,
        createdAt: toIso(d.createdAt),
        updatedAt: toIso(d.updatedAt),
      });
    }

    const sortDesc = (a: SecondaryProspect, b: SecondaryProspect) =>
      b.createdAt.localeCompare(a.createdAt);
    result.saltillo.sort(sortDesc);
    result['ramos-arizpe'].sort(sortDesc);
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCloudSecondaryProspect(
  prospect: SecondaryProspect,
  uid: string
): Promise<void> {
  const safeId = prospect.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `secondaryProspects/${safeId}`;
  try {
    await setDoc(
      doc(db, 'secondaryProspects', safeId),
      serializeProspectPayload({ ...prospect, id: safeId }, uid, true)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function batchCreateCloudSecondaryProspects(
  prospects: SecondaryProspect[],
  uid: string
): Promise<void> {
  const path = 'secondaryProspects';
  try {
    for (let i = 0; i < prospects.length; i += 400) {
      const chunk = prospects.slice(i, i + 400);
      const batch = writeBatch(db);
      for (const p of chunk) {
        const safeId = p.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
        batch.set(
          doc(db, 'secondaryProspects', safeId),
          serializeProspectPayload({ ...p, id: safeId }, uid, true)
        );
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateCloudSecondaryProspect(
  prospect: SecondaryProspect
): Promise<void> {
  const safeId = prospect.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `secondaryProspects/${safeId}`;
  try {
    await updateDoc(doc(db, 'secondaryProspects', safeId), {
      folio: (prospect.folio || '').slice(0, 40),
      plantel: prospect.plantel,
      secundariaNombre: prospect.secundariaNombre.slice(0, 160),
      secundariaColonia: prospect.secundariaColonia.slice(0, 120),
      aspiranteNombre: prospect.aspiranteNombre.slice(0, 140),
      aspiranteTelefonoRaw: prospect.aspiranteTelefonoRaw.slice(0, 15),
      aspiranteTelefonoDisplay: prospect.aspiranteTelefonoDisplay.slice(0, 24),
      domicilioCalle: prospect.domicilioCalle.slice(0, 140),
      domicilioNumero: prospect.domicilioNumero.slice(0, 30),
      domicilioColonia: prospect.domicilioColonia.slice(0, 120),
      tutorNombre: prospect.tutorNombre.slice(0, 140),
      tutorTelefonoRaw: prospect.tutorTelefonoRaw.slice(0, 15),
      tutorTelefonoDisplay: prospect.tutorTelefonoDisplay.slice(0, 24),
      asesorNombre: prospect.asesorNombre.slice(0, 120),
      estado: prospect.estado,
      notas: prospect.notas.slice(0, 400),
      ultimoDestinatario: prospect.ultimoDestinatario || '',
      fechaUltimoEnvio: (prospect.fechaUltimoEnvio || '').slice(0, 40),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudSecondaryProspect(id: string): Promise<void> {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `secondaryProspects/${safeId}`;
  try {
    await deleteDoc(doc(db, 'secondaryProspects', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
