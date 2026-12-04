# BUG 2 — gap below sticky Post button (Create Post), production build

Measured: 2026-12-04T17:36:49.251Z

Gap below button = .create-post-page padding-bottom + .create-post-sticky-bar padding-bottom (both render below the button inside the scrollport, above the bottom nav which separately reserves its own height).

| Viewport | page padding-bottom | bar padding-bottom | total gap below button |
|---|---|---|---|
| 360x800 | 4px | 10px | 4px + 10px |
| 390x844 | 4px | 10px | 4px + 10px |
| 412x915 | 4px | 10px | 4px + 10px |
| 1440x900 | 4px | 10px | 4px + 10px |
