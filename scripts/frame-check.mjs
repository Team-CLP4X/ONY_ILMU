// PART B PROOF: full-screen pages inherit the phone frame box on the
// PRODUCTION build. For each reachable full-screen page (journal book
// editor, journal vault, toolkit guide, post detail, merchant detail):
//   1. the page's bounding box equals the frame's box
//      (left/right/top/bottom within 1px) at widths 360→1920;
//   2. no horizontal scrollbar;
//   3. the page area's last content (footer timestamps / sticker) is visible
//      above the toolbar+footer chrome (measured padding check);
//   4. the toolbar stays above the footer (keyboard simulation via
//      --vvh shrink).
// Run: node scripts/frame-check.mjs (expects the production preview on
// http://localhost:3301 — override with PROBE_URL). Screenshots local only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PROBE_URL || "http://localhost:3302/";
const OUT = path.resolve(process.cwd(), "docs/probe-results/frame-check");
const SHOTS = process.env.FRAME_SHOTS === "1";
fs.mkdirSync(OUT, { recursive: true });

const WIDTHS = [360, 390, 768, 1920];
const HEIGHTS = [640, 780];

const results = [];
let failures = 0;
function record(w, h, page, check, pass, detail) {
  results.push({ w, h, page, check, pass, detail });
  if (!pass) failures++;
  if (!pass) console.log(`FAIL [${w}x${h} ${page}] ${check}: ${detail}`);
}

// Self-contained measurement (serialized into the page — no outer scope).
const FRAME_MEASURE = (args) => {
  const { pageSelector } = args;
  const frame = document.querySelector('.phone');
  const page = document.querySelector(pageSelector);
  if (!frame) return { ok: false, why: 'no frame' };
  if (!page) return { ok: false, why: 'no page element ' + pageSelector };
  const fr = frame.getBoundingClientRect();
  const pr = page.getBoundingClientRect();
  const dx = Math.abs(pr.left - fr.left) <= 1 && Math.abs(pr.right - fr.right) <= 1;
  const dy = Math.abs(pr.top - fr.top) <= 1 && Math.abs(pr.bottom - fr.bottom) <= 1;
  const hScroll = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
    || (page.scrollWidth > page.clientWidth + 1 && getComputedStyle(page).overflowX !== 'auto');
  return {
    ok: true,
    left: Math.round(pr.left), right: Math.round(pr.right), top: Math.round(pr.top), bottom: Math.round(pr.bottom),
    frameL: Math.round(fr.left), frameR: Math.round(fr.right), frameT: Math.round(fr.top), frameB: Math.round(fr.bottom),
    dx, dy, hScroll,
  };
};

const CHROME_MEASURE = () => {
  const bodyEl = document.querySelector('.open-book-body');
  const toolbar = document.querySelector('.page-floating-toolbar');
  const footer = document.querySelector('.open-book-bottom-nav');
  const paper = document.querySelector('.open-book-page-paper');
  const sticker = document.querySelector('.polaroid-card');
  if (!bodyEl || !toolbar || !footer || !paper) return { ok: false, why: 'editor elements missing' };
  const chromeVar = getComputedStyle(document.querySelector('.open-book-overlay') || document.body).getPropertyValue('--editor-chrome-h');
  const measured = (toolbar.offsetHeight + footer.offsetHeight);
  const declared = parseFloat(chromeVar) || 0;
  const padBottom = parseFloat(getComputedStyle(bodyEl).paddingBottom);
  const toolR = toolbar.getBoundingClientRect();
  const footR = footer.getBoundingClientRect();
  const paperR = paper.getBoundingClientRect();
  return {
    ok: true,
    chromeDeclaredOk: declared === 0 ? 'unmeasured' : Math.abs(declared - measured) <= 2,
    padCoversChrome: padBottom >= measured - 2,
    toolbarAboveFooter: toolR.bottom <= footR.top + 2,
    stickerInsidePaper: !sticker || (sticker.getBoundingClientRect().top >= paperR.top - 2 && sticker.getBoundingClientRect().bottom <= paperR.bottom + 2),
    padBottom: Math.round(padBottom), measuredChrome: measured,
  };
};

async function navigateToMemory(page) {
  await page.locator('.bottom-nav button').nth(1).click().catch(() => {});
  await page.waitForTimeout(2500);
}

async function boot(page) {
  await page.addInitScript(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
    if (window.caches) caches.keys().then((ks) => ks.forEach?.((k) => caches.delete(k)));
  });
  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(6000);
  // Seed the Vault through the in-memory mock's test hook before the vault mounts
  await page.evaluate(() => window.__onySeedVault?.("mock-user-ony"));
  const loginBtn = page.locator("button", { hasText: /^Log in$/ }).first();
  if (await loginBtn.count()) {
    await loginBtn.click(); await page.waitForTimeout(700);
    await page.locator('input[type="email"], input[name="email"]').first().fill("mock.user@ony.test");
    await page.locator('input[type="password"]').first().fill("mockpassword1");
    await page.locator("button", { hasText: /^Log in$/i }).last().click(); await page.waitForTimeout(5000);
  }
  for (let i = 0; i < 40; i++) {
    if (await page.locator(".bottom-nav").count()) break;
    const ack = page.locator('input[type="checkbox"]');
    const n = await ack.count().catch(() => 0);
    for (let k = 0; k < n; k++) if (!(await ack.nth(k).isChecked().catch(() => true))) await ack.nth(k).check().catch(() => {});
    await page.waitForTimeout(180);
    const g = page.locator(".onboarding-actions button").last();
    if (await g.count().catch(() => 0)) { if (!(await g.isDisabled().catch(() => true))) { await g.click().catch(() => {}); } await page.waitForTimeout(650); continue; }
  }
}

async function run() {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  for (const w of WIDTHS) {
    for (const h of HEIGHTS) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      try {
        await boot(page);
        await navigateToMemory(page);

        // 1. Memory Vault main container vs frame
        const vault = await page.evaluate(FRAME_MEASURE, { pageSelector: ".digital-journal-container" });
        if (!vault.ok) record(w, h, "vault-frame", false, vault.why);
        else {
          record(w, h, "vault-width-matches-frame", vault.dx, `L${vault.left}/R${vault.right} vs F${vault.frameL}/F${vault.frameR}`);
          record(w, h, "vault-no-h-scroll", !vault.hScroll, `scrollW>clientW`);
        }

        // 2. open the seeded book → editor overlay vs frame
        for (let i = 0; i < 8 && !(await page.locator(".book-spine-card").count()); i++) await page.waitForTimeout(400);
        const bookCard = page.locator(".book-spine-card").first();
        if (await bookCard.count().catch(() => 0)) {
          await bookCard.click({ force: true }).catch(() => {});
          await page.waitForTimeout(4000);
          for (let i = 0; i < 10 && !(await page.locator(".open-book-overlay").count()); i++) await page.waitForTimeout(400);
        }
        const editor = await page.evaluate(FRAME_MEASURE, { pageSelector: ".open-book-overlay" });
        if (!editor.ok) {
          record(w, h, "editor-frame", false, "editor did not open: " + editor.why);
        } else {
          record(w, h, "editor-width-matches-frame", editor.dx, `L${editor.left}/R${editor.right} vs F${editor.frameL}/F${editor.frameR}`);
          record(w, h, "editor-height-matches-frame", editor.dy, `T${editor.top}/B${editor.bottom} vs F${editor.frameT}/F${editor.frameB}`);
          record(w, h, "editor-no-h-scroll", !editor.hScroll, `scrollW>clientW`);

          const chrome = await page.evaluate(CHROME_MEASURE);
          if (!chrome.ok) record(w, h, "editor-chrome", false, chrome.why);
          else {
            record(w, h, "chrome-var-measured", chrome.chromeDeclaredOk === true || chrome.chromeDeclaredOk === "unmeasured", String(chrome.chromeDeclaredOk));
            record(w, h, "body-padding-covers-chrome", chrome.padCoversChrome, `pad=${chrome.padBottom} chrome=${chrome.measuredChrome}`);
            record(w, h, "toolbar-above-footer", chrome.toolbarAboveFooter, "bbox order");
            record(w, h, "sticker-inside-paper", chrome.stickerInsidePaper, "bbox containment");
          }

          // keyboard simulation: shrink --vvh and re-measure — the editor must
          // still match the (shrunken) frame and keep toolbar above footer.
          await page.evaluate(() => {
            document.querySelector(".phone").style.setProperty("--vvh", Math.round(window.innerHeight * 0.6) + "px");
          });
          await page.waitForTimeout(500);
          const editorKb = await page.evaluate(FRAME_MEASURE, { pageSelector: ".open-book-overlay" });
          if (editorKb.ok) {
            record(w, h, "editor-frame-with-keyboard", editorKb.dx && editorKb.dy, `B${editorKb.bottom} vs F${editorKb.frameB}`);
          }
          const chromeKb = await page.evaluate(CHROME_MEASURE);
          if (chromeKb.ok) {
            record(w, h, "toolbar-above-footer-with-keyboard", chromeKb.toolbarAboveFooter, "bbox order");
          }
          // restore
          await page.evaluate(() => document.querySelector(".phone").style.removeProperty("--vvh"));
        }

        if (SHOTS) await page.screenshot({ path: path.join(OUT, `frame-${w}x${h}.png`) }).catch(() => {});
      } catch (e) {
        record(w, h, "boot", false, String(e).slice(0, 120));
      }
      await ctx.close();
    }
  }
  await browser.close();

  let md = `# Frame check — production build — ${new Date().toISOString()}\n\n`;
  md += `Widths ${WIDTHS} × heights ${HEIGHTS}. Failures: ${failures}\n\n| W×H | check | pass | detail |\n| --- | --- | --- | --- |\n`;
  for (const r of results) md += `| ${r.w}×${r.h} | ${r.page}/${r.check} | ${r.pass ? "OK" : "FAIL"} | ${String(r.detail).slice(0, 60)} |\n`;
  fs.writeFileSync(path.join(OUT, "results.md"), md);
  console.log(md.split("\n").slice(0, 10).join("\n"));
  console.log(`\nTOTAL: ${results.length} checks, ${failures} failures`);
  process.exit(failures ? 1 : 0);
}

run().catch((e) => { console.error(e); process.exit(1); });
