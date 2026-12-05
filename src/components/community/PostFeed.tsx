import { useCallback, useEffect, useRef, useState } from "react";
import type { FirestoreCommunityPost } from "../../firebase/firestore";
import { getCategoryLabel, type AppLanguage } from "../../i18n/translations";
import {
  prefersReducedMotion,
  type SupportiveReactionType,
} from "../../utils/communityPostHelpers";
import { CaughtUpCard } from "./CaughtUpCard";
import { PostListCard } from "./PostListCard";

export interface PostFeedProps {
  posts: FirestoreCommunityPost[];
  selectedCategory: string;
  // Kept for API compatibility with older callers; the snap-pager "feed"
  // mode was removed (BUG 1) — every view renders the compact list now.
  viewMode?: "list" | "feed";
  loading: boolean;
  hasSearchQuery: boolean;
  currentUid: string;
  currentUserName: string;
  savedPostIds: Set<string>;
  onScrollCollapseChange?: (collapsed: boolean) => void;
  onPostViewed?: (postId: string) => void;
  onOpenPostDetail?: (post: FirestoreCommunityPost) => void;
  onSelectReaction: (postId: string, reaction: SupportiveReactionType) => void;
  onOpenComments: (postId: string) => void;
  onSaveToVault: (post: FirestoreCommunityPost) => void;
  onReportPost: (post: FirestoreCommunityPost) => void;
  onHidePost: (postId: string) => void;
  onEditPost?: (post: FirestoreCommunityPost) => void;
  onArchivePost?: (post: FirestoreCommunityPost) => void;
  onDeletePost?: (post: FirestoreCommunityPost) => void;
  /** Optional per-post status chip (My posts view). */
  statusChipFor?: (post: FirestoreCommunityPost) => { label: string; kind: "published" | "archived" } | null;
  onOpenHelp?: () => void;
  onCreatePost: () => void;
  onResetSearch?: () => void;
  onRefresh?: () => Promise<void>;
  onLoadMore?: () => void;
  notify: (msg: string) => void;
  language: AppLanguage;
}

export function PostFeed({
  posts,
  selectedCategory,
  loading,
  hasSearchQuery,
  currentUid,
  currentUserName,
  savedPostIds,
  onScrollCollapseChange,
  onPostViewed,
  onOpenPostDetail,
  onSelectReaction,
  onOpenComments,
  onSaveToVault,
  onReportPost,
  onHidePost,
  onEditPost,
  onArchivePost,
  onDeletePost,
  statusChipFor,
  onCreatePost,
  onResetSearch,
  onRefresh,
  onLoadMore,
  notify,
  language,
}: PostFeedProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [visibleListCount, setVisibleListCount] = useState(14);
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());

  const touchStartYRef = useRef<number | null>(null);
  const pullingRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    setVisibleListCount(14);
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [selectedCategory, posts.length === 0]);

  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    onScrollCollapseChange?.(el.scrollTop > 36);
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 240 && visibleListCount < posts.length) {
      setVisibleListCount((prev) => Math.min(posts.length, prev + 10));
    }
  }, [visibleListCount, posts.length, onScrollCollapseChange]);

  const handleBackToTop = useCallback(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    }
  }, [reducedMotion]);

  const triggerRefresh = useCallback(async () => {
    if (refreshing || !onRefresh) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
      setPullDistance(0);
    }
  }, [refreshing, onRefresh]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const el = containerRef.current;
    if (!el || el.scrollTop > 4 || refreshing || !onRefresh) {
      touchStartYRef.current = null;
      return;
    }
    touchStartYRef.current = e.touches[0].clientY;
    pullingRef.current = true;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!pullingRef.current || touchStartYRef.current === null) return;
    const el = containerRef.current;
    if (!el || el.scrollTop > 4) {
      pullingRef.current = false;
      setPullDistance(0);
      return;
    }
    const delta = e.touches[0].clientY - touchStartYRef.current;
    if (delta > 0) {
      setPullDistance(Math.min(72, Math.round(delta * 0.45)));
    } else {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = () => {
    if (pullingRef.current && pullDistance >= 48) {
      void triggerRefresh();
    } else {
      setPullDistance(0);
    }
    pullingRef.current = false;
    touchStartYRef.current = null;
  };

  useEffect(() => {
    if (!onPostViewed || posts.length === 0) return;
    posts.slice(0, visibleListCount).forEach((p) => onPostViewed(p.id));
  }, [posts, visibleListCount, onPostViewed]);

  const refreshLabel = refreshing
    ? language === "Bahasa Melayu"
      ? "Menyegar semula…"
      : language === "中文"
        ? "正在刷新…"
        : "Refreshing…"
    : pullDistance >= 48
      ? language === "Bahasa Melayu"
        ? "Lepaskan untuk muat semula"
        : language === "中文"
          ? "松开即可刷新"
          : "Release to refresh"
      : language === "Bahasa Melayu"
        ? "Tarik untuk muat semula"
        : language === "中文"
          ? "下拉刷新动态"
          : "Pull to refresh";

  if (loading && posts.length === 0) {
    return (
      <div className="post-feed-list-wrap">
        <div
          className="post-feed-skeleton"
          aria-busy="true"
          aria-label={
            language === "Bahasa Melayu"
              ? "Memuatkan siaran komuniti"
              : language === "中文"
                ? "正在加载社区帖子"
                : "Loading community posts"
          }
        >
          <div className="skeleton-head">
            <span className="skeleton-circle" />
            <div className="skeleton-lines">
              <span className="skeleton-line w-40" />
              <span className="skeleton-line w-28" />
            </div>
          </div>
          <span className="skeleton-line w-85 h-lg" />
          <span className="skeleton-line w-100" />
          <span className="skeleton-line w-92" />
          <span className="skeleton-line w-70" />
          <div className="skeleton-footer">
            <span className="skeleton-pill" />
            <span className="skeleton-pill" />
          </div>
        </div>
      </div>
    );
  }

  if (posts.length === 0) {
    const catLabel = getCategoryLabel(selectedCategory, language);
    const emptyTitle = hasSearchQuery
      ? language === "Bahasa Melayu"
        ? "Tiada siaran sepadan dengan carian anda."
        : language === "中文"
          ? "暂无符合搜索条件的帖子。"
          : "No stories match your search."
      : selectedCategory && selectedCategory !== "All"
        ? language === "Bahasa Melayu"
          ? `Belum ada cerita dalam ${catLabel} lagi. Jadilah yang pertama berkongsi.`
          : language === "中文"
            ? `「${catLabel}」还没有故事，来做第一个分享的人吧。`
            : `No stories here yet. Be the first to share.`
        : language === "Bahasa Melayu"
          ? "Belum ada cerita di sini lagi. Jadilah yang pertama berkongsi."
          : language === "中文"
            ? "这里还没有故事，来做第一个分享的人吧。"
            : "No stories here yet. Be the first to share.";

    const createLabel =
      language === "Bahasa Melayu"
        ? "Tulis cerita"
        : language === "中文"
          ? "写下第一篇分享"
          : "Share a story";

    const resetLabel =
      language === "Bahasa Melayu"
        ? "Kosongkan carian"
        : language === "中文"
          ? "清除搜索"
          : "Clear search";

    return (
      <div className="post-feed-list-wrap">
        <div className="post-feed-empty-state">
          <span className="post-empty-emoji" aria-hidden="true">
            🌱
          </span>
          <h3>{emptyTitle}</h3>
          <div className="post-empty-actions">
            <button
              type="button"
              className="caught-up-btn primary"
              onClick={onCreatePost}
            >
              {createLabel}
            </button>
            {hasSearchQuery && onResetSearch && (
              <button
                type="button"
                className="caught-up-btn secondary"
                onClick={onResetSearch}
              >
                {resetLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // COMPACT LIST (BUG 1): one scroll area, cards hug their content, no
  // scroll-snap, no pager counter, no dots. One screen of scrolling moves
  // several cards.
  const slicedPosts = posts.slice(0, visibleListCount);
  return (
    <div className="post-feed-list-wrap">
      {(pullDistance > 8 || refreshing) && (
        <div
          className="post-pull-refresh-pill"
          style={{
            transform: `translate(-50%, ${Math.min(18, Math.round(pullDistance * 0.25))}px)`,
          }}
          aria-live="polite"
        >
          <span className={refreshing ? "pull-spin" : ""} aria-hidden="true">
            ↻
          </span>
          <span>{refreshLabel}</span>
        </div>
      )}

      <div
        ref={containerRef}
        className="post-list-scroll"
        onScroll={handleScroll}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {slicedPosts.map((post) => (
          <PostListCard
            key={post.id}
            post={post}
            currentUid={currentUid}
            currentUserName={currentUserName}
            isSaved={savedPostIds.has(post.id)}
            onOpenPost={(p) => {
              onPostViewed?.(p.id);
              if (onOpenPostDetail) {
                onOpenPostDetail(p);
              } else {
                onOpenComments(p.id);
              }
            }}
            onSelectReaction={onSelectReaction}
            onOpenComments={onOpenComments}
            onSaveToVault={onSaveToVault}
            onReportPost={onReportPost}
            onHidePost={onHidePost}
            onEditPost={onEditPost}
            onArchivePost={onArchivePost}
            onDeletePost={onDeletePost}
            statusChip={statusChipFor ? statusChipFor(post) : null}
            notify={notify}
          />
        ))}

        {visibleListCount < posts.length && (
          <button
            type="button"
            className="post-load-more-btn"
            onClick={() =>
              setVisibleListCount((prev) => Math.min(posts.length, prev + 10))
            }
          >
            {language === "Bahasa Melayu"
              ? "Muat lagi siaran"
              : language === "中文"
                ? "加载更多动态"
                : "Load more stories"}
          </button>
        )}

        <CaughtUpCard
          variant="list"
          onCreatePost={onCreatePost}
          onBackToTop={handleBackToTop}
          language={language}
        />
      </div>
    </div>
  );
}

export default PostFeed;
