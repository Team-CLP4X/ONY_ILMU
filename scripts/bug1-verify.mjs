// BUG 1 verification: real app flow, list scrolling behavior.
import { launchApp, openPostsTab, openRoomList, finish, OUTDIR } from "./bugs-real-flow.mjs";
import fs from "node:fs";
import path from "node:path";

const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

for (const vp of [{ name: "390x844", width: 390, height: 844 }, { name: "1440x900", width: 1440, height: 900 }]) {
  const { browser, page, shot, firestoreCalls } = await launchApp({ viewport: vp, shotsPrefix: `bug1-${vp.name}` });
  await openPostsTab(page);

  // Open a room list: garden tap opens the room sheet; the sheet has no
  // "open list" action in this flow, so use the "List of places" link at the
  // bottom of the garden, then pick Study from the accessible list.
  const placesLink = page.locator("button.world-list-switch-link").first();
  if (await placesLink.count()) {
    await placesLink.click();
    await page.waitForTimeout(1200);
  }
  // Latest room (All = 5 mock posts) gives enough content to scroll.
  await page.locator("button.desk-list-row", { hasText: "Latest" }).first().click();
  await page.waitForTimeout(1800);
  await shot("room-list-top");

  const m = await page.evaluate(() => {
    const scrollers = [...document.querySelectorAll(".post-list-scroll, .post-feed-snap-viewport, .overlay-page, .main-content")];
    const scrollable = scrollers.filter((el) => el.scrollHeight > el.clientHeight + 10 && getComputedStyle(el).overflowY !== "visible");
    const snap = scrollers.some((el) => getComputedStyle(el).scrollSnapType && getComputedStyle(el).scrollSnapType !== "none");
    const counter = document.querySelector(".post-edge-counter-pill");
    const dots = document.querySelector(".post-edge-dots");
    const cards = [...document.querySelectorAll(".post-list-card")];
    const overSized = cards.filter((c) => {
      const r = c.getBoundingClientRect();
      const contentH = [...c.children].reduce((a, ch) => Math.max(a, ch.getBoundingClientRect().bottom), 0) - r.top;
      return r.height - contentH > 24;
    });
    return {
      scrollableCount: scrollable.length,
      snap,
      hasCounter: !!counter,
      hasDots: !!dots,
      cardCount: cards.length,
      overSizedCards: overSized.length,
      firstCardH: cards[0] ? Math.round(cards[0].getBoundingClientRect().height) : null,
    };
  });
  log(`${vp.name} room list`, JSON.stringify(m));

  // Scroll one screen and count cards that moved past.
  const scrollTest = await page.evaluate(() => {
    const cands = [...document.querySelectorAll("*")].filter((el) =>
      el.scrollHeight > el.clientHeight + 20 &&
      /(auto|scroll)/.test(getComputedStyle(el).overflowY) &&
      el.clientHeight > 200,
    );
    const sc = cands[0];
    if (!sc) return { movedCards: 0, scrollTop: 0, note: "no scrollable" };
    const before = [...document.querySelectorAll(".post-list-card")].filter((c) => c.getBoundingClientRect().top < 0).length;
    sc.scrollBy({ top: sc.clientHeight, behavior: "auto" });
    return new Promise((res) => setTimeout(() => {
      const after = [...document.querySelectorAll(".post-list-card")].filter((c) => c.getBoundingClientRect().top < 0).length;
      res({ movedCards: after - before, scrollTop: Math.round(sc.scrollTop), scrollerClass: sc.className });
    }, 400));
  });
  log(`${vp.name} one-screen scroll moved cards`, JSON.stringify(scrollTest));
  await shot("room-list-scrolled");

  // Latest room ("All") — header pill room from garden.
  await page.locator("button.category-title-switcher, button.room-intro-post-btn").first().click().catch(() => {});
  await page.waitForTimeout(400);

  log(`${vp.name} firestore reads (should be none)`, firestoreCalls.filter((c) => c.includes("communityPosts")).length);

  await finish(browser);
}

fs.writeFileSync(path.join(OUTDIR, "bug1-results.md"), `# BUG 1 real-flow results — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log("Wrote bug1-results.md");
