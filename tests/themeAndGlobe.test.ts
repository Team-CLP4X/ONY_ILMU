import assert from "node:assert/strict";
import { THEME_DEFINITIONS, type SemanticThemeTokens, type ThemeId } from "../src/theme/palettes";
import {
  STATE_PROVINCES,
  deduplicateGeoLabels,
  isHemisphereFront,
} from "../src/data/worldRegions";
import {
  detectLikelyLanguage,
  isLikelyDifferentLanguage,
} from "../src/services/communityTranslationService";

function colorToRgb(color: string, backdropHex = "#ffffff"): [number, number, number] {
  const clean = color.trim();
  const rgbaMatch = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(clean);
  if (rgbaMatch) {
    const r = Number(rgbaMatch[1]);
    const g = Number(rgbaMatch[2]);
    const b = Number(rgbaMatch[3]);
    const a = rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1;
    if (a >= 1) return [r, g, b];
    const [br, bg, bb] = colorToRgb(backdropHex);
    return [
      r * a + br * (1 - a),
      g * a + bg * (1 - a),
      b * a + bb * (1 - a),
    ];
  }
  const hex = clean.replace("#", "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex.slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(color: string, backdropHex = "#ffffff"): number {
  const [r, g, b] = colorToRgb(color, backdropHex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(colorA: string, colorB: string, backdropHex = "#ffffff"): number {
  const l1 = relativeLuminance(colorA, backdropHex);
  const l2 = relativeLuminance(colorB, backdropHex);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

function testThemeDefinitionsAndContrast() {
  const themeIds: ThemeId[] = ["ocean", "sunset", "forest", "lavender", "peach", "neutral"];

  for (const id of themeIds) {
    const def = THEME_DEFINITIONS[id];
    assert.ok(def, `Theme ${id} must exist`);
    assert.notEqual(
      def.light.background.toLowerCase(),
      def.dark.background.toLowerCase(),
      `${id} light & dark backgrounds must differ`,
    );

    const modes: Array<{ label: "light" | "dark"; tokens: SemanticThemeTokens }> = [
      { label: "light", tokens: def.light },
      { label: "dark", tokens: def.dark },
    ];

    for (const { label, tokens } of modes) {
      const prefix = `${id}.${label}`;
      assert.match(tokens.gradientStart, /^#[0-9a-fA-F]{6}$/, `${prefix} gradientStart hex`);
      assert.match(tokens.gradientEnd, /^#[0-9a-fA-F]{6}$/, `${prefix} gradientEnd hex`);

      const checks: Array<[string, string, string, number]> = [
        ["textPrimary on background", tokens.textPrimary, tokens.background, 4.5],
        ["textPrimary on surface", tokens.textPrimary, tokens.surface, 4.5],
        ["textPrimary on surfaceElevated", tokens.textPrimary, tokens.surfaceElevated, 4.5],
        ["textSecondary on surface", tokens.textSecondary, tokens.surface, 4.5],
        ["onPrimary on primary", tokens.onPrimary, tokens.primary, 4.5],
        ["chatUserText on chatUserBg", tokens.chatUserText, tokens.chatUserBg, 4.5],
        ["chatOnyText on chatOnyBg", tokens.chatOnyText, tokens.chatOnyBg, 4.5],
        ["navBarActive on navBarBg", tokens.navBarActive, tokens.navBarBg, 4.5],
        ["globeLabel on globeLand", tokens.globeLabel, tokens.globeLand, 4.5],
        ["globeLabel on globeOcean", tokens.globeLabel, tokens.globeOcean, 4.5],
      ];

      for (const [desc, fg, bg, minRatio] of checks) {
        const ratio = contrastRatio(fg, bg, tokens.background);
        assert.ok(
          ratio >= minRatio,
          `${prefix} WCAG check "${desc}" (${fg} vs ${bg}) ratio ${ratio.toFixed(2)} < ${minRatio}`,
        );
      }
    }
  }

  // Ensure Sunset & Peach and Ocean & Forest stay visually distinct
  assert.notEqual(
    THEME_DEFINITIONS.sunset.light.primary,
    THEME_DEFINITIONS.peach.light.primary,
    "Sunset and Warm Peach primaries must be distinct",
  );
  assert.notEqual(
    THEME_DEFINITIONS.sunset.light.gradientEnd,
    THEME_DEFINITIONS.peach.light.gradientEnd,
    "Sunset and Warm Peach gradients must be distinct",
  );
  assert.notEqual(
    THEME_DEFINITIONS.ocean.light.globeOcean,
    THEME_DEFINITIONS.sunset.light.globeOcean,
    "Theme globe oceans should reflect theme palette",
  );

  console.log("✓ PASS: All 6 themes x 2 modes meet WCAG AA contrast & distinct identities.");
}

function testGlobeHemisphereAndDeduplication() {
  // Centered on Taiwan (121.0, 23.6) at low AND high zoom
  assert.equal(
    isHemisphereFront(-46.63, -23.55, 121.0, 23.6, 1.55),
    false,
    "São Paulo must be hidden on back hemisphere at global zoom",
  );
  assert.equal(
    isHemisphereFront(-46.63, -23.55, 121.0, 23.6, 5.2),
    false,
    "São Paulo must stay hidden near Taiwan even at high zoom (>= 4.2)",
  );
  assert.equal(
    isHemisphereFront(121.56, 25.03, 121.0, 23.6, 5.2),
    true,
    "Northern Taiwan must remain visible when centered on Taiwan",
  );
  assert.equal(
    isHemisphereFront(135.5, 34.69, 121.0, 23.6, 2.8),
    true,
    "Japan must remain visible in the East Asia front hemisphere",
  );

  // City-centric sub-region labels marked hidden
  const saoPaulo = STATE_PROVINCES.find((s) => s.name === "São Paulo");
  assert.ok(saoPaulo, "São Paulo region entry exists for clustering");
  assert.equal(saoPaulo.hideMapLabel, true, "São Paulo map clutter label is hidden");

  // Deduplication keeps country priority and drops colliding state labels
  const deduped = deduplicateGeoLabels([
    { key: "st:dup", text: "Selangor", kind: "state", x: 204, y: 302 },
    { key: "ct:my", text: "Malaysia", kind: "country", x: 200, y: 300 },
    { key: "st:far", text: "Penang", kind: "state", x: 420, y: 200 },
  ]);
  const keys = deduped.map((d) => d.key);
  assert.ok(keys.includes("ct:my"), "Country label retained");
  assert.ok(!keys.includes("st:dup"), "Colliding state label dropped");
  assert.ok(keys.includes("st:far"), "Well-spaced state label retained");

  console.log("✓ PASS: Hemisphere front-culling & bounding-box label deduplication verified.");
}

function testTranslationLanguageDetection() {
  assert.equal(
    isLikelyDifferentLanguage("Take a gentle breath, you are doing okay today.", "English"),
    false,
    "English text on English UI does not offer translation",
  );
  assert.equal(
    isLikelyDifferentLanguage("🌱💛✨", "English"),
    false,
    "Emoji-only messages never offer translation",
  );
  assert.equal(
    isLikelyDifferentLanguage("今天辛苦了，慢慢来休息一下。", "中文"),
    false,
    "Chinese text on Chinese UI does not offer translation",
  );
  assert.equal(
    isLikelyDifferentLanguage("Semoga hari anda terasa lebih ringan dan tenang.", "Bahasa Melayu"),
    false,
    "Bahasa Melayu text on Bahasa Melayu UI does not offer translation",
  );
  assert.equal(
    isLikelyDifferentLanguage("今天辛苦了，慢慢来休息一下。", "English"),
    true,
    "Chinese text on English UI offers translation",
  );
  assert.equal(
    isLikelyDifferentLanguage("Semoga hari anda terasa lebih ringan dan tenang.", "English"),
    true,
    "Bahasa Melayu text on English UI offers translation",
  );
  assert.equal(
    detectLikelyLanguage("Gracias por estar aquí con nosotros."),
    "other",
    "Non-supported Latin message with diacritics/stopwords detected as foreign",
  );
  assert.equal(
    isLikelyDifferentLanguage("Gracias por estar aquí con nosotros.", "English"),
    true,
    "Spanish text on English UI offers translation",
  );

  console.log("✓ PASS: Language detection & same-language translation suppression verified.");
}

function runAll() {
  testThemeDefinitionsAndContrast();
  testGlobeHemisphereAndDeduplication();
  testTranslationLanguageDetection();
  console.log("\nALL THEME, GLOBE & TRANSLATION TESTS PASSED!");
}

runAll();
