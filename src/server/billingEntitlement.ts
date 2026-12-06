// ============================================================================
// Billing: Stripe Checkout, Billing Portal and webhook -> entitlement write.
//
// TEST MODE posture: an sk_live key refuses checkout unless
// ALLOW_LIVE_BILLING=true. Card data never touches this code or the
// database — Stripe-hosted Checkout only. No secrets or full webhook
// payloads are ever logged (one-line warnings, event IDs only).
// ============================================================================

import type { App } from "firebase-admin/app";

let adminApp: App | null = null;
let adminInitWarned = false;

/** Admin app via GOOGLE_APPLICATION_CREDENTIALS_JSON (same mechanism as the VoucherMatcher). */
export async function getBillingAdminApp(): Promise<App | null> {
  if (adminApp) return adminApp;
  const credJson = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON?.trim();
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT;
  if (!credJson || !projectId) {
    if (!adminInitWarned) {
      adminInitWarned = true;
      console.warn("[ONY Billing] Admin Firestore unavailable — set GOOGLE_APPLICATION_CREDENTIALS_JSON and FIREBASE_PROJECT_ID.");
    }
    return null;
  }
  try {
    const { initializeApp, getApps, cert } = await import("firebase-admin/app");
    const existing = getApps().find((a) => a.name === "ony-billing");
    if (existing) {
      adminApp = existing;
      return adminApp;
    }
    adminApp = initializeApp({ credential: cert(JSON.parse(credJson)), projectId }, "ony-billing");
    return adminApp;
  } catch {
    if (!adminInitWarned) {
      adminInitWarned = true;
      console.warn("[ONY Billing] GOOGLE_APPLICATION_CREDENTIALS_JSON is set but invalid — entitlement writes disabled.");
    }
    return null;
  }
}

export interface EntitlementWrite {
  planId: string;
  status: "active" | "past_due" | "canceled" | "expired";
  currentPeriodEnd: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  updatedAt: string;
}

/**
 * Writes users/{uid}/entitlement/current via firebase-admin Firestore.
 * Admin SDK bypasses security rules; clients have owner-read only and can
 * never write this document (see docs/RULES_PROPOSAL_COMMUNITY.md).
 */
export async function writeEntitlement(uid: string, ent: EntitlementWrite): Promise<void> {
  const app = await getBillingAdminApp();
  if (!app) {
    const err = new Error("BILLING_ADMIN_UNAVAILABLE");
    throw err;
  }
  const { getFirestore } = await import("firebase-admin/firestore");
  const db = getFirestore(app);
  await db
    .collection("users")
    .doc(uid)
    .collection("entitlement")
    .doc("current")
    .set({ ...ent, updatedAt: ent.updatedAt }, { merge: true });
}

/** Reads the current entitlement (used by the portal route). */
export async function readEntitlement(
  uid: string,
): Promise<{ planId?: string; status?: string; stripeCustomerId?: string; stripeSubscriptionId?: string; currentPeriodEnd?: string } | null> {
  const app = await getBillingAdminApp();
  if (!app) return null;
  const { getFirestore } = await import("firebase-admin/firestore");
  const db = getFirestore(app);
  const snap = await db.collection("users").doc(uid).collection("entitlement").doc("current").get();
  if (!snap.exists) return null;
  return snap.data() as Record<string, string>;
}
