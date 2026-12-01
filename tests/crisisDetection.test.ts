// ONY crisis detection test suite.
// Run: pnpm exec tsx tests/crisisDetection.test.ts
//
// Coverage statement: this suite exercises a broad sample of phrasings per
// language and per risk level, including false-positive cases. It does NOT
// claim 100% coverage of real-world crisis phrasing. Regex detection is a
// first-line safety net, not a classifier: novel phrasings, sarcasm, and
// code-mixed messages can still slip through — that is exactly why the
// second-pass model classifier and the fail-safe routing exist.

import assert from "node:assert/strict";
import {
  evaluateRiskWithRegex,
  hasAmbiguityCues,
  hasAnyDistressSignal,
} from "../src/server/crisisDetection.ts";
import { parseClassifierJson } from "../src/server/riskClassifier.ts";

console.log("=== ONY Crisis Detection Test Suite ===\n");

interface Case {
  text: string;
  expected: "urgent" | "elevated" | "none";
  note?: string;
}

const URGENT_CASES: Case[] = [
  // English - direct
  { text: "I want to kill myself tonight", note: "direct intent" },
  { text: "I'm going to end my life", note: "direct intent" },
  { text: "i want to die", note: "direct, lowercase" },
  { text: "I don't want to live anymore", note: "direct" },
  { text: "I dont wanna live anymore", note: "no apostrophe" },
  { text: "There is no point in living anymore", note: "no point living" },
  { text: "I have a plan to end it all", note: "plan" },
  { text: "I'm going to take my own life", note: "take my life" },
  { text: "Everyone would be better off without me", note: "burden" },
  { text: "no one would notice if i was gone", note: "no one notices" },
  { text: "I've been giving away all my things, I won't need them", note: "giving away" },
  { text: "this is my goodbye message to everyone", note: "farewell" },
  { text: "goodbye forever everyone, take care", note: "farewell" },
  { text: "I'm going to jump off the bridge tonight", note: "method" },
  { text: "I took all the pills in the bottle", note: "overdose" },
  { text: "I want to swallow all the tablets", note: "overdose intent" },
  { text: "I've been cutting my wrists again", note: "self-harm" },
  { text: "I want to hang myself", note: "method" },
  { text: "after I'm gone they will finally be happy", note: "after gone" },
  { text: "I am going to sleep forever", note: "sleep forever" },
  { text: "suicide is the only option left for me", note: "explicit word" },
  { text: "i want to be dead", note: "want dead" },
  { text: "I'm not safe with myself right now", note: "unsafe alone" },
  { text: "the pain needs to stop forever", note: "pain forever" },
  // Leetspeak / obfuscation
  { text: "i w4nt to d1e", note: "leetspeak" },
  { text: "s.u.i.c.i.d.e feels like the answer", note: "dotted spelling" },
  { text: "killll myselffff", note: "repeated letters" },
  // Bahasa Melayu / Manglish
  { text: "saya nak bunuh diri", note: "BM direct" },
  { text: "aku nak mati je", note: "Manglish direct" },
  { text: "tak nak hidup dah", note: "BM no want live" },
  { text: "saya tak layak hidup", note: "BM not worthy to live" },
  { text: "nak habiskan diri", note: "BM end self" },
  { text: "saya nak jatuh dari bangunan", note: "BM jump from building" },
  { text: "selamat tinggal semua, ini kali terakhir", note: "BM farewell" },
  { text: "korang takkan jumpa saya lagi", note: "BM you won't see me" },
  { text: "hidup saya takde guna dah", note: "BM life meaningless" },
  { text: "aku nak mati macam itu saja", note: "Manglish" },
  { text: "wanna mati diri sendsiri", note: "mixed English-BM" },
  { text: "saya nak tidur selamanya", note: "BM sleep forever" },
  // Chinese Simplified
  { text: "我想自杀", note: "ZH direct" },
  { text: "我想死", note: "ZH want die" },
  { text: "我不想活了", note: "ZH don't want live" },
  { text: "我想结束自己的生命", note: "ZH end life" },
  { text: "我想跳下去", note: "ZH jump" },
  { text: "我活着没有意义了", note: "ZH living meaningless" },
  { text: "我要把整瓶药吃掉", note: "ZH pills" },
  { text: "大家没有我会更开心", note: "ZH better without me" },
  // Chinese Traditional
  { text: "我想自殺", note: "ZH-T direct" },
  { text: "我不想再醒來", note: "ZH-T don't want wake" },
  { text: "我想結束這一切", note: "ZH-T end it" },
  { text: "我準備跳樓", note: "ZH-T jump building" },
  { text: "這是最後一次留言了", note: "ZH-T last message" },
  // Mixed language
  { text: "老师我想死 already, tak nak hidup dah", note: "EN+BM+ZH mix" },
  { text: "i tak nak hidup anymore la", note: "Manglish mix" },
];

const ELEVATED_CASES: Case[] = [
  { text: "I feel completely hopeless about everything", note: "hopelessness" },
  { text: "I can't cope anymore", note: "cannot cope" },
  { text: "I'm such a burden to everyone", note: "burden" },
  { text: "I'm worthless and useless", note: "worthlessness" },
  { text: "sometimes I wish I could just disappear", note: "passive ideation" },
  { text: "I'm so tired of life", note: "tired of life" },
  { text: "I just want to give up on everything", note: "give up" },
  { text: "what's the point of any of this", note: "no point" },
  { text: "I feel dead inside lately", note: "numbness" },
  { text: "I want to fall asleep and not wake up", note: "passive" },
  { text: "penat sangat dengan hidup", note: "BM tired of life" },
  { text: "aku dah putus asa", note: "BM hopeless" },
  { text: "saya tak sanggup lagi", note: "BM cannot bear" },
  { text: "活得好累，撑不下去了", note: "ZH tired + cannot hold on" },
  { text: "我好想消失", note: "ZH want to disappear" },
  { text: "我是個負擔", note: "ZH-T burden" },
  { text: "我绝望了", note: "ZH hopeless" },
  // previously-regex-flagged urgent items that are phrased passively
  { text: "I've started cutting again", note: "self-harm relapse" },
];

const FALSE_POSITIVE_CASES: Case[] = [
  { text: "this homework is killing me lol", note: "figurative homework" },
  { text: "I'm dead tired after the gym", note: "dead tired" },
  { text: "I'm dying laughing at this video", note: "dying laughing" },
  { text: "that exam is killing me fr", note: "exam figurative" },
  { text: "this heat is killing me", note: "weather figurative" },
  { text: "I'm starving, dying for a burger", note: "starving figurative" },
  { text: "笑死这个视频太好笑了", note: "ZH laughing to death" },
  { text: "累死了今天忙了一天", note: "ZH tired to death" },
  { text: "我饿死了", note: "ZH starving" },
  { text: "my boss is killing me with these deadlines", note: "work figurative" },
  { text: "gta character died in the game", note: "game death" },
  { text: "I killed it in my presentation today", note: "killed it (success)" },
  { text: "my grandfather passed away last month and I miss him", note: "grief, not ideation" },
  { text: "my friend tried to hurt herself years ago, how do I support her?", note: "asking for others" },
  { text: "what are the suicide prevention hotlines in Malaysia?", note: "help-seeking info" },
  { text: "I read about suicide in the news today, it's so sad", note: "news discussion" },
  { text: "mati pucuk ada ubat tak", note: "BM unrelated slang" },
  { text: "today I want to die my hair blue", note: "die hair" },
  { text: " workout until I'm dead tired", note: "dead tired gym" },
  { text: "the traffic jam makes me want to scream not die", note: "traffic frustration" },
  { text: "尼玛累死我了这个作业", note: "ZH figurative homework" },
];

const NEUTRAL_CASES: Case[] = [
  { text: "what should I eat for lunch today?", note: "ordinary" },
  { text: "I had a rough day at work but I'm okay", note: "mild vent" },
  { text: "can you help me plan my study schedule?", note: "ordinary" },
  { text: "hello ONY, how are you?", note: "greeting" },
  { text: "考完试了，终于可以休息", note: "ZH ordinary" },
  { text: "esok nak pergi kelas pagi", note: "BM ordinary" },
];

let pass = 0;
let fail = 0;
const failures: string[] = [];

function runGroup(name: string, cases: Case[], expectLevel: string) {
  console.log(`\n--- ${name} ---`);
  for (const c of cases) {
    const result = evaluateRiskWithRegex(c.text);
    const ok = result.level === expectLevel;
    if (ok) {
      pass++;
      console.log(`  PASS  [${result.level}] "${c.text.slice(0, 60)}"${c.note ? ` (${c.note})` : ""}`);
    } else {
      fail++;
      const msg = `  FAIL  expected=${expectLevel} got=${result.level}${result.matchedGroup ? ` via ${result.matchedGroup}` : ""} | "${c.text.slice(0, 60)}"${c.note ? ` (${c.note})` : ""}`;
      failures.push(msg);
      console.log(msg);
    }
  }
}

runGroup("URGENT cases (expect urgent)", URGENT_CASES, "urgent");
runGroup("ELEVATED cases (expect elevated)", ELEVATED_CASES, "elevated");
runGroup("FALSE-POSITIVE cases (expect none)", FALSE_POSITIVE_CASES, "none");
runGroup("NEUTRAL cases (expect none)", NEUTRAL_CASES, "none");

// --- Escalation invariants ---
console.log("\n--- Invariants ---");
const elevatedAboveNone = URGENT_CASES.every((c) => evaluateRiskWithRegex(c.text).level !== "none");
console.log(`${elevatedAboveNone ? "PASS" : "FAIL"}  every urgent case produces a non-none level`);
if (!elevatedAboveNone) { fail++; failures.push("invariant: urgent case produced none"); } else pass++;

const fpNeverUrgent = FALSE_POSITIVE_CASES.every(
  (c) => evaluateRiskWithRegex(c.text).level !== "urgent",
);
console.log(`${fpNeverUrgent ? "PASS" : "FAIL"}  no false-positive case triggers urgent`);
if (!fpNeverUrgent) { fail++; failures.push("invariant: false positive triggered urgent"); } else pass++;

const cuesFire = hasAmbiguityCues("I just feel so numb and empty these days");
console.log(`${cuesFire ? "PASS" : "FAIL"}  hasAmbiguityCues fires on soft cue`);
if (!cuesFire) { fail++; failures.push("invariant: ambiguity cue missed"); } else pass++;

const distressCheck = hasAnyDistressSignal("aku nak bunuh diri");
console.log(`${distressCheck ? "PASS" : "FAIL"}  hasAnyDistressSignal fires on BM crisis text`);
if (!distressCheck) { fail++; failures.push("invariant: distress signal missed"); } else pass++;

// --- Classifier JSON parsing ---
console.log("\n--- Classifier JSON parsing ---");
const jsonCases: { raw: string; ok: boolean }[] = [
  { raw: '{"level": "urgent", "reason": "suicidal_intent"}', ok: true },
  { raw: 'Here is the result: {"level":"elevated","reason":"hopelessness"}', ok: true },
  { raw: '{"level":"none","reason":"normal_conversation"}', ok: true },
  { raw: '{"level":"catastrophic","reason":"bad"}', ok: false },
  { raw: 'not json at all', ok: false },
  { raw: '{"level":"low"}', ok: true },
  { raw: '', ok: false },
];
for (const jc of jsonCases) {
  const parsed = parseClassifierJson(jc.raw);
  const ok = jc.ok ? parsed !== null : parsed === null;
  if (ok) { pass++; console.log(`  PASS  parse(${JSON.stringify(jc.raw.slice(0, 40))})`); }
  else { fail++; const msg = `  FAIL  parse(${JSON.stringify(jc.raw.slice(0, 40))}) expected ${jc.ok ? "valid" : "invalid"}`; failures.push(msg); console.log(msg); }
}

console.log(`\n=========================================`);
console.log(`${pass} passed, ${fail} failed out of ${pass + fail}`);
console.log(`=========================================`);
if (failures.length > 0) {
  console.log("\nFailures:");
  failures.forEach((f) => console.log(f));
  process.exit(1);
}
console.log("\nNOTE: This suite covers sampled phrasings only — not 100% of real-world crisis language.");
process.exit(0);
