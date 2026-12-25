The 20-second scene is built. It plays on load with no click, loops every 20 seconds, and runs from any static web server. I checked it with headless Chrome screenshots at around 30 different moments. No shader or runtime errors came up; the only console message was a 404 for the missing favicon.

**What I verified:**
- **Door size in the dolly zoom:** at 8 s and 12 s the stone door is the same size on screen (about 560 px tall at 720p), while the side walls, ceiling and braziers spread outward.
- **Continuous camera:** every frame comes from one smooth spline through timed keyframes, with no jumps in position or speed. The only jump is the 20→0 s loop point, and it happens while the screen is pure white.
- **Loop seam:** the image is pure white from 19.9 s to 0.06 s and is a clear jungle shot by 0.9 s, so the camera jump is hidden.
- **Frame rate:** about 60 fps on this PC's integrated Intel GPU at 1280×720. The jungle section (0–4 s) dropped to 53–57 on the first pass only and held 60 on the second. I haven't measured a desktop graphics card at 1080p.

**One part of the plan can't work as written, so I changed it.** If the camera moves 6 m toward the door while the field of view narrows from 70° to 30°, the door can't stay the same size. Keeping it constant would mean pulling the camera 6 m *away*, from 3.7 m to 9.7 m. That breaks the inward push and leaves no time to circle slowly through the hall in 12–16 s. So I kept the 6 m push, the fixed door size and the 1.5 m/s walking speed, and reversed the field of view to go from **30° to 70°**. This is the classic version where the corridor seems to stretch, which matches your note that the surrounding space should expand. The door starts 9.72 m away and ends 3.72 m away.

**Other small changes:**
1. **Lens values:** focal lengths in mm are converted using a 36 mm-wide full-frame sensor. I treated your 70° and 30° as three.js's vertical field of view.
2. **Lens blends:** I smoothed each lens change over about a second so nothing pops. These are 24→28mm at 3.6–4.4 s, 28mm→30° at 7.2–8 s, 70°→35mm at 12–13.2 s, and 35→85mm at 15.7–16.6 s. The 85mm zoom starts 0.3 s before 16 s.
3. **12–14 s:** the dolly ends 3.7 m from the door, so the camera speeds up a little to pass through as the door opens. The circling descent in the hall is a bit shorter because of this.
4. **Extra light cues:**

   | Time | Cue |
   |---|---|
   | 8.0 s | the two braziers by the door light up as the dolly zoom starts |
   | 10.5 s | a cold line of light appears in the gap between the door leaves |
   | 11.7 s | stone dust falls as the door starts to move |
   | 12.7–14.2 s | four hall torches light one after another |
   | 14.9 s, 15.4 s | the braziers beside the mural light up |
   | from 15.4 s | the treasure light and sparkles come up |

5. **Darkness:** the hall gets very faint bounce light from the light shaft so its shape is readable. Corridor torches fade out after the camera has passed them, while they're behind it.
6. **Shallow focus:** the f/1.4 blur is capped at a radius of 15 px at 1080p, against about 45 px physically, to keep it fast and clean. The focus moves to the mural at 17.05–17.85 s, holds, and returns to the treasure at 18.35–19.1 s.
7. **Fade-in:** after the 20→0 cut, the white fades into the jungle over 0–0.9 s.

**External assets:** none. All textures, leaves, carvings and the mural are generated in code. The only library is three.js 0.170.0 (MIT License), loaded from `https://cdn.jsdelivr.net/npm/three@0.170.0/`. The deliverables total about 105 KB, and there was no build step.

For checking specific moments: `?t=10.5` freezes the scene at that time, and `?debug` shows the time, lens, focus distance and fps on screen in Korean.

Files are in the working folder:
- `index.html`
- `main.js`
- `README.md`