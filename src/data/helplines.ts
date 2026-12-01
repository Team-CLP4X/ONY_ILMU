// ONY single source of truth for crisis helplines.
// One correction here updates every screen that imports these helpers.
//
// ⚠️ VERIFICATION STATUS: numbers below were carried over from the existing
// app copy and have NOT been independently re-verified in this change. Verify
// against official sources before launch (sources listed per entry).
//
// Consumers:
// - src/server/app.ts (protective crisis response copy)
// - src/data/toolkitContent.ts (toolkit helpline cards)
// - src/data/providers.ts (support directory)
// - UI copy in ChatComponents / SettingsComponents / App LegalHub (numbers)

export interface Helpline {
  id: string;
  name: string;
  nameBm?: string;
  nameZh?: string;
  phone: string;
  hours: string;
  hoursBm?: string;
  hoursZh?: string;
  website?: string;
  /** Official source to verify this entry against. */
  verifyUrl?: string;
}

export const HELPLINES: Record<string, Helpline> = {
  emergency_999: {
    id: "emergency_999",
    name: "Emergency Services (MERS 999)",
    nameBm: "Perkhidmatan Kecemasan Malaysia (MERS 999)",
    nameZh: "马来西亚紧急救援专线 (MERS 999)",
    phone: "999",
    hours: "24 hours, daily",
    hoursBm: "24 jam, setiap hari",
    hoursZh: "24 小时，每天",
    website: "https://999.gov.my",
    verifyUrl: "https://999.gov.my",
  },
  talian_heal: {
    id: "talian_heal",
    name: "Talian HEAL 15555 (MOH Malaysia)",
    nameBm: "Talian HEAL 15555 (KKM Malaysia)",
    nameZh: "马来西亚卫生部 HEAL 15555 心理危机热线",
    phone: "15555",
    hours: "8:00 AM – 12:00 AM (midnight), daily",
    hoursBm: "8:00 pagi – 12:00 tengah malam, setiap hari",
    hoursZh: "每天早上 8:00 至午夜 12:00",
    verifyUrl: "https://www.moh.gov.my",
  },
  befrienders_kl: {
    id: "befrienders_kl",
    name: "Befrienders Kuala Lumpur",
    nameBm: "Befrienders Kuala Lumpur",
    nameZh: "吉隆坡心灵扶助会 (Befrienders KL)",
    phone: "03-7627 2929",
    hours: "24 hours, daily",
    hoursBm: "24 jam, setiap hari",
    hoursZh: "24 小时，每天",
    website: "https://www.befrienders.org.my",
    verifyUrl: "https://www.befrienders.org.my",
  },
  talian_kasih: {
    id: "talian_kasih",
    name: "Talian Kasih 15999 (KPWKM)",
    nameBm: "Talian Kasih 15999 (KPWKM)",
    nameZh: "关怀热线 Talian Kasih 15999 (妇女家庭部)",
    phone: "15999 · WhatsApp 019-261 5999",
    hours: "24 hours, daily",
    hoursBm: "24 jam, setiap hari",
    hoursZh: "24 小时，每天",
    verifyUrl: "https://www.kpwkm.gov.my",
  },
};

export const CRISIS_HELPLINE_IDS = ["emergency_999", "talian_heal", "befrienders_kl"];

export function getHelpline(id: string): Helpline | undefined {
  return HELPLINES[id];
}

export function getHelplines(ids: string[]): Helpline[] {
  return ids.map((id) => HELPLINES[id]).filter(Boolean);
}

/** Localized one-line summary, e.g. for crisis screens. */
export function formatHelplineLine(id: string, language: string): string {
  const h = HELPLINES[id];
  if (!h) return "";
  const hours = language === "Bahasa Melayu" ? h.hoursBm || h.hours : language === "中文" ? h.hoursZh || h.hours : h.hours;
  const name = language === "Bahasa Melayu" ? h.nameBm || h.name : language === "中文" ? h.nameZh || h.name : h.name;
  return `${name}: ${h.phone} (${hours})`;
}

/**
 * Multi-line crisis copy used by the server's protective response and any
 * crisis UI. Server-side safe (no browser APIs).
 */
export function buildCrisisHelplineBlock(language: string): string {
  return CRISIS_HELPLINE_IDS.map((id) => formatHelplineLine(id, language)).join("\n");
}
