# Community Garden — Art Asset Specification

> Drop real WebP art into `public/community/` and set `imagePath` in
> `src/content/communityScene.ts` — no code changes needed. The placeholder
> inline-SVG art renders until each file exists.

## Scene

| Property | Value |
|---|---|
| Canvas | 360×640 design units (SVG viewBox), scales to container width |
| Scene height | 1.6× viewport (config: `SCENE_HEIGHT_FACTOR`) |
| Background | `public/community/island-bg.webp` — full scene, includes night sky, moon, island silhouette, path. **Placeholder currently drawn inline in `DioramaScene`.** |
| Parallax layers | sky (0.12×), island (1×), foreground (0.55× counter-scroll) |
| Mascot | rendered live from `CompanionAvatar` (bunny) at 52%, 62% — no asset needed |

**island-bg.webp spec:** ≤ 600 KB target, 360×640 or 720×1280 (2×), transparent
background NOT required (it is the base layer), sRGB, WebP lossless or q80+.

## Room objects

Each object art must be **transparent-background WebP**, stylised 3D-render
look, warm lantern-glow lighting, consistent camera angle (slightly above,
facing the island centre). Draw the object only — glow/halo/count badge are
rendered by the app (do not bake them into the art).

| Room | category | File (public/community/) | Rendered width | Position (x%, y% of canvas = centre) | Placeholder kind |
|---|---|---|---|---|---|
| Latest | All | `notice-board.webp` | 30% of scene width | 50, 8 | notice-board |
| Warm Chats | General | `campfire.webp` | 34% | 26, 28 | campfire |
| Study | Study | `reading-hut.webp` | 32% | 72, 27 | library |
| Shared Stories | Relationships | `garden-bench.webp` | 33% | 74, 48 | garden-bench |
| Work | Work | `workshop-desk.webp` | 33% | 28, 50 | desk-lamp |
| Late Nights | Self-care | `observatory.webp` | 36% | 27, 76 | moon-tower |
| Small Wins | Motivation | `pond-lanterns.webp` | 34% | 72, 78 | flower-pond |

**Per-file spec:** ≤ 150 KB each (7 files ≈ ≤ 1 MB), plus `island-bg.webp`
≤ 600 KB → total ≤ 1.5 MB budget. Height should be proportional to width
(roughly 1:0.85 for huts/objects, 1:0.6 for the pond). Keep the object's
visual ground line at the bottom edge of the file — the config `yPercent` is
the ground line.

**Optional extras (later):** `foreground-plants.webp` (counter-parallax
foreground strip, ≤ 80 KB, transparent), `mascot-seat.webp` (tiny prop for the
ONY mascot to sit on, ≤ 30 KB).

## How to wire in

1. Drop the files into `public/community/`.
2. In `src/content/communityScene.ts`, set each room's `imagePath` to
   `"/community/<file>.webp"` and fill `imageWidth`/`imageHeight` with the
   natural pixel size (prevents layout shift).
3. Reload — the renderer prefers `imagePath` over placeholder SVG automatically.
4. Fine-tune `xPercent`/`yPercent`/`widthPercent` per room if the art's
   proportions differ from the placeholders.

## Licensing

All placeholder art is original inline SVG in this repo (no external assets).
Supplied WebP art must be original or appropriately licensed; record the
licence next to each file before shipping.
