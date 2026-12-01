// Vercel serverless entry. This TypeScript file lives OUTSIDE api/ so Vercel
// never compiles TypeScript from api/ itself (its compiler does not rewrite
// .ts import specifiers, which caused ERR_MODULE_NOT_FOUND). The esbuild step
// (scripts/build-api.mjs) bundles this file into the committed api/index.js.
//
// Whenever src/server changes: run `pnpm build:api` and commit api/index.js.
// Verify freshness with `pnpm check:api`.
import { createApiApp } from "./app.ts";

export default createApiApp();
