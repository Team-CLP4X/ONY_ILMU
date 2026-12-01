// Task A proof: with a mocked Gemini API returning 503 on the first model and
// hanging on the second, the chain must finish well within the 25s budget with
// a clean ProviderGenerationError. Run:
//   pnpm exec tsx tests/modelChainTiming.test.ts
import assert from "node:assert/strict";

const ORIG_KEY = process.env.GEMINI_API_KEY;
process.env.GEMINI_API_KEY = "fake-key-for-timing-test";

const { GeminiChatProvider } = await import("../src/server/geminiProvider.ts");
const provider = new GeminiChatProvider();

let calls = 0;
const realFetch = globalThis.fetch;
(globalThis as any).fetch = async (url: any, init: any): Promise<Response> => {
  calls++;
  const urlStr = String(url);
  // Chain order (stable first): gemini-3.8-flash -> 503 twice, then next
  // candidate hangs until the 6s attempt timeout aborts it.
  if (urlStr.includes("gemini-3.8-flash")) {
    return new Response(
      JSON.stringify({ error: { code: 503, message: "The model is overloaded. Try again later.", status: "UNAVAILABLE" } }),
      { status: 503 },
    );
  }
  if (urlStr.includes("gemini-4-hydrogen")) {
    return new Promise<Response>((resolve) => {
      init?.signal?.addEventListener("abort", () => resolve(new Response("timed out", { status: 504 })));
    });
  }
  // Any further model: also 503
  return new Response(
    JSON.stringify({ error: { code: 503, message: "overloaded", status: "UNAVAILABLE" } }),
    { status: 503 },
  );
};

const start = Date.now();
let error: any = null;
try {
  await provider.generateReply({ message: "hello", history: [], systemInstruction: "test" });
} catch (err) {
  error = err;
}
const elapsed = Date.now() - start;
(globalThis as any).fetch = realFetch;
if (ORIG_KEY === undefined) delete process.env.GEMINI_API_KEY;

console.log(`chain elapsed: ${elapsed}ms, HTTP calls: ${calls}`);
console.log("final error:", error?.code, "-", error?.message);

assert.ok(error, "chain should throw a clean ProviderGenerationError");
assert.ok(
  ["MODEL_UNAVAILABLE", "TIMEOUT", "QUOTA_EXCEEDED"].includes(error.code),
  `unexpected code: ${error.code}`,
);
assert.ok(elapsed < 25_000, `chain took ${elapsed}ms — exceeded the 25s budget`);
assert.ok(calls >= 4, `expected at least 4 HTTP calls (2x503 + hang + next), got ${calls}`);

console.log("\nMODEL CHAIN TIMING TEST PASSED");
console.log(`(chain stayed within budget: ${elapsed}ms < 25000ms; models rotated instead of retry-hanging)`);
process.exit(0);
