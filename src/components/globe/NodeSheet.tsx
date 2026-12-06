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
 * TASK 2: redesigned member card docked at the bottom of the map container.
 * Calm teal ONY style, 20px padding / 14px gaps. Row 1: mood orb (40px),
 * title "Member #N" (or "You") with the coarse area in muted text below,
 * info / "..." / close as 44px targets (4px gaps) on the right. Row 2: mood
 * chip. Row 3: full-width "Send a kind note" (52px, radius 14px) with a
 * one-line anonymity caption. Info toggles an animated info row ABOVE the
 * button row. Report / Block open the shared centered ConfirmDialog in the
 * OverlayLayer (alertdialog, focus trapped, 48px buttons) — never inline.
 */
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
  // ITEM 4: my own node shows collapsed (one-line bar); another person's
  // node always shows EXPANDED with the "Send a kind note" action visible.
  const [collapsed, setCollapsed] = useState(isMe);
  // The component mounts once (App renders it even with node=null, when
  // isMe=false) — re-sync the collapse state on every node selection.
  const collapsedForRef = useRef<{ id: string | number; isMe: boolean } | null>(null);
  useEffect(() => {
    if (!node) return;
    const key = { id: node.id, isMe };
    const prev = collapsedForRef.current;
    if (!prev || prev.id !== key.id || prev.isMe !== key.isMe) {
      setCollapsed(isMe);
      collapsedForRef.current = key;
    }
  }, [node?.id, isMe]);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const moreBtnRef = useRef<HTMLButtonElement | null>(null);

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
    peerTag:
      language === "Bahasa Melayu"
        ? `Ahli #${node.id}`
        : language === "中文"
          ? `成员 #${node.id}`
          : `Member #${node.id}`,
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
    privacyNote:
      language === "Bahasa Melayu"
        ? "Hanya wilayah luas (~25 km) dan status emosi pilihan dikongsi — tiada nama atau lokasi tepat."
        : language === "中文"
          ? "仅展示模糊大区与心情状态，不保存任何个人昵称或精确位置。"
          : "Only broad regional area (~25 km) and optional mood check-in are shared.",
    anonymityCaption:
      language === "Bahasa Melayu"
        ? "Nota anda kekal tanpa nama — hanya kawasan luas dan mood dikongsi."
        : language === "中文"
          ? "留言保持匿名——仅分享大区与心情。"
          : "Your note stays anonymous — only the broad region and mood are shared.",
    moodLabel: isBm ? "Mood" : isZh ? "心情" : "Mood",
    viewSupport:
      language === "Bahasa Melayu"
        ? `Lihat Sokongan (${mySupportCount})`
        : language === "中文"
          ? `查看收到的支持 (${mySupportCount})`
          : `View Support Sent to Me (${mySupportCount})`,
    openSetting:
      language === "Bahasa Melayu"
        ? "Buka tetapan"
        : language === "中文"
          ? "打开设置"
          : "Open settings",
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
        ? `Laporkan Ahli #${node.id}?`
        : language === "中文"
          ? `举报成员 #${node.id}？`
          : `Report Member #${node.id}?`,
    confirmReportPrompt:
      language === "Bahasa Melayu"
        ? `Laporkan Ahli #${node.id} untuk semakan?`
        : language === "中文"
          ? `确认举报匿名成员 #${node.id}？`
          : `Report Member #${node.id} for moderation review?`,
    confirmBlockPrompt:
      language === "Bahasa Melayu"
        ? `Sekat Ahli #${node.id}? Mereka akan disembunyikan daripada peta dan peti masuk anda.`
        : language === "中文"
          ? `确认屏蔽成员 #${node.id}？屏蔽后将从地图和收件箱隐藏。`
          : `Block Member #${node.id}? They will be hidden from your globe and inbox.`,
    reportingBusy:
      language === "Bahasa Melayu" ? "Melaporkan…" : language === "中文" ? "举报中…" : "Reporting…",
    blockingBusy:
      language === "Bahasa Melayu" ? "Menyekat…" : language === "中文" ? "屏蔽中…" : "Blocking…",
  };

  return (
    <div className="globe-node-sheet-layer" role="presentation">
      <div
        className={"globe-node-sheet" + (collapsed ? " is-collapsed" : "")}
        role="dialog"
        aria-modal="false"
        aria-label={isMe ? (language === "Bahasa Melayu" ? "Nod tanpa nama anda" : language === "中文" ? "你的匿名节点" : "Your anonymous node") : copy.peerTag}
      >
        <span className={collapsed ? "globe-node-collapsed-text" : "globe-node-collapsed-text is-hidden"}>
          {isHiddenSelf ? copy.statusHidden : copy.statusVisible} · {stateName || countryName} ·{" "}
          {language.includes("Melayu") ? "ketik untuk butiran" : language.includes("中文") ? "点按查看详情" : "tap for details"}
        </span>
        {collapsed && (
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
        )}
        <button
          type="button"
          className="globe-sheet-handle as-button"
          onClick={() => setCollapsed((v) => !v)}
          aria-expanded={!collapsed}
          aria-label={collapsed
            ? (language.includes("Melayu") ? "Buka butiran" : language.includes("中文") ? "展开详情" : "Expand details")
            : (language.includes("Melayu") ? "Tutup butiran" : language.includes("中文") ? "收起详情" : "Collapse details")}
        />
        {/* ITEM 4: collapsed shows one summary line; expanded shows the card. */}
        <div className={collapsed ? "globe-node-body is-hidden" : "globe-node-body"}>
        {/* Row 1: mood orb + title with muted area below — 44px targets right */}
        <div className="globe-sheet-top-row">
          <span className={`globe-sheet-mood-orb mood-${node.moodGlow}`} aria-hidden="true" />
          <div className="globe-sheet-title-group">
            <span className="globe-sheet-title">
              {isMe ? copy.ownTitle : copy.peerTag}
              {isMe && (isHiddenSelf ? ` · ${copy.statusHidden}` : ` · ${copy.statusVisible}`)}
            </span>
            <span className="globe-sheet-area">{regionLine}</span>
          </div>

          <div className="globe-sheet-top-icons">
            <button
              type="button"
              className={`globe-sheet-mini-icon ${privacyOpen ? "active" : ""}`}
              onClick={() => setPrivacyOpen((prev) => !prev)}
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

        {/* Row 2: mood chip ("Mood: Okay") on the left */}
        <div className="globe-sheet-mood-row">
          <span className={`globe-mood-chip mood-${node.moodGlow}`}>
            <i className="globe-mood-chip-dot" aria-hidden="true" />
            <span className="globe-mood-chip-label">{copy.moodLabel}: {localizedMood}</span>
          </span>
        </div>

        {/* Info row (animated height) above the button row */}
        <div
          className={"globe-sheet-info-row" + (privacyOpen ? " is-open" : "")}
          aria-hidden={!privacyOpen}
        >
          <p className="globe-sheet-info-text">{copy.privacyNote}</p>
        </div>

        {/* Row 3: full-width primary action */}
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
                {copy.openSetting}
              </button>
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
              <p className="globe-sheet-anonymity-caption">{copy.anonymityCaption}</p>
              {!node.acceptsMessages && (
                <p className="globe-sheet-messages-off-note">{copy.messagesOff}</p>
              )}
            </>
          )}
        </div>
        </div>
      </div>

      {/* TASK 2: Report / Block confirmation — shared centered dialog in the
          OverlayLayer (alertdialog, focus trapped, two equal 48px buttons),
          never squeezed inside the card. */}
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
