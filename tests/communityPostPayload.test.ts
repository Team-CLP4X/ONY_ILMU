// Regression test for BUG 1 (attachment post hang): the unified composer
// allows photo-only / voice-only / untitled posts, but the Firestore rules
// (isValidCommunityPostCreate) require title >= 1 and body >= 1. Every
// composer shape must produce a non-empty, length-valid title/body, or
// setDoc fails with permission-denied and the post silently never appears.
//
// Run: pnpm exec tsx tests/communityPostPayload.test.ts
import assert from "node:assert/strict";
import { resolveEffectivePostText } from "../src/utils/communityPostPayload";

console.log("=== BUG 1 regression: composer payload must satisfy isValidCommunityPostCreate ===\n");
let pass = 0;
let fail = 0;

const SHAPES: { name: string; input: Parameters<typeof resolveEffectivePostText>[0] }[] = [
  { name: "text-only", input: { title: "Small win", body: "I finally submitted my assignment.", hasImage: false, hasAudio: false, lang: "en" } },
  { name: "text+photo", input: { title: "", body: "Sunset walk today.", hasImage: true, hasAudio: false, lang: "en" } },
  { name: "text+voice", input: { title: "", body: "Listen to this.", hasImage: false, hasAudio: true, lang: "en" } },
  { name: "photo-only", input: { title: "", body: "", hasImage: true, hasAudio: false, lang: "en" } },
  { name: "voice-only", input: { title: "", body: "", hasImage: false, hasAudio: true, lang: "en" } },
  { name: "photo+voice only", input: { title: "", body: "", hasImage: true, hasAudio: true, lang: "en" } },
  { name: "untitled with body", input: { title: "", body: "First line of a long body\nsecond line\nthird", hasImage: false, hasAudio: false, lang: "en" } },
  { name: "whitespace-only", input: { title: "   ", body: "  \n  ", hasImage: false, hasAudio: false, lang: "en" } },
];

// Rules mirror: isValidString(x, 1, 200) for title, (x, 1, 4000) for body.
const RULES_TITLE_MIN = 1, RULES_TITLE_MAX = 200;
const RULES_BODY_MIN = 1, RULES_BODY_MAX = 4000;
const rulesValid = (s: string, min: number, max: number) =>
  typeof s === "string" && s.trim().length >= min && s.length <= max;

for (const shape of SHAPES) {
  for (const lang of ["en", "bm", "zh"] as const) {
    const { title, body } = resolveEffectivePostText({ ...shape.input, lang });
    const okTitle = rulesValid(title, RULES_TITLE_MIN, RULES_TITLE_MAX);
    const okBody = rulesValid(body, RULES_BODY_MIN, RULES_BODY_MAX);
    try {
      assert.ok(okTitle, `title invalid for rules: ${JSON.stringify(title)}`);
      assert.ok(okBody, `body invalid for rules: ${JSON.stringify(body)}`);
      pass++;
    } catch (err) {
      fail++;
      console.error(`FAIL [${shape.name} / ${lang}]: ${(err as Error).message}`);
    }
  }
}

// Spot-check the localized fallbacks and first-line title behavior.
{
  const { title: bmTitle, body: bmBody } = resolveEffectivePostText({ title: "", body: "", hasImage: true, hasAudio: false, lang: "bm" });
  assert.equal(bmTitle, "Siaran foto");
  assert.equal(bmBody, "Kongsi foto dengan komuniti.");
  pass++;
}
{
  const { title: zhTitle } = resolveEffectivePostText({ title: "", body: "", hasImage: false, hasAudio: true, lang: "zh" });
  assert.equal(zhTitle, "语音帖子");
  pass++;
}
{
  const { title } = resolveEffectivePostText({ title: "", body: "First line wins\nsecond ignored", hasImage: false, hasAudio: false, lang: "en" });
  assert.equal(title, "First line wins");
  pass++;
}
{
  // The user's own title always wins over the fallback.
  const { title } = resolveEffectivePostText({ title: "My title", body: "body", hasImage: true, hasAudio: false, lang: "en" });
  assert.equal(title, "My title");
  pass++;
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);
console.log("BUG 1 regression: PASS — every composer shape yields rules-valid title/body");
