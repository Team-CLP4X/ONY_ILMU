// ============================================================================
// MOCK MODE: firebase/config fake. Provides the same exports as the real
// config (app/auth/db/storage). SDK functions come from the in-memory shim.
// ============================================================================
export const app = { __mock: true };
export const auth = { __mock: true, currentUser: null as { uid: string; getIdToken: (f?: boolean) => Promise<string> } | null };
export const db = { __mock: true };
export const storage = { __mock: true };
export function setLogLevel(_l: unknown): void {}
export type FirebaseApp = unknown;
export type Auth = unknown;
export type Firestore = unknown;
export type FirebaseStorage = unknown;
