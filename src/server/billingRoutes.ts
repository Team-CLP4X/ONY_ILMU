// ============================================================================
// Billing routes: /api/billing/checkout, /api/billing/webhook,
// /api/billing/portal. TEST MODE posture; amounts from server config only;
// Stripe-hosted Checkout only (card data never touches this server).
// ============================================================================
import express, { type Request, type Response } from "express";
import {
  PLANS,
  PLAN_IDS,
  billingMode,
  isKnownPlan,
  isStudentEmail,
  priceIdFor,
  PASS_DURATION_DAYS,
  type PlanId,
} from "./billingConfig.ts";
import { writeEntitlement, readEntitlement } from "./billingEntitlement.ts";
import type { AuthenticatedRequest } from "./authMiddleware.ts";

const APP_BASE_URL = (process.env.APP_BASE_URL || "").replace(/\/$/, "");
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET?.trim() || "";

/** Lazily created Stripe client (sk_test / sk_live from env). */
let stripeClient: import("stripe").Stripe | null = null;
let stripeKeyAtInit: string | null = null;

function getStripe(): import("stripe").Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  // The Stripe constructor must be created asynchronously in ESM; use the
  // async wrapper below.
  return stripeClient;
}

let stripeInitPromise: Promise<import("stripe").Stripe | null> | null = null;

async function ensureStripe(): Promise<import("stripe").Stripe | null> {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  if (stripeClient && stripeKeyAtInit === key) return stripeClient;
  if (!stripeInitPromise || stripeKeyAtInit !== key) {
    stripeInitPromise = import("stripe").then((mod) => {
      const Stripe = mod.default;
      stripeClient = new Stripe(key);
      stripeKeyAtInit = key;
      return stripeClient;
    }).catch(() => null);
  }
  await stripeInitPromise;
  return stripeClient;
}

export function billingHealth(): "off" | "test" | "live" {
  return billingMode(process.env.STRIPE_SECRET_KEY);
}

function billingConfigured(): boolean {
  return billingHealth() !== "off";
}

/** Live keys are refused for this test-mode demo unless explicitly allowed. */
function liveBillingBlocked(): boolean {
  return billingHealth() === "live" && process.env.ALLOW_LIVE_BILLING !== "true";
}

async function getAsyncStripe(): Promise<import("stripe").Stripe | null> {
  return ensureStripe();
}

// ---------------------------------------------------------------------------
// POST /api/billing/checkout  { planId }
// ---------------------------------------------------------------------------
export async function handleCheckout(req: AuthenticatedRequest, res: Response): Promise<void> {
  res.setHeader("Cache-Control", "no-store");
  const stripe = await getAsyncStripe();
  if (!billingConfigured() || !stripe) {
    res.status(503).json({ error: "BILLING_NOT_CONFIGURED" });
    return;
  }
  if (liveBillingBlocked()) {
    res.status(403).json({ error: "LIVE_BILLING_DISABLED" });
    return;
  }
  if (!req.user?.uid) {
    res.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }

  const body = req.body as { planId?: unknown } | undefined;
  const planId = body?.planId;
  if (!isKnownPlan(planId)) {
    res.status(400).json({ error: "UNKNOWN_PLAN" });
    return;
  }
  const plan: PlanId = planId;

  // Server-side re-check of student eligibility from the VERIFIED token email.
  if (PLANS[plan].studentOnly && !isStudentEmail(req.user.email)) {
    res.status(403).json({ error: "STUDENT_EMAIL_REQUIRED" });
    return;
  }

  // Client-supplied amounts are ignored by design: price/amount come from
  // server config (price ID from env or inline price_data) only.
  const cfg = PLANS[plan];
  const priceId = priceIdFor(plan);
  const lineItem: Record<string, unknown> = priceId
    ? { price: priceId, quantity: 1 }
    : {
        quantity: 1,
        price_data: {
          currency: cfg.currency,
          unit_amount: cfg.amountSen,
          product_data: { name: `ONY ${cfg.name}` },
          ...(cfg.mode === "subscription" ? { recurring: { interval: "month" as const } } : {}),
        },
      };

  try {
    const session = await stripe.checkout.sessions.create({
      mode: cfg.mode,
      line_items: [lineItem],
      // FPX does not support recurring payments or subscription mode.
      payment_method_types: cfg.paymentMethodTypes,
      customer_email: req.user.email,
      client_reference_id: req.user.uid,
      metadata: { uid: req.user.uid, planId: plan },
      ...(cfg.mode === "subscription" ? { subscription_data: { metadata: { uid: req.user.uid, planId: plan } } } : {}),
      success_url: `${APP_BASE_URL}/?billing=success&plan=${plan}`,
      cancel_url: `${APP_BASE_URL}/?billing=cancel`,
    } as never);
    res.json({ url: session.url });
  } catch (err) {
    // One line, no secrets, no card data.
    console.warn(`[ONY Billing] checkout session create failed: ${err instanceof Error ? err.message.slice(0, 120) : "unknown"}`);
    res.status(502).json({ error: "CHECKOUT_FAILED" });
  }
}

// ---------------------------------------------------------------------------
// POST /api/billing/webhook  (express.raw applied on this route only)
// ---------------------------------------------------------------------------
interface WebhookEventRecord {
  id: string;
  firstSeen: number;
}

const processedEvents = new Map<string, WebhookEventRecord>();
const EVENT_TTL_MS = 24 * 60 * 60 * 1000;

function pruneEvents(now: number): void {
  for (const [id, rec] of processedEvents) {
    if (now - rec.firstSeen > EVENT_TTL_MS) processedEvents.delete(id);
  }
}

/** Returns true when this event id was already processed (idempotency). */
export function alreadyProcessed(eventId: string): boolean {
  const now = Date.now();
  pruneEvents(now);
  if (processedEvents.has(eventId)) return true;
  processedEvents.set(eventId, { id: eventId, firstSeen: now });
  return false;
}

function periodEndFrom(subscription: Record<string, unknown> | undefined, fallbackMs: number): string {
  const end = subscription?.["current_period_end"];
  if (typeof end === "number") {
    return new Date(end * 1000).toISOString();
  }
  return new Date(fallbackMs).toISOString();
}

export async function handleWebhook(req: Request, res: Response): Promise<void> {
  const stripe = await getAsyncStripe();
  if (!stripe || !STRIPE_WEBHOOK_SECRET) {
    res.status(503).json({ error: "BILLING_NOT_CONFIGURED" });
    return;
  }

  let event: import("stripe").Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body as Buffer, req.headers["stripe-signature"] as string, STRIPE_WEBHOOK_SECRET);
  } catch {
    // One line: no payload contents logged.
    console.warn("[ONY Billing] webhook signature verification failed");
    res.status(400).json({ error: "INVALID_SIGNATURE" });
    return;
  }

  // Idempotent by event id.
  if (alreadyProcessed(event.id)) {
    res.json({ received: true, duplicate: true });
    return;
  }

  const uidFrom = (md: Record<string, string> | undefined): string | null => {
    const uid = md?.uid;
    return typeof uid === "string" && uid.trim() ? uid.trim() : null;
  };

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as import("stripe").Stripe.Checkout.Session;
        const sessionMeta = (session.metadata ?? {}) as unknown as Record<string, string>;
        const uid = uidFrom(sessionMeta) || session.client_reference_id || null;
        const planId = sessionMeta.planId;
        if (!uid || !isKnownPlan(planId)) {
          console.warn(`[ONY Billing] checkout.session.completed without usable uid/planId (event ${event.id})`);
          break;
        }
        const cfg = PLANS[planId];
        const paymentMs = Date.now();
        const isOneTime = cfg.mode === "payment";
        await writeEntitlement(uid, {
          planId,
          status: "active",
          currentPeriodEnd: isOneTime
            ? new Date(paymentMs + PASS_DURATION_DAYS * 24 * 60 * 60 * 1000).toISOString()
            : periodEndFrom(
                typeof session.subscription === "string"
                  ? ((await stripe.subscriptions.retrieve(session.subscription)) as unknown as Record<string, unknown>)
                  : undefined,
                paymentMs,
              ),
          stripeCustomerId: typeof session.customer === "string" ? session.customer : session.customer?.id,
          ...(session.subscription ? { stripeSubscriptionId: typeof session.subscription === "string" ? session.subscription : session.subscription.id } : {}),
          updatedAt: new Date().toISOString(),
        });
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as import("stripe").Stripe.Subscription & { current_period_end?: number };
        const meta = (sub.metadata ?? {}) as unknown as Record<string, string>;
        const uid = uidFrom(meta) || null;
        if (!uid) break;
        const status =
          sub.status === "active" || sub.status === "trialing"
            ? "active"
            : sub.status === "past_due" || sub.status === "unpaid"
              ? "past_due"
              : "canceled";
        await writeEntitlement(uid, {
          planId: meta.planId || "plus",
          status,
          currentPeriodEnd: periodEndFrom(sub as unknown as Record<string, unknown>, Date.now()),
          stripeCustomerId: typeof sub.customer === "string" ? sub.customer : (sub.customer as unknown as { id?: string })?.id,
          stripeSubscriptionId: sub.id,
          updatedAt: new Date().toISOString(),
        });
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as import("stripe").Stripe.Subscription;
        const meta2 = (sub.metadata || {}) as Record<string, string>;
        const uid = uidFrom(meta2) || null;
        if (!uid) break;
        await writeEntitlement(uid, {
          planId: meta2.planId || "plus",
          status: "canceled",
          currentPeriodEnd: periodEndFrom(sub as unknown as Record<string, unknown>, Date.now()),
          stripeCustomerId: typeof sub.customer === "string" ? sub.customer : sub.customer?.id,
          stripeSubscriptionId: sub.id,
          updatedAt: new Date().toISOString(),
        });
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as import("stripe").Stripe.Invoice & { subscription?: string | { metadata?: Record<string, string> } };
        // metadata.uid may live on the subscription; retrieve it when needed.
        let uid: string | null = null;
        let planId: string | null = null;
        const subId = typeof invoice.subscription === "string" ? invoice.subscription : undefined;
        if (subId) {
          const sub = (await stripe.subscriptions.retrieve(subId)) as unknown as { metadata?: Record<string, string> | null; customer?: string | { id?: string } };
          const subMeta = (sub.metadata || {}) as Record<string, string>;
          uid = uidFrom(subMeta) || null;
          planId = subMeta.planId || null;
          await writeEntitlement(uid || "", {
            planId: planId || "plus",
            status: "past_due",
            currentPeriodEnd: new Date(Date.now()).toISOString(),
            stripeCustomerId: typeof sub.customer === "string" ? sub.customer : sub.customer?.id,
            stripeSubscriptionId: subId,
            updatedAt: new Date().toISOString(),
          });
        } else if (invoice.metadata && uidFrom(invoice.metadata as unknown as Record<string, string>)) {
          uid = uidFrom(invoice.metadata as unknown as Record<string, string>);
          await writeEntitlement(uid || "", {
            planId: planId || "pass3",
            status: "past_due",
            currentPeriodEnd: new Date(Date.now()).toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
        break;
      }

      default:
        // Unhandled event types are acknowledged (never logged with payload).
        break;
    }
    res.json({ received: true });
  } catch (err) {
    console.warn(`[ONY Billing] webhook handler error: ${err instanceof Error ? err.message.slice(0, 120) : "unknown"}`);
    res.status(500).json({ error: "WEBHOOK_HANDLER_ERROR" });
  }
}

// ---------------------------------------------------------------------------
// POST /api/billing/portal — Stripe Billing Portal for the user's customer.
// ---------------------------------------------------------------------------
export async function handlePortal(req: AuthenticatedRequest, res: Response): Promise<void> {
  res.setHeader("Cache-Control", "no-store");
  const stripe = await getAsyncStripe();
  if (!billingConfigured() || !stripe) {
    res.status(503).json({ error: "BILLING_NOT_CONFIGURED" });
    return;
  }
  if (liveBillingBlocked()) {
    res.status(403).json({ error: "LIVE_BILLING_DISABLED" });
    return;
  }
  if (!req.user?.uid) {
    res.status(401).json({ error: "UNAUTHORIZED" });
    return;
  }
  const ent = await readEntitlement(req.user.uid);
  const customerId = ent?.stripeCustomerId;
  if (!customerId) {
    res.status(404).json({ error: "NO_BILLING_CUSTOMER" });
    return;
  }
  try {
    const portal = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${APP_BASE_URL}/?billing=portal`,
    });
    res.json({ url: portal.url });
  } catch (err) {
    console.warn(`[ONY Billing] portal session create failed: ${err instanceof Error ? err.message.slice(0, 120) : "unknown"}`);
    res.status(502).json({ error: "PORTAL_FAILED" });
  }
}

// Test helper: reset idempotency memory between unit tests.
export function resetWebhookEventsForTests(): void {
  processedEvents.clear();
}

export const __billingInternals = { PLAN_IDS };
