// ITEM 2: polished destructive-confirmation modal, reused for the Community
// delete flow (and available for other destructive confirms in the area).
//
// Accessibility contract: role=alertdialog, aria-modal, labelled + described,
// focus trapped inside, initial focus on Cancel, Escape cancels, focus
// returns to the opener afterwards. Portal target is the app frame so the
// dialog matches the frame geometry and never sits behind the bottom nav.
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { prefersReducedMotion } from "../../utils/communityPostHelpers";

export interface ConfirmDialogStrings {
  title: string;
  body: string;
  cancel: string;
  confirm: string;
  confirmBusy: string;
  /** Optional gentler alternative action. */
  altAction?: string;
  /** Optional quoted preview line shown above the explanation. */
  previewQuote?: string;
  /** Optional small chip label above the preview (e.g. room name). */
  previewChip?: string;
  /** Inline error text (shown with a Retry button when set). */
  error?: string | null;
  retry?: string;
}

export interface ConfirmDialogProps {
  open: boolean;
  strings: ConfirmDialogStrings;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  /** Optional alternative action, e.g. "Archive instead". */
  onAltAction?: () => void;
  /** Element to restore focus to on close (typically the "..." trigger). */
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}

export function ConfirmDialog({
  open,
  strings,
  onClose,
  onConfirm,
  onAltAction,
  returnFocusRef,
}: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const cancelRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(strings.error ?? null);
    // Initial focus on Cancel.
    const t = window.setTimeout(() => cancelRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleCancel = useCallback(() => {
    if (busy) return;
    onClose();
    // Focus return can race with a list re-render (the trigger node may be
    // replaced on state update) — retry over a couple of frames.
    const tryFocus = (attempt: number) => {
      const el = returnFocusRef?.current;
      if (el?.isConnected) { el.focus(); return; }
      if (attempt < 6) requestAnimationFrame(() => tryFocus(attempt + 1));
    };
    requestAnimationFrame(() => tryFocus(0));
  }, [busy, onClose, returnFocusRef]);

  const handleConfirm = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
      const tryFocus = (attempt: number) => {
        const el = returnFocusRef?.current;
        if (el?.isConnected) { el.focus(); return; }
        if (attempt < 6) requestAnimationFrame(() => tryFocus(attempt + 1));
      };
      requestAnimationFrame(() => tryFocus(0));
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : String(err));
      // Keep the dialog open on failure; Retry re-runs the same action.
    } finally {
      setBusy(false);
    }
  }, [busy, onConfirm, onClose, returnFocusRef]);

  // Focus trap + Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) {
        e.preventDefault();
        handleCancel();
        return;
      }
      if (e.key === "Tab") {
        const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
          "button:not([disabled]), [href], input, [tabindex]:not([tabindex='-1'])",
        );
        if (!focusables || focusables.length === 0) return;
        const list = [...focusables];
        const idx = list.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && (idx <= 0)) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (!e.shiftKey && idx === list.length - 1) {
          e.preventDefault();
          list[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, busy, handleCancel]);

  if (!open) return null;
  const target = document.querySelector(".phone") || document.body;

  return createPortal(
    <div
      className="confirm-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget && !busy) handleCancel(); }}
    >
      <div
        ref={dialogRef}
        className={"confirm-dialog" + (prefersReducedMotion() ? " no-anim" : "")}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="ony-confirm-title"
        aria-describedby="ony-confirm-desc"
      >
        <span className="confirm-icon-circle" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6" />
          </svg>
        </span>
        <h3 id="ony-confirm-title" className="confirm-title">{strings.title}</h3>

        {(strings.previewChip || strings.previewQuote) && (
          <div className="confirm-preview" aria-hidden="true">
            {strings.previewChip && <span className="confirm-preview-chip">{strings.previewChip}</span>}
            {strings.previewQuote && <span className="confirm-preview-quote">{strings.previewQuote}</span>}
          </div>
        )}

        <p id="ony-confirm-desc" className="confirm-desc">{strings.body}</p>

        {error && (
          <div className="confirm-error" role="alert">
            <span>{error}</span>
            <button type="button" className="confirm-retry-btn" onClick={() => void handleConfirm()} disabled={busy}>
              {strings.retry || "Retry"}
            </button>
          </div>
        )}

        {onAltAction && !busy && (
          <button type="button" className="confirm-alt-btn" onClick={() => { onAltAction(); onClose(); returnFocusRef?.current?.focus(); }}>
            {strings.altAction}
          </button>
        )}

        <div className="confirm-actions">
          <button
            ref={cancelRef}
            type="button"
            className="confirm-btn outlined"
            onClick={handleCancel}
            disabled={busy}
          >
            {strings.cancel}
          </button>
          <button
            type="button"
            className="confirm-btn solid-danger"
            onClick={() => void handleConfirm()}
            disabled={busy}
            aria-busy={busy}
          >
            {busy && <span className="confirm-spinner" aria-hidden="true" />}
            {busy ? strings.confirmBusy : strings.confirm}
          </button>
        </div>
      </div>
    </div>,
    target,
  );
}

export default ConfirmDialog;
