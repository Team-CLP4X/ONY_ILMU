// ============================================================================
// COMMUNITY GARDEN DIORAMA — SCENE CONFIG
// Single source of truth for the interactive island scene. Adding or moving a
// room only requires editing this file.
//
// Positions are percentages of the SCENE canvas (which is taller than the
// viewport; the camera pans vertically). x = horizontal centre of the object,
// y = vertical centre of the object's ground line.
//
// imagePath: when real WebP art is supplied (public/community/<name>.webp),
// set it here and the renderer uses it instead of the placeholder SVG — no
// code changes needed. Keep transparent backgrounds; see
// docs/COMMUNITY_ART_SPEC.md for exact sizes and positions.
// ============================================================================

export type SceneRoomId =
  | "latest"
  | "warm-chats"
  | "study"
  | "shared-stories"
  | "work"
  | "late-nights"
  | "small-wins";

/** Category value used in post documents (post.category) per room. */
export type SceneCategory =
  | "All"
  | "General"
  | "Study"
  | "Relationships"
  | "Work"
  | "Self-care"
  | "Motivation";

export interface SceneRoomConfig {
  id: SceneRoomId;
  /** post.category value this room filters on. */
  category: SceneCategory;
  /**
   * Landmark art kind — matches LandmarkArt kinds in
   * src/components/community/Landmark.tsx for the placeholder SVG.
   */
  artKind:
    | "notice-board"
    | "campfire"
    | "library"
    | "garden-bench"
    | "desk-lamp"
    | "moon-tower"
    | "flower-pond";
  /** Image file for the real art drop-in (null = placeholder SVG art). */
  imagePath: string | null;
  /** Natural pixel size of the supplied WebP (for width/height attrs). */
  imageWidth?: number;
  imageHeight?: number;
  /** Position: horizontal centre in % of scene width. */
  xPercent: number;
  /** Position: vertical ground-line in % of scene height. */
  yPercent: number;
  /** Object width in % of scene width (art scaling). */
  widthPercent: number;
  /** Warm glow colour (CSS color) used by the activity halo. */
  glowColor: string;
  /** Depth layer: lower z renders behind (sky < island < foreground). */
  zLayer: 1 | 2 | 3;
}

// ITEM 6: compact island. Scene is 360x560 units (aspect-ratio canvas); with
// the 390px viewport that is ~610px tall, all 7 rooms reachable with a short
// scroll and 6 visible without one.
export const SCENE_HEIGHT_FACTOR = 0.85;

export const SCENE_ROOMS: SceneRoomConfig[] = [
  {
    id: "latest",
    category: "All",
    artKind: "notice-board",
    imagePath: null,
    xPercent: 26,
    yPercent: 15,
    widthPercent: 17,
    glowColor: "var(--theme-companion-glow)",
    zLayer: 2,
  },
  {
    id: "warm-chats",
    category: "General",
    artKind: "campfire",
    imagePath: null,
    xPercent: 78,
    yPercent: 15,
    widthPercent: 17,
    glowColor: "var(--theme-accent)",
    zLayer: 2,
  },
  {
    id: "study",
    category: "Study",
    artKind: "library",
    imagePath: null,
    xPercent: 26,
    yPercent: 43,
    widthPercent: 16,
    glowColor: "var(--theme-primary)",
    zLayer: 2,
  },
  {
    id: "shared-stories",
    category: "Relationships",
    artKind: "garden-bench",
    imagePath: null,
    xPercent: 50,
    yPercent: 43,
    widthPercent: 17,
    glowColor: "var(--theme-primary)",
    zLayer: 2,
  },
  {
    id: "work",
    category: "Work",
    artKind: "desk-lamp",
    imagePath: null,
    xPercent: 74,
    yPercent: 43,
    widthPercent: 21,
    glowColor: "var(--theme-companion-glow-secondary)",
    zLayer: 2,
  },
  {
    id: "late-nights",
    category: "Self-care",
    artKind: "moon-tower",
    imagePath: null,
    xPercent: 26,
    yPercent: 71,
    widthPercent: 17,
    glowColor: "var(--theme-companion-glow)",
    zLayer: 2,
  },
  {
    id: "small-wins",
    category: "Motivation",
    artKind: "flower-pond",
    imagePath: null,
    xPercent: 74,
    yPercent: 71,
    widthPercent: 22,
    glowColor: "var(--theme-accent)",
    zLayer: 2,
  },
];

/** ONY mascot placement (percent of scene canvas). */
export const MASCOT_POSITION = { xPercent: 50, yPercent: 61 };

/** Parallax factors per depth layer (CSS transform multipliers). */
export const PARALLAX_LAYERS = {
  sky: 0.12,
  island: 0.28,
  foreground: 0.45,
} as const;

/** Night tint is the default mood; day tint between 7:00–19:00 local. */
export function isLocalDaytime(now: Date = new Date()): boolean {
  const h = now.getHours();
  return h >= 7 && h < 19;
}

// Hotspot label i18n keys are derived via getLandmarkTitle/getLandmarkSubtitle
// (existing i18n approach) — no new keys needed for room names/descriptions.
