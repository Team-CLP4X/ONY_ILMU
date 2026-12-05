// ============================================================================
// ITEM 1: ONE shared overlay layer. A child of the app frame (.phone),
// positioned absolute inset 0, above the bottom nav, with a dimming backdrop
// that covers the nav. All sheets, dialogs, action menus and toasts portal
// into it; bottom sheets sit at the very bottom of the frame (bottom: 0) and
// cover the nav while open. Replaces per-component positioning hacks.
// ============================================================================
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// Registry so only one overlay layer exists and every portal target shares it.
let layerEl: HTMLElement | null = null;

export function getOverlayLayer(): HTMLElement {
  if (layerEl && document.body.contains(layerEl)) return layerEl;
  const frame = document.querySelector(".phone");
  const el = document.createElement("div");
  el.className = "overlay-layer";
  el.setAttribute("data-overlay-layer", "1");
  (frame || document.body).appendChild(el);
  layerEl = el;
  return el;
}

/** Convenience: portal children into the shared overlay layer. */
export function OverlayPortal({ children }: { children: React.ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setTarget(getOverlayLayer());
  }, []);
  if (!target) return null;
  return createPortal(children, target);
}

/**
 * Keyboard handling shared by all overlay surfaces: Escape closes, focus is
 * trapped inside while open and returned to the opener on close.
 */
export function useOverlayDialog(
  open: boolean,
  onClose: () => void,
  returnFocusRef?: React.RefObject<HTMLElement | null>,
) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        returnFocusRef?.current?.focus();
        return;
      }
      if (e.key === "Tab") {
        const focusables = rootRef.current?.querySelectorAll<HTMLElement>(
          "button:not([disabled]), [href], input:not([type='hidden']), select, textarea, [tabindex]:not([tabindex='-1'])",
        );
        if (!focusables || focusables.length === 0) return;
        const list = [...focusables];
        const idx = list.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && idx <= 0) {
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
  }, [open, onClose, returnFocusRef]);

  // Move initial focus into the dialog after the portal paints.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      const first = rootRef.current?.querySelector<HTMLElement>(
        "button:not([disabled]), input, select, textarea",
      );
      first?.focus();
    }, 30);
    return () => window.clearTimeout(t);
  }, [open]);

  return rootRef;
}
