// BUG 1-3 BEFORE measurements: production build with Playwright/Edge
import { chromium } from "playwright-core";

const BASE = process.env.PROBE_URL || "http://localhost:5200/?debug-harness=1";
const out = { bug1: {}, bug2: {}, bug3: {}, errors: [] };

const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on("pageerror", (e) => out.errors.push(String(e.message).slice(0, 300)));
page.on("console", (m) => {
  if (m.type() === "error") out.errors.push("CONSOLE: " + m.text().slice(0, 300));
});

await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForTimeout(3000);

// Scroll to the CreatePost section
await page.evaluate(() => {
  const h3 = [...document.querySelectorAll("h3")].find(h => h.textContent.includes("unified composer"));
  h3?.scrollIntoView({ block: "start" });
});
await page.waitForTimeout(300);

// ===== BUG 1: "Add photo" does nothing =====
out.bug1 = await page.evaluate(() => {
  const addPhotoBtn = [...document.querySelectorAll(".create-attachment-btn")].find(
    (b) => b.textContent.includes("Add photo") || b.textContent.includes("photo"),
  );
  const fileInput = document.getElementById("post-image-picker");
  const r = addPhotoBtn?.getBoundingClientRect();
  return {
    buttonFound: Boolean(addPhotoBtn),
    buttonText: addPhotoBtn?.textContent?.trim().slice(0, 40) || null,
    btnOnClickType: addPhotoBtn ? typeof addPhotoBtn.onclick : null,
    btnHasClickListener: addPhotoBtn ? true : false, // can't detect directly
    fileInputFound: Boolean(fileInput),
    fileInputDisplay: fileInput ? getComputedStyle(fileInput).display : null,
    fileInputAccept: fileInput?.getAttribute("accept") || null,
    fileInputId: fileInput?.id || null,
    btnRect: r ? { w: Math.round(r.width), h: Math.round(r.height) } : null,
  };
});
console.log("BUG 1 BEFORE:", JSON.stringify(out.bug1, null, 1));

// Try clicking "Add photo" — see if file picker opens (in headless it won't open
// a native dialog, but we can check whether the input's click() is invoked by
// listening for the file chooser event)
let fileChooserFired = false;
page.on("filechooser", () => { fileChooserFired = true; });
await page.evaluate(() => {
  const btn = [...document.querySelectorAll(".create-attachment-btn")].find(
    (b) => b.textContent.includes("Add photo") || b.textContent.includes("photo"),
  );
  btn?.click();
});
await page.waitForTimeout(500);
out.bug1.fileChooserFired = fileChooserFired;

// ===== BUG 2: Voice clip in published post =====
out.bug2 = await page.evaluate(() => {
  const voiceBtn = [...document.querySelectorAll(".create-attachment-btn")].find(
    (b) => b.textContent.includes("voice") || b.textContent.includes("Add voice"),
  );
  const voiceCard = document.querySelector(".voice-record-card");
  const postBtn = document.querySelector(".create-post-sticky-bar button");
  return {
    addVoiceBtnFound: Boolean(voiceBtn),
    voiceCardVisible: Boolean(voiceCard),
    postBtnText: postBtn?.textContent?.trim().slice(0, 30) || null,
    // The old media switch is gone?
    formatSwitchStillPresent: [...document.querySelectorAll(".segmented")].some(
      (s) => s.textContent.includes("Voice"),
    ),
  };
});
console.log("BUG 2 BEFORE:", JSON.stringify(out.bug2, null, 1));

// ===== BUG 3: White rectangle behind Post button =====
out.bug3 = await page.evaluate(() => {
  const sticky = document.querySelector(".create-post-sticky-bar");
  if (!sticky) return { found: false };
  const sr = sticky.getBoundingClientRect();
  const cs = getComputedStyle(sticky);
  // Find any white element in the sticky bar area
  const whiteElements = [...document.querySelectorAll(".create-post-sticky-bar, .create-post-sticky-bar *")].map((el) => {
    const c = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return {
      tag: el.tagName,
      cls: el.className?.toString().slice(0, 40),
      bg: c.backgroundColor,
      w: Math.round(r.width),
      isWhite: c.backgroundColor === "rgb(255, 255, 255)" || c.backgroundColor === "white",
    };
  });
  return {
    found: true,
    barW: Math.round(sr.width),
    barLeft: Math.round(sr.left),
    barRight: Math.round(sr.right),
    barBg: cs.backgroundColor,
    barBorder: cs.borderTopWidth + " " + cs.borderTopColor,
    whiteElements,
    viewportW: window.innerWidth,
    framePresent: Boolean(document.querySelector(".phone")),
  };
});
console.log("BUG 3 BEFORE:", JSON.stringify(out.bug3, null, 1));
await page.screenshot({ path: "bug3-before.png" });

// ===== BUG 4: See it in the garden =====
// Fill text and tap Post, then tap See it in the garden
await page.fill(".create-post-page textarea", "Garden navigation test");
await page.waitForTimeout(200);
await page.evaluate(() => {
  const btn = document.querySelector(".create-post-sticky-bar button");
  btn?.click();
});
await page.waitForTimeout(500);
const gardenBtn = await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button")];
  const b = btns.find(
    (x) => x.textContent.includes("garden") || x.textContent.includes("taman") || x.textContent.includes("花园"),
  );
  return { found: Boolean(b), text: b?.textContent?.trim().slice(0, 40) || null };
});
await page.evaluate(() => {
  const btns = [...document.querySelectorAll("button")];
  const b = btns.find(
    (x) => x.textContent.includes("garden") || x.textContent.includes("taman") || x.textContent.includes("花园"),
  );
  b?.click();
});
await page.waitForTimeout(1000);
const afterGarden = await page.evaluate(() => {
  const globeVisible = Boolean(document.querySelector(".globe-map-canvas, .diorama-viewport"));
  const roomSheetVisible = Boolean(document.querySelector(".room-sheet"));
  const postsViewVisible = Boolean(document.querySelector(".posts-stage-shell, .posts-feed-shell"));
  const activeCategory = sessionStorage.getItem("ony_posts_selected_category");
  return { globeVisible, roomSheetVisible, postsViewVisible, activeCategory };
});
out.bug4 = { gardenButton: gardenBtn, afterGardenClick: afterGarden };
console.log("BUG 4 BEFORE:", JSON.stringify(out.bug4, null, 1));
await page.screenshot({ path: "bug4-after-click.png" });

console.log("\nPAGE ERRORS:", out.errors.slice(0, 5));
await browser.close();
