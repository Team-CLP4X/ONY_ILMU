// Community document normalizer tests — weird production shapes.
// Run: pnpm exec tsx tests/communityNormalizer.test.ts
import assert from "node:assert/strict";
import {
  normalizeGlobeUser,
  normalizeCommunityMessage,
  normalizeCommunityPost,
  normalizePostComment,
  safeIsoDate,
  safeString,
  safeNumber,
  safeBool,
  safeArray,
  safeText,
  clampLon,
  clampLat,
} from "../src/utils/communityNormalizer";

console.log("=== ONY Community Normalizer Test Suite ===\n");
let pass = 0;

// --- 1. Globe user: weird shapes never throw, always safe -------------------
console.log("--- normalizeGlobeUser ---");
const weirdNodes: [string, unknown][] = [
  ["missing mood entirely", { discoverable: true }],
  ["moodKey number", { moodKey: 3, moodLabel: 3, discoverable: true }],
  ["moodKey null", { moodKey: null, moodLabel: null, discoverable: true }],
  ["moodGlow number", { moodGlow: 42, discoverable: true }],
  ["moodGlow array", { moodGlow: ["bright"], discoverable: true }],
  ["lon/lat strings", { lon: "101.69", lat: "3.14", discoverable: true }],
  ["lon/lat null", { lon: null, lat: null, discoverable: true }],
  ["lon/lat objects", { lon: { a: 1 }, lat: [2], discoverable: true }],
  ["id string", { id: "922063", discoverable: true }],
  ["id negative", { id: -5, discoverable: true }],
  ["updatedAt Timestamp obj", { updatedAt: { seconds: 1764800000, nanoseconds: 0 }, discoverable: true }],
  ["updatedAt ISO string", { updatedAt: "2026-12-04T10:00:00.000Z", discoverable: true }],
  ["updatedAt epoch millis", { updatedAt: 1764800000000, discoverable: true }],
  ["huge strings", { moodLabel: "x".repeat(5000), regionName: "y".repeat(9000), discoverable: true }],
  ["region as object", { regionName: { country: "Thailand" }, discoverable: true }],
  ["array as document", ["not", "an", "object"]],
  ["null document", null],
  ["empty", {}],
];
for (const [label, shape] of weirdNodes) {
  const n = normalizeGlobeUser("doc_" + label.replace(/\W/g, "_"), shape, "me");
  assert.equal(typeof n.ownerUid, "string", `${label}: ownerUid string`);
  assert.ok(Number.isFinite(n.lon) && n.lon >= -180 && n.lon <= 180, `${label}: lon clamped`);
  assert.ok(Number.isFinite(n.lat) && n.lat >= -85 && n.lat <= 85, `${label}: lat clamped`);
  assert.equal(typeof n.discoverable, "boolean", `${label}: discoverable bool`);
  assert.ok(["bright", "soft", "dim", "neutral"].includes(n.moodGlow), `${label}: moodGlow valid`);
  assert.equal(typeof n.moodLabel, "string", `${label}: moodLabel string`);
  if (label.includes("huge")) {
    assert.ok(n.moodLabel.length <= 60, "huge moodLabel capped");
    assert.ok((n.regionName || "").length <= 120, "huge regionName capped");
  }
  if (label === "lon/lat strings") {
    assert.ok(Math.abs(n.lon - 101.69) < 0.01, "numeric string coerced");
  }
  if (label === "lon/lat null") {
    assert.ok(Math.abs(n.lon - 101.6869) < 0.01, "null lon -> default KL");
  }
  if (label === "moodKey number") {
    assert.equal(n.moodLabel, "3", "number moodLabel coerced to string");
  }
  if (label === "updatedAt Timestamp obj") {
    assert.ok(n.updatedAt && n.updatedAt.startsWith("2025-12-0"), "Timestamp {seconds} -> ISO");
  }
}
pass++;
console.log(`PASS: ${weirdNodes.length} weird node shapes normalized without throwing`);

// --- 2. Community message: weird shapes -------------------------------------
console.log("--- normalizeCommunityMessage ---");
const weirdMsgs: [string, unknown][] = [
  ["no kind (default text)", { text: "hi" }],
  ["kind garbage", { kind: "carrier-pigeon", text: "hi" }],
  ["text as number", { text: 12345 }],
  ["text as object", { text: { body: "hi" } }],
  ["audioUrl not http", { kind: "voice", audioUrl: "javascript:alert(1)", text: "v" }],
  ["createdAt ISO", { createdAt: "2026-12-04T09:00:00Z", text: "x" }],
  ["createdAt Timestamp", { createdAt: { seconds: 1764838800, nanoseconds: 0 }, text: "x" }],
  ["createdAt missing", { text: "x" }],
  ["huge text", { text: "z".repeat(9000) }],
  ["isRead string", { isRead: "true", text: "x" }],
  ["null doc", null],
];
for (const [label, shape] of weirdMsgs) {
  const m = normalizeCommunityMessage("msg1", shape);
  assert.equal(typeof m.text, "string", `${label}: text string`);
  assert.ok(m.text.length <= 2200, `${label}: text capped`);
  assert.equal(typeof m.createdAt, "string", `${label}: createdAt string`);
  assert.ok(["text", "voice"].includes(m.kind), `${label}: kind valid`);
  if (label.includes("audioUrl not http")) {
    assert.equal(m.audioUrl, undefined, "non-http audioUrl dropped (security)");
  }
  if (label.includes("createdAt Timestamp")) {
    assert.ok(m.createdAt.startsWith("2025-12-0"), "Timestamp {seconds} -> ISO");
  }
  if (label === "huge text") {
    assert.ok(m.text.length <= 2200, "huge text capped");
  }
  if (label === "isRead string") {
    assert.equal(m.isRead, true, "'true' string coerced");
  }
}
pass++;
console.log(`PASS: ${weirdMsgs.length} weird message shapes normalized`);

// --- 3. Community post: weird shapes ----------------------------------------
console.log("--- normalizeCommunityPost ---");
const weirdPosts: [string, unknown][] = [
  ["comments as number", { comments: 42, title: "t" }],
  ["comments as object", { comments: { a: 1 }, title: "t" }],
  ["comments with broken items", { comments: [null, "text", { id: "ok", text: "fine" }], title: "t" }],
  ["likeRecords garbage", { likeRecords: "nope", title: "t" }],
  ["moderationStatus garbage", { moderationStatus: "hacked", title: "t" }],
  ["media garbage", { media: "video", title: "t" }],
  ["createdAt epoch seconds", { createdAt: 1764800000, title: "t" }],
  ["title huge", { title: "t".repeat(3000) }],
  ["missing everything", {}],
  ["null", null],
];
for (const [label, shape] of weirdPosts) {
  const p2 = normalizeCommunityPost("post1", shape);
  assert.equal(typeof p2.title, "string", `${label}: title string`);
  assert.ok(p2.title.length <= 200, `${label}: title capped`);
  assert.ok(p2.likes >= 0, `${label}: likes non-negative`);
  assert.ok(["visible", "flagged_review"].includes(p2.moderationStatus || "visible"), `${label}: moderation valid`);
  assert.ok(Array.isArray(p2.comments), `${label}: comments array`);
  assert.ok(Array.isArray(p2.likeRecords), `${label}: likeRecords array`);
  if (label === "comments with broken items") {
    assert.equal(p2.comments.length, 1, "broken comment items dropped, valid kept");
    assert.equal(p2.comments[0].text, "fine");
  }
  if (label === "createdAt epoch seconds") {
    assert.ok(p2.createdAt.startsWith("2025-12-0"), "epoch seconds -> ISO");
  }
}
pass++;
console.log(`PASS: ${weirdPosts.length} weird post shapes normalized`);

// --- 4. Comment normalization ------------------------------------------------
console.log("--- normalizePostComment ---");
const brokenComment = normalizePostComment({ id: "", text: "no id" });
assert.equal(brokenComment, null, "comment without id dropped");
const okComment = normalizePostComment({
  id: "c1",
  text: 999,
  replies: [{ id: "r1", text: "reply" }, "junk", null],
});
assert.ok(okComment && okComment.replies.length === 1, "valid reply kept, junk dropped");
pass++;
console.log("PASS: comments without id dropped; replies filtered");

// --- 5. Timestamp coercion table ---------------------------------------------
console.log("--- safeIsoDate ---");
const ts: [string, unknown, string][] = [
  ["ISO string", "2026-12-04T10:00:00.000Z", "2026-12-04"],
  ["epoch seconds", 1764838800, "2025-12-0"],
  ["epoch millis", 1764838800000, "2025-12-0"],
  ["{seconds, nanos}", { seconds: 1764838800, nanoseconds: 500000000 }, "2025-12-0"],
  ["null", null, ""],
  ["undefined", undefined, ""],
  ["garbage string", "not a date", ""],
  ["object no seconds", { foo: 1 }, ""],
];
for (const [label, input, expectPrefix] of ts) {
  const out = safeIsoDate(input);
  assert.ok(out.startsWith(expectPrefix), `${label}: expected prefix ${expectPrefix}, got ${out}`);
}
pass++;
console.log("PASS: Timestamps (instance/seconds/millis/ISO/{seconds,nanos}) -> ISO");

// --- 6. Scalar helpers --------------------------------------------------------
console.log("--- scalar helpers ---");
assert.equal(safeString(42), "42");
assert.equal(safeString({ a: 1 }, "fb"), "fb");
assert.equal(safeString(["x"], "fb"), "fb");
assert.equal(safeNumber("12.5"), 12.5);
assert.equal(safeNumber({ seconds: 7 }), 7);
assert.equal(safeNumber("abc", 9), 9);
assert.equal(safeBool(1), true);
assert.equal(safeBool("false"), false);
assert.equal(safeBool("banana", true), true);
assert.deepEqual(safeArray("nope", (x) => x), []);
assert.equal(safeText("a".repeat(50), "", 10).length, 10);
assert.equal(safeText(null, "fb"), "fb");
assert.equal(clampLon(500), 180);
assert.equal(clampLat(-900), -85);
pass++;
console.log("PASS: scalar coercions (string/number/bool/array/text/clamps)");

console.log(`\nALL NORMALIZER TESTS PASSED (${pass} groups)`);
process.exit(0);
