// ============================================================================
// MOCK MODE: firebase/config fake. Provides the same exports as the real
// config (app/auth/db/storage). SDK functions come from the in-memory shim.
// ============================================================================
export const app = { __mock: true };
export const auth = {
  __mock: true,
  get currentUser() {
    // Delegate to the auth mock's signed-in user so getCurrentIdToken works.
    return (globalThis as unknown as { __onyMockAuthUser?: { uid: string; getIdToken: (f?: boolean) => Promise<string> } | null }).__onyMockAuthUser ?? null;
  },
};
export const db = { __mock: true };
export const storage = { __mock: true };
export function setLogLevel(_l: unknown): void {}
export type FirebaseApp = unknown;
export type Auth = unknown;
export type Firestore = unknown;
export type FirebaseStorage = unknown;
