// ============================================================================
// MOCK MODE: SDK shim for "firebase/storage" (ref/uploadBytes/getDownloadURL/
// listAll/deleteObject used by the real storage.ts). Instant fake uploads
// returning local placeholder URLs.
// ============================================================================

export interface MockStorageRef {
  __mock: true;
  fullPath: string;
}

export function ref(_storage: unknown, path?: string): MockStorageRef {
  return { __mock: true, fullPath: path || "" };
}

export async function uploadBytes(ref: MockStorageRef, _data: unknown, _meta?: unknown): Promise<MockStorageRef> {
  return ref;
}

export async function getDownloadURL(ref: MockStorageRef): Promise<string> {
  return `/mock-assets/mock-upload.svg#${encodeURIComponent(ref.fullPath)}`;
}

export async function listAll(ref: MockStorageRef): Promise<{ items: MockStorageRef[]; prefixes: MockStorageRef[] }> {
  return { items: [], prefixes: [] };
}

export async function deleteObject(_ref: MockStorageRef): Promise<void> { /* no-op */ }

export function getStorage(): unknown { return { __mock: true }; }
export type FirebaseStorage = unknown;
