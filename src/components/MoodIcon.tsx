// ============================================================================
// ONY custom mood icon set — original inline SVG, replaces system emoji in
// Community, My Node, Daily Check-in and the map legend.
//
// Soft rounded orbs with gentle gradients, dot eyes, small mouth, one calm
// colour per mood (matching the Globe legend). No emoji fonts, no third-party
// packs, no copyrighted characters.
//
// Mood colours live in MOOD_COLORS (single config) — the Globe legend and the
// mood glow classes read the same keys.
// ============================================================================

export type OnyMood =
  | "difficult"
  | "low"
  | "okay"
  | "good"
  | "great";

export interface MoodColors {
  orb: [string, string]; // gradient stops [top, bottom]
  glow: string;
  mouth: string;
}

/** Single config: mood -> colours. Kept in one place for the legend + check-in. */
export const MOOD_COLORS: Record<OnyMood, MoodColors> = {
  difficult: {
    orb: ["#7c9cc4", "#54739e"], // quiet storm blue
    glow: "#7c9cc4",
    mouth: "#dbe6f2",
  },
  low: {
    orb: ["#8fb8c9", "#5f8ba0"], // soft rain teal
    glow: "#8fb8c9",
    mouth: "#ddeef5",
  },
  okay: {
    orb: ["#9fd0bd", "#6aa48d"], // calm moss
    glow: "#9fd0bd",
    mouth: "#e2f3ea",
  },
  good: {
    orb: ["#f2c98a", "#d9a45b"], // warm amber
    glow: "#f2c98a",
    mouth: "#fdf1de",
  },
  great: {
    orb: ["#f5b8a3", "#e08a72"], // gentle sunrise coral
    glow: "#f5b8a3",
    mouth: "#fdeae3",
  },
};

export const MOOD_ORDER: OnyMood[] = ["difficult", "low", "okay", "good", "great"];

/**
 * Maps a stored mood label (any language, or the neutral key itself) to the
 * neutral mood key, so display can translate. Legacy English/Malay/Chinese
 * labels stored before the neutral-key migration all resolve.
 */
export function moodKeyFromLabel(label: string | undefined | null): OnyMood {
  const s = (label || "").trim().toLowerCase();
  if (!s) return "okay";
  if (MOOD_ORDER.includes(s as OnyMood)) return s as OnyMood;
  const legacy: Record<string, OnyMood> = {
    "very low": "difficult", low: "low", okay: "okay", good: "good", great: "great",
    // Legacy English display labels
    difficult: "difficult",
    // Malay legacy labels
    "sangat rendah": "difficult", "perasaan sukar": "difficult",
    "perasaan rendah": "low", rendah: "low",
    "perasaan okay": "okay", "sederhana": "okay",
    "perasaan baik": "good", baik: "good",
    "perasaan hebat": "great", hebat: "great",
    // Chinese legacy labels
    "困难的心情": "difficult", "非常低": "difficult", "困难": "difficult",
    "低落的心情": "low", "低落": "low",
    "还好": "okay", "一般": "okay",
    "好心情": "good", "好": "good",
    "很棒的心情": "great", "很棒": "great",
    // Neutral-ish aliases
    calm: "okay", sad: "low", happy: "good",
  };
  return legacy[s] || "okay";
}

/** Display label for a mood key in the app languages. */
export function moodLabelFromKey(key: OnyMood, language: string): string {
  if (language.includes("Melayu")) {
    const map: Record<OnyMood, string> = { difficult: "Sangat rendah", low: "Rendah", okay: "Okay", good: "Baik", great: "Hebat" };
    return map[key];
  }
  if (language.includes("中文")) {
    const map: Record<OnyMood, string> = { difficult: "非常低", low: "低落", okay: "还好", good: "好", great: "很棒" };
    return map[key];
  }
  const map: Record<OnyMood, string> = { difficult: "Very low", low: "Low", okay: "Okay", good: "Good", great: "Great" };
  return map[key];
}

/** Accessible label per mood in the app languages. */
export function moodAriaLabel(mood: OnyMood, language: string): string {
  if (language.includes("Melayu")) {
    const map: Record<OnyMood, string> = {
      difficult: "Perasaan sukar",
      low: "Perasaan rendah",
      okay: "Perasaan okay",
      good: "Perasaan baik",
      great: "Perasaan hebat",
    };
    return map[mood];
  }
  if (language.includes("中文")) {
    const map: Record<OnyMood, string> = {
      difficult: "困难的心情",
      low: "低落的心情",
      okay: "还好",
      good: "好心情",
      great: "很棒的心情",
    };
    return map[mood];
  }
  const map: Record<OnyMood, string> = {
    difficult: "Feeling difficult",
    low: "Feeling low",
    okay: "Feeling okay",
    good: "Feeling good",
    great: "Feeling great",
  };
  return map[mood];
}

export interface MoodIconProps {
  mood: OnyMood;
  /** Pixel size (diameter). Defaults to 28. */
  size?: number;
  /** Subtle glow ring when selected (no animation under reduced motion). */
  selected?: boolean;
  /** Show the soft glow halo behind the orb. */
  glow?: boolean;
  language?: string;
  className?: string;
}

export function MoodIcon({
  mood,
  size = 28,
  selected = false,
  glow = false,
  language = "English",
  className = "",
}: MoodIconProps) {
  // Defensive: mood keys from the database can be missing/unknown (legacy
  // nodes, partial writes). An unmapped key must never crash the tree
  // (Bug 1: blank screen from MOOD_COLORS[undefined].orb) — fall back to the
  // neutral "okay" orb instead.
  const safeMood: OnyMood = MOOD_COLORS[mood as OnyMood] ? (mood as OnyMood) : "okay";
  const c = MOOD_COLORS[safeMood];
  const uid = `mood-${mood}-${size}`;
  const mouthY = safeMood === "great" ? 36 : safeMood === "good" ? 37 : safeMood === "okay" ? 38 : 39;
  const mouthPath =
    safeMood === "great"
      ? "M24 34 Q32 42 40 34" // big smile
      : safeMood === "good"
        ? "M25 35 Q32 40 39 35" // smile
        : safeMood === "okay"
          ? "M26 38 H38" // neutral line
          : mood === "low"
            ? "M26 40 Q32 36 38 40" // gentle frown
            : "M25 41 Q32 35 39 41"; // deeper gentle frown

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`ony-mood-icon ${selected ? "is-selected" : ""} ${glow ? "has-glow" : ""} ${className}`}
      role="img"
      aria-label={moodAriaLabel(safeMood, language)}
    >
      <defs>
        <radialGradient id={`${uid}_g`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={c.orb[0]} />
          <stop offset="100%" stopColor={c.orb[1]} />
        </radialGradient>
      </defs>
      {glow && (
        <circle cx="32" cy="32" r="29" fill={c.glow} opacity={selected ? 0.28 : 0.14} />
      )}
      {/* orb */}
      <circle
        cx="32"
        cy="32"
        r={selected ? 24 : 22}
        fill={`url(#${uid}_g)`}
        stroke="color-mix(in srgb, var(--theme-text-primary) 18%, transparent)"
        strokeWidth="1.5"
        className={selected ? "mood-orb selected" : "mood-orb"}
        style={{ transformOrigin: "32px 32px" }}
      />
      {/* closed-eyes for difficult/low, dot eyes otherwise */}
      {safeMood === "difficult" || safeMood === "low" ? (
        <g stroke={c.mouth} strokeWidth="2.6" strokeLinecap="round">
          <path d="M22 27 Q25 25 28 27" />
          <path d="M36 27 Q39 25 42 27" />
        </g>
      ) : (
        <g fill={c.mouth}>
          <circle cx="24.5" cy="27" r="2.8" />
          <circle cx="39.5" cy="27" r="2.8" />
        </g>
      )}
      {/* small blush marks for good/great */}
      {(safeMood === "good" || safeMood === "great") && (
        <g fill={c.mouth} opacity="0.5">
          <ellipse cx="17" cy="33" rx="4" ry="2.6" />
          <ellipse cx="47" cy="33" rx="4" ry="2.6" />
        </g>
      )}
      <path
        d={mouthPath}
        stroke={c.mouth}
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
        transform={`translate(0 ${mouthY - 36})`}
      />
    </svg>
  );
}

export default MoodIcon;
