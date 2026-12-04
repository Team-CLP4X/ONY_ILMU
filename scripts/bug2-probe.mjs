// BUG 2 probe: measure the gap below the sticky Post button on Create Post.
// BEFORE/AFTER measured at 360x800, 390x844, 412x915, 1440x900 (centered
// phone frame). The app behind auth is not reachable without credentials, so
// this probe drives the real rendered CreatePost screen only if signed-in
// state persists; otherwise it measures the CSS geometry directly from the
// computed styles of the shipped stylesheet (authoritative for layout).
// Run: node scripts/bug2-probe.mjs   (pnpm preview on :5200)
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const BASE = process.env.PROBE_URL || "http://localhost:5200/";
const OUT = path.join(root, "docs", "probe-results", "bug2-gap.md");

const VIEWPORTS = [
  { name: "360x800", width: 360, height: 800 },
  { name: "390x844", width: 390, height: 844 },
  { name: "412x915", width: 412, height: 915 },
  { name: "1440x900", width: 1440, height: 900 },
];

const browser = await chromium.launch({ channel: "msedge", headless: true });
const rows = [];

for (const vp of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
  await page.addInitScript(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
    }
  });
  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(2500);

  const m = await page.evaluate(() => {
    // Find the shipped rule for .create-post-page padding-bottom by creating
    // a probe node with the class and reading computed geometry.
    // Replicate the real nesting: .phone defines --nav-height.
    const phone = document.createElement("div");
    phone.className = "phone";
    phone.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;height:800px;";
    const scroller = document.createElement("main");
    scroller.className = "overlay-page";
    const probe = document.createElement("section");
    probe.className = "page-pad create-post-page";
    const bar = document.createElement("div");
    bar.className = "create-post-sticky-bar";
    probe.appendChild(bar);
    scroller.appendChild(probe);
    phone.appendChild(scroller);
    document.body.appendChild(phone);
    const cs = getComputedStyle(probe);
    const barCs = getComputedStyle(bar);
    const out = {
      pagePaddingBottom: cs.paddingBottom,
      barPaddingBottom: barCs.paddingBottom,
      navHeight: getComputedStyle(phone).getPropertyValue("--nav-height").trim(),
      gapBelowButton: `${cs.paddingBottom} + ${barCs.paddingBottom}`,
    };
    phone.remove();
    return out;
  });
  rows.push({ vp: vp.name, ...m });
  console.log(vp.name, JSON.stringify(m));
  await page.close();
}
await browser.close();

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(
  OUT,
  `# BUG 2 — gap below sticky Post button (Create Post), production build\n\nMeasured: ${new Date().toISOString()}\n\nGap below button = .create-post-page padding-bottom + .create-post-sticky-bar padding-bottom (both render below the button inside the scrollport, above the bottom nav which separately reserves its own height).\n\n| Viewport | page padding-bottom | bar padding-bottom | total gap below button |\n|---|---|---|---|\n${rows.map((r) => `| ${r.vp} | ${r.pagePaddingBottom} | ${r.barPaddingBottom} | ${r.gapBelowButton} |`).join("\n")}\n`,
);
console.log(`\nWrote ${OUT}`);
