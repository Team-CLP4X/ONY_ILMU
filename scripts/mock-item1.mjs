// ITEM 1 verification (mock mode, real app): overlay layer geometry.
// Run: node scripts/mock-item1.mjs   (pnpm preview:mock on :3300)
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PROBE_URL || "http://localhost:3300/";
const OUTDIR = path.resolve(process.cwd(), "docs/probe-results/mockmode");
fs.mkdirSync(OUTDIR, { recursive: true });
const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

const WIDTHS = [360, 390, 412, 480, 540, 600, 1440];

const browser = await chromium.launch({ channel: "msedge", headless: true });

for (const width of WIDTHS) {
  const height = width === 360 ? 640 : 844;
  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  const shot = (name) => page.screenshot({ path: path.join(OUTDIR, `item1-${width}x${height}-${name}.png`) });
  await page.goto(`${BASE}?debug=1`, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(4500);

  // Real onboarding to the main app (mock user is signed in already).
  for (let i = 0; i < 14; i++) {
    const ack = page.locator('input[type="checkbox"]');
    if (await ack.count()) {
      if (!(await ack.first().isChecked().catch(() => false))) await ack.first().check().catch(() => {});
      await page.waitForTimeout(120);
    }
    const cont = page.locator("button", { hasText: /Continue|Enter|Teruskan|Masuk|继续|进入/ }).last();
    if (await cont.count()) {
      if (await cont.isDisabled().catch(() => true)) { await page.waitForTimeout(300); continue; }
      await cont.click();
      await page.waitForTimeout(500);
    }
    if (await page.locator(".bottom-nav").count()) break;
  }

  // Community > Posts > the garden opens; tap a room object for its sheet.
  await page.locator('.bottom-nav button:has-text("Community")').first().click();
  await page.waitForTimeout(1500);
  await page.locator("button", { hasText: /^Posts$/ }).first().click();
  await page.waitForTimeout(1600);
  const gardenRoom = page.locator(".diorama-object").first();
  await gardenRoom.click({ timeout: 8000 });
  await page.waitForTimeout(1200);

  const m = await page.evaluate(() => {
    const sheet = document.querySelector(".overlay-layer .room-sheet") || document.querySelector(".room-sheet");
    const layer = document.querySelector(".overlay-layer");
    const frame = document.querySelector(".phone")?.getBoundingClientRect();
    const nav = document.querySelector(".bottom-nav")?.getBoundingClientRect();
    if (!sheet || !frame || !nav) return { found: false, layer: !!layer };
    const r = sheet.getBoundingClientRect();
    const buttons = [...sheet.querySelectorAll("button")].map((b) => {
      const br = b.getBoundingClientRect();
      const cx = br.x + br.width / 2, cy = br.y + br.height / 2;
      const topEl = document.elementFromPoint(cx, cy);
      return { label: b.textContent?.trim().slice(0, 24), visible: br.width > 0 && br.height > 0, topmost: topEl === b || b.contains(topEl) || topEl?.contains(b) };
    });
    return {
      found: true,
      layerLeft: layer ? Math.round(layer.getBoundingClientRect().left) : null,
      layerRight: layer ? Math.round(layer.getBoundingClientRect().right) : null,
      sheetBottom: Math.round(r.bottom),
      frameBottom: Math.round(frame.bottom),
      sheetLR: [Math.round(r.left), Math.round(r.right)],
      frameLR: [Math.round(frame.left), Math.round(frame.right)],
      navCovered: sheet.getBoundingClientRect().bottom > nav.top,
      buttons,
    };
  });
  log(`${width}x${height} room sheet`, JSON.stringify(m));
  await shot("room-sheet");

  // Close the room sheet, then Edit sheet via My posts.
  const closeBtn = page.locator(".room-sheet .comment-sheet-close-btn").first();
  if (await closeBtn.count()) { await closeBtn.click(); await page.waitForTimeout(600); }
  await openMineFromGarden(page, width);
  await page.locator(".mine-card .post-overflow-btn").first().click();
  await page.waitForTimeout(400);
  const menuOwn = await page.evaluate(() => [...document.querySelectorAll(".ony-portal-menu-item, .action-sheet-row")].map((b) => b.textContent?.trim()));
  log(`${width} own menu items`, JSON.stringify(menuOwn));
  const editItem = page.locator(".ony-portal-menu-item", { hasText: /Edit|Edit siaran/ }).first();
  if (await editItem.count()) {
    await editItem.click();
    await page.waitForTimeout(700);
    const e = await page.evaluate(() => {
      const sheet = document.querySelector(".overlay-layer .room-sheet") || document.querySelector(".room-sheet");
      const frame = document.querySelector(".phone")?.getBoundingClientRect();
      const nav = document.querySelector(".bottom-nav")?.getBoundingClientRect();
      if (!sheet) return { found: false };
      const r = sheet.getBoundingClientRect();
      const save = [...sheet.querySelectorAll("button")].find((b) => /Save changes|Simpan perubahan/i.test(b.textContent || ""));
      const cancel = [...sheet.querySelectorAll("button")].find((b) => /^(Cancel|Batal)$/.test(b.textContent?.trim() || ""));
      const btnCheck = (b) => {
        if (!b) return null;
        const br = b.getBoundingClientRect();
        const topEl = document.elementFromPoint(br.x + br.width / 2, br.y + br.height / 2);
        return { visible: br.width > 0, topmost: topEl === b || b.contains(topEl), bottom: Math.round(br.bottom) };
      };
      return {
        found: true,
        sheetBottom: Math.round(r.bottom), frameBottom: Math.round(frame.bottom),
        save: btnCheck(save), cancel: btnCheck(cancel),
        saveAboveNav: save ? save.getBoundingClientRect().bottom <= nav.top + 1 : null,
      };
    });
    log(`${width}x${height} edit sheet`, JSON.stringify(e));
    await shot("edit-sheet");
  }

  await ctx.close();
}

async function openMineFromGarden(page, width) {
  // We are in Community. Ensure the garden (Posts view) is showing so the
  // header icons exist, then open My posts.
  await page.locator('.bottom-nav button:has-text("Community")').first().click().catch(() => {});
  await page.waitForTimeout(800);
  const postsTab = page.locator("button", { hasText: /^Posts$/ }).first();
  if (await postsTab.count()) { await postsTab.click().catch(() => {}); await page.waitForTimeout(900); }
  const garden = page.locator(".world-top-header");
  if (!(await garden.count())) {
    // Might be in a room list; back to garden first.
    const back = page.locator(".category-nav-bar button").first();
    if (await back.count()) { await back.click().catch(() => {}); await page.waitForTimeout(800); }
  }
  const mine = page.locator('.world-header-icons [aria-label="My posts"], .world-header-icons [aria-label="Hantaran saya"]').first();
  await mine.click({ timeout: 8000 });
  await page.waitForTimeout(1100);
}

fs.writeFileSync(path.join(OUTDIR, "item1-results.md"), `# ITEM 1 mock-mode results — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log("Wrote item1-results.md");
process.exit(0);
