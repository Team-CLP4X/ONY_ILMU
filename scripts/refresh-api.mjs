// Rebuilds api/index.js and FAILS if it changed, so stale bundles can never
// be committed or deployed. Vercel runs this as the pre-build step.
import { spawnSync } from "node:child_process";

const res = spawnSync("node", ["scripts/build-api.mjs"], { stdio: "inherit" });
if (res.status !== 0) process.exit(res.status);

const check = spawnSync("node", ["scripts/check-api.mjs"], { stdio: "inherit" });
process.exit(check.status);
