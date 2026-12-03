// Real-browser layout probe: measures the reported bugs at multiple widths.
// Usage: node scripts/layout-probe.mjs
import { chromium } from "playwright-core";

const CHANNEL = process.env.PROBE_CHANNEL || "msedge";
const BASE = process.env.PROBE_URL || "http://localhost:5199";
const WIDTHS = [360, 390, 412, 768];
const out = { steps: [], screenshots: [] };

const browser = await chromium.launch({ channel: CHANNEL, headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

const errors = [];
page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push("CONSOLE: " + m.text().slice(0, 300));
});

async function shot(name) {
  const f = `probe-${name}.png`;
  await page.screenshot({ path: f, fullPage: false });
  out.screenshots.push(f);
}

async function measureWidth(width, height) {
  await page.setViewportSize({ width, height });
  await page.goto(BASE, { waitUntil: "networkidle", timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1500);
  return page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        sel,
        w: Math.round(r.width),
        h: Math.round(r.height),
        left: Math.round(r.left),
        top: Math.round(r.top),
        right: Math.round(r.right),
        bottom: Math.round(r.bottom),
        position: cs.position,
        overflow: cs.overflow + "/" + cs.overflowX + "/" + cs.overflowY,
      };
    };
    const vw = { innerW: window.innerWidth, innerH: window.innerHeight };
    const vv = window.visualViewport
      ? { w: Math.round(window.visualViewport.width), h: Math.round(window.visualViewport.height) }
      : null;
    const doc = document.documentElement;
    return {
      vw,
      vv,
      hScroll: doc.scrollWidth > doc.clientWidth,
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      navH: (() => {
        const nav = document.querySelector(".bottom-nav");
        return nav ? Math.round(nav.getBoundingClientRect().height) : null;
      })(),
      phone: pick(".phone"),
      main: pick(".main-content, .overlay-page"),
      garden: pick(".diorama-viewport"),
      canvas: pick(".diorama-canvas"),
      skySvg: pick(".diorama-layer-sky svg"),
      objects: [...document.querySelectorAll(".diorama-object")].map((el) => {
        const r = el.getBoundingClientRect();
        const label = el.querySelector(".diorama-object-label");
        const lr = label ? label.getBoundingClientRect() : null;
        return {
          room: el.className.match(/room-([\w-]+)/)?.[1],
          w: Math.round(r.width), h: Math.round(r.height),
          left: Math.round(r.left), right: Math.round(r.right),
          top: Math.round(r.top), bottom: Math.round(r.bottom),
          labelText: label ? label.textContent : null,
          labelClipped: lr ? lr.width < label.scrollWidth : null,
        };
      }),
      cta: pick(".world-bottom-cta-card"),
      roomSheet: pick(".room-sheet"),
      roomSheetFooter: pick(".room-sheet-footer"),
      nodeHeader: pick(".node-header-compact"),
      locatePill: pick(".node-header-locate-pill"),
      inboxToolbar: pick(".inbox-toolbar-row"),
      errorText: document.querySelector(".app-error-panel")?.textContent?.slice(0, 200) || null,
    };
  });
}

// Walk to the Community > Posts tab (garden scene). The app requires auth;
// if a login screen blocks us we still measure the shell + capture errors.
for (const [w, h] of WIDTHS.map((x) => [x, Math.round(x * 844 / 390)])) {
  const m = await measureWidth(w, h);
  m.width = w;
  out.steps.push(m);
  await shot(`garden-${w}`);
}

console.log(JSON.stringify(out, null, 1));
console.log("\n=== PAGE ERRORS ===");
errors.slice(0, 10).forEach((e) => console.log(e));
await browser.close();
