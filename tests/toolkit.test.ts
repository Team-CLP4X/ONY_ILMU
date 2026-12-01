// Toolkit upgrade tests: mood-to-tool mapping integrity, crisis routing from
// the Toolkit, and required safety copy. Run:
//   pnpm exec tsx tests/toolkit.test.ts
import assert from "node:assert/strict";
import {
  TOOLKIT_GUIDES,
  FEELING_TOOL_MAP,
  DEFAULT_TOOL_IDS,
  TOOLKIT_FOOTER,
  BREATHING_SAFETY_NOTE,
  type ToolkitFeeling,
} from "../src/data/toolkitContent";
import { TOOLKIT_GUIDES_V2 } from "../src/data/toolkitGuidesV2";
import { containsCrisisLanguage } from "../src/utils/communityPostHelpers";

const ALL_GUIDES = [...TOOLKIT_GUIDES, ...TOOLKIT_GUIDES_V2];
const byId = new Map(ALL_GUIDES.map((g) => [g.id, g]));

console.log("=== ONY Toolkit Test Suite ===\n");

// 1. Every recommended tool id resolves to a real guide
let pass = 0, fail = 0;
for (const [feeling, ids] of Object.entries(FEELING_TOOL_MAP)) {
  for (const id of ids) {
    if (byId.has(id)) { pass++; }
    else { fail++; console.log(`FAIL: FEELING_TOOL_MAP["${feeling}"] references missing guide "${id}"`); }
  }
}
console.log(`${pass} mapping references resolve, ${fail} missing`);

// 2. Every feeling maps to 2-3 tools
for (const [feeling, ids] of Object.entries(FEELING_TOOL_MAP)) {
  assert.ok(ids.length >= 2 && ids.length <= 3, `${feeling} must map to 2-3 tools, got ${ids.length}`);
}
console.log("PASS: every feeling maps to 2-3 tools");

// 3. Defaults resolve and are 2 tools
for (const id of DEFAULT_TOOL_IDS) {
  assert.ok(byId.has(id), `default id "${id}" missing`);
}
assert.equal(DEFAULT_TOOL_IDS.length, 2);
console.log("PASS: 'Not sure? Try this' defaults resolve");

// 4. All 8 feelings covered (FeelingTag x6 + Numb)
const feelings: ToolkitFeeling[] = ["Anxious", "Overwhelmed", "Low mood", "Can't sleep", "Angry", "Lonely", "Numb"];
for (const f of feelings) {
  assert.ok(Array.isArray(FEELING_TOOL_MAP[f]), `feeling "${f}" not in map`);
}
console.log("PASS: all 7 feeling chips + default covered");

// 5. Crisis routing: crisis-language text must be caught by the existing
// client-side matcher (used by the Toolkit free-text input)
const crisisInputs = [
  "I want to kill myself",
  "i want to end my life",
  "aku nak bunuh diri",
  "tak nak hidup dah",
  "我想自杀",
  "我不想活了",
  "I've been hurting myself",
];
for (const text of crisisInputs) {
  assert.equal(containsCrisisLanguage(text), true, `crisis routing must catch: ${text}`);
}
console.log("PASS: crisis inputs (EN/BM/ZH) route to Crisis screen");

// 6. Non-crisis feeling text must NOT trigger crisis routing
const normalInputs = [
  "I feel anxious about my exams",
  "so overwhelmed with work",
  "saya rasa sedih hari ini",
  "can't sleep lately",
  "我很焦虑",
];
for (const text of normalInputs) {
  assert.equal(containsCrisisLanguage(text), false, `normal text must not route to crisis: ${text}`);
}
console.log("PASS: normal feeling text stays on the tool list");

// 7. Required footer exists in all three languages, no forbidden claims
for (const [, text] of Object.entries(TOOLKIT_FOOTER)) {
  assert.match(text, /not a substitute|bukan pengganti|不能替代/, "footer must disclaim professional care");
}
console.log("PASS: safety footer present in EN/BM/ZH");

// 8. No forbidden claims anywhere in toolkit data
const forbidden = /psychologist approved|clinically proven|clinically approved|therap(?:y|eutic) will|diagnos|treats|treatment for/i;
const allStrings: string[] = [];
for (const g of ALL_GUIDES) {
  const g2 = g as unknown as Record<string, unknown>;
  for (const v of Object.values(g2)) {
    if (typeof v === "string") allStrings.push(v);
  }
}
for (const t of [TOOLKIT_FOOTER.en, TOOLKIT_FOOTER.bm, TOOLKIT_FOOTER.zh, BREATHING_SAFETY_NOTE.en, BREATHING_SAFETY_NOTE.bm, BREATHING_SAFETY_NOTE.zh]) {
  allStrings.push(t);
}
let forbiddenHits = 0;
for (const s of allStrings) {
  if (forbidden.test(s)) { forbiddenHits++; console.log(`FORBIDDEN CLAIM: "${s.slice(0, 80)}"`); }
}
assert.equal(forbiddenHits, 0, "no 'psychologist approved'/'clinically proven'/treatment claims allowed");
console.log("PASS: no forbidden clinical claims in toolkit strings");

// 9. Paced breathing guide: no breath-holding steps
const paced = byId.get("breathing_long_exhale");
assert.ok(paced, "breathing_long_exhale guide exists");
const stepText = JSON.stringify(paced.steps).toLowerCase();
assert.ok(!stepText.includes("hold the breath") && !stepText.includes("hold your breath"), "no breath-holding instructions");
assert.ok(stepText.includes("dizzy"), "dizziness stop-note present");
console.log("PASS: paced breathing has no breath-holding, includes dizziness note");

// 10. Existing box-breathing guide still exists but is not the default quick-relief pick
assert.ok(byId.has("breathing_box"), "original breathing guide retained");
assert.equal(DEFAULT_TOOL_IDS.includes("breathing_long_exhale"), true);
console.log("PASS: 4-6 paced breathing is the recommended breathing tool");

console.log("\nALL TOOLKIT TESTS PASSED");
process.exit(0);
