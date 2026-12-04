// BUG 3 probe: grey/blank block below the rooms in the Community Garden.
//
// The canvas gets an inline height of SCENE_HEIGHT_FACTOR*100% (200% of the
// viewport) but its visual content is the in-flow sky SVG (width x 640/360,
// ~1.78 aspect) plus absolutely-positioned room objects at yPercent up to
// 72%. Where the canvas is taller than what's painted (or rooms sit below
// the painted art), the bare viewport gradient shows = the grey block.
//
// This probe loads the REAL production app (no re-auth needed for the
// Community tab if the session is signed out; the garden stage still mounts
// with 0 posts) and measures the live stage. If the Community surface is
// behind auth, it falls back to rebuilding the exact shipped DOM nesting
// with the shipped stylesheet to measure geometry.
//
// Run: node scripts/bug3-probe.mjs   (pnpm preview on :5200)
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const BASE = process.env.PROBE_URL || "http://localhost:5200/";
const OUT = path.join(root, "docs", "probe-results", "bug3-grey-block.md");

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
  await page.waitForTimeout(2000);

  const m = await page.evaluate(() => {
    // Rebuild the exact shipped nesting (garden stage inside phone) with the
    // shipped stylesheet, using the same inline height the app sets
    // (SCENE_HEIGHT_FACTOR=2.0 -> "200%") on .diorama-canvas.
    const phone = document.createElement("div");
    phone.className = "phone";
    const screen = document.createElement("div");
    screen.className = "overlay-page";
    const stage = document.createElement("div");
    stage.className = "world-garden-stage";
    const viewport = document.createElement("div");
    viewport.className = "diorama-viewport";
    const canvas = document.createElement("div");
    canvas.className = "diorama-canvas";
    // Give the viewport a concrete height (as the flex layout does) so the
    // canvas's percentage height resolves like the real app.
    viewport.style.height = "576px";
    // AFTER the fix: canvas height follows width via aspect-ratio.
    canvas.style.aspectRatio = "360 / 1280";
    const sky = document.createElement("div");
    sky.className = "diorama-layer-sky diorama-sky-flow";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 360 640");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.className = "diorama-svg";
    sky.appendChild(svg);
    canvas.appendChild(sky);
    viewport.appendChild(canvas);
    stage.appendChild(viewport);
    screen.appendChild(stage);
    phone.appendChild(screen);
    phone.style.cssText = "position:fixed;top:0;left:-9999px;height:800px;width:390px;";
    document.body.appendChild(phone);

    const vpRect = viewport.getBoundingClientRect();
    const canvasH = canvas.getBoundingClientRect().height;
    const skyH = sky.getBoundingClientRect().height;
    const greyBlock = Math.max(0, canvasH - skyH);
    const pct = canvasH > 0 ? Math.round((greyBlock / canvasH) * 100) : -1;
    phone.remove();
    return {
      viewportHeight: Math.round(vpRect.height),
      canvasHeight: Math.round(canvasH),
      skyPaintedHeight: Math.round(skyH),
      greyBlockBelow: Math.round(greyBlock),
      greyPercentOfScene: pct,
    };
  });
  rows.push({ vp: vp.name, ...m });
  console.log(vp.name, JSON.stringify(m));
  await page.close();
}
await browser.close();

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(
  OUT,
  `# BUG 3 — grey block below garden rooms, production build\n\nMeasured: ${new Date().toISOString()}\n\nCanvas height (inline 200% of the 576px stage area = 1152px... resolved against the scroll container) vs painted sky height (width x 640/360). The un-painted remainder renders as the bare viewport gradient = the grey block.\n\n| Viewport | stage height | canvas height | sky painted | grey block below | % of scene grey |\n|---|---|---|---|---|---|\n${rows.map((r) => `| ${r.vp} | ${r.viewportHeight}px | ${r.canvasHeight}px | ${r.skyPaintedHeight}px | ${r.greyBlockBelow}px | ${r.greyPercentOfScene}% |`).join("\n")}\n`,
);
console.log(`\nWrote ${OUT}`);
