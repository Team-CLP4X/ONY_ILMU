// ============================================================================
// Safe normalizer for every Firestore document entering the Community screens
// (globeUsers/nodes, community messages, community posts, comments, mood and
// region fields).
//
// Contract: takes unknown data and returns a safe typed object. NEVER throws.
// Coerces: strings (reject numbers/objects/arrays), numbers (reject
// strings/objects unless numeric strings are explicitly wanted — they are not,
// so they fall back), booleans, arrays (filtered per element), nested objects,
// Firestore Timestamps (Timestamp instance, number ms/seconds, ISO strings and
// plain {seconds, nanoseconds} objects) → ISO string, nulls and missing fields
// → typed defaults.
//
// Every Community component reads documents only after this pass, so no
// component ever sees raw snapshot data.
// ============================================================================

export function safeString(v: unknown, fallback = "", maxLen = Infinity): string {
  if (typeof v === "string") return v.slice(0, maxLen);
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return fallback;
}

export function safeNumber(v: unknown, fallback = 0): number {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  if (typeof v === "object" && v !== null) {
    // Firestore Timestamp-like: fall back to seconds
    const o = v as { seconds?: unknown };
    if (typeof o.seconds === "number" && Number.isFinite(o.seconds)) return o.seconds;
  }
  return fallback;
}

export function safeBool(v: unknown, fallback = false): boolean {
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") {
    if (v === "true") return true;
    if (v === "false") return false;
  }
  return fallback;
}

/** ISO string or "" for invalid/missing. Handles Timestamp instances, epoch
 *  seconds/millis (heuristically), ISO strings and {seconds, nanoseconds}. */
export function safeIsoDate(v: unknown, fallback = ""): string {
  try {
    if (!v) return fallback;
    if (typeof v === "string") {
      const d = new Date(v);
      return isNaN(d.getTime()) ? fallback : d.toISOString();
    }
    if (typeof v === "number") {
      // Firestore Timestamp seconds (1e9 range) vs JS millis (1e12 range)
      const ms = v < 1e11 ? v * 1000 : v;
      const d = new Date(ms);
      return isNaN(d.getTime()) ? fallback : d.toISOString();
    }
    if (v instanceof Date) return isNaN(v.getTime()) ? fallback : v.toISOString();
    if (typeof v === "object") {
      const o = v as { seconds?: unknown; nanoseconds?: unknown; toDate?: unknown };
      if (typeof o.seconds === "number") {
        const ns = typeof o.nanoseconds === "number" ? o.nanoseconds / 1e9 : 0;
        const d = new Date(o.seconds * 1000 + ns * 1000);
        return isNaN(d.getTime()) ? fallback : d.toISOString();
      }
      if (typeof o.toDate === "function") {
        const d = (o as { toDate: () => Date }).toDate();
        return d instanceof Date && !isNaN(d.getTime()) ? d.toISOString() : fallback;
      }
    }
    return fallback;
  } catch {
    return fallback;
  }
}

/** Shallow copy of an object; non-object values become {}. */
export function safeObject(v: unknown): Record<string, unknown> {
  if (v && typeof v === "object" && !Array.isArray(v) && !(v instanceof Date)) {
    return { ...(v as Record<string, unknown>) };
  }
  return {};
}

export function safeArray<T>(v: unknown, mapItem: (item: unknown, index: number) => T | null): T[] {
  if (!Array.isArray(v)) return [];
  const out: T[] = [];
  for (let i = 0; i < v.length && i < 500; i++) {
    const item = mapItem(v[i], i);
    if (item !== null) out.push(item);
  }
  return out;
}

/** Huge-string guard for user-typed text. */
export function safeText(v: unknown, fallback = "", maxLen = 4000): string {
  return safeString(v, fallback, maxLen).replace(/\u0000/g, "");
}

// --- Document normalizers ---------------------------------------------------

export interface SafeGlobeUser {
  id: number;
  ownerUid: string;
  moodGlow: "bright" | "soft" | "dim" | "neutral";
  moodKey?: string;
  moodLabel: string;
  discoverable: boolean;
  acceptsMessages: boolean;
  minLevel: number;
  lon: number;
  lat: number;
  regionName?: string;
  isMe?: boolean;
  updatedAt?: string;
}

const VALID_MOOD_GLOWS = new Set(["bright", "soft", "dim", "neutral"]);

/** Legacy/unknown mood keys map to "okay" (neutral orb), never crash. */
export function safeMoodKey(v: unknown): string {
  if (typeof v !== "string" || !v.trim()) return "calm";
  return v.trim().toLowerCase();
}

export function normalizeGlobeUser(
  docId: string,
  data: unknown,
  currentUid?: string,
): SafeGlobeUser {
  const d = safeObject(data);
  const ownerUid =
    typeof d.ownerUid === "string" && (d.ownerUid as string).trim()
      ? (d.ownerUid as string).trim()
      : safeString(docId);
  const isMe = Boolean(currentUid && (docId === currentUid || ownerUid === currentUid));
  const glowRaw = safeString(d.moodGlow).toLowerCase();
  return {
    id: safeNumber(d.id, 0) > 0 ? Math.floor(safeNumber(d.id)) : 0,
    ownerUid,
    moodGlow: (VALID_MOOD_GLOWS.has(glowRaw) ? glowRaw : "neutral") as SafeGlobeUser["moodGlow"],
    moodKey: typeof d.moodKey === "string" && d.moodKey.trim() ? d.moodKey.trim().toLowerCase() : undefined,
    moodLabel: safeString(d.moodLabel, "none", 60),
    discoverable: safeBool(d.discoverable, false),
    acceptsMessages: safeBool(d.acceptsMessages, true),
    minLevel: Math.max(0, Math.floor(safeNumber(d.minLevel, 0))),
    // Coordinates: coerce numeric-looking strings too (legacy docs), clamp to
    // valid ranges so a bad value can never place a node off-globe.
    lon: clampLon(safeNumber(d.lon, 101.6869)),
    lat: clampLat(safeNumber(d.lat, 3.139)),
    regionName:
      typeof d.regionName === "string" && d.regionName.trim()
        ? d.regionName.slice(0, 120)
        : undefined,
    isMe,
    updatedAt: safeIsoDate(d.updatedAt) || undefined,
  };
}

export function clampLon(v: number): number {
  if (!Number.isFinite(v)) return 101.6869;
  return Math.max(-180, Math.min(180, v));
}

export function clampLat(v: number): number {
  if (!Number.isFinite(v)) return 3.139;
  return Math.max(-85, Math.min(85, v));
}

export interface SafeCommunityMessage {
  id: string;
  toUserId: string;
  fromUserId: string;
  senderAnonymous: string;
  recipientAnonymous: string;
  kind: "text" | "voice";
  text: string;
  audioUrl?: string;
  audioDuration?: number;
  transcription?: string;
  createdAt: string;
  isRead: boolean;
  toUserMood?: string;
}

export function normalizeCommunityMessage(docId: string, data: unknown): SafeCommunityMessage {
  const d = safeObject(data);
  const kind = d.kind === "voice" ? "voice" : "text";
  return {
    id: safeString(docId),
    toUserId: safeString(d.toUserId),
    fromUserId: safeString(d.fromUserId),
    senderAnonymous: safeString(d.senderAnonymous, "Anonymous Member", 80),
    recipientAnonymous: safeString(d.recipientAnonymous, "Anonymous Member", 80),
    kind,
    text: safeText(d.text, "", 2200),
    audioUrl: typeof d.audioUrl === "string" && d.audioUrl.startsWith("http") ? d.audioUrl : undefined,
    audioDuration: kind === "voice" ? Math.max(0, safeNumber(d.audioDuration, 0)) : undefined,
    transcription: typeof d.transcription === "string" ? d.transcription.slice(0, 2200) : undefined,
    createdAt: safeIsoDate(d.createdAt, new Date().toISOString()),
    isRead: safeBool(d.isRead, false),
    toUserMood: typeof d.toUserMood === "string" ? d.toUserMood.slice(0, 60) : undefined,
  };
}

export interface SafeCommunityPost {
  id: string;
  author: string;
  authorId: string;
  title: string;
  body: string;
  category: string;
  likes: number;
  likeRecords: { userId: string; userName: string; reaction?: string; createdAt: string }[];
  comments: SafePostComment[];
  media?: "image" | "voice";
  imageUrl?: string;
  audioUrl?: string;
  audioDuration?: number;
  createdAt: string;
  updatedAt?: string;
  moderationStatus?: "visible" | "flagged_review";
  crisisFlagged?: boolean;
  /** Owner-side archive: hidden from the public feed, kept in "My posts". */
  archived?: boolean;
  archivedAt?: string | null;
  /** True once the author edited the post (shows an "Edited" chip). */
  edited?: boolean;
}

export interface SafePostComment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
  updatedAt?: string;
  kind?: "text" | "voice";
  audioUrl?: string;
  audioDuration?: number;
  transcription?: string;
  likes: number;
  likeRecords: { userId: string; userName: string; createdAt: string }[];
  replies: SafePostReply[];
}

export interface SafePostReply {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
  kind?: "text" | "voice";
  audioUrl?: string;
  audioDuration?: number;
}

function normalizeLikeRecords(v: unknown) {
  return safeArray(v, (item) => {
    const o = safeObject(item);
    const userId = safeString(o.userId);
    if (!userId) return null;
    return {
      userId,
      userName: safeString(o.userName, "Community Member", 80),
      reaction: typeof o.reaction === "string" ? o.reaction.slice(0, 30) : undefined,
      createdAt: safeIsoDate(o.createdAt, new Date().toISOString()),
    };
  });
}

function normalizeReplies(v: unknown): SafePostReply[] {
  return safeArray(v, (item) => {
    const o = safeObject(item);
    const id = safeString(o.id);
    if (!id) return null;
    return {
      id,
      userId: safeString(o.userId),
      userName: safeString(o.userName, "Anonymous", 80),
      text: safeText(o.text, "", 2000),
      createdAt: safeIsoDate(o.createdAt, new Date().toISOString()),
      kind: o.kind === "voice" ? "voice" : "text",
      audioUrl: typeof o.audioUrl === "string" && o.audioUrl.startsWith("http") ? o.audioUrl : undefined,
      audioDuration: typeof o.audioDuration === "number" ? Math.max(0, o.audioDuration) : undefined,
    };
  });
}

export function normalizePostComment(v: unknown): SafePostComment | null {
  const o = safeObject(v);
  const id = safeString(o.id);
  if (!id) return null;
  return {
    id,
    userId: safeString(o.userId),
    userName: safeString(o.userName, "Anonymous", 80),
    text: safeText(o.text, "", 2000),
    createdAt: safeIsoDate(o.createdAt, new Date().toISOString()),
    updatedAt: safeIsoDate(o.updatedAt) || undefined,
    kind: o.kind === "voice" ? "voice" : "text",
    audioUrl: typeof o.audioUrl === "string" && o.audioUrl.startsWith("http") ? o.audioUrl : undefined,
    audioDuration: typeof o.audioDuration === "number" ? Math.max(0, o.audioDuration) : undefined,
    transcription: typeof o.transcription === "string" ? o.transcription.slice(0, 2200) : undefined,
    likeRecords: normalizeLikeRecords(o.likeRecords),
    likes: normalizeLikeRecords(o.likeRecords).length,
    replies: normalizeReplies(o.replies),
  };
}

export function normalizeCommunityPost(docId: string, data: unknown): SafeCommunityPost {
  const d = safeObject(data);
  const media = d.media === "image" || d.media === "voice" ? d.media : undefined;
  return {
    id: safeString(docId),
    author: safeString(d.author, "Anonymous", 80),
    authorId: safeString(d.authorId),
    title: safeText(d.title, "", 200),
    body: safeText(d.body, "", 4000),
    category: safeString(d.category, "General", 60),
    likes: Math.max(0, safeNumber(d.likes, 0)),
    likeRecords: normalizeLikeRecords(d.likeRecords),
    comments: safeArray(d.comments, normalizePostComment),
    media,
    imageUrl: typeof d.imageUrl === "string" && d.imageUrl.startsWith("http") ? d.imageUrl : undefined,
    audioUrl: typeof d.audioUrl === "string" && d.audioUrl.startsWith("http") ? d.audioUrl : undefined,
    audioDuration: media === "voice" ? Math.max(0, safeNumber(d.audioDuration, 0)) : undefined,
    createdAt: safeIsoDate(d.createdAt, new Date().toISOString()),
    updatedAt: safeIsoDate(d.updatedAt) || undefined,
    moderationStatus:
      d.moderationStatus === "flagged_review" ? "flagged_review" : "visible",
    crisisFlagged: d.crisisFlagged === true,
    archived: d.archived === true,
    archivedAt: typeof d.archivedAt === "string" ? d.archivedAt : null,
    edited: d.edited === true,
  };
}
