// ============================================================================
// MOCK MODE: firebase/storage fake. Instant, in-memory "uploads" returning
// local placeholder URLs. The real module is aliased away in mock builds.
// ============================================================================

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_AUDIO_UPLOAD_BYTES = 10 * 1024 * 1024;

export type UserMediaFolder = "avatars" | "journals" | "feedback";
export type CommunityMediaFolder = "posts" | "comments" | "voice";

export async function compressImageBlob(
  input: Blob | File,
  _maxDimension = 1280,
  _quality = 0.84,
): Promise<{ blob: Blob; contentType: string }> {
  return { blob: input, contentType: input.type || "image/jpeg" };
}

export async function dataUrlToBlob(_dataUrl: string): Promise<Blob> {
  return new Blob();
}

let counter = 0;

export async function uploadUserMedia(
  uid: string,
  folder: UserMediaFolder,
  input: Blob | File,
): Promise<{ url: string; path: string; contentType: string }> {
  counter++;
  const contentType = input.type || "application/octet-stream";
  const path = `users/${uid}/${folder}/mock_${counter}`;
  return { url: `/mock-assets/mock-upload-${counter}.svg`, path, contentType };
}

export async function uploadCommunityMedia(
  uid: string,
  folder: CommunityMediaFolder,
  input: Blob | File,
): Promise<{ url: string; path: string; contentType: string }> {
  counter++;
  const contentType = input.type || "application/octet-stream";
  const path = `communityMedia/${uid}/${folder}/mock_${counter}`;
  return { url: `/mock-assets/mock-upload-${counter}.svg`, path, contentType };
}

export async function deleteUserStorageFolder(_uid: string): Promise<void> { /* no-op */ }
