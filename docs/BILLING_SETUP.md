# BILLING SETUP — Stripe Checkout (TEST MODE ONLY)

ONY uses Stripe Checkout (hosted payment page) so card details never touch
ONY's code or database. This guide is for the test-mode demo build. It has
been verified with the in-app mock build (`pnpm build:mock`) and unit tests;
**real Stripe calls could not be verified without your keys** — see the note
at the end.

## 1. Create the Stripe account (Malaysia)

1. Go to <https://dashboard.stripe.com/register> and create an account.
   Country: **Malaysia**.
2. Skip business verification for now — Test mode works without it.
3. Confirm you are in **Test mode** (toggle at the top of the dashboard).
   Stay in Test mode for the whole demo.

## 2. Copy the test secret key

1. Dashboard → **Developers → API keys**.
2. Copy the **Secret key** (`sk_test_…`). Never commit it or paste it into
   chat.
3. This value becomes the Vercel env var `STRIPE_SECRET_KEY`.

## 3. Create the webhook endpoint

1. Dashboard → **Developers → Webhooks → Add endpoint**.
2. Endpoint URL: `https://<my-domain>/api/billing/webhook`
3. Select these four events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. Click **Add endpoint**, then **Reveal** the **Signing secret**
   (`whsec_…`).
5. This value becomes the Vercel env var `STRIPE_WEBHOOK_SECRET`.

## 4. Enable the Billing portal

1. Dashboard → **Settings → Billing → Customer portal** (in Test mode).
2. Activate the portal test link. Default settings are fine (allow
   cancellation, allow payment method update).

## 5. Enable FPX

1. Dashboard → **Settings → Payment methods** (Test mode).
2. Enable **FPX** (Online Banking). FPX appears only on the one-time
   3-day pass checkout — FPX does not support recurring payments or
   subscription mode, so student/plus checkouts offer card only.

## 6. Optional: fixed recurring price IDs

The server can use inline `price_data` (nothing to create) or fixed price
IDs. To use price IDs:

1. Dashboard → **Products → Add product** → "ONY Student Monthly",
   recurring monthly, MYR 15.00. Copy the **price ID** (`price_…`).
2. Same for "ONY Plus Monthly", MYR 25.00.

## 7. Vercel environment variable NAMES (values come from you)

Add these in Vercel → Project → Settings → Environment Variables. Never
paste the values into chat, the repo, or a screenshot.

| Name | Value from | Required |
|---|---|---|
| `STRIPE_SECRET_KEY` | Dashboard → Developers → API keys (sk_test_…) | yes |
| `STRIPE_WEBHOOK_SECRET` | Webhook endpoint signing secret (whsec_…) | yes |
| `APP_BASE_URL` | Your deployed app URL, e.g. `https://ony-app.vercel.app` | yes |
| `GOOGLE_APPLICATION_CREDENTIALS_JSON` | Full service-account JSON (same credential the VoucherMatcher uses) | yes |
| `FIREBASE_PROJECT_ID` | Your Firebase project id (fallback: projectId in firebase-applet-config.json) | recommended |
| `STRIPE_PRICE_STUDENT` | price_… for Student Monthly | optional |
| `STRIPE_PRICE_PLUS` | price_… for ONY Plus Monthly | optional |
| `ALLOW_LIVE_BILLING` | `true` only if you deliberately enable sk_live (off by default) | no |

After adding them, **redeploy** so the server picks them up.

## 8. Test locally with the Stripe CLI

```bash
# 1. Install: https://stripe.com/docs/stripe-cli
stripe login

# 2. Forward webhook events to your local server (dev server on :3000)
stripe listen --forward-to localhost:3000/api/billing/webhook
# It prints a temporary whsec_… — use it as STRIPE_WEBHOOK_SECRET locally.

# 3. Trigger the four events
stripe trigger checkout.session.completed
stripe trigger customer.subscription.updated
stripe trigger customer.subscription.deleted
stripe trigger invoice.payment_failed

# 4. Or do a real checkout: run the app, go to Profile → Subscription,
#    Choose plan, pay with a test card below, and watch `stripe listen`
#    print the events as they arrive.
```

## 9. Test cards

| Card | Result |
|---|---|
| `4242 4242 4242 4242` | Succeeds |
| `4000 0025 0000 3155` | Requires 3DS, then succeeds |
| `4000 0000 0000 9995` | Declined (insufficient funds) |
| Any future expiry, any CVC, any postal code | — |

FPX in test mode shows a mock bank-selection page that can succeed or
fail deliberately.

## 10. What the webhook writes

`checkout.session.completed` → `users/{uid}/entitlement/current`:

- pass3 (one-time): `{planId: "pass3", status: "active", currentPeriodEnd:
  <payment time + 3 days>, stripeCustomerId, updatedAt}`
- student/plus: `{planId, status: "active", currentPeriodEnd:
  <subscription current_period_end>, stripeCustomerId, stripeSubscriptionId,
  updatedAt}`

`customer.subscription.updated` → same doc, status mirrors
`active | past_due | canceled`. `customer.subscription.deleted` → status
`canceled`. `invoice.payment_failed` → status `past_due`.

Webhook handling is idempotent by event id (24-hour TTL). Replays return
`{received: true, duplicate: true}` without double-writing.

## 11. Verified vs not verified

Verified with automated tests (`tests/billing.test.ts`, 32 assertions) and
the mock-mode Playwright run: plan whitelist, per-plan mode and payment
methods, MYR sen amounts from server config, student eligibility rules,
billingMode derivation, unauthenticated rejections, webhook signature
requirement, event-id idempotency, entitlement expiry contract,
BILLING_NOT_CONFIGURED path, production bundle purity.

**Not verified**: real Stripe Checkout sessions, real webhook deliveries,
and the Billing Portal require your `sk_test` key and a deployed
`APP_BASE_URL` — run through section 8 once after adding the env vars.
