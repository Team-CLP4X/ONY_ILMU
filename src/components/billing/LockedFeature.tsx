// ============================================================================
// TASK 3d: reusable LockedFeature card. Shown wherever a plan-gated feature
// (advanced personalization, monthly insights, premium features) is opened
// without an active plan that includes it.
//
// RULE: never used for crisis screens, helplines, crisis detection
// responses, Toolkit quick relief, or anything the deck lists for all plans.
// ============================================================================
import type { ReactNode } from "react";
import { PLANS, type FeatureKey } from "../../config/plans";

export interface LockedFeatureProps {
  /** Feature being gated (display copy adapts). */
  feature: Exclude<FeatureKey, "aiConversation" | "dailyMoodCheckIn" | "basicPersonalization" | "memoryVault" | "community" | "supportRouting">;
  language?: string;
  /** Optional small line explaining what the feature does. */
  description?: ReactNode;
  onSeePlans: () => void;
}

const COPY = {
  en: {
    title: "This feature is part of our optional plans",
    availableOn: "Available on Student and ONY Plus",
    seePlans: "See plans",
    note: "Everything else in ONY stays open to you — including all crisis support.",
  },
  bm: {
    title: "Ciri ini sebahagian daripada pelan pilihan kami",
    availableOn: "Tersedia pada Pelan Pelajar dan ONY Plus",
    seePlans: "Lihat pelan",
    note: "Semua yang lain dalam ONY kekal terbuka untuk anda — termasuk semua sokongan krisis.",
  },
  zh: {
    title: "此功能属于可选付费计划",
    availableOn: "学生计划与 ONY Plus 可用",
    seePlans: "查看计划",
    note: "ONY 的其他功能仍对您开放——包括全部危机支持。",
  },
};

export function LockedFeature({ language = "English", description, onSeePlans }: LockedFeatureProps) {
  const isBm = language === "Bahasa Melayu";
  const isZh = language === "中文";
  const c = isBm ? COPY.bm : isZh ? COPY.zh : COPY.en;

  return (
    <div className="locked-feature-card" role="note">
      <span className="locked-feature-lock" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="11" width="16" height="9" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      </span>
      <div className="locked-feature-body">
        <strong className="locked-feature-title">{c.title}</strong>
        <span className="locked-feature-plans">{c.availableOn}</span>
        {description && <p className="locked-feature-desc">{description}</p>}
        <p className="locked-feature-note">{c.note}</p>
      </div>
      <button type="button" className="btn btn-primary locked-feature-cta" onClick={onSeePlans}>
        {c.seePlans}
      </button>
    </div>
  );
}

export default LockedFeature;

/** Convenience: which plans include a plan-gated feature (display only). */
export function plansWithFeature(feature: FeatureKey): string[] {
  return Object.values(PLANS)
    .filter((p) => p.features[feature])
    .map((p) => p.id);
}
