// Scroll-restore check for the My posts page.
import { launchApp, openPostsTab, finish, MOCK_UID, OUTDIR } from "./bugs-real-flow.mjs";
import fs from "node:fs";
import path from "node:path";

const { browser, page, shot } = await launchApp({ viewport: { width: 390, height: 844 }, shotsPrefix: "item3-scroll" });
await openPostsTab(page);
await page.evaluate((uid) => {
  const posts = [];
  for (let i = 0; i < 8; i++) posts.push({ id: `m${i}`, author: "Anonymous", authorId: uid, title: `Post ${i}`, body: "Body text taking vertical space for scroll testing in the list view here.", category: "Study", likes: 0, likeRecords: [], comments: [], createdAt: new Date(Date.now() - i * 60000).toISOString() });
  window.__onyInjectPosts?.(posts);
}, MOCK_UID);
await page.locator('[aria-label="My posts"], [aria-label="Hantaran saya"]').first().click();
await page.waitForTimeout(1200);
await page.evaluate(() => { const sc = document.querySelector(".mine-scroll"); if (sc) document.querySelector(".main-content").scrollTop = 150; });
await page.waitForTimeout(300);
const before = await page.evaluate(() => Math.round(document.querySelector(".main-content")?.scrollTop || 0));
await page.locator(".mine-card").first().click();
await page.waitForTimeout(1600);
// Detail screen back button: feed-header-icon-btn labelled with the i18n Back
const backBtn = page.locator('.post-detail-screen button').first();
await backBtn.click({ timeout: 6000 });
await page.waitForTimeout(1400);
// detail back sets ony-show-posts => lands in Posts view; the header icons are present there
await page.locator('[aria-label="My posts"], [aria-label="Hantaran saya"]').first().click({ timeout: 8000 });
await page.waitForTimeout(1000);
const after = await page.evaluate(() => Math.round(document.querySelector(".main-content")?.scrollTop || -1));
console.log("scroll restore:", before, "->", after);
await shot("scroll-restore");
await finish(browser);
process.exit(0);
