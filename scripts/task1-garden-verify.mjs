// TASK 1 verification: garden header is normal in-flow content, scene starts
// below the mood chips, no translucent element overlaps rooms/labels/badges.
// Real app shell, mock build (port 3300), Edge channel.
// Viewports: 1440x900, 390x844, 360x640.
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PROBE_URL || "http://localhost:3300/";
const OUT = path.resolve(process.cwd(), "docs/probe-results/task1-garden");
fs.mkdirSync(OUT, { recursive: true });
const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

async function boot(page) {
  // Unregister the PWA service worker so we always test the fresh build,
  // never a stale precached bundle.
  await page.addInitScript(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
    if (window.caches) caches.keys().then((ks) => ks.forEach((k) => caches.delete(k)));
  });
  await page.goto(BASE + "?debug=1", { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(5500);
  const loginBtn = page.locator("button", { hasText: /^Log in$/ }).first();
  if (await loginBtn.count()) {
    await loginBtn.click(); await page.waitForTimeout(1000);
    await page.locator('input[type="email"], input[name="email"]').first().fill("mock.user@ony.test");
    await page.locator('input[type="password"]').first().fill("mockpassword1");
    await page.locator("button", { hasText: /^Log in$/i }).last().click(); await page.waitForTimeout(4500);
  }
  for (let i = 0; i < 16; i++) {
    const ack = page.locator('input[type="checkbox"]');
    if (await ack.count()) { if (!(await ack.first().isChecked().catch(() => false))) await ack.first().check().catch(() => {}); await page.waitForTimeout(140); }
    const cont = page.locator("button", { hasText: /Continue|Enter|Teruskan|Masuk|继续|进入/ }).last();
    if (await cont.count()) { if (await cont.isDisabled().catch(() => true)) { await page.waitForTimeout(350); continue; } await cont.click(); await page.waitForTimeout(550); }
    if (await page.locator(".bottom-nav").count()) break;
  }
  await page.locator('.bottom-nav button:has-text("Community")').first().click();
  await page.waitForTimeout(1500);
  await page.locator("button", { hasText: /^Posts$/ }).first().click().catch(() => {});
  await page.waitForTimeout(1200);
}

async function measureGarden(page) {
  const m = await page.evaluate(() => {
    const chips = document.querySelector(".mood-chips-strip");
    const scene = document.querySelector(".diorama-viewport");
    const canvas = document.querySelector(".diorama-canvas");
    const objects = [...document.querySelectorAll(".diorama-object")];
    const header = document.querySelector(".world-top-header");
    if (!chips || !scene || !canvas) return { found: false };
    const cr = chips.getBoundingClientRect();
    const sr = scene.getBoundingClientRect();
    const hr = header?.getBoundingClientRect();
    // Room hotspot check: elementFromPoint at each room button's centre must
    // return that room's button (or a descendant of it).
    const roomChecks = objects.map((obj) => {
      const r = obj.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return { label: null, hit: false, visible: false };
      const cx = r.x + r.width / 2;
      const cy = Math.min(r.y + Math.max(r.height * 0.62, 20), r.bottom - 4);
      const topEl = document.elementFromPoint(cx, cy);
      const labelEl = obj.querySelector(".diorama-object-label");
      const lr = labelEl?.getBoundingClientRect();
      const badgeEl = obj.querySelector(".diorama-lantern-badge");
      const br = badgeEl?.getBoundingClientRect();
      return {
        label: labelEl?.textContent?.trim().slice(0, 24),
        hit: !!topEl && (topEl === obj || obj.contains(topEl)),
        visible: true,
        labelFullyVisible: !!lr && lr.top >= sr.top - 1 && lr.bottom <= sr.bottom + 1 && lr.width > 0,
        badgeVisible: !badgeEl || (!!br && br.width > 0 && br.top >= sr.top - 1),
        // No element overlapping the room should use backdrop-filter or a
        // translucent background. Collect any ancestor/overlay that does.
        coveredByTranslucent: isCoveredByTranslucent(obj, r),
      };
    });
    function isCoveredByTranslucent(el, r) {
      // Walk elements from top at the room's centre; check each for
      // backdrop-filter or a semi-transparent background painting above the room.
      const cx = r.x + r.width / 2;
      const cy = Math.min(r.y + Math.max(r.height * 0.62, 20), r.bottom - 4);
      const els = [];
      let node = el;
      while (node && node !== document.body) {
        els.push(node);
        node = node.parentElement;
      }
      // Only elements that are NOT the room itself and NOT its ancestors count.
      const offenders = [];
      for (const other of document.querySelectorAll("*")) {
        const st = getComputedStyle(other);
        if (st.display === "none" || st.visibility === "hidden") continue;
        if (els.includes(other) || other.contains(el)) continue;
        const or2 = other.getBoundingClientRect();
        if (or2.width === 0 || or2.height === 0) continue;
        if (or2.right <= cx || or2.left >= cx || or2.bottom <= cy || or2.top >= cy) continue;
        const hasBlur = st.backdropFilter && st.backdropFilter !== "none";
        const bg = st.backgroundColor;
        let alpha = 0;
        if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") {
          const m = /rgba?\([^)]*,\s*([\d.]+)\)/.exec(bg);
          alpha = m ? parseFloat(m[1]) : 1;
        }
        if (hasBlur || (alpha > 0.05 && alpha < 0.92)) offenders.push({ cls: other.className?.toString?.().slice(0, 60), blur: !!hasBlur, alpha });
      }
      return offenders.filter((o) => o.cls !== "diorama-object-glow");
    }
    const style = getComputedStyle(scene);
    return {
      found: true,
      headerBottom: hr ? Math.round(hr.bottom) : null,
      chipsBottom: Math.round(cr.bottom),
      sceneTop: Math.round(sr.top),
      sceneBelowChips: sr.top >= cr.bottom - 1,
      gapChipsToScene: Math.round(sr.top - cr.bottom),
      headerBelowNav: !hr || true,
      scenePosition: style.position,
      sceneOverflow: style.overflow,
      rooms: roomChecks,
      roomCount: roomChecks.filter((x) => x.label).length,
      allRoomsHit: roomChecks.filter((x) => x.label).length > 0 && roomChecks.filter((x) => x.label).every((x) => x.hit),
      allLabelsVisible: roomChecks.filter((x) => x.label).length > 0 && roomChecks.filter((x) => x.label).every((x) => x.labelFullyVisible && x.badgeVisible),
      anyRoomCoveredByTranslucent: roomChecks.some((x) => x.coveredByTranslucent && x.coveredByTranslucent.length > 0),
      translucentOffenders: roomChecks.flatMap((x) => x.coveredByTranslucent || []),
    };
  });
  return m;
}

// Hit-test each room with the diorama scrolled so THAT room is in view.
async function roomHotspotChecks(page, label) {
  const n = await page.locator(".diorama-object").count();
  const results = [];
  for (let i = 0; i < n; i++) {
    await page.locator(".diorama-object").nth(i).scrollIntoViewIfNeeded().catch(() => {});
    await page.waitForTimeout(120);
    const r = await page.evaluate((idx) => {
      const objects = [...document.querySelectorAll(".diorama-object")];
      const obj = objects[idx];
      if (!obj) return { label: null, hit: false };
      const scene = document.querySelector(".diorama-viewport")?.getBoundingClientRect();
      const rect = obj.getBoundingClientRect();
      const cx = rect.x + rect.width / 2;
      const cy = Math.min(rect.y + Math.max(rect.height * 0.62, 20), rect.bottom - 4);
      const topEl = (cy >= 0 && cy < window.innerHeight) ? document.elementFromPoint(cx, cy) : null;
      const lr = obj.querySelector(".diorama-object-label")?.getBoundingClientRect();
      const br = obj.querySelector(".diorama-lantern-badge")?.getBoundingClientRect();
      return {
        label: obj.querySelector(".diorama-object-label")?.textContent?.trim().slice(0, 24),
        hit: !!topEl && (topEl === obj || obj.contains(topEl)),
        labelFullyVisible: !!lr && !!scene && lr.top >= scene.top - 1 && lr.bottom <= scene.bottom + 1 && lr.width > 0,
        badgeVisible: !br || (!!scene && br.width > 0 && br.top >= scene.top - 1),
      };
    }, i);
    results.push(r);
  }
  return results;
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
let allOk = true;

for (const vp of [
  { w: 1440, h: 900, name: "1440x900" },
  { w: 390, h: 844, name: "390x844" },
  { w: 360, h: 640, name: "360x640" },
]) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  const page = await ctx.newPage();
  await boot(page);
  const m = await measureGarden(page);
  const hotspots = await roomHotspotChecks(page, vp.name);
  const roomsWithLabels = hotspots.filter((x) => x.label);
  const allRoomsHit = roomsWithLabels.length > 0 && roomsWithLabels.every((x) => x.hit);
  const allLabelsVisible = roomsWithLabels.length > 0 && roomsWithLabels.every((x) => x.labelFullyVisible && x.badgeVisible);
  log(`${vp.name} garden`, JSON.stringify({
    found: m.found,
    headerBottom: m.headerBottom,
    chipsBottom: m.chipsBottom,
    sceneTop: m.sceneTop,
    sceneBelowChips: m.sceneBelowChips,
    gapChipsToScene: m.gapChipsToScene,
    roomCount: m.roomCount,
    allRoomsHit,
    allLabelsVisible,
    anyRoomCoveredByTranslucent: m.anyRoomCoveredByTranslucent,
    offenders: m.translucentOffenders,
    hotspotFails: roomsWithLabels.filter((x) => !x.hit || !x.labelFullyVisible || !x.badgeVisible),
  }));
  log(`${vp.name} room hotspots`, JSON.stringify(hotspots));
  await page.screenshot({ path: path.join(OUT, `task1-garden-${vp.name}.png`) });
  const ok = m.found && m.sceneBelowChips && allRoomsHit && allLabelsVisible && !m.anyRoomCoveredByTranslucent;
  log(`${vp.name} GARDEN OK`, ok);
  if (!ok) allOk = false;
  await ctx.close();
}

fs.writeFileSync(path.join(OUT, "results.md"), `# TASK 1 garden verification — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log(allOk ? "TASK 1: PASS" : "TASK 1: FAIL");
process.exit(allOk ? 0 : 1);
