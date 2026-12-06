// TASK 3: plans config + entitlement logic tests.
// Run: pnpm exec tsx tests/plans.test.ts
import assert from "node:assert/strict";
import {
  PLANS,
  PLAN_ORDER,
  TRIAL_DAYS,
  TRIAL_EXPIRY_ENFORCED,
  STUDENT_EMAIL_SUFFIXES,
  isStudentEmailByConfig,
  type FeatureKey,
} from "../src/config/plans.ts";
import {
  canUse,
  effectiveStatus,
  isEntitlementExpired,
  deriveTrialEnd,
  trialDayNumber,
  type Entitlement,
} from "../src/billing/entitlement.ts";

let pass = 0;
const ok = (cond: unknown, label: string) => {
  assert.ok(cond, label);
  pass++;
  console.log(`PASS: ${label}`);
};

const UNIVERSAL: FeatureKey[] = [
  "aiConversation",
  "dailyMoodCheckIn",
  "basicPersonalization",
  "memoryVault",
  "community",
  "supportRouting",
];
const PLAN_GATED: FeatureKey[] = ["advancedPersonalization", "monthlyInsights", "premiumFeatures"];

// --- 1. config matches the deck matrix ------------------------------------
console.log("--- plans config matrix ---");
ok(PLAN_ORDER.join(",") === "trial,pass3,student,plus", "four plans in order trial, pass3, student, plus");
ok(PLANS.trial.priceSen === 0 && PLANS.trial.billing === "none" && PLANS.trial.durationDays === 3, "trial: RM0, billing none, 3 days");
ok(PLANS.pass3.priceSen === 500 && PLANS.pass3.billing === "one_time" && PLANS.pass3.durationDays === 3, "pass3: RM5.00 one-time, 3 days");
ok(PLANS.student.priceSen === 990 && PLANS.student.billing === "recurring" && PLANS.student.durationUnit === "month", "student: RM9.90/month recurring");
ok(PLANS.plus.priceSen === 1990 && PLANS.plus.billing === "recurring" && PLANS.plus.durationUnit === "month", "plus: RM19.90/month recurring");
ok(PLANS.plus.mostPopular === true && !PLANS.student.mostPopular, "ONY Plus flagged Most popular");
ok(PLANS.student.studentEligibilityRequired === true, "student eligibility required flag");
ok(TRIAL_EXPIRY_ENFORCED === false, "TRIAL_EXPIRY_ENFORCED is false (judges keep universal access)");
ok(TRIAL_DAYS === 3, "trial length is 3 days");

for (const plan of Object.values(PLANS)) {
  for (const key of UNIVERSAL) {
    ok(plan.features[key] === true, `${plan.id}: universal feature ${key} = true`);
  }
}
for (const gated of PLAN_GATED) {
  ok(PLANS.trial.features[gated] === false, `trial: ${gated} NOT included`);
}
ok(PLANS.pass3.features.advancedPersonalization && PLANS.pass3.features.premiumFeatures && !PLANS.pass3.features.monthlyInsights, "pass3: adv personalization + premium, NO monthly insights");
ok(PLANS.student.features.advancedPersonalization && PLANS.student.features.monthlyInsights && PLANS.student.features.premiumFeatures, "student: all three gated features");
ok(PLANS.plus.features.advancedPersonalization && PLANS.plus.features.monthlyInsights && PLANS.plus.features.premiumFeatures, "plus: all three gated features");
// Student and Plus are IDENTICAL in the matrix (fairUseTier differentiates).
ok(
  PLAN_GATED.every((k) => PLANS.student.features[k] === PLANS.plus.features[k]),
  "student and plus identical features (differentiated only by fairUseTier)",
);
ok(PLANS.student.fairUseTier === "student" && PLANS.plus.fairUseTier === "general", "fairUseTier display-only field present");

// --- 2. canUse per plan -----------------------------------------------------
console.log("--- canUse per plan ---");
const ent = (planId: string, status: string, end?: string): Entitlement => ({
  planId: planId as Entitlement["planId"],
  status: status as Entitlement["status"],
  currentPeriodEnd: end ?? null,
});
const future = new Date(Date.now() + 86_400_000).toISOString();
const past = new Date(Date.now() - 86_400_000).toISOString();

for (const key of UNIVERSAL) {
  ok(canUse(ent("trial", "trial", future), key) === true, `canUse(trial active): universal ${key}`);
  ok(canUse(ent("trial", "expired", past), key) === true, `canUse(trial EXPIRED): universal ${key} still true`);
  ok(canUse(null, key) === false, "canUse(null) false (but universal features are never actually gated in the app)");
}
for (const key of PLAN_GATED) {
  ok(canUse(ent("trial", "trial", future), key) === false, `canUse(trial): gated ${key} false`);
  ok(canUse(ent("trial", "expired", past), key) === false, `canUse(trial expired): gated ${key} false`);
  ok(canUse(ent("pass3", "active", future), key) === (key === "monthlyInsights" ? false : true), `canUse(pass3): ${key}`);
  ok(canUse(ent("student", "active", future), key) === true, `canUse(student): gated ${key} true`);
  ok(canUse(ent("plus", "active", future), key) === true, `canUse(plus): gated ${key} true`);
  ok(canUse(ent("plus", "expired", past), key) === false, `canUse(plus EXPIRED): gated ${key} false`);
}
ok(effectiveStatus(ent("plus", "active", past)) === "expired", "effectiveStatus: expired period end");
ok(isEntitlementExpired(ent("trial", "trial", past)) === true, "isEntitlementExpired true for past end");

// --- 3. trial derivation ----------------------------------------------------
console.log("--- trial derivation ---");
const created = new Date(Date.now() - 2 * 86_400_000); // 2 days ago
const trialEnd = deriveTrialEnd({ metadata: { creationTime: created.toISOString() } });
assert.ok(trialEnd);
ok(Math.abs(Date.parse(trialEnd!) - (created.getTime() + 3 * 86_400_000)) < 1000, "trial end = creation + 3 days");
ok(deriveTrialEnd(null) === null, "deriveTrialEnd(null) is null");
ok(trialDayNumber(trialEnd, created.toISOString()) === 3, "day 2 of 3 clamps to 3 on the last day (0-based check: creation+2d)");
const freshCreated = new Date();
const freshTrialEnd = deriveTrialEnd({ metadata: { creationTime: freshCreated.toISOString() } });
assert.ok(freshTrialEnd);
ok(trialDayNumber(freshTrialEnd, freshCreated.toISOString()) === 1, "fresh account is Day 1 of 3");

// --- 4. student eligibility (lightweight) -----------------------------------
console.log("--- student eligibility ---");
ok(STUDENT_EMAIL_SUFFIXES.join("|") === ".edu.my|.edu", "suffix list .edu.my and .edu");
ok(isStudentEmailByConfig("student@um.edu.my") === true, ".edu.my accepted");
ok(isStudentEmailByConfig("student@mit.edu") === true, ".edu accepted");
ok(isStudentEmailByConfig("student@gmail.com") === false, "regular email rejected");
ok(isStudentEmailByConfig("fake@notreal.edu.my.hacker.com") === false, "suffix must END the address");
ok(isStudentEmailByConfig(null) === false && isStudentEmailByConfig(undefined) === false, "missing email rejected");

console.log(`\n${pass} checks passed.`);
