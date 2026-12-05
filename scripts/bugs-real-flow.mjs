// Shared harness: production build + real UI flow with mocked auth and
// mocked Firestore data (via the ?debug=1 injection hook; no database
// writes). Used by bug verification scripts.
// Run: node scripts/bugs-real-flow.mjs <scenario>
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
export const BASE = process.env.PROBE_URL || "http://localhost:5200/";
export const OUTDIR = path.join(root, "docs", "probe-results", "bugs2");
export const MOCK_UID = "mock-uid-me";
export const MOCK_EMAIL = "bugs@ony.test";

fs.mkdirSync(OUTDIR, { recursive: true });

export function makeIdToken(uid, email, name) {
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  return `${b64({ alg: "none", typ: "JWT" })}.${b64({ iss: "https://securetoken.google.com/mock-project", aud: "mock-project", sub: uid, email, name, email_verified: true, iat: now, exp: now + 3600, user_id: uid, firebase: { identities: { email: [email] }, sign_in_provider: "password" } })}.`;
}

export function mockPosts() {
  const iso = (minAgo) => new Date(Date.now() - minAgo * 60000).toISOString();
  return [
    { id: "mock-mine-1", author: "Anonymous", authorId: MOCK_UID, title: "My first published post", body: "Sharing something small that went well today and wanted to put it somewhere kind.", category: "Small Wins", likes: 2, likeRecords: [], comments: [], createdAt: iso(10) },
    { id: "mock-mine-2", author: "Anonymous", authorId: MOCK_UID, title: "My archived post", body: "An older post I put away. It should show an Archived chip in My posts and not appear in the public feed.", category: "Late Nights", likes: 0, likeRecords: [], comments: [], createdAt: iso(300), archived: true },
    { id: "mock-other-1", author: "Anonymous", authorId: "mock-uid-other-a", title: "Exam week is heavy", body: "Anyone else finding this stretch hard? Study stress is piling up and the days feel very long right now. Would love to hear how others cope with revision pressure.", category: "Study", likes: 5, likeRecords: [], comments: [], createdAt: iso(45) },
    { id: "mock-other-2", author: "Anonymous", authorId: "mock-uid-other-b", title: "Quiet evening walk", body: "Went for a slow walk after dinner. The sky was orange and it helped more than expected.", category: "Warm Chats", likes: 3, likeRecords: [], comments: [], createdAt: iso(120), imageUrl: "https://example.com/old.jpg" },
    { id: "mock-other-3", author: "Anonymous", authorId: "mock-uid-other-c", title: "Family dinner stress", body: "Dinner with relatives tomorrow and I already feel tense about the questions they will ask.", category: "Shared Stories", likes: 1, likeRecords: [], comments: [], createdAt: iso(240) },
    { id: "mock-gone-1", author: "Anonymous", authorId: "mock-uid-other-d", title: "Deleted by author", body: "This saved post no longer exists in the feed.", category: "Warm Chats", likes: 0, likeRecords: [], comments: [], createdAt: iso(500) },
  ];
}

export async function launchApp({ viewport, shotsPrefix }) {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  const idToken = makeIdToken(MOCK_UID, MOCK_EMAIL, "Bugs");

  const firestoreCalls = [];
  await page.route(/^(https:\/\/)([^.]+\.)?(firebaseio\.com|googleapis\.com|firebaseapp\.com|firebasestorage\.googleapis\.com|cloudfunctions\.net|huggingface\.co|ilmu\.ai)/, (route) => {
    const url = route.request().url();
    if (url.includes("identitytoolkit")) {
      if (url.includes("accounts:signInWithPassword") || url.includes("verifyPassword")) {
        return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ kind: "identitytoolkit#VerifyPasswordResponse", localId: MOCK_UID, email: MOCK_EMAIL, displayName: "Bugs", idToken, registered: true, refreshToken: "r", expiresIn: "3600" }) });
      }
      if (url.includes("lookup")) {
        return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ users: [{ localId: MOCK_UID, email: MOCK_EMAIL, emailVerified: true, displayName: "Bugs" }] }) });
      }
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ localId: MOCK_UID, email: MOCK_EMAIL, idToken, refreshToken: "r", expiresIn: "3600" }) });
    }
    if (url.includes("securetoken")) {
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ access_token: idToken, expires_in: "3600", token_type: "Bearer", refresh_token: "r", id_token: idToken, project_id: "mock-project" }) });
    }
    if (url.includes("firestore.googleapis.com")) {
      const m = url.match(/\/v1\/projects\/[^/]+\/databases\/[^/]+\/documents\/([^\?:]+)/);
      if (m) firestoreCalls.push(decodeURIComponent(m[1]) + " [" + route.request().method() + "]");
      // Write attempts (WebChannel POST with document content) get a minimal
      // success-shaped response so optimistic flows complete; reads abort.
      if (route.request().method() === "POST" && route.request().postData()) {
        return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
      }
      return route.abort();
    }
    return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
  });
  await page.addInitScript(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
  });

  await page.goto(BASE + "?debug=1", { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(3500);

  // Real login form.
  const loginBtn = page.locator("button", { hasText: /^Log in$/ }).first();
  if (await loginBtn.count()) {
    await loginBtn.click();
    await page.waitForTimeout(1200);
    await page.locator('input[type="email"], input[name="email"]').first().fill(MOCK_EMAIL);
    await page.locator('input[type="password"]').first().fill("mockpassword1");
    await page.locator("button", { hasText: /^Log in$/i }).last().click();
    await page.waitForTimeout(6000);
  }
  // Real onboarding.
  for (let i = 0; i < 14; i++) {
    const ack = page.locator('input[type="checkbox"]');
    if (await ack.count()) {
      if (!(await ack.first().isChecked().catch(() => false))) await ack.first().check().catch(() => {});
      await page.waitForTimeout(150);
    }
    const cont = page.locator("button", { hasText: /Continue|Enter|Teruskan|Masuk|继续|进入/ }).last();
    if (await cont.count()) {
      if (await cont.isDisabled().catch(() => true)) { await page.waitForTimeout(350); continue; }
      await cont.click();
      await page.waitForTimeout(600);
    }
    if (await page.locator(".bottom-nav").count()) break;
  }

  // Inject mock data through the debug hook into the real state, and enable
  // the test-only mock-writes switch so community write flows complete in the
  // mock environment (writes are also logged with their exact arguments).
  await page.evaluate((posts) => {
    window.__onyInjectPosts?.(posts);
    if (window.__onyMockWrites !== undefined) window.__onyMockWrites = true;
  }, mockPosts());
  await page.waitForTimeout(800);

  // Community tab via real bottom nav.
  await page.locator('.bottom-nav button:has-text("Community")').first().click();
  await page.waitForTimeout(2500);

  const shot = (name) => page.screenshot({ path: path.join(OUTDIR, `${shotsPrefix}-${name}.png`), fullPage: false });

  return { browser, ctx, page, shot, firestoreCalls };
}

export async function openPostsTab(page) {
  await page.locator("button", { hasText: /^Posts$/ }).first().click();
  await page.waitForTimeout(1800);
}

export async function openRoomList(page, room) {
  await page.locator("button", { hasText: room }).first().click();
  await page.waitForTimeout(1800);
}

export async function finish(browser, extra = {}) {
  await browser.close();
  return extra;
}
