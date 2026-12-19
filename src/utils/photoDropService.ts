import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { type CampusId } from '../campusConfig';
import { db, handleFirestoreError, OperationType } from '../firebase';

export interface PhotoDropSession {
  id: string;
  plantel: CampusId;
  createdByUid: string;
  active: boolean;
  photoCount: number;
}

export interface PhotoDropItem {
  id: string;
  fileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  fileSize: number;
  width: number;
  height: number;
  dataUrl: string;
  createdAtMs: number;
}

export const PHOTO_DROP_MAX_PHOTOS = 60;
const PHOTO_DROP_MAX_DATA_URL_LENGTH = 720_000;
const PHOTO_DROP_STORAGE_KEY = 'cbds_photo_drop_session_v1';

export function isValidCapabilitySessionId(raw: string | null | undefined): raw is string {
  if (!raw) return false;
  return /^[a-zA-Z0-9_-]{48,128}$/.test(raw);
}

function randomHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function generatePhotoDropSessionId(): string {
  return randomHex(32); // 64 hex chars (256-bit entropy)
}

export function buildPhoneDropUrl(sessionId: string): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('scan', sessionId);
  return url.toString();
}

export function loadSavedSessionId(plantel: CampusId): string | null {
  try {
    const raw = window.localStorage.getItem(`${PHOTO_DROP_STORAGE_KEY}_${plantel}`);
    return isValidCapabilitySessionId(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function saveActiveSessionId(plantel: CampusId, sessionId: string | null): void {
  try {
    const key = `${PHOTO_DROP_STORAGE_KEY}_${plantel}`;
    if (sessionId) {
      window.localStorage.setItem(key, sessionId);
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export async function createPhotoDropSession(
  plantel: CampusId,
  staffUid: string
): Promise<PhotoDropSession> {
  const sessionId = generatePhotoDropSessionId();
  const path = `photoDropSessions/${sessionId}`;
  try {
    await setDoc(doc(db, 'photoDropSessions', sessionId), {
      id: sessionId,
      plantel,
      createdByUid: staffUid,
      active: true,
      photoCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    saveActiveSessionId(plantel, sessionId);
    return {
      id: sessionId,
      plantel,
      createdByUid: staffUid,
      active: true,
      photoCount: 0,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function getPhotoDropSession(sessionId: string): Promise<PhotoDropSession | null> {
  if (!isValidCapabilitySessionId(sessionId)) return null;
  const path = `photoDropSessions/${sessionId}`;
  try {
    const snap = await getDoc(doc(db, 'photoDropSessions', sessionId));
    if (!snap.exists()) return null;
    const d = snap.data() as Record<string, unknown>;
    return {
      id: String(d.id || snap.id),
      plantel: d.plantel === 'ramos-arizpe' ? 'ramos-arizpe' : 'saltillo',
      createdByUid: String(d.createdByUid || ''),
      active: Boolean(d.active),
      photoCount: typeof d.photoCount === 'number' ? d.photoCount : 0,
    };
  } catch (err) {
    console.error('Error al verificar sesión QR:', err);
    throw new Error('No se pudo conectar con la sesión en la PC. Verifica tu conexión a internet.', {
      cause: err,
    });
  }
}

export function subscribePhotoDropPhotos(
  sessionId: string,
  onPhotos: (items: PhotoDropItem[]) => void,
  onError?: (message: string) => void
): Unsubscribe {
  const photosRef = collection(db, 'photoDropSessions', sessionId, 'photos');
  const q = query(photosRef, orderBy('createdAt', 'desc'), limit(40));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: PhotoDropItem[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        const ts = data.createdAt as { toMillis?: () => number } | undefined;
        return {
          id: d.id,
          fileName: String(data.fileName || `ficha_${d.id.slice(0, 6)}.jpg`),
          mimeType:
            data.mimeType === 'image/png' || data.mimeType === 'image/webp'
              ? data.mimeType
              : 'image/jpeg',
          fileSize: typeof data.fileSize === 'number' ? data.fileSize : 0,
          width: typeof data.width === 'number' ? data.width : 0,
          height: typeof data.height === 'number' ? data.height : 0,
          dataUrl: String(data.dataUrl || ''),
          createdAtMs: typeof ts?.toMillis === 'function' ? ts.toMillis() : Date.now(),
        };
      });
      onPhotos(items);
    },
    (err) => {
      console.error('Error escuchando fotos QR:', err);
      onError?.('Se interrumpió la sincronización de fotos en tiempo real.');
    }
  );
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo leer la imagen seleccionada.'));
    };
    img.src = objectUrl;
  });
}

export async function compressPhotoForDrop(file: File): Promise<{
  dataUrl: string;
  width: number;
  height: number;
  mimeType: 'image/jpeg';
}> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selecciona únicamente archivos de imagen (foto JPG, PNG o WebP).');
  }
  const img = await loadImageElement(file);
  const edgeTargets = [1600, 1280, 1024, 860];
  const qualities = [0.8, 0.7, 0.58, 0.46];

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Tu navegador no pudo preparar la compresión de la imagen.');
  }

  for (const maxEdge of edgeTargets) {
    const longest = Math.max(img.naturalWidth, img.naturalHeight, 1);
    const scale = longest > maxEdge ? maxEdge / longest : 1;
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.width = width;
    canvas.height = height;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    for (const q of qualities) {
      const dataUrl = canvas.toDataURL('image/jpeg', q);
      if (dataUrl.length <= PHOTO_DROP_MAX_DATA_URL_LENGTH) {
        return { dataUrl, width, height, mimeType: 'image/jpeg' };
      }
    }
  }

  throw new Error('La imagen es demasiado pesada incluso al comprimirla. Intenta tomar una foto más nítida.');
}

function sanitizeFileName(rawName: string): string {
  const base = rawName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 80);
  const stamp = new Date().toTimeString().slice(0, 8).replace(/:/g, '');
  return `${base || 'ficha'}_${stamp}.jpg`;
}

export async function uploadPhonePhotoToSession(
  sessionId: string,
  file: File
): Promise<PhotoDropItem> {
  if (!isValidCapabilitySessionId(sessionId)) {
    throw new Error('El código QR de la sesión no es válido.');
  }
  const compressed = await compressPhotoForDrop(file);
  const photoId = `foto_${randomHex(10)}`;
  const fileName = sanitizeFileName(file.name);
  const safeFileSize = Math.max(1, Math.min(file.size || 1000, 15_000_000));

  const sessionRef = doc(db, 'photoDropSessions', sessionId);
  const photoRef = doc(db, 'photoDropSessions', sessionId, 'photos', photoId);

  const batch = writeBatch(db);
  batch.set(photoRef, {
    id: photoId,
    fileName,
    mimeType: compressed.mimeType,
    fileSize: safeFileSize,
    width: compressed.width,
    height: compressed.height,
    dataUrl: compressed.dataUrl,
    createdAt: serverTimestamp(),
  });
  batch.update(sessionRef, {
    photoCount: increment(1),
    updatedAt: serverTimestamp(),
  });

  await batch.commit();

  return {
    id: photoId,
    fileName,
    mimeType: compressed.mimeType,
    fileSize: safeFileSize,
    width: compressed.width,
    height: compressed.height,
    dataUrl: compressed.dataUrl,
    createdAtMs: Date.now(),
  };
}

export async function deletePhotoDropItem(sessionId: string, photoId: string): Promise<void> {
  const path = `photoDropSessions/${sessionId}/photos/${photoId}`;
  try {
    await deleteDoc(doc(db, 'photoDropSessions', sessionId, 'photos', photoId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function closeAndClearPhotoDropSession(
  plantel: CampusId,
  sessionId: string,
  photoIds: string[]
): Promise<void> {
  try {
    const uniqueIds = Array.from(new Set(photoIds));
    for (let i = 0; i < uniqueIds.length; i += 20) {
      const chunk = uniqueIds.slice(i, i + 20);
      const batch = writeBatch(db);
      for (const pid of chunk) {
        batch.delete(doc(db, 'photoDropSessions', sessionId, 'photos', pid));
      }
      await batch.commit();
    }
    await deleteDoc(doc(db, 'photoDropSessions', sessionId));
    saveActiveSessionId(plantel, null);
  } catch (err) {
    saveActiveSessionId(plantel, null);
    console.error('Error cerrando sesión QR:', err);
  }
}
