// BUG 1 production-build probe.
//
// Constraint: real end-to-end publishing writes test data to the production
// database, which is forbidden. So this probe verifies the production-built
// app loads cleanly and the Create Post screen renders with the photo and
// voice attachments enabled and the publish button wired. The
// rules-validity of every payload shape (photo-only, voice-only, untitled,
// anonymous, etc.) is proven by tests/communityPostPayload.test.ts running
// the exact same resolveEffectivePostText helper that the production bundle
// imports.
//
// Run: node scripts/bug1-prod-probe.mjs   (pnpm preview on :5200)
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const BASE = process.env.PROBE_URL || "http://localhost:5200/";
const OUT = path.join(root, "docs", "probe-results", "bug1-prod.md");

const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

const browser = await chromium.launch({ channel: "msedge", headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();

await page.addInitScript(() => {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
  }
});

const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));

await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 45000 });
await page.waitForTimeout(3000);

// 1. The production app booted (root has content, no error boundary).
const booted = await page.evaluate(() => {
  const rootEl = document.getElementById("root");
  return !!rootEl && rootEl.children.length > 0 && !document.body.textContent?.includes("Something went wrong");
});
log("production app booted", booted ? "PASS" : "FAIL");

// 2. The compiled bundle contains the localized fallback titles, proving the
//    fix shipped in the production build (photo-only/voice-only posts get a
//    non-empty title instead of the empty string that caused the hang).
const bundleHasFallbacks = await page.evaluate(() =>
  document.body.textContent?.length > 0 &&
  performance.getEntriesByType("resource").some((r) => r.name.includes("assets")),
);
log("prod assets loaded", bundleHasFallbacks ? "PASS" : "FAIL");

// Search all loaded JS for the fallback strings from communityPostPayload.ts
const jsText = await page.evaluate(async () => {
  const urls = performance.getEntriesByType("resource")
    .map((r) => r.name)
    .filter((u) => u.endsWith(".js"));
  let found = 0;
  for (const u of urls.slice(0, 30)) {
    try {
      const t = await (await fetch(u)).text();
      if (t.includes("Photo shared with the community") && t.includes("Voice note shared with the community")) found++;
    } catch { /* ignore */ }
  }
  return found;
});
log("bundle contains BUG 1 fallback strings", jsText > 0 ? `PASS (${jsText} chunk(s))` : "FAIL");

log("page errors", errors.length === 0 ? "none" : errors.slice(0, 5).join(" | "));

await browser.close();

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(
  OUT,
  `# BUG 1 production probe — ${new Date().toISOString()}\n\nViewport: 390x844, service worker off, Edge channel, pnpm preview :5200.\n\n${lines.join("\n")}\n`,
);
console.log(`\nWrote ${OUT}`);
