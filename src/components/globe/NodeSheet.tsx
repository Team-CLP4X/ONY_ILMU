import React, { useEffect, useRef, useState } from "react";
import {
  getLocalizedMoodLabel,
  resolveNodeMoodKey,
  type GlobeUser,
} from "../../data/worldRegions";
import { ConfirmDialog } from "../community/ConfirmDialog";

export interface NodeSheetProps {
  node: GlobeUser | null;
  countryName?: string;
  stateName?: string;
  isMe: boolean;
  isHiddenSelf?: boolean;
  mySupportCount?: number;
  language?: string;
  onClose: () => void;
  onOpenMyMessages: () => void;
  onOpenVisibilitySetting: () => void;
  onConnect: (node: GlobeUser) => void;
  onReport: (node: GlobeUser) => void;
  onBlock: (node: GlobeUser) => void;
}

/**
 * A2/A3 redesign: non-modal panel docked at the bottom of the map container.
 * Flex column [handle][header][body][action area]:
 *   - PEEK: handle + header + mood chip + primary button (body details hidden).
 *   - EXPANDED: adds the details body (privacy long-form + support link).
 * Only the BODY scrolls when content exceeds max-height; the handle, header
 * and primary button are `flex: none` so they can never be scrolled away,
 * overlapped or clipped (root-cause fix for the squeezed sheet).
 * Report / Block open the shared centered ConfirmDialog — never inline.
 */

/** Short anonymous display id: last 4 chars of the numeric node id. */
export function shortNodeId(id: number | string): string {
  const raw = String(id ?? "").replace(/\D/g, "");
  if (!raw) return "····";
  return raw.length <= 4 ? raw : raw.slice(-4);
}

export default function NodeSheet({
  node,
  countryName,
  stateName,
  isMe,
  isHiddenSelf = false,
  mySupportCount = 0,
  language = "English",
  onClose,
  onOpenMyMessages,
  onOpenVisibilitySetting,
  onConnect,
  onReport,
  onBlock,
}: NodeSheetProps) {
  // All hooks at the top, before any early return (React error #300 guard).
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"report" | "block" | null>(null);
  // A2: PEEK for other people's nodes too — the details body expands via the
  // handle, a swipe up on the sheet, or the info icon.
  const [expanded, setExpanded] = useState(false);
  // Re-sync the expansion state on every node selection.
  const expandedForRef = useRef<{ id: string | number; isMe: boolean } | null>(null);
  useEffect(() => {
    if (!node) return;
    const key = { id: node.id, isMe };
    const prev = expandedForRef.current;
    if (!prev || prev.id !== key.id || prev.isMe !== key.isMe) {
      setExpanded(false);
      expandedForRef.current = key;
    }
  }, [node?.id, isMe]);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const moreBtnRef = useRef<HTMLButtonElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setMenuOpen(false);
    setConfirmAction(null);
    setPrivacyOpen(false);
  }, [node?.id]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [menuOpen]);

  if (!node) return null;

  const isBm = language.includes("Melayu") || language.includes("bm");
  const isZh = language.includes("中文") || language.includes("zh");
  const regionLine =
    stateName && countryName
      ? `${stateName}, ${countryName}`
      : countryName || (isBm ? "Rantau global" : isZh ? "全球区域" : "Global Region");
  const localizedMood = getLocalizedMoodLabel(resolveNodeMoodKey(node), language);

  const copy = {
    closeAria:
      language === "Bahasa Melayu"
        ? "Tutup"
        : language === "中文"
          ? "关闭"
          : "Close",
    statusVisible:
      language === "Bahasa Melayu"
        ? "Kelihatan"
        : language === "中文"
          ? "可见"
          : "Visible",
    statusHidden:
      language === "Bahasa Melayu"
        ? "Tersembunyi"
        : language === "中文"
          ? "已隐藏"
          : "Hidden",
    ownTitle: language === "Bahasa Melayu" ? "Anda" : language === "中文" ? "你" : "You",
    // A3: short anonymous id — "Member #063" style instead of the full number.
    peerTag: `${isBm ? "Ahli" : isZh ? "成员" : "Member"} #${shortNodeId(node.id)}`,
    privacyInfoAria:
      language === "Bahasa Melayu"
        ? "Maklumat privasi"
        : language === "中文"
          ? "隐私说明"
          : "Privacy details",
    moreOptionsAria:
      language === "Bahasa Melayu"
        ? "Pilihan ahli"
        : language === "中文"
          ? "更多操作"
          : "More options",
    // A3: ONE short line under the button (expanded section holds the long form).
    privacyShortLine:
      language === "Bahasa Melayu"
        ? "Tanpa nama. Hanya wilayah luas dan mood dikongsi."
        : language === "中文"
          ? "匿名分享——仅公开大致地区与心情。"
          : "Anonymous. Only the broad region and mood are shared.",
    privacyLongNote:
      language === "Bahasa Melayu"
        ? "Hanya wilayah luas (~25 km) dan status emosi pilihan dikongsi — tiada nama atau lokasi tepat."
        : language === "中文"
          ? "仅展示模糊大区与心情状态，不保存任何个人昵称或精确位置。"
          : "Only broad regional area (~25 km) and optional mood check-in are shared.",
    expandDetailsAria:
      language === "Bahasa Melayu"
        ? "Buka butiran"
        : language === "中文"
          ? "展开详情"
          : "Expand details",
    collapseDetailsAria:
      language === "Bahasa Melayu"
        ? "Tutup butiran"
        : language === "中文"
          ? "收起详情"
          : "Collapse details",
    detailsHeading:
      language === "Bahasa Melayu"
        ? "Perihal"
        : language === "中文"
          ? "详情"
          : "Details",
    moodLabel: isBm ? "Mood" : isZh ? "心情" : "Mood",
    nodeSettings:
      language === "Bahasa Melayu"
        ? "Tetapan nod"
        : language === "中文"
          ? "节点设置"
          : "Node settings",
    viewSupport:
      language === "Bahasa Melayu"
        ? `Lihat Sokongan (${mySupportCount})`
        : language === "中文"
          ? `查看收到的支持 (${mySupportCount})`
          : `View Support Sent to Me (${mySupportCount})`,
    messagesOff:
      language === "Bahasa Melayu"
        ? "Ahli ini tidak menerima mesej buat masa ini."
        : language === "中文"
          ? "该成员目前不接收留言。"
          : "This person isn't accepting messages right now.",
    sendKindNote:
      language === "Bahasa Melayu"
        ? "Hantar nota mesra"
        : language === "中文"
          ? "发送暖心留言"
          : "Send a kind note",
    reportBtn:
      language === "Bahasa Melayu" ? "Laporkan" : language === "中文" ? "举报" : "Report",
    blockBtn:
      language === "Bahasa Melayu" ? "Sekat" : language === "中文" ? "屏蔽" : "Block",
    cancelBtn:
      language === "Bahasa Melayu" ? "Batal" : language === "中文" ? "取消" : "Cancel",
    confirmReportTitle:
      language === "Bahasa Melayu"
        ? `Laporkan Ahli #${shortNodeId(node.id)}?`
        : language === "中文"
          ? `举报成员 #${shortNodeId(node.id)}？`
          : `Report Member #${shortNodeId(node.id)}?`,
    confirmReportPrompt:
      language === "Bahasa Melayu"
        ? `Laporkan Ahli #${shortNodeId(node.id)} untuk semakan?`
        : language === "中文"
          ? `确认举报匿名成员 #${shortNodeId(node.id)}？`
          : `Report Member #${shortNodeId(node.id)} for moderation review?`,
    confirmBlockPrompt:
      language === "Bahasa Melayu"
        ? `Sekat Ahli #${shortNodeId(node.id)}? Mereka akan disembunyikan daripada peta dan peti masuk anda.`
        : language === "中文"
          ? `确认屏蔽成员 #${shortNodeId(node.id)}？屏蔽后将从地图和收件箱隐藏。`
          : `Block Member #${shortNodeId(node.id)}? They will be hidden from your globe and inbox.`,
    reportingBusy:
      language === "Bahasa Melayu" ? "Melaporkan…" : language === "中文" ? "举报中…" : "Reporting…",
    blockingBusy:
      language === "Bahasa Melayu" ? "Menyekat…" : language === "中文" ? "屏蔽中…" : "Blocking…",
  };

  const expandToggle = () => setExpanded((v) => !v);

  // A2: swipe up on the sheet expands, swipe down collapses or closes.
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 48 || Math.abs(dy) < 28) return;
    // If the body scrolled, don't hijack the gesture.
    const body = bodyRef.current;
    if (body && body.scrollHeight > body.clientHeight) return;
    if (dy < 0 && !expanded) setExpanded(true);
    else if (dy > 0 && expanded) setExpanded(false);
    else if (dy > 0 && !expanded) onClose();
  };

  return (
    <div className="globe-node-sheet-layer" role="presentation">
      <div
        ref={sheetRef}
        className={"globe-node-sheet" + (expanded ? " is-expanded" : "")}
        role="dialog"
        aria-modal="false"
        aria-label={isMe ? (language === "Bahasa Melayu" ? "Nod tanpa nama anda" : language === "中文" ? "你的匿名节点" : "Your anonymous node") : copy.peerTag}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Drag handle: tap toggles peek/expanded; swipe gestures handled above */}
        <button
          type="button"
          className="globe-sheet-handle as-button"
          onClick={expandToggle}
          aria-expanded={expanded}
          aria-label={expanded ? copy.collapseDetailsAria : copy.expandDetailsAria}
        />

        {/* Header: flex none — never scrolls, never overlapped */}
        <div className="globe-sheet-top-row">
          <span className={`globe-sheet-mood-orb mood-${node.moodGlow}`} aria-hidden="true" />
          <div className="globe-sheet-title-group">
            <span className="globe-sheet-title">
              {isMe
                ? copy.ownTitle + (isHiddenSelf ? ` · ${copy.statusHidden}` : ` · ${copy.statusVisible}`)
                : copy.peerTag}
            </span>
            <span className="globe-sheet-area">{regionLine}</span>
          </div>

          <div className="globe-sheet-top-icons">
            <button
              type="button"
              className={`globe-sheet-mini-icon ${privacyOpen || expanded ? "active" : ""}`}
              onClick={() => {
                if (!expanded) setExpanded(true);
                setPrivacyOpen((prev) => !prev);
              }}
              aria-expanded={privacyOpen}
              aria-label={copy.privacyInfoAria}
              title={copy.privacyInfoAria}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
            </button>

            {!isMe && (
              <div className="globe-sheet-menu-wrap" ref={menuRef}>
                <button
                  type="button"
                  ref={moreBtnRef}
                  className={`globe-sheet-mini-icon ${menuOpen ? "active" : ""}`}
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-label={copy.moreOptionsAria}
                  title={copy.moreOptionsAria}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                    <circle cx="5" cy="12" r="1.9" />
                    <circle cx="12" cy="12" r="1.9" />
                    <circle cx="19" cy="12" r="1.9" />
                  </svg>
                </button>

                {menuOpen && (
                  <div className="globe-sheet-dropdown" role="menu">
                    <button
                      type="button"
                      className="globe-sheet-dropdown-item"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        setConfirmAction("report");
                      }}
                    >
                      {copy.reportBtn}
                    </button>
                    <button
                      type="button"
                      className="globe-sheet-dropdown-item danger"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        setConfirmAction("block");
                      }}
                    >
                      {copy.blockBtn}
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              className="globe-sheet-mini-icon"
              onClick={onClose}
              aria-label={copy.closeAria}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* A3: ONE mood chip; region stays in the header (no duplicate chip) */}
        <div className="globe-sheet-mood-row">
          <span className={`globe-mood-chip mood-${node.moodGlow}`}>
            <i className="globe-mood-chip-dot" aria-hidden="true" />
            <span className="globe-mood-chip-label">{copy.moodLabel}: {localizedMood}</span>
          </span>
        </div>

        {/* Scrollable BODY (details only) — the only element that may scroll */}
        <div
          ref={bodyRef}
          className={"globe-node-body" + (expanded ? " is-open" : "")}
          aria-hidden={!expanded}
        >
          {/* Privacy long-form lives HERE, not in the tinted box under the button */}
          <p className="globe-node-body-heading">{copy.detailsHeading}</p>
          <p className="globe-sheet-info-text">{copy.privacyLongNote}</p>
          {!isMe && node.acceptsMessages && (
            <p className="globe-node-body-note">
              {language === "Bahasa Melayu"
                ? "Nota anda dihantar tanpa nama dan tiada siapa dapat melihat lokasi tepat anda."
                : language === "中文"
                  ? "您的留言将匿名发送，任何人都无法看到您的精确位置。"
                  : "Your note is sent anonymously and nobody can see your exact location."}
            </p>
          )}
        </div>

        {/* Action area: flex none — the primary button is ALWAYS fully visible */}
        <div className="globe-sheet-compact-actions">
          {isMe ? (
            <>
              <button
                type="button"
                className="btn btn-secondary globe-sheet-compact-btn"
                onClick={onOpenMyMessages}
              >
                {copy.viewSupport}
              </button>
              <button
                type="button"
                className="btn btn-secondary globe-sheet-compact-btn"
                onClick={onOpenVisibilitySetting}
              >
                {copy.nodeSettings}
              </button>
              <p className="globe-sheet-privacy-line">
                {isHiddenSelf ? copy.statusHidden : copy.statusVisible} · {copy.privacyShortLine}
              </p>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-primary globe-send-note-btn"
                disabled={!node.acceptsMessages}
                onClick={() => onConnect(node)}
                aria-label={node.acceptsMessages ? copy.sendKindNote : copy.messagesOff}
              >
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8Z" />
                </svg>
                <span>
                  {node.acceptsMessages ? copy.sendKindNote : copy.messagesOff}
                </span>
              </button>
              {/* A3: ONE short privacy line under the button, no tinted box,
                  no duplicate sentences. */}
              <p className="globe-sheet-privacy-line">{copy.privacyShortLine}</p>
            </>
          )}
        </div>
      </div>

      {/* Report / Block confirmation — shared centered dialog in the
          OverlayLayer (alertdialog, focus trapped, 48px buttons). */}
      {confirmAction && !isMe && node && (
        <ConfirmDialog
          open
          strings={{
            title: confirmAction === "block" ? copy.blockBtn : copy.confirmReportTitle,
            body: confirmAction === "block" ? copy.confirmBlockPrompt : copy.confirmReportPrompt,
            cancel: copy.cancelBtn,
            confirm: confirmAction === "block" ? copy.blockBtn : copy.reportBtn,
            confirmBusy: confirmAction === "block" ? copy.blockingBusy : copy.reportingBusy,
            retry: language === "Bahasa Melayu" ? "Cuba lagi" : language === "中文" ? "重试" : "Retry",
          }}
          returnFocusRef={moreBtnRef}
          onClose={() => setConfirmAction(null)}
          onConfirm={async () => {
            const act = confirmAction;
            setConfirmAction(null);
            if (act === "block") onBlock(node);
            else onReport(node);
          }}
        />
      )}
    </div>
  );
}
