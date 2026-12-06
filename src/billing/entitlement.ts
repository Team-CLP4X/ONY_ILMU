// ============================================================================
// Billing: client-side entitlement hook.
//
// Policy: crisis resources and universal features are free and are NEVER
// checked against entitlement — canUse() is only for optional extras.
//
// TASK 3: the plans single-source-of-truth lives in src/config/plans.ts
// (trial + pass3 + student + plus with the feature matrix). This file keeps
// the live-entitlement hook and adds trial derivation (auth account
// creation time + 3 days) when no entitlement doc exists yet.
// ============================================================================

import { useCallback, useEffect, useMemo, useState } from "react";
import { db } from "../firebase/config";
import { subscribeToAuthChanges } from "../firebase/auth";
import { doc, onSnapshot, type Unsubscribe } from "firebase/firestore";
import {
  PLANS,
  TRIAL_DAYS,
  TRIAL_EXPIRY_ENFORCED,
  type FeatureKey,
  type PlanId as ConfigPlanId,
} from "../config/plans";

export type { FeatureKey };
export type PlanId = ConfigPlanId;

export interface ClientPlan {
  id: PlanId;
  name: { en: string; bm: string; zh: string };
  priceLabel: string;
  /** Human-readable duration/renewal line, shown before checkout. */
  duration: { en: string; bm: string; zh: string };
  oneTime: boolean;
  studentOnly: boolean;
  features: { en: string[]; bm: string[]; zh: string[] };
}

/**
 * Display list for the Plans screen, built from src/config/plans.ts (the
 * single source of truth). Prices are pilot hypotheses, labelled as such in
 * the UI.
 */
export const CLIENT_PLANS: ClientPlan[] = [
  {
    id: "trial",
    name: { en: "Free Trial", bm: "Percubaan Percuma", zh: "免费试用" },
    priceLabel: PLANS.trial.priceLabel,
    duration: {
      en: "Introductory access for 3 days. No payment.",
      bm: "Akses pengenalan selama 3 hari. Tiada bayaran.",
      zh: "3 天入门体验，无需付款。",
    },
    oneTime: false,
    studentOnly: false,
    features: { en: [], bm: [], zh: [] },
  },
  {
    id: "pass3",
    name: { en: "3-Day Pass", bm: "Pas 3 Hari", zh: "3 天通行证" },
    priceLabel: PLANS.pass3.priceLabel,
    duration: {
      en: "Pay-as-you-go. Valid 3 days from payment. No lock-in.",
      bm: "Bayar bila perlu. Sah 3 hari dari pembayaran. Tanpa ikatan.",
      zh: "按需付费。自付款起 3 天有效，无绑定。",
    },
    oneTime: true,
    studentOnly: false,
    features: { en: [], bm: [], zh: [] },
  },
  {
    id: "student",
    name: { en: "Student Plan", bm: "Pelan Pelajar", zh: "学生计划" },
    priceLabel: PLANS.student.priceLabel,
    duration: {
      en: "Renews monthly. Cancel anytime. Student eligibility required.",
      bm: "Pembaharuan bulanan. Batalkan bila-bila masa. Perlu kelayakan pelajar.",
      zh: "每月续费，可随时取消。需学生资格。",
    },
    oneTime: false,
    studentOnly: true,
    features: { en: [], bm: [], zh: [] },
  },
  {
    id: "plus",
    name: { en: "ONY Plus", bm: "ONY Plus", zh: "ONY Plus" },
    priceLabel: PLANS.plus.priceLabel,
    duration: {
      en: "Renews monthly. Cancel anytime.",
      bm: "Pembaharuan bulanan. Batalkan bila-bila masa.",
      zh: "每月续费，可随时取消。",
    },
    oneTime: false,
    studentOnly: false,
    features: { en: [], bm: [], zh: [] },
  },
];

export type EntitlementStatus = "active" | "past_due" | "canceled" | "expired" | "none" | "trial";

export interface Entitlement {
  planId: PlanId | null;
  status: EntitlementStatus;
  /** ISO date; treated as expired when in the past. */
  currentPeriodEnd: string | null;
  /** True when this entitlement was DERIVED from the trial start (auth
      account creation time), not read from Firestore. */
  derivedFromTrial?: boolean;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
}

const NO_ENTITLEMENT: Entitlement = { planId: null, status: "none", currentPeriodEnd: null };

/** An entitlement is expired when currentPeriodEnd is in the past. */
export function isEntitlementExpired(ent: Entitlement | null): boolean {
  if (!ent || !ent.currentPeriodEnd) return false;
  const end = Date.parse(ent.currentPeriodEnd);
  if (Number.isNaN(end)) return false;
  return end < Date.now();
}

/** Normalize a status + period end into the effective status. */
export function effectiveStatus(ent: Entitlement | null): EntitlementStatus {
  if (!ent || !ent.planId || ent.status === "none") return "none";
  if (isEntitlementExpired(ent)) return "expired";
  return ent.status;
}

/**
 * TASK 3d: canUse(featureKey) — the feature-matrix check.
 *
 * Universal features (AI conversation, daily mood check-in, basic
 * personalization, Memory Vault, community, support routing) return true for
 * EVERYONE and are never actually gated anywhere in the app.
 *
 * Plan-specific features (advancedPersonalization, monthlyInsights,
 * premiumFeatures) are true only while the plan's entitlement is active (or
 * within an unexpired derived trial, which only carries universal access, so
 * plan features stay gated for trial — matching the matrix).
 *
 * TRIAL_EXPIRY_ENFORCED = false: an expired trial still returns true for
 * universal features (and the app never blocks them anyway); plan features
 * remain false.
 */
export function canUse(ent: Entitlement | null, feature: FeatureKey): boolean {
  if (!ent) return false;
  const plan = ent.planId ? PLANS[ent.planId] : null;
  if (!plan) return false;
  const universal = plan.features[feature];
  if (universal && ent.status !== "none") {
    // Universal features: always available while any entitlement view exists;
    // expiry does not lock them (TRIAL_EXPIRY_ENFORCED = false).
    if (feature === "aiConversation" || feature === "dailyMoodCheckIn"
      || feature === "basicPersonalization" || feature === "memoryVault"
      || feature === "community" || feature === "supportRouting") {
      return true;
    }
  }
  // Plan-specific features require an ACTIVE entitlement.
  const status = effectiveStatus(ent);
  if (status !== "active") return false;
  return Boolean(plan.features[feature]);
}

/**
 * Derive the trial window from the Firebase Auth account creation time:
 * trial ends at creationTime + TRIAL_DAYS. Returns null when the user or
 * metadata is unavailable.
 */
export function deriveTrialEnd(user: { metadata?: { creationTime?: string } } | null): string | null {
  const creation = user?.metadata?.creationTime;
  if (!creation) return null;
  const start = Date.parse(creation);
  if (Number.isNaN(start)) return null;
  return new Date(start + TRIAL_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

/** "Day X of 3" for the trial countdown (1-based, capped at total). */
export function trialDayNumber(trialEndIso: string | null, createdAtIso?: string | null): number {
  if (!trialEndIso) return 1;
  const end = Date.parse(trialEndIso);
  if (Number.isNaN(end)) return 1;
  const start = createdAtIso ? Date.parse(createdAtIso) : end - TRIAL_DAYS * 24 * 60 * 60 * 1000;
  const now = Date.now();
  const elapsedDays = Math.floor((now - start) / (24 * 60 * 60 * 1000)) + 1;
  return Math.max(1, Math.min(elapsedDays, TRIAL_DAYS));
}

/**
 * Subscribes to users/{uid}/entitlement/current. Polls up to 30s when
 * `confirming` is set (returning from Stripe Checkout) — access is never
 * granted from the redirect URL alone.
 *
 * The client NEVER writes the entitlement doc (a server webhook does).
 * When the doc is absent, the hook DERIVES a trial entitlement from the
 * Firebase Auth account creation time + 3 days (read-only).
 */
export function useEntitlement(options?: { confirming?: boolean }): {
  entitlement: Entitlement;
  loading: boolean;
  /** True while confirming after Checkout redirect (up to 30s). */
  confirming: boolean;
  refresh: () => void;
  /** Effective plan name key for the Profile row. */
  trialActive: boolean;
} {
  const confirmingRequested = options?.confirming === true;
  const [entitlement, setEntitlement] = useState<Entitlement>(NO_ENTITLEMENT);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(confirmingRequested);
  const [tick, setTick] = useState(0);
  const [uid, setUid] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<{ metadata?: { creationTime?: string } } | null>(null);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    const unsubAuth = subscribeToAuthChanges((u) => {
      setUid(u?.uid || null);
      setAuthUser(u ? { metadata: { creationTime: (u as { metadata?: { creationTime?: string } }).metadata?.creationTime } } : null);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    let unsub: Unsubscribe | null = null;
    let pollTimer: number | null = null;
    let pollDeadline = 0;

    if (!uid) {
      setEntitlement(NO_ENTITLEMENT);
      setLoading(false);
      setConfirming(false);
      return;
    }

    setLoading(true);
    const entRef = doc(db, "users", uid, "entitlement", "current");
    unsub = onSnapshot(
      entRef,
      (snap) => {
        const d = snap.data() as Record<string, unknown> | undefined;
        if (!d || typeof d.planId !== "string") {
          // No doc yet: derive the trial from the auth account creation time.
          const trialEnd = deriveTrialEnd(authUser);
          if (trialEnd) {
            const expired = Date.parse(trialEnd) < Date.now();
            setEntitlement({
              planId: "trial",
              status: expired ? "expired" : "trial",
              currentPeriodEnd: trialEnd,
              derivedFromTrial: true,
            });
          } else {
            setEntitlement(NO_ENTITLEMENT);
          }
        } else {
          setEntitlement({
            planId: (d.planId as PlanId) || null,
            status: (d.status as EntitlementStatus) || "none",
            currentPeriodEnd: typeof d.currentPeriodEnd === "string" ? d.currentPeriodEnd : null,
            stripeCustomerId: typeof d.stripeCustomerId === "string" ? d.stripeCustomerId : undefined,
            stripeSubscriptionId: typeof d.stripeSubscriptionId === "string" ? d.stripeSubscriptionId : undefined,
          });
        }
        setLoading(false);
      },
      () => {
        // Rules: owner-read only; a read failure must not block the UI.
        // Fall back to the derived trial so the UI still works offline.
        const trialEnd = deriveTrialEnd(authUser);
        setEntitlement(trialEnd
          ? { planId: "trial", status: Date.parse(trialEnd) < Date.now() ? "expired" : "trial", currentPeriodEnd: trialEnd, derivedFromTrial: true }
          : NO_ENTITLEMENT);
        setLoading(false);
      },
    );

    // Confirming mode: keep waiting up to 30s for the webhook to land.
    if (confirmingRequested) {
      pollDeadline = Date.now() + 30_000;
      pollTimer = window.setInterval(() => {
        if (Date.now() > pollDeadline) {
          setConfirming(false);
          if (pollTimer) window.clearInterval(pollTimer);
        }
      }, 1000);
    }

    return () => {
      unsub?.();
      if (pollTimer) window.clearInterval(pollTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, confirmingRequested, tick]);

  // Stop "confirming" as soon as an active entitlement arrives.
  useEffect(() => {
    if (confirming && entitlement.status === "active" && !loading) {
      setConfirming(false);
    }
  }, [confirming, entitlement.status, loading]);

  const trialActive = useMemo(
    () => entitlement.planId === "trial" && !isEntitlementExpired(entitlement),
    [entitlement],
  );

  return { entitlement, loading, confirming, refresh, trialActive };
}

export { TRIAL_EXPIRY_ENFORCED, TRIAL_DAYS, PLANS };
