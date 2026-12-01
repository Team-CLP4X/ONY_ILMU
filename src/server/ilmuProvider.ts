// ILMU API chat provider (OpenAI-compatible).
// https://docs.ilmu.ai — base URL https://api.ilmu.ai/v1
//
// The API key is read ONLY from the ILMU_API_KEY environment variable on the
// server. It must never appear in client code, the repo, logs, or api/index.js.
//
// Error handling follows the documented rules:
// - All errors use the OpenAI envelope {error: {message, type, param, code}}.
// - 429 with x-ilmu-error-code: billing.token_quota_exhausted must NOT be
//   retried (monthly quota exhausted) — treated as provider-down so the
//   caller falls through to the fallback provider.
// - 429 rate_limit.exceeded → honor Retry-After briefly; otherwise fall back.
// - Non-streaming requests are cut off at ~110s server-side; we cap well below.

import type { ServerChatProvider, GenerateReplyResult, GenerateReplyInput } from "./geminiProvider.ts";

const ILMU_DEFAULT_MODEL = "ilmu-v3.1";
const ILMU_TIMEOUT_MS = 8_000;

export function getIlmuApiKey(): string | undefined {
  const key = process.env.ILMU_API_KEY?.trim();
  return key && key.startsWith("sk-") ? key : undefined;
}

export function getIlmuBaseUrl(): string {
  const base = process.env.ILMU_BASE_URL?.trim();
  return base || "https://api.ilmu.ai/v1";
}

export function getIlmuModel(): string {
  const model = process.env.ILMU_MODEL?.trim();
  // Guard against someone pasting an API key into the model variable.
  return model && !model.startsWith("sk-") ? model : ILMU_DEFAULT_MODEL;
}

interface IlmuErrorResponse {
  error?: { message?: string; type?: string; code?: string | null };
}

interface IlmuChatResponse {
  choices?: { message?: { content?: string } }[];
}

export class IlmuChatProvider implements ServerChatProvider {
  readonly providerName = "ILMU API";

  isConfigured(): boolean {
    return Boolean(getIlmuApiKey());
  }

  getModel(): string {
    return getIlmuModel();
  }

  async generateReply(input: GenerateReplyInput): Promise<GenerateReplyResult> {
    const apiKey = getIlmuApiKey();
    if (!apiKey) {
      throw new Error("ILMU_API_KEY is not configured on the server.");
    }

    const messages = [
      { role: "system", content: input.systemInstruction },
      ...input.history.map((turn) => ({
        role: turn.role === "assistant" ? "assistant" : "user",
        content: turn.content,
      })),
      { role: "user", content: input.message },
    ];

    const controller = new AbortController();
    const timeoutHandle = setTimeout(() => controller.abort(), ILMU_TIMEOUT_MS);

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
        const billingCode = response.headers.get("x-ilmu-error-code");
        let code = "ILMU_ERROR";
        let message = "ILMU API request failed.";
        try {
          const body = (await response.json()) as IlmuErrorResponse;
          message = body.error?.message || message;
          code = body.error?.code || code;
        } catch {
          // non-JSON error body — keep defaults
        }
        // Any ILMU failure (429 incl. billing, 5xx, 401/402/403/404) falls
        // through to the Gemini fallback chain. Retry-After is deliberately
        // not honored: the /api/chat budget is too small to wait.
        console.warn(
          `[ONY /api/chat] ILMU request failed: status=${response.status} code=${code} billing=${billingCode || "-"} — falling back to Gemini`,
        );
        throw new Error(`ILMU_API_ERROR_${response.status}`);
      }

      const body = (await response.json()) as IlmuChatResponse;
      const reply = body.choices?.[0]?.message?.content?.trim();
      if (!reply) {
        console.warn("[ONY /api/chat] ILMU returned an empty reply — falling back to Gemini");
        throw new Error("ILMU_API_EMPTY_REPLY");
      }

      return { reply, model: `${getIlmuModel()} (ILMU)` };
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        console.warn(`[ONY /api/chat] ILMU timed out after ${ILMU_TIMEOUT_MS}ms — falling back to Gemini`);
        throw new Error("ILMU_API_TIMEOUT");
      }
      throw err;
    } finally {
      clearTimeout(timeoutHandle);
    }
  }
}

export const ilmuProvider: IlmuChatProvider = new IlmuChatProvider();
