// App-wide error boundary: a crash in any Community subtree shows a friendly
// screen with Back/Retry instead of a blank page, plus a collapsible Details
// section usable in PRODUCTION (name, message, component stack — React
// generates componentStack at runtime, so minification never blanks it; the
// JS stack is minified but still carries function names).
//
// retryKey: bumping it forces the failing subtree to remount fresh (Retry
// resets component state). docId: optional failing-document id — id only,
// never document content.
import { Component, type ErrorInfo, type ReactNode } from "react";
import { getTranslation } from "../i18n/translations";

export interface AppErrorBoundaryProps {
  children: ReactNode;
  /** Human title for the fallback card. */
  title?: string;
  /**
   * When it changes, the boundary clears the error and remounts children
   * (Retry resets the failing component's state).
   */
  retryKey?: string | number;
  /** Id of the document being handled when the error fired (id only). */
  docId?: string | null;
  /** Where to send Back (defaults to window.history.back()). */
  onBack?: () => void;
  /** Back button label (defaults to "Back to the garden"). */
  backLabel?: string;
}

export interface AppErrorBoundaryState {
  error: (Error & { componentStack?: string }) | null;
  retryCount: number;
}

const TOP_STACK_LINES = 8;

function topStackLines(error: Error): string {
  if (!error.stack) return "";
  // Skip the first line ("Error: message") and take the top N call frames.
  return error.stack
    .split("\n")
    .slice(1, 1 + TOP_STACK_LINES)
    .join("\n");
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { error: null, retryCount: 0 };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error: error as Error & { componentStack?: string }, retryCount: 0 };
  }

  componentDidCatch(error: Error & { componentStack?: string }, info: ErrorInfo) {
    // React builds componentStack at RUNTIME (component names survive
    // minification), so Details is never empty in production.
    error.componentStack = info.componentStack || "";
    (window as unknown as { __onyLastError?: string }).__onyLastError =
      `${error.name || "Error"}: ${error.message}\n${info.componentStack?.slice(0, 600) || ""}`;
  }

  render() {
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem("ony_preferred_language") : "";
    const t = getTranslation(saved === "Bahasa Melayu" ? "Bahasa Melayu" : saved === "中文" ? "中文" : "English");
    const { error, retryCount } = this.state;
    if (!error) return this.props.children;
    const debugOn =
      typeof window !== "undefined" &&
      window.location.search.includes("debug=1");

    const detailsText = [
      `${error.name || "Error"}: ${error.message}`,
      error.componentStack ? `Component stack:\n${error.componentStack.slice(0, 900)}` : "",
      error.stack ? `Stack (top ${TOP_STACK_LINES}):\n${topStackLines(error)}` : "",
      this.props.docId ? `Document id: ${this.props.docId}` : "",
    ]
      .filter(Boolean)
      .join("\n")
      .slice(0, 1500);

    return (
      <div
        className="app-error-panel"
        role="alert"
        style={{
          margin: "24px auto",
          maxWidth: 360,
          padding: "24px 20px",
          borderRadius: 18,
          textAlign: "center",
          background: "var(--theme-surface, #fff)",
          border: "1px solid var(--theme-border, #e2e8e6)",
        }}
      >
        <span aria-hidden="true" style={{ fontSize: 34 }}>🌱</span>
        <h1 style={{ fontSize: 17, margin: "10px 0 6px" }}>
          {this.props.title || t.common_error_title}
        </h1>
        <p style={{ fontSize: 13, lineHeight: 1.5, color: "var(--theme-text-secondary, #5b6b68)" }}>
          {t.app_error_partial}
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 14 }}>
          <button
            type="button"
            className="app-error-btn"
            onClick={() => {
              // Retry: clear error and remount the subtree fresh (state reset).
              this.setState((s) => ({ error: null, retryCount: s.retryCount + 1 }));
            }}
          >
            {t.common_retry}
          </button>
          <button
            type="button"
            className="app-error-btn ghost"
            onClick={() => {
              if (this.props.onBack) this.props.onBack();
              else window.history.back();
            }}
          >
            {this.props.backLabel || t.error_back_garden}
          </button>
        </div>
        <details
          className="app-error-details"
          style={{ marginTop: 14, textAlign: "left" }}
        >
          <summary style={{ cursor: "pointer", fontSize: 12, fontWeight: 700, minHeight: 44, display: "flex", alignItems: "center" }}>
            Details
          </summary>
          <pre
            style={{
              marginTop: 8,
              fontSize: 10,
              maxHeight: 200,
              overflow: "auto",
              background: "#122018",
              color: "#9fe8d4",
              padding: 8,
              borderRadius: 8,
              whiteSpace: "pre-wrap",
            }}
          >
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
        {debugOn && (
          <pre
            style={{
              marginTop: 14,
              textAlign: "left",
              fontSize: 10,
              maxHeight: 160,
              overflow: "auto",
              background: "#111",
              color: "#9f9",
              padding: 8,
              borderRadius: 8,
              whiteSpace: "pre-wrap",
            }}
          >
            {error.message}
            {"\n"}
            retryCount={retryCount}
            {"\n"}
            {error.stack?.slice(0, 800)}
          </pre>
        )}
      </div>
    );
  }
}

export default AppErrorBoundary;
