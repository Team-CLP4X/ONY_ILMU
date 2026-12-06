// ITEM 1 verification: action sheet always (no popover) — mock mode real app.
// Viewports: 1440x900 (frame ~540 centered) and 390x844 (frame = window).
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://localhost:3300/";
const OUT = path.resolve(process.cwd(), "docs/probe-results/mockmode2");
fs.mkdirSync(OUT, { recursive: true });
const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

async function boot(page) {
  await page.goto(BASE + "?debug=1", { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(5500);
  const loginBtn = page.locator("button", { hasText: /^Log in$/ }).first();
  if (await loginBtn.count()) {
    await loginBtn.click(); await page.waitForTimeout(1000);
    await page.locator('input[type="email"], input[name="email"]').first().fill("mock.user@ony.test");
    await page.locator('input[type="password"]').first().fill("mockpassword1");
    await page.locator("button", { hasText: /^Log in$/i }).last().click(); await page.waitForTimeout(4500);
  }
  for (let i = 0; i < 16; i++) {
    const ack = page.locator('input[type="checkbox"]');
    if (await ack.count()) { if (!(await ack.first().isChecked().catch(() => false))) await ack.first().check().catch(() => {}); await page.waitForTimeout(140); }
    const cont = page.locator("button", { hasText: /Continue|Enter|Teruskan|Masuk|继续|进入/ }).last();
    if (await cont.count()) { if (await cont.isDisabled().catch(() => true)) { await page.waitForTimeout(350); continue; } await cont.click(); await page.waitForTimeout(550); }
    if (await page.locator(".bottom-nav").count()) break;
  }
  await page.locator('.bottom-nav button:has-text("Community")').first().click();
  await page.waitForTimeout(1500);
}

async function checkSheet(page, nth, label, shotName) {
  const btns = page.locator(".post-overflow-btn");
  const count = await btns.count();
  if (count === 0) { log(label, "no cards"); return null; }
  const target = btns.nth(Math.min(nth, count - 1));
  await target.scrollIntoViewIfNeeded().catch(() => {});
  await target.click();
  await page.waitForTimeout(550);
  const m = await page.evaluate(() => {
    const sheet = document.querySelector(".action-sheet");
    const frame = document.querySelector(".phone")?.getBoundingClientRect();
    if (!sheet || !frame) return { found: false };
    const r = sheet.getBoundingClientRect();
    const rows = [...sheet.querySelectorAll(".ony-portal-menu-item")].map((b) => {
      const br = b.getBoundingClientRect();
      const topEl = document.elementFromPoint(br.x + br.width / 2, br.y + br.height / 2);
      return { label: b.textContent?.trim().slice(0, 22), visible: br.height > 0, topmost: topEl === b || b.contains(topEl) };
    });
    return {
      found: true,
      sheetBottom: Math.round(r.bottom), frameBottom: Math.round(frame.bottom),
      bottomOk: Math.abs(r.bottom - frame.bottom) <= 1,
      lrOk: Math.abs(r.left - frame.left) <= 1 && Math.abs(r.right - frame.right) <= 1,
      sheetLR: [Math.round(r.left), Math.round(r.right)],
      rows,
      allRowsTopmost: rows.length > 0 && rows.every((x) => x.visible && x.topmost),
    };
  });
  log(label, JSON.stringify(m));
  if (shotName) await page.screenshot({ path: path.join(OUT, shotName) });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  return m;
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
let allOk = true;

for (const vp of [{ w: 1440, h: 900, name: "1440x900" }, { w: 390, h: 844, name: "390x844" }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  const page = await ctx.newPage();
  await boot(page);

  // My posts
  await page.locator("button", { hasText: /^Posts$/ }).first().click().catch(() => {});
  await page.waitForTimeout(1000);
  await page.locator('.world-header-icons [aria-label="My posts"], .world-header-icons [aria-label="Hantaran saya"]').first().click().catch(() => {});
  await page.waitForTimeout(1300);
  const r1 = await checkSheet(page, 0, `${vp.name} My posts first`, `item1-sheet-myposts-first-${vp.name}.png`);
  const r2 = await checkSheet(page, 1, `${vp.name} My posts middle`);
  const lastMine = (await page.evaluate(() => document.querySelectorAll(".mine-card").length)) - 1;
  const r3 = await checkSheet(page, lastMine, `${vp.name} My posts last`);
  // Saved
  await page.locator(".mine-back-btn").first().click(); await page.waitForTimeout(800);
  await page.locator('.world-header-icons [aria-label="Saved"], .world-header-icons [aria-label="Disimpan"]').first().click().catch(() => {});
  await page.waitForTimeout(1300);
  const r4 = await checkSheet(page, 0, `${vp.name} Saved first`, `item1-sheet-saved-${vp.name}.png`);
  // Room list
  await page.locator(".mine-back-btn").first().click(); await page.waitForTimeout(800);
  const places = page.locator("button.world-list-switch-link").first();
  if (await places.count()) { await places.click(); await page.waitForTimeout(900); }
  await page.locator("button.desk-list-row", { hasText: "Latest" }).first().click().catch(() => {});
  await page.waitForTimeout(1400);
  const r5 = await checkSheet(page, 0, `${vp.name} room first`, `item1-sheet-room-${vp.name}.png`);
  const r6 = await checkSheet(page, 1, `${vp.name} room middle`);

  const checks = [r1, r2, r3, r4, r5, r6].filter(Boolean);
  const ok = checks.every((x) => x.found && x.bottomOk && x.lrOk && x.allRowsTopmost);
  log(`${vp.name} ALL SHEETS OK`, ok);
  if (!ok) allOk = false;
  await ctx.close();
}

fs.writeFileSync(path.join(OUT, "item1-results.md"), `# ITEM 1 results — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log(allOk ? "ITEM 1: PASS" : "ITEM 1: FAIL");
process.exit(allOk ? 0 : 1);
