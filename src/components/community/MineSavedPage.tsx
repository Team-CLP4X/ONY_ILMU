// ITEM 3: "My posts" / "Saved" page presentation. Shared header (back + title
// + subtitle count + expanding search), segmented filter control with counts,
// compact time-grouped cards, anonymous mask indicator, archived dimming with
// inline Restore, Awaiting-review explanation, dedicated empty states.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FirestoreCommunityPost } from "../../firebase/firestore";
import type { AppLanguage } from "../../i18n/translations";
import { getCategoryLabel, formatFriendlyTime } from "../../i18n/translations";
import { PostMenu } from "./PostMenu";
import { prefersReducedMotion } from "../../utils/communityPostHelpers";
import type { SupportiveReactionType } from "../../utils/communityPostHelpers";

export type MineFilter = "all" | "published" | "archived" | "review";

export interface MinePostCardProps {
  post: FirestoreCommunityPost;
  language: AppLanguage;
  collapsing?: boolean;
  /** Saved page: show author display next to the room chip. */
  showAuthor?: boolean;
  savedPostIds: Set<string>;
  currentUid: string;
  onOpenPost: (post: FirestoreCommunityPost) => void;
  onSelectReaction: (postId: string, reaction: SupportiveReactionType) => void;
  onOpenComments: (postId: string) => void;
  onSaveToVault: (post: FirestoreCommunityPost) => void;
  onReportPost: (post: FirestoreCommunityPost) => void;
  onHidePost: (postId: string) => void;
  onEditPost?: (post: FirestoreCommunityPost) => void;
  onArchivePost?: (post: FirestoreCommunityPost) => void;
  onDeletePost?: (post: FirestoreCommunityPost) => void;
  onRestore?: (post: FirestoreCommunityPost) => void;
}

function relTime(iso: string, language: AppLanguage): string {
  void language;
  return formatFriendlyTime(iso, language as never);
}

function timeBucket(iso: string, language: AppLanguage): { key: string; label: string } {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const dayMs = 86400000;
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  const zh = language === "中文";
  const bm = language.includes("Melayu");
  if (then >= startOfToday) return { key: "today", label: zh ? "今天" : bm ? "Hari ini" : "Today" };
  if (then >= startOfToday - 6 * dayMs) return { key: "week", label: zh ? "本周" : bm ? "Minggu ini" : "This week" };
  if (then >= startOfToday - 30 * dayMs) return { key: "month", label: zh ? "本月" : bm ? "Bulan ini" : "This month" };
  return { key: "earlier", label: zh ? "更早" : bm ? "Lebih awal" : "Earlier" };
}

export function MinePostCard({
  post,
  language,
  collapsing = false,
  showAuthor = false,
  savedPostIds,
  currentUid,
  onOpenPost,
  onSelectReaction,
  onOpenComments,
  onSaveToVault,
  onReportPost,
  onHidePost,
  onEditPost,
  onArchivePost,
  onDeletePost,
  onRestore,
}: MinePostCardProps) {
  const zh = language === "中文";
  const bm = language.includes("Melayu");
  const isOwn = post.authorId === currentUid.trim();
  const flagged = post.moderationStatus === "flagged_review" || post.crisisFlagged === true;
  const archived = post.archived === true;

  const chip = flagged
    ? { label: zh ? "待审核" : bm ? "Menunggu semakan" : "Awaiting review", kind: "review" as const }
    : archived
      ? { label: zh ? "已归档" : bm ? "Diarkib" : "Archived", kind: "archived" as const }
      : { label: zh ? "已发布" : bm ? "Diterbitkan" : "Published", kind: "published" as const };

  const reactions = post.likeRecords?.length ?? 0;
  const comments = post.comments?.length ?? 0;
  const isAnonymous = (post.author || "").trim() === "Anonymous";

  return (
    <article
      className={
        "mine-card" +
        (archived ? " is-archived" : "") +
        (flagged ? " is-review" : "") +
        (collapsing ? " is-collapsing" : "")
      }
      onClick={() => onOpenPost(post)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpenPost(post); }
      }}
      aria-label={post.title || relTime(post.createdAt, language)}
    >
      <div className="mine-card-top">
        {isOwn && (
          <span className={`post-status-chip kind-${chip.kind}`}>{chip.label}</span>
        )}
        {post.edited === true && (
          <span className="post-edited-chip">{zh ? "已编辑" : bm ? "diedit" : "Edited"}</span>
        )}
        <time className="mine-card-time">{relTime(post.createdAt, language)}</time>
        {isAnonymous && (
          <span className="mine-anon-mask" title={zh ? "匿名发布" : bm ? "Diterbitkan tanpa nama" : "Posted anonymously"}>
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 11h18M5 11a7 7 0 0 1 14 0M5 11a7 7 0 0 0 14 0M4 15h16M8 4l1 3M16 4l-1 3" />
            </svg>
            {zh ? "匿名" : bm ? "Tanpa nama" : "Anonymous"}
          </span>
        )}
        <MenuSlot
          post={post}
          language={language}
          isOwn={isOwn}
          archived={archived}
          savedPostIds={savedPostIds}
          onOpenComments={onOpenComments}
          onSaveToVault={onSaveToVault}
          onReportPost={onReportPost}
          onHidePost={onHidePost}
          onEditPost={onEditPost}
          onArchivePost={onArchivePost}
          onDeletePost={onDeletePost}
        />
      </div>

      <h3 className="mine-card-title">{post.title || (zh ? "（无标题）" : bm ? "(tiada tajuk)" : "(no title)")}</h3>
      <p className="mine-card-body">{(post.body || "").slice(0, 200)}</p>

      {flagged && (
        <p className="mine-card-note">
          {zh
            ? "正在审核中；在完成检查之前其他人无法看到。"
            : bm
              ? "Dalam semakan; orang lain tidak dapat melihatnya sehingga semakan selesai."
              : "In review; other people can't see it until the check completes."}
        </p>
      )}

      <div className="mine-card-footer">
        <span className="mine-card-room">
          {showAuthor && (
            <span className="mine-card-author-name">
              {(post.author || "Anonymous").replace(" · ONY profile", "")} ·{" "}
            </span>
          )}
          {getCategoryLabel(post.category || "General", language as never)}
          {post.audioUrl && (
            <span className="mine-audio-badge" aria-label={zh ? "包含语音" : bm ? "Mengandungi audio" : "has audio"}>
              <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              </svg>
            </span>
          )}
        </span>
        <span className="mine-card-stats">
          <span aria-label={`${reactions} reactions`}>🤗 {reactions}</span>
          <span aria-label={`${comments} comments`}>💬 {comments}</span>
        </span>
      </div>

      {archived && onRestore && (
        <button
          type="button"
          className="mine-restore-btn"
          onClick={(e) => { e.stopPropagation(); onRestore(post); }}
        >
          {zh ? "恢复" : bm ? "Pulihkan" : "Restore"}
        </button>
      )}

    </article>
  );
}

// ITEM 1/2: real PostMenu on my-posts/saved cards (same item rules as feed
// cards; action sheet below 600px, popover at 600+).
function MenuSlot(props: {
  post: FirestoreCommunityPost;
  language: AppLanguage;
  isOwn: boolean;
  archived: boolean;
  savedPostIds: Set<string>;
  onOpenComments: (postId: string) => void;
  onSaveToVault: (post: FirestoreCommunityPost) => void;
  onReportPost: (post: FirestoreCommunityPost) => void;
  onHidePost: (postId: string) => void;
  onEditPost?: (post: FirestoreCommunityPost) => void;
  onArchivePost?: (post: FirestoreCommunityPost) => void;
  onDeletePost?: (post: FirestoreCommunityPost) => void;
}) {
  const { post, isOwn, archived, onOpenComments, onSaveToVault, onReportPost, onHidePost, onEditPost, onArchivePost, onDeletePost } = props;
  return (
    <PostMenu
      post={post}
      shouldOfferTranslate={false}
      showTranslation={false}
      hasTranslatedCache={false}
      isTranslating={false}
      onToggleTranslation={() => {}}
      onCopyPost={() => {
        const text = `${post.title}

${post.body}`;
        void navigator.clipboard?.writeText(text).catch(() => {});
      }}
      onHidePost={() => onHidePost(post.id)}
      onOpenReportSheet={() => onReportPost(post)}
      isOwnPost={isOwn}
      isArchived={archived}
      onEditPost={onEditPost ? () => onEditPost(post) : undefined}
      onArchivePost={onArchivePost ? () => onArchivePost(post) : undefined}
      onDeletePost={onDeletePost ? () => onDeletePost(post) : undefined}
    />
  );
}

export interface MineSavedPageProps {
  kind: "mine" | "saved";
  language: AppLanguage;
  posts: FirestoreCommunityPost[];
  savedPostIds: Set<string>;
  currentUid: string;
  loading: boolean;
  error?: string | null;
  onBack: () => void;
  onCreatePost: () => void;
  onRetry?: () => void;
  cardProps: Omit<MinePostCardProps, "post" | "language" | "savedPostIds" | "currentUid">;
  onRemoveSaved?: (postId: string) => void;
}

export function MineSavedPage({
  kind,
  language,
  posts,
  savedPostIds,
  currentUid,
  loading,
  error,
  onBack,
  onCreatePost,
  onRetry,
  cardProps,
  onRemoveSaved,
}: MineSavedPageProps) {
  const zh = language === "中文";
  const bm = language.includes("Melayu");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [collapsingId, setCollapsingId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const savedScrollRef = useRef(0);
  const scrollKey = kind === "mine" ? "ony-mine-scroll" : "ony-saved-scroll";
  const filterKey = kind === "mine" ? "ony-mine-filter" : "ony-saved-filter";
  savedScrollRef.current = (() => {
    try { return Number(sessionStorage.getItem(scrollKey) || "0") || 0; } catch { return 0; }
  })();

  // Restore filter across remounts (returning from post detail recreates the
  // Community view, so the page unmounts).
  const [filter, setFilterState] = useState<MineFilter>(() => {
    try {
      const v = sessionStorage.getItem(filterKey);
      if (v === "all" || v === "published" || v === "archived" || v === "review") return v;
    } catch { /* ignore */ }
    return "all";
  });
  const setFilter = (f: MineFilter) => {
    setFilterState(f);
    try { sessionStorage.setItem(filterKey, f); } catch { /* ignore */ }
  };

  const counts = useMemo(() => {
    if (kind !== "mine") return null;
    const mine = posts.filter((p) => p.authorId === currentUid.trim());
    return {
      all: mine.length,
      published: mine.filter((p) => p.archived !== true && p.moderationStatus !== "flagged_review" && p.crisisFlagged !== true).length,
      archived: mine.filter((p) => p.archived === true).length,
      review: mine.filter((p) => p.moderationStatus === "flagged_review" || p.crisisFlagged === true).length,
    };
  }, [kind, posts, currentUid]);

  const visible = useMemo(() => {
    let list = posts;
    if (kind === "mine") {
      list = list.filter((p) => p.authorId === currentUid.trim());
      if (filter === "published") list = list.filter((p) => p.archived !== true && p.moderationStatus !== "flagged_review" && p.crisisFlagged !== true);
      if (filter === "archived") list = list.filter((p) => p.archived === true);
      if (filter === "review") list = list.filter((p) => p.moderationStatus === "flagged_review" || p.crisisFlagged === true);
    } else {
      list = list.filter((p) => savedPostIds.has(p.id));
    }
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((p) => `${p.title} ${p.body}`.toLowerCase().includes(q));
    return [...list].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  }, [kind, posts, savedPostIds, currentUid, filter, query]);

  // Restore scroll position when returning from post detail. The page scroll
  // area is .main-content (BUG 1 single-scroll-area rule), so save/restore
  // there, persisted for the Community remount.
  const onMainScroll = useCallback(() => {
    const el = document.querySelector(".main-content");
    if (!el) return;
    savedScrollRef.current = el.scrollTop;
    try { sessionStorage.setItem(scrollKey, String(Math.round(el.scrollTop))); } catch { /* ignore */ }
  }, [scrollKey]);

  useEffect(() => {
    const main = document.querySelector(".main-content");
    if (!main) return;
    const t = window.setTimeout(() => {
      try {
        const v = Number(sessionStorage.getItem(scrollKey) || "0");
        if (v > 0) main.scrollTop = v;
      } catch { /* ignore */ }
    }, 80);
    // The page's single scroll area is .main-content; track its scroll so the
    // position survives leaving (post detail) and re-entering this page.
    main.addEventListener("scroll", onMainScroll);
    return () => {
      window.clearTimeout(t);
      main.removeEventListener("scroll", onMainScroll);
    };
  }, [scrollKey, onMainScroll]);

  const grouped = useMemo(() => {
    const groups: { key: string; label: string; posts: FirestoreCommunityPost[] }[] = [];
    for (const p of visible) {
      const b = timeBucket(p.createdAt, language);
      const last = groups[groups.length - 1];
      if (last && last.key === b.key) last.posts.push(p);
      else groups.push({ key: b.key, label: b.label, posts: [p] });
    }
    return groups;
  }, [visible, language]);

  // ITEM 5: i18n plural rules — "1 post" / "5 posts" / "No posts";
  // "1 saved post" / "3 saved posts" / "No saved posts". BM has no plural
  // inflection; ZH has none either.
  const countLabel = (() => {
    const n = visible.length;
    if (kind === "mine") {
      if (n === 0) return zh ? "暂无帖子" : bm ? "Tiada hantaran" : "No posts";
      if (n === 1) return zh ? "1 条帖子" : bm ? "1 hantaran" : "1 post";
      return zh ? `${n} 条帖子` : bm ? `${n} hantaran` : `${n} posts`;
    }
    if (n === 0) return zh ? "暂无保存" : bm ? "Tiada simpanan" : "No saved posts";
    if (n === 1) return zh ? "1 条已保存" : bm ? "1 simpanan" : "1 saved post";
    return zh ? `${n} 条已保存` : bm ? `${n} simpanan` : `${n} saved posts`;
  })();

  const seg = (label: string, key: MineFilter, n: number) => (
    <button
      key={key}
      type="button"
      className={"mine-seg-btn" + (filter === key ? " active" : "")}
      onClick={() => setFilter(key)}
      aria-pressed={filter === key}
    >
      {label} ({n})
    </button>
  );

  return (
    <div className="mine-page">
      <header className="mine-page-header">
        <button type="button" className="mine-back-btn" onClick={onBack} aria-label={zh ? "返回" : bm ? "Kembali" : "Back"}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <div className="mine-header-copy">
          <h3 className="mine-page-title">{zh ? (kind === "mine" ? "我的帖子" : "已保存") : bm ? (kind === "mine" ? "Hantaran saya" : "Disimpan") : (kind === "mine" ? "My posts" : "Saved")}</h3>
          <small className="mine-page-sub">{countLabel}</small>
        </div>
        <button
          type="button"
          className={"mine-search-toggle" + (searchOpen ? " active" : "")}
          onClick={() => { setSearchOpen((v) => !v); if (searchOpen) setQuery(""); }}
          aria-expanded={searchOpen}
          aria-label={zh ? "搜索" : bm ? "Cari" : "Search"}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
        </button>
      </header>

      {searchOpen && (
        <div className="mine-search-field">
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={zh ? "搜索…" : bm ? "Cari…" : "Search…"}
            aria-label={zh ? "搜索" : bm ? "Cari" : "Search"}
          />
        </div>
      )}

      {kind === "mine" && counts && counts.all > 0 && (
        <div className="mine-seg" role="group" aria-label={zh ? "筛选" : bm ? "Tapis" : "Filter"}>
          {seg(zh ? "全部" : bm ? "Semua" : "All", "all", counts.all)}
          {seg(zh ? "已发布" : bm ? "Diterbitkan" : "Published", "published", counts.published)}
          {seg(zh ? "已归档" : bm ? "Diarkib" : "Archived", "archived", counts.archived)}
          {counts.review > 0 && seg(zh ? "待审核" : bm ? "Menunggu semakan" : "Awaiting review", "review", counts.review)}
        </div>
      )}

      <div className="mine-scroll" ref={scrollRef} >
        {error && (
          <div className="mine-error">
            <p>{error}</p>
            {onRetry && <button type="button" className="mine-retry-btn" onClick={onRetry}>{zh ? "重试" : bm ? "Cuba lagi" : "Retry"}</button>}
          </div>
        )}

        {loading && visible.length === 0 && (
          <div className="mine-skeleton-list" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="mine-skeleton-card">
                <span className="skeleton-line w-40" />
                <span className="skeleton-line w-85 h-lg" />
                <span className="skeleton-line w-100" />
                <span className="skeleton-line w-70" />
              </div>
            ))}
          </div>
        )}

        {!loading && visible.length === 0 && kind === "mine" && (
          query.trim() ? (
            <div className="mine-empty">
              <span className="mine-empty-emoji" aria-hidden="true">🔍</span>
              <h4>{zh ? "没有帖子符合您的搜索" : bm ? "Tiada hantaran sepadan dengan carian anda" : "No posts match your search"}</h4>
            </div>
          ) : filter === "archived" ? (
            <div className="mine-empty">
              <span className="mine-empty-emoji" aria-hidden="true">🗂</span>
              <h4>{zh ? "还没有归档帖子。" : bm ? "Tiada hantaran diarkibkan." : "Nothing archived."}</h4>
              <p>{zh ? "归档的帖子仅您可见，可随时恢复。" : bm ? "Hantaran diarkibkan kekal peribadi kepada anda dan boleh dipulihkan pada bila-bila masa." : "Archived posts stay private to you and can be restored anytime."}</p>
            </div>
          ) : (
            <div className="mine-empty">
              <span className="mine-empty-emoji" aria-hidden="true">🌱</span>
              <h4>{zh ? "您还没有分享过任何内容" : bm ? "Anda belum berkongsi apa-apa lagi" : "You haven't shared anything yet"}</h4>
              <p>{zh ? "从小事开始也没关系 — 社区欢迎您。" : bm ? "Perkalaan kecil pun tak apa — komuniti mengalu-alukan anda." : "Small is fine — the community welcomes you."}</p>
              <button type="button" className="mine-empty-btn" onClick={onCreatePost}>
                {zh ? "发布帖子" : bm ? "Buat siaran" : "Create post"}
              </button>
            </div>
          )
        )}

        {!loading && visible.length === 0 && kind === "saved" && (
          <div className="mine-empty">
            <span className="mine-empty-emoji" aria-hidden="true">🔖</span>
            <h4>{zh ? "您保存的帖子将显示在这里" : bm ? "Hantaran yang anda simpan akan muncul di sini" : "Posts you save will appear here"}</h4>
          </div>
        )}

        {grouped.map((g) => (
          <section key={g.key} className="mine-group">
            <h5 className="mine-group-label">{g.label}</h5>
            {g.posts.map((p) => (
              <MinePostCard
                key={p.id}
                post={p}
                language={language}
                collapsing={collapsingId === p.id}
                showAuthor={kind === "saved"}
                savedPostIds={savedPostIds}
                currentUid={currentUid}
                {...cardProps}
                onDeletePost={
                  cardProps.onDeletePost
                    ? (post) => {
                        setCollapsingId(post.id);
                        window.setTimeout(() => {
                          setCollapsingId(null);
                          cardProps.onDeletePost?.(post);
                        }, prefersReducedMotion() ? 0 : 190);
                      }
                    : undefined
                }
              />
            ))}
          </section>
        ))}

        {kind === "saved" && onRemoveSaved &&
          [...savedPostIds]
            .filter((id) => !posts.some((p) => p.id === id))
            .map((id) => (
              <div key={id} className="saved-unavailable-card">
                <span className="saved-unavailable-icon" aria-hidden="true">🗂</span>
                <div className="saved-unavailable-copy">
                  <strong>{zh ? "已不可用" : bm ? "Tiada lagi tersedia" : "No longer available"}</strong>
                  <small>{zh ? "这条帖子已被作者删除或隐藏。" : bm ? "Siaran ini telah dipadam atau disembunyikan oleh penulisnya." : "This post was deleted or hidden by its author."}</small>
                </div>
                <button type="button" className="saved-remove-btn" onClick={() => onRemoveSaved(id)}>
                  {zh ? "移除" : bm ? "Buang" : "Remove"}
                </button>
              </div>
            ))}
      </div>
    </div>
  );
}

export default MineSavedPage;
