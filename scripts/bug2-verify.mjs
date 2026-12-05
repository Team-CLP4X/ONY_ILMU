// BUG 2 verification: Edit/Delete/Archive from My posts AND room list in the
// real app flow; sheets must appear instantly (portaled into the frame),
// buttons visible above nav; menu items differ for own vs other posts.
import { launchApp, openPostsTab, finish, OUTDIR, MOCK_UID } from "./bugs-real-flow.mjs";
import fs from "node:fs";
import path from "node:path";

const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

// Mock Firestore REST: capture doc writes with args instead of aborting.
// We patch the route inside launchApp? No — launchApp aborts firestore. Here
// we record what the app TRIES to write by letting route.abort carry the info
// is impossible; instead we intercept in a fresh context of our own.
async function runViewport(vp) {
  const { browser, page, shot, firestoreCalls } = await launchApp({ viewport: vp, shotsPrefix: `bug2-${vp.name}` });
  await openPostsTab(page);

  // --- Own posts menu (from My posts page) ---
  await page.locator('[aria-label="My posts"], [aria-label="Hantaran saya"]').first().click();
  await page.waitForTimeout(1500);
  await shot("myposts-before");

  // Menu on MY OWN post: open the "..." of the first card.
  const firstMenu = page.locator(".post-list-card .post-overflow-btn").first();
  await firstMenu.click();
  await page.waitForTimeout(600);
  const menuOwn = await page.evaluate(() => {
    const items = [...document.querySelectorAll(".ony-portal-menu-item")].map((b) => b.textContent?.trim());
    return items;
  });
  log(`${vp.name} own-post menu`, JSON.stringify(menuOwn));
  await shot("own-menu");

  // --- Edit flow ---
  await page.locator(".ony-portal-menu-item", { hasText: /Edit post|Edit siaran/ }).first().click();
  await page.waitForTimeout(700);
  const editVisible = await page.evaluate(() => {
    const sheet = document.querySelector(".room-sheet[aria-label]");
    const save = [...document.querySelectorAll(".room-sheet .btn")].find((b) => /Save changes|Simpan perubahan/i.test(b.textContent || ""));
    if (!sheet || !save) return { sheet: !!sheet, saveVisible: false };
    // Scroll the sheet body to the bottom: the sticky action bar rests there.
    const body = document.querySelector(".room-sheet .edit-post-form") || document.querySelector(".room-sheet-body");
    if (body) body.scrollTop = body.scrollHeight;
    const sr = save.getBoundingClientRect();
    const nav = document.querySelector(".bottom-nav")?.getBoundingClientRect();
    const frame = document.querySelector(".phone")?.getBoundingClientRect();
    const sheetBody = document.querySelector(".room-sheet .edit-post-form")?.getBoundingClientRect();
    return {
      sheet: true,
      saveVisible: sr.width > 0 && sr.height > 0,
      saveRect: `${Math.round(sr.top)}..${Math.round(sr.bottom)}`,
      navTop: nav ? Math.round(nav.top) : null,
      saveAboveNav: nav ? sr.bottom <= nav.top + 1 : "no nav",
      sheetScrollsPastNav: sheetBody && nav ? sheetBody.bottom > nav.top : null,
      insideFrame: frame ? sr.left >= frame.left - 1 && sr.right <= frame.right + 1 : "no frame",
      prefilledTitle: (document.querySelector("#edit-post-title-input")?.value || "").slice(0, 40),
    };
  });
  log(`${vp.name} edit sheet`, JSON.stringify(editVisible));
  await shot("edit-sheet");

  // Change body and save; verify card shows Edited + toast.
  await page.locator("#edit-post-body-input").fill("Edited body text for verification. Still kind and safe.");
  await page.locator(".room-sheet .btn", { hasText: /Save changes|Simpan perubahan/i }).first().click();
  await page.waitForTimeout(1500);
  const afterEdit = await page.evaluate(() => {
    const toast = document.querySelector("[class*='toast'], [role='status'], [aria-live='polite']");
    const editedChip = [...document.querySelectorAll(".post-edited-chip")].length;
    return { toastText: toast?.textContent?.slice(0, 60) || null, editedChips: editedChip, sheetClosed: !document.querySelector(".room-sheet[aria-label='Edit post'], .room-sheet[aria-label='Edit siaran']") };
  });
  log(`${vp.name} after edit`, JSON.stringify(afterEdit));
  await shot("after-edit");

  // If the sheet is still open (write rejected by mock), close it via Cancel.
  const cancelLink = page.locator(".room-sheet .globe-sheet-text-link", { hasText: /Cancel|Batal/ }).first();
  if (await cancelLink.count()) {
    await cancelLink.click().catch(() => {});
    await page.waitForTimeout(600);
  }

  // --- Archive flow ---
  await page.keyboard.press("Escape").catch(() => {});
  await page.waitForTimeout(400);
  await page.locator(".post-list-card .post-overflow-btn").first().click();
  await page.waitForTimeout(500);
  await page.locator(".ony-portal-menu-item", { hasText: /Archive|Arkib/ }).first().click();
  await page.waitForTimeout(1200);
  const afterArchive = await page.evaluate(() => {
    const chips = [...document.querySelectorAll(".post-status-chip")].map((c) => c.textContent?.trim());
    return { chips, toast: document.querySelector("[aria-live='polite']")?.textContent?.slice(0, 50) || null };
  });
  log(`${vp.name} after archive`, JSON.stringify(afterArchive));
  await shot("after-archive");
  await page.keyboard.press("Escape").catch(() => {});
  await page.waitForTimeout(400);

  // --- Delete flow ---
  await page.keyboard.press("Escape").catch(() => {});
  await page.waitForTimeout(400);
  await page.locator(".post-list-card .post-overflow-btn").first().click();
  await page.waitForTimeout(500);
  await page.locator(".ony-portal-menu-item", { hasText: /Delete|Padam/ }).first().click();
  await page.waitForTimeout(700);
  await shot("delete-dialog");
  const dialogVisible = await page.evaluate(() => {
    const dlg = document.querySelector(".room-sheet[role='alertdialog']");
    const btn = [...document.querySelectorAll(".room-sheet .btn")].find((b) => /Delete post|Padam siaran/i.test(b.textContent || ""));
    if (!dlg || !btn) return { dlg: !!dlg, btnVisible: false };
    const br = btn.getBoundingClientRect();
    const nav = document.querySelector(".bottom-nav")?.getBoundingClientRect();
    return { dlg: true, btnVisible: br.width > 0, btnAboveNav: nav ? br.bottom <= nav.top + 1 : "no nav" };
  });
  log(`${vp.name} delete dialog`, JSON.stringify(dialogVisible));
  await page.locator(".room-sheet .btn", { hasText: /Delete post|Padam siaran/i }).first().click();
  await page.waitForTimeout(1500);
  const afterDelete = await page.evaluate(() => ({
    cards: document.querySelectorAll(".post-list-card").length,
  }));
  log(`${vp.name} after delete cards`, JSON.stringify(afterDelete));
  await shot("after-delete");

  // --- Other people's post menu (from room list) ---
  await page.waitForTimeout(600);
  await page.locator(".mine-saved-head button").first().click(); // back
  await page.waitForTimeout(800);
  const placesLink = page.locator("button.world-list-switch-link").first();
  if (await placesLink.count()) { await placesLink.click(); await page.waitForTimeout(1000); }
  await page.locator("button.desk-list-row", { hasText: "Latest" }).first().click();
  await page.waitForTimeout(1500);
  // find a card NOT owned by me (mock-other posts) — all in Latest except mine.
  const otherMenuBtn = page.locator(".post-list-card .post-overflow-btn").nth(2);
  await otherMenuBtn.click();
  await page.waitForTimeout(600);
  const menuOther = await page.evaluate(() => [...document.querySelectorAll(".ony-portal-menu-item")].map((b) => b.textContent?.trim()));
  log(`${vp.name} other-post menu`, JSON.stringify(menuOther));
  await shot("other-menu");

  // --- Sheets appear instantly from a ROOM LIST (open edit from another view is owner-only; check my own post in Latest) ---
  const ownInLatest = page.locator(".post-list-card .post-overflow-btn").first();
  await ownInLatest.click();
  await page.waitForTimeout(500);
  const hasEditInLatest = await page.locator(".ony-portal-menu-item", { hasText: /Edit/ }).count();
  log(`${vp.name} edit available from room list (own post)`, hasEditInLatest > 0);
  if (hasEditInLatest) {
    await page.locator(".ony-portal-menu-item", { hasText: /Edit/ }).first().click();
    await page.waitForTimeout(500);
    const sheetOpen = await page.evaluate(() => !!document.querySelector(".room-sheet"));
    log(`${vp.name} sheet appears instantly from room list`, sheetOpen);
    await shot("edit-from-room");
    await page.locator(".room-sheet .globe-sheet-text-link", { hasText: /Cancel|Batal/ }).first().click().catch(() => {});
  }

  const writeLog = await page.evaluate(() => window.__onyWriteLog || []);
  log(`${vp.name} write helper calls`, JSON.stringify(writeLog));
  log(`${vp.name} firestore network attempts`, JSON.stringify(firestoreCalls.slice(0, 8)));
  await finish(browser);
}

for (const vp of [{ name: "390x844", width: 390, height: 844 }, { name: "1440x900", width: 1440, height: 900 }]) {
  await runViewport(vp);
}

fs.writeFileSync(path.join(OUTDIR, "bug2-results.md"), `# BUG 2 real-flow results — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log("Wrote bug2-results.md");
