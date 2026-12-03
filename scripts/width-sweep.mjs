// Production-build width sweep for the Community Garden scene.
// Tests at 360, 390, 412, 480, 540, 585, 640, 720, 768, 1024 on pnpm preview.
// Measures: canvas width vs container width, blank gap, object bounds, CTA/nav
// coverage, and the ancestor chain with height/aspect constraints.
import { chromium } from "playwright-core";

const CHANNEL = process.env.PROBE_CHANNEL || "msedge";
const BASE = process.env.PROBE_URL || "http://localhost:5200/?debug-harness=1";
const WIDTHS = [360, 390, 412, 480, 540, 585, 640, 720, 768, 1024];

const browser = await chromium.launch({ channel: CHANNEL, headless: true });
const page = await browser.newPage({ viewport: { width: 360, height: 844 } });
const pageErrors = [];
page.on("pageerror", (e) => pageErrors.push(String(e.message).slice(0, 200)));

await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForTimeout(2500);

const results = [];
for (const width of WIDTHS) {
  await page.setViewportSize({ width, height: Math.max(780, Math.round(width * 1.5)) });
  await page.waitForTimeout(350);
  const m = await page.evaluate(() => {
    const container = document.querySelector(".diorama-viewport");
    const canvas = document.querySelector(".diorama-canvas");
    const skySvg = document.querySelector(".diorama-layer-sky svg");
    if (!container || !canvas) return { missing: true };
    const cR = container.getBoundingClientRect();
    const cvR = canvas.getBoundingClientRect();
    const objects = [...document.querySelectorAll(".diorama-object")].map((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: r.width };
    });
    // ancestor chain with constraints
    const chain = [];
    let el = canvas.parentElement;
    while (el && el !== document.body) {
      const cs = getComputedStyle(el);
      const info = {
        sel: el.className?.toString().slice(0, 40) || el.tagName,
        h: cs.height === "auto" ? null : cs.height,
        maxH: cs.maxHeight === "none" ? null : cs.maxHeight,
        aspect: cs.aspectRatio === "auto" ? null : cs.aspectRatio,
        overflow: `${cs.overflowX}/${cs.overflowY}`,
        flexBasis: cs.flexBasis,
        minH: cs.minHeight,
      };
      if (info.h || info.maxH || info.aspect || info.overflow !== "visible/visible" || info.flexBasis !== "auto") {
        chain.push(info);
      }
      el = el.parentElement;
    }
    return {
      containerW: Math.round(cR.width),
      containerH: Math.round(cR.height),
      canvasW: Math.round(cvR.width),
      canvasH: Math.round(cvR.height),
      canvasLeft: Math.round(cvR.left),
      containerLeft: Math.round(cR.left),
      canvasRight: Math.round(cvR.right),
      containerRight: Math.round(cR.right),
      leftGap: Math.round(cvR.left - cR.left),
      rightGap: Math.round(cR.right - cvR.right),
      gapRatio: skySvg ? skySvg.getBoundingClientRect().width / canvas.getBoundingClientRect().width : null,
      skySvgW: skySvg ? Math.round(skySvg.getBoundingClientRect().width) : null,
      objectsInside: objects.every(
        (o) => o.left >= cR.left - 1 && o.right <= cR.right + 1,
      ),
      objectsVisible: objects.length,
      hScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      centered:
        Math.abs(Math.round(cvR.left - cR.left) - Math.round(cR.right - cvR.right)) <= 2,
      chain,
    };
  });
  results.push({ width, ...m });
  await page.screenshot({ path: `sweep-${width}.png` });
}

console.log(JSON.stringify(results, null, 1));
console.log("PAGE ERRORS:", pageErrors.slice(0, 3));
await browser.close();
