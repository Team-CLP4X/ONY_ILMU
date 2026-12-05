// TASK 3 verification: in the REAL app flow (production build, mocked auth +
// blocked Firestore, real UI navigation), open Community > Create Post and
// measure the sticky bar bottom vs bottom-nav top. Asserts gap < 4px AFTER.
// Also captures screenshots at 390x844 and 1440x900.
// Run: node scripts/task3-verify.mjs   (pnpm preview on :5200)
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const BASE = process.env.PROBE_URL || "http://localhost:5200/";
const OUTDIR = path.join(root, "docs", "probe-results", "task3");
fs.mkdirSync(OUTDIR, { recursive: true });

const VIEWPORTS = [
  { name: "390x844", width: 390, height: 844 },
  { name: "1440x900", width: 1440, height: 900 },
];

const MOCK_UID = "mock-uid-task2";
const MOCK_EMAIL = "task2@ony.test";

function b64url(obj) {
  return Buffer.from(JSON.stringify(obj)).toString("base64url");
}
function makeIdToken(uid, email, name) {
  const header = b64url({ alg: "none", typ: "JWT" });
  const now = Math.floor(Date.now() / 1000);
  const claims = b64url({
    iss: "https://securetoken.google.com/mock-project",
    aud: "mock-project",
    sub: uid,
    email,
    name,
    email_verified: true,
    iat: now,
    exp: now + 3600,
    user_id: uid,
    firebase: { identities: { email: [email] }, sign_in_provider: "password" },
  });
  return `${header}.${claims}.`;
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
const rows = [];

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await ctx.newPage();
  const idToken = makeIdToken(MOCK_UID, MOCK_EMAIL, "Task Two");
  await page.route(/^(https:\/\/)([^.]+\.)?(firebaseio\.com|googleapis\.com|firebaseapp\.com|firebasestorage\.googleapis\.com|cloudfunctions\.net|huggingface\.co|ilmu\.ai)/, (route) => {
    const url = route.request().url();
    if (url.includes("identitytoolkit")) {
      if (url.includes("accounts:signInWithPassword") || url.includes("verifyPassword")) {
        return route.fulfill({
          status: 200, contentType: "application/json",
          body: JSON.stringify({ kind: "identitytoolkit#VerifyPasswordResponse", localId: MOCK_UID, email: MOCK_EMAIL, displayName: "Task Two", idToken, registered: true, refreshToken: "mock-refresh-token", expiresIn: "3600" }),
        });
      }
      if (url.includes("lookup")) {
        return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ users: [{ localId: MOCK_UID, email: MOCK_EMAIL, emailVerified: true, displayName: "Task Two" }] }) });
      }
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ localId: MOCK_UID, email: MOCK_EMAIL, idToken, refreshToken: "mock-refresh-token", expiresIn: "3600" }) });
    }
    if (url.includes("securetoken")) {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ access_token: idToken, expires_in: "3600", token_type: "Bearer", refresh_token: "mock-refresh-token", id_token: idToken, project_id: "mock-project" }) });
    }
    if (url.includes("firestore") || url.includes("WebChannel") || url.includes("googleapis.com/v1/projects")) {
      return route.abort();
    }
    return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });
  await page.addInitScript(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
    }
  });

  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(4000);

  // Sign in through the real form.
  const loginBtn = page.locator("button", { hasText: /^Log in$/ }).first();
  if (await loginBtn.count()) {
    await loginBtn.click();
    await page.waitForTimeout(1200);
    await page.locator('input[type="email"], input[name="email"]').first().fill(MOCK_EMAIL);
    await page.locator('input[type="password"]').first().fill("mockpassword1");
    await page.locator("button", { hasText: /^Log in$/i }).last().click();
    await page.waitForTimeout(6000);
  }

  // Onboarding through real buttons.
  for (let i = 0; i < 12; i++) {
    const ack = page.locator('input[type="checkbox"]');
    if (await ack.count()) {
      const checked = await ack.first().isChecked().catch(() => false);
      if (!checked) await ack.first().check().catch(() => {});
      await page.waitForTimeout(200);
    }
    const cont = page.locator("button", { hasText: /Continue|Enter|Teruskan|Masuk|继续|进入/ }).last();
    if (await cont.count()) {
      if (await cont.isDisabled().catch(() => true)) { await page.waitForTimeout(400); continue; }
      await cont.click();
      await page.waitForTimeout(700);
    }
    if (await page.locator(".bottom-nav").count()) break;
  }

  // Community tab, then the real "+ Create Post" header button.
  await page.locator('[aria-label*="ommunity" i], button:has-text("Community")').first().click();
  await page.waitForTimeout(2500);
  const createBtn = page.locator("button.create-post-top").first();
  await createBtn.click();
  await page.waitForTimeout(2000);

  await page.screenshot({ path: path.join(OUTDIR, `${vp.name}-create-post.png`), fullPage: false });

  const m = await page.evaluate(() => {
    const bar = document.querySelector(".create-post-sticky-bar");
    const nav = document.querySelector(".bottom-nav");
    const ta = document.querySelector("textarea");
    if (!bar || !nav) return { found: false };
    const barRect = bar.getBoundingClientRect();
    const navRect = nav.getBoundingClientRect();
    const gap = navRect.top - barRect.bottom;
    return {
      found: true,
      barBottom: Math.round(barRect.bottom * 10) / 10,
      navTop: Math.round(navRect.top * 10) / 10,
      gapPx: Math.round(gap * 10) / 10,
      gap4: gap >= -0.5 && gap <= 4,
      hasPhotoVoiceControls:
        !!document.querySelector(".create-attachments-row") ||
        !!document.querySelector(".voice-record-card"),
      textareaVisible: !!ta && ta.getBoundingClientRect().height > 40,
      pagePaddingBottom: getComputedStyle(document.querySelector(".create-post-page")).paddingBottom,
    };
  });
  rows.push({ vp: vp.name, ...m });
  console.log(vp.name, JSON.stringify(m));
  await ctx.close();
}
await browser.close();

const allPass = rows.every((r) => r.found && r.gap4 && !r.hasPhotoVoiceControls && r.textareaVisible);
fs.writeFileSync(
  path.join(OUTDIR, "results.md"),
  `# TASK 3 — Create Post sticky bar gap, REAL app flow (production build, mocked auth/data)\n\nMeasured: ${new Date().toISOString()}\n\n| Viewport | bar.bottom | nav.top | gap | gap<4px | text-only controls | textarea visible |\n|---|---|---|---|---|---|---|\n${rows.map((r) => `| ${r.vp} | ${r.barBottom}px | ${r.navTop}px | ${r.gapPx}px | ${r.gap4} | ${!r.hasPhotoVoiceControls} | ${r.textareaVisible} |`).join("\n")}\n\nOverall: ${allPass ? "PASS" : "FAIL"}\n`,
);
console.log(allPass ? "\nTASK 3 REAL-FLOW ASSERTION: PASS" : "\nTASK 3 REAL-FLOW ASSERTION: FAIL");
console.log("Wrote", path.join(OUTDIR, "results.md"));
