import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIREBASE_AUTH_PROVIDERS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/providers`;

export function getProvisioningAuth(): Auth {
  const existing = getApps().find((a: FirebaseApp) => a.name === 'user-provisioning');
  const secApp = existing || initializeApp(firebaseConfig, 'user-provisioning');
  return getAuth(secApp);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function mapFirebaseAuthError(error: unknown): {
  message: string;
  needsEmailProviderEnable?: boolean;
} {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';

  switch (code) {
    case 'auth/operation-not-allowed':
      return {
        message:
          'Falta habilitar el método "Correo electrónico / contraseña" en tu consola de Firebase Authentication (solo toma 2 clics) o puedes entrar ahora mismo con Google.',
        needsEmailProviderEnable: true,
      };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return { message: 'Correo o contraseña incorrectos.' };
    case 'auth/email-already-in-use':
      return { message: 'Ya existe una cuenta registrada con ese correo electrónico.' };
    case 'auth/invalid-email':
      return { message: 'El formato del correo electrónico no es válido.' };
    case 'auth/weak-password':
      return { message: 'La contraseña debe tener al menos 6 caracteres.' };
    case 'auth/too-many-requests':
      return { message: 'Demasiados intentos seguidos. Espera unos minutos e intenta de nuevo.' };
    case 'auth/popup-closed-by-user':
      return { message: 'Se cerró la ventana de acceso antes de terminar.' };
    case 'auth/requires-recent-login':
      return { message: 'Por seguridad, vuelve a iniciar sesión para cambiar tu contraseña.' };
    default:
      return {
        message:
          error instanceof Error && error.message
            ? error.message
            : 'No se pudo completar la autenticación.',
      };
  }
}
