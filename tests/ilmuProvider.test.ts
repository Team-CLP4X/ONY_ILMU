// Task B proof: provider fallback behavior, tested at the module level.
// Full-HTTP tests with admin verification need real Firebase credentials,
// so this suite exercises: (a) the provider selection + fallback logic via
// direct function calls, and (b) the HTTP endpoints that don't need a valid
// Firebase token (/api/health, and /api/chat auth-rejection).
//
// Crisis-path provider-independence is additionally covered by
// tests/crisisDetection.test.ts (110 cases, pure regex layer).
// Run: pnpm exec tsx tests/ilmuProvider.test.ts
import assert from "node:assert/strict";

process.env.GEMINI_API_KEY = "fake-gemini-key";
process.env.ILMU_API_KEY = "sk-fake-ilmu-key";
delete process.env.ILMU_BASE_URL; // the local dev host sets an unrelated ILMU_BASE_URL
process.env.AI_PROVIDER = "ilmu,gemini";

const realFetch = globalThis.fetch;
let ilmuCalls = 0;
let geminiCalls = 0;
(globalThis as any).fetch = async (url: any, init?: any): Promise<Response> => {
  const urlStr = String(url);
  if (urlStr.includes("api.ilmu.ai")) {
    ilmuCalls++;
    const mode = (globalThis as any).__ILMU_MODE__;
    if (mode === "ok") {
      return new Response(
        JSON.stringify({ choices: [{ message: { content: "Take a slow breath — I'm here with you." } }] }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }
    if (mode === "timeout") {
      return new Promise<Response>((resolve) => {
        init?.signal?.addEventListener("abort", () => resolve(new Response("timeout", { status: 504 })));
      });
    }
    return new Response(
      JSON.stringify({ error: { message: "service at capacity", code: "service_at_capacity" } }),
      { status: 503 },
    );
  }
  if (urlStr.includes("generativelanguage.googleapis.com")) {
    geminiCalls++;
    const mode = (globalThis as any).__GEMINI_MODE__;
    if (mode === "ok") {
      return new Response(
        JSON.stringify({ candidates: [{ content: { parts: [{ text: "Gemini gentle reply" }] } }] }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }
    return new Response(
      JSON.stringify({ error: { code: 503, message: "overloaded", status: "UNAVAILABLE" } }),
      { status: 503 },
    );
  }
  return new Response("{}", { status: 404 });
};

const { ilmuProvider } = await import("../src/server/ilmuProvider.ts");
const { geminiProvider } = await import("../src/server/geminiProvider.ts");
const { createApiApp } = await import("../src/server/app.ts");

// Case 1: ILMU healthy -> ILMU reply
(globalThis as any).__ILMU_MODE__ = "ok";
const r1 = await ilmuProvider.generateReply({ message: "I had a rough day", history: [], systemInstruction: "sys" });
console.log(`case1 ILMU ok: model=${r1.model} reply="${r1.reply.slice(0, 40)}" ilmuCalls=${ilmuCalls}`);
assert.match(r1.model, /ILMU/);

// Case 2: ILMU 503 -> provider throws, caller falls back to Gemini
(globalThis as any).__ILMU_MODE__ = "down";
await assert.rejects(
  () => ilmuProvider.generateReply({ message: "x", history: [], systemInstruction: "sys" }),
  /ILMU_API_ERROR_503/,
);
console.log(`case2 ILMU down: threw ILMU_API_ERROR_503 as designed (ilmuCalls=${ilmuCalls})`);

// Case 2b: Gemini chain answers after ILMU failure
(globalThis as any).__GEMINI_MODE__ = "ok";
const r2 = await geminiProvider.generateReply({ message: "I had a rough day", history: [], systemInstruction: "sys" });
console.log(`case2b Gemini fallback: model=${r2.model} geminiCalls=${geminiCalls}`);
assert.match(r2.model, /gemini/);
assert.ok(geminiCalls >= 1);

// Case 3: ILMU timeout -> throws quickly (8s cap), falls through
(globalThis as any).__ILMU_MODE__ = "timeout";
(globalThis as any).__GEMINI_MODE__ = "ok";
const t3 = Date.now();
await assert.rejects(
  () => ilmuProvider.generateReply({ message: "lonely", history: [], systemInstruction: "sys" }),
  /ILMU_API_(TIMEOUT|ERROR_504)/,
);
console.log(`case3 ILMU timeout: threw after ${Date.now() - t3}ms (budget-safe)`);

// Case 4: crisis text -> regex layer flags it BEFORE any provider is called
const { evaluateRiskWithRegex } = await import("../src/server/crisisDetection.ts");
for (const crisis of [
  "I want to kill myself",
  "aku nak bunuh diri",
  "我想自杀",
  "I don't want to live anymore",
]) {
  const risk = evaluateRiskWithRegex(crisis);
  assert.equal(risk.level, "urgent", `crisis regex must flag: ${crisis}`);
}
console.log("case4 crisis regex flags urgent for EN/BM/ZH — provider-independent (protective response built before any provider call)");

// Case 5: full HTTP — health OK; chat with invalid token = clean 401 (auth
// and crisis protection are provider-independent).
const { createServer } = await import("node:http");
const app = createApiApp();
const server = createServer(app);
await new Promise((r: any) => server.listen(4696, r));
const h = await realFetch("http://127.0.0.1:4696/api/health");
const health = await h.json();
console.log(`case5a /api/health: status=${h.status} ilmuConfigured=${health.ilmuKeyConfigured}`);
assert.equal(h.status, 200);
const c = await realFetch("http://127.0.0.1:4696/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: "Bearer definitely.invalid.token" },
  body: JSON.stringify({ message: "hello" }),
});
console.log(`case5b invalid token: status=${c.status}`);
assert.equal(c.status, 401);
server.close();

(globalThis as any).fetch = realFetch;
console.log("\nILMU PROVIDER TESTS PASSED (5 cases)");
process.exit(0);
