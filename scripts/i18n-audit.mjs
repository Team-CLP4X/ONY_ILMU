// STEP 1 audit: find user-visible strings NOT coming from the i18n system.
//
// Strategy: AST-free but robust heuristics that catch the categories the
// spec lists. A "hit" is a JSX text node / attribute / template literal /
// ternary branch containing alphabetic words that is NOT:
//   - t.<key>, translations lookup, or a {variable} interpolation
//   - a className, style, id, key, data-*, test-id, or internal-only attr
//   - a known non-user-visible constant (CSS class, event name, storage key,
//     URL, regex, import path)
//
// Run: node scripts/i18n-audit.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const SRC_DIRS = ["src"];
const SKIP_DIRS = ["node_modules", "dist", "api", "scripts", "tests", "docs"];
const FILE_EXT = /\.(tsx|ts)$/;

// Known non-user-visible attribute names.
const NON_USER_ATTRS = new Set([
  "className", "class", "style", "id", "key", "ref", "htmlFor", "type",
  "name", "value", "defaultValue", "maxLength", "min", "max", "rows",
  "inputMode", "autoComplete", "autoFocus", "disabled", "checked",
  "data-testid", "data-*", "role", "tabIndex", "accept", "capture",
  "loading", "decoding", "crossOrigin", "referrerPolicy", "src", "href",
  "width", "height", "viewBox", "fill", "stroke", "strokeWidth", "xmlns",
  "d", "cx", "cy", "r", "rx", "ry", "x", "y", "x1", "x2", "y1", "y2",
  "points", "offset", "stopColor", "stopOpacity", "gradientUnits",
  "preserveAspectRatio", "path", "method", "action", "target", "rel",
  "aria-hidden", "is", "as", "suppressHydrationWarning", "itemProp",
]);

const IGNORE_LINES = [
  /^\s*\/\//,            // full-line comments
  /^\s*\*/,
  /^\s*\*\//,
  /^\s*import\s/,
  /^\s*from\s/,
  /^\s*export\s+type/,
  /^\s*export\s+interface/,
  /^\s*interface\s/,
  /^\s*type\s/,
];

// A string is "user-visible text" if it contains 2+ consecutive letters
// and is not a known code identifier (camelCase, path, url, css class).
function looksLikeUserText(str) {
  const s = str.trim();
  if (!s) return false;
  if (!/[A-Za-z]{2,}/.test(s)) return false; // pure numbers/symbols/CJK-only
  // Skip pure identifiers/CSS/paths/urls/storage keys.
  if (/^[a-zA-Z0-9_-]+$/.test(s) && !/\s/.test(s)) {
    // single-token: could be a label like "Profile" — treat single tokens with
    // a capital first letter as text unless in the known-code list.
    const CODE_TOKENS = new Set([
      "POST", "GET", "PUT", "DELETE", "application", "json", "text", "plain",
      "dark", "light", "primary", "secondary", "ghost", "danger", "none",
      "button", "submit", "reset", "checkbox", "radio", "search", "email",
      "password", "tel", "url", "date", "time", "hidden", "number", "range",
      "file", "image", "audio", "video", "webm", "mp4", "mp3", "ogg", "wav",
      "up", "down", "left", "right", "top", "bottom", "center", "auto",
      "localStorage", "sessionStorage", "firebase", "firestore", "storage",
      "auth", "users", "posts", "comments", "voice", "card", "fpx",
    ]);
    if (CODE_TOKENS.has(s)) return false;
    return /^[A-Z]/.test(s) && s.length > 2;
  }
  return true; // has spaces -> prose-like
}

function extractHits(content, file) {
  const hits = [];
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (IGNORE_LINES.some((re) => re.test(line))) continue;

    // 1) JSX text nodes: >Some text<  (not {expr})
    const jsxText = />([^<>{}]+)</g;
    let m;
    while ((m = jsxText.exec(line)) !== null) {
      const raw = m[1].trim();
      if (raw && looksLikeUserText(raw)) {
        hits.push({ file, line: i + 1, kind: "JSX text", text: raw.slice(0, 90) });
      }
    }

    // 2) String literals in JSX attributes (label-ish) and plain string
    // literals in components. Catch placeholder/title/aria-label/alt and any
    // double-quoted string with spaces that is assigned or passed.
    const attrStr = /(placeholder|title|aria-label|alt|label)\s*=\s*["'`]([^"'`]+)["'`]/g;
    while ((m = attrStr.exec(line)) !== null) {
      if (looksLikeUserText(m[2])) {
        hits.push({ file, line: i + 1, kind: `attr:${m[1]}`, text: m[2].slice(0, 90) });
      }
    }

    // 3) Ternary / template-literal branches with quotes and spaces that
    // look like prose (e.g. `? "Some message" : "Other message"`).
    const tern = /\?\s*["'`]([^"'`]{3,})["'`]\s*:\s*["'`]([^"'`]{3,})["'`]/g;
    while ((m = tern.exec(line)) !== null) {
      if (looksLikeUserText(m[1])) hits.push({ file, line: i + 1, kind: "ternary", text: m[1].slice(0, 90) });
      if (looksLikeUserText(m[2])) hits.push({ file, line: i + 1, kind: "ternary", text: m[2].slice(0, 90) });
    }

    // 4) Language branches: isBm ? "..." / language === "中文" ? "..." — these
    // are already-localized inline (not i18n keys). Count separately.
    if (/isBm\s*\?|isZh\s*\?|language === "Bahasa Melayu"|language === "中文"|"bm" :|"zh" :/.test(line)) {
      const lit = /["'`]([^"'`]*[A-Za-z]{3,}[^"'`]*)["'`]/g;
      let any = false;
      while ((m = lit.exec(line)) !== null) {
        if (looksLikeUserText(m[1]) && !/^(Bahasa Melayu|中文|English|bm|zh|en)$/.test(m[1])) {
          hits.push({ file, line: i + 1, kind: "inline-lang-branch", text: m[1].slice(0, 90) });
          any = true;
        }
      }
      void any;
    }
  }
  return hits;
}

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.includes(e.name) || e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (FILE_EXT.test(e.name)) out.push(p);
  }
}

const files = [];
for (const d of SRC_DIRS) walk(path.join(root, d), files);

const perFile = {};
let total = 0;
for (const f of files) {
  const rel = path.relative(root, f).replace(/\\/g, "/");
  const content = fs.readFileSync(f, "utf8");
  const hits = extractHits(content, rel);
  if (hits.length) {
    perFile[rel] = hits;
    total += hits.length;
  }
}

// ---- print the table ----
console.log("=".repeat(90));
console.log("I18N AUDIT — user-visible strings NOT coming from the i18n system");
console.log("=".repeat(90));
console.log("");
console.log("| File | Hits |");
console.log("|---|---|");
const sorted = Object.entries(perFile).sort((a, b) => b[1].length - a[1].length);
for (const [f, hits] of sorted) {
  console.log(`| ${f} | ${hits.length} |`);
}
console.log(`| **TOTAL** | **${total}** |`);
console.log("");

// Categorize by kind
const byKind = {};
for (const hits of Object.values(perFile)) {
  for (const h of hits) {
    byKind[h.kind] = (byKind[h.kind] || 0) + 1;
  }
}
console.log("| Kind | Count |");
console.log("|---|---|");
for (const [k, v] of Object.entries(byKind).sort((a, b) => b[1] - a[1])) {
  console.log(`| ${k} | ${v} |`);
}
console.log("");

// Language-availability of inline branches (already localized inline but not
// via keys — they exist in all 3 languages by construction when they use
// isBm/isZh ternaries with all three branches, so language completeness is
// OK; the problem is they bypass the dictionary).
const inlineBranch = (byKind["inline-lang-branch"] || 0);
console.log(`Inline language branches (localized inline, bypassing i18n keys): ${inlineBranch}`);
console.log(`Other hardcoded hits: ${total - inlineBranch}`);

// ---- write detailed JSON for the fix pass ----
fs.writeFileSync(
  path.join(root, "docs", "i18n-audit.json"),
  JSON.stringify({ total, byKind, files: perFile }, null, 1),
);
console.log("\nDetailed hit list written to docs/i18n-audit.json");
