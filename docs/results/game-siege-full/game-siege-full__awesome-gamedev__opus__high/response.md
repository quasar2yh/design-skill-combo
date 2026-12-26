I've built the first playable: three.js r180 with Rapier physics. Each of the three stages has at least one solution that clears it with its allotted stones, and all of your completion criteria passed automated tests.

**How to run:** serve this folder with a static web server (e.g. `python -m http.server 8000` → `http://localhost:8000`). Opening the file directly with `file://` blocks the modules, so it won't run that way. Libraries load from a pinned CDN, so it needs an internet connection. There's no build step, and the whole folder is 140 KB.

## Feel findings and what I fixed
- **Stage 3 was too easy.** In the first build a well-placed normal stone cleared all 3 flags 2 times out of 11. The top-heavy parts slid off the narrow bridge, or falling stone blocks punched straight through it. After strengthening the fortress and the bridge, no single normal stone cleared it across the power sweep. Now the move is cutting the bridge ropes with the explosive stone (powers 70–76% clear it).
- **Waiting between shots was long.** Even a miss took 9–10 s to reach the stop judgment because the stone kept rolling on the ground. I added damping after its first impact, which brings it down to about 6 s (flight included).
- I also raised the camera so the catapult isn't hidden by the HUD, made the score update live, and merged the floating "+100" numbers that were piling up.

## Numbers or rules I changed, and why
1. **Break threshold:** a block breaks when the impulse it receives exceeds material strength × its own mass (wood 7, glass 2.6, stone 24). With a fixed impulse per material, big blocks broke too easily from the load resting on them and small ones never broke.
2. **Bridge planks are 3× tougher.** Without this, falling debris collapsed the bridge on its own. Instead, an explosion cuts the ropes of every plank within its 3 m radius.
3. **Stage 3 layout:** I added a stone wall in front, widened the bridge to 5.2 m, and lowered the flag blocks.
4. **Launch:** elevation is fixed at 40°, and the 3 m pull maps to 0–22 m/s. Pulls under 12% are cancelled.
5. **Drag distance is measured on screen:** pulling down 25% of the screen height equals 3 m. Measured on the ground, the stone would leave the screen with the camera behind the catapult.
6. **Abilities:** the explosive stone can be clicked any time before it stops, even after landing. The split stone only works before its first collision.
7. **Slow motion:** it only plays for the first hit on a structure or an explosion, not for hitting the ground.
8. **Safety rules:** if things haven't stopped after 14 s, all bodies are forced to sleep and then judged. There's a 1.2 s minimum wait after an explosion. At more than 320 bodies the oldest fragments are removed.
9. **Flags:** if a flagged block breaks, the highest fragment inherits the flag. A flagged glass block counts as fallen immediately.
10. **Wheel zoom:** it moves toward the fortress so you can inspect the structure. Grabbing the arm snaps the view back.
11. **Star thresholds:** stage 1: 4,000 / 5,000, stage 2: 3,800 / 5,000, stage 3: 4,800 / 6,000.

## What I tested (headless Chromium, real Intel GPU)
- **Solutions per stage:**
  - Stage 1: a normal stone at 72–78% clears it in one shot. At 74% the flag crate happens to survive.
  - Stage 2: an explosive stone at 64–68%, clicked near the tops of the two towers. Alternatively, hit each tower with a normal stone at ±3°.
  - Stage 3: the explosive stone at 70–76%.
- **Real mouse input:** dragging and releasing gave the same result as the simulation. A loss shows "공성 실패", a win shows "요새 함락!", and the next stage unlocks. Saved stars and the unlock survive a page reload.
- **Results never appear before the stop judgment.** After restarting, all three stages came back to exactly their starting layout (0 position difference).
- **Performance:** 150 blocks plus 150 dropped fragments (317 bodies, 314 moving at once) held 60 fps, with physics averaging 2.4 ms and peaking at 7 ms per step.
- **Console:** no errors. Rapier 0.19.3's initialization prints one deprecation warning from inside the library, and I filter out just that message.

## Gaps
- I couldn't listen to the sound. I only confirmed that the audio code runs without errors.
- The 60 fps figure comes from one headless run on an integrated GPU. I haven't tested other machines.
- In stage 2, if the towers collapse straight down, the flag stones end up on the rubble rather than the ground and don't count, which follows your spec. It does add a puzzle step, but players who just watched the towers fall may feel it's unfair, so it's worth checking in a playtest.

## External assets and licenses
- three.js 0.180.0 (MIT) and @dimforge/rapier3d-compat 0.19.3 (Apache-2.0), both from jsDelivr.
- Textures are drawn in code at runtime and every sound is synthesized with WebAudio, so there are no other external assets.

Improvement passes used: 7 of 8 (Arcade). `README.md` has how to run, the controls, a file overview, the solutions above, and test hooks.

Files are in `<work>\game-siege-full__awesome-gamedev__opus__high`:
- index.html
- README.md
- js/main.js
- js/stages.js