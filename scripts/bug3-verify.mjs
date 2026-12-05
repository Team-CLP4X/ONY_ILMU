// BUG 3 verification: tab row = exactly 3 tabs; icons only in Posts header;
// My posts/Saved open full-screen with back + chips + search.
import { launchApp, openPostsTab, finish, OUTDIR } from "./bugs-real-flow.mjs";
import fs from "node:fs";
import path from "node:path";

const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

for (const vp of [{ name: "390x844", width: 390, height: 844 }, { name: "1440x900", width: 1440, height: 900 }]) {
  const { browser, page, shot } = await launchApp({ viewport: vp, shotsPrefix: `bug3-${vp.name}` });
  await openPostsTab(page);

  // 1. Top tab row: exactly 3 buttons, no icon buttons inside.
  const tabRow = await page.evaluate(() => {
    const row = document.querySelector(".community-view-switch");
    if (!row) return { found: false };
    const btns = [...row.querySelectorAll(":scope > button")];
    const iconTabs = row.querySelectorAll(".community-icon-tab").length;
    const widths = btns.map((b) => Math.round(b.getBoundingClientRect().width));
    return { found: true, count: btns.length, labels: btns.map((b) => b.textContent?.trim()), iconTabs, widths };
  });
  log(`${vp.name} tab row`, JSON.stringify(tabRow));
  await shot("tab-row");

  // 2. Posts header icons: 40px circles next to search, right-aligned, 8px gaps.
  const headerIcons = await page.evaluate(() => {
    const wrap = document.querySelector(".world-header-icons");
    if (!wrap) return { found: false };
    const btns = [...wrap.querySelectorAll("button")];
    const rects = btns.map((b) => {
      const r = b.getBoundingClientRect();
      return { label: b.getAttribute("aria-label"), w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x) };
    });
    const gaps = btns.slice(1).map((b, i) => Math.round(b.getBoundingClientRect().x - (btns[i].getBoundingClientRect().x + btns[i].getBoundingClientRect().width)));
    const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    return { found: true, rects, gaps, horizontalOverflow: overflow };
  });
  log(`${vp.name} posts header icons`, JSON.stringify(headerIcons));
  await shot("posts-header");

  // 3. Room view header (back, dropdown, icons, plus) — check overflow at 360 too.
  const placesLink = page.locator("button.world-list-switch-link").first();
  if (await placesLink.count()) { await placesLink.click(); await page.waitForTimeout(1000); }
  await page.locator("button.desk-list-row", { hasText: "Latest" }).first().click();
  await page.waitForTimeout(1600);
  const roomHeader = await page.evaluate(() => {
    const bar = document.querySelector(".category-nav-bar");
    const right = document.querySelector(".feed-header-right");
    if (!bar) return { found: false };
    const btns = [...bar.querySelectorAll("button")].map((b) => {
      const r = b.getBoundingClientRect();
      return { label: (b.getAttribute("aria-label") || "").slice(0, 24), w: Math.round(r.width), h: Math.round(r.height) };
    });
    const gaps = right ? [...right.querySelectorAll("button")].slice(1).map((b, i, a) => Math.round(b.getBoundingClientRect().x - (a[i].getBoundingClientRect().x + a[i].getBoundingClientRect().width))) : null;
    const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    return { found: true, btns, gaps, horizontalOverflow: overflow };
  });
  log(`${vp.name} room header`, JSON.stringify(roomHeader));
  await shot("room-header");

  // 4. My posts full-screen page: back on left + title next to it + chips + search.
  await page.locator("button.category-title-switcher").first().click().catch(() => {});
  await page.locator("button.world-list-switch-link").first().click().catch(() => {});
  await page.waitForTimeout(800);
  await page.locator('[aria-label="My posts"], [aria-label="Hantaran saya"]').first().click();
  await page.waitForTimeout(1400);
  const minePage = await page.evaluate(() => {
    const head = document.querySelector(".mine-saved-head");
    if (!head) return { found: false };
    const back = head.querySelector("button");
    const title = head.querySelector(".mine-saved-title");
    const br = back?.getBoundingClientRect();
    const tr = title?.getBoundingClientRect();
    const chips = document.querySelectorAll(".mine-filter-chip").length;
    const search = !!document.querySelector(".mine-search-field input");
    return {
      found: true,
      backOnLeft: br && tr ? br.right <= tr.left : null,
      titleLeftAligned: tr ? tr.left < window.innerWidth / 2 : null,
      chips,
      search,
      chipsLabels: [...document.querySelectorAll(".mine-filter-chip")].map((c) => c.textContent?.trim()),
    };
  });
  log(`${vp.name} my posts page`, JSON.stringify(minePage));
  await shot("myposts-page");

  // Back returns to Posts tab.
  await page.locator(".mine-saved-head button").first().click();
  await page.waitForTimeout(900);
  const backToPosts = await page.evaluate(() => {
    const active = document.querySelector(".community-view-switch .btn.primary, .community-view-switch button.primary");
    return active?.textContent?.trim() || null;
  });
  log(`${vp.name} back returns to`, backToPosts);

  // Saved page.
  await page.locator('[aria-label="Saved"], [aria-label="Disimpan"]').first().click();
  await page.waitForTimeout(1400);
  await shot("saved-page");
  const savedChips = await page.evaluate(() => document.querySelectorAll(".mine-filter-chip").length);
  log(`${vp.name} saved page chips`, savedChips);

  await finish(browser);
}

fs.writeFileSync(path.join(OUTDIR, "bug3-results.md"), `# BUG 3 real-flow results — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log("Wrote bug3-results.md");
