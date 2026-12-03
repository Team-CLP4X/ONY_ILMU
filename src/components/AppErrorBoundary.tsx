// App-wide error boundary: a crash in any Community subtree (e.g. an
// unexpected database field) shows a friendly screen with Back/Retry instead
// of a blank page. The raw error is surfaced only through the ?debug=1 panel.
import { Component, type ErrorInfo, type ReactNode } from "react";

export interface AppErrorBoundaryProps {
  children: ReactNode;
  /** Human title for the fallback card. */
  title?: string;
}

export interface AppErrorBoundaryState {
  error: (Error & { componentStack?: string }) | null;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error: error as Error & { componentStack?: string } };
  }

  componentDidCatch(error: Error & { componentStack?: string }, info: ErrorInfo) {
    // Keep the component stack on the error object for the Details section
    // (React component names only — no personal data). Also mirrors to window
    // for the ?debug=1 panel.
    error.componentStack = info.componentStack || "";
    (window as unknown as { __onyLastError?: string }).__onyLastError =
      `${error.message}\n${info.componentStack?.slice(0, 600) || ""}`;
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const debugOn =
      typeof window !== "undefined" &&
      window.location.search.includes("debug=1");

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
          {this.props.title || "Something went wrong"}
        </h1>
        <p style={{ fontSize: 13, lineHeight: 1.5, color: "var(--theme-text-secondary, #5b6b68)" }}>
          This part of ONY hit an unexpected snag. Your data is safe — nothing
          was lost.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 14 }}>
          <button
            type="button"
            className="app-error-btn"
            onClick={() => {
              this.setState({ error: null });
            }}
          >
            Retry
          </button>
          <button
            type="button"
            className="app-error-btn ghost"
            onClick={() => {
              window.history.back();
            }}
          >
            Back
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
              maxHeight: 180,
              overflow: "auto",
              background: "#122018",
              color: "#9fe8d4",
              padding: 8,
              borderRadius: 8,
              whiteSpace: "pre-wrap",
            }}
          >
            {`${error.name || "Error"}: ${error.message}${error.componentStack ? "\n" + error.componentStack.slice(0, 600) : ""}`.slice(0, 1200)}
          </pre>
          <button
            type="button"
            className="app-error-btn ghost"
            style={{ marginTop: 8, minHeight: 40 }}
            onClick={(e) => {
              const text = `${error.name || "Error"}: ${error.message}${error.componentStack ? "\n" + error.componentStack.slice(0, 900) : ""}`.slice(0, 1500);
              void navigator.clipboard?.writeText(text).catch(() => {});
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
            {error.stack?.slice(0, 800)}
          </pre>
        )}
      </div>
    );
  }
}

export default AppErrorBoundary;
