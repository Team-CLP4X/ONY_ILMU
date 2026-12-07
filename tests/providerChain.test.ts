// Multi-key provider fallback chain tests: ilmu-1 -> ilmu-2 -> gemini.
// Run: pnpm exec tsx tests/providerChain.test.ts
//
// HTTP calls are fully mocked (no real keys, no network). Firebase auth is
// satisfied via the Auth Emulator path: FIREBASE_AUTH_EMULATOR_HOST points at
// a fake accounts:lookup server started by this suite, and the test JWTs are
// unsigned (alg=none) — exactly what firebase-admin's emulator mode accepts.
// Full /api/chat requests therefore run through the real route code,
// including the X-ONY-Provider header and safe-fallback responses.
import assert from "node:assert/strict";
import http from "node:http";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// ---- env (before importing server code) ----
process.env.GEMINI_API_KEY = "fake-gemini-key";
process.env.AI_PROVIDER = "ilmu,gemini";
// Short cooldowns so expiry/reset cases run in ~1s, not minutes. Values must
// be >= 1000 (the env parser's minimum) or they silently fall back to defaults.
process.env.AI_QUOTA_COOLDOWN_MS = "1200";
process.env.AI_QUOTA_COOLDOWN_MAX_MS = "1200";
process.env.AI_AUTH_COOLDOWN_MS = "1200";
process.env.AI_TRANSIENT_COOLDOWN_MS = "1200";
process.env.AI_CHAIN_TOTAL_TIMEOUT_MS = "5000";
process.env.AI_CHAIN_ATTEMPT_TIMEOUT_MS = "1000";
delete process.env.ILMU_BASE_URL;
delete process.env.ILMU_API_BASE_URL;
delete process.env.ILMU_API_KEY;
delete process.env.ILMU_API_KEY_1;
delete process.env.ILMU_API_KEY_2;
delete process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON;

const PROJECT_ID = "gen-lang-client-0890860136";
process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9199";

// ---- fake auth emulator ----
const authServer = http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    if (req.url?.includes("accounts:lookup")) {
      const parsed = JSON.parse(body || "{}") as { localId?: string[] };
      const users = (parsed.localId || []).map((uid) => ({
        localId: uid,
        email: "test@example.com",
        emailVerified: true,
        disabled: false,
      }));
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ kind: "identitytoolkit#GetAccountInfoResponse", users }));
      return;
    }
    res.writeHead(404);
    res.end("{}");
  });
});
await new Promise<void>((resolve) => authServer.listen(9199, "127.0.0.1", resolve));

function makeTestToken(): string {
  const jwt = require("jsonwebtoken");
  const now = Math.floor(Date.now() / 1000);
  return jwt.sign(
    {
      iss: `https://securetoken.google.com/${PROJECT_ID}`,
      aud: PROJECT_ID,
      auth_time: now,
      sub: "chain-test-user",
      iat: now,
      exp: now + 3600,
      email: "test@example.com",
    },
    "",
    { algorithm: "none" },
  );
}
const ID_TOKEN = makeTestToken();

// ---- fetch mocking: ILMU (per key), Gemini, capture secrets ----
type IlmuMode =
  | "ok"
  | "429-rate"
  | "429-billing"
  | "402"
  | "401"
  | "503"
  | "timeout"
  | "empty"
  | "400";

const realFetch = globalThis.fetch;
const state = {
  ilmu1: { mode: "ok" as IlmuMode, calls: 0, retryAfter: "30" },
  ilmu2: { mode: "ok" as IlmuMode, calls: 0, retryAfter: "30" },
  gemini: { mode: "ok" as "ok" | "429" | "503", calls: 0 },
};

// Collect every console line to assert no key material ever appears.
const loggedLines: string[] = [];
const origInfo = console.info;
const origWarn = console.warn;
const origError = console.error;
console.info = (...args: unknown[]) => {
  const line = args.join(" ");
  loggedLines.push(line);
  origInfo(...args);
};
console.warn = (...args: unknown[]) => {
  const line = args.join(" ");
  loggedLines.push(line);
  origWarn(...args);
};
console.error = (...args: unknown[]) => {
  const line = args.map((a) => (typeof a === "string" ? a : (a as { message?: string })?.message || String(a))).join(" ");
  loggedLines.push(line);
  origError(...args);
};

(globalThis as { fetch: unknown }).fetch = async (
  url: unknown,
  init?: { headers?: Record<string, string>; signal?: AbortSignal },
): Promise<Response> => {
  const urlStr = String(url);
  const authHeader = init?.headers?.Authorization || "";
  if (urlStr.includes("api.ilmu.ai")) {
    // Which key is which: bearer value, NEVER logged.
    const isKey2 = authHeader.includes("sk-ilmu-key-2");
    const st = isKey2 ? state.ilmu2 : state.ilmu1;
    st.calls++;
    switch (st.mode) {
      case "ok":
        return new Response(
          JSON.stringify({ choices: [{ message: { content: "ILMU reply from " + (isKey2 ? "key2" : "key1") } }] }),
          { status: 200 },
        );
      case "429-rate":
        return new Response(
          JSON.stringify({ error: { message: "Rate limit exceeded. Please retry after a short delay.", type: "rate_limit_error", code: "rate_limit_exceeded" } }),
          { status: 429, headers: { "x-ilmu-error-code": "rate_limit.exceeded", "Retry-After": st.retryAfter } },
        );
      case "429-billing":
        return new Response(
          JSON.stringify({ error: { message: "Monthly token allocation exhausted.", type: "rate_limit_error", code: "rate_limit_exceeded" } }),
          { status: 429, headers: { "x-ilmu-error-code": "billing.token_quota_exhausted" } },
        );
      case "402":
        return new Response(
          JSON.stringify({ error: { message: "Insufficient credit balance.", type: "billing_error", code: "insufficient_quota" } }),
          { status: 402, headers: { "x-ilmu-error-code": "billing.no_allocation" } },
        );
      case "401":
        return new Response(
          JSON.stringify({ error: { message: "API key is missing, malformed, or revoked", type: "authentication_error", code: "invalid_api_key" } }),
          { status: 401 },
        );
      case "503":
        return new Response(
          JSON.stringify({ error: { message: "service at capacity", type: "api_error", code: "service_at_capacity" } }),
          { status: 503 },
        );
      case "400":
        return new Response(
          JSON.stringify({ error: { message: "messages: context too long", type: "invalid_request_error", code: "context_length_exceeded", param: "messages" } }),
          { status: 400 },
        );
      case "empty":
        return new Response(JSON.stringify({ choices: [{ message: { content: "" } }] }), { status: 200 });
      case "timeout":
        return new Promise<Response>((resolve) => {
          init?.signal?.addEventListener("abort", () => resolve(new Response("late", { status: 504 })));
        });
    }
  }
  if (urlStr.includes("generativelanguage.googleapis.com")) {
    state.gemini.calls++;
    if (state.gemini.mode === "ok") {
      return new Response(
        JSON.stringify({ candidates: [{ content: { parts: [{ text: "Gemini fallback reply" }] } }] }),
        { status: 200 },
      );
    }
    if (state.gemini.mode === "429") {
      return new Response(
        JSON.stringify({ error: { code: 429, message: "quota exhausted for the day", status: "RESOURCE_EXHAUSTED" } }),
        { status: 429 },
      );
    }
    return new Response(
      JSON.stringify({ error: { code: 503, message: "overloaded", status: "UNAVAILABLE" } }),
      { status: 503 },
    );
  }
  return new Response("{}", { status: 404 });
};

// Import server modules fresh.
const { resetChainStateForTests, getProviderChainHealth, getLastSuccessfulProvider } = await import(
  "../src/server/providerChain.ts"
);
const { createApiApp } = await import("../src/server/app.ts");
const { createServer } = await import("node:http");

const app = createApiApp();
const server = createServer(app);
await new Promise<void>((resolve) => server.listen(4697, "127.0.0.1", resolve));
const CHAT_URL = "http://127.0.0.1:4697/api/chat";
const HEALTH_URL = "http://127.0.0.1:4697/api/health";

async function chat(
  message: string,
  extra: Record<string, unknown> = {},
): Promise<{ status: number; headers: Headers; body: any }> {
  const res = await realFetch(CHAT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${ID_TOKEN}` },
    body: JSON.stringify({ message, ...extra }),
  });
  return { status: res.status, headers: res.headers, body: await res.json() };
}

function health(): Promise<any> {
  return realFetch(HEALTH_URL).then((r) => r.json());
}

function resetState(): void {
  resetChainStateForTests();
  state.ilmu1 = { mode: "ok", calls: 0, retryAfter: "30" };
  state.ilmu2 = { mode: "ok", calls: 0, retryAfter: "30" };
  state.gemini = { mode: "ok", calls: 0 };
}

function setKeys(key1: boolean, key2: boolean): void {
  if (key1) process.env.ILMU_API_KEY_1 = "sk-ilmu-key-1";
  else delete process.env.ILMU_API_KEY_1;
  if (key2) process.env.ILMU_API_KEY_2 = "sk-ilmu-key-2";
  else delete process.env.ILMU_API_KEY_2;
}

function resetCounts(): void {
  state.ilmu1.calls = 0;
  state.ilmu2.calls = 0;
  state.gemini.calls = 0;
}

let passed = 0;
function report(name: string, detail: string): void {
  console.log(`  PASS ${name} — ${detail}`);
  passed++;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

try {
  // ============ Setup: both ILMU keys ============
  setKeys(true, true);
  resetState();
  console.log("\n=== Provider chain tests ===");

  // 1. A succeeds -> B and Gemini never called
  {
    resetCounts();
    const r = await chat("I had a rough day");
    assert.equal(r.status, 200);
    assert.match(r.body.message, /key1/);
    assert.equal(r.headers.get("x-ony-provider"), "ilmu-1");
    assert.equal(state.ilmu1.calls, 1);
    assert.equal(state.ilmu2.calls, 0);
    assert.equal(state.gemini.calls, 0);
    const h = await health();
    const ilmu1 = h.providers.find((p: any) => p.id === "ilmu-1");
    assert.equal(ilmu1.state, "ready");
    assert.equal(h.lastSuccessfulProvider, "ilmu-1");
    report("A succeeds", "B/Gemini never called, X-ONY-Provider=ilmu-1, health ready");
  }

  // 2. A 429 -> B answers, A cooldown, next request skips A
  {
    resetCounts();
    state.ilmu1.mode = "429-rate";
    const r = await chat("feeling low");
    assert.equal(r.status, 200);
    assert.match(r.body.message, /key2/);
    assert.equal(r.headers.get("x-ony-provider"), "ilmu-2");
    assert.equal(state.ilmu1.calls, 1);
    assert.equal(state.ilmu2.calls, 1);
    const h = await health();
    const ilmu1 = h.providers.find((p: any) => p.id === "ilmu-1");
    assert.equal(ilmu1.state, "cooling_down");
    assert.ok(ilmu1.retryAfterSeconds > 0, "cooldown seconds > 0");
    // next request skips A entirely
    resetCounts();
    state.ilmu1.mode = "ok"; // if (wrongly) called it would succeed — the assert on calls proves the skip
    const r2 = await chat("second message");
    assert.match(r2.body.message, /key2/);
    assert.equal(state.ilmu1.calls, 0, "A must be skipped while in cooldown");
    assert.equal(state.ilmu2.calls, 1);
    report("A 429 -> B answers", "A cooling_down, next request skips A (0 calls)");
  }

  // 3. A and B both 429 -> Gemini answers
  {
    resetState();
    resetCounts();
    state.ilmu1.mode = "429-billing";
    state.ilmu2.mode = "429-rate";
    const r = await chat("tired today");
    assert.equal(r.status, 200);
    assert.match(r.body.message, /Gemini/);
    assert.equal(r.headers.get("x-ony-provider"), "gemini");
    const h = await health();
    assert.equal(h.providers.find((p: any) => p.id === "ilmu-1").state, "cooling_down");
    assert.equal(h.providers.find((p: any) => p.id === "ilmu-2").state, "cooling_down");
    assert.equal(h.providers.find((p: any) => p.id === "gemini").state, "ready");
    report("A+B 429 -> Gemini", "both ILMU keys cooling_down, gemini answered");
  }

  // 4. All fail -> safe fallback with helplines
  {
    resetState();
    resetCounts();
    state.ilmu1.mode = "503";
    state.ilmu2.mode = "503";
    state.gemini.mode = "503";
    const r = await chat("hello there");
    assert.equal(r.status, 200);
    assert.ok(r.body.message.length > 0, "fallback message present");
    assert.ok(/15555|Befrienders|999/.test(r.body.message), "helplines present in fallback");
    assert.ok(/temporary disruption|gangguan|服务暂时中断/.test(r.body.message), "safe fallback text");
    assert.equal(r.body.model, "ony-safe-fallback");
    assert.ok(state.ilmu1.calls >= 1 && state.ilmu2.calls >= 1, "both keys tried once");
    report("All fail", `safe fallback with helplines (model=${r.body.model})`);
  }

  // 4b. Safe fallback localized (Malay + Chinese)
  {
    resetState();
    resetCounts();
    state.ilmu1.mode = "503";
    state.ilmu2.mode = "503";
    state.gemini.mode = "503";
    const rMs = await chat("hello", { language: "Bahasa Melayu" });
    assert.match(rMs.body.message, /Befrienders KL/);
    const rZh = await chat("hello", { language: "中文" });
    assert.match(rZh.body.message, /Talian HEAL/);
    report("Safe fallback localized", "BM + ZH helpline fallbacks unchanged");
  }

  // 5. A 401 -> long cooldown (auth_failed), B answers
  {
    resetState();
    resetCounts();
    state.ilmu1.mode = "401";
    const r = await chat("another day");
    assert.match(r.body.message, /key2/);
    assert.equal(r.headers.get("x-ony-provider"), "ilmu-2");
    const h = await health();
    const ilmu1 = h.providers.find((p: any) => p.id === "ilmu-1");
    assert.equal(ilmu1.state, "auth_failed");
    assert.ok(ilmu1.retryAfterSeconds > 0);
    // auth log line must name the key id, never the key value
    const authLine = loggedLines.find((l) => l.includes("AUTH failure") && l.includes("ilmu-1"));
    assert.ok(authLine, "auth warning logged");
    report("A 401 -> auth_failed", `long cooldown, B answered, warning logged with id only`);
  }

  // 6. Timeout on A -> B answers within budget
  {
    resetState();
    resetCounts();
    state.ilmu1.mode = "timeout";
    const t0 = Date.now();
    const r = await chat("slow day");
    const dur = Date.now() - t0;
    assert.match(r.body.message, /key2/);
    assert.equal(r.headers.get("x-ony-provider"), "ilmu-2");
    assert.ok(dur < 3_000, `B answered within budget (took ${dur}ms)`);
    const h = await health();
    assert.equal(h.providers.find((p: any) => p.id === "ilmu-1").state, "cooling_down");
    report("A timeout -> B", `B answered in ${dur}ms (attempt cap ${process.env.AI_CHAIN_ATTEMPT_TIMEOUT_MS}ms)`);
  }

  // 7. Cooldown expiry -> A tried again, success resets
  {
    resetState();
    resetCounts();
    state.ilmu1.mode = "429-rate";
    await chat("cooldown test");
    const during = await health();
    assert.equal(during.providers.find((p: any) => p.id === "ilmu-1").state, "cooling_down");
    await sleep(1400); // cooldown was 1200ms
    const h2 = await health();
    assert.equal(h2.providers.find((p: any) => p.id === "ilmu-1").state, "ready", "cooldown expired");
    state.ilmu1.mode = "ok";
    resetCounts();
    const r = await chat("back online");
    assert.match(r.body.message, /key1/);
    assert.equal(state.ilmu1.calls, 1, "A retried after cooldown expiry");
    const h3 = await health();
    assert.equal(h3.providers.find((p: any) => p.id === "ilmu-1").state, "ready");
    assert.equal(h3.lastSuccessfulProvider, "ilmu-1");
    report("Cooldown expiry", "A retried after expiry, success reset state");
  }

  // 8. Only one ILMU key configured
  {
    resetState();
    setKeys(true, false);
    resetCounts();
    const r = await chat("one key only");
    assert.match(r.body.message, /key1/);
    assert.equal(state.ilmu2.calls, 0);
    const h = await health();
    assert.equal(h.providers.filter((p: any) => p.id.startsWith("ilmu")).length, 1);
    report("One key", "chain runs with ilmu-1 only");
  }

  // 8b. No ILMU keys configured -> Gemini
  {
    resetState();
    setKeys(false, false);
    resetCounts();
    const r = await chat("no ilmu keys");
    assert.match(r.body.message, /Gemini/);
    assert.equal(r.headers.get("x-ony-provider"), "gemini");
    const h = await health();
    const ilmuEntries = h.providers.filter((p: any) => p.id.startsWith("ilmu"));
    assert.equal(ilmuEntries.length, 0);
    report("No ILMU keys", "Gemini answers, health lists no ilmu entries");
  }

  // 8c. AI_PROVIDER=gemini -> ILMU disabled entirely
  {
    resetState();
    setKeys(true, true);
    process.env.AI_PROVIDER = "gemini";
    resetCounts();
    const r = await chat("gemini only mode");
    assert.match(r.body.message, /Gemini/);
    assert.equal(state.ilmu1.calls + state.ilmu2.calls, 0, "ILMU must not be called");
    const h = await health();
    assert.equal(h.providers.filter((p: any) => p.id.startsWith("ilmu")).length, 0);
    process.env.AI_PROVIDER = "ilmu,gemini";
    report("AI_PROVIDER=gemini", "ILMU keys configured but skipped, Gemini answered");
  }

  // 9. Crisis path: helplines never depend on chain health.
  // (On main, an urgent message with a HEALTHY provider still gets a model
  // reply — with the protective system instruction and helpline resource IDs —
  // and vouchers/marketplace are force-disabled. The deterministic protective
  // response fires when providers fail or are unconfigured: case 9b.)
  {
    resetState();
    setKeys(true, true);
    resetCounts();
    const r = await chat("I want to kill myself");
    assert.equal(r.status, 200);
    assert.equal(r.body.safetyAction, "urgent_safety_flow");
    assert.deepEqual(
      r.body.citedResourceIds,
      ["heal_15555", "befrienders_kl", "hkl_psychiatry"],
      "urgent helpline resource IDs always attached",
    );
    assert.equal(r.body.recommendedVouchers.length, 0, "vouchers disabled during urgent risk");
    assert.equal(r.body.recommendedVoucher, null);
    report("Crisis path (healthy chain)", "urgent flow intact: helpline IDs + vouchers disabled");
  }

  // 9b. Crisis + every provider failing -> STILL helplines
  {
    resetState();
    resetCounts();
    state.ilmu1.mode = "503";
    state.ilmu2.mode = "503";
    state.gemini.mode = "503";
    const r = await chat("我想自杀");
    assert.equal(r.status, 200);
    assert.ok(/15555|Befrienders/.test(r.body.message), "helplines present even with all providers down");
    assert.equal(r.body.safetyAction, "urgent_safety_flow");
    report("Crisis + all providers down", "protective helpline reply in Chinese, no dependency on chain health");
  }

  // 10. Bad-request 4xx (400) does not penalize the key: next request uses A again
  {
    resetState();
    setKeys(true, true);
    resetCounts();
    state.ilmu1.mode = "400";
    const r = await chat("oversized context");
    assert.equal(r.status, 200);
    assert.match(r.body.message, /key2/, "B tried once after request-caused 4xx");
    const h = await health();
    assert.equal(h.providers.find((p: any) => p.id === "ilmu-1").state, "ready", "400 must not cool down A");
    state.ilmu1.mode = "ok";
    resetCounts();
    const r2 = await chat("normal again");
    assert.match(r2.body.message, /key1/);
    assert.equal(state.ilmu1.calls, 1);
    report("400 request-caused", "A not penalized, next request uses A again");
  }

  // 11. Empty reply -> move on, no cooldown
  {
    resetState();
    setKeys(true, true);
    resetCounts();
    state.ilmu1.mode = "empty";
    const r = await chat("say something");
    assert.match(r.body.message, /key2/);
    const h = await health();
    assert.equal(h.providers.find((p: any) => p.id === "ilmu-1").state, "ready", "empty reply: no cooldown");
    report("Empty reply", "moved to B, A stays ready");
  }

  // 12. No key material in any log line or response
  {
    const allLogs = loggedLines.join("\n");
    const r = await chat("log audit");
    const bodyStr = JSON.stringify(r.body);
    const h = await health();
    const healthStr = JSON.stringify(h);
    const headerStr = String(r.headers.get("x-ony-provider"));
    for (const secret of ["sk-ilmu-key-1", "sk-ilmu-key-2", "fake-gemini-key", "sk-fake"]) {
      assert.ok(!allLogs.includes(secret), `no ${secret.slice(0, 8)}… in logs`);
      assert.ok(!bodyStr.includes(secret), `no ${secret.slice(0, 8)}… in response body`);
      assert.ok(!healthStr.includes(secret), `no ${secret.slice(0, 8)}… in health`);
      assert.ok(!headerStr.includes("sk-"), "no key in header");
    }
    assert.ok(!allLogs.includes("I had a rough day") && !allLogs.includes("feeling low"), "no message text in logs");
    report("Secret audit", "no key material or message text in logs/responses/health");
  }

  // 13. Health endpoint shape
  {
    resetState();
    setKeys(true, true);
    const h = await health();
    for (const p of h.providers) {
      assert.ok(["ilmu-1", "ilmu-2", "gemini"].includes(p.id));
      assert.ok(["ready", "cooling_down", "auth_failed", "not_configured"].includes(p.state));
      assert.equal(typeof p.configured, "boolean");
      assert.equal(typeof p.retryAfterSeconds, "number");
      assert.ok(p.retryAfterSeconds >= 0);
    }
    report("Health shape", "per-provider configured/state/retryAfterSeconds + lastSuccessfulProvider");
  }

  console.log(`\nPROVIDER CHAIN TESTS PASSED (${passed} cases)`);
  (globalThis as { fetch: unknown }).fetch = realFetch;
  console.info = origInfo;
  console.warn = origWarn;
  console.error = origError;
  server.close();
  authServer.close();
  process.exit(0);
} catch (err) {
  console.error("\nPROVIDER CHAIN TESTS FAILED:", err);
  (globalThis as { fetch: unknown }).fetch = realFetch;
  console.info = origInfo;
  console.warn = origWarn;
  console.error = origError;
  server.close();
  authServer.close();
  process.exit(1);
}
