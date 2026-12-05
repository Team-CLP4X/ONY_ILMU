import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { FirestoreCommunityPost } from "../../firebase/firestore";
import { useLanguage } from "../../i18n/LanguageContext";
import type { AppLanguage } from "../../i18n/translations";
import { COMMUNITY_REPORT_REASONS } from "../../utils/communityPostHelpers";
import { OverlayPortal } from "./OverlayLayer";
import { prefersReducedMotion } from "../../utils/communityPostHelpers";

export interface PostMenuProps {
  post: FirestoreCommunityPost;
  shouldOfferTranslate: boolean;
  showTranslation: boolean;
  hasTranslatedCache: boolean;
  isTranslating: boolean;
  onToggleTranslation: () => void;
  onCopyPost: () => void;
  onHidePost: () => void;
  onOpenReportSheet: () => void;
  /** Owner-only actions (post.authorId === currentUid). */
  isOwnPost?: boolean;
  isArchived?: boolean;
  onEditPost?: () => void;
  onArchivePost?: () => void;
  onDeletePost?: () => void;
}

// ITEM 2: below 600px the menu renders as a bottom action sheet in the shared
// OverlayLayer; at 600px and up it renders as a plain CSS popover anchored in
// the trigger's own wrapper (top: 100%, right: 0) — no coordinates maths.
function usePhoneMode(): boolean {
  const [phone, setPhone] = useState(() => typeof window === "undefined" ? true : window.innerWidth < 600);
  useEffect(() => {
    const sync = () => setPhone(window.innerWidth < 600);
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);
  return phone;
}

export function PostMenu({
  post,
  shouldOfferTranslate,
  showTranslation,
  hasTranslatedCache,
  isTranslating,
  onToggleTranslation,
  onCopyPost,
  onHidePost,
  onOpenReportSheet,
  isOwnPost = false,
  isArchived = false,
  onEditPost,
  onArchivePost,
  onDeletePost,
}: PostMenuProps) {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const phoneMode = usePhoneMode();

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      // Arrow keys move between menu items (roving focus).
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const items = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>("button[role='menuitem']:not([disabled])") || [])];
        if (items.length === 0) return;
        e.preventDefault();
        const idx = items.indexOf(document.activeElement as HTMLButtonElement);
        const next = e.key === "ArrowDown" ? (idx + 1 + items.length) % items.length : (idx - 1 + items.length) % items.length;
        items[idx === -1 ? 0 : next]?.focus();
      }
    };
    const handleScrollOrResize = () => {
      setOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside, { passive: true });
    document.addEventListener("keydown", handleKey);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open]);

  // Route changes unmount the card, which unmounts the portal — nothing to
  // do; but closing on visibility loss keeps state sane.
  useEffect(() => {
    if (!open) return;
    const onHide = () => setOpen(false);
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [open]);

  // Move focus into the menu on open.
  useEffect(() => {
    if (!open) return;
    const t2 = window.setTimeout(() => {
      menuRef.current?.querySelector<HTMLButtonElement>("button[role='menuitem']")?.focus();
    }, 30);
    return () => window.clearTimeout(t2);
  }, [open]);

  const closeWithFocus = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  // Shared menu items used by both the action sheet (phone) and the popover
  // (wide frames) so the item rules stay identical.
  const copyLabel =
    language === "Bahasa Melayu"
      ? "Salin teks"
      : language === "中文"
        ? "复制文字"
        : "Copy text";

  const hideLabel =
    language === "Bahasa Melayu"
      ? "Sembunyikan siaran"
      : language === "中文"
        ? "隐藏此帖"
        : "Hide post";




  // Shared menu items used by both the action sheet (phone) and the popover
  // (wide frames) so the item rules stay identical.
  const items = (
    <>

            {shouldOfferTranslate && (
              <button
                type="button"
                role="menuitem"
                className="ony-portal-menu-item"
                disabled={isTranslating}
                onClick={() => {
                  closeWithFocus();
                  onToggleTranslation();
                }}
              >
                <span className="ony-portal-menu-icon" aria-hidden="true">
                  {showTranslation ? "↩" : "🌐"}
                </span>
                <span className="ony-portal-menu-label">
                  {isTranslating
                    ? t.community_translating
                    : showTranslation
                      ? t.community_show_original
                      : hasTranslatedCache
                        ? t.community_show_translation
                        : t.community_translate_btn}
                </span>
              </button>
            )}

            <button
              type="button"
              role="menuitem"
              className="ony-portal-menu-item"
              onClick={() => {
                closeWithFocus();
                onCopyPost();
              }}
            >
              <span className="ony-portal-menu-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="post-menu-svg">
                  <rect x="9" y="9" width="11" height="11" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              </span>
              <span className="ony-portal-menu-label">{copyLabel}</span>
            </button>

            {isOwnPost && onEditPost && (
              <button
                type="button"
                role="menuitem"
                className="ony-portal-menu-item"
                onClick={() => {
                  closeWithFocus();
                  onEditPost();
                }}
              >
                <span className="ony-portal-menu-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="post-menu-svg">
                    <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  </svg>
                </span>
                <span className="ony-portal-menu-label">
                  {language === "Bahasa Melayu" ? "Edit siaran" : language === "中文" ? "编辑帖子" : "Edit post"}
                </span>
              </button>
            )}

            {isOwnPost && onArchivePost && (
              <button
                type="button"
                role="menuitem"
                className="ony-portal-menu-item"
                onClick={() => {
                  closeWithFocus();
                  onArchivePost();
                }}
              >
                <span className="ony-portal-menu-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="post-menu-svg">
                    <rect x="3" y="4" width="18" height="4" rx="1" />
                    <path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4" />
                  </svg>
                </span>
                <span className="ony-portal-menu-label">
                  {isArchived
                    ? (language === "Bahasa Melayu" ? "Nyaharkib" : language === "中文" ? "取消归档" : "Unarchive")
                    : (language === "Bahasa Melayu" ? "Arkib siaran" : language === "中文" ? "归档帖子" : "Archive post")}
                </span>
              </button>
            )}

            {isOwnPost && onDeletePost && (
              <>
                <div className="ony-portal-menu-divider" role="separator" />
                <button
                  type="button"
                  role="menuitem"
                  className="ony-portal-menu-item danger"
                  onClick={() => {
                    closeWithFocus();
                    onDeletePost();
                  }}
                >
                  <span className="ony-portal-menu-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="post-menu-svg">
                      <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6" />
                    </svg>
                  </span>
                  <span className="ony-portal-menu-label">
                    {language === "Bahasa Melayu" ? "Padam siaran" : language === "中文" ? "删除帖子" : "Delete post"}
                  </span>
                </button>
              </>
            )}

            {/* Hide + Report only on OTHER people's posts. */}
            {!isOwnPost && (
              <button
                type="button"
                role="menuitem"
                className="ony-portal-menu-item"
                onClick={() => {
                  closeWithFocus();
                  onHidePost();
                }}
              >
                <span className="ony-portal-menu-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="post-menu-svg">
                    <path d="M17.9 17.9A10.9 10.9 0 0 1 12 20c-6 0-10-8-10-8a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A10.6 10.6 0 0 1 12 4c6 0 10 8 10 8a18.5 18.5 0 0 1-2.2 3.2M2 2l20 20" />
                  </svg>
                </span>
                <span className="ony-portal-menu-label">{hideLabel}</span>
              </button>
            )}

            {!isOwnPost && (
              <>
                <div className="ony-portal-menu-divider" role="separator" />
                <button
                  type="button"
                  role="menuitem"
                  className="ony-portal-menu-item danger"
                  onClick={() => {
                    closeWithFocus();
                    onOpenReportSheet();
                  }}
                >
                  <span className="ony-portal-menu-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="post-menu-svg">
                      <path d="M5 3v18M5 4h11l-2 4 2 4H5" />
                    </svg>
                  </span>
                  <span className="ony-portal-menu-label">{t.common_report}</span>
                </button>
              </>
            )}
            
    </>
  );

  return (
    <div className="post-overflow-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`post-overflow-btn ${open ? "is-active" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={
          language === "Bahasa Melayu"
            ? "Lagi pilihan siaran"
            : language === "中文"
              ? "更多帖子选项"
              : "More post options"
        }
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="post-overflow-svg">
          <circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
          <circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none" />
        </svg>
      </button>

      {open && phoneMode && (
        <OverlayPortal>
          <div className="overlay-dim" onClick={() => closeWithFocus()} />
          <div
            ref={menuRef}
            className={"action-sheet" + (prefersReducedMotion() ? " no-anim" : "")}
            role="menu"
            aria-label={language === "Bahasa Melayu" ? "Pilihan siaran" : language === "中文" ? "帖子选项" : "Post options"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="action-sheet-handle" aria-hidden="true" />
            <header className="action-sheet-head">
              <span className="action-sheet-title">{post.title || (language === "Bahasa Melayu" ? "Pilihan" : language === "中文" ? "选项" : "Options")}</span>
              <button type="button" className="action-sheet-close" onClick={() => closeWithFocus()} aria-label={language === "Bahasa Melayu" ? "Tutup" : language === "中文" ? "关闭" : "Close"}>
                <svg viewBox="0 0 24 24" aria-hidden="true" className="icon"><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
            </header>
            <div className="action-sheet-rows">{items}</div>
            <button type="button" className="action-sheet-cancel" onClick={() => closeWithFocus()}>
              {language === "Bahasa Melayu" ? "Batal" : language === "中文" ? "取消" : "Cancel"}
            </button>
          </div>
        </OverlayPortal>
      )}

      {open && !phoneMode && (
        <div
          ref={menuRef}
          className={"ony-portal-menu post-card-popover" + (prefersReducedMotion() ? " no-anim" : "")}
          role="menu"
          aria-label={language === "Bahasa Melayu" ? "Pilihan siaran" : language === "中文" ? "帖子选项" : "Post options"}
          onClick={(e) => e.stopPropagation()}
        >
      {items}
        </div>
      )}
    </div>
  );
}

export interface ReportReasonSheetProps {
  post: FirestoreCommunityPost | null;
  language: AppLanguage;
  onClose: () => void;
  onConfirmReport: (post: FirestoreCommunityPost, reason: string) => void;
}

export function ReportReasonSheet({
  post,
  language,
  onClose,
  onConfirmReport,
}: ReportReasonSheetProps) {
  const [selectedReasonId, setSelectedReasonId] = useState<string>(
    COMMUNITY_REPORT_REASONS[0].id,
  );
  const [extraNote, setExtraNote] = useState("");

  useEffect(() => {
    setSelectedReasonId(COMMUNITY_REPORT_REASONS[0].id);
    setExtraNote("");
  }, [post?.id]);

  useEffect(() => {
    if (!post) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const onTabChanged = () => onClose();
    window.addEventListener("keydown", onKey);
    window.addEventListener("ony-tab-changed", onTabChanged);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("ony-tab-changed", onTabChanged);
    };
  }, [post, onClose]);

  if (!post || typeof document === "undefined") return null;

  const heading =
    language === "Bahasa Melayu"
      ? "Laporkan siaran"
      : language === "中文"
        ? "举报这篇帖子"
        : "Report post";

  const subheading =
    language === "Bahasa Melayu"
      ? "Bantu kami memastikan ONY kekal selamat dan menyokong."
      : language === "中文"
        ? "感谢你帮助大家维护温柔安全的社区空间。"
        : "Help us keep ONY safe, calm, and supportive.";

  const confirmLabel =
    language === "Bahasa Melayu"
      ? "Hantar laporan"
      : language === "中文"
        ? "确认提交举报"
        : "Submit report";

  const cancelLabel =
    language === "Bahasa Melayu"
      ? "Batal"
      : language === "中文"
        ? "取消"
        : "Cancel";

  const getReasonText = (id: string) => {
    const opt =
      COMMUNITY_REPORT_REASONS.find((r) => r.id === id) ||
      COMMUNITY_REPORT_REASONS[0];
    if (language === "Bahasa Melayu") return opt.labelBm;
    if (language === "中文") return opt.labelZh;
    return opt.labelEn;
  };

  const handleConfirm = () => {
    const reasonText = getReasonText(selectedReasonId);
    const fullReason = extraNote.trim()
      ? `${reasonText}: ${extraNote.trim()}`
      : reasonText;
    // TODO: Persist post report payload ({ postId: post.id, reason: fullReason }) to dedicated moderation endpoint when added.
    onConfirmReport(post, fullReason);
    onClose();
  };

  return (
    <OverlayPortal>
    <div
      className="report-sheet-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="report-reason-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={heading}
      >
        <div className="comment-sheet-handle" aria-hidden="true" />
        <div className="report-sheet-head">
          <div>
            <h3>{heading}</h3>
            <p>{subheading}</p>
          </div>
          <button
            type="button"
            className="comment-sheet-close-btn"
            onClick={onClose}
            aria-label={cancelLabel}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="report-reason-list" role="radiogroup" aria-label={heading}>
          {COMMUNITY_REPORT_REASONS.map((opt) => {
            const label =
              language === "Bahasa Melayu"
                ? opt.labelBm
                : language === "中文"
                  ? opt.labelZh
                  : opt.labelEn;
            const active = selectedReasonId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`report-reason-option ${active ? "active" : ""}`}
                onClick={() => setSelectedReasonId(opt.id)}
              >
                <span className="report-radio-dot" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <textarea
          className="report-optional-note"
          rows={2}
          maxLength={300}
          value={extraNote}
          onChange={(e) => setExtraNote(e.target.value)}
          placeholder={
            language === "Bahasa Melayu"
              ? "Butiran tambahan (pilihan)…"
              : language === "中文"
                ? "补充说明（可选）…"
                : "Optional note for moderators…"
          }
        />

        <div className="report-sheet-actions">
          <button type="button" className="caught-up-btn secondary" onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className="caught-up-btn danger"
            onClick={handleConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
    </OverlayPortal>
  );
}

export default PostMenu;
