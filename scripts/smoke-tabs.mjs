// Smoke: all tabs in the real app flow (production build, mocked auth/data).
// Run: node scripts/smoke-tabs.mjs
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const BASE = process.env.PROBE_URL || "http://localhost:5200/";
const MOCK_UID = "mock-uid-task2";
const MOCK_EMAIL = "task2@ony.test";

function b64url(obj) { return Buffer.from(JSON.stringify(obj)).toString("base64url"); }
function makeIdToken(uid, email, name) {
  const now = Math.floor(Date.now() / 1000);
  return `${b64url({ alg: "none", typ: "JWT" })}.${b64url({ iss: "https://securetoken.google.com/mock-project", aud: "mock-project", sub: uid, email, name, email_verified: true, iat: now, exp: now + 3600, user_id: uid, firebase: { identities: { email: [email] }, sign_in_provider: "password" } })}.`;
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
const idToken = makeIdToken(MOCK_UID, MOCK_EMAIL, "Smoke");
await page.route(/^(https:\/\/)([^.]+\.)?(firebaseio\.com|googleapis\.com|firebaseapp\.com|firebasestorage\.googleapis\.com|cloudfunctions\.net|huggingface\.co|ilmu\.ai)/, (route) => {
  const url = route.request().url();
  if (url.includes("identitytoolkit")) {
    if (url.includes("accounts:signInWithPassword") || url.includes("verifyPassword")) {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ kind: "identitytoolkit#VerifyPasswordResponse", localId: MOCK_UID, email: MOCK_EMAIL, displayName: "Smoke", idToken, registered: true, refreshToken: "r", expiresIn: "3600" }) });
    }
    if (url.includes("lookup")) {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ users: [{ localId: MOCK_UID, email: MOCK_EMAIL, emailVerified: true, displayName: "Smoke" }] }) });
    }
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ localId: MOCK_UID, email: MOCK_EMAIL, idToken, refreshToken: "r", expiresIn: "3600" }) });
  }
  if (url.includes("securetoken")) {
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ access_token: idToken, expires_in: "3600", token_type: "Bearer", refresh_token: "r", id_token: idToken, project_id: "mock-project" }) });
  }
  if (url.includes("firestore") || url.includes("WebChannel") || url.includes("googleapis.com/v1/projects")) return route.abort();
  return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
});
await page.addInitScript(() => {
  if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
});

await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 45000 });
await page.waitForTimeout(4000);
const loginBtn = page.locator("button", { hasText: /^Log in$/ }).first();
if (await loginBtn.count()) {
  await loginBtn.click();
  await page.waitForTimeout(1200);
  await page.locator('input[type="email"], input[name="email"]').first().fill(MOCK_EMAIL);
  await page.locator('input[type="password"]').first().fill("mockpassword1");
  await page.locator("button", { hasText: /^Log in$/i }).last().click();
  await page.waitForTimeout(6000);
}
for (let i = 0; i < 12; i++) {
  const ack = page.locator('input[type="checkbox"]');
  if (await ack.count()) {
    if (!(await ack.first().isChecked().catch(() => false))) await ack.first().check().catch(() => {});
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

const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

const tabs = ["Chat", "Memory Vault", "Community", "Marketplace", "Profile"];
const results = [];
for (const label of tabs) {
  const btn = page.locator(`.bottom-nav button:has-text("${label}")`).first();
  if (await btn.count()) {
    await btn.click();
    await page.waitForTimeout(2500);
    const alive = await page.evaluate(() => !!document.getElementById("root")?.children.length && !document.body.textContent?.includes("Something went wrong"));
    results.push({ tab: label, ok: alive });
    console.log(`${label}: ${alive ? "OK" : "CRASH"}`);
  } else {
    results.push({ tab: label, ok: false });
    console.log(`${label}: nav button not found`);
  }
}
// Profile build footer visible?
await page.locator('.bottom-nav button:has-text("Profile")').first().click();
await page.waitForTimeout(1500);
const buildFoot = await page.locator('[data-testid="ony-build-foot"]').textContent().catch(() => null);
console.log("build footer:", buildFoot);
const debugPanel = await page.goto(BASE + "?debug=1").then(() => page.waitForTimeout(3000)).then(() => page.locator('[data-testid="ony-debug-panel"]').textContent().catch(() => null));
console.log("debug panel build line:", (debugPanel || "").slice(0, 80));

await browser.close();
const allOk = results.every((r) => r.ok) && !!buildFoot;
console.log(allOk && errors.length === 0 ? "SMOKE: PASS" : `SMOKE: FAIL (errors: ${errors.slice(0,3).join(" | ")})`);
process.exit(allOk && errors.length === 0 ? 0 : 1);
