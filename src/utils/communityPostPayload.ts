// Pure helpers for building a Firestore-rules-valid community post payload
// from the unified composer. The rules (isValidCommunityPostCreate) require
// title >= 1 and body >= 1, so photo-only / voice-only / untitled posts get
// localized fallbacks instead of empty strings that would be rejected by
// permission-denied and look like an "upload hang" to the user.

export type PostLangKey = "en" | "bm" | "zh";

export interface EffectivePostTextInput {
  title: string;
  body: string;
  hasImage: boolean;
  hasAudio: boolean;
  lang: PostLangKey;
}

const FIRST_LINE_MAX = 200;

const FALLBACKS: Record<PostLangKey, Record<string, string>> = {
  en: {
    photoTitle: "Photo post",
    voiceTitle: "Voice note",
    genericTitle: "Community post",
    photoBody: "Photo shared with the community.",
    voiceBody: "Voice note shared with the community.",
    genericBody: "Shared with the community.",
  },
  bm: {
    photoTitle: "Siaran foto",
    voiceTitle: "Nota suara",
    genericTitle: "Siaran komuniti",
    photoBody: "Kongsi foto dengan komuniti.",
    voiceBody: "Nota suara dikongsi dengan komuniti.",
    genericBody: "Kongsi dengan komuniti.",
  },
  zh: {
    photoTitle: "照片帖子",
    voiceTitle: "语音帖子",
    genericTitle: "社区帖子",
    photoBody: "与社区分享照片。",
    voiceBody: "与社区分享语音。",
    genericBody: "与社区分享。",
  },
};

export function resolveEffectivePostText(input: EffectivePostTextInput): { title: string; body: string } {
  const f = FALLBACKS[input.lang] ?? FALLBACKS.en;
  const title = (input.title || "").trim();
  const body = (input.body || "").trim();
  const firstBodyLine = body ? body.split("\n")[0].slice(0, FIRST_LINE_MAX) : "";

  const effectiveTitle =
    title
    || firstBodyLine
    || (input.hasImage && !input.hasAudio
        ? f.photoTitle
        : input.hasAudio && !input.hasImage
          ? f.voiceTitle
          : f.genericTitle);

  const effectiveBody =
    body
    || (input.hasImage && !input.hasAudio
        ? f.photoBody
        : input.hasAudio && !input.hasImage
          ? f.voiceBody
          : f.genericBody);

  return { title: effectiveTitle, body: effectiveBody };
}
