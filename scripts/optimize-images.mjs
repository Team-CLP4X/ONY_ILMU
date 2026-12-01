// One-time image optimization: converts the oversized 2000x2000 ony-logo.png
// to a visually identical 512x512 PNG + WebP pair. Run:
//   node scripts/optimize-images.mjs
import { statSync } from "node:fs";
import sharp from "sharp";

const src = "src/assets/ony-logo.png";
const before = statSync(src).size;

await sharp(src).resize(512, 512, { fit: "inside" }).png({ compressionLevel: 9, palette: true }).toFile("src/assets/ony-logo.min.png");
await sharp(src).resize(512, 512, { fit: "inside" }).webp({ quality: 90 }).toFile("src/assets/ony-logo.webp");

console.log(`original: ${before} bytes`);
console.log(`ony-logo.min.png: ${statSync("src/assets/ony-logo.min.png").size} bytes`);
console.log(`ony-logo.webp: ${statSync("src/assets/ony-logo.webp").size} bytes`);
