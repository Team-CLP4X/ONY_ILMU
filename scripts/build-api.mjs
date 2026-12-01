// Builds the Vercel serverless API bundle.
// Bundles api/index.ts + the whole src/server graph into ONE self-contained
// api/index.js, so no runtime resolution of .ts specifiers is needed (fixes
// ERR_MODULE_NOT_FOUND on Vercel). External npm deps stay external (Vercel
// installs them); firebase-applet-config.json is inlined via the bundler.
import { build } from "esbuild";
import { mkdirSync } from "node:fs";

mkdirSync("api", { recursive: true });

await build({
  entryPoints: ["api/index.ts"],
  outfile: "api/index.js",
  bundle: true,
  platform: "node",
  target: "node20",
  format: "esm",
  packages: "external",
  // .ts specifiers are fine for esbuild; it resolves and bundles them away.
  logLevel: "info",
  sourcemap: false,
  legalComments: "none",
});

console.log("API bundle written to api/index.js");
