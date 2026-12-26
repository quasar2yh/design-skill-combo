# 칠석 — 오작교 위에서

A 20-second three.js scene that loops. On the night of Chilseok, magpies and crows build a bridge over the Milky Way, and Gyeonu and Jiknyeo meet on it after a year apart.

## How to run
There is no build step. Serve this folder with any static web server and open `index.html`:
```
npx serve .        # or: python -m http.server
```
It plays on its own with no click, fades to black at 20 s and starts over. Opening it as `file://` won't work because the ES modules need a server.

Debug: `index.html?t=12.5` freezes the scene at that time. `window.__seek(t)` jumps to a time.

## Shots (20 s)
| Time | Shot |
|---|---|
| 0–5.2 s | The camera tilts down from Altair (견우성) and Vega (직녀성) to the star river. The flocks gather. Title: "칠월 칠석" |
| 5.2–10.2 s | Tracking shot along the bridge as the birds come in from the ends toward the centre and lock their wings |
| 10.2–12.7 s | Over Gyeonu's shoulder, with Jiknyeo hurrying toward him |
| 12.7–15 s | Reverse shot over Jiknyeo's shoulder, her pibaek scarf moving in the wind |
| 15–20 s | They meet at the top of the arch and their hands touch. A wave of light runs along the bridge, motes of light rise, the Chilseok rain falls, the camera pulls back, and the scene fades to black |

## Files
`index.html` (page, import map, overlay text) · `src/main.js` (clock, loop) · `src/shots.js` (cameras) · `src/sky.js` · `src/river.js` · `src/clouds.js` · `src/birds.js` · `src/people.js` · `src/fx.js` · `src/post.js`

## External libraries and assets (all from pinned CDN versions)
- three.js r188 (`three@0.188.0`, jsDelivr) — MIT License, © three.js authors
- Gowun Batang font (`@fontsource/gowun-batang@6.0.0`, jsDelivr) — SIL Open Font License 1.1, © The Gowun Batang Project Authors (Fontsource package: MIT)

No image, model or sound files are used. Everything is generated in code: the sky, stars, star river, clouds (including the curl pattern), the moon, the birds and the characters.
