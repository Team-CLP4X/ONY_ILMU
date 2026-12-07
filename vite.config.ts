import { execSync } from "node:child_process"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { VitePWA } from "vite-plugin-pwa"
import path from "node:path"

// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const emitSourcemaps = mode === "development"

  // Build identity: prefer the deploy platform's commit SHA, fall back to the
  // local git hash so any build can be identified on-screen.
  let __gitHash = "unknown"
  try {
    __gitHash =
      process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ||
      execSync("git rev-parse --short HEAD").toString().trim()
  } catch {
    __gitHash = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || "unknown"
  }
  const buildInfo = {
    hash: __gitHash,
    time: new Date().toISOString(),
  }

  return {
    define: {
      __ONY_BUILD_HASH__: JSON.stringify(buildInfo.hash),
      __ONY_BUILD_TIME__: JSON.stringify(buildInfo.time),
    },
    base: "/",

    build: {
      sourcemap: emitSourcemaps ? "inline" : false,
      minify: !emitSourcemaps,
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("maplibre-gl")) return "maplibre-gl";
            if (id.includes("world-atlas")) return "world-atlas";
          },
        },
      },
    },

    plugins: [
      react(),
      // MOCK MODE (--mode mock): alias every Firebase surface (SDK packages and
      // the app's data-layer modules) to in-memory fakes so the REAL app shell
      // runs on seeded data with no network and no production writes. Never
      // active in a production build; the production bundle contains none of
      // this code.
      (mode === "mock" || process.env.ONY_PROBE_MOCK === "1") && {
        name: "ony-mock-firebase-alias",
        enforce: "pre" as const,
        resolveId(source, importer) {
          // Raw SDK names first.
          if (source === "firebase/auth" || source === "firebase/firestore" || source === "firebase/app") {
            return path.resolve(import.meta.dirname, "./src/mock/firebaseSdkMock.ts");
          }
          if (source === "firebase/storage") {
            return path.resolve(import.meta.dirname, "./src/mock/firebaseStorageSdkMock.ts");
          }
          // App-layer modules: resolve the relative specifier against the
          // importer, then match by real path so "../firebase/auth" from any
          // depth also hits the mock.
          if (source.includes("firebase/") && importer) {
            const resolved = path.resolve(path.dirname(importer), source);
            const norm = resolved.split(path.sep).join("/");
            if (norm.endsWith("/src/firebase/config") || norm.endsWith("/src/firebase/config.ts")) {
              return path.resolve(import.meta.dirname, "./src/mock/firebaseConfigMock.ts");
            }
            if (norm.endsWith("/src/firebase/auth") || norm.endsWith("/src/firebase/auth.ts")) {
              return path.resolve(import.meta.dirname, "./src/mock/firebaseAppAuthMock.ts");
            }
            if (norm.endsWith("/src/firebase/storage") || norm.endsWith("/src/firebase/storage.ts")) {
              return path.resolve(import.meta.dirname, "./src/mock/firebaseStorageMock.ts");
            }
          }
          return null;
        },
      },
      tailwindcss(),
      VitePWA({
        registerType: "prompt",
        injectRegister: null,
        manifestFilename: "manifest.webmanifest",
        includeAssets: [
          "favicon.png",
          "apple-touch-icon.png",
          "apple-touch-icon-180x180.png",
          "pwa-192x192.png",
          "pwa-512x512.png",
          "pwa-maskable-512x512.png",
        ],
        manifest: {
          id: "/",
          name: "ONY",
          short_name: "ONY",
          description:
            "Designed for Malaysian young adults, this emotional-support app offers a friendly chatbot, community engagement, and personalized resources for everyday well-being.",
          theme_color: "#fff9f1",
          background_color: "#fff9f1",
          display: "standalone",
          orientation: "portrait",
          start_url: "/",
          scope: "/",
          icons: [
            {
              src: "/pwa-192x192.png",
              sizes: "192x192",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "/pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "any",
            },
            {
              src: "/pwa-maskable-512x512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,mjs,css,html,ico,png,svg,webp}"],
          maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
          runtimeCaching: [],
          cleanupOutdatedCaches: true,
          navigateFallback: "/index.html",
          navigateFallbackDenylist: [/^\/api\//],
          clientsClaim: true,
          skipWaiting: true,
        },
      }),
    ],

    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },

    server: {
      host: "0.0.0.0",
      port: parseInt(process.env.PORT || "3000", 10),
      strictPort: true,
      allowedHosts: true,
      watch: {
        ignored: ["**/.figma/**"],
      },
    },

    preview: {
      host: "0.0.0.0",
      port: parseInt(process.env.PORT || "3000", 10),
    },
  }
})
