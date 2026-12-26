I've built a 20-second three.js scene that plays as soon as the page opens and loops seamlessly. It's three files totalling about 35 KB. I tested it in headless Chrome at 1280×720: playback starts without any click, it runs at about 60 fps, and there are no errors (the only console message is a 404 for the missing favicon).

**Files:** `index.html`, `main.js` and `README.md`. There's no build step, so serving the folder with a static server is enough. three.js is loaded from a pinned CDN version (`three@0.170.0`). The canvas stays at 16:9 inside any window size, with black bars where needed.

**Rhythm:** the scene follows a silent score at 120 BPM: 40 beats, exactly 20 seconds. Each part of the imaginary drum kit drives its own shapes:
- **Kick:** circular waves spread across a floor of glowing columns, and the faceted core in the centre bursts open.
- **Snare:** square rings ripple outward on the floor, the rings around the core flip a quarter turn, and the laser fan flashes.
- **Hi-hat:** random floor tiles sparkle and the floating dust twinkles.
- **Crash:** a shockwave ring, the core bursting outward, and a brief brightening of the whole image.
- **Bass (drop only):** bands of light pulse outward across the floor and the shard cloud throbs.

**Structure and camera:**

| Time | Section | Camera and staging |
| --- | --- | --- |
| 0–4 s | Intro (hi-hats only) | High, distant shot |
| 4–8 s | Kick comes in | Slow crane down and in |
| 8–12 s | Build-up | Rings and shards assemble, a snare roll, then everything goes dark just before 12 s |
| 12–16 s | Drop | Hard cut on the beat to a low wide angle, fast orbit, colours switch to magenta/amber |
| 16–18 s | Drop continues | Cut to an overhead shot, colours switch to cyan/pink |
| 18–20 s | Outro | Everything fades out and the camera pulls back up to the opening position |

**Seamless loop:** the last shot ends exactly where the first one starts, and waves started just before 20 s carry on after the restart. I compared the frames at 19.99 s and 0 s, and the only difference is a new hi-hat sparkle landing on the downbeat.

**Two things to know:**
- At the 16 s crash, the overhead shot washes almost the whole frame out to white for a moment. It's intended as a flash and fades in about half a second. If you want it gentler, lower `crashExposure` and the crash values under `emission` in `main.js`.
- The low-quality mode (`?q=low`) loaded with no errors, but I didn't look at its frames.

**Text and checking tools:** nothing appears on screen by default. Opening the page with options added to its address turns on checking tools, all labelled in Korean:
- `?debug=1` shows an overlay with the time, section and beat meters.
- `?field=1` colours the floor by which instrument is driving it.
- `?post=0` turns off the glow effect.
- `?seed=N` gives a different random variation.
- `?t=12.3&freeze=1` holds a single frame.

Keyboard shortcuts: D, F and P toggle the overlay, floor colours and glow; Space pauses; the arrow keys jump half a second.

**External assets and licence:** there are no images, models, fonts or sounds; every shape and light is generated in code. The only external dependency is three.js r170 (MIT licence), loaded from `https://cdn.jsdelivr.net/npm/three@0.170.0/`. The add-on modules used (EffectComposer, RenderPass, UnrealBloomPass, OutputPass, RoomEnvironment) are part of the same MIT-licensed package.