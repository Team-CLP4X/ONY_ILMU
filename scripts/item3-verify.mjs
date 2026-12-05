// ITEM 3 verification: My posts/Saved redesign in the real app flow.
import { launchApp, openPostsTab, finish, OUTDIR } from "./bugs-real-flow.mjs";
import fs from "node:fs";
import path from "node:path";

const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

for (const vp of [{ name: "390x844", width: 390, height: 844 }, { name: "1440x900", width: 1440, height: 900 }, { name: "360x640", width: 360, height: 640 }]) {
  const { browser, page, shot } = await launchApp({ viewport: vp, shotsPrefix: `item3-${vp.name}` });
  await openPostsTab(page);

  // Add a flagged post so the Awaiting review segment appears.
  await page.evaluate((uid) => {
    window.__onyInjectPosts?.([
      { id: "mock-mine-1", author: "Anonymous", authorId: uid, title: "My first published post", body: "Sharing something small that went well today and wanted to put it somewhere kind.", category: "Small Wins", likes: 2, likeRecords: [], comments: [], createdAt: new Date(Date.now() - 10 * 60000).toISOString(), edited: true },
      { id: "mock-mine-2", author: "Anonymous", authorId: uid, title: "My archived post", body: "An older post I put away.", category: "Late Nights", likes: 0, likeRecords: [], comments: [], createdAt: new Date(Date.now() - 9 * 86400000).toISOString(), archived: true },
      { id: "mock-mine-flag", author: "Anonymous", authorId: uid, title: "Under review post", body: "This post is awaiting moderation review.", category: "Study", likes: 0, likeRecords: [], comments: [], createdAt: new Date(Date.now() - 60 * 60000).toISOString(), moderationStatus: "flagged_review", crisisFlagged: true },
      { id: "mock-mine-week", author: "Alex Tan · ONY profile", authorId: uid, title: "Named post from last week", body: "Posted with my profile name to test the no-avatar case.", category: "Work", likes: 1, likeRecords: [], comments: [], createdAt: new Date(Date.now() - 4 * 86400000).toISOString() },
    ]);
  }, (await import("./bugs-real-flow.mjs")).MOCK_UID);
  await page.waitForTimeout(600);

  await page.locator('[aria-label="My posts"], [aria-label="Hantaran saya"]').first().click();
  await page.waitForTimeout(1400);

  const mine = await page.evaluate(() => {
    const segs = [...document.querySelectorAll(".mine-seg-btn")].map((b) => b.textContent?.trim());
    const cards = [...document.querySelectorAll(".mine-card")];
    const groups = [...document.querySelectorAll(".mine-group-label")].map((g) => g.textContent?.trim());
    const sub = document.querySelector(".mine-page-sub")?.textContent?.trim();
    const title = document.querySelector(".mine-page-title")?.textContent?.trim();
    const headerLeft = (() => {
      const back = document.querySelector(".mine-back-btn")?.getBoundingClientRect();
      const t = document.querySelector(".mine-page-title")?.getBoundingClientRect();
      return back && t ? back.right <= t.left + 2 : null;
    })();
    const anonMasks = cards.filter((c) => c.querySelector(".mine-anon-mask")?.textContent?.includes("Posted anonymously")).length;
    const namedCards = cards.length;
    const thumbnails = cards.filter((c) => c.querySelector("img")).length;
    const dimmed = cards.filter((c) => c.classList.contains("is-archived")).length;
    const restoreBtns = document.querySelectorAll(".mine-restore-btn").length;
    const reviewNotes = document.querySelectorAll(".mine-card-note").length;
    const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    return { segs, cardCount: cards.length, groups, sub, title, headerLeft, anonMasks, namedCards, thumbnails, dimmed, restoreBtns, reviewNotes, overflow };
  });
  log(`${vp.name} my posts`, JSON.stringify(mine));
  await shot("myposts");

  // Archived segment shows only archived cards.
  const archBtn = page.locator(".mine-seg-btn", { hasText: /Archived|Diarkib/ }).first();
  if (await archBtn.count()) {
    await archBtn.click();
    await page.waitForTimeout(800);
    const archState = await page.evaluate(() => ({
      cards: document.querySelectorAll(".mine-card").length,
      allDimmed: [...document.querySelectorAll(".mine-card")].every((c) => c.classList.contains("is-archived")),
      restores: document.querySelectorAll(".mine-restore-btn").length,
    }));
    log(`${vp.name} archived filter`, JSON.stringify(archState));
    await shot("myposts-archived");
  }

  // Search open/expand + no-result empty state.
  await page.locator(".mine-search-toggle").first().click();
  await page.waitForTimeout(400);
  await page.locator(".mine-search-field input").fill("zzzznomatch");
  await page.waitForTimeout(600);
  const noResults = await page.evaluate(() => document.body.textContent?.includes("No posts match your search"));
  log(`${vp.name} search no-result`, noResults);
  await shot("search-empty");

  // Empty states for fresh data.
  await page.locator(".mine-search-field input").fill("");
  await page.waitForTimeout(300);
  await page.locator(".mine-search-toggle").first().click(); // collapse
  await page.waitForTimeout(300);
  // All-empty state: inject zero posts owned by me.
  await page.evaluate(() => {
    window.__onyInjectPosts?.([]);
  });
  await page.waitForTimeout(700);
  const emptyState = await page.evaluate(() => ({
    emptyTitle: document.body.textContent?.includes("You haven't shared anything yet"),
    createBtn: !!document.querySelector(".mine-empty-btn"),
  }));
  function noop() {}
  log(`${vp.name} all empty`, JSON.stringify(emptyState));
  await shot("myposts-empty");

  // Restore injects for Saved check.
  await page.evaluate((uid) => {
    window.__onyInjectPosts?.([
      { id: "mock-other-1", author: "Anonymous", authorId: "mock-uid-other-a", title: "Saved readable post", body: "Someone else's post that I saved earlier.", category: "Study", likes: 5, likeRecords: [], comments: [], createdAt: new Date(Date.now() - 45 * 60000).toISOString() },
    ]);
    window.__onyInjectSavedIds?.(["mock-other-1", "mock-gone-9"]);
  }, (await import("./bugs-real-flow.mjs")).MOCK_UID);
  await page.locator(".mine-back-btn").first().click();
  await page.waitForTimeout(700);
  await page.locator('[aria-label="Saved"], [aria-label="Disimpan"]').first().click();
  await page.waitForTimeout(1200);
  const saved = await page.evaluate(() => ({
    cards: document.querySelectorAll(".mine-card").length,
    unavailable: document.querySelectorAll(".saved-unavailable-card").length,
    removes: document.querySelectorAll(".saved-remove-btn").length,
    title: document.querySelector(".mine-page-title")?.textContent?.trim(),
    emptyShown: document.body.textContent?.includes("Posts you save will appear here"),
  }));
  log(`${vp.name} saved page`, JSON.stringify(saved));
  await shot("saved");

  // Scroll restore: open a card, come back, check scroll position kept.
  await page.evaluate(() => { const sc = document.querySelector(".main-content"); if (sc) sc.scrollTop = 120; });
  await page.waitForTimeout(300);
  const scrollBefore = await page.evaluate(() => Math.round(document.querySelector(".main-content")?.scrollTop || 0));
  await page.locator(".mine-card").first().click();
  await page.waitForTimeout(1200);
  await page.locator(".post-detail-page .page-header button, [aria-label='Go back']").first().click().catch(() => {});
  await page.waitForTimeout(900);
  await page.locator('[aria-label="Saved"], [aria-label="Disimpan"]').first().click().catch(() => {});
  await page.waitForTimeout(800);
  const scrollAfter = await page.evaluate(() => Math.round(document.querySelector(".main-content")?.scrollTop || -1));
  log(`${vp.name} scroll restore`, `${scrollBefore} -> ${scrollAfter}`);

  await finish(browser);
}

fs.writeFileSync(path.join(OUTDIR, "item3-results.md"), `# ITEM 3 real-flow results — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log("Wrote item3-results.md");
