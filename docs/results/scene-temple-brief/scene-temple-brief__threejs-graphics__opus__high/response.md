The scene is finished. Serve the folder with any static web server and open `index.html`: it plays immediately at 16:9 and loops every 20 seconds, with no click and no sound. There's no build step and no build output, since it uses plain ES modules.

**How the 20-second shot plays (one continuous camera, no cuts)**
- **0–6 s:** The camera moves low along a mossy stone path through the jungle. Light shafts fall through the canopy, and vines and roots cover the stepped temple. A Korean caption appears: "밀림 깊은 곳, 잊힌 신전".
- **6–8.8 s:** It climbs the stairs to the stepped stone archway. At the threshold, the torch carried by the unseen explorer flares up.
- **8.8–13 s:** It moves down a pitch-black corridor while the torch shadows sway. At about 10.5 s the ceiling rumbles, the camera shakes and glances up, and dust and pebbles fall. A small glimpse of the lit idol shows at the far end.
- **13–16.5 s:** It goes down a staircase into darkness and through the treasure-room door.
- **16–20 s:** A beam of sunlight from a ceiling shaft lights the golden idol. Six braziers light up in pairs, and the camera slowly pushes in on the idol to end the shot. A short fade to black hides the jump back to the start.

**How I checked it**
- I rendered frames at fixed times in headless Chrome and corrected what looked wrong: bright fog in the doorway, an overexposed treasure room, an awkward idol shape, and an odd-looking gold shield, which I removed.
- With the real CDN, playback starts automatically, the caption reappears after 20 s (so the loop works), and there were no console errors.
- The camera never clips into a wall or ceiling; it keeps at least 12 cm of clearance throughout.
- On this machine's integrated Intel GPU at 1280×720 it ran at about 35–49 fps. The first load takes about 5.7 s, behind a Korean "loading" message. I cut that from about 27 s by fixing how shaders are prepared.
- For inspection, `?t=12.5` freezes a moment, `?post=0` turns off post-processing, `?debug=clay` shows plain grey geometry, and `?q=low|high` changes quality. The README lists the rest.

**Size and libraries**
- The folder is about 120 KB (`index.html`, `README.md`, `src/`), with no `node_modules`. All models, textures and effects are generated in code.
- three.js is loaded from the pinned CDN `https://cdn.jsdelivr.net/npm/three@0.170.0/`. I confirmed the URLs respond.

**External assets and licenses**
- **three.js r170** (with its add-on modules): MIT License, https://github.com/mrdoob/three.js
- No other external models, textures, fonts or sounds are used. The caption uses a serif font already installed on the system.