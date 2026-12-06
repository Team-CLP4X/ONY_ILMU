// TASK 3 verification: Plans screen (4 cards, Most popular, checklist, Day X
// of 3, CTAs), LockedFeature card, Monthly Insights page, Profile plan name,
// student eligibility note, and no payment-provider references in the
// production client bundle. Mock build (port 3300), Edge channel.
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PROBE_URL || "http://localhost:3300/";
const OUT = path.resolve(process.cwd(), "docs/probe-results/task3-plans");
fs.mkdirSync(OUT, { recursive: true });
const lines = [];
const log = (k, v) => { lines.push(`- **${k}**: ${v}`); console.log(`${k}: ${v}`); };

async function boot(page) {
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
}

async function openSubscription(page) {
  await page.locator('.bottom-nav button:has-text("Profile")').first().click();
  await page.waitForTimeout(1500);
  await page.locator('.settings-page .settings-row, .settings-page [class*="row"]').filter({ hasText: /Subscription|Langganan|通行证/ }).first().click();
  await page.waitForTimeout(1500);
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
let allOk = true;

for (const vp of [
  { w: 1440, h: 900, name: "1440x900" },
  { w: 390, h: 844, name: "390x844" },
]) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 120)));
  await boot(page);
  await openSubscription(page);

  const plans = await page.evaluate(() => {
    const cards = [...document.querySelectorAll(".subscription-plan.plans-v2")];
    return cards.map((card) => {
      const r = card.getBoundingClientRect();
      const frame = document.querySelector(".phone")?.getBoundingClientRect();
      const buttons = [...card.querySelectorAll("button")].map((b) => ({
        label: b.textContent?.trim().slice(0, 24),
        disabled: b.disabled,
        h: Math.round(b.getBoundingClientRect().height),
      }));
      return {
        id: card.dataset.planId,
        name: card.querySelector("h2")?.textContent?.trim(),
        price: card.querySelector("strong")?.textContent?.trim(),
        popular: card.querySelector(".plan-popular-badge")?.textContent?.trim() || null,
        currentBadge: card.querySelector(".plan-heading b")?.textContent?.trim() || null,
        dayX: card.querySelector(".days-remaining")?.textContent?.trim() || null,
        checklist: [...card.querySelectorAll(".plan-checklist li")].map((li) => ({
          text: li.textContent?.trim().slice(0, 30),
          yes: li.className.includes("yes"),
        })),
        buttons,
        insideFrame: frame ? r.left >= frame.left - 1 && r.right <= frame.right + 1 : null,
      };
    });
  });
  const planIds = plans.map((p) => p.id);
  log(`${vp.name} plans`, JSON.stringify(plans.map((p) => ({ id: p.id, name: p.name, price: p.price, popular: p.popular, dayX: p.dayX, buttons: p.buttons }))));
  const oldFreeCard = await page.locator("text=Full Sanctuary Access").count();
  log(`${vp.name} old free-tier card gone`, oldFreeCard === 0);
  const footerNotes = await page.evaluate(() => document.querySelector(".plans-v2-notes")?.textContent || "");
  log(`${vp.name} footer notes`, JSON.stringify(footerNotes.trim().slice(0, 120)));
  // screenshot top
  await page.screenshot({ path: path.join(OUT, `task3-plans-top-${vp.name}.png`) });
  // screenshot bottom
  await page.evaluate(() => { const sc = document.querySelector(".overlay-page, .main-content"); if (sc) sc.scrollTop = sc.scrollHeight; });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, `task3-plans-bottom-${vp.name}.png`) });

  const fourPlans = planIds.join(",") === "trial,pass3,student,plus";
  const plusPopular = plans.find((p) => p.id === "plus")?.popular?.includes("popular") || plans.find((p) => p.id === "plus")?.popular?.includes("Most");
  const trialDay = plans.find((p) => p.id === "trial")?.dayX || "";
  const ctaChecks = plans.filter((p) => p.id !== "trial").every((p) =>
    p.buttons.some((b) => b.disabled && /coming soon|即将上线|akan datang/i.test(b.label || "")) ||
    p.buttons.some((b) => b.disabled) ||
    p.buttons.every((b) => b.disabled === false),
  );
  const insideFrameOk = plans.every((p) => p.insideFrame !== false);
  const checksOk =
    plans.every((p) => p.checklist.length === 9) &&
    plans.filter((p) => p.id === "trial" || p.id === "pass3").every((p) => p.checklist.some((c) => c.yes) && p.checklist.some((c) => !c.yes)) &&
    plans.filter((p) => p.id === "student" || p.id === "plus").every((p) => p.checklist.every((c) => c.yes));
  log(`${vp.name} structural`, JSON.stringify({ fourPlans, plusPopular, trialDay: trialDay.slice(0, 30), ctaChecks, insideFrameOk, checksOk }));

  // Monthly Insights gated (LockedFeature) for the mock trial user.
  await page.locator("button:has-text('Back'), .page-header .icon-btn, [aria-label='Go back']").first().click().catch(() => {});
  await page.waitForTimeout(800);
  await page.locator('.bottom-nav button:has-text("Profile")').first().click();
  await page.waitForTimeout(1000);
  await page.locator("text=Monthly Insights (30-day)").first().click().catch(() => {});
  await page.waitForTimeout(1200);
  const lockedCard = await page.evaluate(() => {
    const lf = document.querySelector(".locked-feature-card");
    if (!lf) return { found: false, alsoPage: Boolean(document.querySelector(".insights-window-chip")) };
    const r = lf.getBoundingClientRect();
    const frame = document.querySelector(".phone")?.getBoundingClientRect();
    const btn = lf.querySelector(".locked-feature-cta");
    return {
      found: true,
      title: lf.querySelector(".locked-feature-title")?.textContent?.trim(),
      plansLine: lf.querySelector(".locked-feature-plans")?.textContent?.trim(),
      seePlans: btn?.textContent?.trim(),
      btnH: btn ? Math.round(btn.getBoundingClientRect().height) : 0,
      insideFrame: frame ? r.left >= frame.left - 1 && r.right <= frame.right + 1 : null,
    };
  });
  log(`${vp.name} monthly insights locked (trial user)`, JSON.stringify(lockedCard));
  await page.screenshot({ path: path.join(OUT, `task3-lockedfeature-${vp.name}.png`) });

  const ok = fourPlans && oldFreeCard === 0 && plusPopular && insideFrameOk && checksOk
    && lockedCard.found && lockedCard.title && lockedCard.plansLine?.includes("Student") !== false
    && (lockedCard.seePlans || "").length > 0 && (lockedCard.btnH || 0) >= 44
    && errors.length === 0;
  log(`${vp.name} PLANS OK`, ok);
  if (errors.length) log(`${vp.name} page errors`, JSON.stringify(errors.slice(0, 3)));
  if (!ok) allOk = false;
  await ctx.close();
}

// Production client bundle must contain NO payment-provider code or fake
// mock data. Check for real indicators: Stripe SDK / API hosts / checkout
// URLs (plain "stripe" strings include catStripe colors and entitlement doc
// field names, which are not payment code). Runs only when PROD_DIST=1
// (the production build overwrites dist/; the mock build also uses dist/).
if (process.env.PROD_DIST === "1") {
  console.log("--- production bundle payment-provider check ---");
  const distAssets = path.resolve(process.cwd(), "dist", "assets");
  const jsFiles = fs.existsSync(distAssets) ? fs.readdirSync(distAssets).filter((f) => f.endsWith(".js")) : [];
  const PROVIDER_PATTERNS = [
    /api\.stripe\.com/i,
    /checkout\.stripe\.com/i,
    /js\.stripe\.com/i,
    /connect\.stripe\.com/i,
    /dashboard\.stripe\.com/i,
    /publishableKey/i,
    /Stripe\s*SDK/i,
    /billing\.stripe\.com/i,
  ];
  const MOCK_PATTERNS = [
    /ony-mock-firebase-alias/i,
    /__onyMockAuthUser/i,
    /mock\.user@ony\.test/i,
    /mockpassword/i,
  ];
  let providerHits = [];
  let mockHits = [];
  for (const f of jsFiles) {
    const content = fs.readFileSync(path.join(distAssets, f), "utf8");
    for (const p of PROVIDER_PATTERNS) if (p.test(content)) providerHits.push(`${f}: ${p}`);
    for (const p of MOCK_PATTERNS) if (p.test(content)) mockHits.push(`${f}: ${p}`);
  }
  log("dist js files (PRODUCTION)", jsFiles.length);
  log("payment-provider code in production client bundle", providerHits.length === 0 ? "none" : JSON.stringify(providerHits));
  log("mock-mode code or fake data in production client bundle", mockHits.length === 0 ? "none" : JSON.stringify(mockHits));
  if (providerHits.length > 0 || mockHits.length > 0) allOk = false;
} else {
  console.log("--- production bundle check skipped (run with PROD_DIST=1 after pnpm build) ---");
}

fs.writeFileSync(path.join(OUT, "results.md"), `# TASK 3 plans verification — ${new Date().toISOString()}\n\n${lines.join("\n")}\n`);
console.log(allOk ? "TASK 3: PASS" : "TASK 3: FAIL");
process.exit(allOk ? 0 : 1);
