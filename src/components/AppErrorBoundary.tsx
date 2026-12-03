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
  error: Error | null;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Attach to window for the ?debug=1 panel (no personal data, error only).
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
