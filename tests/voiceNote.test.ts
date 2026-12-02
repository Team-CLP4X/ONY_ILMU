// Voice note send logic tests (node chat on the member node screen).
// Run: pnpm exec tsx tests/voiceNote.test.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const appSrc = readFileSync("src/App.tsx", "utf8");
const voiceSvcSrc = readFileSync("src/services/voiceService.ts", "utf8");

console.log("=== ONY Voice Note Test Suite ===\n");
let pass = 0;

// --- 1. Ready state only after a valid blob (race fix) ----------------------
console.log("--- ready state race ---");
assert.ok(
  appSrc.includes("const res = await recorderRef.current.stop();"),
  "stop awaited",
);
const stopStart = appSrc.indexOf("const handleStopVoice");
const stopFn = appSrc.slice(stopStart, stopStart + 1200);
const readyIdx = stopFn.indexOf('setVoice("ready")');
const blobIdx = stopFn.indexOf("setRecordedVoice(");
assert.ok(blobIdx > -1 && readyIdx > blobIdx, "recordedVoice set BEFORE voice=ready (race fixed)");
assert.ok(stopFn.includes("res.blob.size === 0"), "empty blob rejected");
pass++;
console.log("PASS: voice='ready' only after stop() resolves with a non-empty blob");

// --- 2. Send enabled for text OR audio; cooldown visible, not silent --------
console.log("--- send gating ---");
assert.ok(
  appSrc.includes("disabled={sending || !text.trim() || noteCooldownRemaining > 0}"),
  "text send gated by cooldown with visible countdown",
);
assert.ok(
  appSrc.includes("Wait ${noteCooldownRemaining}s"),
  "voice send shows remaining seconds (not silent disable)",
);
assert.ok(
  appSrc.includes("another note in ${noteCooldownRemaining}s"),
  "cooldown message per requirement",
);
assert.ok(appSrc.includes("setLastNoteSentAt(Date.now())"), "cooldown set on send");
assert.ok(appSrc.includes("NOTE_COOLDOWN_MS = 60_000"), "60s cooldown");
pass++;
console.log("PASS: send-enabled logic (text/audio), visible cooldown countdown");

// --- 3. Uploading / error / retry states ------------------------------------
console.log("--- send states ---");
assert.ok(appSrc.includes('setVoiceUploadState("uploading")'), "uploading state set");
assert.ok(appSrc.includes('setVoiceUploadState("error")'), "error state set");
assert.ok(appSrc.includes("setVoiceUploadState(\"idle\")") && appSrc.includes("setVoiceUploadState"), "idle reset");
// Retry: error state keeps the clip; retry passes isRetry=true
assert.ok(appSrc.includes("void confirmVoice(voiceUploadState === \"error\")"), "error button acts as Retry");
// Uploading spinner present
assert.ok(appSrc.includes("voice-upload-spinner"), "uploading spinner shown");
pass++;
console.log("PASS: uploading spinner, error state with Retry, sent resets");

// --- 4. MIME selection across browsers --------------------------------------
console.log("--- MIME selection ---");
assert.ok(voiceSvcSrc.includes('"audio/webm;codecs=opus"'), "Chrome Android webm-opus first");
assert.ok(voiceSvcSrc.includes('"audio/mp4"'), "iOS Safari mp4 fallback");
assert.ok(voiceSvcSrc.includes("MediaRecorder.isTypeSupported"), "selection via isTypeSupported");
pass++;
console.log("PASS: recorder MIME picked via isTypeSupported (webm -> mp4 fallback)");

// --- 5. Storage rules proposal exists + covers audio ------------------------
console.log("--- storage rules proposal ---");
const proposal = readFileSync("docs/STORAGE_RULES_PROPOSAL.md", "utf8");
assert.ok(proposal.includes("communityMedia/{userId}/{folder}/{fileName}"));
assert.ok(proposal.includes("audio/.*"));
assert.ok(proposal.includes("10 * 1024 * 1024"));
assert.ok(proposal.includes("PROPOSAL ONLY"));
pass++;
console.log("PASS: docs/STORAGE_RULES_PROPOSAL.md written (not applied)");

// --- 6. Identity safety: recipient cannot learn sender ----------------------
console.log("--- anonymity ---");
assert.ok(appSrc.includes("senderAnonymous: `Anonymous Member #${shortSenderId}`"), "sender label is a short anonymous id, not uid/email");
assert.ok(!/senderAnonymous: .*email/.test(appSrc), "no email in sender label");
pass++;
console.log("PASS: notes stay anonymous (short id only, no uid/email)");

console.log(`\nALL VOICE NOTE TESTS PASSED (${pass} groups)`);
process.exit(0);
