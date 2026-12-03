// Real-browser probe against the DEV HARNESS (mock data, no auth, no prod).
// Measures every reported bug with actual geometry at multiple widths.
import { chromium } from "playwright-core";

const CHANNEL = process.env.PROBE_CHANNEL || "msedge";
const BASE = process.env.PROBE_URL || "http://localhost:5199/?debug-harness=1";

const browser = await chromium.launch({ channel: CHANNEL, headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(String(e.message).slice(0, 400)));
page.on("console", (m) => {
  if (m.type() === "error") pageErrors.push("CONSOLE: " + m.text().slice(0, 400));
});

await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForTimeout(2500);

const out = { widths: [], pageErrors, repro: {} };

async function measure(width) {
  await page.setViewportSize({ width, height: Math.round(width * 844 / 390) });
  await page.waitForTimeout(400);
  const data = await page.evaluate(() => {
    const box = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        w: Math.round(r.width), h: Math.round(r.height),
        left: Math.round(r.left), right: Math.round(r.right),
        top: Math.round(r.top), bottom: Math.round(r.bottom),
      };
    };
    const dashed = document.querySelector("[style*='dashed']");
    const container = dashed ? dashed.getBoundingClientRect() : null;
    const objects = [...document.querySelectorAll(".diorama-object")].map((el) => {
      const r = el.getBoundingClientRect();
      const label = el.querySelector(".diorama-object-label");
      const badge = el.querySelector(".diorama-lantern-badge");
      return {
        room: el.className.match(/room-([\w-]+)/)?.[1],
        left: Math.round(r.left), right: Math.round(r.right),
        top: Math.round(r.top), bottom: Math.round(r.bottom),
        label: label ? label.textContent : null,
        labelLinesClipped: label ? label.scrollWidth > label.clientWidth + 1 : null,
        badgeInside: badge
          ? badge.getBoundingClientRect().right <= r.right + 1 &&
            badge.getBoundingClientRect().left >= r.left - 1
          : null,
      };
    });
    const nav = document.querySelector(".bottom-nav");
    const navRect = nav ? nav.getBoundingClientRect() : null;
    const footer = document.querySelector(".room-sheet-footer");
    const footerRect = footer ? footer.getBoundingClientRect() : null;
    return {
      innerW: window.innerWidth,
      docScroll: document.documentElement.scrollWidth,
      docClient: document.documentElement.clientWidth,
      hScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      containerW: container ? Math.round(container.width) : null,
      canvas: box(".diorama-canvas"),
      viewport: box(".diorama-viewport"),
      objects,
      cta: box(".world-bottom-cta-card"),
      roomSheet: box(".room-sheet"),
      roomFooter: footerRect,
      sheetOverNav:
        footerRect && navRect ? footerRect.bottom > navRect.top + 1 : null,
      navTop: navRect ? Math.round(navRect.top) : null,
      nodeSheet: box(".globe-node-sheet"),
      nodeSheetBottom: (() => {
        const el = document.querySelector(".globe-node-sheet");
        return el ? Math.round(el.getBoundingClientRect().bottom) : null;
      })(),
    };
  });
  data.width = width;
  out.widths.push(data);
  await page.screenshot({ path: `probe-w${width}.png` });
  return data;
}

// 1. Garden at all widths
for (const w of [360, 390, 412, 768]) {
  await measure(w);
}

// 2. Room sheet with posts + empty
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => { window.scrollTo(0, 0); });
await page.getByRole("button", { name: /Toggle RoomSheet/ }).click();
await page.waitForTimeout(500);
await page.screenshot({ path: "probe-roomsheet-posts.png" });
const sheetPosts = await page.evaluate(() => {
  const footer = document.querySelector(".room-sheet-footer");
  const nav = document.querySelector(".bottom-nav");
  const fr = footer?.getBoundingClientRect();
  const nr = nav?.getBoundingClientRect();
  return {
    footerBottom: fr ? Math.round(fr.bottom) : null,
    navTop: nr ? Math.round(nr.top) : null,
    footerVisible: fr ? fr.bottom <= (nr ? nr.top : 99999) + 1 : null,
    sheetH: Math.round(document.querySelector(".room-sheet")?.getBoundingClientRect().height || 0),
  };
});
out.repro.roomSheetPosts = sheetPosts;

// empty room
await page.getByRole("button", { name: /Toggle RoomSheet/ }).click(); // close
await page.waitForTimeout(300);
// switch the harness to empty by toggling twice? Instead: measure empty via the
// Late Nights room (0 posts) directly in the scene:
const emptyRoom = await page.evaluate(() => {
  const btns = [...document.querySelectorAll(".diorama-object")];
  const late = btns.find((b) => b.className.includes("room-late-nights"));
  if (!late) return { found: false };
  late.click();
  return { found: true };
});
await page.waitForTimeout(500);
await page.screenshot({ path: "probe-roomsheet-empty.png" });
const sheetEmpty = await page.evaluate(() => {
  const empty = document.querySelector(".room-sheet-empty");
  const footer = document.querySelector(".room-sheet-footer");
  const nav = document.querySelector(".bottom-nav");
  const fr = footer?.getBoundingClientRect();
  const nr = nav?.getBoundingClientRect();
  return {
    emptyStateText: empty ? empty.textContent.slice(0, 80) : null,
    footerBottom: fr ? Math.round(fr.bottom) : null,
    navTop: nr ? Math.round(nr.top) : null,
    footerAboveNav: fr && nr ? fr.bottom <= nr.top + 1 : null,
  };
});
out.repro.roomSheetEmpty = { ...sheetEmpty, ...emptyRoom };

// close sheet
await page.keyboard.press("Escape").catch(() => {});
await page.evaluate(() => {
  const b = document.querySelector(".room-sheet-back-btn");
  if (b) b.click();
});
await page.waitForTimeout(300);

// 3. Member sheet — healthy data
await page.getByRole("button", { name: /MemberSheet \(healthy/ }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: "probe-member-healthy.png" });
const memberHealthy = await page.evaluate(() => {
  const sheet = document.querySelector(".globe-node-sheet");
  return {
    rendered: Boolean(sheet),
    text: sheet ? sheet.textContent.slice(0, 120) : "",
    blank: sheet ? sheet.textContent.trim().length < 10 : true,
  };
});
out.repro.memberHealthy = memberHealthy;

// 4. Member sheet — missing mood/location (Bug 1 repro)
await page.evaluate(() => {
  const close = document.querySelector(".globe-node-sheet .comment-sheet-close-btn");
  if (close) close.click();
});
await page.waitForTimeout(200);
await page.getByRole("button", { name: /missing mood/ }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: "probe-member-missing-fields.png" });
const memberMissing = await page.evaluate(() => {
  const sheet = document.querySelector(".globe-node-sheet");
  return {
    rendered: Boolean(sheet),
    text: sheet ? sheet.textContent.slice(0, 120) : "",
    blank: sheet ? sheet.textContent.trim().length < 10 : true,
  };
});
out.repro.memberMissing = memberMissing;

// 5. Broken mood values through MoodIcon (crash repro)
await page.evaluate(() => {
  const close = document.querySelector(".globe-node-sheet .comment-sheet-close-btn");
  if (close) close.click();
});
await page.getByRole("button", { name: /broken mood values/ }).click();
await page.waitForTimeout(400);
const broken = await page.evaluate(() => ({
  iconRendered: Boolean(document.querySelector('[data-testid="broken-values"] svg')),
}));
out.repro.brokenMoodIcon = broken;

await page.screenshot({ path: "probe-final.png" });

console.log(JSON.stringify(out, null, 1));
await browser.close();
