import { chromium } from "playwright-core";
(async () => {
  const b = await chromium.launch({ channel: "msedge" });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.goto("http://localhost:5200/?debug-harness=1", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(2500);
  await p.evaluate(() => {
    const obj = [...document.querySelectorAll(".diorama-object")].find(o => o.className.includes("room-late-nights"));
    obj?.scrollIntoView({ block: "center" });
  });
  await p.waitForTimeout(300);
  await p.evaluate(() => [...document.querySelectorAll(".diorama-object")].find(o => o.className.includes("room-late-nights"))?.click());
  await p.waitForTimeout(700);
  const empty = await p.evaluate(() => {
    const sheet = document.querySelector(".globe-node-sheet");
    const emptyEl = document.querySelector(".room-sheet-empty");
    const sr = sheet ? sheet.getBoundingClientRect() : null;
    const er = emptyEl ? emptyEl.getBoundingClientRect() : null;
    return { sheetOpen: Boolean(sheet), sheetH: sr ? Math.round(sr.height) : null, emptyH: er ? Math.round(er.height) : null, bodyLen: document.querySelector(".room-sheet-body")?.textContent?.length || 0 };
  });
  console.log("RESULT:", JSON.stringify(empty));
  await b.close();
})();
