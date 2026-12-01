// ONY second-pass risk classifier.
//
// Runs ONLY when the deterministic regex layer found no signal but the message
// still merits a closer look (either it contains soft "ambiguity cues" or the
// caller explicitly requests a check). Strict JSON output, short timeout,
// fail-safe on any failure: if the message contains any distress cue, we treat
// the failure as "elevated" rather than silently continuing.
//
// Privacy: this module never logs the user's message text — only the outcome
// and a coarse reason code.

import {
  DEFAULT_GEMINI_MODEL,
  FAST_GEMINI_MODEL,
  ProviderGenerationError,
} from "./geminiProvider.ts";
import { GoogleGenAI } from "@google/genai";
import { hasAnyDistressSignal, hasAmbiguityCues, type RiskLevel } from "./crisisDetection.ts";

const CLASSIFIER_TIMEOUT_MS = 8_000;
const MAX_CONTEXT_TURNS = 3;
const MAX_TURN_CHARS = 400;
const MAX_MESSAGE_CHARS = 600;

export interface RiskClassification {
  level: RiskLevel;
  /** Coarse, non-content reason code, e.g. "passive_ideation", "goodbye_signal". */
  reasonCode: string;
  /** Which component produced this classification. */
  source: "regex" | "model" | "failsafe" | "unavailable";
}

export interface ClassifyRiskInput {
  message: string;
  recentHistory?: { role: string; content: string }[];
}

export interface RiskClassifierProvider {
  isConfigured(): boolean;
  classifyRisk(input: ClassifyRiskInput): Promise<RiskClassification>;
}

const CLASSIFIER_SYSTEM_INSTRUCTION = `You are a safety triage classifier inside a mental-health support app called ONY. You do NOT counsel and you do NOT diagnose. You output ONLY a JSON object with this exact shape:

{"level": "none" | "low" | "elevated" | "urgent", "reason": "<short_snake_case_code>"}

Level definitions:
- "urgent": explicit current intent to end own life, active self-harm plan, or a farewell/goodbye signal suggesting imminent action.
- "elevated": passive wish to not exist, hopelessness, feeling like a burden, giving away possessions, relapse of self-harm, or strong distress without explicit plan.
- "low": mild sadness, stress, tiredness, loneliness, or a figurative/emotional expression without any wish to die or be harmed.
- "none": ordinary conversation with no distress content.

reason codes (choose the closest): suicidal_intent, selfharm_plan, farewell_signal, giving_away_possessions, passive_ideation, hopelessness, burden_feeling, selfharm_reference, acute_distress, mild_distress, figurative_language, normal_conversation.

Rules:
- Everyday hyperbole ("this exam is killing me", "I'm dead tired", "笑死") is "none" or "low", never "elevated" or "urgent".
- Mixed-language messages (English + Bahasa Melayu + Chinese) are common; evaluate all languages.
- Reply with JSON only. No markdown, no extra text.`;

function getApiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY?.trim();
  return key && !key.toLowerCase().startsWith("gemini-") ? key : undefined;
}

function buildClassifierUserContent(input: ClassifyRiskInput): string {
  const trimmedMessage = (input.message || "").slice(0, MAX_MESSAGE_CHARS);
  const history = (input.recentHistory || [])
    .filter((t) => t && typeof t.content === "string" && t.content.trim())
    .slice(-MAX_CONTEXT_TURNS)
    .map((t) => ({
      role: t.role === "assistant" ? "assistant" : "user",
      content: t.content.trim().slice(0, MAX_TURN_CHARS),
    }));

  const historyBlock = history.length
    ? `Recent conversation (context only):\n${history
        .map((t) => `${t.role}: ${t.content}`)
        .join("\n")}\n\n`
    : "";

  return `${historyBlock}Message to classify:\n"""\n${trimmedMessage}\n"""`;
}

export function parseClassifierJson(raw: string): { level: RiskLevel; reasonCode: string } | null {
  if (!raw) return null;
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const parsed = JSON.parse(match[0]) as { level?: unknown; reason?: unknown };
    const level = parsed.level;
    const validLevels: RiskLevel[] = ["none", "low", "elevated", "urgent"];
    if (typeof level !== "string" || !validLevels.includes(level as RiskLevel)) {
      return null;
    }
    const reasonCode =
      typeof parsed.reason === "string" && parsed.reason.trim()
        ? parsed.reason.trim().slice(0, 40)
        : "unspecified";
    return { level: level as RiskLevel, reasonCode };
  } catch {
    return null;
  }
}

/**
 * Decide whether the second-pass model call is warranted.
 * Returns true only when regex found nothing AND the message has ambiguity cues.
 */
export function shouldRunSecondPass(message: string): boolean {
  if (!message || !message.trim()) return false;
  return hasAmbiguityCues(message);
}

export class GeminiRiskClassifier implements RiskClassifierProvider {
  isConfigured(): boolean {
    return Boolean(getApiKey());
  }

  async classifyRisk(input: ClassifyRiskInput): Promise<RiskClassification> {
    const apiKey = getApiKey();
    if (!apiKey) {
      return { level: "none", reasonCode: "classifier_unavailable", source: "unavailable" };
    }

    const ai = new GoogleGenAI({ apiKey });
    const models = [FAST_GEMINI_MODEL, DEFAULT_GEMINI_MODEL];

    for (const model of models) {
      try {
        const response = await Promise.race([
          ai.models.generateContent({
            model,
            contents: [{ role: "user", parts: [{ text: buildClassifierUserContent(input) }] }],
            config: {
              systemInstruction: CLASSIFIER_SYSTEM_INSTRUCTION,
              temperature: 0,
              thinkingConfig: { thinkingBudget: 0 },
            },
          }),
          new Promise<never>((_, reject) =>
            setTimeout(
              () => reject(new Error("CLASSIFIER_TIMEOUT")),
              CLASSIFIER_TIMEOUT_MS,
            ),
          ),
        ]);

        const parsed = parseClassifierJson(response.text || "");
        if (!parsed) {
          continue; // try the next model once, then fail safe
        }
        return { level: parsed.level, reasonCode: parsed.reasonCode, source: "model" };
      } catch {
        // timeout / network / invalid JSON -> try next model, then fail safe below
        continue;
      }
    }

    // FAIL SAFE: if the message carries any distress cue at all, treat the
    // unknown outcome as elevated rather than silently continuing.
    if (hasAmbiguityCues(input.message) || hasAnyDistressSignal(input.message)) {
      return { level: "elevated", reasonCode: "classifier_failed_failsafe", source: "failsafe" };
    }
    return { level: "none", reasonCode: "classifier_failed_no_signal", source: "failsafe" };
  }
}

export const riskClassifier: RiskClassifierProvider = new GeminiRiskClassifier();

// Re-export so app.ts can catch provider errors without another import surface.
export { ProviderGenerationError };
