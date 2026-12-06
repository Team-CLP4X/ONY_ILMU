// ============================================================================
// TASK 3: single source of truth for subscription plans.
//
// NOTE ON PAYMENTS: this app now ALSO has a working Stripe billing backend
// (src/server/billingConfig.ts + src/server/billingRoutes.ts, PART 1-6).
// The prices below are the PILOT HYPOTHESES from the deck and are labelled
// as estimates in the UI ("Prices are pilot estimates and may change.").
// The server amounts in billingConfig.ts must be kept in sync manually until
// payments go live; the client never sends amounts to the server.
// ============================================================================

export type PlanId = "trial" | "pass3" | "student" | "plus";

/** Feature keys that can be checked with canUse(). */
export type FeatureKey =
  | "aiConversation" // universal
  | "dailyMoodCheckIn" // universal
  | "basicPersonalization" // universal
  | "memoryVault" // universal
  | "community" // universal
  | "supportRouting" // universal
  | "advancedPersonalization" // pass3/student/plus (not trial)
  | "monthlyInsights" // student/plus (not trial, not pass3)
  | "premiumFeatures"; // pass3/student/plus (not trial)

export type BillingType = "none" | "one_time" | "recurring";

export interface PlanConfig {
  id: PlanId;
  /** i18n key base: `${nameKey}` resolves via translations.ts. */
  nameKey: string;
  /** Price in sen (100 sen = RM1). MYR only. */
  priceSen: number;
  currency: "MYR";
  billing: BillingType;
  /** Access duration: days for one_time/none, "month" for recurring. */
  durationDays: number;
  durationUnit: "day" | "month";
  /** Human-readable price label shown on the card. */
  priceLabel: string;
  /** Display-order feature matrix (true = included). */
  features: Record<FeatureKey, boolean>;
  /** Optional display-only tier tag (unused for gating — see task notes). */
  fairUseTier?: string;
  /** Deck flags. */
  mostPopular?: boolean;
  studentEligibilityRequired?: boolean;
  taglineKey: string;
}

const UNIVERSAL: FeatureKey[] = [
  "aiConversation",
  "dailyMoodCheckIn",
  "basicPersonalization",
  "memoryVault",
  "community",
  "supportRouting",
];

function matrix(extra: Partial<Record<FeatureKey, boolean>> = {}): Record<FeatureKey, boolean> {
  const features = {} as Record<FeatureKey, boolean>;
  for (const key of UNIVERSAL) features[key] = true;
  features.advancedPersonalization = false;
  features.monthlyInsights = false;
  features.premiumFeatures = false;
  return { ...features, ...extra };
}

export const PLANS: Record<PlanId, PlanConfig> = {
  trial: {
    id: "trial",
    nameKey: "plan_trial_name",
    priceSen: 0,
    currency: "MYR",
    billing: "none",
    durationDays: 3,
    durationUnit: "day",
    priceLabel: "RM0 / 3 days",
    features: matrix(),
    taglineKey: "plan_trial_tagline",
  },
  pass3: {
    id: "pass3",
    nameKey: "plan_pass3_name",
    priceSen: 500, // RM 5.00
    currency: "MYR",
    billing: "one_time",
    durationDays: 3,
    durationUnit: "day",
    priceLabel: "RM5 / 3 days",
    features: matrix({ advancedPersonalization: true, premiumFeatures: true }),
    taglineKey: "plan_pass3_tagline",
  },
  student: {
    id: "student",
    nameKey: "plan_student_name",
    priceSen: 990, // RM 9.90 / month
    currency: "MYR",
    billing: "recurring",
    durationDays: 1,
    durationUnit: "month",
    priceLabel: "RM9.90 / month",
    features: matrix({ advancedPersonalization: true, monthlyInsights: true, premiumFeatures: true }),
    // Display only, unused for gating. Student and Plus have IDENTICAL
    // features in the deck matrix; fairUseTier exists so they can be
    // differentiated later without touching the feature matrix.
    fairUseTier: "student",
    studentEligibilityRequired: true,
    taglineKey: "plan_student_tagline",
  },
  plus: {
    id: "plus",
    nameKey: "plan_plus_name",
    priceSen: 1990, // RM 19.90 / month
    currency: "MYR",
    billing: "recurring",
    durationDays: 1,
    durationUnit: "month",
    priceLabel: "RM19.90 / month",
    features: matrix({ advancedPersonalization: true, monthlyInsights: true, premiumFeatures: true }),
    fairUseTier: "general",
    mostPopular: true,
    taglineKey: "plan_plus_tagline",
  },
};

export const PLAN_ORDER: PlanId[] = ["trial", "pass3", "student", "plus"];

/**
 * TASK 3d: while false, the trial countdown ("Day X of 3") is shown but an
 * expired trial does NOT lock universal features — judges must be able to
 * use the app. Plan-specific extras stay gated by plan regardless.
 */
export const TRIAL_EXPIRY_ENFORCED = false;

/** Trial length in days, derived from the plan config. */
export const TRIAL_DAYS = PLANS.trial.durationDays;

/**
 * TASK 3e: student eligibility — lightweight email-suffix check. This is NOT
 * full verification: a real student-verification flow would happen at
 * checkout/server time. Suffix list is configurable here.
 */
export const STUDENT_EMAIL_SUFFIXES = [".edu.my", ".edu"];

export function isStudentEmailByConfig(email: string | null | undefined): boolean {
  if (!email) return false;
  const lower = email.trim().toLowerCase();
  return STUDENT_EMAIL_SUFFIXES.some((suffix) => lower.endsWith(suffix));
}

/**
 * FEATURE MAPPING (TASK 3c) — what each non-universal feature really maps to.
 * RULE: never show a tick for something that does not exist.
 *
 * advancedPersonalization (pass3/student/plus):
 *   - AI recall from Memory Vault: the client sends up to 5 consented active
 *     memories with each chat request (approvedContext.memories), and the
 *     server's buildOnySystemInstruction embeds them in the Gemini prompt.
 *     REAL today.
 *   - Conversation tones beyond the default: the tone picker offers
 *     friendly/calm in addition to the default gentle persona; each has a
 *     real server-side tone guide. REAL today. Gating the non-default
 *     tones + memory recall = the honest mapping.
 *
 * monthlyInsights (student/plus):
 *   - A simple 30-day mood summary page (counts per mood, a trend line,
 *     "most common mood") built from the user's daily check-ins. BUILT in
 *     this task (src/components/billing/MonthlyInsights.tsx) because it did
 *     not exist. No medical claims, no scores.
 *
 * premiumFeatures (pass3/student/plus):
 *   - Extended Toolkit self-help guides (beyond the two default quick-relief
 *     tools: sleep wind-down, calming anger, self-compassion, reflection
 *     journaling). The guides are REAL content; the mapping gates the
 *     extended list while keeping Quick Relief and the defaults free.
 *     Crisis support is NEVER gated.
 */
export const FEATURE_MAPPINGS: Record<
  Exclude<FeatureKey, (typeof UNIVERSAL)[number]>,
  { exists: boolean; description: string }
> = {
  advancedPersonalization: {
    exists: true,
    description: "Memory Vault recall in AI chats + extra conversation tones (friendly, calm)",
  },
  monthlyInsights: {
    exists: true,
    description: "30-day mood summary: counts per mood, trend line, most common mood",
  },
  premiumFeatures: {
    exists: true,
    description: "Extended Toolkit self-help guides (sleep wind-down, calming anger, self-compassion, reflection journaling)",
  },
};
