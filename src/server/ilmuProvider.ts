// ILMU API chat provider (OpenAI-compatible).
// https://docs.ilmu.ai — base URL https://api.ilmu.ai/v1
//
// The API keys are read ONLY from the ILMU_API_KEY_1 / ILMU_API_KEY_2 (or the
// legacy single ILMU_API_KEY, treated as key 1) environment variables on the
// server. They must never appear in client code, the repo, logs, or api/index.js.
//
// Error handling follows the documented rules:
// - All errors use the OpenAI envelope {error: {message, type, param, code}}.
// - 429 with x-ilmu-error-code: billing.token_quota_exhausted must NOT be
//   retried (monthly quota exhausted) — the provider chain puts that key on a
//   cooldown and moves on.
// - 429 rate_limit.exceeded carries Retry-After (seconds); the chain honors it
//   when computing the cooldown, capped.
// - 402 (billing.no_allocation / insufficient_quota) is a billing error.
// - Non-streaming requests are cut off at ~110s server-side; we cap well below.

import type { ServerChatProvider, GenerateReplyResult, GenerateReplyInput } from "./geminiProvider.ts";

const ILMU_DEFAULT_MODEL = "ilmu-v3.1";
const ILMU_DEFAULT_TIMEOUT_MS = 8_000;

export type IlmuKeySlot = 1 | 2;

export function getIlmuApiKey(slot: IlmuKeySlot = 1): string | undefined {
  const names = slot === 1 ? ["ILMU_API_KEY_1", "ILMU_API_KEY"] : ["ILMU_API_KEY_2"];
  for (const name of names) {
    const key = process.env[name]?.trim();
    if (key && key.startsWith("sk-")) return key;
  }
  return undefined;
}

export function getIlmuBaseUrl(): string {
  const base = process.env.ILMU_API_BASE_URL?.trim() || process.env.ILMU_BASE_URL?.trim();
  return base || "https://api.ilmu.ai/v1";
}

export function getIlmuModel(): string {
  const model = process.env.ILMU_MODEL?.trim();
  // Guard against someone pasting an API key into the model variable.
  return model && !model.startsWith("sk-") ? model : ILMU_DEFAULT_MODEL;
}

export function getIlmuAttemptTimeoutMs(): number {
  const raw = parseInt(process.env.ILMU_ATTEMPT_TIMEOUT_MS || "", 10);
  return Number.isFinite(raw) && raw >= 1_000 && raw <= 30_000 ? raw : ILMU_DEFAULT_TIMEOUT_MS;
}

/**
 * Structured ILMU failure. Carries only sanitized fields — never the API key,
 * never the request body or message text. The message keeps the historical
 * `ILMU_API_ERROR_<status>` shape so existing logs/tests keep matching.
 */
export class IlmuApiError extends Error {
  readonly status: number;
  readonly ilmuCode?: string;
  readonly billingCode?: string;
  readonly retryAfterSeconds?: number;

  constructor(
    status: number,
    message: string,
    fields?: { ilmuCode?: string; billingCode?: string; retryAfterSeconds?: number },
  ) {
    super(message);
    this.name = "IlmuApiError";
    this.status = status;
    this.ilmuCode = fields?.ilmuCode;
    this.billingCode = fields?.billingCode;
    this.retryAfterSeconds = fields?.retryAfterSeconds;
  }
}

interface IlmuErrorResponse {
  error?: { message?: string; type?: string; param?: string | null; code?: string | null };
}

interface IlmuChatResponse {
  choices?: { message?: { content?: string } }[];
}

export class IlmuChatProvider implements ServerChatProvider {
  constructor(
    private readonly slot: IlmuKeySlot,
    readonly providerName = `ILMU API (key ${slot})`,
  ) {}

  isConfigured(): boolean {
    return Boolean(getIlmuApiKey(this.slot));
  }

  getModel(): string {
    return getIlmuModel();
  }

  async generateReply(
    input: GenerateReplyInput,
    opts?: { timeoutMs?: number },
  ): Promise<GenerateReplyResult> {
    const apiKey = getIlmuApiKey(this.slot);
    if (!apiKey) {
      throw new IlmuApiError(503, `ILMU_API_KEY_${this.slot} is not configured on the server.`);
    }

    const messages = [
      { role: "system", content: input.systemInstruction },
      ...input.history.map((turn) => ({
        role: turn.role === "assistant" ? "assistant" : "user",
        content: turn.content,
      })),
      { role: "user", content: input.message },
    ];

    // Attempt cap: env-configurable default, never more than the caller's
    // remaining chain budget.
    const attemptTimeoutMs = Math.max(
      1_000,
      Math.min(opts?.timeoutMs ?? getIlmuAttemptTimeoutMs(), getIlmuAttemptTimeoutMs()),
    );
    const controller = new AbortController();
    const timeoutHandle = setTimeout(() => controller.abort(), attemptTimeoutMs);

    try {
      const response = await fetch(`${getIlmuBaseUrl()}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: getIlmuModel(),
          messages,
          // Single-turn supportive reply; the system instruction sets length.
          max_tokens: 1024,
          temperature: 0.8,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const billingCode = response.headers.get("x-ilmu-error-code") || undefined;
        const retryAfterRaw = response.headers.get("retry-after");
        const retryAfterSeconds =
          retryAfterRaw && Number.isFinite(Number(retryAfterRaw)) ? Number(retryAfterRaw) : undefined;
        let code: string | undefined;
        try {
          const body = (await response.json()) as IlmuErrorResponse;
          code = body.error?.code || undefined;
        } catch {
          // non-JSON error body — keep defaults
        }
        throw new IlmuApiError(
          response.status,
          `ILMU_API_ERROR_${response.status}${code ? ` code=${code}` : ""}${billingCode ? ` billing=${billingCode}` : ""}`,
          { ilmuCode: code, billingCode, retryAfterSeconds },
        );
      }

      const body = (await response.json()) as IlmuChatResponse;
      const reply = body.choices?.[0]?.message?.content?.trim();
      if (!reply) {
        console.warn(
          `[ONY /api/chat] ilmu-${this.slot} returned an empty reply — moving to next provider`,
        );
        throw new IlmuApiError(502, "ILMU_API_EMPTY_REPLY");
      }

      return { reply, model: `${getIlmuModel()} (ILMU)` };
    } catch (err: unknown) {
      if (err instanceof IlmuApiError) {
        throw err;
      }
      if (err instanceof Error && err.name === "AbortError") {
        console.warn(
          `[ONY /api/chat] ilmu-${this.slot} timed out after ${attemptTimeoutMs}ms — moving to next provider`,
        );
        throw new IlmuApiError(504, "ILMU_API_TIMEOUT");
      }
      // Network-level failure (fetch rejected before a response arrived).
      console.warn(
        `[ONY /api/chat] ilmu-${this.slot} network error — moving to next provider`,
      );
      throw new IlmuApiError(0, "ILMU_API_NETWORK_ERROR");
    } finally {
      clearTimeout(timeoutHandle);
    }
  }
}

/** Legacy single-key export: slot 1 (ILMU_API_KEY_1 or legacy ILMU_API_KEY). */
export const ilmuProvider: IlmuChatProvider = new IlmuChatProvider(1);
