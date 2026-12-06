// Root-level error boundary: wraps the ENTIRE app including AppInner.
// Shows a friendly screen with Reload / Clear cache and reload / Details.
// Chunk-load failures trigger one guarded automatic reload.
import { Component, type ErrorInfo, type ReactNode } from "react";
import { getTranslation } from "../i18n/translations";

const CHUNK_LOAD_RE = /chunk load|Loading chunk|dynamically imported module|Importing a module script failed/i;
const RELOAD_FLAG = "ony_chunk_reload";

function isChunkLoadError(error: Error): boolean {
  return CHUNK_LOAD_RE.test(error.message || "") || CHUNK_LOAD_RE.test(error.name || "");
}

function guardedReload(): void {
  // Only auto-reload once per session to prevent reload loops
  try {
    if (sessionStorage.getItem(RELOAD_FLAG)) return;
    sessionStorage.setItem(RELOAD_FLAG, "1");
  } catch {}
  window.location.reload();
}

function clearCachesAndReload(): void {
  try {
    if ("caches" in window) {
      caches.keys().then((names) => {
        for (const name of names) caches.delete(name);
      });
    }
    if (navigator.serviceWorker) {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        for (const reg of regs) reg.unregister();
      });
    }
    try { localStorage.clear(); } catch {}
    try { sessionStorage.clear(); } catch {}
  } catch {}
  window.setTimeout(() => window.location.reload(), 200);
}

export interface RootErrorBoundaryProps {
  children: ReactNode;
}

export interface RootErrorBoundaryState {
  error: (Error & { componentStack?: string }) | null;
  cleared: boolean;
}

export class RootErrorBoundary extends Component<
  RootErrorBoundaryProps,
  RootErrorBoundaryState
> {
  state: RootErrorBoundaryState = { error: null, cleared: false };

  static getDerivedStateFromError(error: Error): RootErrorBoundaryState {
    // Chunk-load failures trigger one guarded reload immediately
    if (isChunkLoadError(error)) {
      guardedReload();
    }
    return { error: error as Error & { componentStack?: string }, cleared: false };
  }

  componentDidCatch(error: Error & { componentStack?: string }, info: ErrorInfo) {
    error.componentStack = info.componentStack || "";
    (window as unknown as { __onyLastError?: string }).__onyLastError =
      `${error.name || "Error"}: ${error.message}\n${info.componentStack?.slice(0, 600) || ""}`;
  }

  render() {
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem("ony_preferred_language") : "";
    const lang = saved === "Bahasa Melayu" ? "Bahasa Melayu" : saved === "中文" ? "中文" : "English";
    const t = getTranslation(lang);
    const { error } = this.state;
    if (!error) return this.props.children;

    const detailsText = [
      `${error.name || "Error"}: ${error.message}`,
      error.componentStack ? `Component stack:\n${error.componentStack.slice(0, 900)}` : "",
      error.stack ? `Stack (top 8):\n${error.stack.split("\n").slice(1, 9).join("\n")}` : "",
    ].filter(Boolean).join("\n").slice(0, 2000);

    return (
      <div
        className="root-error-panel"
        role="alert"
        style={{
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "24px 20px",
          background: "var(--theme-bg, #f4f9f7)",
          color: "var(--theme-text-primary, #1a2e2b)",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <span aria-hidden="true" style={{ fontSize: 42, marginBottom: 12 }}>🌱</span>
        <h1 style={{ fontSize: 20, margin: "0 0 8px", fontWeight: 800 }}>
          {t.common_error_title}
        </h1>
        <p style={{ fontSize: 14, lineHeight: 1.5, textAlign: "center", maxWidth: 320, margin: "0 0 20px", opacity: 0.7 }}>
          {t.common_error_desc}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", maxWidth: 280 }}>
          <button
            type="button"
            className="root-error-btn"
            onClick={() => { guardedReload(); }}
          >
            {t.common_retry}
          </button>
          <button
            type="button"
            className="root-error-btn ghost"
            onClick={() => { this.setState({ cleared: true }); clearCachesAndReload(); }}
          >
            {t.root_error_clear_cache}
          </button>
        </div>
        {this.state.cleared && (
          <p style={{ fontSize: 12, marginTop: 10, opacity: 0.6 }}>{t.root_error_clearing}</p>
        )}
        <details className="app-error-details" style={{ marginTop: 18, width: "100%", maxWidth: 340 }}>
          <summary style={{ cursor: "pointer", fontSize: 12, fontWeight: 700, minHeight: 44, display: "flex", alignItems: "center" }}>
            Details
          </summary>
          <pre style={{
            marginTop: 8, fontSize: 10, maxHeight: 200, overflow: "auto",
            background: "#122018", color: "#9fe8d4", padding: 8,
            borderRadius: 8, whiteSpace: "pre-wrap",
          }}>
            {detailsText}
          </pre>
          <button
            type="button"
            className="app-error-btn ghost"
            style={{ marginTop: 8, minHeight: 40 }}
            onClick={(e) => {
              void navigator.clipboard?.writeText(detailsText).catch(() => {});
              const btn = e.currentTarget;
              btn.textContent = "Copied";
              window.setTimeout(() => { btn.textContent = "Copy details"; }, 1500);
            }}
          >
            Copy details
          </button>
        </details>
      </div>
    );
  }
}

export default RootErrorBoundary;
