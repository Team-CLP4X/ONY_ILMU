// Real-keys runner for scripts/test-provider-chain.mjs (run through tsx).
// Imports the ACTUAL chain implementation so local results match production
// behavior. Prints only provider ids — never keys, never full replies.
import {
  generateReplyWithChain,
  getProviderChainHealth,
  getLastSuccessfulProvider,
} from "../src/server/providerChain.ts";
import { buildOnySystemInstruction } from "../src/server/onyPrompt.ts";

const MESSAGES = [
  "Hi Ony, I've been feeling a bit stressed about exams this week.",
  "Can you suggest a simple breathing exercise?",
  "I didn't sleep well and I feel drained today.",
  "What's a small thing I can do for myself tonight?",
  "I just need someone to talk to right now.",
];

function printHealth(): void {
  const health = getProviderChainHealth();
  const last = getLastSuccessfulProvider();
  console.log("  chain state:");
  for (const p of health) {
    const cd = p.retryAfterSeconds > 0 ? `, retry in ${p.retryAfterSeconds}s` : "";
    console.log(`    ${p.id}: ${p.configured ? p.state : "not_configured"}${cd}`);
  }
  console.log(`    lastSuccessfulProvider: ${last || "none yet"}`);
}

for (const [i, message] of MESSAGES.entries()) {
  const t0 = Date.now();
  let outcome: string;
  try {
    const result = await generateReplyWithChain({
      message,
      history: [],
      systemInstruction: buildOnySystemInstruction({
        persona: "gentle",
        language: "English",
        conversationStyle: "Reflective",
        responseLength: "Balanced",
        memories: [],
        safetyAction: "support",
      }),
    });
    outcome = `answered by ${result.providerId} (model=${result.model}) in ${Date.now() - t0}ms, reply length ${result.reply.length}`;
  } catch (err) {
    const reason = err instanceof Error ? err.message.split("\n")[0] : String(err);
    outcome = `FAILED in ${Date.now() - t0}ms (${reason})`;
  }
  console.log(`\n[${i + 1}/${MESSAGES.length}] "${message}"`);
  console.log(`  ${outcome}`);
  printHealth();
}

console.log("\nDone.");
process.exit(0);
