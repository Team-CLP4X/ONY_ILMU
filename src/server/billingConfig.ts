// ============================================================================
// Billing: plans whitelist, server-side amounts, Stripe Checkout/Portal and
// webhook entitlement writing. TEST MODE is the default posture: an sk_live
// key refuses checkout unless ALLOW_LIVE_BILLING=true.
//
// Policy: crisis resources and all universal features stay free and are never
// gated by entitlement. Amounts and currency come from THIS file only — never
// from the client.
// ============================================================================

export type PlanId = "pass3" | "student" | "plus";

export interface PlanConfig {
  id: PlanId;
  /** Display name (i18n happens on the client). */
  name: string;
  /** MYR amount in sen (server-side source of truth). */
  amountSen: number;
  currency: "myr";
  /** Checkout mode: one-time payment for the 3-day pass, subscription otherwise. */
  mode: "payment" | "subscription";
  /** Payment method types: FPX only supports one-off payments. */
  paymentMethodTypes: ("card" | "fpx")[];
  /** Pass duration in days (one-time plans only). */
  durationDays?: number;
  /** Whether the plan requires a student (.edu / .edu.my) email. */
  studentOnly?: boolean;
}

export const PLANS: Record<PlanId, PlanConfig> = {
  pass3: {
    id: "pass3",
    name: "3-Day Pass",
    amountSen: 900, // RM 9.00
    currency: "myr",
    mode: "payment",
    paymentMethodTypes: ["card", "fpx"],
    durationDays: 3,
  },
  student: {
    id: "student",
    name: "Student Monthly",
    amountSen: 1500, // RM 15.00
    currency: "myr",
    mode: "subscription",
    paymentMethodTypes: ["card"],
    studentOnly: true,
  },
  plus: {
    id: "plus",
    name: "ONY Plus Monthly",
    amountSen: 2500, // RM 25.00
    currency: "myr",
    mode: "subscription",
    paymentMethodTypes: ["card"],
  },
};

export const PLAN_IDS: PlanId[] = ["pass3", "student", "plus"];

export function isKnownPlan(planId: unknown): planId is PlanId {
  return typeof planId === "string" && (PLAN_IDS as string[]).includes(planId);
}

/** Price IDs from env when set; otherwise inline price_data is used. */
export function priceIdFor(plan: PlanId): string | undefined {
  if (plan === "student") return process.env.STRIPE_PRICE_STUDENT?.trim() || undefined;
  if (plan === "plus") return process.env.STRIPE_PRICE_PLUS?.trim() || undefined;
  return undefined;
}

// ---------------------------------------------------------------------------
// Student eligibility: .edu.my or any .edu email (shared server-side list).
// ---------------------------------------------------------------------------

const STUDENT_EMAIL_DOMAINS = [".edu.my", ".edu"];
export function isStudentEmail(email: string | undefined | null): boolean {
  if (!email) return false;
  const lower = email.trim().toLowerCase();
  return STUDENT_EMAIL_DOMAINS.some((d) => lower.endsWith(d));
}

// ---------------------------------------------------------------------------
// billingMode derived from the key prefix — the key itself is never exposed.
// ---------------------------------------------------------------------------

export type BillingMode = "off" | "test" | "live";

export function billingMode(secretKey: string | undefined): BillingMode {
  const key = (secretKey || "").trim();
  if (!key) return "off";
  if (key.startsWith("sk_live")) return "live";
  if (key.startsWith("sk_test") || key.startsWith("rk_test")) return "test";
  return "off";
}

/** One-time pass entitlement window. */
export const PASS_DURATION_DAYS = 3;
