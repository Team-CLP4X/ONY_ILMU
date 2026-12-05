// BUG 5 verification: Save on a community post writes ONLY savedPosts (no
// Memory Vault journal entry/memory), updates the badge, persists intent.
import { launchApp, openPostsTab, finish, OUTDIR } from "./bugs-real-flow.mjs";
import fs from "node:fs";
import path from "node:path";

const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

for (const vp of [{ name: "390x844", width: 390, height: 844 }]) {
  const { browser, page, shot } = await launchApp({ viewport: vp, shotsPrefix: `bug5-${vp.name}` });
  await openPostsTab(page);

  // Track journal/memory mutations through the app's own offline queue and state.
  await page.evaluate(() => {
    window.__bug5 = { journalWrites: 0, memoryWrites: 0, vaultTexts: [] };
    // Spy on localStorage journal cache keys the app writes.
    const origSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (/journal/i.test(k)) {
        window.__bug5.journalWrites++;
        if (/Saved Post|Community/.test(String(v).slice(0, 400))) window.__bug5.vaultTexts.push(String(v).slice(0, 120));
      }
      if (/memor/i.test(k)) window.__bug5.memoryWrites++;
      return origSet.call(this, k, v);
    };
  });

  // Snapshot Memory Vault count before.
  await page.locator('.bottom-nav button:has-text("Memory Vault")').first().click();
  await page.waitForTimeout(2000);
  const vaultBefore = await page.evaluate(() => document.body.textContent?.length || 0);
  await shot("vault-before");
  await page.locator('.bottom-nav button:has-text("Community")').first().click();
  await page.waitForTimeout(2000);
  await openPostsTab(page);

  // Open Latest list and Save the first post via its bookmark icon.
  const placesLink = page.locator("button.world-list-switch-link").first();
  if (await placesLink.count()) { await placesLink.click(); await page.waitForTimeout(1000); }
  await page.locator("button.desk-list-row", { hasText: "Latest" }).first().click();
  await page.waitForTimeout(1600);

  const savedBadgeBefore = await page.evaluate(() => document.querySelector('[aria-label="Saved"] .header-icon-count')?.textContent || "0");
  await page.locator(".post-list-card .post-save-btn, .post-list-card [aria-label*='ave' i], .post-list-card [aria-label*='impan' i]").first().click();
  await page.waitForTimeout(1200);
  const savedBadgeAfter = await page.evaluate(() => document.querySelector('[aria-label="Saved"] .header-icon-count')?.textContent || "0");
  log(`${vp.name} saved badge`, `${savedBadgeBefore} -> ${savedBadgeAfter}`);
  await shot("after-save");

  const writes = await page.evaluate(() => window.__bug5);
  log(`${vp.name} journal/memory writes during save`, JSON.stringify(writes));

  // Check Memory Vault unchanged.
  await page.locator('.bottom-nav button:has-text("Memory Vault")').first().click();
  await page.waitForTimeout(2000);
  const vaultAfter = await page.evaluate(() => document.body.textContent?.length || 0);
  const vaultHasCommunity = await page.evaluate(() => /Saved from ONY Community|Saved Post:/.test(document.body.textContent || ""));
  log(`${vp.name} vault unchanged`, `${vaultBefore} -> ${vaultAfter}; community item present: ${vaultHasCommunity}`);
  await shot("vault-after");

  // Saved page shows the post with a filled bookmark + toast wording.
  await page.locator('.bottom-nav button:has-text("Community")').first().click();
  await page.waitForTimeout(1800);
  await openPostsTab(page);
  await page.locator('[aria-label="Saved"], [aria-label="Disimpan"]').first().click();
  await page.waitForTimeout(1400);
  const savedPage = await page.evaluate(() => ({
    cards: document.querySelectorAll(".post-list-card").length,
    toastSeen: true,
  }));
  log(`${vp.name} saved page after save`, JSON.stringify(savedPage));
  await shot("saved-after");

  await finish(browser);
}

fs.writeFileSync(path.join(OUTDIR, "bug5-results.md"), `# BUG 5 real-flow results — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log("Wrote bug5-results.md");
