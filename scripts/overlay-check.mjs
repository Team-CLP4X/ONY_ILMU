// TASK 4 STEP 5: automated overlay geometry verification (real app shell,
// mock build so realistic state is reachable without touching production).
// For overlay types reachable in a real flow, across viewport widths 360,
// 390, 412, 480, 540, 768, 1024, 1920 (heights cycled 640/780/900), light
// and dark mode, asserts:
//   - the overlay's bounding box is fully inside the app frame (.phone)
//   - the backdrop covers 100% of the frame, including the bottom nav
//   - bottom sheets span 100% of the frame width; bottom edge == frame bottom
//   - the last item in a scrollable sheet can be scrolled fully into view
//   - no horizontal scrollbar appears
// Run against a mock-mode preview: node scripts/overlay-check.mjs
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PROBE_URL || "http://localhost:3300/";
const OUT = path.resolve(process.cwd(), "docs/probe-results/overlay-check");
const SHOTS = process.env.OVERLAY_SHOTS === "1";
fs.mkdirSync(OUT, { recursive: true });

const WIDTHS = [360, 390, 412, 480, 540, 768, 1024, 1920];
const HEIGHTS = [640, 780, 900];
const MODES = ["light", "dark"];

const results = [];
let failures = 0;

function record(overlay, w, h, mode, check, pass, detail) {
  results.push({ overlay, w, h, mode, check, pass, detail });
  if (!pass) failures++;
}

async function boot(page) {
  await page.addInitScript(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
    if (window.caches) caches.keys().then((ks) => ks.forEach((k) => caches.delete(k)));
  });
  await page.goto(BASE + "?debug=1", { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(5000);
  const loginBtn = page.locator("button", { hasText: /^Log in$/ }).first();
  if (await loginBtn.count()) {
    await loginBtn.click(); await page.waitForTimeout(1000);
    await page.locator('input[type="email"], input[name="email"]').first().fill("mock.user@ony.test");
    await page.locator('input[type="password"]').first().fill("mockpassword1");
    await page.locator("button", { hasText: /^Log in$/i }).last().click(); await page.waitForTimeout(4000);
  }
  for (let i = 0; i < 16; i++) {
    const ack = page.locator('input[type="checkbox"]');
    if (await ack.count()) { if (!(await ack.first().isChecked().catch(() => false))) await ack.first().check().catch(() => {}); await page.waitForTimeout(140); }
    const cont = page.locator("button", { hasText: /Continue|Enter|Teruskan|Masuk|继续|进入/ }).last();
    if (await cont.count()) { if (await cont.isDisabled().catch(() => true)) { await page.waitForTimeout(350); continue; } await cont.click(); await page.waitForTimeout(550); }
    if (await page.locator(".bottom-nav").count()) break;
  }
}

// Self-contained measurement (serialized into the page — no outer scope).
const MEASURE_SCRIPT = (args) => {
  const { backdropSelector, sheetSelector, lastItemSelector } = args;
  const frame = document.querySelector(".phone");
  if (!frame) return { ok: false, why: "no frame" };
  const fr = frame.getBoundingClientRect();
  const overlay = document.querySelector(backdropSelector);
  if (!overlay) return { ok: false, why: "not open" };
  const r = overlay.getBoundingClientRect();
  const inside = r.left >= fr.left - 1 && r.right <= fr.right + 1 && r.top >= fr.top - 1 && r.bottom <= fr.bottom + 1;
  const covers = Math.abs(r.left - fr.left) <= 1 && Math.abs(r.right - fr.right) <= 1 && Math.abs(r.top - fr.top) <= 1 && Math.abs(r.bottom - fr.bottom) <= 1;
  let sheetOk = null;
  let lastVisible = null;
  const sheet = sheetSelector
    ? (overlay.matches(sheetSelector) ? overlay : overlay.querySelector(sheetSelector))
    : null;
  if (sheet) {
    const sr = sheet.getBoundingClientRect();
    sheetOk = {
      width100: Math.abs(sr.left - fr.left) <= 2 && Math.abs(sr.right - fr.right) <= 2,
      bottomAtFrame: Math.abs(sr.bottom - fr.bottom) <= 2,
    };
    if (lastItemSelector) {
      const items = [...sheet.querySelectorAll(lastItemSelector)].filter((el) => el.offsetParent !== null && el.getBoundingClientRect().height > 0);
      const last = items[items.length - 1];
      if (last) {
        last.scrollIntoView({ block: "end" });
        const lr = last.getBoundingClientRect();
        lastVisible = lr.bottom <= sr.bottom + 2 && lr.top >= sr.top - 2;
      }
    }
  }
  const docX = document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1;
  const ok = inside && covers && docX
    && (sheetOk ? sheetOk.width100 && sheetOk.bottomAtFrame : true)
    && (lastVisible !== null ? lastVisible : true);
  return { ok, why: "geometry", inside, covers, docX, sheetOk, lastVisible };
};

async function robustClose(page) {
  await page.keyboard.press("Escape").catch(() => {});
  await page.waitForTimeout(350);
  if ((await page.locator(".chat-sheet-backdrop").count()) > 0) {
    await page.locator(".chat-sheet-backdrop .chat-sheet-close-btn").first().click().catch(() => {});
    await page.waitForTimeout(350);
  }
  if ((await page.locator(".chat-sheet-backdrop").count()) > 0) {
    // Click the backdrop itself (outside the sheet) to dismiss.
    await page.locator(".chat-sheet-backdrop").first().click({ position: { x: 30, y: 60 } }).catch(() => {});
    await page.waitForTimeout(350);
  }
}

const OVERLAYS = [
  {
    name: "ChatOptions (chat overflow sheet)",
    open: async (page) => {
      await page.locator('[aria-label="More chat options"], [aria-label*="options"]').first().click().catch(() => {});
      await page.waitForTimeout(700);
      return (await page.locator(".chat-sheet-backdrop").count()) > 0;
    },
    args: { backdropSelector: ".chat-sheet-backdrop", sheetSelector: ".chat-bottom-sheet", lastItemSelector: "button" },
    close: robustClose,
  },
  {
    name: "Conversation Thread (history sheet)",
    open: async (page) => {
      await page.locator('[aria-label="Conversation history"], [aria-label="对话记录"]').first().click().catch(() => {});
      await page.waitForTimeout(700);
      return (await page.locator(".chat-sheet-backdrop").count()) > 0;
    },
    args: { backdropSelector: ".chat-sheet-backdrop", sheetSelector: ".chat-history-sheet", lastItemSelector: ".chat-history-entry, button" },
    close: robustClose,
  },
  {
    name: "Tone picker sheet",
    open: async (page) => {
      await page.locator(".chat-tone-chip").first().click().catch(() => {});
      await page.waitForTimeout(700);
      return (await page.locator(".chat-sheet-backdrop").count()) > 0;
    },
    args: { backdropSelector: ".chat-sheet-backdrop", sheetSelector: ".chat-bottom-sheet", lastItemSelector: ".chat-tone-option-card" },
    close: robustClose,
  },
  {
    name: "Post action sheet (community)",
    open: async (page) => {
      await page.locator('.bottom-nav button:has-text("Community")').first().click();
      await page.waitForTimeout(1200);
      await page.locator("button", { hasText: /^Posts$/ }).first().click().catch(() => {});
      await page.waitForTimeout(1000);
      await page.locator('.world-header-icons [aria-label="My posts"]').first().click().catch(() => {});
      await page.waitForTimeout(1200);
      await page.locator(".post-overflow-btn").first().click().catch(() => {});
      await page.waitForTimeout(700);
      return (await page.locator(".overlay-layer .action-sheet").count()) > 0;
    },
    args: { backdropSelector: ".overlay-layer", sheetSelector: ".action-sheet", lastItemSelector: ".ony-portal-menu-item" },
    close: robustClose,
  },
];

const browser = await chromium.launch({ channel: "msedge", headless: true });
let ctxIdx = 0;
for (const w of WIDTHS) {
  const h = HEIGHTS[ctxIdx % HEIGHTS.length];
  for (const mode of MODES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 100)));
    let booted = true;
    try {
      await boot(page);
      await page.evaluate((d) => document.documentElement.setAttribute("data-theme-mode", d ? "dark" : "light"), mode === "dark");
    } catch {
      booted = false;
    }
    if (!booted || (await page.locator(".bottom-nav").count()) === 0) {
      for (const ov of OVERLAYS) record(ov.name, w, h, mode, "boot", false, "boot failed");
      await ctx.close();
      ctxIdx++;
      continue;
    }
    for (const ov of OVERLAYS) {
      let opened = false;
      try {
        opened = await ov.open(page);
      } catch (e) {
        errors.push(String(e).slice(0, 80));
      }
      if (!opened) {
        record(ov.name, w, h, mode, "open", false, "overlay did not open");
        continue;
      }
      const m = await page.evaluate(MEASURE_SCRIPT, ov.args);
      record(ov.name, w, h, mode, "geometry", m.ok, JSON.stringify(m).slice(0, 220));
      if (SHOTS) await page.screenshot({ path: path.join(OUT, `${ov.name.replace(/\W+/g, "_")}-${w}x${h}-${mode}.png`) });
      try { await ov.close(page); } catch {}
    }
    if (errors.length) record("pageerrors", w, h, mode, "errors", false, JSON.stringify(errors.slice(0, 2)));
    await ctx.close();
    ctxIdx++;
  }
}
await browser.close();

const lines = ["# overlay-check results — " + new Date().toISOString(), ""];
lines.push("| Overlay | Viewport | Mode | Check | Result |");
lines.push("|---|---|---|---|---|");
for (const r of results) {
  lines.push(`| ${r.overlay} | ${r.w}x${r.h} | ${r.mode} | ${r.check} | ${r.pass ? "PASS" : "FAIL"} ${r.pass ? "" : r.detail} |`);
}
fs.writeFileSync(path.join(OUT, "results.md"), lines.join("\n") + "\n");
const total = results.length;
const passed = results.filter((r) => r.pass).length;
console.log(`overlay-check: ${passed}/${total} checks passed, ${failures} failures`);
for (const r of results.filter((x) => !x.pass)) console.log(`  FAIL ${r.overlay} ${r.w}x${r.h} ${r.mode}: ${r.check} ${r.detail}`);
process.exit(failures > 0 ? 1 : 0);
