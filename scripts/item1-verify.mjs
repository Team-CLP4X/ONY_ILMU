// ITEM 1 verification: menu anchored to trigger in the real app flow.
import { launchApp, openPostsTab, finish, OUTDIR } from "./bugs-real-flow.mjs";
import fs from "node:fs";
import path from "node:path";

const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

async function openLatest(page) {
  const placesLink = page.locator("button.world-list-switch-link").first();
  if (await placesLink.count()) { await placesLink.click(); await page.waitForTimeout(900); }
  await page.locator("button.desk-list-row", { hasText: "Latest" }).first().click();
  await page.waitForTimeout(1500);
}

async function measureMenuAt(page, nth, name, shot) {
  // Scroll the card into view at a chosen position; nth=0 top, 1 middle, last bottom.
  const info = await page.evaluate((nth) => {
    const sc = [...document.querySelectorAll("*")].find((el) =>
      el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.clientHeight > 200);
    const cards = [...document.querySelectorAll(".post-list-card")];
    const card = cards[Math.min(nth, cards.length - 1)];
    if (sc && card) {
      const cTop = card.getBoundingClientRect().top;
      const scRect = sc.getBoundingClientRect();
      if (nth === 0) sc.scrollTop = 0;
      else if (nth >= cards.length - 1) sc.scrollTop = sc.scrollHeight; // bottom
      else sc.scrollTop += cTop - scRect.top - 150;
    }
    return { cards: cards.length };
  }, nth);
  await page.waitForTimeout(500);

  const trigger = page.locator(".post-list-card .post-overflow-btn").nth(Math.min(nth, info.cards - 1));
  const tb = await trigger.boundingBox();
  await trigger.click();
  // Measure immediately after the anchored-in animation (focus is applied
  // async at 30ms; capture geometry at 60ms so the trigger hasn't moved).
  await page.waitForTimeout(60);
  const tbNow = await trigger.boundingBox();
  await page.waitForTimeout(340);

  const m = await page.evaluate((tb) => {
    const menu = document.querySelector(".ony-portal-menu.post-card-portal-menu");
    const frame = document.querySelector(".phone")?.getBoundingClientRect();
    const nav = document.querySelector(".bottom-nav")?.getBoundingClientRect();
    if (!menu || !frame || !nav) return { found: false };
    const r = menu.getBoundingClientRect();
    return {
      found: true,
      nearTrigger: Math.abs(r.top - (tb.y + tb.height)) <= 10 || Math.abs((r.bottom) - tb.y) <= 10,
      insideFrame: r.left >= frame.left - 1 && r.right <= frame.right + 1 && r.top >= frame.top - 1,
      aboveNav: r.bottom <= nav.top + 1,
      flipped: menu.className.includes("placement-top"),
      rect: { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) },
      triggerBottom: Math.round(tb.y + tb.height),
    };
  }, tbNow);
  log(`${name}`, JSON.stringify(m));
  if (shot) await shot(`menu-${name}`);
  // close for next iteration
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  return m;
}

for (const vp of [{ name: "390x844", width: 390, height: 844 }, { name: "1440x900", width: 1440, height: 900 }]) {
  const { browser, page, shot } = await launchApp({ viewport: vp, shotsPrefix: `item1-${vp.name}` });
  await openPostsTab(page);
  await openLatest(page);

  await measureMenuAt(page, 0, `${vp.name} first card`, shot);
  await measureMenuAt(page, 1, `${vp.name} middle card`, shot);
  const lastIdx = await page.evaluate(() => document.querySelectorAll(".post-list-card").length - 1);
  await measureMenuAt(page, lastIdx, `${vp.name} last card`, shot);
  // Bottom-of-frame card: scroll so a card sits near the nav, then open.
  await page.evaluate(() => {
    const sc = [...document.querySelectorAll("*")].find((el) =>
      el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.clientHeight > 200);
    if (sc) sc.scrollTop = sc.scrollHeight - sc.clientHeight - 120;
  });
  await page.waitForTimeout(500);
  const bottomCard = page.locator(".post-list-card .post-overflow-btn").last();
  const tb = await bottomCard.boundingBox();
  await bottomCard.click();
  await page.waitForTimeout(60);
  const tbNow = await bottomCard.boundingBox();
  await page.waitForTimeout(340);
  const nearBottom = await page.evaluate((tb) => {
    const menu = document.querySelector(".ony-portal-menu.post-card-portal-menu");
    const nav = document.querySelector(".bottom-nav")?.getBoundingClientRect();
    if (!menu || !nav) return { found: false };
    const r = menu.getBoundingClientRect();
    return {
      found: true,
      nearTriggerOrFlipped: Math.abs(r.top - (tb.y + tb.height)) <= 10 || Math.abs(r.bottom - tb.y) <= 10,
      aboveNav: r.bottom <= nav.top + 1,
      flipped: menu.className.includes("placement-top"),
    };
  }, tbNow);
  log(`${vp.name} bottom card`, JSON.stringify(nearBottom));
  await shot("menu-bottom-flip");

  // Close behaviours: outside tap, scroll; focus return.
  await page.locator(".post-list-card .post-overflow-btn").first().click();
  await page.waitForTimeout(300);
  // Tap on the room header title area (outside menu AND outside cards,
  // inside the frame at both viewports).
  const headerTitle = await page.locator(".category-title-switcher").boundingBox();
  if (headerTitle) await page.mouse.click(headerTitle.x + 20, headerTitle.y + 10);
  await page.waitForTimeout(300);
  const closedByOutside = await page.evaluate(() => !document.querySelector(".ony-portal-menu.post-card-portal-menu"));
  log(`${vp.name} closes on outside tap`, closedByOutside);

  await page.evaluate(() => {
    const sc = [...document.querySelectorAll("*")].find((el) =>
      el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.clientHeight > 200);
    if (sc) sc.scrollTop = 0;
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: "docs/probe-results/bugs2/item1-debug-before-scroll.png" });
  const btn = page.locator(".post-list-card .post-overflow-btn").first();
  await btn.click({ timeout: 8000 }).catch(async (e) => {
    console.log("click failed:", String(e).slice(0, 120));
    await page.screenshot({ path: "docs/probe-results/bugs2/item1-debug-clickfail.png" });
  });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const sc = [...document.querySelectorAll("*")].find((el) =>
      el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.clientHeight > 200);
    if (sc) sc.scrollTop += 100;
  });
  await page.waitForTimeout(400);
  const closedByScroll = await page.evaluate(() => !document.querySelector(".ony-portal-menu.post-card-portal-menu"));
  log(`${vp.name} closes on scroll`, closedByScroll);

  // Focus return: open, Escape, check document.activeElement is the trigger.
  // Pick a trigger that is actually in view after the scroll test.
  await page.evaluate(() => {
    const sc = [...document.querySelectorAll("*")].find((el) =>
      el.scrollHeight > el.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.clientHeight > 200);
    if (sc) sc.scrollTop = 0;
  });
  await page.waitForTimeout(500);
  await page.locator(".post-list-card .post-overflow-btn").first().click();
  await page.waitForTimeout(300);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  const focusReturned = await page.evaluate(() => {
    const ae = document.activeElement;
    return !!ae && ae.classList.contains("post-overflow-btn");
  });
  log(`${vp.name} focus returns to trigger`, focusReturned);

  // Only one menu at a time.
  await page.locator(".post-list-card .post-overflow-btn").first().click();
  await page.waitForTimeout(250);
  await page.locator(".post-list-card .post-overflow-btn").nth(1).click();
  await page.waitForTimeout(300);
  const oneMenu = await page.evaluate(() => document.querySelectorAll(".ony-portal-menu.post-card-portal-menu").length);
  log(`${vp.name} only one menu open`, oneMenu === 1);

  await finish(browser);
}

fs.writeFileSync(path.join(OUTDIR, "item1-results.md"), `# ITEM 1 real-flow results — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log("Wrote item1-results.md");
