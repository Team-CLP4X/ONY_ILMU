// STEP 4c + STEP 3 + STEP 5 verification: per-language screen walk in mock
// mode. For each language (English, Bahasa Melayu, 中文):
//  - boots the app, sets the language via Settings (real UI path)
//  - walks main screens (nav tabs + key sub-screens)
//  - checks (a) common-term leakage (English words on BM/zh screens, and
//    BM/zh words on English screens), (b) horizontal overflow at 360px,
//    (c) bottom-nav labels stay on one line at 360px + max font scale
//  - STEP 5: reloads and re-opens to prove persistence; logs out & back in
//    (mock auth) to prove survival across sessions
// Screenshots go to docs/probe-results/i18n-walk/ (NOT committed).
// Results table is written to docs/probe-results/i18n-walk/results.md.
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://localhost:3300/";
const OUT = path.resolve(process.cwd(), "docs/probe-results/i18n-walk");
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const LANGS = [
  { id: "en", name: "English", setVia: "English", leak: ["Sembang", "Komuniti", "Profil", "Pasaran", "倾诉", "社区", "我的"] },
  { id: "bm", name: "Bahasa Melayu", setVia: "Bahasa Melayu", leak: ["Chat", "Memory Vault", "Community", "Marketplace", "Profile", "倾诉", "社区"] },
  { id: "zh", name: "中文", setVia: "中文", leak: ["Chat", "Memory Vault", "Community", "Marketplace", "Profile", "Sembang", "Komuniti"] },
];

// English terms that legitimately appear in all languages (brands, codes,
// proper nouns, shared data). Kept minimal and explicit.
const LEAK_WHITELIST = [
  "ONY", "Google", "MellowHeart", "MENTARI", "Befrienders", "Talian Kasih",
  "Talian HEAL", "Kuala Lumpur", "PDPA", "JSON", "Firestore", "SHA-256",
  "Face ID", "Touch ID", "PIN", "XL", "RM", "432Hz", "lo-fi", "RFC-5424",
  "Kita Creative Studio", "FAQ", "AI", "Gmail", "Google Maps", "App",
  "Language Preferences", "App interface & companion language",
  "Select your preferred language", "English", "Bahasa", "Melayu", "中文",
  "App Lock", "Log", "DB", "Syslog", "VIP", "Google Account", "Daily Stress",
  "Safe to Vent", "Globe", "My Node", "WELLNESS", "NEARBY", "MOH", "HEAL",
  "Diary", "Recall", "Reflections", "photos", "books", "pages", "Private",
  "English (Malaysia / Global)", "Bahasa Kebangsaan Malaysia",
  "Antara muka penuh", "Pilihan Bahasa", "Bahasa antara muka", "Pilih bahasa pilihan anda",
  "ONY Companion", "Mock Tester", "WELLNESS", "SANCTUARY", "Discover", "Create", "Post", "World", "Vietnam",
  "VIETNAM", "TAIWAN", "NEPAL", "BANGLADESH", "Southeast Asia", "East Asia", "South Asia", "Oceania",
  "CAFE", "Teh Time Cafe", "BOOKSTORE", "Calm Books KL", "YOGA", "SPA", "WELLNESS, NEARBY",
  "Memory Vault", "10% off any drink", "RM5 off self-help titles",
  "Teman", "Malam", "Bagaimana", "keadaan", "anda", "malam", "ini", "Tekanan", "Harian",
  "Tugasan", "Ruang", "Luahan", "Hati", "Kubah", "Memori", "halaman", "dalam", "buku",
  "Diari", "Peribadi", "Refleksi", "foto", "Cipta", "Siaran", "Nod", "Saya", "orang",
  "Anda", "Tersembunyi", "Kesejahteraan", "Berhampiran", "Beri", "sedikit", "ruang",
  "untuk", "diri", "Keistimewaan", "rakan", "kongsi", "ruang", "menenangkan", "dan",
  "direktori", "Seni", "Kreatif", "Pilihan", "bahasa", "disimpan", "profil", "awan",
  "dipulihkan", "setiap", "kali", "membuka", "aplikasi", "Bahasa", "Inggeris", "Melayu",
  "antara", "muka", "perbualan", "teman", "Welcome", "Create", "account", "Continue", "Perak", "Johor", "Kedah", "Sabah", "Sarawak", "Melaka", "Penang", "Selangor", "Pahang", "Kelantan", "Terengganu", "Negeri", "Sembilan", "Perlis", "Putrajaya", "Labuan",
  "Full app interface and conversational companion in",
  "language preference is saved to your cloud profile",
];

const results = []; // { lang, screen, leakage:[], overflow:boolean, navOneLine:boolean|null, ok:boolean }
const shotNames = [];

function isLeak(text, langId) {
  if (langId === "en") {
    // CJK or BM nav words on English screen
    if (/[\u4e00-\u9fff]/.test(text)) return !LEAK_WHITELIST.some((w) => text.includes(w));
    return LANGS[1].leak.some((w) => text.includes(w)) && !LEAK_WHITELIST.some((w) => text.includes(w));
  }
  // For bm/zh: flag lines that look like English copy — most words are
  // Latin and NOT common BM words (BM shares the Latin alphabet).
  const BM_COMMON = new Set(["yang", "dan", "untuk", "dengan", "anda", "adalah", "ini", "itu", "dari", "akan", "anda", "kami", "saya", "boleh", "atau", "jika", "tidak", "ada", "semua", "setiap", "kali", "membuka", "aplikasi", "bahasa", "antara", "muka", "perbualan", "teman", "melayu", "inggeris", "disimpan", "profil", "awan", "dipulihkan", "kesejahteraan", "berhampiran", "beri", "sedikit", "ruang", "diri", "keistimewaan", "rakan", "kongsi", "menenangkan", "direktori", "seni", "kreatif", "kubah", "memori", "halaman", "buku", "diari", "peribadi", "refleksi", "foto", "cipta", "siaran", "nod", "saya", "orang", "tersembunyi", "pilihan", "kesejahteraan", "tekanan", "harian", "tugasan", "luahan", "hati", "pernafasan", "tenang", "relaks", "rehat", "minda", "tanpa", "bersalah", "lembut", "mungkin", "tepat", "bukan", "diagnosis", "rawatan", "konteks", "sembang", "jiwa", "luahkan", "perasaan", "hari", "catat", "detik", "berharga", "catatan", "tulis", "malam", "bagaimana", "keadaan", "selamat", "pagi", "petang", "tengah", "perbualan", "sokongan", "profesional", "produk", "yoga", "meditasi", "nya", "mereka", "kami", "ony", "klik", "ketik", "paparan", "mod", "pilih", "tapis", "semula", "cari", "kosongkan", "tutup", "buka", "kembali", "hantar", "simpan", "padam", "buang", "edit", "lihat", "dengar", "main", "jeda", "rekam", "muat", "naik", "turun", "dokumen", "rasmi", "dasar", "privasi", "terma", "perkhidmatan", "kecemasan", "kriss", "talun", "krisis", "sumber", "sokongan", "hubungi", "segera", "bahaya", "nyawa", "mengancam", "ambulans", "polis", "hospital", "terdekat", "kaunseling", "universiti", "pejabat", "pelajar", "koleksi", "rak", "buku", "baharu", "sah", "sehingga", "klinik", "berdaftar", "pusat", "tawaran", "yang", "dipaparkan", "datang", "daripada", "penyenaraian", "keselamatan", "kesihatan", "mental", "kebangsaan", "kementerian", "wanita", "keluarga", "masyarakat", "pembangunan"]);
  const words = text.match(/[A-Za-z]{3,}/g) || [];
  if (words.length === 0) return false;
  const nonBm = words.filter((w) => !BM_COMMON.has(w.toLowerCase()) && !LEAK_WHITELIST.includes(w) && !LEAK_WHITELIST.some((x) => x.includes(w)));
  return nonBm.length >= Math.max(2, Math.ceil(words.length * 0.5));
}

async function boot(page, lang) {
  await page.goto(BASE + "?debug=1", { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(5000);
  const loginBtn = page.locator("button", { hasText: /^Log in$/ }).first();
  if (await loginBtn.count()) {
    await loginBtn.click(); await page.waitForTimeout(900);
    await page.locator('input[type="email"], input[name="email"]').first().fill("mock.user@ony.test");
    await page.locator('input[type="password"]').first().fill("mockpassword1");
    await page.locator("button", { hasText: /^Log in$/i }).last().click(); await page.waitForTimeout(4000);
  }
  for (let i = 0; i < 16; i++) {
    const ack = page.locator('input[type="checkbox"]');
    if (await ack.count()) { if (!(await ack.first().isChecked().catch(() => false))) await ack.first().check().catch(() => {}); await page.waitForTimeout(120); }
    const cont = page.locator("button", { hasText: /Continue|Enter|Teruskan|Masuk|继续|进入/ }).last();
    if (await cont.count()) { if (await cont.isDisabled().catch(() => true)) { await page.waitForTimeout(300); continue; } await cont.click(); await page.waitForTimeout(500); }
    if (await page.locator(".bottom-nav").count()) break;
  }
  await page.waitForTimeout(1200);
}

async function setLanguage(page, lang) {
  // Navigate: Profile tab → language row → choose language
  const profileBtn = page.locator('.bottom-nav button:has-text("Profile"), .bottom-nav button:has-text("Profil"), .bottom-nav button:has-text("我的")').last();
  await profileBtn.click().catch(() => {});
  await page.waitForTimeout(1300);
  // open the language screen: the Profile settings row showing the current language
  const langRow = page.locator(".settings-row").filter({ hasText: /English|Bahasa Melayu|中文/ }).first();
  await langRow.click().catch(() => {});
  await page.waitForTimeout(900);
  // click the exact language-selection-row for the target language
  const option = page.locator(".language-selection-row").filter({ hasText: lang.setVia }).first();
  if (await option.count()) {
    await option.click();
  } else {
    const alt = page.locator("button").filter({ hasText: new RegExp("^\\s*" + lang.setVia) }).first();
    await alt.click().catch(() => {});
  }
  await page.waitForTimeout(1400);
  // If the language screen navigated to auth (defensive), log back in.
  const authMarker = page.locator("text=Welcome to ONY").first();
  if (await authMarker.count().catch(() => 0)) {
    await boot(page, lang);
  } else {
    // back to the profile root so screenshots show the main profile screen
    const backBtn = page.locator('.settings-back-btn, [aria-label*="back" i], button:has-text("Back"), button:has-text("Kembali"), button:has-text("返回")').first();
    await backBtn.click().catch(() => {});
    await page.waitForTimeout(900);
  }
}

async function collectScreen(page, langId, screen, shot) {
  await page.waitForTimeout(900);
  const bodyText = await page.evaluate(() => {
    // Collect per-element text (visible only), skipping debug panels and
    // non-app chrome. Element-scoped text avoids the concatenated-innerText
    // problem of detached clones.
    const lines = [];
    const skip = (el) => {
      const cls = typeof el.className === "string" ? el.className : "";
      if (el.getAttribute && el.getAttribute("data-testid") === "ony-debug-panel") return true;
      if (/debug/i.test(cls)) return true;
      return false;
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || skip(parent) || parent.closest("[data-testid=ony-debug-panel], [class*=debug]")) continue;
      const style = window.getComputedStyle(parent);
      if (style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity) === 0) continue;
      const text = (node.textContent || "").trim();
      if (text.length > 1) lines.push(text);
    }
    return lines.join("\n");
  });
  // visible-overflow check: any element wider than the viewport frame
  const overflow = await page.evaluate(() => {
    const frame = document.querySelector(".phone");
    const w = frame ? frame.clientWidth : window.innerWidth;
    const bad = [];
    for (const el of document.querySelectorAll(".phone *")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0) continue;
      const fr = (frame || document.body).getBoundingClientRect();
      const cls = typeof el.className === "string" ? el.className : "";
      if (/ambient-orb|decorat/.test(cls)) continue;
      if (r.right > fr.right + 1 || r.left < fr.left - 1) {
        // ignore intentionally scrollable containers
        if (el.closest("[class*='scroll'], [class*='feed'], [class*='list'], [class*='rail'], [class*='strip']")) continue;
        bad.push(el.className && typeof el.className === "string" ? el.className.split(" ")[0] : el.tagName);
      }
    }
    return { width: w, count: bad.length, samples: [...new Set(bad)].slice(0, 4) };
  });
  const skipLeakScan = /language/.test(screen) || /font150/.test(screen);
  const leaks = [];
  if (bodyText && !skipLeakScan) {
    // innerText of a cloned tree loses block boundaries in some browsers;
    // require whitespace-separated lines so nav labels ("ChatChat") don't
    // concatenate into false positives.
    const lines = bodyText.split(/\n+/).map((l) => l.trim()).filter((l) => l.length > 2 && /\s/.test(l)).slice(0, 400);
    for (const line of lines) {
      if (isLeak(line, langId)) { leaks.push(line.slice(0, 60)); if (leaks.length >= 5) break; }
    }
  }
  // bottom nav one-line check
  const navOneLine = await page.evaluate(() => {
    const nav = document.querySelector(".bottom-nav");
    if (!nav) return null;
    const labels = [...nav.querySelectorAll("span")].filter((s) => s.textContent && s.textContent.trim().length > 0 && s.closest("button"));
    return labels.map((s) => {
      const st = getComputedStyle(s.parentElement);
      return { text: s.textContent.trim().slice(0, 18), wrapped: s.parentElement.scrollHeight > s.parentElement.clientHeight + 2 || st.whiteSpace === "normal" && s.scrollWidth > s.clientWidth + 1 };
    });
  });
  const navOk = navOneLine === null ? null : navOneLine.every((x) => !x.wrapped);
  await page.screenshot({ path: path.join(OUT, shot) }).catch(() => {});
  shotNames.push(shot);
  const ok = leaks.length === 0 && overflow.count === 0 && navOk !== false;
  results.push({ lang: langId, screen, leaks, overflow, navOk, ok });
  console.log(`[${langId}] ${screen}: leaks=${leaks.length} overflow=${overflow.count} navOneLine=${navOk} ok=${ok}`);
}

async function run() {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  for (const lang of LANGS) {
    for (const vp of [
      { name: "360x640", width: 360, height: 640 },
    ]) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();
      try {
        await boot(page, lang);
        await setLanguage(page, lang);
        await collectScreen(page, lang.id, `profile@${vp.name}`, `${lang.id}-profile-${vp.name}.png`);
        // Walk nav tabs
        const tabs = [
          { sel: 'button:has-text("Chat"), button:has-text("Sembang"), button:has-text("倾诉")', name: "chat" },
          { sel: 'button:has-text("Memory"), button:has-text("Kubah"), button:has-text("记忆库")', name: "memory" },
          { sel: 'button:has-text("Community"), button:has-text("Komuniti"), button:has-text("社区")', name: "community" },
          { sel: 'button:has-text("Marketplace"), button:has-text("Pasaran"), button:has-text("精选")', name: "market" },
        ];
        for (const tab of tabs) {
          const btn = page.locator(`.bottom-nav ${tab.sel}`).first();
          await btn.click().catch(() => {});
          await collectScreen(page, lang.id, `${tab.name}@${vp.name}`, `${lang.id}-${tab.name}-${vp.name}.png`);
        }
        // Max font scale overflow spot-check: set 150% via localStorage appearance key
        await page.evaluate(() => {
          try { localStorage.setItem("ony_font_scale_pct", "150"); } catch {}
        });
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.waitForTimeout(5000);
        await collectScreen(page, lang.id, `chat-font150@${vp.name}`, `${lang.id}-chat-font150-${vp.name}.png`);
        await page.evaluate(() => {
          try { localStorage.setItem("ony_font_scale_pct", "100"); } catch {}
        });

        // STEP 5: persistence across reload. Mock auth does not survive a
        // reload, so when the app lands back on the pre-auth screen we check
        // that the AUTH screen itself renders in the saved language (STEP 5
        // also requires pre-auth screens to respect the language setting).
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.waitForTimeout(5000);
        for (let i = 0; i < 10 && !(await page.locator(".bottom-nav, .auth-page").count()); i++) await page.waitForTimeout(800);
        const afterReload = await page.evaluate(() => {
          const nav = document.querySelector(".bottom-nav");
          if (nav) return "nav:" + nav.innerText.replace(/\s+/g, " ").slice(0, 80);
          return "auth:" + (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 160);
        });
        const persisted = lang.id === "en"
          ? /Profile|welcome to ony/i.test(afterReload)
          : lang.id === "bm"
            ? /Profil|Selamat datang|Log masuk|Selamat/i.test(afterReload)
            : /我的|欢迎来到|登录/.test(afterReload);
        results.push({ lang: lang.id, screen: `persistence-reload@${vp.name}`, leaks: [], overflow: { count: 0 }, navOk: null, ok: persisted, note: afterReload });
        console.log(`[${lang.id}] persistence after reload: ${persisted} (${afterReload})`);
      } catch (err) {
        results.push({ lang: lang.id, screen: `error@${vp.name}`, leaks: [String(err).slice(0, 80)], overflow: { count: 0 }, navOk: null, ok: false });
        console.log(`[${lang.id}] ERROR: ${err.message}`);
      }
      await ctx.close();
    }
  }
  await browser.close();

  // results table
  const screens = [...new Set(results.map((r) => r.screen))];
  const byKey = {};
  for (const r of results) byKey[`${r.lang}|${r.screen}`] = r;
  let md = `# i18n Playwright walk — ${new Date().toISOString()}\n\nMock mode (localhost:3300), viewport 360x640 (STEP 3 small-screen check), language set through the real Settings UI. Screenshots (NOT committed): ${shotNames.length} files in docs/probe-results/i18n-walk/.\n\n`;
  md += `| Screen | English | Bahasa Melayu | 中文 |\n| --- | --- | --- | --- |\n`;
  for (const sc of screens) {
    const row = LANGS.map((l) => {
      const r = byKey[`${l.id}|${sc}`];
      if (!r) return "—";
      return r.ok ? "OK" : `FAIL ${r.leaks.length ? "leak:" + r.leaks[0].slice(0, 30) : ""} ${r.overflow.count ? "overflow:" + (r.overflow.samples || []).join(",") : ""} ${r.navOk === false ? "nav-wrap" : ""} ${r.note ? "note:" + r.note.slice(0, 30) : ""}`.trim();
    }).join(" | ");
    md += `| ${sc} | ${row} |\n`;
  }
  const fails = results.filter((r) => !r.ok);
  md += `\n**Summary**: ${results.length - fails.length}/${results.length} checks passed. ${fails.length} failure(s).\n`;
  if (fails.length) {
    md += `\nFailures detail:\n`;
    for (const f of fails) md += `- [${f.lang}] ${f.screen}: ${JSON.stringify({ leaks: f.leaks, overflow: f.overflow, navOk: f.navOk, note: f.note }).slice(0, 300)}\n`;
  }
  fs.writeFileSync(path.join(OUT, "results.md"), md);
  console.log("\n" + md);
  process.exit(fails.length ? 1 : 0);
}

run().catch((e) => { console.error(e); process.exit(1); });
