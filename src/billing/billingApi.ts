// ============================================================================
// Billing: client API helpers — Checkout redirect, Billing Portal, health.
// All calls go to the same-origin /api/billing/* routes with a Firebase ID
// token. Amounts are never sent to the server.
// ============================================================================

import { getCurrentIdToken } from "../firebase/auth";

export type BillingMode = "off" | "test" | "live";

let cachedMode: BillingMode | null = null;

/** Reads /api/health once for billingMode (off/test/live). */
export async function fetchBillingMode(): Promise<BillingMode> {
  if (cachedMode) return cachedMode;
  try {
    const res = await fetch("/api/health", { headers: { Accept: "application/json" } });
    if (res.ok) {
      const data = (await res.json()) as { billingMode?: BillingMode };
      cachedMode = data.billingMode === "test" || data.billingMode === "live" ? data.billingMode : "off";
      return cachedMode;
    }
  } catch {
    // offline / not deployed
  }
  cachedMode = "off";
  return cachedMode;
}

export interface CheckoutResponse {
  url?: string;
  error?: string;
}

/** Starts Stripe Checkout for a plan. Returns {url} or {error}. */
export async function startCheckout(planId: string): Promise<CheckoutResponse> {
  console.log("[BILLING-DBG] startCheckout", planId);
  const idToken = await getCurrentIdToken().catch((e: unknown) => {
    console.log("[BILLING-DBG] token err", String(e).slice(0, 120));
    return null;
  });
  if (!idToken) return { error: "UNAUTHORIZED" };
  console.log("[BILLING-DBG] fetching checkout, token:", idToken ? "yes" : "null");
  const res = await fetch("/api/billing/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
    body: JSON.stringify({ planId }),
  });
  if (res.status === 503) return { error: "BILLING_NOT_CONFIGURED" };
  if (res.status === 403) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    return { error: data.error === "STUDENT_EMAIL_REQUIRED" ? "STUDENT_EMAIL_REQUIRED" : "LIVE_BILLING_DISABLED" };
  }
  if (res.status === 400) return { error: "UNKNOWN_PLAN" };
  if (res.status === 401) return { error: "UNAUTHORIZED" };
  if (!res.ok) return { error: "CHECKOUT_FAILED" };
  return (await res.json()) as CheckoutResponse;
}

/** Opens the Stripe Billing Portal for the signed-in user. */
export async function openBillingPortal(): Promise<CheckoutResponse> {
  const idToken = await getCurrentIdToken().catch(() => null);
  if (!idToken) return { error: "UNAUTHORIZED" };
  const res = await fetch("/api/billing/portal", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
  });
  if (res.status === 503) return { error: "BILLING_NOT_CONFIGURED" };
  if (res.status === 404) return { error: "NO_BILLING_CUSTOMER" };
  if (!res.ok) return { error: "PORTAL_FAILED" };
  return (await res.json()) as CheckoutResponse;
}

/** True when the URL query shows we returned from Checkout. */
export function cameFromCheckoutRedirect(): "success" | "cancel" | null {
  const params = new URLSearchParams(window.location.search);
  const billing = params.get("billing");
  if (billing === "success") return "success";
  if (billing === "cancel") return "cancel";
  return null;
}
