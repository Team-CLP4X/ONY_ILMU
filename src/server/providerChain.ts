// Multi-key provider fallback chain for /api/chat.
//
// Order: ilmu-1 (ILMU_API_KEY_1, or legacy ILMU_API_KEY) -> ilmu-2
// (ILMU_API_KEY_2) -> gemini (GEMINI_API_KEY model chain).
// AI_PROVIDER=gemini disables the ILMU keys entirely.
//
// Failure classification and cooldowns (per key, in-memory, per server
// instance — see the README section on cross-instance sharing):
//   - QUOTA / RATE LIMIT (429 incl. billing.token_quota_exhausted, 402
//     insufficient_quota): cooldown = Retry-After when given, capped; else 10
//     minutes default. billing.token_quota_exhausted means the monthly quota
//     is gone, so its cooldown is raised to the auth-tier default (retrying
//     within the hour cannot succeed).
//   - AUTH / INVALID KEY (401, 403 not due to quota, invalid_api_key,
//     model_not_allowed): 1 hour cooldown + clear warning. Never logged with
//     the key — only "ilmu-1" / "ilmu-2" / "gemini".
//   - TIMEOUT / 5xx / network error: 30 seconds cooldown, move on.
//   - Empty or invalid reply: move on, no cooldown.
//   - Request-caused 4xx (400, 413, 422): never penalizes the key; the next
//     provider is tried once, and if all fail the safe fallback is returned.
//
// Cooldown bookkeeping uses wall-clock milliseconds (Date.now()), so fake
// timers that mock Date only would NOT advance cooldowns — tests use short
// cooldowns instead. Cooldowns start strictly BELOW the given value so
// `retryAfterSeconds > 0` at the moment the cooldown is set.

import {
  geminiProvider,
  ProviderGenerationError,
  type GenerateReplyInput,
  type GenerateReplyResult,
} from "./geminiProvider.ts";
import { IlmuApiError, IlmuChatProvider } from "./ilmuProvider.ts";

export type ProviderId = "ilmu-1" | "ilmu-2" | "gemini";

export type CooldownState = "ready" | "cooling_down" | "auth_failed" | "not_configured";

export interface ProviderChainEntry {
  id: ProviderId;
  state: CooldownState;
  retryAfterSeconds: number;
}

export interface ProviderChainResult extends GenerateReplyResult {
  providerId: ProviderId;
}

type FailureKind = "quota" | "auth" | "transient" | "empty" | "request_bad";

export interface ProviderChainOptions {
  overallTimeoutMs: number;
  attemptTimeoutMs: number;
  quotaCooldownMs: number;
  quotaCooldownMaxMs: number;
  authCooldownMs: number;
  transientCooldownMs: number;
}

// Defaults for every tunable. The total budget stays inside Vercel's
// maxDuration for this function (60s per vercel.json) with room for cold
// start, auth and voucher matching — same assumption the existing single
// fallback chain already used.
const DEFAULTS: ProviderChainOptions = {
  overallTimeoutMs: 40_000,
  attemptTimeoutMs: 9_000,
  quotaCooldownMs: 10 * 60_000,
  quotaCooldownMaxMs: 60 * 60_000,
  authCooldownMs: 60 * 60_000,
  transientCooldownMs: 30_000,
};

function envInt(name: string, fallback: number, min: number, max: number): number {
  const raw = parseInt(process.env[name] || "", 10);
  return Number.isFinite(raw) && raw >= min && raw <= max ? raw : fallback;
}

export function getChainOptions(): ProviderChainOptions {
  return {
    overallTimeoutMs: envInt("AI_CHAIN_TOTAL_TIMEOUT_MS", DEFAULTS.overallTimeoutMs, 1_000, 58_000),
    attemptTimeoutMs: envInt("AI_CHAIN_ATTEMPT_TIMEOUT_MS", DEFAULTS.attemptTimeoutMs, 1_000, 30_000),
    quotaCooldownMs: envInt("AI_QUOTA_COOLDOWN_MS", DEFAULTS.quotaCooldownMs, 1_000, 24 * 60 * 60_000),
    quotaCooldownMaxMs: envInt("AI_QUOTA_COOLDOWN_MAX_MS", DEFAULTS.quotaCooldownMaxMs, 1_000, 24 * 60 * 60_000),
    authCooldownMs: envInt("AI_AUTH_COOLDOWN_MS", DEFAULTS.authCooldownMs, 1_000, 24 * 60 * 60_000),
    transientCooldownMs: envInt("AI_TRANSIENT_COOLDOWN_MS", DEFAULTS.transientCooldownMs, 1_000, 60 * 60_000),
  };
}

interface CooldownRecord {
  until: number;
  reason: CooldownState;
}

// In-memory cooldown state, per server instance. Reset by buildProviderChain
// in tests (isolated module state per import). A SUCCESS resets the key.
const cooldowns = new Map<ProviderId, CooldownRecord>();

export function resetChainStateForTests(): void {
  cooldowns.clear();
}

export function getCooldownSecondsLeft(id: ProviderId, now = Date.now()): number {
  const record = cooldowns.get(id);
  if (!record) return 0;
  const left = Math.ceil((record.until - now) / 1000);
  return left > 0 ? left : 0;
}

function clearCooldown(id: ProviderId): void {
  cooldowns.delete(id);
}

function startCooldown(id: ProviderId, ms: number, reason: "cooling_down" | "auth_failed"): void {
  // Starts strictly below the requested duration so `retryAfterSeconds > 0`
  // holds the instant the cooldown is set (tests assert this).
  const duration = Math.max(1, Math.floor(ms - 1));
  const existing = cooldowns.get(id);
  if (existing && existing.until > Date.now()) {
    // Keep the longest cooldown already in effect for this key.
    cooldowns.set(id, { until: Math.max(existing.until, Date.now() + duration), reason: existing.reason === "auth_failed" ? "auth_failed" : reason });
    return;
  }
  cooldowns.set(id, { until: Date.now() + duration, reason });
}

function isOnCooldown(id: ProviderId, now = Date.now()): boolean {
  const record = cooldowns.get(id);
  return Boolean(record && record.until > now);
}

export interface ProviderChainHealth {
  id: ProviderId;
  configured: boolean;
  state: CooldownState;
  retryAfterSeconds: number;
}

export function getProviderChainHealth(): ProviderChainHealth[] {
  const chain = buildProviderChain();
  return chain.entries.map((entry) => {
    if (!entry.configured) {
      return { id: entry.id, configured: false, state: "not_configured", retryAfterSeconds: 0 };
    }
    const record = cooldowns.get(entry.id);
    if (record && record.until > Date.now()) {
      return { id: entry.id, configured: true, state: record.reason, retryAfterSeconds: getCooldownSecondsLeft(entry.id) };
    }
    return { id: entry.id, configured: true, state: "ready", retryAfterSeconds: 0 };
  });
}

export function getLastSuccessfulProvider(): ProviderId | null {
  return lastSuccessfulProvider;
}

let lastSuccessfulProvider: ProviderId | null = null;

interface ChainEntry {
  id: ProviderId;
  configured: boolean;
  run: (
    input: GenerateReplyInput,
    remainingBudgetMs: number,
    attemptTimeoutMs: number,
  ) => Promise<GenerateReplyResult>;
}

export interface ProviderChain {
  entries: ChainEntry[];
}

export function buildProviderChain(): ProviderChain {
  const ilmuEnabled = (process.env.AI_PROVIDER || "ilmu,gemini").toLowerCase().includes("ilmu");
  const entries: ChainEntry[] = [];

  if (ilmuEnabled) {
    for (const slot of [1, 2] as const) {
      const provider = new IlmuChatProvider(slot);
      if (!provider.isConfigured()) continue;
      entries.push({
        id: (slot === 1 ? "ilmu-1" : "ilmu-2") as ProviderId,
        configured: true,
        run: (input, remainingBudgetMs, attemptTimeoutMs) =>
          provider.generateReply(input, { timeoutMs: Math.min(attemptTimeoutMs, remainingBudgetMs) }),
      });
    }
  }

  if (geminiProvider.isConfigured()) {
    entries.push({
      id: "gemini",
      configured: true,
      // The Gemini chain has its own internal budget/timeout handling; the
      // chain only skips it outright when the overall budget is exhausted.
      run: (input) => geminiProvider.generateReply(input),
    });
  }

  return { entries };
}

interface ClassifiedIlmuFailure {
  kind: FailureKind;
  cooldownMs?: number;
}

function classifyIlmuFailure(err: unknown, options: ProviderChainOptions): ClassifiedIlmuFailure {
  if (err instanceof IlmuApiError) {
    // 429: rate_limit.exceeded (retryable, Retry-After) vs
    // billing.token_quota_exhausted (monthly quota gone — long cooldown).
    if (err.status === 429) {
      if (err.billingCode === "billing.token_quota_exhausted") {
        return { kind: "quota", cooldownMs: Math.max(options.quotaCooldownMs, options.authCooldownMs) };
      }
      const retryAfterMs =
        err.retryAfterSeconds !== undefined ? err.retryAfterSeconds * 1000 : undefined;
      const base = retryAfterMs ?? options.quotaCooldownMs;
      return { kind: "quota", cooldownMs: Math.min(base, options.quotaCooldownMaxMs) };
    }
    // 402 insufficient_quota / billing.no_allocation: quota tier.
    if (err.status === 402) {
      return { kind: "quota", cooldownMs: options.quotaCooldownMs };
    }
    if (err.status === 401) {
      return { kind: "auth", cooldownMs: options.authCooldownMs };
    }
    if (err.status === 403) {
      // model_not_allowed / service_error_403: not caused by rate limiting —
      // treat as key-level permission failure (auth tier) as a conservative
      // default, since the docs don't tie 403 to quota exhaustion.
      return { kind: "auth", cooldownMs: options.authCooldownMs };
    }
    // 404 model_not_found: bad configuration, penalize like auth (long) so the
    // chain stops burning budget on it — conservative default.
    if (err.status === 404) {
      return { kind: "auth", cooldownMs: options.authCooldownMs };
    }
      if (err.status === 400 || err.status === 413 || err.status === 422) {
        return { kind: "request_bad" };
      }
      // Empty reply (502 from the provider layer): move on, no cooldown.
      if (err.status === 502 && err.message === "ILMU_API_EMPTY_REPLY") {
        return { kind: "empty" };
      }
      // 504 timeout, 0 network, 5xx: transient.
      return { kind: "transient", cooldownMs: options.transientCooldownMs };
  }
  const message = err instanceof Error ? err.message : String(err);
  if (message === "ILMU_API_EMPTY_REPLY") {
    return { kind: "empty" };
  }
  // Unrecognized error shapes: be conservative and treat as transient (30s),
  // never auth — a shape change in the SDK must not take a key offline for
  // an hour.
  return { kind: "transient", cooldownMs: options.transientCooldownMs };
}

function classifyGeminiFailure(err: unknown, options: ProviderChainOptions): ClassifiedIlmuFailure {
  if (err instanceof ProviderGenerationError) {
    if (err.code === "QUOTA_EXCEEDED") return { kind: "quota", cooldownMs: options.quotaCooldownMs };
    if (err.code === "INVALID_CREDENTIALS" || err.code === "MISSING_API_KEY") {
      return { kind: "auth", cooldownMs: options.authCooldownMs };
    }
    // TIMEOUT / MODEL_UNAVAILABLE / everything else: transient.
    return { kind: "transient", cooldownMs: options.transientCooldownMs };
  }
  const status = typeof (err as { status?: unknown })?.status === "number" ? (err as { status: number }).status : 500;
  if (status === 429) return { kind: "quota", cooldownMs: options.quotaCooldownMs };
  if (status === 401 || status === 403) return { kind: "auth", cooldownMs: options.authCooldownMs };
  if (status === 400 || status === 413 || status === 422) return { kind: "request_bad" };
  return { kind: "transient", cooldownMs: options.transientCooldownMs };
}

function classifyFailure(id: ProviderId, err: unknown, options: ProviderChainOptions): ClassifiedIlmuFailure {
  if (id === "gemini") return classifyGeminiFailure(err, options);
  return classifyIlmuFailure(err, options);
}

function sanitizeReason(kind: FailureKind, err: unknown): string {
  // Status + machine error code only — never key material, never message text.
  if (err instanceof IlmuApiError) {
    return `ILMU_${err.status}${err.billingCode ? `_${err.billingCode}` : err.ilmuCode ? `_${err.ilmuCode}` : ""}`;
  }
  if (err instanceof ProviderGenerationError) {
    return String(err.code);
  }
  return kind.toUpperCase();
}

/**
 * Runs the ordered provider chain for one chat request and returns the first
 * success. Each entry is tried at most once per request; entries in cooldown
 * are skipped immediately. Remaining entries are skipped when the overall
 * budget is nearly exhausted (LEAVE_ROOM_MS) so the route still fits inside
 * Vercel's maxDuration.
 */
export async function generateReplyWithChain(
  input: GenerateReplyInput,
): Promise<ProviderChainResult> {
  const options = getChainOptions();
  const chain = buildProviderChain();
  const startedAt = Date.now();

  for (const entry of chain.entries) {
    if (!entry.configured) continue;
    if (isOnCooldown(entry.id)) {
      console.info(
        `[ONY /api/chat] provider=${entry.id} skipped (cooldown: ${getCooldownSecondsLeft(entry.id)}s left)`,
      );
      continue;
    }

    const elapsed = Date.now() - startedAt;
    if (elapsed + LEAVE_ROOM_MS > options.overallTimeoutMs) {
      console.info(
        `[ONY /api/chat] provider=${entry.id} skipped (time budget nearly spent: ${elapsed}ms/${options.overallTimeoutMs}ms)`,
      );
      continue;
    }

    try {
      const remainingBudget = Math.max(1_000, options.overallTimeoutMs - elapsed);
      const result = await entry.run(input, remainingBudget, options.attemptTimeoutMs);
      if (!result.reply || result.reply.trim().length === 0) {
        // Defensive: a provider resolving without usable text is an empty
        // failure — no cooldown, just move on.
        console.warn(`[ONY /api/chat] provider=${entry.id} returned an empty reply — moving on`);
        continue;
      }
      lastSuccessfulProvider = entry.id;
      clearCooldown(entry.id);
      return { ...result, providerId: entry.id };
    } catch (err: unknown) {
      const failure = classifyFailure(entry.id, err, options);
      const reason = sanitizeReason(kindLabel(failure.kind), err);

      if (failure.kind === "auth") {
        console.warn(
          `[ONY /api/chat] provider=${entry.id} AUTH failure (${reason}) — key is invalid or not permitted; cooling down for ${Math.round((failure.cooldownMs || 0) / 1000)}s. Check the server env config (never log the key itself).`,
        );
        startCooldown(entry.id, failure.cooldownMs || options.authCooldownMs, "auth_failed");
      } else if (failure.kind === "quota") {
        console.warn(
          `[ONY /api/chat] provider=${entry.id} QUOTA/RATE-LIMIT failure (${reason}) — cooling down for ${Math.round((failure.cooldownMs || 0) / 1000)}s`,
        );
        startCooldown(entry.id, failure.cooldownMs || options.quotaCooldownMs, "cooling_down");
      } else if (failure.kind === "transient") {
        console.info(
          `[ONY /api/chat] provider=${entry.id} transient failure (${reason}) — short cooldown, moving on`,
        );
        startCooldown(entry.id, failure.cooldownMs || options.transientCooldownMs, "cooling_down");
      } else {
        // "empty" and "request_bad": never penalize the key.
        console.info(`[ONY /api/chat] provider=${entry.id} non-penalizing failure (${reason}) — moving on`);
      }
    }
  }

  const ids = chain.entries.map((e) => e.id).join(",");
  throw new ProviderGenerationError(
    503,
    "MODEL_UNAVAILABLE",
    `All providers failed or were skipped (chain: ${ids}).`,
    true,
  );
}

function kindLabel(kind: FailureKind): FailureKind {
  return kind;
}

// Skip remaining providers when less than this much of the budget remains —
// an attempt needs at least attemptTimeoutMs to be worth starting.
const LEAVE_ROOM_MS = 2_000;
