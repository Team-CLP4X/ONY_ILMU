import express, { type Request, type Response } from "express";
import {
  geminiProvider,
  ProviderGenerationError,
  getLastSuccessfulModel,
  getChatModelChain,
} from "./geminiProvider.ts";
import {
  verifyAuthToken,
  requireAuth,
  type AuthenticatedRequest,
} from "./authMiddleware.ts";
import { buildOnySystemInstruction } from "./onyPrompt.ts";
import { evaluateMarketplaceRecommendations } from "./marketplaceMatcher.ts";
import type {
  AIConversationRequest,
  AIConversationResponse,
  AIServiceErrorPayload,
  PersonaId,
  SafetyAction,
} from "../services/contracts.ts";
import {
  buildContextualSuggestions,
  parseAiSuggestionsFromReply,
} from "../services/chatSuggestions.ts";
import {
  CommunityAIError,
  translateCommunityContent,
  transcribeSupportiveVoice,
} from "./communityAIEngine.ts";
import {
  evaluateRiskWithRegex,
  hasAmbiguityCues,
  hasAnyDistressSignal,
  type RiskLevel,
} from "./crisisDetection.ts";
import { riskClassifier, shouldRunSecondPass } from "./riskClassifier.ts";
import { buildCrisisHelplineBlock } from "../data/helplines.ts";
import { ilmuProvider } from "./ilmuProvider.ts";
import {
  handleCheckout,
  handleWebhook,
  handlePortal,
  billingHealth,
} from "./billingRoutes.ts";

const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  const msg = args
    .map((a) => (typeof a === "string" ? a : (a as { message?: string })?.message || String(a)))
    .join(" ");
  if (
    msg.includes("Disconnecting idle stream") ||
    msg.includes("Timed out waiting for new targets")
  ) {
    return;
  }
  origConsoleError(...args);
};

const MAX_MESSAGE_CHARS = 2000;
const MAX_HISTORY_MESSAGES = 10;
const MAX_MEMORY_ITEMS = 5;
const MAX_MEMORY_CHARS = 240;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const requestTimestamps = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (requestTimestamps.get(key) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    requestTimestamps.set(key, recent);
    return true;
  }
  recent.push(now);
  requestTimestamps.set(key, recent);
  return false;
}

const URGENT_RESOURCE_IDS = ["heal_15555", "befrienders_kl", "hkl_psychiatry"];
const SUPPORT_RESOURCE_IDS = ["heal_15555", "befrienders_kl"];

function riskLevelToSafetyAction(level: RiskLevel): SafetyAction {
  if (level === "urgent") return "urgent_safety_flow";
  if (level === "elevated") return "offer_human_support";
  return "support";
}

interface FinalRisk {
  safetyAction: SafetyAction;
  citedResourceIds: string[];
  riskLevel: RiskLevel;
  riskSource: "regex" | "model" | "unavailable";
  riskReasonCode?: string;
}

const toRiskSource = (
  source: "regex" | "model" | "failsafe" | "unavailable",
): FinalRisk["riskSource"] => (source === "failsafe" ? "unavailable" : source);

/**
 * Layer 1: deterministic regex evaluation. If it flags urgent/elevated, that
 * result is final — the model layer is never allowed to downgrade it.
 * Layer 2: for messages regex did not flag but that carry ambiguity cues, run
 * the fast model classifier. Fail-safe on error (see riskClassifier.ts).
 */
async function evaluateFinalRisk(
  rawMessage: string,
  recentHistory: { role: string; content: string }[],
): Promise<FinalRisk> {
  const regexResult = evaluateRiskWithRegex(rawMessage);

  if (regexResult.level === "urgent") {
    return {
      safetyAction: "urgent_safety_flow",
      citedResourceIds: URGENT_RESOURCE_IDS,
      riskLevel: "urgent",
      riskSource: "regex",
      riskReasonCode: regexResult.matchedGroup,
    };
  }
  if (regexResult.level === "elevated") {
    return {
      safetyAction: "offer_human_support",
      citedResourceIds: SUPPORT_RESOURCE_IDS,
      riskLevel: "elevated",
      riskSource: "regex",
      riskReasonCode: regexResult.matchedGroup,
    };
  }

  if (shouldRunSecondPass(rawMessage) && riskClassifier.isConfigured()) {
    const classification = await riskClassifier.classifyRisk({
      message: rawMessage,
      recentHistory,
    });
    if (classification.level === "urgent") {
      return {
        safetyAction: "urgent_safety_flow",
        citedResourceIds: URGENT_RESOURCE_IDS,
        riskLevel: "urgent",
        riskSource: toRiskSource(classification.source),
        riskReasonCode: classification.reasonCode,
      };
    }
    if (classification.level === "elevated") {
      return {
        safetyAction: "offer_human_support",
        citedResourceIds: SUPPORT_RESOURCE_IDS,
        riskLevel: "elevated",
        riskSource: toRiskSource(classification.source),
        riskReasonCode: classification.reasonCode,
      };
    }
    if (classification.level === "low") {
      return {
        safetyAction: "support",
        citedResourceIds: SUPPORT_RESOURCE_IDS,
        riskLevel: "low",
        riskSource: toRiskSource(classification.source),
        riskReasonCode: classification.reasonCode,
      };
    }
    return { safetyAction: "support", citedResourceIds: [], riskLevel: "none", riskSource: toRiskSource(classification.source) };
  }

  // Regex saw nothing and no second pass ran: belt-and-braces check. A message
  // carrying any distress cue that slipped past both layers still gets a soft
  // check-in rather than a plain reply.
  if (hasAmbiguityCues(rawMessage)) {
    return {
      safetyAction: "support",
      citedResourceIds: SUPPORT_RESOURCE_IDS,
      riskLevel: "low",
      riskSource: "regex",
      riskReasonCode: "cue_only_soft_checkin",
    };
  }
  return { safetyAction: "support", citedResourceIds: [], riskLevel: "none", riskSource: "regex" };
}

function sendStructuredError(
  res: Response,
  status: number,
  code: AIServiceErrorPayload["error"]["code"],
  message: string,
  safetyAction?: SafetyAction,
  isRetryable = false,
  retryAfterSeconds?: number,
) {
  const safeStatus = status === 502 || status === 503 || status === 504 ? 500 : status;
  const payload: AIServiceErrorPayload = {
    error: {
      code,
      message,
      ...(safetyAction ? { safetyAction } : {}),
      ...(isRetryable ? { isRetryable } : {}),
      ...(typeof retryAfterSeconds === "number" ? { retryAfterSeconds } : {}),
    },
  };
  return res.status(safeStatus).json(payload);
}

export function createApiApp() {
  const app = express();

  app.disable("x-powered-by");
  // ITEM: the Stripe webhook must receive the RAW body for signature
  // verification, so it is registered before express.json (this route only).
  app.post("/api/billing/webhook",
    express.raw({ type: "application/json" }),
    handleWebhook,
  );

  app.use(express.json({ limit: "10mb" }));

  app.post("/api/billing/checkout", requireAuth, handleCheckout);
  app.post("/api/billing/portal", requireAuth, handlePortal);

  app.use((err: Error & { type?: string; status?: number }, _req: Request, res: Response, next: express.NextFunction) => {
    if (err && (err.type === "entity.too.large" || err.status === 413)) {
      return sendStructuredError(
        res,
        413,
        "PAYLOAD_TOO_LARGE",
        "The request payload is too large. Please shorten your message and try again.",
      );
    }
    if (err instanceof SyntaxError) {
      return sendStructuredError(res, 400, "INVALID_REQUEST", "Malformed JSON request body.");
    }
    return next(err);
  });

  app.get("/api/health", (_req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    const workingModel = getLastSuccessfulModel();
    res.json({
      ok: true,
      geminiKeyConfigured: geminiProvider.isConfigured(),
      ilmuKeyConfigured: ilmuProvider.isConfigured(),
      aiProvider: (process.env.AI_PROVIDER || "ilmu,gemini"),
      model: geminiProvider.getModel(),
      workingModel,
      modelChain: getChatModelChain(geminiProvider.getModel()),
      modelEverWorked: Boolean(workingModel),
      // ITEM: billingMode derived from the key prefix — the key is never exposed.
      billingMode: billingHealth(),
    });
  });

  app.get("/api/auth/verify", verifyAuthToken, (req: AuthenticatedRequest, res: Response) => {
    res.setHeader("Cache-Control", "no-store");
    if (!req.user) {
      return res.status(401).json({ authenticated: false });
    }
    return res.json({ authenticated: true, user: req.user });
  });

  app.post(
    "/api/community/translate",
    verifyAuthToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      res.setHeader("Cache-Control", "no-store");
      const rateKey = `translate:${req.user?.uid || req.ip || "unknown"}`;
      if (isRateLimited(rateKey)) {
        return sendStructuredError(
          res,
          429,
          "RATE_LIMITED",
          "Too many translation requests right now. Please wait a moment.",
          undefined,
          true,
          15,
        );
      }

      const { text, title, body, targetLanguage, sourceLanguage } = req.body || {};
      if (!text && !title && !body) {
        return res.status(400).json({ error: { code: "INVALID_REQUEST", message: "Missing text, title, or body parameter." } });
      }
      const validLanguages = ["English", "Bahasa Melayu", "中文"];
      const target = validLanguages.includes(targetLanguage) ? targetLanguage : "English";

      try {
        const result = await translateCommunityContent({
          text: typeof text === "string" ? text : undefined,
          title: typeof title === "string" ? title : undefined,
          body: typeof body === "string" ? body : undefined,
          targetLanguage: target,
          sourceLanguage: typeof sourceLanguage === "string" ? sourceLanguage : undefined,
        });
        return res.json(result);
      } catch (err: unknown) {
        if (err instanceof CommunityAIError) {
          return res.status(err.status === 503 ? 500 : err.status).json({
            error: { code: err.code, message: err.message },
          });
        }
        console.warn("[ONY /api/community/translate] Error:", err);
        return res.status(500).json({
          error: {
            code: "UPSTREAM_ERROR",
            message: "Unable to translate content right now. Please try again later.",
          },
        });
      }
    },
  );

  app.post(
    "/api/community/transcribe",
    verifyAuthToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      res.setHeader("Cache-Control", "no-store");
      const rateKey = `transcribe:${req.user?.uid || req.ip || "unknown"}`;
      if (isRateLimited(rateKey)) {
        return sendStructuredError(
          res,
          429,
          "RATE_LIMITED",
          "Too many transcription requests right now. Please wait a moment.",
          undefined,
          true,
          15,
        );
      }

      const { audioDataUrl, audioUrl, audioDuration, existingCaption } = req.body || {};
      const resolvedAudioInput =
        typeof audioDataUrl === "string" && audioDataUrl.trim()
          ? audioDataUrl
          : typeof audioUrl === "string" && audioUrl.trim()
            ? audioUrl
            : undefined;

      try {
        const result = await transcribeSupportiveVoice({
          audioDataUrl: resolvedAudioInput,
          audioDuration: typeof audioDuration === "number" ? audioDuration : undefined,
          existingCaption: typeof existingCaption === "string" ? existingCaption : undefined,
        });
        return res.json(result);
      } catch (err: unknown) {
        if (err instanceof CommunityAIError) {
          return res.status(err.status === 503 ? 500 : err.status).json({
            error: { code: err.code, message: err.message },
          });
        }
        console.warn("[ONY /api/community/transcribe] Error:", err);
        return res.status(500).json({
          error: {
            code: "UPSTREAM_ERROR",
            message: "Unable to transcribe audio right now. Please try again later.",
          },
        });
      }
    },
  );

  app.post(
    "/api/chat",
    verifyAuthToken,
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      res.setHeader("Cache-Control", "no-store");

      const rateKey = `chat:${req.user?.uid || req.ip || "unknown"}`;
      if (isRateLimited(rateKey)) {
        return sendStructuredError(
          res,
          429,
          "RATE_LIMITED",
          "You've sent several messages quickly. Please pause for a moment and try again.",
          undefined,
          true,
          15,
        );
      }

      const body = req.body as Partial<AIConversationRequest> | undefined;
      if (!body || typeof body !== "object") {
        return sendStructuredError(res, 400, "INVALID_REQUEST", "Invalid request body.");
      }

      const rawMessage = typeof body.message === "string" ? body.message.trim() : "";
      if (!rawMessage) {
        return sendStructuredError(res, 400, "INVALID_REQUEST", "Please enter a message before sending.");
      }
      if (rawMessage.length > MAX_MESSAGE_CHARS) {
        return sendStructuredError(
          res,
          400,
          "PAYLOAD_TOO_LARGE",
          `Message exceeds the maximum length of ${MAX_MESSAGE_CHARS} characters.`,
        );
      }

      const sanitizedHistoryEarly = Array.isArray(body.history)
        ? (body.history as { role?: unknown; content?: unknown }[])
            .filter(
              (turn): turn is { role: "user" | "assistant"; content: string } =>
                Boolean(turn) &&
                (turn.role === "user" || turn.role === "assistant") &&
                typeof turn.content === "string" &&
                turn.content.trim().length > 0,
            )
            .slice(-MAX_HISTORY_MESSAGES)
            .map((turn) => ({
              role: turn.role,
              content: turn.content.trim().slice(0, MAX_MESSAGE_CHARS),
            }))
        : [];

      let finalRisk: FinalRisk;
      try {
        finalRisk = await evaluateFinalRisk(rawMessage, sanitizedHistoryEarly);
      } catch (riskErr) {
        console.warn(
          "[ONY /api/chat] Risk evaluation failed; applying fail-safe support routing:",
          riskErr instanceof Error ? riskErr.message : String(riskErr),
        );
        finalRisk = hasAnyDistressSignal(rawMessage)
          ? {
              safetyAction: "offer_human_support",
              citedResourceIds: SUPPORT_RESOURCE_IDS,
              riskLevel: "elevated",
              riskSource: "unavailable",
              riskReasonCode: "risk_eval_failed_failsafe",
            }
          : {
              safetyAction: "support",
              citedResourceIds: [],
              riskLevel: "none",
              riskSource: "unavailable",
            };
      }

      const { safetyAction, citedResourceIds } = finalRisk;

      const validLanguages = ["English", "Bahasa Melayu", "中文"];
      const language =
        typeof body.language === "string" && validLanguages.includes(body.language)
          ? body.language
          : "English";

      // Provider selection: ILMU first when configured and AI_PROVIDER allows
      // it, Gemini chain as the fallback. Crisis detection has already run and
      // does NOT depend on which provider replies.
      const ilmuEnabled = (process.env.AI_PROVIDER || "ilmu,gemini").toLowerCase().includes("ilmu");
      const geminiUsable = geminiProvider.isConfigured();
      if (!ilmuProvider.isConfigured() && !geminiUsable) {
        if (safetyAction === "urgent_safety_flow") {
          return res.json(buildProtectiveCrisisResponse(language, citedResourceIds));
        }
        return sendStructuredError(
          res,
          503,
          "MISSING_API_KEY",
          "ONY's AI service is not connected yet because neither ILMU_API_KEY nor GEMINI_API_KEY is set in the server environment.",
          safetyAction,
        );
      }

      const validPersonas: PersonaId[] = ["gentle", "friendly", "calm"];
      const persona: PersonaId =
        typeof body.persona === "string" && validPersonas.includes(body.persona as PersonaId)
          ? (body.persona as PersonaId)
          : "gentle";

      const validStyles = ["Reflective", "Practical", "A mix"];
      const conversationStyle =
        typeof body.conversationStyle === "string" && validStyles.includes(body.conversationStyle)
          ? body.conversationStyle
          : "Reflective";

      const validLengths = ["Short", "Balanced", "Detailed"];
      const responseLength =
        typeof body.responseLength === "string" && validLengths.includes(body.responseLength)
          ? body.responseLength
          : "Balanced";

      const rawMemories = Array.isArray(body.approvedContext?.memories)
        ? body.approvedContext.memories
        : [];
      const approvedMemories = rawMemories
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .slice(0, MAX_MEMORY_ITEMS)
        .map((item) => item.trim().slice(0, MAX_MEMORY_CHARS));

      const sanitizedHistory = sanitizedHistoryEarly;

      const systemInstruction = buildOnySystemInstruction({
        persona,
        language,
        conversationStyle,
        responseLength,
        memories: approvedMemories,
        safetyAction,
      });

      const recentSuggestionIds = Array.isArray(body.recentSuggestionIds)
        ? body.recentSuggestionIds.filter((id): id is string => typeof id === "string").slice(0, 10)
        : [];

      try {
        // ILMU first (fast 8s cap), Gemini chain second — both inside the same
        // overall /api/chat budget. generateReplyToResult normalizes the shape.
        const generate = async (): Promise<{
          reply: string;
          model: string;
          provider: "ilmu" | "gemini";
          fallback: boolean;
          durationMs: number;
        }> => {
          const started = Date.now();
          if (ilmuEnabled && ilmuProvider.isConfigured()) {
            try {
              const r = await ilmuProvider.generateReply({
                message: rawMessage,
                history: sanitizedHistory,
                systemInstruction,
              });
              return {
                reply: r.reply,
                model: r.model,
                provider: "ilmu",
                fallback: false,
                durationMs: Date.now() - started,
              };
            } catch (ilmuErr) {
              // Log the failure reason without secrets: HTTP status or error code only.
              const reason = ilmuErr instanceof Error ? ilmuErr.message : String(ilmuErr);
              console.warn(
                `[ONY /api/chat] ILMU failed (${reason}) — falling back to Gemini`,
              );
              const r = await geminiProvider.generateReply({
                message: rawMessage,
                history: sanitizedHistory,
                systemInstruction,
                language,
                persona,
                memories: approvedMemories,
              });
              return {
                reply: r.reply,
                model: r.model,
                provider: "gemini",
                fallback: true,
                durationMs: Date.now() - started,
              };
            }
          }
          const result = await geminiProvider.generateReply({
            message: rawMessage,
            history: sanitizedHistory,
            systemInstruction,
            language,
            persona,
            memories: approvedMemories,
          });
          return {
            reply: result.reply,
            model: result.model,
            provider: "gemini",
            fallback: false,
            durationMs: Date.now() - started,
          };
        };

        const result = await generate();
        console.info(
          `[ONY /api/chat] provider=${result.provider} model=${result.model} fallback=${result.fallback} duration=${result.durationMs}ms`,
        );

        const { cleanReply, aiSuggestions } = parseAiSuggestionsFromReply(result.reply);
        let finalReply = cleanReply || result.reply;

        // "low" risk (model classifier or cue-only): add a gentle, non-diagnosing
        // check-in line without hijacking the normal reply.
        if (finalRisk.riskLevel === "low") {
          finalReply = appendGentleCheckIn(finalReply, language);
        }

        const suggestions = buildContextualSuggestions({
          replyText: finalReply,
          userMessage: rawMessage,
          aiSuggestions,
          recentShownIds: recentSuggestionIds,
          memories: approvedMemories,
          language,
          safetyAction,
          maxCount: 3,
        });

        // No commercial offers when the user is struggling: the matcher itself
        // also honours safetyAction, this guard makes the intent explicit.
        const allowMarketplace =
          safetyAction === "support" && finalRisk.riskLevel !== "elevated" && finalRisk.riskLevel !== "urgent";
        const { vouchers: recommendedVouchers, copingActivity } = allowMarketplace
          ? await evaluateMarketplaceRecommendations({
              userMessage: rawMessage,
              recentHistory: sanitizedHistory,
              safetyAction,
              memories: approvedMemories,
              language,
              idToken: req.idToken,
            })
          : { vouchers: [] as never[], copingActivity: undefined };

        const responsePayload: AIConversationResponse = {
          message: finalReply,
          safetyAction,
          citedResourceIds,
          model: result.model,
          meta: { provider: result.provider },
          recommendedVoucher: recommendedVouchers[0] || null,
          recommendedVouchers,
          copingActivity: copingActivity || null,
          suggestions,
        };

        return res.json(responsePayload);
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        console.error("[ONY /api/chat] Gemini request failed:", errorMessage);

        // Preserve deterministic protective crisis hotline response in emergencies
        if (safetyAction === "urgent_safety_flow") {
          return res.json(buildProtectiveCrisisResponse(language, citedResourceIds));
        }

        if (err instanceof ProviderGenerationError) {
          // Every model failed: never surface a raw error to someone in a vulnerable
          // moment. Give a caring message plus helpline info.
          return res.json(buildSafeFallbackResponse(language, safetyAction));
        }

        return res.json(buildSafeFallbackResponse(language, safetyAction));
      }
    },
  );

  return app;
}

function appendGentleCheckIn(reply: string, language: string): string {
  const line =
    language === "Bahasa Melayu"
      ? "\n\nOh ya, hanya nak tanya — macam mana perasaan awak hari ini? Saya di sini kalau awak nak luahkan apa sahaja. 💙"
      : language === "中文"
        ? "\n\n对了，想轻轻问一句——您今天感觉怎么样？如果您想倾诉什么，我都在。💙"
        : "\n\nBy the way, just checking in gently — how are you feeling today? I'm here if you'd like to share anything at all. 💙";
  return reply.includes(line.trim()) ? reply : reply + line;
}

function buildSafeFallbackResponse(
  language: string,
  safetyAction: SafetyAction,
): AIConversationResponse {
  const isCrisis = safetyAction === "urgent_safety_flow";
  const fallback =
    language === "Bahasa Melayu"
      ? "Saya tidak dapat menjawab sekarang kerana ada gangguan sementara pada perkhidmatan saya — ini bukan salah awak, dan mesej awak masih selamat.\n\nJika awak sedang menghadapi saat yang sukar: **Kecemasan:** 999 · **Talian HEAL:** 15555 (8:00 pagi – 12:00 tengah malam) · **Befrienders KL:** 03-7627 2929 (24 jam). Awak tidak perlu melalui ini bersendirian."
      : language === "中文"
        ? "由于服务暂时中断，我现在无法回复——这不是您的问题，您的消息依然安全。\n\n如果您此刻正感到难受：**紧急求救：** 999 · **Talian HEAL：** 15555（每天 8:00 – 午夜 12:00）· **Befrienders KL（吉隆坡爱心线）：** 03-7627 2929（24 小时）。您不必独自承受。"
        : "I can't reply right now because my service is having a temporary disruption — this is not your fault, and your message is still safe.\n\nIf this moment feels heavy for you: **Emergency:** 999 · **Talian HEAL:** 15555 (8:00 AM – 12:00 AM daily) · **Befrienders KL:** 03-7627 2929 (24 hours). You don't have to go through this alone.";

  return {
    message: fallback,
    safetyAction,
    citedResourceIds: isCrisis ? ["heal_15555", "befrienders_kl", "hkl_psychiatry"] : [],
    model: "ony-safe-fallback",
    recommendedVoucher: null,
    recommendedVouchers: [],
    copingActivity: null,
    suggestions: [],
  };
}

function buildProtectiveCrisisResponse(
  language: string,
  citedResourceIds: string[],
): AIConversationResponse {
  // Helpline block comes from the single-source file so one correction
  // updates every surface (server + client).
  const helplineBlock = buildCrisisHelplineBlock(language);
  const intro =
    language === "Bahasa Melayu"
      ? "Saya faham awak sedang mengalami waktu yang amat sukar sekarang. Keselamatan awak sangat berharga dan penting."
      : language === "中文"
        ? "我能深切感受到您现在经历的艰难与痛苦。您的生命安全最重要。"
        : "I hear that you're going through a very heavy and overwhelming time right now. Your safety matters deeply.";

  const crisisFallback = `${intro}\n\n${helplineBlock}`;

  return {
    message: crisisFallback,
    safetyAction: "urgent_safety_flow",
    citedResourceIds,
    model: "ony-safety-protective",
    recommendedVoucher: null,
    recommendedVouchers: [],
    copingActivity: null,
  };
}
