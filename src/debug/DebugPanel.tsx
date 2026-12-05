// On-screen debug panel (?debug=1, available in production builds).
// Shows the build identity, live viewport/nav/element geometry and the last
// caught error from the error boundary. No personal data is logged.
import { useEffect, useState } from "react";

export function useDebugMode(): boolean {
  const [on, setOn] = useState(() =>
    typeof window !== "undefined" &&
    import.meta.env.DEV &&
    window.location.search.includes("debug=1"),
  );
  useEffect(() => {
    const sync = () =>
      setOn(
        import.meta.env.DEV &&
          window.location.search.includes("debug=1"),
      );
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  return on;
}

export function DebugPanel() {
  const [frame, setFrame] = useState<Record<string, unknown>>({});

  useEffect(() => {
    const read = () => {
      const box = (sel: string) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return {
          w: Math.round(r.width),
          h: Math.round(r.height),
          left: Math.round(r.left),
          top: Math.round(r.top),
          position: cs.position,
          zIndex: cs.zIndex,
        };
      };
      setFrame({
        build: `${__ONY_BUILD_HASH__} @ ${__ONY_BUILD_TIME__}`,
        time: new Date().toLocaleTimeString(),
        innerW: window.innerWidth,
        innerH: window.innerHeight,
        vv: window.visualViewport
          ? `${Math.round(window.visualViewport.width)}x${Math.round(window.visualViewport.height)}`
          : "n/a",
        navH: (() => {
          const nav = document.querySelector(".bottom-nav");
          return nav ? Math.round(nav.getBoundingClientRect().height) : null;
        })(),
        navClearance: getComputedStyle(document.documentElement).getPropertyValue("--active-nav-clearance").trim(),
        garden: box(".diorama-viewport"),
        sceneCanvas: box(".diorama-canvas"),
        sceneSvg: (() => {
          const svg = document.querySelector(".diorama-layer-sky svg") as SVGElement | null;
          if (!svg) return null;
          const r = svg.getBoundingClientRect();
          return {
            w: Math.round(r.width),
            h: Math.round(r.height),
            viewBox: svg.getAttribute("viewBox"),
            preserveAspectRatio: svg.getAttribute("preserveAspectRatio"),
          };
        })(),
        roomSheet: box(".room-sheet"),
        roomSheetFooter: box(".room-sheet-footer"),
        nodeHeader: box(".node-header-compact"),
        lastError: (window as unknown as { __onyLastError?: string }).__onyLastError?.slice(0, 500) || null,
      });
    };
    read();
    const t = window.setInterval(read, 1000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div
      data-testid="ony-debug-panel"
      style={{
        position: "fixed",
        top: 4,
        left: 4,
        zIndex: 99999,
        maxWidth: 280,
        maxHeight: "45vh",
        overflow: "auto",
        background: "rgba(10,14,12,0.92)",
        color: "#9fe8d4",
        fontSize: 10,
        lineHeight: 1.45,
        padding: 8,
        borderRadius: 10,
        fontFamily: "monospace",
        pointerEvents: "none",
      }}
    >
      <strong>[ONY debug]</strong>
      <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
        {JSON.stringify(frame, null, 1)}
      </pre>
    </div>
  );
}

export default DebugPanel;
