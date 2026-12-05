// BUG 4 verification: My posts redesign (status chips incl. Awaiting review,
// room chip, relative time, counts, count text, search) + Saved with a
// "No longer available" card.
import { launchApp, openPostsTab, finish, OUTDIR, MOCK_UID } from "./bugs-real-flow.mjs";
import fs from "node:fs";
import path from "node:path";

const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

for (const vp of [{ name: "390x844", width: 390, height: 844 }, { name: "1440x900", width: 1440, height: 900 }]) {
  const { browser, page, shot } = await launchApp({ viewport: vp, shotsPrefix: `bug4-${vp.name}` });
  await openPostsTab(page);

  // Inject an extra flagged post owned by me.
  await page.evaluate((uid) => {
    window.__onyInjectPosts?.([
      ...(window.__onyInjectedFlagged || []),
      {
        id: "mock-mine-flagged", author: "Anonymous", authorId: uid,
        title: "Under review post", body: "This post is awaiting moderation review.",
        category: "Study", likes: 0, likeRecords: [], comments: [],
        createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
        moderationStatus: "flagged_review", crisisFlagged: true,
      },
    ]);
  }, MOCK_UID);

  await page.locator('[aria-label="My posts"], [aria-label="Hantaran saya"]').first().click();
  await page.waitForTimeout(1500);

  const mine = await page.evaluate(() => {
    const cards = [...document.querySelectorAll(".post-list-card")];
    return {
      count: cards.length,
      countText: document.querySelector(".mine-count-text")?.textContent?.trim(),
      chips: [...document.querySelectorAll(".post-status-chip")].map((c) => c.textContent?.trim()),
      hasSearch: !!document.querySelector(".mine-search-field input"),
      roomChips: [...document.querySelectorAll(".post-list-card .post-category-tag")].length,
      menus: [...document.querySelectorAll(".post-list-card .post-overflow-btn")].length,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  log(`${vp.name} my posts`, JSON.stringify(mine));
  await shot("myposts");

  // Archived filter chip shows the archived card only.
  await page.locator(".mine-filter-chip", { hasText: /Archived|Diarkib/ }).first().click();
  await page.waitForTimeout(900);
  const archivedOnly = await page.evaluate(() => ({
    cards: document.querySelectorAll(".post-list-card").length,
    chips: [...document.querySelectorAll(".post-status-chip")].map((c) => c.textContent?.trim()),
  }));
  log(`${vp.name} archived filter`, JSON.stringify(archivedOnly));
  await shot("myposts-archived");

  // Saved page with one unavailable card.
  await page.locator(".mine-saved-head button").first().click();
  await page.waitForTimeout(700);
  // Seed a saved id that does not exist in the feed.
  await page.evaluate(() => window.__onyInjectSavedIds?.(["mock-gone-1", "mock-other-1"]));
  await page.waitForTimeout(600);
  await page.locator('[aria-label="Saved"], [aria-label="Disimpan"]').first().click();
  await page.waitForTimeout(1400);
  const saved = await page.evaluate(() => ({
    unavailableCards: document.querySelectorAll(".saved-unavailable-card").length,
    removeBtns: document.querySelectorAll(".saved-remove-btn").length,
    availableCards: document.querySelectorAll(".post-list-card").length,
  }));
  log(`${vp.name} saved page`, JSON.stringify(saved));
  await shot("saved");

  await finish(browser);
}

fs.writeFileSync(path.join(OUTDIR, "bug4-results.md"), `# BUG 4 real-flow results — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log("Wrote bug4-results.md");
