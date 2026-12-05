// ITEM 1 diagnosis: where does the post menu actually land relative to the
// "..." trigger in the real app flow?
import { launchApp, openPostsTab, finish, OUTDIR } from "./bugs-real-flow.mjs";
import fs from "node:fs";
import path from "node:path";

const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

for (const vp of [{ name: "390x844", width: 390, height: 844 }, { name: "1440x900", width: 1440, height: 900 }]) {
  const { browser, page, shot } = await launchApp({ viewport: vp, shotsPrefix: `item1-diag-${vp.name}` });
  await openPostsTab(page);

  const placesLink = page.locator("button.world-list-switch-link").first();
  if (await placesLink.count()) { await placesLink.click(); await page.waitForTimeout(1000); }
  await page.locator("button.desk-list-row", { hasText: "Latest" }).first().click();
  await page.waitForTimeout(1600);

  // Scroll to the middle card first, then open its menu.
  await page.evaluate(() => {
    const sc = [...document.querySelectorAll("*")].find((el) =>
      el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.clientHeight > 200);
    if (sc) sc.scrollTop = 300;
  });
  await page.waitForTimeout(600);

  const trigger = page.locator(".post-list-card .post-overflow-btn").nth(1);
  const tRect = await trigger.boundingBox();
  await trigger.click();
  await page.waitForTimeout(500);
  const menuRect = await page.evaluate(() => {
    const m = document.querySelector(".ony-portal-menu");
    if (!m) return null;
    const r = m.getBoundingClientRect();
    return { top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height) };
  });
  log(`${vp.name} trigger rect`, JSON.stringify(tRect));
  log(`${vp.name} menu rect`, JSON.stringify(menuRect));
  if (tRect && menuRect) {
    log(`${vp.name} distance trigger.bottom -> menu.top`, menuRect.top - Math.round(tRect.y + tRect.height));
  }
  await shot("menu-diagnosis");

  await finish(browser);
}

fs.writeFileSync(path.join(OUTDIR, "item1-diagnosis.md"), `# ITEM 1 diagnosis — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log("Wrote item1-diagnosis.md");
