# ONY Translation Review — Machine-Generated Translations Needing Human Review

All BM (Bahasa Melayu) and zh (Simplified Chinese, Malaysian usage) strings in this
task were machine-authored. A fluent reviewer should walk the ordered sections
below before sign-off. Crisis, consent, and legal text are highest priority:
a wrong word there is a safety issue, not a cosmetic one.

Review pass: `pnpm build:mock && pnpm preview:mock` → switch language in
Settings → walk each screen. Compare against the English source in
`src/i18n/translations.ts` (English block is the reference).

## 1. Crisis & safety copy (review FIRST)

| Where | Keys / locations |
| --- | --- |
| Chat crisis block (server) | `src/server/app.ts` — buildProtectiveCrisisResponse, buildCrisisHelplineBlock, appendGentleCheckIn, buildSafeFallbackResponse |
| Legal "Crisis & Emergency Hotlines" doc | `src/App.tsx` LegalDocument `contentBm` / `contentZh` crisis sections |
| Terms §2 Non-Emergency Notice | `terms_s2_body` (Settings Terms screen) |
| App.tsx safety card | inline 3-way branches ~11195–11228 (999 / HEAL 15555 / Befrienders / Talian Kasih / MENTARI) |
| Helpline data | `src/data/helplines.ts` bm/zh fields |

Check: hotline names and numbers are untouched, tone stays calm and
non-alarmist, imperative verbs are natural ("sila hubungi" / “请立即拨打”).

## 2. Consent & legal (review SECOND)

| Where | Keys / locations |
| --- | --- |
| Sign-up consent screen | `auth_consent_*`, `auth_consent_footnote`, `auth_invite_*` |
| Legal docs (auth pre-login) | LegalDocument contentBm / contentZh (disclaimer, terms, privacy, crisis) |
| Settings Terms screen | `terms_s1..s4_title/body`, `legal_terms_*` |
| Settings Privacy screen | `privacy_s1..s4_title/body`, `legal_privacy_*` |
| Delete account warnings | `delete_*` (all keys) |
| Data export | `export_*`, `menu_export_sub` |
| Moderation (admin) | `admin_*` |

Check: "not a medical device", "does not replace emergency services", PDPA
references, and irreversible-deletion wording survive translation exactly.

## 3. Server & AI behaviour

- `src/server/serverStrings.ts` — localized ERROR_MESSAGES (all 3 languages).
- `src/server/onyPrompt.ts` buildLanguageGuide — register-matching line for Malay
  (casual vs formal) and zh output instructions.
- Verify AI actually replies in BM/zh in a real chat (needs live backend).

## 4. Standard UI (spot-check 10% at minimum)

- `SettingsComponents.tsx` keys: `profile_*`, `appearance_*`, `notif_*`,
  `applock_*`, `sound_*`, `password_*`, `signin_*`, `feedback_*`, `menu_*`.
- `App.tsx` keys: `auth_err_*`, `phone_ph`, error boundaries, log screen.
- Journal: `journal_a11y_*` (aria labels).
- Music player, chat aria labels: inline 3-way branches.
- RootErrorBoundary: `common_error_*`, `root_error_*`.

## 5. Format & layout checks

- `formatMyrLocalized` / `formatNumberLocalized` render "RM9.90" / "RM9,90" correctly.
- Relative times (`formatFriendlyTime`) read naturally in BM and zh.
- Mood labels via `moodLabelFromKey`: "Sangat rendah" / “非常低” etc. match
  legacy stored labels.

## 6. Firestore merchant fields (ACTION REQUIRED — data, not code)

The `merchants` Firestore collection currently has only English string fields.
The interface now supports per-language overrides. **To make BM/zh users see
localized marketplace content, add these optional fields to each merchant
document** (missing fields fall back to the English value, so partial
translation is safe):

- `nameBm`, `nameZh` — merchant display name
- `categoryBm`, `categoryZh` — e.g. "Café" → "Kafe" / “咖啡馆”
- `offerBm`, `offerZh` — the offer line
- `valueBm`, `valueZh` — the voucher value line
- `descriptionBm`, `descriptionZh` — description paragraph
- `validityBm`, `validityZh` — validity text; expiry parsing
  (`isVoucherActiveAndValid`) already understands BM month names
  (Januari–Disember) and "tamat tempoh" / “已过期” markers, so dates like
  "Sah sehingga 30 Disember 2026" parse correctly.

PWA manifest: `public/manifest.webmanifest` now carries an `_localized`
extension with ms/zh `name`/`description`. This is a custom extension — the
standard manifest fields remain English. To localize the install prompt /
app label, the manifest spec itself has no per-language fields; Android
relies on localized `name` entries only if you publish localized manifest
files and serve them by `Accept-Language`. Decide whether to keep English as
the single install label (current behaviour).

## Known limitations (flagged honestly)

- Server-side error strings localize from `request.body.language`; if a client
  omits the field the safe English fallback is returned.
- Voucher claim records store the merchant name/offer at claim time in
  whatever language was displayed — historical claims stay in their original
  language by design (user-content rule).
- Job board sample data (Kita Creative Studio etc.) is inline 3-way in
  App.tsx; verify the BM/zh reads naturally.
