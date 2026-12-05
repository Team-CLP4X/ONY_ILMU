// ITEM 2 verification: delete confirm dialog in the real app flow.
import { launchApp, openPostsTab, finish, OUTDIR } from "./bugs-real-flow.mjs";
import fs from "node:fs";
import path from "node:path";

const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

async function openMine(page) {
  await page.locator('[aria-label="My posts"], [aria-label="Hantaran saya"]').first().click();
  await page.waitForTimeout(1400);
}

for (const vp of [{ name: "390x844", width: 390, height: 844 }, { name: "1440x900", width: 1440, height: 900 }]) {
  const { browser, page, shot } = await launchApp({ viewport: vp, shotsPrefix: `item2-${vp.name}` });
  await openPostsTab(page);
  await openMine(page);

  // Open the delete dialog from my own post's menu.
  await page.evaluate(() => {
    const btn = document.querySelector(".post-list-card .post-overflow-btn");
    if (btn) btn.setAttribute("data-del-trigger", "1");
  });
  await page.locator(".post-list-card .post-overflow-btn").first().click();
  await page.waitForTimeout(400);
  await page.locator(".ony-portal-menu-item", { hasText: /Delete post|Padam siaran/ }).first().click();
  await page.waitForTimeout(600);

  const idle = await page.evaluate(() => {
    const dlg = document.querySelector(".confirm-dialog");
    if (!dlg) return { found: false };
    const r = dlg.getBoundingClientRect();
    const frame = document.querySelector(".phone")?.getBoundingClientRect();
    const nav = document.querySelector(".bottom-nav")?.getBoundingClientRect();
    const focusEl = document.activeElement;
    return {
      found: true,
      role: dlg.getAttribute("role"),
      labelled: !!dlg.getAttribute("aria-labelledby") && !!dlg.getAttribute("aria-describedby"),
      insideFrame: frame ? r.left >= frame.left - 1 && r.right <= frame.right + 1 : false,
      aboveNav: nav ? r.bottom <= nav.top + 1 : false,
      initialFocusOnCancel: focusEl?.textContent?.trim() === "Cancel" || focusEl?.textContent?.trim() === "Batal",
      hasTrashCircle: !!dlg.querySelector(".confirm-icon-circle"),
      hasPreview: !!dlg.querySelector(".confirm-preview"),
      hasArchiveInstead: !!dlg.querySelector(".confirm-alt-btn"),
      hasQuote: dlg.querySelector(".confirm-preview-quote")?.textContent?.slice(0, 40),
    };
  });
  log(`${vp.name} dialog idle`, JSON.stringify(idle));
  await shot("dialog-idle");

  // Escape cancels.
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  const escClosed = await page.evaluate(() => !document.querySelector(".confirm-dialog"));
  log(`${vp.name} Escape cancels`, escClosed);

  // Reopen: test focus trap + outside tap cancels + double-tap protection.
  await page.locator(".post-list-card .post-overflow-btn").first().click();
  await page.waitForTimeout(350);
  await page.locator(".ony-portal-menu-item", { hasText: /Delete post|Padam siaran/ }).first().click();
  await page.waitForTimeout(500);

  const focusTrap = await page.evaluate(() => {
    const dlg = document.querySelector(".confirm-dialog");
    if (!dlg) return { found: false };
    const focusables = [...dlg.querySelectorAll("button")];
    // Tab through all and confirm focus never leaves.
    return { found: true, count: focusables.length };
  });
  log(`${vp.name} focusables`, JSON.stringify(focusTrap));
  for (let i = 0; i < 6; i++) { await page.keyboard.press("Tab"); await page.waitForTimeout(80); }
  const focusInside = await page.evaluate(() => !!document.activeElement?.closest(".confirm-dialog"));
  log(`${vp.name} focus trapped`, focusInside);

  // Outside tap cancels — click near the frame's left edge on the backdrop.
  const frameBox = await page.evaluate(() => {
    const f = document.querySelector(".phone")?.getBoundingClientRect();
    return f ? { x: Math.round(f.x), y: Math.round(f.y), h: Math.round(f.height) } : null;
  });
  if (frameBox) await page.mouse.click(frameBox.x + 8, frameBox.y + frameBox.h - 120);
  await page.waitForTimeout(400);
  const outsideClosed = await page.evaluate(() => !document.querySelector(".confirm-dialog"));
  log(`${vp.name} outside tap cancels`, outsideClosed);

  // Reopen for double-tap + deleting state.
  await page.locator(".post-list-card .post-overflow-btn").first().click();
  await page.waitForTimeout(350);
  await page.locator(".ony-portal-menu-item", { hasText: /Delete post|Padam siaran/ }).first().click();
  await page.waitForTimeout(500);
  // Double tap: two rapid clicks must not send two delete requests.
  const writeLogBefore = await page.evaluate(() => (window.__onyWriteLog || []).filter((w) => w.fn === "deleteCommunityPost").length);
  const delBtn = page.locator(".confirm-btn.solid-danger");
  await delBtn.click();
  await delBtn.click({ force: true, timeout: 800 }).catch(() => {});
  // Poll for the transient busy state.
  let busyState = { busyText: null, disabled: null, spinner: false, seenBusy: false };
  for (let i = 0; i < 10; i++) {
    const st = await page.evaluate(() => {
      const btn = document.querySelector(".confirm-btn.solid-danger");
      return {
        busyText: btn?.textContent?.trim() || null,
        disabled: btn?.disabled ?? null,
        spinner: !!btn?.querySelector(".confirm-spinner"),
      };
    });
    if (st.spinner || /Deleting|Memadam|删除中/.test(st.busyText || "")) { busyState = { ...st, seenBusy: true }; break; }
    await page.waitForTimeout(30);
  }
  log(`${vp.name} deleting state`, JSON.stringify(busyState));
  await shot("dialog-deleting");
  await page.waitForTimeout(1500);
  const writeLogAfter = await page.evaluate(() => (window.__onyWriteLog || []).filter((w) => w.fn === "deleteCommunityPost").length);
  log(`${vp.name} delete requests sent (double tap)`, `${writeLogBefore} -> ${writeLogAfter} (should be +1)`);

  await page.waitForTimeout(1800);
  const afterDelete = await page.evaluate(() => ({
    dialogClosed: !document.querySelector(".confirm-dialog"),
    cards: document.querySelectorAll(".post-list-card").length,
  }));
  log(`${vp.name} after delete`, JSON.stringify(afterDelete));
  await shot("after-delete");

  // Focus-return check (after Escape-cancel — after a successful delete the
  // trigger node is removed with the card, so there is nothing to return to).
  await page.locator(".post-list-card .post-overflow-btn").first().click();
  await page.waitForTimeout(350);
  await page.locator(".ony-portal-menu-item", { hasText: /Delete post|Padam siaran/ }).first().click();
  await page.waitForTimeout(450);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(350);
  const focusBack = await page.evaluate(() => !!document.activeElement?.classList.contains("post-overflow-btn"));
  log(`${vp.name} focus returned to trigger (Escape)`, focusBack);

  await finish(browser);
}

fs.writeFileSync(path.join(OUTDIR, "item2-results.md"), `# ITEM 2 real-flow results — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log("Wrote item2-results.md");
