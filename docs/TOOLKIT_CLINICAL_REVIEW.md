# ONY Toolkit — Clinical Review Document

> **Status: NOT clinician-reviewed.** Every script below is a draft prepared for
> professional review. Do **not** publish or market any of this content as
> "psychologist approved", "clinically proven", "therapy", or treatment/diagnosis
> advice. All user-facing strings live in `src/data/toolkitContent.ts` (original
> guides) and `src/data/toolkitGuidesV2.ts` (new guides) — apply edits there and
> they propagate to every screen.

**Reviewed by:** ______________
**Qualification:** ______________
**Date:** ______________
**Changes requested:** ______________

---

## How to review

Each tool below lists: the exact user-facing script (EN), the technique name,
its source, and known cautions. BM/ZH translations are **machine-translated
drafts** unless marked otherwise — a native speaker must verify them (marked ⚠️
below). The safety footer, breathing safety note, and mood-recommendation table
also need sign-off.

---

## 1. Paced Breathing (4 in, 6 out) — `breathing_long_exhale`

**Technique:** Paced/relaxed breathing with an extended exhale.
**Source:** Consistent with general relaxation-breathing guidance used by NHS
Self-Help and NHS Every Mind Matters; *source to confirm* (no specific page was
cited at time of writing).

**Script (EN):**
1. "Get comfortable — Sit or lie down somewhere you can relax your shoulders. Let your hands rest loosely."
2. "Breathe in for 4 — Breathe in gently through your nose for a count of 4."
3. "Breathe out for 6 — Breathe out slowly for a count of 6, as if sighing softly."
4. "Keep going if it feels okay — Continue at your own pace for a minute or two. Stop whenever you like."

**Safety note shown in-tool:** "If you feel dizzy or short of breath, stop and
breathe normally. Never force the breath."
**Design notes:** No breath-holding by default. Pause/Resume button always
available. `prefers-reduced-motion` gets a static (non-animated) circle.

**Known cautions:** Dizziness or light-headedness if breathing is forced;
respiratory conditions (asthma, COPD) may make counted breathing uncomfortable —
users should breathe at a comfortable pace instead. Not a treatment for panic
disorder; if panic attacks recur, professional care is appropriate.

⚠️ **BM/ZH: machine-translated.**

---

## 2. 5-4-3-2-1 Sensory Grounding — `grounding_54321` (existing, polished)

**Technique:** Sensory grounding (5 see, 4 touch, 3 hear, 2 smell, 1 taste).
**Source:** Widely used in NHS patient-information materials and DBT-informed
self-help; *source to confirm*.

**Cautions:** None significant. For users with trauma histories, attention on
the *present* environment (not body sensations) is the safer framing — the
current script already stays environment-focused.

⚠️ **BM/ZH: pre-existing; verify native quality.**

---

## 3. STOP: Pause for a moment — `stop_skill`

**Technique:** STOP skill (Stop, Take a breath, Observe, Proceed mindfully).
**Source:** Dialectical Behavior Therapy (DBT) distress-tolerance skills,
Marsha Linehan; as described in publicly available DBT self-help resources —
*source to confirm*.

**Script (EN):**
1. "S — Stop: Pause for a moment. Don't act yet. Just stop what you were about to do."
2. "T — Take a breath: Take one slow breath. In through your nose, out through your mouth."
3. "O — Observe: Notice what is happening: what are you feeling in your body, what thoughts are passing, what is actually around you?"
4. "P — Proceed mindfully: Choose your next step with awareness — act in a way you would respect tomorrow."

**Cautions:** None significant. Not a substitute for professional anger
management or impulsivity support where those are needed.

⚠️ **BM/ZH: machine-translated.**

---

## 4. Thought check — `thought_check`

**Technique:** Simplified CBT thought record (situation → automatic thought →
alternative view).
**Source:** Cognitive restructuring as described in NHS self-help materials
(e.g., NHS "working with thoughts" worksheets); *source to confirm*.

**Script (EN):**
1. "What happened? — Briefly note the situation — just the facts."
2. "What am I telling myself? — Write the thought that came with the feeling, in your own words."
3. "What is another way to see it? — If a good friend told you this exact thought, what might you gently ask them? Write one alternative view."

**Cautions:** Deliberately *not* framed as challenging/disputing thoughts
("forcing positive thinking" is explicitly disclaimed in the intro). Not
appropriate for processing trauma memories. Journal text stays on-device /
in the user's own Firestore journal (existing vault rules).

⚠️ **BM/ZH: machine-translated.**

---

## 5. Self-compassion break — `self_compassion_break_v2`

**Technique:** Self-Compassion Break (three components: mindfulness, common
humanity, self-kindness).
**Source:** Dr. Kristin Neff, Mindful Self-Compassion program
(self-compassion.org) — the three-step structure is published there;
wording simplified.

**Script (EN):**
1. "Notice this is hard — Say to yourself: 'This is a moment of difficulty. It makes sense that I feel this way.'"
2. "You are not alone — Remind yourself: 'Many people feel this way at some point. I am not the only one.'"
3. "Offer yourself kindness — Place a hand where it feels comforting and say: 'May I be kind to myself in this moment.'"

**Cautions:** Hand-on-chest touch is offered as *optional* ("If words feel
strange, even a slow breath with a hand on your chest counts").

⚠️ **BM/ZH: machine-translated.**

---

## 6. One tiny step — `small_step_activity`

**Technique:** Behavioural activation, simplified to a single tiny action.
**Source:** Consistent with CBT activity scheduling / behavioural activation as
described in NHS self-depression guides; *source to confirm*.

**Script (EN):**
1. "Name one tiny action — Something under 5 minutes: open a window, drink a glass of water, send one message, wash one cup."
2. "Do only that — Do the one thing. Nothing else needs to happen today."
3. "Check in afterwards — How did it feel to finish something small? There's no right answer."

**Cautions:** Framed to avoid "you must" language. No exercise targets, no
streaks, no scores.

⚠️ **BM/ZH: machine-translated.**

---

## 7. Worry time / brain dump — `brain_dump`

**Technique:** Worry postponement ("worry time") + written brain dump.
**Source:** Consistent with CBT stimulus-control worry-management techniques
(e.g., NHS "worry time" self-help); *source to confirm*.

**Script (EN):**
1. "Dump it all — List everything on your mind — big, small, silly. No order needed."
2. "Circle one — Which one item could actually be acted on today? Circle it."
3. "Park the rest until tomorrow — Give the other worries a set time later — even 10 minutes tomorrow. Until then, they are parked."

**Cautions:** Not for intrusive/trauma-related imagery. Journal text stays in
the user's own journal storage.

⚠️ **BM/ZH: machine-translated.**

---

## 8. Body scan (relax, don't tense) — `body_scan`

**Technique:** Body scan in the MBSR tradition, in a **no-tensing** variant
(not progressive muscle relaxation, which involves tension phases).
**Source:** Mindfulness-Based Stress Reduction body scan (Jon Kabat-Zinn /
UMass Center for Mindfulness); *source to confirm*.

**Script (EN):** five steps (Settle → Feet and legs → Hands and arms →
Shoulders, jaw, face → Whole body). Full wording in
`src/data/toolkitGuidesV2.ts`.

**Cautions (shown in intro):** "Skip any area that is painful or injured; you
never need to tense anything." Not appropriate as trauma processing; keep
attention external if body attention is activating (future improvement:
optional audio guidance).

⚠️ **BM/ZH: machine-translated.**

---

## 9. Existing guides kept (verify native BM/ZH quality)

| Guide | Technique | Source note |
|---|---|---|
| `sleep_winddown` | Sleep hygiene wind-down tips | Harvard Sleep Health framing — *source to confirm* |
| `reflection_journaling` | Expressive writing | Pennebaker expressive-writing research — *source to confirm* |
| `calming_anger` | Anger cooling steps | CBT somatic regulation / DBT — **review step 2 ("splash cool water… dive reflex") for safety framing** |
| `self_compassion_loneliness` | Self-compassion (journaling variant) | Kristin Neff — *source to confirm* |

---

## Mood-to-tool mapping (`FEELING_TOOL_MAP`)

| Feeling | Recommended tools (in order) |
|---|---|
| Anxious | Paced Breathing, 5-4-3-2-1, STOP |
| Overwhelmed | STOP, 5-4-3-2-1, Brain dump |
| Low mood | One tiny step, Self-compassion (existing), Thought check |
| Can't sleep | Sleep wind-down, Paced Breathing, Body scan |
| Angry | Cooling anger (existing), Paced Breathing, STOP |
| Lonely | Self-compassion (existing), One tiny step, Thought check |
| Numb | Body scan, One tiny step, 5-4-3-2-1 |
| *(default)* | 5-4-3-2-1, Paced Breathing |

**Reviewer question:** do these pairings look clinically sensible? Any
feeling-tool pairing to change?

## Excluded by design (per project safety rules)

Cold-water/ice/sensory-shock techniques, rubber-band or pain-substitute
methods, fasting/diet/exercise targets, trauma processing or exposure,
hypnosis, and any advice about starting/stopping medication. (Note: the
existing `calming_anger` guide mentions "splash cool water on your face" —
flagged above for reviewer decision; it can be reworded to "step away and take
a slow breath" on request.)

## Safety plumbing (verify in review)

- Persistent "Need urgent help?" path: header Crisis button on every Toolkit
  screen navigates to the app's Crisis screen (screen `safety`).
- Free-text feeling input is checked against the app's existing client-side
  crisis patterns (`containsCrisisLanguage` in
  `src/utils/communityPostHelpers.ts`, which mirrors the server rules) and
  routes to the Crisis screen instead of a tool.
- Every tool screen ends with: "These tools are for everyday stress and are
  not a substitute for professional care. If you feel unsafe, use Crisis."
- Malaysian helplines shown are the app's existing verified list
  (999, Talian HEAL 15555, Befrienders KL 03-7627 2929, Talian Kasih 15999) —
  no numbers were invented or changed in this upgrade.

## Machine-translation status

- ⚠️ All BM/ZH strings in `src/data/toolkitGuidesV2.ts` are machine-translated.
- ⚠️ `TOOLKIT_FOOTER` and `BREATHING_SAFETY_NOTE` in `toolkitContent.ts` are
  machine-translated.
- Pre-existing guide translations were already in the repo and are marked for
  native verification, not re-translated.
