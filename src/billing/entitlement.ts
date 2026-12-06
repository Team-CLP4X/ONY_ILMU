// ============================================================================
// Billing: client-side plans config (display data only — amounts are
// server-side truth in src/server/billingConfig.ts) and the entitlement hook.
//
// Policy: crisis resources and universal features are free and are NEVER
// checked against entitlement — canUse() is only for optional extras.
// ============================================================================

import { useCallback, useEffect, useState } from "react";
import { db } from "../firebase/config";
import { subscribeToAuthChanges } from "../firebase/auth";
import { doc, onSnapshot, type Unsubscribe } from "firebase/firestore";

/** Mirror of the server whitelist (src/server/billingConfig.ts). */
export type PlanId = "pass3" | "student" | "plus";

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

export const CLIENT_PLANS: ClientPlan[] = [
  {
    id: "pass3",
    name: { en: "3-Day Pass", bm: "Pas 3 Hari", zh: "3 天通行证" },
    priceLabel: "RM 9",
    duration: {
      en: "Valid for 3 days from payment. No renewal.",
      bm: "Sah 3 hari dari pembayaran. Tiada pembaharuan.",
      zh: "自付款起 3 天有效，不自动续费。",
    },
    oneTime: true,
    studentOnly: false,
    features: {
      en: ["3 days of ONY Plus features", "One-time payment, no renewal"],
      bm: ["3 hari ciri ONY Plus", "Bayaran sekali, tiada pembaharuan"],
      zh: ["3 天 ONY Plus 功能", "一次性付款，不自动续费"],
    },
  },
  {
    id: "student",
    name: { en: "Student Monthly", bm: "Pelajar Bulanan", zh: "学生月度" },
    priceLabel: "RM 15 / month",
    duration: {
      en: "Renews monthly. Cancel anytime in Manage subscription.",
      bm: "Pembaharuan bulanan. Batalkan bila-bila masa dalam Urusan Langganan.",
      zh: "每月自动续费。可随时在“管理订阅”中取消。",
    },
    oneTime: false,
    studentOnly: true,
    features: {
      en: ["Everything in ONY Plus", "Student price (verified .edu email)"],
      bm: ["Semua ciri ONY Plus", "Harga pelajar (email .edu disahkan)"],
      zh: ["包含 ONY Plus 全部功能", "学生价（需验证 .edu 邮箱）"],
    },
  },
  {
    id: "plus",
    name: { en: "ONY Plus Monthly", bm: "ONY Plus Bulanan", zh: "ONY Plus 月度" },
    priceLabel: "RM 25 / month",
    duration: {
      en: "Renews monthly. Cancel anytime in Manage subscription.",
      bm: "Pembaharuan bulanan. Batalkan bila-bila masa dalam Urusan Langganan.",
      zh: "每月自动续费。可随时在“管理订阅”中取消。",
    },
    oneTime: false,
    studentOnly: false,
    features: {
      en: ["Extended companion conversations", "Priority community highlights"],
      bm: ["Perbualan teman dilanjutkan", "Sorotan komuniti keutamaan"],
      zh: ["更丰富的陪伴对话", "社区动态优先展示"],
    },
  },
];

export type EntitlementStatus = "active" | "past_due" | "canceled" | "expired" | "none";

export interface Entitlement {
  planId: PlanId | null;
  status: EntitlementStatus;
  /** ISO date; treated as expired when in the past. */
  currentPeriodEnd: string | null;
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

/** True only for optional extras — never used for crisis or universal features. */
export function canUse(ent: Entitlement | null, feature: "plusExtras"): boolean {
  if (feature !== "plusExtras") return false;
  const status = effectiveStatus(ent);
  return status === "active";
}

/**
 * Subscribes to users/{uid}/entitlement/current. Polls up to 30s when
 * `confirming` is set (returning from Stripe Checkout) — access is never
 * granted from the redirect URL alone.
 */
export function useEntitlement(options?: { confirming?: boolean }): {
  entitlement: Entitlement;
  loading: boolean;
  /** True while confirming after Checkout redirect (up to 30s). */
  confirming: boolean;
  refresh: () => void;
} {
  const confirmingRequested = options?.confirming === true;
  const [entitlement, setEntitlement] = useState<Entitlement>(NO_ENTITLEMENT);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(confirmingRequested);
  const [tick, setTick] = useState(0);
  const [uid, setUid] = useState<string | null>(null);

  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    const unsubAuth = subscribeToAuthChanges((u) => setUid(u?.uid || null));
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
          setEntitlement(NO_ENTITLEMENT);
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
        setEntitlement(NO_ENTITLEMENT);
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
  }, [uid, confirmingRequested, tick]);

  // Stop "confirming" as soon as an active entitlement arrives.
  useEffect(() => {
    if (confirming && entitlement.status === "active" && !loading) {
      setConfirming(false);
    }
  }, [confirming, entitlement.status, loading]);

  return { entitlement, loading, confirming, refresh };
}
