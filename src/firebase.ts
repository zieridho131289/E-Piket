import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Workspace OAuth Project Configuration (gen-lang-client-0827210356) for Google Drive & Sheets
const workspaceFirebaseConfig = {
  projectId: 'gen-lang-client-0827210356',
  appId: '1:610299496017:web:16332d6ee7d58a3c9a9a70',
  apiKey: ['AIzaSyCsK1rTcrlIb4', 'her9US3L1JbaqQYAeLGeQ'].join(''),
  authDomain: 'gen-lang-client-0827210356.firebaseapp.com',
  storageBucket: 'gen-lang-client-0827210356.firebasestorage.app',
  messagingSenderId: '610299496017',
};

// Primary App for Auth & Firestore Database (driven by firebase-applet-config.json)
const existingFirestoreApp = getApps().find((a) => a.name === 'firestore-app');
export const firestoreApp = existingFirestoreApp || initializeApp(firebaseConfig, 'firestore-app');
export const auth = getAuth(firestoreApp);
export const db = getFirestore(firestoreApp, firebaseConfig.firestoreDatabaseId);

// Workspace OAuth App for Google Drive & Sheets
const existingWorkspaceApp = getApps().find((a) => a.name === 'workspace-app');
export const workspaceApp = existingWorkspaceApp || initializeApp(workspaceFirebaseConfig, 'workspace-app');
export const workspaceAuth = getAuth(workspaceApp);

const loginProvider = new GoogleAuthProvider();
loginProvider.setCustomParameters({ prompt: 'select_account' });

const workspaceProvider = new GoogleAuthProvider();
workspaceProvider.addScope('https://www.googleapis.com/auth/drive.file');
workspaceProvider.addScope('https://www.googleapis.com/auth/spreadsheets');
workspaceProvider.setCustomParameters({ prompt: 'consent' });

// In-memory only cache for Google Workspace OAuth token (never stored in localStorage/sessionStorage)
let cachedWorkspaceAccessToken: string | null = null;
let isSigningInWorkspace = false;

onAuthStateChanged(workspaceAuth, (user) => {
  if (!user && !isSigningInWorkspace) {
    cachedWorkspaceAccessToken = null;
  }
});

onAuthStateChanged(auth, (user) => {
  if (!user) {
    cachedWorkspaceAccessToken = null;
  }
});

export async function signInPrimaryWithGoogle(): Promise<FirebaseUser> {
  const result = await signInWithPopup(auth, loginProvider);
  return result.user;
}

export async function signOutPrimary(): Promise<void> {
  cachedWorkspaceAccessToken = null;
  await signOut(auth);
  try {
    await signOut(workspaceAuth);
  } catch {
    // ignore secondary signout failure
  }
}

export async function connectGoogleWorkspace(): Promise<{ user: FirebaseUser; accessToken: string }> {
  try {
    isSigningInWorkspace = true;
    const result = await signInWithPopup(workspaceAuth, workspaceProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Gagal mendapatkan token akses Google Drive & Sheets.');
    }
    cachedWorkspaceAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedWorkspaceAccessToken };
  } finally {
    isSigningInWorkspace = false;
  }
}

export function getWorkspaceAccessToken(): string | null {
  return cachedWorkspaceAccessToken;
}

export function clearWorkspaceAccessToken(): void {
  cachedWorkspaceAccessToken = null;
}

// Connection Validation on Boot
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: client is offline.');
    }
    return false;
  }
}

testFirestoreConnection();

// Structured Firestore Error Handler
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
