// ============================================================================
// MOCK MODE: SDK shim. Aliased for "firebase/firestore", "firebase/auth",
// "firebase/app" and "firebase/storage" in mock builds. Re-exports the
// in-memory auth fake and provides the small subset of Firestore SDK
// functions the app's data layer uses (doc/getDoc/setDoc/updateDoc/deleteDoc/
// collection/getDocs/query/where/orderBy/limit/onSnapshot/writeBatch) on top
// of the in-memory store in firebaseAuthMock.ts.
// ============================================================================
import {
  store, col, seedMockData, MOCK_UID,
  type MockAuthUser,
} from "./firebaseAuthMock";

type MockDoc = { id: string; [k: string]: unknown };

// ---- references -----------------------------------------------------------

export interface MockRef {
  __mock: true;
  kind: "doc" | "col";
  path: string;
  id: string;
}

export function doc(_db: unknown, ...segments: string[]): MockRef {
  const path = segments.join("/");
  return { __mock: true, kind: "doc", path, id: segments[segments.length - 1] };
}
export function collection(_db: unknown, ...segments: string[]): MockRef {
  const path = segments.join("/");
  return { __mock: true, kind: "col", path, id: segments[segments.length - 1] };
}

export interface MockQuery extends MockRef {
  filters?: { field: string; op: string; value: unknown }[];
  orderField?: string;
  orderDir?: "asc" | "desc";
  limitCount?: number;
}

export function query(base: MockRef, ...constraints: unknown[]): MockQuery {
  const q: MockQuery = { ...base } as MockQuery;
  for (const c of constraints) {
    const cc = c as { __kind: string; __data: unknown };
    if (cc.__kind === "where") q.filters = [...(q.filters || []), cc.__data as { field: string; op: string; value: unknown }];
    if (cc.__kind === "orderBy") { const d = cc.__data as { field: string; dir: "asc" | "desc" }; q.orderField = d.field; q.orderDir = d.dir; }
    if (cc.__kind === "limit") q.limitCount = cc.__data as number;
  }
  return q;
}
export function where(field: string, op: string, value: unknown) {
  return { __kind: "where", __data: { field, op, value } };
}
export function orderBy(field: string, dir: "asc" | "desc" = "asc") {
  return { __kind: "orderBy", __data: { field, dir } };
}
export function limit(n: number) { return { __kind: "limit", __data: n }; }

// ---- snapshots ------------------------------------------------------------

export interface MockSnapshotDoc {
  id: string;
  data(): MockDoc;
  exists(): boolean;
}
export interface MockSnapshot {
  docs: MockSnapshotDoc[];
  empty: boolean;
  exists(): boolean;
  forEach(fn: (d: MockSnapshotDoc) => void): void;
}

function makeSnap(docs: MockDoc[]): MockSnapshot {
  const wrapped = docs.map((d) => ({
    id: d.id,
    data: () => d,
    exists: () => true,
  }));
  return {
    docs: wrapped,
    empty: docs.length === 0,
    exists: () => docs.length > 0,
    forEach: (fn) => wrapped.forEach(fn),
  };
}

export interface MockDocSnapshot {
  id: string;
  exists(): boolean;
  data(): MockDoc | undefined;
}
function makeDocSnap(d: MockDoc | undefined, id: string): MockDocSnapshot {
  return {
    id,
    exists: () => !!d,
    data: () => d,
  };
}
export async function getDoc(ref: MockRef): Promise<MockDocSnapshot> {
  seedMockData();
  const d = store[ref.path]?.get(ref.id);
  return makeDocSnap(d, ref.id);
}
export async function getDocFromServer(ref: MockRef): Promise<MockDocSnapshot> { return getDoc(ref); }
export async function getDocs(q: MockRef | MockQuery): Promise<MockSnapshot> {
  seedMockData();
  const qq = q as MockQuery;
  let docs = [...(store[qq.path]?.values() || [])];
  if (qq.filters) {
    for (const f of qq.filters) {
      docs = docs.filter((d) => {
        const v = d[f.field];
        switch (f.op) {
          case "==": return v === f.value;
          case "!=": return v !== f.value;
          case "in": return (f.value as unknown[]).includes(v);
          case ">=": return Number(v) >= Number(f.value);
          case "<=": return Number(v) <= Number(f.value);
          case ">": return Number(v) > Number(f.value);
          case "<": return Number(v) < Number(f.value);
          default: return true;
        }
      });
    }
  }
  if (qq.orderField) {
    const dir = qq.orderDir === "desc" ? -1 : 1;
    docs.sort((a, b) => {
      const av = a[qq.orderField!], bv = b[qq.orderField!];
      if (typeof av === "string" || typeof bv === "string") return String(av).localeCompare(String(bv)) * dir;
      return ((av as number) - (bv as number)) * dir;
    });
  }
  if (qq.limitCount) docs = docs.slice(0, qq.limitCount);
  return makeSnap(docs);
}

// ---- writes ---------------------------------------------------------------

export async function setDoc(ref: MockRef, data: MockDoc, _opts?: { merge?: boolean }): Promise<void> {
  seedMockData();
  const c = col(ref.path);
  const prev = c.get(ref.id) || {};
  c.set(ref.id, { ...prev, ...data, id: ref.id });
  notify(ref.path);
}
export async function updateDoc(ref: MockRef, data: MockDoc): Promise<void> {
  seedMockData();
  const c = col(ref.path);
  const prev = c.get(ref.id) || {};
  c.set(ref.id, { ...prev, ...data, id: ref.id });
  notify(ref.path);
}
export async function deleteDoc(ref: MockRef): Promise<void> {
  seedMockData();
  store[ref.path]?.delete(ref.id);
  notify(ref.path);
}

export function writeBatch(_db: unknown) {
  const ops: (() => Promise<void>)[] = [];
  return {
    set(ref: MockRef, data: MockDoc) { ops.push(() => setDoc(ref, data)); return this; },
    update(ref: MockRef, data: MockDoc) { ops.push(() => updateDoc(ref, data)); return this; },
    delete(ref: MockRef) { ops.push(() => deleteDoc(ref)); return this; },
    async commit() { for (const op of ops) await op(); },
  };
}

// ---- snapshots (realtime) --------------------------------------------------

type Unsub = () => void;

const snapshotListeners: { path: string; emit: () => void }[] = [];

// Probe/debug hook: let UI tests inspect the in-memory store and the
// registered snapshot listeners (assigned AFTER the declarations so the
// array reference is live).
if (typeof window !== "undefined") {
  (window as unknown as { __onyMockStore?: unknown }).__onyMockStore = store;
  (window as unknown as { __onyMockListeners?: unknown }).__onyMockListeners = snapshotListeners;
  // UI-test hook: pre-seed a Vault shelf + book + page before the app reads
  // them (same pattern as __onyInjectPosts). Mock/probe builds only.
  (window as unknown as { __onySeedVault?: (uid: string) => void }).__onySeedVault = (uid: string) => {
    const now = new Date().toISOString();
    const shelfId = "shelf_feelings";
    col(`users/${uid}/vaultShelves`).set(shelfId, {
      id: shelfId, name: "Feelings", order: 1, createdAt: now, updatedAt: now, deletedAt: null,
    } as MockDoc);
    const bookId = "book_probe_1";
    col(`users/${uid}/vaultBooks`).set(bookId, {
      id: bookId, shelfId, title: "Probe Book", description: "", coverColor: "#94d2bd",
      pageTexture: "ruled", pageCount: 1, order: 1, createdAt: now, updatedAt: now,
      deletedAt: null, spineHeight: 170, spineWidth: 40,
    } as MockDoc);
    col(`users/${uid}/vaultBooks/${bookId}/pages`).set("page_probe_1", {
      id: "page_probe_1", ownerId: uid, bookId, title: "", content: "",
      mood: "Calm", photos: [], tags: [], createdAt: now, updatedAt: now, order: 1,
    } as MockDoc);
  };
}

export function onSnapshot(
  target: MockRef | MockQuery,
  cb: (snap: MockSnapshot | MockDocSnapshot) => void,
  _err?: (e: unknown) => void,
): Unsub {
  seedMockData();
  const isDoc = (target as MockRef).kind === "doc";
  if (isDoc) {
    const ref = target as MockRef;
    const emitDoc = () => {
      void getDoc(ref).then((snap) => cb(snap));
    };
    window.setTimeout(emitDoc, 30);
    snapshotListeners.push({ path: ref.path, emit: emitDoc });
    return () => {
      const i = snapshotListeners.findIndex((l) => l.path === ref.path && l.emit === emitDoc);
      if (i >= 0) snapshotListeners.splice(i, 1);
    };
  }
  const qq = target as MockQuery;
  const path = qq.path;
  const emit = () => {
    void getDocs(qq).then((snap) => cb(snap));
  };
  // initial emit
  window.setTimeout(emit, 30);
  snapshotListeners.push({ path, emit });
  return () => {
    const i = snapshotListeners.findIndex((l) => l.path === path && l.emit === emit);
    if (i >= 0) snapshotListeners.splice(i, 1);
  };
}

function notify(path: string): void {
  for (const l of snapshotListeners) {
    if (path === l.path || path.startsWith(l.path + "/") || l.path.startsWith(path + "/")) {
      window.setTimeout(() => l.emit(), 0);
    }
  }
}

// ---- misc stubs used by imports -------------------------------------------

// firebase/app surface (used by src/firebase/config, which also runs on the
// shim in mock builds).
export function initializeApp(): unknown { return { __mock: true }; }
export function getApps(): unknown[] { return [{ __mock: true }]; }
export function getApp(): unknown { return { __mock: true }; }
export function getAuth(): unknown { return { __mock: true, currentUser: null }; }
export function getFirestore(): unknown { return { __mock: true }; }
export function getStorage(): unknown { return { __mock: true }; }
export async function waitForPendingWrites(): Promise<void> { /* no-op */ }
export function collectionGroup(_db: unknown, _id: string): MockQuery {
  return { __mock: true, kind: "col", path: "__collectionGroup__", id: "__collectionGroup__" };
}

export function serverTimestamp(): number { return Date.now(); }
export function increment(n: number): number { return n; }
export function arrayUnion(...xs: unknown[]): unknown[] { return xs; }
export function arrayRemove(..._xs: unknown[]): unknown[] { return []; }
export function setLogLevel(_l: unknown): void { /* no-op */ }
export type Firestore = unknown;
export type DocumentReference = MockRef;
export type CollectionReference = MockRef;
export type Query = MockQuery;
export type Unsubscribe = Unsub;
export type Timestamp = number;

// Auth SDK shim: re-export the in-memory fake.
export {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  sendPasswordResetEmail,
  updatePassword,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  EmailAuthProvider,
  GoogleAuthProvider,
  linkWithPopup,
  unlink,
  deleteUser,
  onAuthStateChanged,
  getIdToken,
  browserLocalPersistence,
  setPersistence,
} from "./firebaseAuthMock";
export type { User } from "./firebaseAuthMock";
export type Auth = unknown;
export type UserCredential = { user: MockAuthUser };

// Re-exports consumed transitively.
export { MOCK_UID, MOCK_EMAIL, seedMockData } from "./firebaseAuthMock";
