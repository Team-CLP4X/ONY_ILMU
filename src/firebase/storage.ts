import {
  ref,
  uploadBytes,
  getDownloadURL,
  listAll,
  deleteObject,
} from "firebase/storage";
import { storage } from "./config";

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_AUDIO_UPLOAD_BYTES = 10 * 1024 * 1024;

export type UserMediaFolder = "avatars" | "journals" | "feedback";
export type CommunityMediaFolder = "posts" | "comments" | "voice";

function sanitizeExtension(mimeType: string, fallbackName = ""): string {
  const lower = mimeType.toLowerCase();
  if (lower.includes("webp")) return "webp";
  if (lower.includes("png")) return "png";
  if (lower.includes("jpeg") || lower.includes("jpg")) return "jpg";
  if (lower.includes("gif")) return "gif";
  if (lower.includes("webm")) return "webm";
  if (lower.includes("mp4") || lower.includes("m4a")) return "m4a";
  if (lower.includes("mpeg") || lower.includes("mp3")) return "mp3";
  if (lower.includes("ogg")) return "ogg";
  if (lower.includes("wav")) return "wav";
  const extFromName = fallbackName.split(".").pop()?.replace(/[^a-z0-9]/gi, "").toLowerCase();
  return extFromName || "bin";
}

function generateMediaId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Translates Firebase Storage failures into user-actionable messages.
 * storage/unknown famously hides the real server error (it can be a missing
 * bucket, a blocked API, CORS, or a rules denial), so we read the server
 * payload when present and fall back to a clear message.
 */
export function describeStorageError(err: unknown): string {
  const code = typeof (err as { code?: unknown })?.code === "string" ? (err as { code: string }).code : "";
  const serverBody =
    typeof (err as { serverResponse?: unknown })?.serverResponse === "string"
      ? String((err as { serverResponse?: string }).serverResponse)
      : "";
  const message = err instanceof Error ? err.message : String(err);

  if (code === "storage/unauthorized" || serverBody.includes("Permission denied")) {
    return "You don't have permission to upload this file. Please sign in again and retry.";
  }
  if (code === "storage/canceled") return "Upload canceled.";
  if (code === "storage/retry-limit-exceeded") {
    return "The upload took too long. Please check your connection and try again.";
  }
  if (code === "storage/invalid-checksum" || code === "storage/server-not-writable") {
    return "The upload failed on the server. Please try again.";
  }
  // storage/unknown: try to recover the real cause from the payload.
  if (code === "storage/unknown" || code === "") {
    if (serverBody.includes("Not Found") || serverBody.includes("bucket does not exist")) {
      return "Storage is not set up for this app yet (the file bucket was not found). Ask the maintainer to enable Firebase Storage.";
    }
    if (serverBody.includes("Unauthorized") || serverBody.includes("401")) {
      return "You need to sign in before uploading. Please log in and retry.";
    }
    if (serverBody.includes("Permission denied") || serverBody.includes("403")) {
      return "You don't have permission to upload this file. Please sign in again and retry.";
    }
    if (serverBody.includes("Quota") || serverBody.includes("billing")) {
      return "Storage quota or billing issue on the server. Please try again later.";
    }
    if (message.includes("network") || message.includes("fetch")) {
      return "Network error while uploading. Please check your connection and try again.";
    }
    return "Upload failed. Please try again in a moment.";
  }
  return message || "Upload failed. Please try again.";
}

/**
 * Compresses an image file or data/blob URL client-side to WebP/JPEG before Storage upload.
 */
export async function compressImageBlob(
  input: Blob | File,
  maxDimension = 1280,
  quality = 0.84,
): Promise<{ blob: Blob; contentType: string }> {
  if (!input.type.startsWith("image/")) {
    throw new Error("Only image files are supported.");
  }
  if (input.size > MAX_IMAGE_UPLOAD_BYTES * 2) {
    throw new Error("Image file is too large. Please choose an image under 10 MB.");
  }

  if (typeof document === "undefined") {
    if (input.size > MAX_IMAGE_UPLOAD_BYTES) {
      throw new Error("Image file exceeds the 5 MB upload limit.");
    }
    return { blob: input, contentType: input.type || "image/jpeg" };
  }

  const objectUrl = URL.createObjectURL(input);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Unable to read image file."));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round((img.width || maxDimension) * scale));
    const height = Math.max(1, Math.round((img.height || maxDimension) * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      if (input.size > MAX_IMAGE_UPLOAD_BYTES) {
        throw new Error("Image file exceeds the 5 MB upload limit.");
      }
      return { blob: input, contentType: input.type || "image/jpeg" };
    }

    ctx.drawImage(img, 0, 0, width, height);

    const outputType = input.type === "image/png" ? "image/png" : "image/webp";
    const compressedBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Image compression failed."))),
        outputType,
        quality,
      );
    });

    const finalBlob =
      compressedBlob.size > MAX_IMAGE_UPLOAD_BYTES
        ? await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error("Image compression failed."))),
              "image/jpeg",
              0.76,
            );
          })
        : compressedBlob;

    if (finalBlob.size > MAX_IMAGE_UPLOAD_BYTES) {
      throw new Error("Image exceeds 5 MB even after compression.");
    }

    return {
      blob: finalBlob,
      contentType: finalBlob.type || outputType,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

function validateUploadPayload(blob: Blob): string {
  const mime = (blob.type || "").toLowerCase();
  const isImage = mime.startsWith("image/");
  const isAudio = mime.startsWith("audio/");
  if (!isImage && !isAudio) {
    throw new Error("Unsupported media type. Only image and audio files can be uploaded.");
  }
  if (isImage && blob.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error("Images must be 5 MB or smaller.");
  }
  if (isAudio && blob.size > MAX_AUDIO_UPLOAD_BYTES) {
    throw new Error("Audio recordings must be 10 MB or smaller.");
  }
  return mime;
}

/**
 * Firestore has a 1 MiB per-document limit. Base64 encoding adds ~33%, so an
 * embedded image must stay under this raw size to fit a page document.
 */
export const MAX_EMBEDDED_IMAGE_BYTES = 640 * 1024;

/**
 * Compresses an image and returns it as a data: URL suitable for embedding
 * directly in a Firestore document (the journal `photos[]` array). Falls back
 * to progressively smaller dimensions/quality until the payload fits.
 * Throws if even the smallest fallback exceeds the embed budget.
 */
export async function compressImageToDataUrl(
  input: Blob | File,
  maxDimension = 1000,
): Promise<string> {
  if (typeof document === "undefined") {
    throw new Error("Image embedding requires a browser environment.");
  }

  // Progressive fallback: try the requested size, then shrink until it fits
  // the 1 MiB Firestore document budget (base64 adds ~33%).
  const attempts: { dim: number; quality: number; type: string }[] = [
    { dim: maxDimension, quality: 0.8, type: "image/webp" },
    { dim: 720, quality: 0.72, type: "image/webp" },
    { dim: 560, quality: 0.66, type: "image/webp" },
    { dim: 480, quality: 0.6, type: "image/jpeg" },
    { dim: 400, quality: 0.55, type: "image/jpeg" },
  ];

  let lastError = "";
  for (const attempt of attempts) {
    const { blob } = await compressImageBlob(input, attempt.dim, attempt.quality);
    // compressImageBlob keeps PNG input as PNG; for embedding always accept
    // whatever it produced, but respect the budget.
    if (blob.size <= MAX_EMBEDDED_IMAGE_BYTES) {
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Unable to read the compressed image."));
        reader.readAsDataURL(blob);
      });
    }
    lastError = `${Math.round(blob.size / 1024)} KB`;
  }
  throw new Error(
    `This image is too detailed to embed (${lastError} at the smallest setting). Try a simpler image or enable Firebase Storage.`,
  );
}

// Uploads to Firebase Storage fail on projects without a provisioned bucket
// (404 Not Found) — and the SDK often hides the server body entirely (CORS),
// surfacing only storage/unknown. Rather than guess the cause, journal-photo
// uploads treat ANY Storage failure as "embed instead" (see uploadUserMedia).

/**
 * Uploads private user media to `users/{uid}/{folder}/{id}.{ext}` and returns the HTTPS download URL.
 *
 * Journal photos (`folder === "journals"`) FALL BACK to a base64 data URL
 * (embeddable in the Firestore page document) whenever the Storage upload
 * fails for any reason — the project may have no bucket provisioned, or the
 * bucket/API may be unreachable. The returned `url` is then a
 * `data:image/...` string that the journal page stores in `photos[]`
 * — rendering and saving work unchanged, with no Storage dependency.
 */
export async function uploadUserMedia(
  uid: string,
  folder: UserMediaFolder,
  input: Blob | File,
  options?: { maxDimension?: number },
): Promise<{ url: string; path: string; contentType: string }> {
  const cleanUid = uid.trim();
  if (!cleanUid) {
    throw new Error("Authentication required before uploading media.");
  }

  let uploadBlob: Blob = input;
  let contentType = input.type || "application/octet-stream";

  if (contentType.startsWith("image/")) {
    const compressed = await compressImageBlob(input, options?.maxDimension ?? (folder === "avatars" ? 512 : 1280));
    uploadBlob = compressed.blob;
    contentType = compressed.contentType;
  }

  validateUploadPayload(uploadBlob);
  const ext = sanitizeExtension(contentType, input instanceof File ? input.name : "");
  const storagePath = `users/${cleanUid}/${folder}/${generateMediaId()}.${ext}`;
  const storageRef = ref(storage, storagePath);

  const uploadResult = await uploadBytes(storageRef, uploadBlob, {
    contentType,
    cacheControl: "public, max-age=31536000",
  }).catch((err: unknown) => {
    // Journal photos: if Storage is not usable on this project (missing
    // bucket, blocked API, CORS-hidden errors), fall back to embedding the
    // compressed image as a data URL in the page document. Journal photos
    // are owner-private single-doc data, so embedding is safe — unlike
    // avatars/feedback which need a real URL and must fail loudly.
    if (folder === "journals") {
      return null;
    }
    throw new Error(describeStorageError(err));
  });

  if (uploadResult === null) {
    const dataUrl = await compressImageToDataUrl(input, options?.maxDimension ?? 1000);
    const mime = dataUrl.slice(5, dataUrl.indexOf(";")) || "image/webp";
    return { url: dataUrl, path: `users/${cleanUid}/journals/embedded`, contentType: mime };
  }

  const url = await getDownloadURL(storageRef).catch((err: unknown) => {
    throw new Error(describeStorageError(err));
  });
  return { url, path: storagePath, contentType };
}

/**
 * Uploads authenticated community media (post images, comment voice notes, supportive globe audio)
 * to `communityMedia/{uid}/{folder}/{id}.{ext}` and returns the HTTPS download URL.
 */
export async function uploadCommunityMedia(
  uid: string,
  folder: CommunityMediaFolder,
  input: Blob | File,
): Promise<{ url: string; path: string; contentType: string }> {
  const cleanUid = uid.trim();
  if (!cleanUid) {
    throw new Error("Authentication required before uploading community media.");
  }

  let uploadBlob: Blob = input;
  let contentType = input.type || "application/octet-stream";

  if (contentType.startsWith("image/")) {
    const compressed = await compressImageBlob(input, 1280);
    uploadBlob = compressed.blob;
    contentType = compressed.contentType;
  }

  validateUploadPayload(uploadBlob);
  const ext = sanitizeExtension(contentType, input instanceof File ? input.name : "");
  const storagePath = `communityMedia/${cleanUid}/${folder}/${generateMediaId()}.${ext}`;
  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, uploadBlob, {
    contentType,
    cacheControl: "public, max-age=31536000",
  }).catch((err: unknown) => {
    throw new Error(describeStorageError(err));
  });

  const url = await getDownloadURL(storageRef).catch((err: unknown) => {
    throw new Error(describeStorageError(err));
  });
  return { url, path: storagePath, contentType };
}

async function deletePrefixRecursive(prefixPath: string): Promise<void> {
  const folderRef = ref(storage, prefixPath);
  const listing = await listAll(folderRef).catch(() => null);
  if (!listing) return;

  await Promise.all([
    ...listing.items.map((itemRef) => deleteObject(itemRef).catch(() => {})),
    ...listing.prefixes.map((subRef) => deletePrefixRecursive(subRef.fullPath)),
  ]);
}

/**
 * Deletes all stored media owned by a user during account deletion.
 */
export async function deleteUserStorageFolder(uid: string): Promise<void> {
  const cleanUid = uid.trim();
  if (!cleanUid) return;
  await Promise.all([
    deletePrefixRecursive(`users/${cleanUid}`),
    deletePrefixRecursive(`communityMedia/${cleanUid}`),
  ]);
}
