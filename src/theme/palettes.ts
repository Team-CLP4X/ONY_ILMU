/**
 * ONY Central Theme System - Color Palettes & Semantic Tokens
 *
 * Single source of truth for every color theme across:
 * - App surfaces, cards, typography, borders & bottom navigation
 * - Color theme picker swatches (both Settings & Onboarding)
 * - Companion avatar ambient glow & Garden sky/aurora
 * - 3D MapLibre Globe & 2D Fallback World Map
 *
 * Each theme maintains a consistent hue family between Light and Dark modes:
 * - Ocean / Sea: Teal -> Aqua Blue (#0f766e / #2dd4bf)
 * - Sunset: Warm Amber/Orange -> Rose (#c84624 / #fb923c + #e11d48 / #fb7185)
 * - Forest / Nature: Botanical Sage & Moss Green (#3f7347 / #7cc485)
 * - Lavender: Soft Violet (#7342e8 / #b79cf7)
 * - Warm Peach: Soft Apricot / Peach with gentle coral accent (#be4e3b / #f7a78a)
 * - Minimal / Neutral: Warm Grey & Off-White (#524e4a / #d6d3ce)
 *
 * All foreground/background pairs meet WCAG AA contrast (>= 4.5:1 text, >= 3:1 UI/globe).
 */

export type ThemeId = "peach" | "ocean" | "sunset" | "forest" | "lavender" | "neutral";
export type ThemeMode = "light" | "dark" | "system";

export interface SemanticThemeTokens {
  // Backgrounds & Surfaces
  background: string;
  shellBackground: string;
  surface: string;
  surfaceElevated: string;
  surfaceSoft: string;

  // Primaries & Accents
  primary: string;
  primaryDark: string;
  onPrimary: string;
  accent: string;

  // Theme Preview Gradient & Companion Glow (single source of truth)
  gradientStart: string;
  gradientEnd: string;
  companionGlow: string;
  companionGlowSecondary: string;

  // Typography
  textPrimary: string;
  textSecondary: string;
  textMuted: string;

  // Borders & Dividers
  border: string;
  borderSubtle: string;

  // Navigation & Headers
  headerBg: string;
  headerBorder: string;
  navBarBg: string;
  navBarBorder: string;
  navBarActive: string;
  navBarInactive: string;

  // Icon Containers
  iconContainerBg: string;
  iconColor: string;

  // Interactive Inputs
  inputBg: string;
  inputBorder: string;
  inputPlaceholder: string;

  // Chat Bubbles
  chatUserBg: string;
  chatUserText: string;
  chatOnyBg: string;
  chatOnyText: string;

  // Status & Feedback
  success: string;
  warning: string;
  error: string;

  // Ambient Environment Glow
  envGradient: string;

  // 3D Globe & 2D World Map Cartography Tokens
  globeOcean: string;
  globeLand: string;
  globeCoast: string;
  globeBorder: string;
  globeStateBorder: string;
  globeLabel: string;
  globeLabelHalo: string;

  // Memory Vault & Digital Journal Paper Surfaces
  journalStageBg: string;
  journalPaper: string;
  journalPaperAlt: string;
  journalPaperEdge1: string;
  journalPaperEdge2: string;
  journalPaperEdge3: string;
  journalPaperEdge4: string;
  journalPaperCurl: string;
  journalInk: string;
  journalInkMuted: string;
  journalPlaceholder: string;
  journalRule: string;
  journalGutter: string;
  shelfPlank: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  label: string;
  description: string;
  note: string;
  accentHex: string;
  previewHex: string;
  light: SemanticThemeTokens;
  dark: SemanticThemeTokens;
}

export const THEME_DEFINITIONS: Record<ThemeId, ThemeDefinition> = {
  // =========================================================================
  // 1. OCEAN / SEA (Teal to aqua blue)
  // =========================================================================
  ocean: {
    id: "ocean",
    name: "Ocean / Sea",
    label: "Ocean / Sea",
    description: "Clear teal to aqua sea tones",
    note: "Clear and steady",
    accentHex: "#0891b2",
    previewHex: "#0f766e",
    light: {
      background: "#eff9fa",
      shellBackground: "#d8eef2",
      surface: "#ffffff",
      surfaceElevated: "#e0f3f5",
      surfaceSoft: "#ccebee",
      primary: "#0f766e",
      primaryDark: "#0b5c56",
      onPrimary: "#ffffff",
      accent: "#0891b2",
      gradientStart: "#2dd4bf",
      gradientEnd: "#0284c7",
      companionGlow: "#2dd4bf",
      companionGlowSecondary: "#38bdf8",
      textPrimary: "#0c2b2e",
      textSecondary: "#345c60",
      textMuted: "#517577",
      border: "#bfe0e4",
      borderSubtle: "#dcf0f2",
      headerBg: "rgba(239, 249, 250, 0.94)",
      headerBorder: "#bfe0e4",
      navBarBg: "rgba(248, 253, 253, 0.96)",
      navBarBorder: "#bfe0e4",
      navBarActive: "#0f766e",
      navBarInactive: "#3d6266",
      iconContainerBg: "rgba(15, 118, 110, 0.12)",
      iconColor: "#0f766e",
      inputBg: "#ffffff",
      inputBorder: "#b8dce0",
      inputPlaceholder: "#638a8e",
      chatUserBg: "#0f766e",
      chatUserText: "#ffffff",
      chatOnyBg: "#e0f3f5",
      chatOnyText: "#0c2b2e",
      success: "#15803d",
      warning: "#b45309",
      error: "#b91c1c",
      envGradient: "linear-gradient(175deg, #d7f3f4, #eff9fa 52%, #d8eef7)",
      globeOcean: "#cbeaf2",
      globeLand: "#f5fbfc",
      globeCoast: "#4b8c98",
      globeBorder: "#2b6b76",
      globeStateBorder: "#4e8994",
      globeLabel: "#0a2d33",
      globeLabelHalo: "rgba(245, 251, 252, 0.92)",
      journalStageBg: "radial-gradient(circle at 50% 25%, #f5fbfc 0%, #d4eaee 100%)",
      journalPaper: "#fdfbf7",
      journalPaperAlt: "#f1f8f9",
      journalPaperEdge1: "#e7e2d8",
      journalPaperEdge2: "#ddd7cd",
      journalPaperEdge3: "#d3ccc0",
      journalPaperEdge4: "#c8c0b3",
      journalPaperCurl: "#e3ddd2",
      journalInk: "#113034",
      journalInkMuted: "#3b6064",
      journalPlaceholder: "#5a7f83",
      journalRule: "rgba(15, 118, 110, 0.13)",
      journalGutter: "rgba(12, 43, 46, 0.08)",
      shelfPlank: "linear-gradient(180deg, #dfd3c3, #cbbba7)",
    },
    dark: {
      background: "#071618",
      shellBackground: "#030c0d",
      surface: "#0e2326",
      surfaceElevated: "#153136",
      surfaceSoft: "rgba(45, 212, 191, 0.14)",
      primary: "#2dd4bf",
      primaryDark: "#14b8a6",
      onPrimary: "#042f2e",
      accent: "#22d3ee",
      gradientStart: "#14b8a6",
      gradientEnd: "#0284c7",
      companionGlow: "#2dd4bf",
      companionGlowSecondary: "#22d3ee",
      textPrimary: "#ecfeff",
      textSecondary: "#9ad3d8",
      textMuted: "#6da9ae",
      border: "rgba(45, 212, 191, 0.22)",
      borderSubtle: "rgba(45, 212, 191, 0.12)",
      headerBg: "rgba(7, 22, 24, 0.95)",
      headerBorder: "rgba(45, 212, 191, 0.20)",
      navBarBg: "rgba(12, 30, 33, 0.97)",
      navBarBorder: "rgba(45, 212, 191, 0.20)",
      navBarActive: "#2dd4bf",
      navBarInactive: "#8ec3c8",
      iconContainerBg: "rgba(45, 212, 191, 0.16)",
      iconColor: "#2dd4bf",
      inputBg: "#112a2e",
      inputBorder: "rgba(45, 212, 191, 0.26)",
      inputPlaceholder: "#7bb3b8",
      chatUserBg: "#14b8a6",
      chatUserText: "#042f2e",
      chatOnyBg: "#153136",
      chatOnyText: "#ecfeff",
      success: "#4ade80",
      warning: "#fbbf24",
      error: "#f87171",
      envGradient: "linear-gradient(175deg, #0b2429, #071618 58%, #040d0f)",
      globeOcean: "#082126",
      globeLand: "#173c44",
      globeCoast: "#2dd4bf",
      globeBorder: "#4fd1c5",
      globeStateBorder: "#38b2ac",
      globeLabel: "#ecfeff",
      globeLabelHalo: "rgba(7, 22, 24, 0.92)",
      journalStageBg: "radial-gradient(circle at 50% 25%, #0d2226 0%, #050f11 100%)",
      journalPaper: "#0f2225",
      journalPaperAlt: "#142c30",
      journalPaperEdge1: "#19353a",
      journalPaperEdge2: "#142c30",
      journalPaperEdge3: "#0f2225",
      journalPaperEdge4: "#0a181a",
      journalPaperCurl: "#1e3f45",
      journalInk: "#ecfbfc",
      journalInkMuted: "#98cdd2",
      journalPlaceholder: "#79b0b5",
      journalRule: "rgba(45, 212, 191, 0.12)",
      journalGutter: "rgba(0, 0, 0, 0.38)",
      shelfPlank: "linear-gradient(180deg, #173338, #0e2326)",
    },
  },

  // =========================================================================
  // 2. SUNSET (Warm amber/orange to rose sunset gradient)
  // =========================================================================
  sunset: {
    id: "sunset",
    name: "Sunset",
    label: "Sunset",
    description: "Warm amber and orange fading into sunset rose",
    note: "Amber to rose glow",
    accentHex: "#e11d48",
    previewHex: "#c84624",
    light: {
      background: "#fff7f2",
      shellBackground: "#f8e3d9",
      surface: "#ffffff",
      surfaceElevated: "#ffece2",
      surfaceSoft: "#fdd9c9",
      primary: "#c84624",
      primaryDark: "#a83619",
      onPrimary: "#ffffff",
      accent: "#e11d48",
      gradientStart: "#f59e0b",
      gradientEnd: "#e11d48",
      companionGlow: "#f59e0b",
      companionGlowSecondary: "#fb7185",
      textPrimary: "#381810",
      textSecondary: "#704237",
      textMuted: "#926155",
      border: "#f0d0c2",
      borderSubtle: "#fae6dd",
      headerBg: "rgba(255, 247, 242, 0.94)",
      headerBorder: "#f0d0c2",
      navBarBg: "rgba(255, 251, 248, 0.96)",
      navBarBorder: "#f0d0c2",
      navBarActive: "#b83b1d",
      navBarInactive: "#6d463c",
      iconContainerBg: "rgba(200, 70, 36, 0.12)",
      iconColor: "#c84624",
      inputBg: "#ffffff",
      inputBorder: "#ebc8b9",
      inputPlaceholder: "#9b6c60",
      chatUserBg: "#c84624",
      chatUserText: "#ffffff",
      chatOnyBg: "#ffece2",
      chatOnyText: "#381810",
      success: "#15803d",
      warning: "#b45309",
      error: "#b91c1c",
      envGradient: "linear-gradient(165deg, #fff1db, #ffe6dc 52%, #fdd4dc)",
      globeOcean: "#f9dfd5",
      globeLand: "#fffaf7",
      globeCoast: "#b85c48",
      globeBorder: "#8c4333",
      globeStateBorder: "#ad604e",
      globeLabel: "#381810",
      globeLabelHalo: "rgba(255, 250, 247, 0.92)",
      journalStageBg: "radial-gradient(circle at 50% 25%, #fff8f3 0%, #f3ddd3 100%)",
      journalPaper: "#fdfbf7",
      journalPaperAlt: "#fcf3ee",
      journalPaperEdge1: "#ede0d6",
      journalPaperEdge2: "#e4d4c8",
      journalPaperEdge3: "#dac8ba",
      journalPaperEdge4: "#cfbbac",
      journalPaperCurl: "#ebddd2",
      journalInk: "#361912",
      journalInkMuted: "#70453b",
      journalPlaceholder: "#8c5f54",
      journalRule: "rgba(200, 70, 36, 0.12)",
      journalGutter: "rgba(56, 24, 16, 0.08)",
      shelfPlank: "linear-gradient(180deg, #e7d2c3, #d4baa8)",
    },
    dark: {
      background: "#1a0d0f",
      shellBackground: "#100709",
      surface: "#271518",
      surfaceElevated: "#361e22",
      surfaceSoft: "rgba(251, 146, 60, 0.14)",
      primary: "#fb923c",
      primaryDark: "#ea580c",
      onPrimary: "#331105",
      accent: "#fb7185",
      gradientStart: "#f59e0b",
      gradientEnd: "#e11d48",
      companionGlow: "#f59e0b",
      companionGlowSecondary: "#fb7185",
      textPrimary: "#fff5f0",
      textSecondary: "#dfb6ab",
      textMuted: "#b0867c",
      border: "rgba(251, 146, 60, 0.22)",
      borderSubtle: "rgba(251, 146, 60, 0.12)",
      headerBg: "rgba(26, 13, 15, 0.95)",
      headerBorder: "rgba(251, 146, 60, 0.20)",
      navBarBg: "rgba(35, 19, 22, 0.97)",
      navBarBorder: "rgba(251, 146, 60, 0.20)",
      navBarActive: "#fb923c",
      navBarInactive: "#cca095",
      iconContainerBg: "rgba(251, 146, 60, 0.16)",
      iconColor: "#fb923c",
      inputBg: "#2c181b",
      inputBorder: "rgba(251, 146, 60, 0.26)",
      inputPlaceholder: "#b58b80",
      chatUserBg: "#fb923c",
      chatUserText: "#331105",
      chatOnyBg: "#361e22",
      chatOnyText: "#fff5f0",
      success: "#4ade80",
      warning: "#fbbf24",
      error: "#f87171",
      envGradient: "linear-gradient(165deg, #2b1613, #1a0d0f 58%, #13070b)",
      globeOcean: "#241015",
      globeLand: "#3d1f25",
      globeCoast: "#fb923c",
      globeBorder: "#f59e0b",
      globeStateBorder: "#fb7185",
      globeLabel: "#fff5f0",
      globeLabelHalo: "rgba(26, 13, 15, 0.92)",
      journalStageBg: "radial-gradient(circle at 50% 25%, #271316 0%, #12080a 100%)",
      journalPaper: "#231215",
      journalPaperAlt: "#2d181c",
      journalPaperEdge1: "#371e23",
      journalPaperEdge2: "#2f191d",
      journalPaperEdge3: "#261417",
      journalPaperEdge4: "#1d0f11",
      journalPaperCurl: "#3d2227",
      journalInk: "#fff3ee",
      journalInkMuted: "#d8b0a6",
      journalPlaceholder: "#b68e84",
      journalRule: "rgba(251, 146, 60, 0.12)",
      journalGutter: "rgba(0, 0, 0, 0.38)",
      shelfPlank: "linear-gradient(180deg, #3a2024, #271518)",
    },
  },

  // =========================================================================
  // 3. FOREST / NATURE (Botanical sage & moss green)
  // =========================================================================
  forest: {
    id: "forest",
    name: "Forest / Nature",
    label: "Forest / Nature",
    description: "Grounded botanical sage and moss green",
    note: "Grounded and calm",
    accentHex: "#65a30d",
    previewHex: "#3f7347",
    light: {
      background: "#f4f8f2",
      shellBackground: "#dfead9",
      surface: "#ffffff",
      surfaceElevated: "#e6efe2",
      surfaceSoft: "#d4e5cd",
      primary: "#3f7347",
      primaryDark: "#2f5c37",
      onPrimary: "#ffffff",
      accent: "#65a30d",
      gradientStart: "#a3c995",
      gradientEnd: "#3f7347",
      companionGlow: "#84cc16",
      companionGlowSecondary: "#4d7c4f",
      textPrimary: "#1a2b1d",
      textSecondary: "#445c47",
      textMuted: "#607863",
      border: "#cbe0c6",
      borderSubtle: "#e2eedd",
      headerBg: "rgba(244, 248, 242, 0.94)",
      headerBorder: "#cbe0c6",
      navBarBg: "rgba(250, 253, 249, 0.96)",
      navBarBorder: "#cbe0c6",
      navBarActive: "#2f5c37",
      navBarInactive: "#4b634e",
      iconContainerBg: "rgba(63, 115, 71, 0.12)",
      iconColor: "#3f7347",
      inputBg: "#ffffff",
      inputBorder: "#c5dac0",
      inputPlaceholder: "#6c856f",
      chatUserBg: "#3f7347",
      chatUserText: "#ffffff",
      chatOnyBg: "#e6efe2",
      chatOnyText: "#1a2b1d",
      success: "#15803d",
      warning: "#b45309",
      error: "#b91c1c",
      envGradient: "linear-gradient(175deg, #e1eedb, #f4f8f2 55%, #d6e7d0)",
      globeOcean: "#d7e8cf",
      globeLand: "#f8fbf6",
      globeCoast: "#5c8562",
      globeBorder: "#416346",
      globeStateBorder: "#5d8263",
      globeLabel: "#172a1a",
      globeLabelHalo: "rgba(248, 251, 246, 0.92)",
      journalStageBg: "radial-gradient(circle at 50% 25%, #f7fbf5 0%, #dce7d7 100%)",
      journalPaper: "#fdfbf7",
      journalPaperAlt: "#f3f7f1",
      journalPaperEdge1: "#e7e3d9",
      journalPaperEdge2: "#ded9ce",
      journalPaperEdge3: "#d4cec2",
      journalPaperEdge4: "#cac3b6",
      journalPaperCurl: "#e4dfd4",
      journalInk: "#1d2e20",
      journalInkMuted: "#48604b",
      journalPlaceholder: "#637b66",
      journalRule: "rgba(63, 115, 71, 0.13)",
      journalGutter: "rgba(26, 43, 29, 0.08)",
      shelfPlank: "linear-gradient(180deg, #e1d5c3, #cfbfa9)",
    },
    dark: {
      background: "#0b140d",
      shellBackground: "#060b07",
      surface: "#142117",
      surfaceElevated: "#1d2e21",
      surfaceSoft: "rgba(124, 196, 133, 0.14)",
      primary: "#7cc485",
      primaryDark: "#5ca966",
      onPrimary: "#0a2410",
      accent: "#a3e635",
      gradientStart: "#65a30d",
      gradientEnd: "#3f7347",
      companionGlow: "#7cc485",
      companionGlowSecondary: "#a3e635",
      textPrimary: "#f1f8f2",
      textSecondary: "#aac7ae",
      textMuted: "#7b9b80",
      border: "rgba(124, 196, 133, 0.22)",
      borderSubtle: "rgba(124, 196, 133, 0.12)",
      headerBg: "rgba(11, 20, 13, 0.95)",
      headerBorder: "rgba(124, 196, 133, 0.20)",
      navBarBg: "rgba(17, 29, 20, 0.97)",
      navBarBorder: "rgba(124, 196, 133, 0.20)",
      navBarActive: "#7cc485",
      navBarInactive: "#96b69a",
      iconContainerBg: "rgba(124, 196, 133, 0.16)",
      iconColor: "#7cc485",
      inputBg: "#17261a",
      inputBorder: "rgba(124, 196, 133, 0.26)",
      inputPlaceholder: "#86a78b",
      chatUserBg: "#4d9358",
      chatUserText: "#051908",
      chatOnyBg: "#1d2e21",
      chatOnyText: "#f1f8f2",
      success: "#4ade80",
      warning: "#fbbf24",
      error: "#f87171",
      envGradient: "linear-gradient(175deg, #132417, #0b140d 58%, #070d08)",
      globeOcean: "#0f1f14",
      globeLand: "#203726",
      globeCoast: "#6ab373",
      globeBorder: "#7cc485",
      globeStateBorder: "#5b9e64",
      globeLabel: "#f1f8f2",
      globeLabelHalo: "rgba(11, 20, 13, 0.92)",
      journalStageBg: "radial-gradient(circle at 50% 25%, #112015 0%, #070e09 100%)",
      journalPaper: "#121f15",
      journalPaperAlt: "#18281c",
      journalPaperEdge1: "#1d3122",
      journalPaperEdge2: "#17281c",
      journalPaperEdge3: "#121f15",
      journalPaperEdge4: "#0c150e",
      journalPaperCurl: "#223928",
      journalInk: "#eef7f0",
      journalInkMuted: "#a4c2a8",
      journalPlaceholder: "#84a489",
      journalRule: "rgba(124, 196, 133, 0.12)",
      journalGutter: "rgba(0, 0, 0, 0.38)",
      shelfPlank: "linear-gradient(180deg, #1f3323, #142117)",
    },
  },

  // =========================================================================
  // 4. LAVENDER (Soft violet)
  // =========================================================================
  lavender: {
    id: "lavender",
    name: "Lavender",
    label: "Lavender",
    description: "Quiet and gentle soft violet",
    note: "Quiet and gentle",
    accentHex: "#a78bfa",
    previewHex: "#7342e8",
    light: {
      background: "#f9f6fe",
      shellBackground: "#ece3f7",
      surface: "#ffffff",
      surfaceElevated: "#efe8fa",
      surfaceSoft: "#e2d4f5",
      primary: "#7342e8",
      primaryDark: "#5b2fd4",
      onPrimary: "#ffffff",
      accent: "#a78bfa",
      gradientStart: "#c4b5fd",
      gradientEnd: "#7342e8",
      companionGlow: "#a78bfa",
      companionGlowSecondary: "#c4b5fd",
      textPrimary: "#241736",
      textSecondary: "#594773",
      textMuted: "#756391",
      border: "#dfd4ef",
      borderSubtle: "#efe9f8",
      headerBg: "rgba(249, 246, 254, 0.94)",
      headerBorder: "#dfd4ef",
      navBarBg: "rgba(252, 250, 255, 0.96)",
      navBarBorder: "#dfd4ef",
      navBarActive: "#5b2fd4",
      navBarInactive: "#5d4c75",
      iconContainerBg: "rgba(115, 66, 232, 0.12)",
      iconColor: "#7342e8",
      inputBg: "#ffffff",
      inputBorder: "#d8cce9",
      inputPlaceholder: "#8674a1",
      chatUserBg: "#7342e8",
      chatUserText: "#ffffff",
      chatOnyBg: "#efe8fa",
      chatOnyText: "#241736",
      success: "#15803d",
      warning: "#b45309",
      error: "#b91c1c",
      envGradient: "linear-gradient(175deg, #ebe0fa, #f9f6fe 55%, #e5d8f6)",
      globeOcean: "#e3d9f7",
      globeLand: "#fbf9fe",
      globeCoast: "#7862b5",
      globeBorder: "#594494",
      globeStateBorder: "#7762b0",
      globeLabel: "#241736",
      globeLabelHalo: "rgba(251, 249, 254, 0.92)",
      journalStageBg: "radial-gradient(circle at 50% 25%, #fbf9fd 0%, #e6dcf3 100%)",
      journalPaper: "#fdfbf7",
      journalPaperAlt: "#f6f2fb",
      journalPaperEdge1: "#e9e2ee",
      journalPaperEdge2: "#e0d7e6",
      journalPaperEdge3: "#d5ccdd",
      journalPaperEdge4: "#cbc0d4",
      journalPaperCurl: "#e6deec",
      journalInk: "#271b36",
      journalInkMuted: "#5c4a75",
      journalPlaceholder: "#776591",
      journalRule: "rgba(115, 66, 232, 0.12)",
      journalGutter: "rgba(36, 23, 54, 0.08)",
      shelfPlank: "linear-gradient(180deg, #e2d5e8, #cfc0d8)",
    },
    dark: {
      background: "#120c1c",
      shellBackground: "#0a0610",
      surface: "#1d142c",
      surfaceElevated: "#281d3b",
      surfaceSoft: "rgba(183, 156, 247, 0.14)",
      primary: "#b79cf7",
      primaryDark: "#9674ea",
      onPrimary: "#1e0f38",
      accent: "#c4b5fd",
      gradientStart: "#8b5cf6",
      gradientEnd: "#5b21b6",
      companionGlow: "#a78bfa",
      companionGlowSecondary: "#c4b5fd",
      textPrimary: "#f7f2ff",
      textSecondary: "#c3b2de",
      textMuted: "#9582b5",
      border: "rgba(183, 156, 247, 0.22)",
      borderSubtle: "rgba(183, 156, 247, 0.12)",
      headerBg: "rgba(18, 12, 28, 0.95)",
      headerBorder: "rgba(183, 156, 247, 0.20)",
      navBarBg: "rgba(25, 17, 38, 0.97)",
      navBarBorder: "rgba(183, 156, 247, 0.20)",
      navBarActive: "#c4b5fd",
      navBarInactive: "#a895c7",
      iconContainerBg: "rgba(183, 156, 247, 0.16)",
      iconColor: "#b79cf7",
      inputBg: "#221834",
      inputBorder: "rgba(183, 156, 247, 0.26)",
      inputPlaceholder: "#9b88ba",
      chatUserBg: "#7c3aed",
      chatUserText: "#ffffff",
      chatOnyBg: "#281d3b",
      chatOnyText: "#f7f2ff",
      success: "#4ade80",
      warning: "#fbbf24",
      error: "#f87171",
      envGradient: "linear-gradient(175deg, #211334, #120c1c 58%, #0c0713)",
      globeOcean: "#181029",
      globeLand: "#2d2047",
      globeCoast: "#a78bfa",
      globeBorder: "#b79cf7",
      globeStateBorder: "#9575e6",
      globeLabel: "#f7f2ff",
      globeLabelHalo: "rgba(18, 12, 28, 0.92)",
      journalStageBg: "radial-gradient(circle at 50% 25%, #1c122c 0%, #0d0716 100%)",
      journalPaper: "#1a1227",
      journalPaperAlt: "#231834",
      journalPaperEdge1: "#2c1e41",
      journalPaperEdge2: "#251937",
      journalPaperEdge3: "#1e142d",
      journalPaperEdge4: "#170f22",
      journalPaperCurl: "#312248",
      journalInk: "#f7f2ff",
      journalInkMuted: "#c0afd9",
      journalPlaceholder: "#9e8cb9",
      journalRule: "rgba(196, 181, 253, 0.12)",
      journalGutter: "rgba(0, 0, 0, 0.38)",
      shelfPlank: "linear-gradient(180deg, #2d1f42, #1d142c)",
    },
  },

  // =========================================================================
  // 5. WARM PEACH (Soft apricot/peach with gentle coral accent)
  // =========================================================================
  peach: {
    id: "peach",
    name: "Warm Peach",
    label: "Warm Peach",
    description: "Soft warm apricot and gentle coral",
    note: "Familiar ONY warmth",
    accentHex: "#f4977a",
    previewHex: "#be4e3b",
    light: {
      background: "#fffaf5",
      shellBackground: "#f6ebe0",
      surface: "#ffffff",
      surfaceElevated: "#fff0e3",
      surfaceSoft: "#fde1cc",
      primary: "#be4e3b",
      primaryDark: "#a03f2e",
      onPrimary: "#ffffff",
      accent: "#f4977a",
      gradientStart: "#fed7aa",
      gradientEnd: "#f4977a",
      companionGlow: "#f4977a",
      companionGlowSecondary: "#fed7aa",
      textPrimary: "#33211b",
      textSecondary: "#6b4f45",
      textMuted: "#8d6e63",
      border: "#ecdcd0",
      borderSubtle: "#f8ede4",
      headerBg: "rgba(255, 250, 245, 0.94)",
      headerBorder: "#ecdcd0",
      navBarBg: "rgba(255, 252, 249, 0.96)",
      navBarBorder: "#ecdcd0",
      navBarActive: "#a6402f",
      navBarInactive: "#695047",
      iconContainerBg: "rgba(190, 78, 59, 0.12)",
      iconColor: "#be4e3b",
      inputBg: "#ffffff",
      inputBorder: "#e7d4c6",
      inputPlaceholder: "#96786d",
      chatUserBg: "#be4e3b",
      chatUserText: "#ffffff",
      chatOnyBg: "#fff0e3",
      chatOnyText: "#33211b",
      success: "#15803d",
      warning: "#b45309",
      error: "#b91c1c",
      envGradient: "radial-gradient(circle at 85% 20%, rgba(254, 215, 170, 0.45), transparent 42%), linear-gradient(175deg, #fffaf5, #ffefe2)",
      globeOcean: "#fce4d2",
      globeLand: "#fffcf8",
      globeCoast: "#b87462",
      globeBorder: "#965444",
      globeStateBorder: "#b07060",
      globeLabel: "#33211b",
      globeLabelHalo: "rgba(255, 252, 248, 0.92)",
      journalStageBg: "radial-gradient(circle at 50% 25%, #fefcf9 0%, #ede3d7 100%)",
      journalPaper: "#fdfbf7",
      journalPaperAlt: "#faf4ec",
      journalPaperEdge1: "#ede1d4",
      journalPaperEdge2: "#e5d8c8",
      journalPaperEdge3: "#ddcebc",
      journalPaperEdge4: "#d4c3b0",
      journalPaperCurl: "#ece1d2",
      journalInk: "#2f201a",
      journalInkMuted: "#6a4f45",
      journalPlaceholder: "#866a5f",
      journalRule: "rgba(190, 118, 92, 0.12)",
      journalGutter: "rgba(51, 33, 27, 0.08)",
      shelfPlank: "linear-gradient(180deg, #e7d7c6, #d6c3af)",
    },
    dark: {
      background: "#19110d",
      shellBackground: "#0f0906",
      surface: "#261a14",
      surfaceElevated: "#34241c",
      surfaceSoft: "rgba(247, 167, 138, 0.14)",
      primary: "#f7a78a",
      primaryDark: "#e38464",
      onPrimary: "#38150b",
      accent: "#fbc4ab",
      gradientStart: "#fed7aa",
      gradientEnd: "#e38464",
      companionGlow: "#f7a78a",
      companionGlowSecondary: "#fbc4ab",
      textPrimary: "#fff6f0",
      textSecondary: "#d4b7aa",
      textMuted: "#a6887b",
      border: "rgba(247, 167, 138, 0.22)",
      borderSubtle: "rgba(247, 167, 138, 0.12)",
      headerBg: "rgba(25, 17, 13, 0.95)",
      headerBorder: "rgba(247, 167, 138, 0.20)",
      navBarBg: "rgba(33, 22, 17, 0.97)",
      navBarBorder: "rgba(247, 167, 138, 0.20)",
      navBarActive: "#f7a78a",
      navBarInactive: "#bda093",
      iconContainerBg: "rgba(247, 167, 138, 0.16)",
      iconColor: "#f7a78a",
      inputBg: "#2c1e17",
      inputBorder: "rgba(247, 167, 138, 0.26)",
      inputPlaceholder: "#ad8e80",
      chatUserBg: "#f7a78a",
      chatUserText: "#38150b",
      chatOnyBg: "#34241c",
      chatOnyText: "#fff6f0",
      success: "#4ade80",
      warning: "#fbbf24",
      error: "#f87171",
      envGradient: "linear-gradient(175deg, #271912, #19110d 58%, #100a07)",
      globeOcean: "#241611",
      globeLand: "#3b261d",
      globeCoast: "#e39579",
      globeBorder: "#f7a78a",
      globeStateBorder: "#d68265",
      globeLabel: "#fff6f0",
      globeLabelHalo: "rgba(25, 17, 13, 0.92)",
      journalStageBg: "radial-gradient(circle at 50% 25%, #231812 0%, #110b08 100%)",
      journalPaper: "#211712",
      journalPaperAlt: "#2b1e17",
      journalPaperEdge1: "#34251c",
      journalPaperEdge2: "#2c1f18",
      journalPaperEdge3: "#241913",
      journalPaperEdge4: "#1c130f",
      journalPaperCurl: "#39291f",
      journalInk: "#faf1eb",
      journalInkMuted: "#cfb3a6",
      journalPlaceholder: "#af9386",
      journalRule: "rgba(247, 167, 138, 0.12)",
      journalGutter: "rgba(0, 0, 0, 0.38)",
      shelfPlank: "linear-gradient(180deg, #38271d, #261a14)",
    },
  },

  // =========================================================================
  // 6. MINIMAL / NEUTRAL (Warm grey and off-white)
  // =========================================================================
  neutral: {
    id: "neutral",
    name: "Minimal / Neutral",
    label: "Minimal / Neutral",
    description: "Warm grey and off-white calm simplicity",
    note: "Simple and focused",
    accentHex: "#78716c",
    previewHex: "#524e4a",
    light: {
      background: "#f7f6f4",
      shellBackground: "#e7e5e0",
      surface: "#ffffff",
      surfaceElevated: "#eceae6",
      surfaceSoft: "#e0ddd7",
      primary: "#524e4a",
      primaryDark: "#3c3935",
      onPrimary: "#ffffff",
      accent: "#78716c",
      gradientStart: "#e7e5e4",
      gradientEnd: "#78716c",
      companionGlow: "#a8a29e",
      companionGlowSecondary: "#d6d3d1",
      textPrimary: "#1c1917",
      textSecondary: "#524d48",
      textMuted: "#736d67",
      border: "#dfdcd6",
      borderSubtle: "#efede9",
      headerBg: "rgba(247, 246, 244, 0.94)",
      headerBorder: "#dfdcd6",
      navBarBg: "rgba(252, 251, 250, 0.96)",
      navBarBorder: "#dfdcd6",
      navBarActive: "#1c1917",
      navBarInactive: "#57524d",
      iconContainerBg: "rgba(82, 78, 74, 0.11)",
      iconColor: "#524e4a",
      inputBg: "#ffffff",
      inputBorder: "#d8d4ce",
      inputPlaceholder: "#857f78",
      chatUserBg: "#44403c",
      chatUserText: "#ffffff",
      chatOnyBg: "#eceae6",
      chatOnyText: "#1c1917",
      success: "#15803d",
      warning: "#b45309",
      error: "#b91c1c",
      envGradient: "linear-gradient(175deg, #fbfaf8, #f1efeb)",
      globeOcean: "#e3e0da",
      globeLand: "#fbfaf8",
      globeCoast: "#75706a",
      globeBorder: "#59544f",
      globeStateBorder: "#78736c",
      globeLabel: "#1c1917",
      globeLabelHalo: "rgba(251, 250, 248, 0.92)",
      journalStageBg: "radial-gradient(circle at 50% 25%, #faf9f7 0%, #eae6df 100%)",
      journalPaper: "#fdfbf7",
      journalPaperAlt: "#f4f2ee",
      journalPaperEdge1: "#ebe7e1",
      journalPaperEdge2: "#e2ded7",
      journalPaperEdge3: "#d9d4cc",
      journalPaperEdge4: "#cfcac1",
      journalPaperCurl: "#e7e3dc",
      journalInk: "#1c1917",
      journalInkMuted: "#57524d",
      journalPlaceholder: "#75706a",
      journalRule: "rgba(82, 78, 74, 0.12)",
      journalGutter: "rgba(28, 25, 23, 0.08)",
      shelfPlank: "linear-gradient(180deg, #e5d8c8, #d4c4b0)",
    },
    dark: {
      background: "#111110",
      shellBackground: "#080807",
      surface: "#1c1c1a",
      surfaceElevated: "#272624",
      surfaceSoft: "rgba(214, 211, 206, 0.12)",
      primary: "#d6d3ce",
      primaryDark: "#a8a29e",
      onPrimary: "#1c1917",
      accent: "#a8a29e",
      gradientStart: "#78716c",
      gradientEnd: "#44403c",
      companionGlow: "#a8a29e",
      companionGlowSecondary: "#d6d3ce",
      textPrimary: "#f5f5f3",
      textSecondary: "#bcb8b2",
      textMuted: "#8c8882",
      border: "rgba(245, 245, 243, 0.16)",
      borderSubtle: "rgba(245, 245, 243, 0.09)",
      headerBg: "rgba(17, 17, 16, 0.95)",
      headerBorder: "rgba(245, 245, 243, 0.14)",
      navBarBg: "rgba(24, 24, 22, 0.97)",
      navBarBorder: "rgba(245, 245, 243, 0.14)",
      navBarActive: "#f5f5f3",
      navBarInactive: "#a39f99",
      iconContainerBg: "rgba(245, 245, 243, 0.12)",
      iconColor: "#d6d3ce",
      inputBg: "#22211f",
      inputBorder: "rgba(245, 245, 243, 0.20)",
      inputPlaceholder: "#95918b",
      chatUserBg: "#d6d3ce",
      chatUserText: "#1c1917",
      chatOnyBg: "#272624",
      chatOnyText: "#f5f5f3",
      success: "#4ade80",
      warning: "#fbbf24",
      error: "#f87171",
      envGradient: "linear-gradient(175deg, #1d1c1b, #111110 58%, #0a0a09)",
      globeOcean: "#161614",
      globeLand: "#282724",
      globeCoast: "#8c8780",
      globeBorder: "#a8a29e",
      globeStateBorder: "#78746e",
      globeLabel: "#f5f5f3",
      globeLabelHalo: "rgba(17, 17, 16, 0.92)",
      journalStageBg: "radial-gradient(circle at 50% 25%, #1b1b19 0%, #0c0c0b 100%)",
      journalPaper: "#191917",
      journalPaperAlt: "#222220",
      journalPaperEdge1: "#292926",
      journalPaperEdge2: "#22221f",
      journalPaperEdge3: "#1b1b19",
      journalPaperEdge4: "#141412",
      journalPaperCurl: "#2e2e2a",
      journalInk: "#f4f3f0",
      journalInkMuted: "#b5b1ab",
      journalPlaceholder: "#96928c",
      journalRule: "rgba(245, 245, 243, 0.11)",
      journalGutter: "rgba(0, 0, 0, 0.38)",
      shelfPlank: "linear-gradient(180deg, #2a2926, #1c1c1a)",
    },
  },
};

/**
 * Returns the effective theme tokens for a given ThemeId and ThemeMode.
 * Resolves 'system' mode using window.matchMedia.
 */
export function getResolvedTokens(
  themeId: ThemeId,
  mode: ThemeMode,
): { tokens: SemanticThemeTokens; isDark: boolean; themeDef: ThemeDefinition } {
  const themeDef = THEME_DEFINITIONS[themeId] || THEME_DEFINITIONS.peach;

  let isDark = false;
  if (mode === "dark") {
    isDark = true;
  } else if (mode === "light") {
    isDark = false;
  } else {
    // system
    if (typeof window !== "undefined" && window.matchMedia) {
      isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
  }

  const tokens = isDark ? themeDef.dark : themeDef.light;
  return { tokens, isDark, themeDef };
}

/**
 * Injects the semantic tokens as CSS custom properties into document.documentElement,
 * ensuring every surface, preview swatch, companion glow, globe style, and legacy alias
 * updates from this single source of truth.
 */
export function applyTokensToDocument(
  themeId: ThemeId,
  mode: ThemeMode,
  fontScalePercent = 100,
): { isDark: boolean } {
  if (typeof document === "undefined") return { isDark: false };

  const root = document.documentElement;
  const { tokens, isDark } = getResolvedTokens(themeId, mode);

  // Set data attributes for global CSS targeting
  root.setAttribute("data-theme", themeId);
  root.setAttribute("data-theme-mode", isDark ? "dark" : "light");
  root.setAttribute("data-user-mode-preference", mode);

  if (isDark) {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }

  // Typography scale factor
  const scale = Math.max(0.85, Math.min(1.5, fontScalePercent / 100));
  root.style.setProperty("--font-scale", String(scale));
  root.style.setProperty("--font-title", `calc(22px * ${scale})`);
  root.style.setProperty("--font-heading", `calc(18px * ${scale})`);
  root.style.setProperty("--font-subheading", `calc(16px * ${scale})`);
  root.style.setProperty("--font-body", `calc(14px * ${scale})`);
  root.style.setProperty("--font-body-sm", `calc(13px * ${scale})`);
  root.style.setProperty("--font-caption", `calc(12px * ${scale})`);
  root.style.setProperty("--font-button", `calc(14px * ${scale})`);
  root.style.setProperty("--font-micro", `calc(10px * ${scale})`);

  // Semantic Tokens
  root.style.setProperty("--theme-bg", tokens.background);
  root.style.setProperty("--theme-shell-bg", tokens.shellBackground);
  root.style.setProperty("--theme-surface", tokens.surface);
  root.style.setProperty("--theme-surface-elevated", tokens.surfaceElevated);
  root.style.setProperty("--theme-surface-soft", tokens.surfaceSoft);

  root.style.setProperty("--theme-primary", tokens.primary);
  root.style.setProperty("--theme-primary-dark", tokens.primaryDark);
  root.style.setProperty("--theme-on-primary", tokens.onPrimary);
  root.style.setProperty("--theme-accent", tokens.accent);

  root.style.setProperty("--theme-gradient-start", tokens.gradientStart);
  root.style.setProperty("--theme-gradient-end", tokens.gradientEnd);
  root.style.setProperty(
    "--theme-gradient",
    `linear-gradient(135deg, ${tokens.gradientStart}, ${tokens.gradientEnd})`,
  );
  root.style.setProperty("--theme-companion-glow", tokens.companionGlow);
  root.style.setProperty("--theme-companion-glow-secondary", tokens.companionGlowSecondary);

  // Synchronize all preview swatch variables dynamically with the current Light/Dark palette
  (Object.keys(THEME_DEFINITIONS) as ThemeId[]).forEach((id) => {
    const modeTokens = isDark ? THEME_DEFINITIONS[id].dark : THEME_DEFINITIONS[id].light;
    root.style.setProperty(
      `--preview-gradient-${id}`,
      `linear-gradient(145deg, ${modeTokens.gradientStart}, ${modeTokens.gradientEnd})`,
    );
  });

  root.style.setProperty("--theme-text-primary", tokens.textPrimary);
  root.style.setProperty("--theme-text-secondary", tokens.textSecondary);
  root.style.setProperty("--theme-text-muted", tokens.textMuted);

  root.style.setProperty("--theme-border", tokens.border);
  root.style.setProperty("--theme-border-subtle", tokens.borderSubtle);

  root.style.setProperty("--theme-header-bg", tokens.headerBg);
  root.style.setProperty("--theme-header-border", tokens.headerBorder);
  root.style.setProperty("--theme-nav-bg", tokens.navBarBg);
  root.style.setProperty("--theme-nav-bg-solid", tokens.surface);
  root.style.setProperty("--theme-nav-border", tokens.navBarBorder);
  root.style.setProperty("--theme-nav-active", tokens.navBarActive);
  root.style.setProperty("--theme-nav-inactive", tokens.navBarInactive);

  root.style.setProperty("--theme-icon-container-bg", tokens.iconContainerBg);
  root.style.setProperty("--theme-icon-color", tokens.iconColor);

  root.style.setProperty("--theme-input-bg", tokens.inputBg);
  root.style.setProperty("--theme-input-border", tokens.inputBorder);
  root.style.setProperty("--theme-input-placeholder", tokens.inputPlaceholder);

  root.style.setProperty("--theme-chat-user-bg", tokens.chatUserBg);
  root.style.setProperty("--theme-chat-user-text", tokens.chatUserText);
  root.style.setProperty("--theme-chat-ony-bg", tokens.chatOnyBg);
  root.style.setProperty("--theme-chat-ony-text", tokens.chatOnyText);

  root.style.setProperty("--theme-success", tokens.success);
  root.style.setProperty("--theme-warning", tokens.warning);
  root.style.setProperty("--theme-error", tokens.error);

  // Globe cartography tokens
  root.style.setProperty("--theme-globe-ocean", tokens.globeOcean);
  root.style.setProperty("--theme-globe-land", tokens.globeLand);
  root.style.setProperty("--theme-globe-coast", tokens.globeCoast);
  root.style.setProperty("--theme-globe-border", tokens.globeBorder);
  root.style.setProperty("--theme-globe-state-border", tokens.globeStateBorder);
  root.style.setProperty("--theme-globe-label", tokens.globeLabel);
  root.style.setProperty("--theme-globe-label-halo", tokens.globeLabelHalo);

  // Legacy mappings for 100% backward compatibility
  root.style.setProperty("--cream", tokens.background);
  root.style.setProperty("--paper", tokens.surface);
  root.style.setProperty("--surface", tokens.surface);
  root.style.setProperty("--surface-strong", tokens.surfaceElevated);
  root.style.setProperty("--text", tokens.textPrimary);
  root.style.setProperty("--ink", tokens.textPrimary);
  root.style.setProperty("--muted", tokens.textSecondary);
  root.style.setProperty("--line", tokens.border);
  root.style.setProperty("--coral", tokens.primary);
  root.style.setProperty("--coral-dark", tokens.primaryDark);
  root.style.setProperty("--sage", tokens.accent);
  root.style.setProperty("--sage-soft", tokens.surfaceElevated);
  root.style.setProperty("--peach", tokens.surfaceElevated);
  root.style.setProperty("--peach-soft", tokens.surfaceSoft);
  root.style.setProperty("--danger", tokens.error);
  root.style.setProperty("--theme-env-gradient", tokens.envGradient);

  // Soft status colors for badges & alerts
  root.style.setProperty("--theme-danger", tokens.error);
  root.style.setProperty(
    "--theme-error-soft",
    isDark ? "rgba(248, 113, 113, 0.18)" : "#fee2e2"
  );
  root.style.setProperty(
    "--theme-danger-soft",
    isDark ? "rgba(248, 113, 113, 0.18)" : "#fee2e2"
  );
  root.style.setProperty(
    "--theme-danger-border",
    isDark ? "rgba(248, 113, 113, 0.35)" : "rgba(185, 28, 28, 0.25)"
  );
  root.style.setProperty(
    "--theme-success-soft",
    isDark ? "rgba(74, 222, 128, 0.18)" : "#dcfce7"
  );
  root.style.setProperty(
    "--theme-success-border",
    isDark ? "rgba(74, 222, 128, 0.35)" : "rgba(21, 128, 61, 0.25)"
  );
  root.style.setProperty(
    "--theme-warning-soft",
    isDark ? "rgba(251, 191, 36, 0.18)" : "#fef3c7"
  );
  root.style.setProperty(
    "--theme-warning-border",
    isDark ? "rgba(251, 191, 36, 0.35)" : "rgba(180, 83, 9, 0.25)"
  );
  root.style.setProperty("--theme-info", isDark ? "#38bdf8" : "#0284c7");
  root.style.setProperty(
    "--theme-info-soft",
    isDark ? "rgba(56, 189, 248, 0.16)" : "#e0f2fe"
  );

  // Memory Vault & Journal Paper Tokens
  root.style.setProperty("--theme-journal-stage-bg", tokens.journalStageBg);
  root.style.setProperty("--theme-journal-paper", tokens.journalPaper);
  root.style.setProperty("--theme-journal-paper-alt", tokens.journalPaperAlt);
  root.style.setProperty("--theme-journal-edge-1", tokens.journalPaperEdge1);
  root.style.setProperty("--theme-journal-edge-2", tokens.journalPaperEdge2);
  root.style.setProperty("--theme-journal-edge-3", tokens.journalPaperEdge3);
  root.style.setProperty("--theme-journal-edge-4", tokens.journalPaperEdge4);
  root.style.setProperty("--theme-journal-curl", tokens.journalPaperCurl);
  root.style.setProperty("--theme-journal-ink", tokens.journalInk);
  root.style.setProperty("--theme-journal-ink-muted", tokens.journalInkMuted);
  root.style.setProperty("--theme-journal-placeholder", tokens.journalPlaceholder);
  root.style.setProperty("--theme-journal-rule", tokens.journalRule);
  root.style.setProperty("--theme-journal-gutter", tokens.journalGutter);
  root.style.setProperty("--theme-shelf-plank", tokens.shelfPlank);

  // Global Shadows, Backdrops, Glass & Structural Accents
  root.style.setProperty("--theme-on-dark", "#ffffff");
  root.style.setProperty("--theme-accent-text", isDark ? tokens.primary : tokens.primaryDark);
  root.style.setProperty("--theme-badge-bg", isDark ? tokens.primary : tokens.primaryDark);
  root.style.setProperty(
    "--theme-photo-scrim",
    "linear-gradient(to top, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0.36) 52%, rgba(0, 0, 0, 0) 100%)"
  );
  root.style.setProperty(
    "--theme-backdrop",
    isDark ? "rgba(4, 7, 11, 0.72)" : "rgba(25, 18, 14, 0.46)"
  );
  root.style.setProperty(
    "--theme-backdrop-strong",
    isDark ? "rgba(4, 7, 11, 0.85)" : "rgba(25, 18, 14, 0.62)"
  );
  root.style.setProperty(
    "--theme-glass",
    isDark ? "rgba(18, 22, 28, 0.88)" : "rgba(255, 255, 255, 0.90)"
  );
  root.style.setProperty(
    "--theme-glass-soft",
    isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.55)"
  );
  root.style.setProperty(
    "--theme-scrim-light",
    isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(255, 255, 255, 0.75)"
  );
  root.style.setProperty(
    "--theme-scrim-dark",
    isDark ? "rgba(0, 0, 0, 0.52)" : "rgba(0, 0, 0, 0.35)"
  );
  root.style.setProperty(
    "--theme-tape",
    isDark ? "rgba(255, 255, 255, 0.22)" : "rgba(255, 255, 255, 0.72)"
  );
  root.style.setProperty("--theme-sun-glow", isDark ? "#fef3c7" : "#fde68a");
  root.style.setProperty("--theme-picker-dark", "#000000");
  root.style.setProperty("--theme-picker-light", "#ffffff");
  root.style.setProperty(
    "--theme-hue-gradient",
    "linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)"
  );
  root.style.setProperty(
    "--theme-conic-rainbow",
    "conic-gradient(from 180deg at 50% 50%, #f87171, #fbbf24, #34d399, #60a5fa, #a78bfa, #f472b6, #f87171)"
  );
  root.style.setProperty(
    "--theme-focus-ring",
    `0 0 0 3px ${isDark ? "rgba(255, 255, 255, 0.18)" : "rgba(0, 0, 0, 0.10)"}`
  );
  root.style.setProperty(
    "--theme-shadow-xs",
    isDark ? "0 1px 3px rgba(0, 0, 0, 0.32)" : "0 1px 3px rgba(0, 0, 0, 0.05)"
  );
  root.style.setProperty(
    "--theme-shadow-sm",
    isDark ? "0 4px 12px rgba(0, 0, 0, 0.38)" : "0 2px 8px rgba(0, 0, 0, 0.06)"
  );
  root.style.setProperty(
    "--theme-shadow-md",
    isDark ? "0 8px 24px rgba(0, 0, 0, 0.48)" : "0 8px 20px rgba(0, 0, 0, 0.08)"
  );
  root.style.setProperty(
    "--theme-shadow-lg",
    isDark ? "0 20px 50px rgba(0, 0, 0, 0.65)" : "0 16px 40px rgba(0, 0, 0, 0.14)"
  );
  root.style.setProperty(
    "--theme-shadow-up",
    isDark ? "0 -4px 16px rgba(0, 0, 0, 0.42)" : "0 -3px 12px rgba(0, 0, 0, 0.06)"
  );
  root.style.setProperty(
    "--theme-shadow-primary",
    `0 6px 18px ${isDark ? "rgba(0, 0, 0, 0.42)" : "rgba(0, 0, 0, 0.12)"}`
  );

  // Chat Folder Color Palette Tokens
  root.style.setProperty("--theme-folder-peach", isDark ? "#f7a78a" : "#be4e3b");
  root.style.setProperty("--theme-folder-ocean", isDark ? "#2dd4bf" : "#0f766e");
  root.style.setProperty("--theme-folder-forest", isDark ? "#7cc485" : "#3f7347");
  root.style.setProperty("--theme-folder-lavender", isDark ? "#b79cf7" : "#7342e8");
  root.style.setProperty("--theme-folder-sunset", isDark ? "#fb923c" : "#c84624");
  root.style.setProperty("--theme-folder-amber", isDark ? "#fbbf24" : "#b45309");
  root.style.setProperty("--theme-folder-slate", isDark ? "#a8a29e" : "#524e4a");

  if (document.body) {
    document.body.setAttribute("data-theme", themeId);
    document.body.setAttribute("data-theme-mode", isDark ? "dark" : "light");
    if (isDark) {
      document.body.classList.add("dark-mode", "dark");
    } else {
      document.body.classList.remove("dark-mode", "dark");
    }
  }

  if (isDark) {
    root.style.setProperty("--shadow", "0 14px 34px rgba(0, 0, 0, 0.45)");
  } else {
    root.style.setProperty("--shadow", "0 12px 32px rgba(91, 60, 49, 0.08)");
  }

  // Update browser status bar / theme-color meta tag
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute("content", tokens.background);
  }

  return { isDark };
}

export interface MascotPalette {
  shadowInk: string;
  catFur: [string, string, string];
  catEar: string;
  catEarInner: string;
  catStripe: string;
  dogFur: [string, string, string];
  dogEar: [string, string];
  dogMuzzle: string;
  bunnyFur: [string, string, string];
  bunnyEar: [string, string];
  bearFur: [string, string, string];
  bearFurRich: [string, string, string];
  bearBelly: string;
  bearEarOuter: string;
  bearEarInner: string;
  bearMuzzle: string;
  foxFur: [string, string, string];
  foxTip: string;
  foxFluff: string;
  pandaWhite: [string, string, string];
  pandaSlate: [string, string];
  eyeIris: string;
  eyeDarkAlt: string;
  eyeArcStroke: string;
  eyeHighlight: string;
  noseFeature: string;
  catNose: string;
  bearNose: string;
  dogNose: string;
  mouthPink: string;
  mouthStroke: string;
  mouthSpeakingStroke: string;
  whisker: string;
  collarBlue: string;
  collarRed: string;
  collarLavender: string;
  badgeGold: string;
  badgeText: string;
  goldStops: [string, string, string];
  goldStroke: string;
  goldText: string;
  heartCoral: string;
  sparkleGold: string;
  creamTummy: string;
}

export function getMascotPalette(isDark: boolean): MascotPalette {
  return {
    shadowInk: isDark ? "#0A0A0E" : "#5A3E36",
    catFur: isDark ? ["#FFF2E6", "#F8E0CF", "#EED0BA"] : ["#FFF7F0", "#FEECE0", "#F7DCC8"],
    catEar: isDark ? "#F5A0AD" : "#F8B2BE",
    catEarInner: isDark ? "#F7B8C6" : "#FBB7C7",
    catStripe: isDark ? "#D8A381" : "#E2AC8D",
    dogFur: isDark ? ["#FCE4CA", "#F4CCA4", "#E6B885"] : ["#FFECCE", "#F6D8B6", "#E8C297"],
    dogEar: isDark ? ["#D89A65", "#BD7E47"] : ["#DE9E69", "#C78750"],
    dogMuzzle: "#FFFDF9",
    bunnyFur: isDark ? ["#FFFFFF", "#FFF0F4", "#FCE0E8"] : ["#FFFFFF", "#FFF5F7", "#FEE6ED"],
    bunnyEar: isDark ? ["#F8BAC7", "#F9C5D0"] : ["#FDC4D1", "#FDD9E3"],
    bearFur: isDark ? ["#C6915F", "#AC7542", "#925D30"] : ["#D49E69", "#BC834C", "#A06936"],
    bearFurRich: isDark ? ["#E8BA8E", "#D49E69", "#BC834C"] : ["#E2AF7E", "#CFA070", "#B88452"],
    bearBelly: isDark ? "#F5DEC9" : "#FBE2CC",
    bearEarOuter: isDark ? "#B07A48" : "#C48A52",
    bearEarInner: isDark ? "#F8E0CF" : "#FFF1E5",
    bearMuzzle: isDark ? "#FCEFE2" : "#FFF3E5",
    foxFur: isDark ? ["#FF9A68", "#F47D47", "#E0642B"] : ["#FF935E", "#F2783F", "#DD5E23"],
    foxTip: "#322E30",
    foxFluff: "#FFF9F5",
    pandaWhite: isDark ? ["#FFFFFF", "#F1F1F5", "#DFE0E6"] : ["#FFFFFF", "#F7F7FA", "#E8E9F0"],
    pandaSlate: isDark ? ["#484752", "#33313B"] : ["#3D3C46", "#2A2932"],
    eyeIris: isDark ? "#281E1C" : "#2F2321",
    eyeDarkAlt: "#2A2932",
    eyeArcStroke: isDark ? "#EFEAE7" : "#2F2321",
    eyeHighlight: "#FFFFFF",
    noseFeature: "#2A282A",
    catNose: isDark ? "#F08FA3" : "#E88297",
    bearNose: "#593320",
    dogNose: "#784B34",
    mouthPink: isDark ? "#F88F9E" : "#E27382",
    mouthStroke: isDark ? "#4B3632" : "#5A3830",
    mouthSpeakingStroke: isDark ? "#3A2B27" : "#5A3830",
    whisker: "#A68779",
    collarBlue: "#38BDF8",
    collarRed: "#E64646",
    collarLavender: "#C084FC",
    badgeGold: "#FACC15",
    badgeText: "#713F12",
    goldStops: ["#FFF2B2", "#F6C344", "#D99E18"],
    goldStroke: "#C28912",
    goldText: "#5E3807",
    heartCoral: "#F472B6",
    sparkleGold: "#FBBF24",
    creamTummy: "#FFFDFB",
  };
}

export const MASCOT_SWATCH_DESCRIPTIONS: Record<
  "Cat" | "Dog" | "Bunny" | "Bear" | "Fox" | "Panda",
  { summary: string; swatches: { label: string; color: string }[] }
> = {
  Cat: {
    summary: "Cream, Peach & Warm Tabby",
    swatches: [
      { label: "Cream", color: "#FFF7F0" },
      { label: "Peach", color: "#FEECE0" },
      { label: "Tabby", color: "#E2AC8D" },
    ],
  },
  Dog: {
    summary: "Caramel, Amber & Cream",
    swatches: [
      { label: "Caramel", color: "#FFECCE" },
      { label: "Amber", color: "#C78750" },
      { label: "Cream", color: "#FFFDF9" },
    ],
  },
  Bunny: {
    summary: "Marshmallow, Blossom & Rose",
    swatches: [
      { label: "Marshmallow", color: "#FFFFFF" },
      { label: "Blossom", color: "#FEE6ED" },
      { label: "Rose", color: "#FDC4D1" },
    ],
  },
  Bear: {
    summary: "Honey Brown, Biscuit & Vanilla",
    swatches: [
      { label: "Honey Brown", color: "#D49E69" },
      { label: "Biscuit", color: "#BC834C" },
      { label: "Vanilla", color: "#FFF3E5" },
    ],
  },
  Fox: {
    summary: "Cinnamon, Charcoal Tip & Fluff",
    swatches: [
      { label: "Cinnamon", color: "#FF935E" },
      { label: "Charcoal Tip", color: "#322E30" },
      { label: "Fluff", color: "#FFF9F5" },
    ],
  },
  Panda: {
    summary: "Milk White, Cloud & Soft Slate",
    swatches: [
      { label: "Milk White", color: "#FFFFFF" },
      { label: "Cloud", color: "#E8E9F0" },
      { label: "Soft Slate", color: "#3D3C46" },
    ],
  },
};
