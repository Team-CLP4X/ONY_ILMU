// ============================================================================
// MOCK MODE: in-memory Firebase fakes for the whole app.
//
// Activated ONLY when Vite builds with --mode mock (vite.config resolve.alias
// swaps the real firebase modules for this file). Never imported in a
// production build; the production bundle contains none of this code.
//
// Seeded data: a signed-in mock user, community posts in several rooms (own
// posts incl. anonymous / archived / edited, others' posts, one with an
// image), saved + deleted-saved posts, comments, globe nodes incl. the own
// node in Kuala Lumpur, merchants, vouchers, chat folders/conversations.
// ============================================================================

// ---------------------------------------------------------------------------
// State store
// ---------------------------------------------------------------------------

export interface MockDoc {
  id: string;
  [field: string]: unknown;
}

export const store: Record<string, Map<string, MockDoc>> = {};
const listeners: { path: string; cb: (docs: MockDoc[]) => void }[] = [];

export function col(path: string): Map<string, MockDoc> {
  if (!store[path]) store[path] = new Map();
  return store[path];
}

function nowIso(minAgo = 0): string {
  return new Date(Date.now() - minAgo * 60000).toISOString();
}

export const MOCK_UID = "mock-user-ony";
export const MOCK_EMAIL = "mock.user@ony.test";
export const MOCK_NAME = "Mock Tester";

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

let seeded = false;

export function seedMockData(): void {
  if (seeded) return;
  seeded = true;

  const iso = nowIso;
  const like = (uid: string, name: string, minAgo: number) => ({
    userId: uid, userName: name, reaction: undefined, createdAt: iso(minAgo),
  });
  const comment = (id: string, uid: string, name: string, text: string, minAgo: number) => ({
    id, userId: uid, userName: name, text, createdAt: iso(minAgo), likes: 0,
    likeRecords: [], replies: [],
  });

  col("communityPosts").set("post-own-published", {
    id: "post-own-published",
    author: "Anonymous",
    authorId: MOCK_UID,
    title: "My first published post",
    body: "Sharing something small that went well today and wanted to put it somewhere kind. Small wins still count.",
    category: "Small Wins",
    likes: 2,
    likeRecords: [like("u1", "Rina", 40), like("u2", "Wei Ming", 30)],
    comments: [comment("c1", "u1", "Rina", "Love this for you 💛", 25)],
    createdAt: iso(10),
    edited: true,
    updatedAt: iso(8),
  } as unknown as MockDoc);

  col("communityPosts").set("post-own-archived", {
    id: "post-own-archived",
    author: "Anonymous",
    authorId: MOCK_UID,
    title: "My archived post",
    body: "An older post I put away quietly. Only I can see it in My posts and restore it anytime.",
    category: "Late Nights",
    likes: 0,
    likeRecords: [],
    comments: [],
    createdAt: iso(60 * 24 * 9),
    archived: true,
    archivedAt: iso(60 * 24 * 2),
  } as unknown as MockDoc);

  col("communityPosts").set("post-own-flagged", {
    id: "post-own-flagged",
    author: "Anonymous",
    authorId: MOCK_UID,
    title: "Under review post",
    body: "This post is awaiting moderation review before others can see it.",
    category: "Study",
    likes: 0,
    likeRecords: [],
    comments: [],
    createdAt: iso(60),
    moderationStatus: "flagged_review",
    crisisFlagged: true,
  } as unknown as MockDoc);

  col("communityPosts").set("post-other-study", {
    id: "post-other-study",
    author: "Anonymous",
    authorId: "mock-u-other-a",
    title: "Exam week is heavy",
    body: "Anyone else finding this stretch hard? Study stress is piling up and the days feel very long right now. Would love to hear how others cope with revision pressure.",
    category: "Study",
    likes: 5,
    likeRecords: [like("u2", "Wei Ming", 44), like("u3", "Aina", 43), like("u4", "Dev", 42), like("u5", "Farah", 41), like("u6", "Ken", 40)],
    comments: [comment("c2", "u3", "Aina", "Same here. Hang in there.", 30), comment("c3", "u4", "Dev", "Pomodoro + short walks help me.", 20)],
    createdAt: iso(45),
  } as unknown as MockDoc);

  col("communityPosts").set("post-other-image", {
    id: "post-other-image",
    author: "Anonymous",
    authorId: "mock-u-other-b",
    title: "Quiet evening walk",
    body: "Went for a slow walk after dinner. The sky was orange and it helped more than expected.",
    category: "Warm Chats",
    likes: 3,
    likeRecords: [like("u1", "Rina", 100), like("u5", "Farah", 90), like("u6", "Ken", 80)],
    comments: [],
    createdAt: iso(120),
    media: "image",
    imageUrl: "/mock-assets/mock-post-photo.svg",
  } as unknown as MockDoc);

  col("communityPosts").set("post-other-audio", {
    id: "post-other-audio",
    author: "Anonymous",
    authorId: "mock-u-other-c",
    title: "Family dinner stress",
    body: "Dinner with relatives tomorrow and I already feel tense about the questions they will ask.",
    category: "Shared Stories",
    likes: 1,
    likeRecords: [like("u2", "Wei Ming", 200)],
    comments: [],
    createdAt: iso(240),
    media: "voice",
    audioUrl: "/mock-assets/mock-audio-note.svg",
    audioDuration: 34,
  } as unknown as MockDoc);

  col("communityPosts").set("post-other-work", {
    id: "post-other-work",
    author: "Alex Tan · ONY profile",
    authorId: "mock-u-other-d",
    title: "Boss moved the deadline again",
    body: "Third time this month. Trying to stay calm but it keeps eating my evenings.",
    category: "Work",
    likes: 4,
    likeRecords: [like("u1", "Rina", 300), like("u3", "Aina", 290), like("u4", "Dev", 280), like("u6", "Ken", 270)],
    comments: [comment("c4", "u5", "Farah", "That's rough. Boundaries help.", 250)],
    createdAt: iso(60 * 24 * 3),
  } as unknown as MockDoc);

  // Saved posts: one still exists, one was deleted by its author.
  col(`users/${MOCK_UID}/savedPosts`).set("post-other-study", {
    postId: "post-other-study",
    savedAt: iso(30),
    title: "Exam week is heavy",
    excerpt: "Anyone else finding this stretch hard? Study stress is piling up…",
    room: "Study",
    authorDisplay: "Anonymous",
    id: "post-other-study",
  } as unknown as MockDoc);
  col(`users/${MOCK_UID}/savedPosts`).set("post-gone", {
    postId: "post-gone",
    savedAt: iso(2880),
    title: "Deleted by author",
    excerpt: "This saved post no longer exists in the feed.",
    room: "Warm Chats",
    authorDisplay: "Anonymous",
    id: "post-gone",
  } as unknown as MockDoc);
  col(`users/${MOCK_UID}/hiddenPosts`);
  col(`users/${MOCK_UID}/blockedUsers`);

  // Globe nodes: mine in Kuala Lumpur (Hidden), others visible.
  col("globeUsers").set(MOCK_UID, {
    id: MOCK_UID,
    uid: MOCK_UID,
    ownerUid: MOCK_UID,
    name: MOCK_NAME,
    mood: "okay",
    moodLabel: "Okay",
    country: "Malaysia",
    state: "Kuala Lumpur",
    lat: 3.139,
    lon: 101.6869,
    discoverable: false,
    acceptsMessages: true,
    minLevel: 1,
  } as unknown as MockDoc);
  const others: [string, string, string, string, number, number, string][] = [
    ["mock-g1", "Rina", "Malaysia", "Selangor", 3.0738, 101.5183, "low"],
    ["mock-g2", "Wei Ming", "Malaysia", "Penang", 5.4164, 100.3327, "good"],
    ["mock-g3", "Aina", "Singapore", "Singapore", 1.3521, 103.8198, "great"],
    ["mock-g4", "Dev", "Thailand", "Bangkok", 13.7563, 100.5018, "okay"],
    ["mock-g5", "Farah", "Indonesia", "Jakarta", -6.2088, 106.8456, "low"],
    ["mock-g6", "Ken", "Indonesia", "Bali", -8.4095, 115.1889, "good"],
  ];
  for (const [uid, name, country, state, lat, lon, mood] of others) {
    col("globeUsers").set(uid, {
      id: uid, uid, ownerUid: uid, name, mood, moodLabel: mood,
      country, state, lat, lon,
      discoverable: true, acceptsMessages: true, minLevel: 1,
    } as unknown as MockDoc);
  }

  // Merchants (read-only in the real app).
  col("merchants").set("m1", {
    id: "m1", name: "Teh Time Cafe", offer: "10% off any drink", value: "10%",
    category: "Cafe", city: "Kuala Lumpur",
  } as unknown as MockDoc);
  col("merchants").set("m2", {
    id: "m2", name: "Calm Books KL", offer: "RM5 off self-help titles", value: "RM5",
    category: "Bookstore", city: "Kuala Lumpur",
  } as unknown as MockDoc);

  // Chat folders + conversations so the Chat tab has content.
  col(`users/${MOCK_UID}/chatFolders`).set("f1", {
    id: "f1", name: "Daily check-ins", createdAt: iso(3000),
  } as unknown as MockDoc);
  col(`users/${MOCK_UID}/conversations`).set("conv1", {
    id: "conv1", folderId: "f1", title: "Companion", kind: "companion",
    createdAt: iso(2000), updatedAt: iso(100), archived: false,
    messages: [],
  } as unknown as MockDoc);

  // Peer support messages (My Node).
  col("communityMessages").set("msg1", {
    id: "msg1", toUserId: MOCK_UID, fromUserId: "mock-u-other-a",
    senderAnonymous: "Anonymous", recipientAnonymous: MOCK_NAME,
    kind: "text", text: "Saw your post in Small Wins — really proud of you.", isRead: false,
    createdAt: iso(15),
  } as unknown as MockDoc);
}

// ---------------------------------------------------------------------------
// Auth fake (module shape mirrors firebase/auth usage in firebase/auth.ts)
// ---------------------------------------------------------------------------

export interface MockAuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
  isAnonymous: boolean;
  photoURL: string | null;
  providerData: { providerId: string; uid: string; displayName: string | null; email: string | null }[];
  /** Firebase Auth shape: account creation time drives the derived 3-day
      trial window (src/billing/entitlement.ts). Mock: 2 days ago so the
      countdown shows Day 3 of 3. */
  metadata?: { creationTime?: string; lastSignInTime?: string };
}

const authListeners: ((u: MockAuthUser | null) => void)[] = [];
let currentUser: MockAuthUser | null = null;
// Mock mode starts signed in (the app shell drives the real flow on top).
currentUser = makeUser();
// Expose for the config mock's auth.currentUser getter (getCurrentIdToken).
(globalThis as unknown as { __onyMockAuthUser?: typeof currentUser }).__onyMockAuthUser = currentUser;

function makeUser(): MockAuthUser & { getIdToken: (force?: boolean) => Promise<string> } {
  const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
  return {
    uid: MOCK_UID,
    email: MOCK_EMAIL,
    displayName: MOCK_NAME,
    emailVerified: true,
    isAnonymous: false,
    photoURL: null,
    providerData: [{ providerId: "password", uid: MOCK_EMAIL, displayName: MOCK_NAME, email: MOCK_EMAIL }],
    metadata: { creationTime: twoDaysAgo, lastSignInTime: new Date().toISOString() },
    getIdToken: async (_force?: boolean) => "mock-id-token",
  };
}

export async function signInWithEmailAndPassword(_auth: unknown, _email?: string, _pass?: string): Promise<{ user: MockAuthUser }> {
  currentUser = makeUser();
  (globalThis as unknown as { __onyMockAuthUser?: typeof currentUser }).__onyMockAuthUser = currentUser;
  authListeners.forEach((cb) => cb(currentUser));
  return { user: currentUser };
}

export async function createUserWithEmailAndPassword(_auth: unknown, _email?: string, _pass?: string): Promise<{ user: MockAuthUser }> {
  return signInWithEmailAndPassword(_auth);
}

export async function updateProfile(_u: unknown, _p: unknown): Promise<void> { /* no-op */ }
export async function signOut(_auth: unknown): Promise<void> {
  currentUser = null;
  (globalThis as unknown as { __onyMockAuthUser?: typeof currentUser }).__onyMockAuthUser = null;
  authListeners.forEach((cb) => cb(null));
}
export async function sendPasswordResetEmail(_auth: unknown, _email?: string): Promise<void> { /* no-op */ }
export async function updatePassword(_user: unknown, _newPass?: string): Promise<void> { /* no-op */ }
export async function reauthenticateWithCredential(_user: unknown, _cred?: unknown): Promise<void> { /* no-op */ }
export async function deleteUser(_user: unknown): Promise<void> { /* no-op */ }
export async function reauthenticateWithPopup(_user: unknown, _prov?: unknown): Promise<{ user: MockAuthUser }> { return signInWithEmailAndPassword(_user); }
export async function linkWithPopup(_auth: unknown, _prov?: unknown): Promise<{ user: MockAuthUser }> { return signInWithEmailAndPassword(_auth); }
export async function unlink(_user: unknown, _provId?: string): Promise<void> { /* no-op */ }
export type Unsubscribe = () => void;
export function onAuthStateChanged(_auth: unknown, cb: (u: MockAuthUser | null) => void): () => void {
  authListeners.push(cb);
  // Fire asynchronously with the signed-in mock user, like the real SDK.
  window.setTimeout(() => cb(currentUser ?? makeUser()), 60);
  return () => {
    const i = authListeners.indexOf(cb);
    if (i >= 0) authListeners.splice(i, 1);
  };
}
export async function getIdToken(_user?: unknown, _force?: boolean): Promise<string> { return "mock-id-token"; }
export { currentUser as mockCurrentUser };
export const browserLocalPersistence = { type: "LOCAL" as const };
export async function setPersistence(): Promise<void> { /* no-op */ }
export const GoogleAuthProvider = class { addScope(): this { return this; } };
export const EmailAuthProvider = class {
  constructor(public email: string, public password: string) {}
  static credential(email: string, password: string): { email: string; password: string } {
    return { email, password };
  }
};
export async function signInWithPopup(_auth?: unknown, _prov?: unknown): Promise<{ user: MockAuthUser }> { return signInWithEmailAndPassword(_auth); }
export type User = MockAuthUser;
