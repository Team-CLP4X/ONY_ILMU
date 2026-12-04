// BEFORE measurements for all 6 bugs — production build, Playwright/Edge
import { chromium } from "playwright-core";

const BASE = process.env.PROBE_URL || "http://localhost:5200/?debug-harness=1";
const out = { bug1: [], bug2: {}, bug4: {}, bug6: {}, pageErrors: [] };

const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on("pageerror", (e) => out.pageErrors.push(String(e.message).slice(0, 300)));

await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForTimeout(3000);

// ===== BUG 1: Create Post layout =====
await page.evaluate(() => window.scrollTo(0, 999999));
await page.waitForTimeout(300);
const cp = await page.evaluate(() => {
  const q = (sel) => document.querySelector(sel);
  const attachRow = q(".create-attachments-row");
  const btns = [...document.querySelectorAll(".create-attachment-btn")];
  const promptChips = [...document.querySelectorAll(".create-prompt-chip")];
  const notes = [...document.querySelectorAll(".community-note")];
  const sticky = q(".create-post-sticky-bar");
  const draft = q(".create-draft-indicator");
  const guideline = q(".community-note");
  const stickyRect = sticky?.getBoundingClientRect();
  const scrollArea = q(".create-post-page");
  return {
    attachBtnCount: btns.length,
    attachBtnStyles: btns.map((b) => {
      const r = b.getBoundingClientRect();
      const cs = getComputedStyle(b);
      return { w: Math.round(r.width), h: Math.round(r.height), display: cs.display, border: cs.border, gap: cs.gap };
    }),
    promptChipClipped: promptChips.map((c) => ({
      text: c.textContent.trim().slice(0, 50),
      scrollW: c.scrollWidth, clientW: c.clientWidth, clipped: c.scrollWidth > c.clientWidth + 1,
    })),
    noteCount: notes.length,
    noteTexts: notes.map((n) => n.textContent.trim().slice(0, 60)),
    draftInsideSticky: draft ? Boolean(draft.closest(".create-post-sticky-bar")) : false,
    draftOutsideSticky: draft ? !draft.closest(".create-post-sticky-bar") : false,
    stickyBg: sticky ? getComputedStyle(sticky).backgroundColor : null,
    stickyHasTopBorder: sticky ? getComputedStyle(sticky).borderTopWidth !== "0px" : false,
    lastFieldBottom: (() => {
      const fields = scrollArea ? [...scrollArea.querySelectorAll("textarea, input")]:[];
      const last = fields[fields.length-1];
      return last ? Math.round(last.getBoundingClientRect().bottom) : null;
    })(),
    stickyTop: stickyRect ? Math.round(stickyRect.top) : null,
    scrollAreaPadBottom: scrollArea ? getComputedStyle(scrollArea).paddingBottom : null,
  };
});
out.bug1 = cp;

// ===== BUG 2: Mood row =====
const mood = await page.evaluate(() => {
  const orbs = [...document.querySelectorAll(".create-mood-block .mood-orb-btn .ony-mood-icon, .mood-scale.orb-scale .ony-mood-icon")];
  const sm = document.querySelector(".selected-mood");
  const smStyle = sm ? { display: getComputedStyle(sm).display, minH: getComputedStyle(sm).minHeight, h: Math.round(sm.getBoundingClientRect().height) } : null;
  return {
    orbSizes: orbs.map(o => ({ w: Math.round(o.getBoundingClientRect().width), h: Math.round(o.getBoundingClientRect().height) })),
    selectedMoodVisible: Boolean(sm && sm.textContent.trim()),
    selectedMoodStyle: smStyle,
    labelsPresent: [...document.querySelectorAll(".mood-orb-btn small")].map(l => l.textContent),
  };
});
out.bug2 = mood;

// ===== BUG 4: sheet portal to body vs frame at 1440x900 =====
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(500);
// open a member sheet
await page.evaluate(() => {
  const btn = [...document.querySelectorAll("button")].find(b => b.textContent.includes("MemberSheet"));
  btn?.scrollIntoView({ block: "center" });
  btn?.click();
});
await page.waitForTimeout(600);
const sheet1440 = await page.evaluate(() => {
  const sheet = document.querySelector(".globe-node-sheet");
  const layer = document.querySelector(".globe-node-sheet-layer");
  const frame = document.querySelector(".phone");
  const nav = document.querySelector("[data-testid='probe-nav'], .bottom-nav");
  const sr = sheet?.getBoundingClientRect();
  const fr = frame?.getBoundingClientRect();
  const nr = nav?.getBoundingClientRect();
  // room sheet
  const roomLayer = document.querySelector(".globe-node-sheet-layer, .room-sheet-backdrop");
  return {
    sheetW: sr ? Math.round(sr.width) : null,
    sheetLeft: sr ? Math.round(sr.left) : null,
    sheetRight: sr ? Math.round(sr.right) : null,
    frameLeft: fr ? Math.round(fr.left) : null,
    frameRight: fr ? Math.round(fr.right) : null,
    frameW: fr ? Math.round(fr.width) : null,
    sheetWiderThanFrame: sr && fr ? sr.width > fr.width : null,
    sheetBottom: sr ? Math.round(sr.bottom) : null,
    navTop: nr ? Math.round(nr.top) : null,
    sheetInBody: sheet ? sheet.closest("body") && !sheet.closest(".phone") : null,
    layerParent: layer ? layer.parentElement?.tagName + "." + (layer.parentElement?.className||"").slice(0,30) : null,
  };
});
out.bug4 = sheet1440;
await page.screenshot({ path: "before-bug4-1440.png" });

// ===== BUG 6: My Node Locate/filter =====
await page.setViewportSize({ width: 390, height: 844 });
// navigate to My Node — may need to go through tabs
const bug6 = await page.evaluate(() => {
  const header = document.querySelector(".node-header-compact");
  const locate = document.querySelector(".node-header-locate-pill");
  const toolbar = document.querySelector(".inbox-toolbar-row");
  const filterScroll = document.querySelector(".inbox-filter-scroll");
  const card = header?.getBoundingClientRect();
  const lr = locate?.getBoundingClientRect();
  const chips = filterScroll ? [...filterScroll.querySelectorAll(".inbox-filter-chip")].map(c => ({
    text: c.textContent.trim().slice(0,20), right: Math.round(c.getBoundingClientRect().right),
    clipped: c.getBoundingClientRect().right > (filterScroll?.getBoundingClientRect().right ?? 0),
  })) : [];
  const tr = toolbar?.getBoundingClientRect();
  return {
    headerFound: Boolean(header),
    cardRight: card ? Math.round(card.right) : null,
    cardW: card ? Math.round(card.width) : null,
    locateRight: lr ? Math.round(lr.right) : null,
    locateClipped: lr && card ? lr.right > card.right - 2 : null,
    filterChips: chips,
    toolbarW: tr ? Math.round(tr.width) : null,
  };
});
out.bug6 = bug6;

console.log(JSON.stringify(out, null, 1));
await browser.close();
