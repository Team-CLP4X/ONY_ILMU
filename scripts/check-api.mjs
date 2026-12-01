// Fails if the committed api/index.js is stale relative to src/server sources.
// Rebuilds to a temp file and compares content. Usage: pnpm check:api
import { build } from "esbuild";
import { readFileSync, unlinkSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const tmp = mkdtempSync(join(tmpdir(), "ony-api-"));
const tmpOut = join(tmp, "index.js");

await build({
  entryPoints: ["src/server/vercelEntry.ts"],
  outfile: tmpOut,
  bundle: true,
  platform: "node",
  target: "node20",
  format: "esm",
  packages: "external",
  logLevel: "silent",
  sourcemap: false,
  legalComments: "none",
});

const fresh = readFileSync(tmpOut, "utf8");
const committed = readFileSync("api/index.js", "utf8");
try { unlinkSync(tmpOut); } catch {}

if (fresh !== committed) {
  console.error("api/index.js is OUT OF DATE. Run `pnpm build:api` and commit api/index.js.");
  process.exit(1);
}
console.log("api/index.js is up to date with src/server.");
