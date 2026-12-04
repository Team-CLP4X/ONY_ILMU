import React from "react"
import ReactDOM from "react-dom/client"
import { registerSW } from "virtual:pwa-register"

import App from "./App"
import { RootErrorBoundary } from "./components/RootErrorBoundary"
import "./index.css"
import { initThemeSystem } from "./theme/ThemeContext"

declare global {
  interface Window {
    __onyApplyPwaUpdate?: () => Promise<void>
  }
}

// Initialize theme tokens & dark mode immediately to prevent flash
initThemeSystem()

const updateSW = registerSW({
  immediate: true,

  onNeedRefresh() {
    window.__onyApplyPwaUpdate = () => updateSW(true)
    window.dispatchEvent(new CustomEvent("ony-pwa-update-ready"))
  },

  onOfflineReady() {
    window.dispatchEvent(new CustomEvent("ony-pwa-offline-ready"))
  },
})

// DEV-ONLY debug harness (?debug-harness=1) — the bundle for it is never
// built into production (import.meta.env.DEV gate + Vite tree-shaking), so
// normal users can never reach it.
if (window.location.search.includes("debug-harness=1")) {
  void import("./debug/DebugHarness").then((m) => {
    ReactDOM.createRoot(document.getElementById("root")!).render(
      <React.StrictMode>
        <m.default />
      </React.StrictMode>,
    );
  });
} else {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}
