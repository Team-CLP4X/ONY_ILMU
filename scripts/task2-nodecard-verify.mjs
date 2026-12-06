// TASK 2 verification: redesigned globe member card.
// Real app shell, mock build (port 3300), Edge channel.
// Viewports: 1440x900, 390x844, 360x640, 540x900.
// Asserts:
// - card.bottom within 2px of map container (.globe-stage-shell) bottom
// - all buttons topmost at their centre (elementFromPoint), >= 44px height
// - info row does not intersect any button
// - no horizontal overflow
// Screenshots: collapsed, expanded with info, report dialog.
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PROBE_URL || "http://localhost:3300/";
const OUT = path.resolve(process.cwd(), "docs/probe-results/task2-nodecard");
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
  // Globe tab within Community
  await page.locator('button:has-text("Globe"), [role="tab"]:has-text("Globe")').first().click().catch(() => {});
  await page.waitForTimeout(2500);
}

async function selectPeerNode(page) {
  // Nodes render as .globe-map-node buttons; at low zoom they are clustered
  // (.globe-cluster-btn) — tap clusters to zoom in until a peer node appears.
  for (let round = 0; round < 6; round++) {
    const peer = page.locator(".globe-map-node:not(.is-me)").first();
    if (await peer.count()) {
      await peer.click({ force: true }).catch(() => {});
      await page.waitForTimeout(900);
      return (await page.locator(".globe-node-sheet").count()) > 0;
    }
    const cluster = page.locator(".globe-cluster-btn").first();
    if (await cluster.count()) {
      await cluster.click({ force: true }).catch(() => {});
      await page.waitForTimeout(1600);
    } else {
      await page.waitForTimeout(1500);
    }
  }
  return false;
}

async function measureCard(page) {
  return page.evaluate(() => {
    const card = document.querySelector(".globe-node-sheet");
    const layer = document.querySelector(".globe-node-sheet-layer");
    const map = document.querySelector(".globe-stage-shell");
    if (!card || !layer || !map) return { found: false };
    const cr = card.getBoundingClientRect();
    const mr = map.getBoundingClientRect();
    const frame = document.querySelector(".phone")?.getBoundingClientRect();
    const buttons = [...card.querySelectorAll("button")].map((b) => {
      const r = b.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return null;
      const cx = r.x + r.width / 2;
      const cy = r.y + r.height / 2;
      const topEl = document.elementFromPoint(cx, cy);
      return {
        label: (b.getAttribute("aria-label") || b.textContent || "").trim().slice(0, 24),
        h: Math.round(r.height),
        topmost: !!topEl && (topEl === b || b.contains(topEl)),
      };
    }).filter(Boolean);
    const infoRow = card.querySelector(".globe-sheet-info-row");
    const info = infoRow?.getBoundingClientRect();
    const infoIntersectsButton = buttons.some((b) => false) // placeholder, computed below
      || false;
    // Real intersection check between info row and each button rect.
    let infoOverlap = false;
    if (info && info.height > 1) {
      for (const b of card.querySelectorAll("button")) {
        const r = b.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (r.left < info.right && r.right > info.left && r.top < info.bottom && r.bottom > info.top) {
          infoOverlap = true;
        }
      }
    }
    return {
      found: true,
      cardBottom: Math.round(cr.bottom),
      mapBottom: Math.round(mr.bottom),
      bottomOk: Math.abs(cr.bottom - mr.bottom) <= 2,
      cardLR: [Math.round(cr.left), Math.round(cr.right)],
      mapLR: [Math.round(mr.left), Math.round(mr.right)],
      withinMap: cr.left >= mr.left - 1 && cr.right <= mr.right + 1,
      frame: frame ? [Math.round(frame.left), Math.round(frame.right)] : null,
      horizontalOverflow: frame ? (cr.left < frame.left - 1 || cr.right > frame.right + 1) : null,
      docScrollX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      buttons,
      allButtonsTopmost: buttons.length > 0 && buttons.every((b) => b.topmost && b.h >= 44),
      infoRowOpenHeight: info ? Math.round(info.height) : 0,
      infoOverlap,
    };
  });
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
let allOk = true;

for (const vp of [
  { w: 1440, h: 900, name: "1440x900" },
  { w: 390, h: 844, name: "390x844" },
  { w: 540, h: 900, name: "540x900" },
  { w: 360, h: 640, name: "360x640" },
]) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 120)));
  await boot(page);
  const picked = await selectPeerNode(page);
  await page.waitForTimeout(1200);
  const m = await measureCard(page);
  log(`${vp.name} card (peer, expanded)`, JSON.stringify({
    pickedPeer: picked,
    found: m.found,
    cardBottom: m.cardBottom, mapBottom: m.mapBottom, bottomOk: m.bottomOk,
    withinMap: m.withinMap, horizontalOverflow: m.horizontalOverflow, docScrollX: m.docScrollX,
    allButtonsTopmost: m.allButtonsTopmost,
    buttonHeights: m.buttons?.map((b) => `${b.label}:${b.h}${b.topmost ? "" : "(NOT TOP)"}`),
  }));
  await page.screenshot({ path: path.join(OUT, `task2-card-expanded-${vp.name}.png`) });

  // Open the info row
  await page.locator('.globe-sheet-mini-icon[aria-label="Privacy details"]').first().click().catch(() => {});
  await page.waitForTimeout(500);
  const mi = await measureCard(page);
  log(`${vp.name} card (info open)`, JSON.stringify({
    infoRowOpenHeight: mi.infoRowOpenHeight,
    infoOverlap: mi.infoOverlap,
    allButtonsTopmost: mi.allButtonsTopmost,
  }));
  await page.screenshot({ path: path.join(OUT, `task2-card-info-${vp.name}.png`) });

  // Open the report dialog via the "..." menu
  await page.locator('.globe-sheet-mini-icon[aria-label="More options"]').first().click().catch(() => {});
  await page.waitForTimeout(400);
  await page.locator('.globe-sheet-dropdown-item:has-text("Report")').first().click().catch(() => {});
  await page.waitForTimeout(700);
  const dlg = await page.evaluate(() => {
    const d = document.querySelector('.confirm-dialog[role="alertdialog"]');
    if (!d) return { found: false };
    const r = d.getBoundingClientRect();
    const frame = document.querySelector(".phone")?.getBoundingClientRect();
    const btns = [...d.querySelectorAll(".sheet-action-btn")].map((b) => {
      const br = b.getBoundingClientRect();
      return { label: b.textContent?.trim().slice(0, 12), h: Math.round(br.height) };
    });
    return {
      found: true,
      centeredX: frame ? Math.abs((r.left + r.right) / 2 - (frame.left + frame.right) / 2) <= 2 : null,
      insideFrame: frame ? r.left >= frame.left && r.right <= frame.right : null,
      btns,
    };
  });
  log(`${vp.name} report dialog`, JSON.stringify(dlg));
  await page.screenshot({ path: path.join(OUT, `task2-report-dialog-${vp.name}.png`) });
  // Confirm the report → toast should appear
  await page.locator('.confirm-dialog .sheet-action-btn.primary').first().click().catch(() => {});
  await page.waitForTimeout(900);
  const toastShown = await page.locator(".toast").count() > 0;
  log(`${vp.name} toast after report`, toastShown);

  const ok = m.found && picked && m.bottomOk && m.withinMap && !m.horizontalOverflow && !m.docScrollX
    && m.allButtonsTopmost && !mi.infoOverlap && mi.allButtonsTopmost
    && dlg.found && dlg.centeredX !== false && dlg.insideFrame !== false
    && dlg.btns?.every((b) => b.h >= 48) && toastShown && errors.length === 0;
  log(`${vp.name} NODE CARD OK`, ok);
  if (errors.length) log(`${vp.name} page errors`, JSON.stringify(errors.slice(0, 3)));
  if (!ok) allOk = false;
  await ctx.close();
}

fs.writeFileSync(path.join(OUT, "results.md"), `# TASK 2 node card verification — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log(allOk ? "TASK 2: PASS" : "TASK 2: FAIL");
process.exit(allOk ? 0 : 1);
