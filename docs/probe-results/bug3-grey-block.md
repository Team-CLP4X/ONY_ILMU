# BUG 3 — grey block below garden rooms, production build

Measured: 2026-12-04T17:45:48.329Z

Method: rebuilt the shipped DOM nesting (.phone > .overlay-page > .world-garden-stage > .diorama-viewport > .diorama-canvas > .diorama-sky-flow > svg) with the shipped stylesheet on the production preview build. Grey block = canvas box height minus painted sky height (the remainder shows the bare viewport gradient).

BEFORE (inline height:200% + sky height:auto with xMidYMid slice): 28px grey (4%) at all four viewports.
AFTER (aspect-ratio 360/1280 canvas + stretched sky absolute inset:0): 0px at all four viewports.

| Viewport | stage height | canvas height | sky painted | grey block below | % of scene grey |
|---|---|---|---|---|---|
| 360x800 | 1380px | 1380px | 1380px | 0px | 0% |
| 390x844 | 1380px | 1380px | 1380px | 0px | 0% |
| 412x915 | 1380px | 1380px | 1380px | 0px | 0% |
| 1440x900 | 1380px | 1380px | 1380px | 0px | 0% |
