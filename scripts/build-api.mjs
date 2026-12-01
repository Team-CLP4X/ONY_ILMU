// Builds the Vercel serverless API bundle.
// Bundles src/server/vercelEntry.ts + the whole src/server graph into ONE
// self-contained api/index.js, so no runtime resolution of .ts specifiers is
// needed (fixes ERR_MODULE_NOT_FOUND on Vercel). npm packages stay external
// (Vercel installs them); firebase-applet-config.json is inlined.
//
// api/index.js is COMMITTED so Vercel's function scan (which happens before
// the build command) can see it. Run `pnpm build:api` and commit it whenever
// src/server changes; verify freshness with `pnpm check:api`.
import { build } from "esbuild";

await build({
  entryPoints: ["src/server/vercelEntry.ts"],
  outfile: "api/index.js",
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  packages: "external",
  // .ts specifiers are fine for esbuild; it resolves and bundles them away.
  logLevel: "info",
  sourcemap: false,
  legalComments: "none",
});

console.log("API bundle written to api/index.js");
