// ITEM 2 verification: SheetActionBar in every sheet, no overflow.
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://localhost:3300/";
const OUT = path.resolve(process.cwd(), "docs/probe-results/mockmode2");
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

async function closeSheets(page) {
  for (let i = 0; i < 4; i++) {
    const open = await page.evaluate(() =>
      !!document.querySelector(".room-sheet, .action-sheet, .confirm-dialog"));
    if (!open) return;
    // Cancel row / close button first, then Escape.
    const cancel = page.locator(".action-sheet-cancel, .room-sheet .comment-sheet-close-btn").first();
    if (await cancel.count()) { await cancel.click().catch(() => {}); await page.waitForTimeout(400); }
    else { await page.keyboard.press("Escape"); await page.waitForTimeout(450); }
  }
  // Last resort: click the backdrop edge.
  const still = await page.evaluate(() => !!document.querySelector(".room-sheet, .action-sheet, .confirm-dialog"));
  if (still) {
    const frame = await page.evaluate(() => {
      const f = document.querySelector(".phone")?.getBoundingClientRect();
      return f ? { x: Math.round(f.x), y: Math.round(f.y + f.height - 60) } : null;
    });
    if (frame) await page.mouse.click(frame.x + 10, frame.y);
    await page.waitForTimeout(500);
  }
}

const browser = await chromium.launch({ channel: "msedge", headless: true });

for (const vp of [{ w: 1440, h: 900, name: "1440x900" }, { w: 540, h: 844, name: "540x844" }, { w: 390, h: 844, name: "390x844" }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  const page = await ctx.newPage();
  await boot(page);
  await page.locator("button", { hasText: /^Posts$/ }).first().click().catch(() => {});
  await page.waitForTimeout(1000);
  await page.locator('.world-header-icons [aria-label="My posts"], .world-header-icons [aria-label="Hantaran saya"]').first().click().catch(() => {});
  await page.waitForTimeout(1200);
  await page.locator(".mine-card .post-overflow-btn").first().click();
  await page.waitForTimeout(450);
  await page.locator(".action-sheet .ony-portal-menu-item", { hasText: /Edit post|Edit siaran/ }).first().click();
  await page.waitForTimeout(700);
  const edit = await page.evaluate(() => {
    const sheet = document.querySelector(".room-sheet");
    const bar = sheet?.querySelector(".sheet-action-bar");
    if (!sheet || !bar) return { found: false };
    const sr = sheet.getBoundingClientRect();
    const btns = [...bar.querySelectorAll(".sheet-action-btn")].map((b) => b.getBoundingClientRect());
    return {
      found: true,
      btnsInside: btns.every((r) => r.left >= sr.left + 11 && r.right <= sr.right - 11),
      btnEdges: btns.map((r) => [Math.round(r.left), Math.round(r.right)]),
      sheetLR: [Math.round(sr.left), Math.round(sr.right)],
      noHOverflow: sheet.scrollWidth === sheet.clientWidth,
    };
  });
  log(`${vp.name} edit sheet bar`, JSON.stringify(edit));
  await page.screenshot({ path: path.join(OUT, `item2-edit-sheet-${vp.name}.png`) });
  await closeSheets(page);
  // Room sheet: go back to garden via back button + Posts tab.
  await page.locator(".mine-back-btn").first().click(); await page.waitForTimeout(800);
  await page.locator("button", { hasText: /^Posts$/ }).first().click().catch(() => {});
  await page.waitForTimeout(900);
  await page.locator(".diorama-object").first().click().catch(() => {});
  await page.waitForTimeout(1100);
  const room = await page.evaluate(() => {
    const sheet = document.querySelector(".room-sheet");
    const bar = sheet?.querySelector(".sheet-action-bar");
    if (!sheet || !bar) return { found: false };
    const sr = sheet.getBoundingClientRect();
    const btns = [...bar.querySelectorAll(".sheet-action-btn")].map((b) => b.getBoundingClientRect());
    return {
      found: true,
      btnsInside: btns.every((r) => r.left >= sr.left + 11 && r.right <= sr.right - 11),
      btnEdges: btns.map((r) => [Math.round(r.left), Math.round(r.right)]),
      sheetLR: [Math.round(sr.left), Math.round(sr.right)],
      noHOverflow: sheet.scrollWidth === sheet.clientWidth,
    };
  });
  log(`${vp.name} room sheet bar`, JSON.stringify(room));
  await page.screenshot({ path: path.join(OUT, `item2-room-sheet-${vp.name}.png`) });
  await closeSheets(page);
  // Delete dialog via room list
  const places = page.locator("button.world-list-switch-link").first();
  if (await places.count()) { await places.click(); await page.waitForTimeout(800); }
  await page.locator("button.desk-list-row", { hasText: "Latest" }).first().click().catch(() => {});
  await page.waitForTimeout(1300);
  await page.locator(".post-overflow-btn").first().click();
  await page.waitForTimeout(450);
  const delItem = page.locator(".action-sheet .ony-portal-menu-item", { hasText: /Delete post|Padam siaran/ }).first();
  if (await delItem.count()) {
    await delItem.click();
    await page.waitForTimeout(600);
    const dlg = await page.evaluate(() => {
      const d = document.querySelector(".confirm-dialog");
      const bar = d?.querySelector(".sheet-action-bar");
      if (!d || !bar) return { found: false };
      const dr = d.getBoundingClientRect();
      const btns = [...bar.querySelectorAll(".sheet-action-btn")].map((b) => b.getBoundingClientRect());
      return {
        found: true,
        btnsInside: btns.every((r) => r.left >= dr.left + 11 && r.right <= dr.right - 11),
        btnEdges: btns.map((r) => [Math.round(r.left), Math.round(r.right)]),
        dlgLR: [Math.round(dr.left), Math.round(dr.right)],
        noHOverflow: d.scrollWidth === d.clientWidth,
      };
    });
    log(`${vp.name} delete dialog bar`, JSON.stringify(dlg));
    await page.screenshot({ path: path.join(OUT, `item2-delete-dialog-${vp.name}.png`) });
    await closeSheets(page);
  }
  await ctx.close();
}
fs.writeFileSync(path.join(OUT, "item2-results.md"), `# ITEM 2 results — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
await browser.close();
console.log("done");
