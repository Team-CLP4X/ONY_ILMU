// ============================================================================
// Server-side localized user-facing strings. Language arrives on each request
// (body.language for chat, query for others); defaults to English.
// Note: crisis/helpline blocks, safe fallback and gentle check-in live in
// app.ts and helplines.ts and are already 3-way localized.
// ============================================================================

export type ServerLang = "English" | "Bahasa Melayu" | "中文";

export function normalizeServerLang(lang: unknown): ServerLang {
  if (lang === "Bahasa Melayu" || lang === "ms") return "Bahasa Melayu";
  if (lang === "中文" || lang === "zh") return "中文";
  return "English";
}

const ERROR_MESSAGES: Record<string, Record<ServerLang, string>> = {
  UNAUTHORIZED: {
    English: "Authentication is required to access this endpoint.",
    "Bahasa Melayu": "Log masuk diperlukan untuk mengakses endpoint ini.",
    中文: "需要登录后才能访问此功能。",
  },
  SESSION_EXPIRED: {
    English: "Your session has expired or is invalid. Please sign in again.",
    "Bahasa Melayu": "Sesi anda telah tamat atau tidak sah. Sila log masuk semula.",
    中文: "您的会话已过期或无效，请重新登录。",
  },
  AUTH_NOT_READY: {
    English: "Authentication verification service is not ready on the server.",
    "Bahasa Melayu": "Perkhidmatan pengesahan log masuk belum sedia di pelayan.",
    中文: "服务器上的登录验证服务尚未就绪。",
  },
  INVALID_REQUEST: {
    English: "Malformed JSON request body.",
    "Bahasa Melayu": "Format permintaan JSON tidak sah.",
    中文: "请求的 JSON 格式不正确。",
  },
  PAYLOAD_TOO_LARGE: {
    English: "The request payload is too large. Please shorten your message and try again.",
    "Bahasa Melayu": "Muatan permintaan terlalu besar. Sila pendekkan mesej anda dan cuba lagi.",
    中文: "请求内容过大，请缩短消息后重试。",
  },
  RATE_LIMITED: {
    English: "You're sending messages a little too quickly. Please pause for a moment.",
    "Bahasa Melayu": "Anda menghantar mesej terlalu cepat. Sila rehat seketika.",
    中文: "您发送消息太快了，请稍作停顿。",
  },
};

export function localizedError(code: string, lang: ServerLang): string {
  return ERROR_MESSAGES[code]?.[lang] ?? ERROR_MESSAGES[code]?.English ?? code;
}
