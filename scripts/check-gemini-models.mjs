// Verifies the model names configured for ONY against the live Gemini API
// using ListModels. Usage:
//   GEMINI_API_KEY=your_key node scripts/check-gemini-models.mjs
// Exit code 0 = all configured models available; 1 = at least one missing.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load env files the same way server.ts does
for (const envFile of [".env.development.local", ".env.local", ".env"]) {
  const envPath = path.resolve(__dirname, "..", envFile);
  if (fs.existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
}

const apiKey = process.env.GEMINI_API_KEY?.trim();
if (!apiKey || apiKey.toLowerCase().startsWith("gemini-")) {
  console.error("GEMINI_API_KEY is not set. Export it or place it in .env.local, then re-run.");
  process.exit(2);
}

const configured = [
  ["GEMINI_MODEL_DEFAULT (default gemini-4-hydrogen)", process.env.GEMINI_MODEL_DEFAULT || "gemini-4-hydrogen"],
  ["GEMINI_MODEL_STABLE (default gemini-3.8-flash)", process.env.GEMINI_MODEL_STABLE || "gemini-3.8-flash"],
  ["GEMINI_MODEL_BACKUP (default gemini-3.6-flash)", process.env.GEMINI_MODEL_BACKUP || "gemini-3.6-flash"],
  ["GEMINI_MODEL_FAST (default gemini-3.5-flash-lite)", process.env.GEMINI_MODEL_FAST || "gemini-3.5-flash-lite"],
  ["GEMINI_MODEL_LITE (default gemini-3.1-flash-lite)", process.env.GEMINI_MODEL_LITE || "gemini-3.1-flash-lite"],
];

const res = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
);
if (!res.ok) {
  console.error(`ListModels failed: HTTP ${res.status} ${await res.text()}`);
  process.exit(2);
}

const data = await res.json();
const available = new Set(
  (data.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
    .map((m) => String(m.name || "").replace(/^models\//, "")),
);

console.log(`Found ${available.size} models supporting generateContent.\n`);
let allOk = true;
for (const [label, model] of configured) {
  const bare = model.replace(/^models\//, "");
  const ok = available.has(bare);
  if (!ok) allOk = false;
  console.log(`${ok ? "OK " : "MISSING"}  ${bare.padEnd(28)} (${label})`);
}

console.log(
  allOk
    ? "\nAll configured models are available to this API key."
    : "\nSome models are NOT available. Update the GEMINI_MODEL_* env vars in .env.local to fix.",
);
process.exit(allOk ? 0 : 1);
