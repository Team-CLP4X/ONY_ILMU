// ============================================================================
// TASK 3c: Monthly Insights — a simple 30-day mood summary built from the
// user's daily check-ins: counts per mood, a small trend line, and the most
// common mood. Calm design, no medical claims, no scores, no fabricated
// data (empty states instead). EN/BM/ZH.
// ============================================================================
import { useMemo } from "react";
import { MOOD_ORDER, moodKeyFromLabel, moodLabelFromKey, type OnyMood } from "../MoodIcon";

export interface MoodEntryLike {
  id: number;
  level: number;
  emoji: string;
  label: string;
  note?: string;
  createdAt: string;
}

export interface MonthlyInsightsProps {
  entries: MoodEntryLike[];
  language?: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const COPY = {
  en: {
    title: "Monthly Insights",
    subtitle: "A gentle look at your last 30 days",
    window: "Last 30 days",
    mostCommon: "Most common mood",
    counts: "Check-ins per mood",
    trend: "Your 30-day mood trend",
    trendCaption:
      "Each dot is one check-in, placed by mood level. This is a simple reflection of what you recorded — not a diagnosis or a score.",
    checkIns: (n: number) => `${n} check-in${n === 1 ? "" : "s"} in this window`,
    empty: "No check-ins in the last 30 days yet.",
    emptyHint: "Daily mood check-ins will appear here. ONY will not invent data that does not exist.",
    days: "Days ago",
    today: "Today",
    none: "None yet",
  },
  bm: {
    title: "Wawasan Bulanan",
    subtitle: "Pandangan lembut tentang 30 hari terakhir anda",
    window: "30 hari terakhir",
    mostCommon: "Mood paling kerap",
    counts: "Daftar masuk mengikut mood",
    trend: "Trend mood 30 hari anda",
    trendCaption:
      "Setiap titik ialah satu daftar masuk, diletakkan mengikut tahap mood. Ini refleksi ringkas apa yang anda rekodkan — bukan diagnosis atau skor.",
    checkIns: (n: number) => `${n} daftar masuk dalam tempoh ini`,
    empty: "Belum ada daftar masuk dalam 30 hari terakhir.",
    emptyHint: "Daftar masuk mood harian akan dipaparkan di sini. ONY tidak akan mencipta data yang tiada.",
    days: "Hari lalu",
    today: "Hari ini",
    none: "Belum ada",
  },
  zh: {
    title: "月度洞察",
    subtitle: "温柔回顾您的过去 30 天",
    window: "最近 30 天",
    mostCommon: "最常见心情",
    counts: "各心情打卡次数",
    trend: "您的 30 天心情趋势",
    trendCaption:
      "每个点代表一次心情打卡，按心情程度排列。这只是对您所记录内容的简单呈现——不是诊断，也不是评分。",
    checkIns: (n: number) => `此期间 ${n} 次打卡`,
    empty: "最近 30 天还没有心情打卡。",
    emptyHint: "每日心情打卡会显示在这里。ONY 绝不捏造不存在的数据。",
    days: "天前",
    today: "今天",
    none: "暂无",
  },
};

const MOOD_COLOR: Record<OnyMood, string> = {
  difficult: "var(--globe-node-dim, #7c9cc4)",
  low: "#8fb8c9",
  okay: "#9fd0bd",
  good: "#f2c98a",
  great: "#f5b8a3",
};

/**
 * Simple 30-day mood summary. Pure display — no persistence, no scores, no
 * medical claims. Reads only what the user actually checked in.
 */
export function MonthlyInsights({ entries, language = "English" }: MonthlyInsightsProps) {
  const isBm = language === "Bahasa Melayu";
  const isZh = language === "中文";
  const c = isBm ? COPY.bm : isZh ? COPY.zh : COPY.en;

  const stats = useMemo(() => {
    const cutoff = Date.now() - 30 * MS_PER_DAY;
    const recent = entries
      .filter((e) => {
        const t = Date.parse(e.createdAt);
        return !Number.isNaN(t) && t >= cutoff;
      })
      .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
    const counts: Record<OnyMood, number> = { difficult: 0, low: 0, okay: 0, good: 0, great: 0 };
    for (const e of recent) counts[moodKeyFromLabel(e.label)] += 1;
    const maxCount = Math.max(...MOOD_ORDER.map((m) => counts[m]), 1);
    const mostCommon = MOOD_ORDER.reduce<OnyMood | null>((best, m) => {
      if (counts[m] === 0) return best;
      if (!best || counts[m] > counts[best]) return m;
      return best;
    }, null);
    return { recent, counts, maxCount, mostCommon };
  }, [entries]);

  return (
    <>
      <section className="page-pad">
        <div className="insights-window-chip" role="status">
          {c.window} · {c.checkIns(stats.recent.length)}
        </div>

        {stats.recent.length === 0 ? (
          <div className="card insights-empty">
            <strong>{c.empty}</strong>
            <p>{c.emptyHint}</p>
          </div>
        ) : (
          <>
            {/* Most common mood */}
            <div className="card insights-most-common">
              <span className="insights-label">{c.mostCommon}</span>
              <div className="insights-most-mood">
                <MoodGlyph mood={stats.mostCommon || "okay"} />
                <strong>{stats.mostCommon ? moodLabelFromKey(stats.mostCommon, language) : c.none}</strong>
                <small>{stats.counts[stats.mostCommon || "okay"] ?? 0}×</small>
              </div>
            </div>

            {/* Counts per mood */}
            <div className="card">
              <h3>{c.counts}</h3>
              <div className="insights-counts">
                {MOOD_ORDER.map((m) => (
                  <div key={m} className="insights-count-row">
                    <span className="insights-count-label">
                      <i style={{ background: MOOD_COLOR[m] }} aria-hidden="true" />
                      {moodLabelFromKey(m, language)}
                    </span>
                    <span className="insights-count-bar">
                      <b style={{ width: `${(stats.counts[m] / stats.maxCount) * 100}%`, background: MOOD_COLOR[m] }} />
                    </span>
                    <span className="insights-count-num">{stats.counts[m]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Trend line: one dot per check-in, x = days ago, y = mood level */}
            <div className="card">
              <h3>{c.trend}</h3>
              <div className="insights-trend" role="img" aria-label={c.trend}>
                <svg viewBox="0 0 300 120" preserveAspectRatio="none" className="insights-trend-svg">
                  {/* gridlines: one per mood level, 5 levels -> 4 rows */}
                  {[1, 2, 3, 4].map((i) => (
                    <line key={i} x1="0" x2="300" y1={i * 24} y2={i * 24} stroke="var(--theme-border, #e5e7eb)" strokeWidth="1" />
                  ))}
                  {stats.recent.map((e) => {
                    const t = Date.parse(e.createdAt);
                    const daysAgo = Math.max(0, Math.min(29, Math.floor((Date.now() - t) / MS_PER_DAY)));
                    const x = 295 - (daysAgo / 29) * 290; // newest on the right
                    const level = Math.max(1, Math.min(5, e.level || 3));
                    const y = 120 - level * 24;
                    return <circle key={e.id} cx={x} cy={y} r="4" fill={MOOD_COLOR[moodKeyFromLabel(e.label)]} opacity="0.85" />;
                  })}
                </svg>
                <div className="insights-trend-axis">
                  <small>30</small>
                  <small>{c.days}</small>
                  <small>0 · {c.today}</small>
                </div>
              </div>
              <p className="insights-caption">{c.trendCaption}</p>
            </div>
          </>
        )}

        <p className="disclaimer">
          <span aria-hidden="true">ℹ</span>
          {isBm
            ? "Ringkasan mesra ini hanya menerangkan semakan mood anda sendiri. Ia bukan penilaian klinikal atau diagnosis."
            : isZh
              ? "这份温和的总结仅呈现您自己的心情打卡，不构成临床评估或诊断。"
              : "This gentle summary only reflects your own mood check-ins. It is not a clinical assessment or diagnosis."}
        </p>
      </section>
    </>
  );
}

function MoodGlyph({ mood }: { mood: OnyMood }) {
  return (
    <span className="insights-mood-glyph" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="34" height="34">
        <defs>
          <linearGradient id={`ig-${mood}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={MOOD_COLOR[mood]} />
            <stop offset="100%" stopColor="var(--theme-surface-soft, #f1f5f4)" />
          </linearGradient>
        </defs>
        <circle cx="12" cy="12" r="10" fill={`url(#ig-${mood})`} />
        <circle cx="9" cy="10.5" r="1.2" fill="#26333b" />
        <circle cx="15" cy="10.5" r="1.2" fill="#26333b" />
        <path d={mood === "difficult" ? "M9 15.5c1-1 5-1 6 0" : mood === "low" ? "M9.5 15.5h5" : mood === "okay" ? "M9.5 15c1 .8 4.5.8 5.5 0" : "M9 14.6c1.2 1.4 4.8 1.4 6 0"} stroke="#26333b" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  );
}

export default MonthlyInsights;
