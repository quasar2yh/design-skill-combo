# 달빛 여우 — final evidence (2026-12-25)

## Build
- `npm run build` → `tsc` (strict, no errors) + `vite build` → `dist/` (relative `base: './'`, no sourcemaps).
- Output: `dist/index.html` 5.9 kB, `dist/assets/index-*.css` 8.6 kB, `dist/assets/index-*.js` ≈621 kB (161 kB gzip; three.js 0.184.0 bundled).
- Root `index.html` forwards to `./dist/index.html`, so serving the project folder or `dist/` both start the game.
- Folder size excluding `node_modules`: **2.8 MB**.
- No external runtime assets. One optional CDN stylesheet (Pretendard v1.3.9, pinned) with system-font fallback.

## Skills loaded
- `threejs-game-director` (entry), `threejs-gameplay-systems` (scaffold `create_threejs_game.py`, design brief/loop/level plan).
- QA tooling from the scaffold: `scripts/inspect-threejs-canvas.mjs`, director `scripts/check_evidence.py`.
- Graphics/VFX/UI/audio specialist skills were not loaded (non-premium request; procedural only, no external generation → no credential probe).

## Design artifacts
- `artifacts/game-progress.md` — design brief, core loop contract, level plan, controls.

## Automated checks run (all on hardware GPU Chromium)
1. **Playwright spec** `tests/visual.spec.ts` (desktop 1280×720 + mobile 390×844): nonblank canvas, real Enter/tap start, ArrowLeft / pointer-drag lane change, distance advancing, no console/page errors → **2 passed**.
2. **Canvas inspector manifest** `artifacts/evidence.json` (run `pass-2`, seed 42, served from `dist/` via `vite preview`): title / active-play / dash / game-over / victory × desktop + mobile → **10/10 PASS**; `check_evidence.py` → *Evidence check passed: 10 artifact(s) confirmed.*
   - Desktop draw calls ≤ 160, triangles ≈ 70–95k (budget ok). Mobile victory 167 calls (> 150 mobile budget; shadow pass doubles obstacle clones).
   - Captures in `artifacts/pass-2/*.png` were palette-compressed (256 colours) afterwards to meet the 5 MB limit → visible gradient banding in glows is a compression artefact, not the render.
3. **Real-input bot playtest** `scripts/qa-playtest.mjs --bot-seconds 190 --no-dash` (static server on `dist/`, report `artifacts/qa/qa-report.json`, shots `artifacts/qa/shots/`):
   - Bot uses keyboard (←/→/↑/↓) and mouse (left-click jump, right-click slide) only, reading upcoming obstacles from diagnostics.
   - Survived all tiers to **3:00 dawn → victory screen**, 0 hits, 462 fireflies, score 25,575, speed 50 → 144 km/h. Proves every generated row (tiers 0–3, combo rows) is solvable without the dash.
   - Idle run (no input): game over at 7.3 s after 3 hits, overlay visible, **Enter restarts** (state playing, lives 3, score reset).
   - Earlier 45 s pass on the same flow: mouse drag lane change (lane 2 → 0), P pause → `paused`, P → `playing`.
   - Browser errors: none.

## Tuned values (src/game/config.ts)
- Speed `14 + 0.14t + 0.00012t²` m/s, capped 40 (50 → ~144 km/h at 3:00).
- Jump v 11 m/s, g 40 (apex 1.51 m, air 0.55 s); slide 0.72 s; lane sharpness 16; 0.16 s input buffer; air-slide = fast fall.
- Gap time 1.45 s → 0.78 s over 150 s; breather firefly snake every 7 rows; tiers at 25 / 60 / 110 s.
- Lives 3, 1.5 s i-frames, 0.09 s hitstop, trauma shake, 0.82× speed dip on hit.
- Firefly 10 × combo (×1…×5, +1 per 8, 4 s window); 1 pt/m; dash gauge 3 %/firefly, 3.5 s, ×1.25 speed, magnet, smashes obstacles (+25).
- Dawn at 180 s: +1000 + 300 per remaining life.

## Known limitations
- No pixel-level scorecard was run (premium bar not requested).
- Mobile/touch works through the same pointer path (drag/tap) but the layout is desktop-first; Safari not tested.
- Audio is procedural Web Audio (not audibly verified in headless runs; no errors logged).
