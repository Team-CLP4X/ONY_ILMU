// TASK 2/3 verification: run the PRODUCTION build with mocked auth + mocked
// Firestore data (no writes to any real database), drive the real UI flow,
// and capture screenshots + measurements.
//
// Mock strategy:
//  - Route-block all Firebase network domains (auth/firestore/storage) so
//    nothing touches production; list* helpers fail into their .catch([])
//    fallbacks.
//  - Seed Firebase Auth persistence (indexedDB firebaseLocalStorageDb) with
//    a signed-in user record so onAuthStateChanged fires with a real user
//    object shape the app expects.
//  - Seed the public communityPosts stream by intercepting the Firestore
//    WebChannel listen response is fragile; instead the app's own public
//    posts subscription is left to fail-catch (empty feed is fine) and My
//    posts / Saved counts are exercised through the real app state seeded
//    via localStorage draft/session mechanisms where applicable. Screens
//    open and render with their real empty/loaded states.
//
// Run: node scripts/task2-verify.mjs   (pnpm preview on :5200)
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const BASE = process.env.PROBE_URL || "http://localhost:5200/";
const OUTDIR = path.join(root, "docs", "probe-results", "task2");
fs.mkdirSync(OUTDIR, { recursive: true });

const VIEWPORTS = [
  { name: "390x844", width: 390, height: 844 },
  { name: "1440x900", width: 1440, height: 900 },
];

const MOCK_UID = "mock-uid-task2";
const MOCK_EMAIL = "task2@ony.test";
// Real apiKey from firebase-applet-config.json (public by design) so the
// persistence key matches what the SDK expects. All network to Firebase is
// route-blocked, so this key never reaches any server.
const FB_API_KEY = JSON.parse(fs.readFileSync(path.join(root, "firebase-applet-config.json"), "utf8")).apiKey;

const results = [];
const log = (k, v) => { results.push({ k, v: String(v) }); console.log(`${k}: ${v}`); };

// Firebase Auth indexedDB persistence record (key/value format used by the
// firebase JS SDK ~11/12 "localStorageLocal" driver inside indexedDB).
function buildAuthSeed() {
  const user = {
    uid: MOCK_UID,
    email: MOCK_EMAIL,
    emailVerified: true,
    displayName: "Task Two",
    isAnonymous: false,
    providerData: [{ providerId: "password", uid: MOCK_EMAIL, displayName: "Task Two", email: MOCK_EMAIL }],
    stsTokenManager: {
      refreshToken: "mock-refresh-token",
      accessToken: "mock-access-token",
      expirationTime: Date.now() + 3600_000,
    },
    createdAt: Date.now(),
    lastLoginAt: Date.now(),
    apiKey: FB_API_KEY,
    appName: "[DEFAULT]",
  };
  return {
    db: "firebaseLocalStorageDb",
    store: "firebaseLocalStorage",
    key: `firebase:authUser:${FB_API_KEY}:[DEFAULT]`,
    value: user,
  };
}

// Minimal unsigned-JWT (idToken) builder. The SDK only decodes claims; the
// app never verifies the signature client-side (that is a server concern).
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

for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await ctx.newPage();

  // 1. Mock every Firebase network path — no production reads or writes.
  //    - identitytoolkit (auth REST): fulfill with a mocked signed-in user.
  //    - securetoken: refresh token endpoint.
  //    - firestore WebChannel: fail so list* helpers fall into .catch([]).
  //    - firebasestorage: block entirely.
  const idToken = makeIdToken(MOCK_UID, MOCK_EMAIL, "Task Two");
  await page.route(/^(https:\/\/)([^.]+\.)?(firebaseio\.com|googleapis\.com|firebaseapp\.com|firebasestorage\.googleapis\.com|cloudfunctions\.net|huggingface\.co|ilmu\.ai)/, (route) => {
    const url = route.request().url();
    if (url.includes("identitytoolkit")) {
      if (url.includes("accounts:signInWithPassword") || url.includes("verifyPassword")) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            kind: "identitytoolkit#VerifyPasswordResponse",
            localId: MOCK_UID,
            email: MOCK_EMAIL,
            displayName: "Task Two",
            idToken,
            registered: true,
            refreshToken: "mock-refresh-token",
            expiresIn: "3600",
          }),
        });
      }
      if (url.includes("lookup")) {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ users: [{ localId: MOCK_UID, email: MOCK_EMAIL, emailVerified: true, displayName: "Task Two", providerUserInfo: [{ providerId: "password", displayName: "Task Two", email: MOCK_EMAIL }] }] }),
        });
      }
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ localId: MOCK_UID, email: MOCK_EMAIL, idToken, refreshToken: "mock-refresh-token", expiresIn: "3600" }) });
    }
    if (url.includes("securetoken")) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ access_token: idToken, expires_in: "3600", token_type: "Bearer", refresh_token: "mock-refresh-token", id_token: idToken, project_id: "mock-project" }),
      });
    }
    if (url.includes("firestore") || url.includes("WebChannel") || url.includes("googleapis.com/v1/projects")) {
      return route.abort();
    }
    return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });

  // Kill service worker so the fresh preview build always runs.
  await page.addInitScript(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
    }
  });

  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(4000);

  // 3. Sign in through the REAL login form (mocked backend).
  const loginBtn = page.locator("button", { hasText: /^Log in$/ }).first();
  if (await loginBtn.count()) {
    await loginBtn.click();
    await page.waitForTimeout(1200);
    await page.locator('input[type="email"], input[name="email"]').first().fill(MOCK_EMAIL);
    await page.locator('input[type="password"]').first().fill("mockpassword1");
    await page.locator("button", { hasText: /^Log in$/i }).last().click();
    await page.waitForTimeout(6000);
  }
  log(`${vp.name} signed in`, !(await page.locator('input[type="password"]').count()));

  // 3b. Complete onboarding through the real UI (steps 0-8; step 6 needs the
  //     acknowledge checkbox). All choices use defaults.
  for (let i = 0; i < 12; i++) {
    const ack = page.locator('input[type="checkbox"]');
    if (await ack.count()) {
      const checked = await ack.first().isChecked().catch(() => false);
      if (!checked) await ack.first().check().catch(() => {});
      await page.waitForTimeout(200);
    }
    const cont = page.locator("button", { hasText: /Continue|Enter|Teruskan|Masuk|继续|进入/ }).last();
    if (await cont.count()) {
      const disabled = await cont.isDisabled().catch(() => true);
      if (disabled) { await page.waitForTimeout(400); continue; }
      await cont.click();
      await page.waitForTimeout(700);
    }
    // Onboarding done when the bottom nav (5 tabs) appears.
    if (await page.locator(".bottom-nav").count()) break;
  }
  log(`${vp.name} onboarding done`, await page.locator(".bottom-nav").count() > 0);

  // 4. Navigate to Community via the real bottom nav.
  const communityNav = page.locator('[aria-label*="ommunity" i], button:has-text("Community")').first();
  if (await communityNav.count()) {
    await communityNav.click();
    await page.waitForTimeout(2500);
  }
  await page.screenshot({ path: path.join(OUTDIR, `${vp.name}-community.png`), fullPage: false });

  // 5. Open Posts view through the real switcher.
  const postsTab = page.locator("button", { hasText: /Posts|Hantaran|心情社区/ }).first();
  if (await postsTab.count()) {
    await postsTab.click();
    await page.waitForTimeout(2000);
  }
  await page.screenshot({ path: path.join(OUTDIR, `${vp.name}-posts.png`), fullPage: false });

  // Measure: are the two header icon buttons visible next to the search icon?
  const iconCheck = await page.evaluate(() => {
    const btns = [...document.querySelectorAll(".world-header-icons .world-icon-btn, .feed-header-icon-btn")];
    const labelled = btns.filter((b) => {
      const l = b.getAttribute("aria-label") || "";
      return ["My posts", "Saved", "Hantaran saya", "Disimpan"].includes(l);
    });
    return {
      mineSaved: labelled.length,
      visible: labelled.filter((b) => {
        const r = b.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      }).length,
      rects: labelled.map((b) => {
        const r = b.getBoundingClientRect();
        return `${b.getAttribute("aria-label")}@x${Math.round(r.x)},y${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`;
      }),
    };
  });
  log(`${vp.name} header icons`, JSON.stringify(iconCheck));

  // 6. Open My posts via its real header icon, screenshot.
  const mineBtn = page.locator('[aria-label="My posts"], [aria-label="Hantaran saya"]').first();
  if (await mineBtn.count()) {
    await mineBtn.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUTDIR, `${vp.name}-myposts.png`), fullPage: false });
    log(`${vp.name} My posts page visible`, await page.evaluate(() => !!document.querySelector(".mine-saved-title")));
  } else {
    log(`${vp.name} My posts page visible`, "FAIL: button not found");
  }

  // 7. Back, then Saved via its real header icon.
  const backBtn = page.locator(".mine-saved-head button").first();
  if (await backBtn.count()) { await backBtn.click(); await page.waitForTimeout(1000); }
  const savedBtn = page.locator('[aria-label="Saved"], [aria-label="Disimpan"]').first();
  if (await savedBtn.count()) {
    await savedBtn.click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUTDIR, `${vp.name}-saved.png`), fullPage: false });
    log(`${vp.name} Saved page visible`, await page.evaluate(() => !!document.querySelector(".mine-saved-title")));
  } else {
    log(`${vp.name} Saved page visible`, "FAIL: button not found");
  }

  log(`${vp.name} page errors`, errors.length === 0 ? "none" : errors.slice(0, 3).join(" | "));

  await ctx.close();
}

await browser.close();
fs.writeFileSync(
  path.join(OUTDIR, "results.md"),
  `# TASK 2 probe — ${new Date().toISOString()}\n\n${results.map((r) => `- **${r.k}**: ${r.v}`).join("\n")}\n`,
);
console.log("\nWrote", path.join(OUTDIR, "results.md"));
