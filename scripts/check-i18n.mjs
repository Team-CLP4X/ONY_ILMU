#!/usr/bin/env node
// pnpm check:i18n — guards translation completeness.
//
// Fails (exit 1) when any of these hold:
//  1. MISSING   — a key exists in the TranslationDictionary interface but is
//                 absent from any of the three language dictionaries.
//  2. EXTRA     — a key exists in a language dictionary but not the interface.
//  3. UNTRANSLATED — a BM or zh value is identical to the English value
//                 (allow-list: brand names, codes, symbols-only strings).
//  4. HARDCODED — a user-visible English string literal appears in src/
//                 components (JSX text or common string-attr) with no
//                 language branching or t.<key> usage nearby. Heuristic —
//                 allow-listed in .i18n-allowlist.json.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tFile = path.join(root, "src", "i18n", "translations.ts");
const allowFile = path.join(root, ".i18n-allowlist.json");
const allow = fs.existsSync(allowFile) ? JSON.parse(fs.readFileSync(allowFile, "utf8")) : { untranslated: [], hardcoded: [], files: [] };

let failures = 0;
const report = (kind, msg) => { console.log(`[${kind}] ${msg}`); failures++; };

const src = fs.readFileSync(tFile, "utf8");

// ---- parse interface keys ----
const ifaceStart = src.indexOf("interface TranslationDictionary");
const ifaceEnd = src.indexOf("export const translations");
const ifaceBlock = src.slice(ifaceStart, ifaceEnd);
const ifaceKeys = [...ifaceBlock.matchAll(/^  (\w+): string;/gm)].map((m) => m[1]);

// ---- parse the three dictionary blocks ----
const langBlocks = {};
for (const lang of ["English", '"Bahasa Melayu"', '"中文"']) {
  const marker = lang.startsWith('"') ? `${lang}: {` : `${lang}: {`;
  const start = src.indexOf(marker);
  if (start === -1) { report("MISSING", `language block ${lang} not found`); continue; }
  let depth = 0, i = start + marker.length - 1;
  for (; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) break; }
  }
  const block = src.slice(start, i);
  const entries = {};
  for (const m of block.matchAll(/^    (\w+): "((?:[^"\\]|\\.)*)",/gm)) entries[m[1]] = m[2];
  langBlocks[lang.replace(/"/g, "")] = entries;
}

const dict = langBlocks;

// ---- 1/2: missing & extra keys ----
const enKeys = Object.keys(dict.English || {});
if (new Set(enKeys).size !== enKeys.length) report("MISSING", "duplicate keys inside English dictionary");
for (const [lang, entries] of Object.entries(dict)) {
  const keys = Object.keys(entries);
  for (const k of ifaceKeys) if (!(k in entries)) report("MISSING", `${lang} lacks key ${k}`);
  for (const k of keys) if (!ifaceKeys.includes(k)) report("EXTRA", `${lang} has key ${k} not in interface`);
  for (const k of ifaceKeys) if (!enKeys.includes(k)) report("MISSING", `English lacks key ${k} (present in interface)`);
}

// ---- 3: untranslated (identical to English) ----
const symbolOnly = /^[\s\d\p{P}\p{S}]+$/u;
for (const lang of ["Bahasa Melayu", "中文"]) {
  const entries = dict[lang] || {};
  for (const [k, v] of Object.entries(entries)) {
    const en = dict.English?.[k];
    if (en === undefined) continue;
    if (v === en && !symbolOnly.test(v) && !allow.untranslated.includes(k)) {
      report("UNTRANSLATED", `${lang} key ${k} identical to English: "${en.slice(0, 50)}"`);
    }
  }
}

// ---- 4: hardcoded user-visible strings in components ----
const allowFiles = allow.files || [];
const hardcodedAllows = (allow.hardcoded || []);
const componentFiles = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "node_modules") walk(p); }
    else if (/\.(tsx|ts)$/.test(e.name)) componentFiles.push(p);
  }
})(path.join(root, "src", "components"));

// English phrase heuristic: 2+ words starting with a letter, or one word with
// 5+ letters, that looks like UI copy. Skips strings inside a t.<key>/label
// already localized or language-branched lines.
const phraseRe = /["'`]([A-Z][a-z]+(?: [a-zA-Z'’&,·\-]+){1,7})["'`]/g;
const skipLine = /t\.\w+|isBm|isZh|language ===|currentLang|getTranslation|getCategoryLabel|getCompanionLabel|getThemeDetails|getPersonaDetails|moodLabelFromKey|merchantLocalizedField|\bicon=|className=|import |from "|require\(|console\.|writeSystemLog|aria-hidden|key=|\bkey:|\blabel:|labelBm|labelZh|titleBm|titleZh|summaryBm|summaryZh|nameBm|nameZh|\bvalue:|valueBm|valueZh|offerBm|offerZh|Math\.|new Date|JSON\.|typeof |\.test\(|\.match\(|\.replace\(|\.includes\(|\.find\(|\.filter\(|\.map\(|useState<|catch \(|throw |Error\(|document\.|window\.|navigator\./;

for (const file of componentFiles) {
  const rel = path.relative(root, file).replace(/\\/g, "/");
  if (allowFiles.includes(rel)) continue;
  const lines = fs.readFileSync(file, "utf8").split("\n");
  lines.forEach((line, idx) => {
    if (skipLine.test(line)) return;
    // Multi-line 3-way branch: if any nearby line (±6) branches on language,
    // this literal is the English/BM/zh arm of an inline branch — localized.
    const window = lines.slice(Math.max(0, idx - 6), idx + 7).join("\n");
    if (/language ===|isBm|isZh|currentLang/.test(window)) return;
    for (const m of line.matchAll(phraseRe)) {
      const phrase = m[1];
      if (hardcodedAllows.includes(phrase)) return;
      // CSS values, paths, technical tokens
      if (/^[a-z]/.test(phrase)) return;
      if (/(rgba?|#[0-9a-fA-F]|var\(|calc\(|linear-gradient|cubic-bezier|grid|flex|border|padding|margin|translate|rotate|scale)/i.test(phrase)) return;
      if (/(http|\/|: \\)/.test(phrase)) return;
      report("HARDCODED", `${rel}:${idx + 1} "${phrase}"`);
    }
  });
}

// ---- summary ----
const totalKeys = ifaceKeys.length;
console.log(`\ncheck:i18n — ${totalKeys} keys × 3 languages, ${failures} failure(s).`);
if (failures > 0) {
  console.log("Fix the issues above or add entries to .i18n-allowlist.json (untranslated / hardcoded / files).");
  process.exit(1);
}
console.log("OK");
