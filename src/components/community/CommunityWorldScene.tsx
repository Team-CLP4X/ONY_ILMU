// ============================================================================
// COMMUNITY GARDEN DIORAMA — interactive floating-island scene.
//
// Replaces the flat terrace grid with a layered, pannable diorama:
//   - scene config from src/content/communityScene.ts (add/move rooms there)
//   - camera pans vertically; 3 parallax layers (sky / island / foreground)
//   - each room is a large tappable object with an integrated lantern badge
//   - tapping glides the camera to the object and opens a themed room sheet
//   - ambient effects (fireflies, stars, glow) are CSS-only and fully static
//     under prefers-reduced-motion
//   - placeholder art is original inline SVG (LandmarkArt); real WebP art can
//     replace it via imagePath in the scene config with no code changes
//
// UI-only: data comes from the same props as before (categories + posts).
// ============================================================================

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { OverlayPortal } from "./OverlayLayer";
import { SheetActionBar } from "./SheetActionBar";
import type { FirestoreCommunityPost } from "../../firebase/firestore";
import {
  formatFriendlyTime,
  getCategoryLabel,
  type AppLanguage,
} from "../../i18n/translations";
import {
  getLandmarkSubtitle,
  getLandmarkTitle,
  getMoodTargetLandmark,
  loadDeskListModePref,
  parseAuthorDisplay,
  prefersReducedMotion,
  saveDeskListModePref,
  triggerSubtleHaptic,
  type MoodChipId,
  type WorldCategoryItem,
} from "../../utils/communityPostHelpers";
import {
  MASCOT_POSITION,
  SCENE_HEIGHT_FACTOR,
  SCENE_ROOMS,
  isLocalDaytime,
  type SceneRoomConfig,
} from "../../content/communityScene";
import { LandmarkArt } from "./Landmark";
import { MoodChips } from "./MoodChips";
import { CompanionAvatar } from "../CompanionAvatar";

export interface CommunityWorldSceneProps {
  categories: WorldCategoryItem[];
  allVisiblePosts: FirestoreCommunityPost[];
  searchOpen: boolean;
  searchQuery: string;
  onToggleSearch: () => void;
  onSearchChange: (value: string) => void;
  onSelectCategory: (category: string) => void;
  onSelectSearchPost: (post: FirestoreCommunityPost) => void;
  onOpenFeedWithSearch: () => void;
  onCreatePostInRoom: (category: string) => void;
  onOpenPost: (post: FirestoreCommunityPost) => void;
  /** ITEM 2: switch to the accessible grid view ("List of places"). */
  onShowGrid?: () => void;
  /** Header icon buttons: My posts / Saved */
  myPostCount?: number;
  savedPostCount?: number;
  onOpenMyPosts?: () => void;
  onOpenSavedPosts?: () => void;
  language: AppLanguage;
}

export function CommunityWorldScene({
  categories,
  allVisiblePosts,
  searchOpen,
  searchQuery,
  onToggleSearch,
  onSearchChange,
  onSelectCategory,
  onSelectSearchPost,
  onOpenFeedWithSearch,
  onCreatePostInRoom,
  onOpenPost,
  onShowGrid,
  myPostCount = 0,
  savedPostCount = 0,
  onOpenMyPosts,
  onOpenSavedPosts,
  language,
}: CommunityWorldSceneProps) {
  const [listMode, setListMode] = useState<boolean>(() => loadDeskListModePref());
  const [selectedMood, setSelectedMood] = useState<MoodChipId | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    prefersReducedMotion(),
  );
  const [daytime, setDaytime] = useState<boolean>(() => isLocalDaytime());
  const [openRoom, setOpenRoom] = useState<SceneRoomConfig | null>(null);
  const [scrollBeforeSheet, setScrollBeforeSheet] = useState(0);
  const [activeGlide, setActiveGlide] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const objectRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const glideTimerRef = useRef<number | null>(null);

  const isBm = language.includes("Melayu") || language.includes("bm");
  const isZh = language.includes("中文") || language.includes("zh");
  const closeRoomSheetLabel = isBm ? "Kembali ke taman" : isZh ? "返回花园" : "Back to the garden";

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const onVisible = () => setDaytime(isLocalDaytime());
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    return () => {
      if (glideTimerRef.current !== null) window.clearTimeout(glideTimerRef.current);
    };
  }, []);

  const highlightedCategory = useMemo(
    () => getMoodTargetLandmark(selectedMood, categories),
    [selectedMood, categories],
  );

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const searchMatches = useMemo(() => {
    if (!trimmedQuery) return [];
    return allVisiblePosts.filter((p) => {
      const hay = `${p.title} ${p.body} ${p.author} ${p.category}`.toLowerCase();
      return hay.includes(trimmedQuery);
    });
  }, [allVisiblePosts, trimmedQuery]);

  const categoryInfo = useMemo(() => {
    const map = new Map<string, WorldCategoryItem>();
    for (const c of categories) map.set(c.category.toLowerCase(), c);
    return map;
  }, [categories]);

  const roomsWithCounts = useMemo(
    () =>
      SCENE_ROOMS.map((room) => {
        const info = categoryInfo.get(room.category.toLowerCase());
        return {
          room,
          postCount: info?.postCount ?? 0,
          unseenCount: info?.unseenCount ?? 0,
          isHighlighted:
            Boolean(highlightedCategory) &&
            highlightedCategory?.toLowerCase() === room.category.toLowerCase(),
        };
      }),
    [categoryInfo, highlightedCategory],
  );

  const handleParallax = () => {
    if (reducedMotion || !scrollRef.current) return;
    const el = scrollRef.current;
    const y = el.scrollTop;
    const sky = el.querySelector<HTMLElement>(".diorama-layer-sky");
    const foreground = el.querySelector<HTMLElement>(".diorama-layer-foreground");
    if (sky) sky.style.transform = `translateY(${y * 0.12}px)`;
    if (foreground) foreground.style.transform = `translateY(${y * -0.55}px)`;
  };

  const glideCameraToObject = (room: SceneRoomConfig) => {
    const el = scrollRef.current;
    if (!el || reducedMotion) return;
    const targetY =
      (room.yPercent / 100) * (el.scrollHeight - el.clientHeight) -
      el.clientHeight * 0.25;
    el.scrollTo({ top: Math.max(0, targetY), behavior: "smooth" });
    setActiveGlide(room.id);
    if (glideTimerRef.current !== null) window.clearTimeout(glideTimerRef.current);
    glideTimerRef.current = window.setTimeout(() => setActiveGlide(null), 450);
  };

  const handleRoomTap = (room: SceneRoomConfig) => {
    triggerSubtleHaptic(10);
    glideCameraToObject(room);
    const delay = reducedMotion ? 0 : 260;
    window.setTimeout(() => {
      setScrollBeforeSheet(scrollRef.current?.scrollTop ?? 0);
      setOpenRoom(room);
    }, delay);
  };

  const closeRoomSheet = () => {
    const restoredRoom = openRoom;
    setOpenRoom(null);
    window.setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTo({
          top: scrollBeforeSheet,
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }
      if (restoredRoom) objectRefs.current.get(restoredRoom.id)?.focus();
    }, 30);
  };

  const handleSurpriseMe = () => {
    triggerSubtleHaptic(10);
    const populated = roomsWithCounts.filter(
      (r) => r.postCount > 0 && r.room.category !== "All",
    );
    const pool = populated.length > 0 ? populated : roomsWithCounts;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (reducedMotion) {
      setScrollBeforeSheet(scrollRef.current?.scrollTop ?? 0);
      setOpenRoom(pick.room);
      return;
    }
    glideCameraToObject(pick.room);
    window.setTimeout(() => {
      setScrollBeforeSheet(scrollRef.current?.scrollTop ?? 0);
      setOpenRoom(pick.room);
    }, 300);
  };

  const handleToggleListMode = () => {
    const next = !listMode;
    setListMode(next);
    saveDeskListModePref(next);
    triggerSubtleHaptic(8);
  };

  // --- Copy (existing i18n approach: inline per-language ternaries) ----------

  const gardenTitle = isBm ? "Taman Komuniti" : isZh ? "心灵花园" : "Community Garden";
  const searchPlaceholder = isBm
    ? "Cari cerita komuniti…"
    : isZh
      ? "搜索社区分享…"
      : "Search community stories…";
  const bottomPrompt = isBm
    ? "Setiap sudut menyimpan satu perbualan."
    : isZh
      ? "每一个角落都藏着温暖对话。"
      : "Every corner holds a conversation.";
  const surpriseLabel = isBm ? "Kejutkan saya" : isZh ? "随机漫步" : "Surprise me";
  const listSwitchLabel = listMode
    ? isBm ? "Taman" : isZh ? "花园" : "Garden"
    : isBm ? "Senarai tempat" : isZh ? "地点列表" : "List of places";
  const postsWord = (n: number) =>
    isBm ? "siaran" : isZh ? "篇帖子" : n === 1 ? "post" : "posts";
  const beFirstLabel = isBm
    ? "Belum ada siaran. Jadilah yang pertama kongsi di sini."
    : isZh
      ? "还没有帖子，来做第一个分享的人吧。"
      : "No posts yet. Be the first to share here.";
  const newLabel = isBm ? "baru" : isZh ? "新" : "new";
  const backLabel = isBm ? "Kembali ke taman" : isZh ? "返回花园" : "Back to the garden";

  // ONE shared selector for badge counts and room lists:
  // - "Latest" (category "All") = newest visible posts across ALL rooms
  // - every other room = posts whose category matches
  // Flagged/pending posts are already excluded upstream (feed filter), so
  // badge count === sheet list length by construction.
  const roomPosts = useMemo(() => {
    if (!openRoom) return [];
    const cat = openRoom.category.toLowerCase();
    const visible = allVisiblePosts.filter(
      (p) => p.moderationStatus !== "flagged_review",
    );
    const matched =
      cat === "all" || cat === "latest"
        ? visible.slice()
        : visible.filter((p) => p.category.toLowerCase() === cat);
    return matched
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
      .slice(0, 30);
  }, [allVisiblePosts, openRoom]);

  // --- Render ---------------------------------------------------------------

  return (
    <div className="world-home-shell">
      <div className="world-top-header">
        <div className="world-title-group">
          <h2 className="world-scene-title">{gardenTitle}</h2>
        </div>
        <div className="world-header-icons">
          <button
            type="button"
            className={`world-icon-btn ${searchOpen || trimmedQuery ? "active" : ""}`}
            onClick={onToggleSearch}
            aria-expanded={searchOpen}
            aria-label={searchOpen ? (isBm ? "Tutup carian" : isZh ? "关闭搜索" : "Close search") : searchPlaceholder}
          >
            {searchOpen ? (
              <svg viewBox="0 0 24 24" aria-hidden="true" className="world-bar-svg">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true" className="world-bar-svg">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            )}
          </button>
        <button
            type="button"
            className="world-icon-btn"
            onClick={() => onOpenMyPosts?.()}
            aria-label={isBm ? "Hantaran saya" : isZh ? "我的帖子" : "My posts"}
            title={isBm ? "Hantaran saya" : isZh ? "我的帖子" : "My posts"}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="world-bar-svg">
              <path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
            {myPostCount > 0 && <span className="header-icon-count">{myPostCount > 9 ? "9+" : myPostCount}</span>}
          </button>
          <button
            type="button"
            className="world-icon-btn"
            onClick={() => onOpenSavedPosts?.()}
            aria-label={isBm ? "Disimpan" : isZh ? "已保存" : "Saved"}
            title={isBm ? "Disimpan" : isZh ? "已保存" : "Saved"}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="world-bar-svg">
              <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />
            </svg>
            {savedPostCount > 0 && <span className="header-icon-count">{savedPostCount > 9 ? "9+" : savedPostCount}</span>}
          </button>
          </div>
      </div>

      {searchOpen && (
        <div className="desk-search-expandable">
          <div className="posts-search-field">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="world-bar-svg">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && trimmedQuery) {
                  e.preventDefault();
                  onOpenFeedWithSearch();
                }
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
            />
            {searchQuery && (
              <button
                type="button"
                className="posts-search-clear-btn"
                onClick={() => {
                  onSearchChange("");
                  searchInputRef.current?.focus();
                }}
                aria-label={language === "Bahasa Melayu" ? "Kosongkan carian" : language === "中文" ? "清除搜索" : "Clear search"}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="world-bar-svg">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}

      {trimmedQuery ? (
        <div className="desk-search-results-panel" role="region" aria-live="polite">
          <div className="desk-search-results-head">
            <span>
              {searchMatches.length}{" "}
              {isBm
                ? "padanan"
                : isZh
                  ? "条匹配分享"
                  : searchMatches.length === 1
                    ? "matching post"
                    : "matching posts"}
            </span>
            {searchMatches.length > 0 && (
              <button type="button" className="desk-open-feed-link" onClick={onOpenFeedWithSearch}>
                {isBm ? "Buka semua ›" : isZh ? "查看全部 ›" : "See all ›"}
              </button>
            )}
          </div>
          {searchMatches.length === 0 ? (
            <div className="desk-search-empty">
              <span aria-hidden="true">🌿</span>
              <p>{isBm ? "Tiada siaran sepadan ditemui." : isZh ? "没有找到相关分享。" : "No matching stories found."}</p>
            </div>
          ) : (
            <ul className="desk-search-list">
              {searchMatches.slice(0, 12).map((post) => {
                const author = parseAuthorDisplay(post.author);
                return (
                  <li key={post.id}>
                    <button type="button" className="desk-search-item-btn" onClick={() => onSelectSearchPost(post)}>
                      <div className="desk-search-item-top">
                        <strong>{post.title}</strong>
                        <span className="desk-search-cat-tag">{getCategoryLabel(post.category, language)}</span>
                      </div>
                      <p className="desk-search-item-body">{post.body}</p>
                      <small className="desk-search-item-meta">
                        {author.displayName} · {formatFriendlyTime(post.createdAt, language)}
                      </small>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <>
          <MoodChips selectedMood={selectedMood} onSelectMood={setSelectedMood} language={language} />

          {listMode ? (
            <div className="desk-accessible-list" role="list" aria-label={listSwitchLabel}>
              {roomsWithCounts.map(({ room, postCount, unseenCount, isHighlighted }) => {
                const title = getLandmarkTitle(room.category, language);
                const sub = getLandmarkSubtitle(room.category, language);
                return (
                  <button
                    key={room.id}
                    type="button"
                    role="listitem"
                    className={`desk-list-row ${isHighlighted ? "is-highlighted" : ""}`}
                    onClick={() => {
                      triggerSubtleHaptic(8);
                      onSelectCategory(room.category);
                    }}
                  >
                    <span className="desk-list-thumb" aria-hidden="true">
                      <LandmarkArt kind={room.artKind} categoryName={room.category} size="mini" animated={false} />
                    </span>
                    <span className="desk-list-info">
                      <span className="desk-list-name">{title}</span>
                      <small className="desk-list-sub">
                        {sub} · {postCount} {postsWord(postCount)}
                      </small>
                    </span>
                    <span className="desk-list-right" aria-hidden="true">
                      {unseenCount > 0 && <span className="world-unseen-dot" />}
                      <svg viewBox="0 0 24 24" className="world-bar-svg">
                        <path d="m9 6 6 6-6 6" />
                      </svg>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              ref={scrollRef}
              className={`diorama-viewport ${activeGlide ? "is-gliding" : ""}`}
              onScroll={handleParallax}
              role="region"
              aria-label={gardenTitle}
            >
              {/* BUG 3: height must FOLLOW WIDTH (aspect-ratio), not a % of
                  the viewport. The old height:200% resolved inconsistently and
                  left the area below the painted sky unpainted (grey block).
                  With the stretched sky (preserveAspectRatio:none), an
                  aspect-ratio of 360/(640*SCENE_HEIGHT_FACTOR) paints every
                  pixel of the canvas. */}
              <div className="diorama-canvas diorama-canvas-fill">
                {/* Sky layer (in-flow: canvas height follows width, never height) */}
                <div className="diorama-layer-sky diorama-sky-flow" aria-hidden="true">
                  <svg viewBox="0 0 360 640" preserveAspectRatio="none" className="diorama-svg" fill="none">
                    <defs>
                      <linearGradient id="dioSky" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="color-mix(in srgb, var(--theme-gradient-start) 30%, var(--theme-surface-soft))" />
                        <stop offset="100%" stopColor="color-mix(in srgb, var(--theme-gradient-end) 18%, var(--theme-surface))" />
                      </linearGradient>
                      <radialGradient id="dioMoonGlow" cx="72%" cy="12%" r="30%">
                        <stop offset="0%" stopColor="var(--theme-companion-glow)" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <rect width="360" height="640" fill="url(#dioSky)" className="dio-sky-tint" data-day={daytime ? "1" : "0"} />
                    <rect width="360" height="640" fill="url(#dioMoonGlow)" />
                    <g className={daytime || reducedMotion ? "dio-stars-hidden" : "dio-stars"}>
                      <circle cx="60" cy="70" r="1.6" fill="var(--theme-text-primary)" opacity="0.7" className="dio-star s1" />
                      <circle cx="150" cy="40" r="1.3" fill="var(--theme-text-primary)" opacity="0.6" className="dio-star s2" />
                      <circle cx="240" cy="110" r="1.7" fill="var(--theme-text-primary)" opacity="0.65" className="dio-star s3" />
                      <circle cx="310" cy="55" r="1.2" fill="var(--theme-text-primary)" opacity="0.6" className="dio-star s4" />
                      <circle cx="105" cy="160" r="1.4" fill="var(--theme-text-primary)" opacity="0.5" className="dio-star s5" />
                      <circle cx="290" cy="180" r="1.5" fill="var(--theme-text-primary)" opacity="0.55" className="dio-star s6" />
                    </g>
                    <circle cx="260" cy="78" r="22" fill="color-mix(in srgb, var(--theme-companion-glow) 62%, var(--theme-surface))" opacity={daytime ? 0.25 : 0.85} />
                    <circle cx="268" cy="70" r="18" fill="var(--theme-surface)" opacity={daytime ? 0.28 : 0.92} />
                    <g className={daytime && !reducedMotion ? "dio-clouds" : "dio-clouds-hidden"} opacity="0.4">
                      <ellipse cx="90" cy="130" rx="42" ry="12" fill="var(--theme-surface-elevated)" />
                      <ellipse cx="250" cy="200" rx="52" ry="14" fill="var(--theme-surface-elevated)" />
                    </g>
                  </svg>
                </div>

                {/* Island layer: silhouette + objects */}
                <div className="diorama-layer diorama-layer-island">
                  <svg viewBox="0 0 360 640" preserveAspectRatio="none" className="diorama-svg" aria-hidden="true" fill="none">
                    <defs>
                      <linearGradient id="dioIsland" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="color-mix(in srgb, var(--theme-primary) 26%, var(--theme-surface))" />
                        <stop offset="100%" stopColor="color-mix(in srgb, var(--theme-accent) 16%, var(--theme-surface-elevated))" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M20 96 C 60 78, 140 66, 190 74 C 250 82, 320 76, 348 96 L 348 148 C 320 168, 250 178, 180 176 C 110 174, 48 164, 20 148 Z"
                      fill="url(#dioIsland)"
                      opacity="0.5"
                    />
                    <path
                      d="M20 148 C 48 164, 110 174, 180 176 C 250 178, 320 168, 348 148 L 340 170 C 300 196, 240 208, 180 206 C 120 204, 60 192, 28 170 Z"
                      fill="color-mix(in srgb, var(--theme-primary-dark, var(--theme-primary)) 22%, var(--theme-surface-soft))"
                      opacity="0.4"
                    />
                    <ellipse cx="52" cy="150" rx="12" ry="3.4" fill="color-mix(in srgb, var(--theme-text-primary) 14%, transparent)" />
                    <ellipse cx="96" cy="168" rx="11" ry="3.2" fill="color-mix(in srgb, var(--theme-text-primary) 14%, transparent)" />
                    <ellipse cx="146" cy="186" rx="12" ry="3.4" fill="color-mix(in srgb, var(--theme-text-primary) 14%, transparent)" />
                    <ellipse cx="200" cy="204" rx="11" ry="3.2" fill="color-mix(in srgb, var(--theme-text-primary) 14%, transparent)" />
                    <ellipse cx="256" cy="224" rx="12" ry="3.4" fill="color-mix(in srgb, var(--theme-text-primary) 14%, transparent)" />
                    <ellipse cx="306" cy="244" rx="11" ry="3.2" fill="color-mix(in srgb, var(--theme-text-primary) 14%, transparent)" />
                  </svg>

                  {roomsWithCounts.map(({ room, postCount, unseenCount, isHighlighted }) => (
                    <button
                      key={room.id}
                      type="button"
                      ref={(el) => {
                        objectRefs.current.set(room.id, el);
                      }}
                      className={[
                        "diorama-object",
                        `room-${room.id}`,
                        isHighlighted ? "is-highlighted" : "",
                        activeGlide === room.id ? "is-gliding" : "",
                        unseenCount > 0 ? "has-activity" : "",
                        reducedMotion ? "reduced" : "",
                      ].join(" ")}
                      style={{
                        left: `${room.xPercent}%`,
                        top: `${room.yPercent}%`,
                        width: `${room.widthPercent}%`,
                        zIndex: room.zLayer,
                        ["--room-glow" as string]: room.glowColor,
                      }}
                      onClick={() => handleRoomTap(room)}
                      aria-label={`${getLandmarkTitle(room.category, language)}, ${postCount} ${postsWord(postCount)}${unseenCount > 0 ? `, ${unseenCount} ${newLabel}` : ""}`}
                    >
                      <span className="diorama-object-glow" aria-hidden="true" />
                      <span className="diorama-object-art" aria-hidden="true">
                        {room.imagePath ? (
                          <img
                            src={room.imagePath}
                            alt=""
                            width={room.imageWidth ?? 160}
                            height={room.imageHeight ?? 140}
                            loading="lazy"
                            decoding="async"
                            style={{ width: "100%", height: "auto" }}
                          />
                        ) : (
                          <LandmarkArt
                            kind={room.artKind}
                            categoryName={room.category}
                            size="scene"
                            animated={!reducedMotion}
                          />
                        )}
                      </span>
                      <span className="diorama-lantern-badge" aria-hidden="true">
                        <span className="diorama-lantern-flame" />
                        <span className="diorama-lantern-count">{postCount}</span>
                      </span>
                      {unseenCount > 0 && <span className="diorama-activity-pulse" aria-hidden="true" />}
                      <span className="diorama-object-label">
                        {getLandmarkTitle(room.category, language)}
                      </span>
                    </button>
                  ))}

                  <div
                    className="diorama-mascot"
                    aria-hidden="true"
                    style={{
                      left: `${MASCOT_POSITION.xPercent}%`,
                      top: `${MASCOT_POSITION.yPercent}%`,
                    }}
                  >
                    <CompanionAvatar companion="bunny" animal="bunny" size={54} showGlow={!reducedMotion} animated={!reducedMotion} />
                  </div>
                </div>

                {/* Foreground plants (parallax fastest) */}
                <div className="diorama-layer diorama-layer-foreground" aria-hidden="true">
                  <svg viewBox="0 0 360 640" preserveAspectRatio="none" className="diorama-svg" fill="none">
                    <path d="M0 600 C 60 585, 120 596, 180 588 C 250 580, 310 592, 360 584 L 360 640 L 0 640 Z" fill="color-mix(in srgb, var(--theme-primary) 20%, var(--theme-surface-soft))" opacity="0.65" />
                    <path d="M28 608c3-10 1-16-2-22" stroke="color-mix(in srgb, var(--theme-primary) 45%, transparent)" strokeWidth="2.4" strokeLinecap="round" />
                    <path d="M84 602c2-8 0-13-2-18" stroke="color-mix(in srgb, var(--theme-primary) 40%, transparent)" strokeWidth="2.2" strokeLinecap="round" />
                    <path d="M320 600c3-10 1-16-2-22" stroke="color-mix(in srgb, var(--theme-accent) 45%, transparent)" strokeWidth="2.4" strokeLinecap="round" />
                    <path d="M262 606c2-8 0-13-2-18" stroke="color-mix(in srgb, var(--theme-accent) 40%, transparent)" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
            </div>
          )}

          {!openRoom && (
            <div className="world-bottom-cta-card">
              <div className="world-bottom-cta-copy">
                <p className="world-bottom-cta-text">{bottomPrompt}</p>
                <button type="button" className="world-list-switch-link" onClick={() => onShowGrid?.()} aria-pressed={listMode}>
                  {listSwitchLabel}
                </button>
              </div>
              <button type="button" className="world-surprise-btn" onClick={handleSurpriseMe}>
                <svg viewBox="0 0 24 24" aria-hidden="true" className="world-bar-svg">
                  <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
                </svg>
                <span>{surpriseLabel}</span>
              </button>
            </div>
          )}
        </>
      )}

      {openRoom && (
        <OverlayPortal>
        <div className="room-sheet-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeRoomSheet(); }}>
          <div
            className={`room-sheet ${reducedMotion ? "reduced" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={getLandmarkTitle(openRoom.category, language)}
          >
            <div className="comment-sheet-handle" aria-hidden="true" />
            <header className="room-sheet-head">
              <span className="room-sheet-art" aria-hidden="true">
                <LandmarkArt kind={openRoom.artKind} categoryName={openRoom.category} size="mini" animated={!reducedMotion} />
              </span>
              <div className="room-sheet-copy">
                <h3 className="room-sheet-name">{getLandmarkTitle(openRoom.category, language)}</h3>
                <p className="room-sheet-sub">{getLandmarkSubtitle(openRoom.category, language)}</p>
              </div>
              <button type="button" className="comment-sheet-close-btn" onClick={closeRoomSheet} aria-label={backLabel}>
                <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </header>

            <div className="room-sheet-body">
              {roomPosts.length === 0 ? (
                <div className="room-sheet-empty">
                  <span aria-hidden="true">🌱</span>
                  <p>{beFirstLabel}</p>
                </div>
              ) : (
                <ul className="room-sheet-posts" role="list">
                  {roomPosts.map((post) => {
                    const author = parseAuthorDisplay(post.author);
                    return (
                      <li key={post.id}>
                        <button
                          type="button"
                          className="room-sheet-post-card"
                          onClick={() => {
                            setOpenRoom(null);
                            onOpenPost(post);
                          }}
                        >
                          <strong className="room-sheet-post-title">{post.title}</strong>
                          <p className="room-sheet-post-body">{post.body.length > 140 ? `${post.body.slice(0, 140)}…` : post.body}</p>
                          <small className="room-sheet-post-meta">
                            {author.displayName} · {getCategoryLabel(post.category, language)} ·{" "}
                            {formatFriendlyTime(post.createdAt, language)}
                            {post.comments.length > 0 ? ` · 💬 ${post.comments.length}` : ""}
                            {post.likeRecords.length > 0 ? ` · ♥ ${post.likeRecords.length}` : ""}
                          </small>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <SheetActionBar
              primary={{
                label: `+ ${isBm ? "Kongsi di sini" : isZh ? "在这里分享" : "Post here"}`,
                onClick: () => { setOpenRoom(null); onCreatePostInRoom(openRoom.category); },
              }}
              secondary={{
                label: closeRoomSheetLabel,
                onClick: closeRoomSheet,
              }}
            />
          </div>
        </div>,
        </OverlayPortal>
      )}
    </div>
  );
}

export default CommunityWorldScene;
