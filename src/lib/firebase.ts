import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { GameState, MissionResult, TestSubmission } from '../types/game';

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/drive',
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/spreadsheets.readonly',
] as const;

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const firestoreDatabaseId = (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId;
export const db = firestoreDatabaseId ? getFirestore(app, firestoreDatabaseId) : null;
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
for (const scope of WORKSPACE_SCOPES) {
  googleProvider.addScope(scope);
}
googleProvider.setCustomParameters({ prompt: 'select_account' });

// In-memory OAuth access token cache only (never stored in localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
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
  path: string | null,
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
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionChecked = false;
export async function testFirestoreConnection(): Promise<void> {
  if (connectionChecked || !db) return;
  connectionChecked = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function initWorkspaceAuth(
  onAuthSuccess?: (user: User, accessToken: string) => void,
  onAuthFailure?: (firebaseUser: User | null) => void,
): Unsubscribe {
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.(user);
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.(null);
    }
  });
}

export async function signInWithGoogle(): Promise<{ user: User; accessToken: string }> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Token akses Google Sheets tidak ditemukan. Coba masuk kembali.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getWorkspaceAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearWorkspaceAccessToken(): void {
  cachedAccessToken = null;
}

export async function signOutGoogle(): Promise<void> {
  cachedAccessToken = null;
  await signOut(auth);
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
}

export async function syncSessionToFirestore(state: GameState): Promise<void> {
  const user = auth.currentUser;
  if (!db || !user || !user.emailVerified || !state.player) return;

  const sessionId = sanitizeId(state.player.sessionId);
  const path = `users/${user.uid}/sessions/${sessionId}`;
  const completedMissions = Object.values(state.missionResults)
    .filter((r): r is MissionResult => Boolean(r?.completed))
    .map((r) => r.missionId)
    .sort((a, b) => a - b);

  const payload: Record<string, unknown> = {
    sessionId,
    ownerId: user.uid,
    playerName: (state.player.name || 'Anonim').slice(0, 80),
    playerClass: (state.player.classNumber || '-').slice(0, 40),
    playerSchool: (state.player.school || '').slice(0, 100),
    playerAge: (state.player.age || '').slice(0, 10),
    researchConsent: Boolean(state.player.researchConsent),
    xp: Math.max(0, Math.min(10000, Math.round(state.xp))),
    completedMissions,
    preTestDone: Boolean(state.preTest),
    postTestDone: Boolean(state.postTest),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (state.preTest) {
    payload.preTestScore = Math.max(0, Math.min(100, Math.round(state.preTest.score)));
  }
  if (state.postTest) {
    payload.postTestScore = Math.max(0, Math.min(100, Math.round(state.postTest.score)));
  }

  try {
    await setDoc(doc(db, 'users', user.uid, 'sessions', sessionId), payload, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncMissionToFirestore(
  sessionIdRaw: string,
  result: MissionResult,
): Promise<void> {
  const user = auth.currentUser;
  if (!db || !user || !user.emailVerified) return;

  const sessionId = sanitizeId(sessionIdRaw);
  const missionKey = `m${result.missionId}`;
  const eventId = sanitizeId(`${sessionId}_mission_${result.missionId}`);
  const path = `users/${user.uid}/sessions/${sessionId}/missions/${missionKey}`;

  try {
    await setDoc(doc(db, 'users', user.uid, 'sessions', sessionId, 'missions', missionKey), {
      eventId,
      ownerId: user.uid,
      sessionId,
      missionId: result.missionId,
      simulationAttempts: Math.max(1, Math.min(100, Math.round(result.simulationAttempts))),
      decisionId: result.decisionId.slice(0, 80),
      reflectionCorrect: Math.max(0, Math.min(3, Math.round(result.reflectionCorrect))),
      xpEarned: Math.max(0, Math.min(200, Math.round(result.xpEarned))),
      durationSeconds: Math.max(0, Math.min(86400, Math.round(result.durationSeconds))),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncTestToFirestore(
  sessionIdRaw: string,
  submission: TestSubmission,
  orderedAnswers: string[],
): Promise<void> {
  const user = auth.currentUser;
  if (!db || !user || !user.emailVerified) return;

  const sessionId = sanitizeId(sessionIdRaw);
  const testKey = submission.testType;
  const eventId = sanitizeId(`${sessionId}_test_${submission.testType}`);
  const path = `users/${user.uid}/sessions/${sessionId}/tests/${testKey}`;

  try {
    await setDoc(doc(db, 'users', user.uid, 'sessions', sessionId, 'tests', testKey), {
      eventId,
      ownerId: user.uid,
      sessionId,
      testType: submission.testType,
      score: Math.max(0, Math.min(100, Math.round(submission.score))),
      answers: orderedAnswers.slice(0, 10).map((a) => String(a).slice(0, 180)),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
