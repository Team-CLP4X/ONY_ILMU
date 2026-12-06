import React, { useState, useMemo } from "react";
import {
  TOOLKIT_GUIDES,
  MALAYSIAN_CRISIS_HELPLINES,
  FEELING_TOOL_MAP,
  DEFAULT_TOOL_IDS,
  TOOLKIT_FOOTER,
  type ToolkitGuide,
  type ToolkitFeeling,
  type FeelingTag,
} from "../data/toolkitContent";
import { TOOLKIT_GUIDES_V2 } from "../data/toolkitGuidesV2";
import { containsCrisisLanguage } from "../utils/communityPostHelpers";
import {
  ToolCard,
  GuideCard,
  FeelingFilterChips,
  CrisisSupportSection,
  GuideDetailScreen,
} from "./ToolkitComponents";
import { useTheme } from "../theme/ThemeContext";
import { useLanguage } from "../i18n/LanguageContext";

export interface ToolkitPageProps {
  back: () => void;
  navigate: (screen: any) => void;
  notify: (msg: string) => void;
  onOpenMusicModal?: () => void;
  isMusicPlaying?: boolean;
  onToggleMusic?: () => void;
  onSaveToVault?: (text: string, title: string) => Promise<void> | void;
  onRecordCompletion?: (
    guideId: string,
    guideTitle: string,
    mood: "better" | "same" | "worse",
  ) => Promise<void> | void;
  onPreloadChatTopic?: (topic: string) => void;
  initialGuideId?: string;
  /** TASK 3: plan-gated guide ids (premium features). Locked guides render
      with a lock badge and tapping them calls onLockedFeature. Quick Relief
      and the default tools are NEVER gated. */
  lockedGuideIds?: string[];
  onLockedFeature?: (guideId: string) => void;
}

const FEELING_OPTIONS: ToolkitFeeling[] = [
  "Anxious",
  "Overwhelmed",
  "Low mood",
  "Can't sleep",
  "Angry",
  "Lonely",
  "Numb",
];

// All guides: original list + upgraded additions.
const ALL_GUIDES: ToolkitGuide[] = [...TOOLKIT_GUIDES, ...TOOLKIT_GUIDES_V2];

export function ToolkitPage({
  back,
  navigate,
  notify,
  onOpenMusicModal,
  isMusicPlaying = false,
  onToggleMusic,
  onSaveToVault,
  onRecordCompletion,
  onPreloadChatTopic,
  initialGuideId,
  lockedGuideIds = [],
  onLockedFeature,
}: ToolkitPageProps) {
  const { isDark } = useTheme();
  const { language } = useLanguage();

  const isBm = language.includes("Melayu") || language.includes("bm");
  const isZh = language.includes("中文") || language.includes("zh");
  const footerText = isBm ? TOOLKIT_FOOTER.bm : isZh ? TOOLKIT_FOOTER.zh : TOOLKIT_FOOTER.en;

  // State
  const [selectedFeeling, setSelectedFeeling] = useState<ToolkitFeeling | "All">("All");
  const [freeTextFeeling, setFreeTextFeeling] = useState("");
  const [activeGuide, setActiveGuide] = useState<ToolkitGuide | null>(() => {
    if (initialGuideId) {
      return ALL_GUIDES.find((g) => g.id === initialGuideId) || null;
    }
    return null;
  });
  // Optional after-tool check: rating 1-5 or null if skipped. Local-only state;
  // persisted only when the user records a completion (see onRecordCompletion).
  const [afterMood, setAfterMood] = useState<number | null>(null);
  const [afterMoodToolId, setAfterMoodToolId] = useState<string | null>(null);

  // Recommended guide ids for the selected feeling (2-3), or the default.
  const recommendedIds = useMemo(() => {
    if (selectedFeeling === "All") return DEFAULT_TOOL_IDS;
    return FEELING_TOOL_MAP[selectedFeeling] || DEFAULT_TOOL_IDS;
  }, [selectedFeeling]);

  const recommendedGuides = useMemo(
    () => recommendedIds.map((id) => ALL_GUIDES.find((g) => g.id === id)).filter(Boolean) as ToolkitGuide[],
    [recommendedIds],
  );

  // Filtered guides based on selected feeling
  const filteredGuides = useMemo(() => {
    if (selectedFeeling === "All") return ALL_GUIDES;
    return ALL_GUIDES.filter((g) => g.feelings.includes(selectedFeeling as FeelingTag));
  }, [selectedFeeling]);

  // Handlers for Quick Relief Cards
  const handleOpenBreathe = () => {
    const breathingGuide = ALL_GUIDES.find((g) => g.id === "breathing_long_exhale") || ALL_GUIDES.find((g) => g.id === "breathing_box");
    if (breathingGuide) setActiveGuide(breathingGuide);
  };

  const handleOpenGrounding = () => {
    const groundingGuide = ALL_GUIDES.find((g) => g.id === "grounding_54321");
    if (groundingGuide) setActiveGuide(groundingGuide);
  };

  const handleToggleCalmingSounds = () => {
    if (onToggleMusic) {
      onToggleMusic();
    } else if (onOpenMusicModal) {
      onOpenMusicModal();
    } else {
      notify(isBm ? "Muzik menenangkan aktif" : isZh ? "舒缓音乐已就绪" : "Calming ambience active");
    }
  };

  const handleTalkToOnyAboutGuide = (guideTitle: string) => {
    if (onPreloadChatTopic) {
      onPreloadChatTopic(guideTitle);
    }
    navigate("chat");
  };

  // Free-text feeling input: if it matches crisis language, go to Crisis screen
  // instead of a tool. Uses the app's existing client-side crisis patterns
  // (communityPostHelpers.containsCrisisLanguage — mirrors the server rules).
  const handleFreeTextSubmit = () => {
    const text = freeTextFeeling.trim();
    if (!text) return;
    if (containsCrisisLanguage(text)) {
      notify(isBm ? "Anda tidak sendirian. Mari lihat halaman Krisis." : isZh ? "你并不孤单。让我们看看危机页面。" : "You're not alone. Let's look at the Crisis page.");
      navigate("safety");
      setFreeTextFeeling("");
      return;
    }
    // Non-crisis text: show all tools so they can choose.
    setSelectedFeeling("All");
    notify(isBm ? "Lihat senarai alat di bawah — pilih yang paling sesuai." : isZh ? "请查看下方的工具列表——选择最适合你的。" : "See the tools below — pick whichever fits best.");
  };

  // After-tool check: open a tool and remember which one for the check.
  const openGuide = (guide: ToolkitGuide) => {
    setActiveGuide(guide);
    setAfterMoodToolId(guide.id);
    setAfterMood(null);
  };

  // If a guide detail view is active, render the GuideDetailScreen
  if (activeGuide) {
    return (
      <GuideDetailScreen
        guide={activeGuide}
        onBack={() => setActiveGuide(null)}
        onTalkToOny={handleTalkToOnyAboutGuide}
        onSaveToVault={onSaveToVault}
        onRecordCompletion={onRecordCompletion}
        helplines={MALAYSIAN_CRISIS_HELPLINES}
        notify={notify}
        lang={language}
        footerText={footerText}
        afterMood={afterMoodToolId === activeGuide.id ? afterMood : null}
        onAfterMood={(value: number | null) => {
          setAfterMood(value);
          if (value !== null && onRecordCompletion) {
            const mood: "better" | "same" | "worse" = value >= 4 ? "better" : value === 3 ? "same" : "worse";
            void onRecordCompletion(activeGuide.id, activeGuide.title, mood);
          }
        }}
      />
    );
  }

  return (
    <div
      className="toolkit-page"
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100%",
        background: "var(--theme-bg)",
        color: "var(--theme-text-primary)",
      }}
    >
      {/* 1. Page Header with back button */}
      <header
        className="toolkit-header"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 16px",
          background: "var(--theme-header-bg)",
          borderBottom: "1px solid var(--theme-border)",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <button
          type="button"
          onClick={back}
          aria-label={isBm ? "Kembali" : isZh ? "返回" : "Go back"}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            border: "none",
            background: "transparent",
            color: "var(--theme-text-primary)",
            fontSize: "var(--font-button)",
            fontWeight: 800,
            cursor: "pointer",
            minHeight: "44px",
            padding: "0 4px",
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          <span>{isBm ? "Kembali" : isZh ? "返回" : "Back"}</span>
        </button>

        <span
          style={{
            fontSize: "calc(15px * var(--font-scale, 1))",
            fontWeight: 900,
            letterSpacing: "-0.01em",
            color: "var(--theme-text-primary)",
          }}
        >
          {isBm ? "Peralatan" : isZh ? "心理工具箱" : "Toolkit"}
        </span>

        <button
          type="button"
          onClick={() => navigate("safety")}
          style={{
            border: "1px solid var(--theme-danger-border)",
            borderRadius: "100px",
            padding: "5px 10px",
            background: "var(--theme-danger-soft)",
            color: "var(--theme-danger)",
            fontSize: "calc(11px * var(--font-scale, 1))",
            fontWeight: 800,
            cursor: "pointer",
            minHeight: "36px",
          }}
          aria-label={isBm ? "Pergi ke talian krisis" : isZh ? "直达危机热线" : "Jump to crisis helplines"}
        >
          🚨 {isBm ? "Krisis" : isZh ? "热线" : "Crisis"}
        </button>
      </header>

      {/* Main Toolkit Body */}
      <main className="toolkit-content-pad" style={{ padding: "16px", flex: 1 }}>
        {/* Header Hero Card (Fixing the white-on-white bug!) */}
        <div
          className="toolkit-hero-card"
          style={{
            borderRadius: "24px",
            padding: "18px 20px",
            background: "var(--theme-surface)",
            border: "1.5px solid var(--theme-border)",
            boxShadow: "var(--theme-shadow-sm)",
            marginBottom: "20px",
            display: "flex",
            alignItems: "flex-start",
            gap: "14px",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "14px",
              background: "var(--theme-primary)",
              color: "var(--theme-on-primary)",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
              boxShadow: "var(--theme-shadow-primary)",
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          </div>

          <div>
            <h1
              style={{
                margin: "0 0 4px",
                fontSize: "var(--font-heading)",
                fontWeight: 900,
                color: "var(--theme-text-primary)",
                letterSpacing: "-0.01em",
              }}
            >
              {isBm ? "Peralatan Kesejahteraan" : isZh ? "心理工具箱" : "Toolkit"}
            </h1>
            <p
              style={{
                margin: 0,
                fontSize: "var(--font-body-sm)",
                color: "var(--theme-text-secondary)",
                lineHeight: 1.4,
              }}
            >
              {isBm
                ? "Alat kecil untuk menenangkan fikiran anda sekarang."
                : isZh
                ? "微小而实在的心理自护工具，为当下的身心带来平复。"
                : "Small tools for how you feel right now."}
            </p>
          </div>
        </div>

        {/* 2. Quick Relief Row (Top 3 Large Tappable Cards) */}
        <section style={{ marginBottom: "24px" }}>
          <h2
            style={{
              fontSize: "var(--font-body-sm)",
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--theme-primary)",
              margin: "0 0 12px",
            }}
          >
            ⚡ {isBm ? "Kelegaan Pantas" : isZh ? "即刻舒缓" : "Quick Relief"}
          </h2>

          <div
            className="toolkit-quick-relief-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
              gap: "12px",
            }}
          >
            <ToolCard
              id="quick_breathe"
              title={isBm ? "Bernafas" : isZh ? "静心呼吸" : "Breathe"}
              subtitle={isBm ? "Panduan 1 minit" : isZh ? "1分钟呼吸引导" : "1 min guided breath"}
              duration="1 min"
              iconType="breathe"
              onClick={handleOpenBreathe}
              lang={language}
            />

            <ToolCard
              id="quick_ground"
              title={isBm ? "Pembumian" : isZh ? "身心着陆" : "Ground yourself"}
              subtitle="5-4-3-2-1"
              duration="2 min"
              iconType="ground"
              onClick={handleOpenGrounding}
              lang={language}
            />

            <ToolCard
              id="quick_sounds"
              title={isBm ? "Bunyi Tenang" : isZh ? "疗愈白噪音" : "Calming sounds"}
              subtitle={
                isMusicPlaying
                  ? isBm ? "Sedang dimainkan" : isZh ? "正在播放中" : "Currently playing"
                  : isBm ? "Audio ambien" : isZh ? "432Hz 自然声学" : "Ambient audio"
              }
              duration={isMusicPlaying ? "Active" : "Music"}
              iconType="sound"
              isActive={isMusicPlaying}
              isPlayingSound={isMusicPlaying}
              onClick={handleToggleCalmingSounds}
              lang={language}
            />
          </div>
        </section>

        {/* 3. "How are you feeling?" Chips Filter */}
        <section style={{ marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
            <h2
              style={{
                fontSize: "var(--font-body)",
                fontWeight: 800,
                margin: 0,
                color: "var(--theme-text-primary)",
              }}
            >
              {isBm ? "Bagaimanakah perasaan anda sekarang?" : isZh ? "您此刻的心情是？" : "How are you feeling?"}
            </h2>

            {selectedFeeling !== "All" && (
              <button
                type="button"
                onClick={() => setSelectedFeeling("All")}
                style={{
                  border: "none",
                  background: "transparent",
                  fontSize: "calc(11px * var(--font-scale, 1))",
                  color: "var(--theme-primary)",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {isBm ? "Tunjuk Semua" : isZh ? "显示全部" : "Show All"}
              </button>
            )}
          </div>

          <FeelingFilterChips
            feelings={FEELING_OPTIONS as FeelingTag[]}
            selectedFeeling={selectedFeeling as FeelingTag}
            onSelectFeeling={(f: "All" | FeelingTag) => setSelectedFeeling(f === "All" ? "All" : (f as ToolkitFeeling))}
            lang={language}
          />

          {/* Free-text feeling input with crisis routing */}
          <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
            <input
              type="text"
              value={freeTextFeeling}
              onChange={(e) => setFreeTextFeeling(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleFreeTextSubmit();
              }}
              placeholder={isBm ? "Atau tulis perasaan anda…" : isZh ? "或者写下你的感受……" : "Or write how you feel…"}
              aria-label={isBm ? "Tulis perasaan anda" : isZh ? "写下你的感受" : "Write how you feel"}
              style={{
                flex: 1,
                minHeight: "44px",
                padding: "10px 14px",
                borderRadius: "12px",
                border: "1px solid var(--theme-border)",
                background: "var(--theme-surface)",
                color: "var(--theme-text-primary)",
                fontSize: "var(--font-body-sm)",
              }}
            />
            <button
              type="button"
              onClick={handleFreeTextSubmit}
              style={{
                minHeight: "44px",
                padding: "0 16px",
                borderRadius: "12px",
                border: "none",
                background: "var(--theme-primary)",
                color: "var(--theme-primary-contrast, #fff)",
                fontWeight: 800,
                cursor: "pointer",
                fontSize: "var(--font-body-sm)",
              }}
            >
              {isBm ? "Cari" : isZh ? "查找" : "Find"}
            </button>
          </div>

          {/* Recommended tools for this feeling (2-3 cards, or default) */}
          {recommendedGuides.length > 0 && (
            <div style={{ marginTop: "14px" }}>
              <p style={{ fontSize: "var(--font-body-sm)", fontWeight: 700, margin: "0 0 8px", color: "var(--theme-text-secondary)" }}>
                {selectedFeeling === "All"
                  ? isBm ? "Tak pasti? Cuba ini:" : isZh ? "不确定？试试这些：" : "Not sure? Try this:"
                  : isBm ? "Dicadangkan untuk anda:" : isZh ? "为你推荐：" : "Suggested for you:"}
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {recommendedGuides.map((guide) => (
                  <GuideCard key={"rec_" + guide.id} guide={guide} onClick={() => openGuide(guide)} lang={language} />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 4. Guides List (Consistent card style, no odd selected state) */}
        <section style={{ marginBottom: "28px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
            <h2
              style={{
                fontSize: "var(--font-body-sm)",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                color: "var(--theme-primary)",
                margin: 0,
              }}
            >
              📖 {isBm ? "Panduan Bantuan Diri" : isZh ? "自护指引库" : "Self-Help Guides"}
            </h2>

            <span style={{ fontSize: "calc(11px * var(--font-scale, 1))", opacity: 0.65, fontWeight: 700 }}>
              {filteredGuides.length} {isBm ? "panduan" : isZh ? "个指南" : "guides"}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {filteredGuides.map((guide) => (
              <div key={guide.id} style={{ position: "relative" }}>
                <GuideCard
                  guide={guide}
                  onClick={() => {
                    if (lockedGuideIds.includes(guide.id)) {
                      onLockedFeature?.(guide.id);
                      return;
                    }
                    setActiveGuide(guide);
                  }}
                  lang={language}
                />
                {lockedGuideIds.includes(guide.id) && (
                  <span
                    className="toolkit-guide-lock"
                    aria-hidden="true"
                    title={isBm ? "Pelan berbayar" : isZh ? "付费计划功能" : "Paid plan feature"}
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "10px",
                      width: "30px",
                      height: "30px",
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      background: "var(--theme-surface-soft, #eef2f1)",
                      color: "var(--theme-text-secondary, #5b6b66)",
                      pointerEvents: "none",
                    }}
                  >
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="11" width="16" height="9" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                    </svg>
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 5. Crisis Support Section pinned at bottom */}
        <div id="toolkit-crisis-bottom">
          <CrisisSupportSection
            helplines={MALAYSIAN_CRISIS_HELPLINES}
            notify={notify}
            lang={language}
          />
        </div>
      </main>
    </div>
  );
}

export default ToolkitPage;
