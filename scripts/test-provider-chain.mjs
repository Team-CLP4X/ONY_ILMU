#!/usr/bin/env node
// Local, real-keys exercise of the provider fallback chain.
//
// Reads keys from your OWN environment (or local .env* files, same as
// server.ts): ILMU_API_KEY_1 / ILMU_API_KEY_2 / legacy ILMU_API_KEY,
// GEMINI_API_KEY, AI_PROVIDER, ILMU_API_BASE_URL, ILMU_MODEL.
//
// Keys are NEVER printed. Only provider ids ("ilmu-1", "ilmu-2", "gemini")
// appear in the output. Each of 5 sample messages goes through the real
// chain logic (cooldowns included), and the final chain state is printed.
//
// Usage:
//   node scripts/test-provider-chain.mjs
//   ILMU_API_KEY_1=sk-... ILMU_API_KEY_2=sk-... GEMINI_API_KEY=... node scripts/test-provider-chain.mjs
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load local env files exactly like server.ts does (does not override
// variables already set in the real environment).
for (const envFile of [".env.development.local", ".env.local", ".env"]) {
  const envPath = path.join(__dirname, "..", envFile);
  if (existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
}

const MESSAGES = [
  "Hi Ony, I've been feeling a bit stressed about exams this week.",
  "Can you suggest a simple breathing exercise?",
  "I didn't sleep well and I feel drained today.",
  "What's a small thing I can do for myself tonight?",
  "I just need someone to talk to right now.",
];

const keySlot = (n) => {
  const names = n === 1 ? ["ILMU_API_KEY_1", "ILMU_API_KEY"] : ["ILMU_API_KEY_2"];
  for (const name of names) {
    const v = process.env[name]?.trim();
    if (v && v.startsWith("sk-")) return v;
  }
  return undefined;
};

const configured = {
  "ilmu-1": Boolean(keySlot(1)),
  "ilmu-2": Boolean(keySlot(2)),
  gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
};

console.log("=== ONY provider chain — local real-keys run ===");
console.log(
  `configured: ${Object.entries(configured)
    .filter(([, v]) => v)
    .map(([k]) => k)
    .join(", ") || "NONE"}`,
);
console.log(`AI_PROVIDER=${process.env.AI_PROVIDER || "ilmu,gemini"} (default)`);
console.log(`ILMU_MODEL=${process.env.ILMU_MODEL?.trim() || "ilmu-v3.1"} (default)`);
console.log(
  `ILMU_API_BASE_URL=${process.env.ILMU_API_BASE_URL?.trim() || process.env.ILMU_BASE_URL?.trim() || "https://api.ilmu.ai/v1"} (default)\n`,
);

if (!Object.values(configured).some(Boolean)) {
  console.error("No provider keys found in the environment — nothing to test.");
  process.exit(1);
}

// Run the TypeScript chain through tsx's CLI (spawned as a direct child with
// an argv array — no shell — because the project path contains spaces).
const { spawnSync } = await import("node:child_process");

const runnerScript = path.join(__dirname, "provider-chain-runner.mts");
if (!existsSync(runnerScript)) {
  console.error("Missing scripts/provider-chain-runner.mts — cannot run.");
  process.exit(1);
}

const tsxCli = path.join(__dirname, "..", "node_modules", "tsx", "dist", "cli.mjs");
if (!existsSync(tsxCli)) {
  console.error("Could not find the tsx CLI — run `pnpm install` first.");
  process.exit(1);
}

const result = spawnSync(process.execPath, [tsxCli, runnerScript], {
  stdio: "inherit",
  env: process.env,
  cwd: path.join(__dirname, ".."),
});
process.exit(result.status ?? 1);
