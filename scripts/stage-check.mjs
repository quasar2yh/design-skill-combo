// What check.mjs measures on a game or an animation scene (docs/adr/0007): the walk of stage.mjs once under its clock,
// for motion, blank frames, errors, the words on screen and the files it loads, then the frame rate in real time.
import { existsSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { RESULTS_DIR } from "./lib.mjs";
import { measureFps, openStage, stageOf } from "./stage.mjs";

/** Mean difference per colour value (0–255) from which two frames count as different: drift and noise stay below. */
const MOVED = 0.3;
/** A frame shows nothing, only one flat colour, when the values of each colour channel lie this close together. */
const FLAT = 10;
const TEXT_PER_FRAME = 400;

// The canvas alone, without the HUD and captions over it.
const CANVAS_ONLY = "*, *::before, *::after { transition: none !important; } body *:not(canvas) { visibility: hidden !important; } canvas { visibility: visible !important; }";

/** A picture (PNG or JPEG) as 64×40 RGB values, shrunk in the blank page `tool`. */
async function small(tool, picture) {
  const type = picture[0] === 0x89 ? "png" : "jpeg";
  return tool.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = Object.assign(document.createElement("canvas"), { width: 64, height: 40 }).getContext("2d", { willReadFrequently: true });
    c.drawImage(img, 0, 0, 64, 40);
    return [...c.getImageData(0, 0, 64, 40).data].filter((_, i) => i % 4 < 3);
  }, `data:image/${type};base64,${picture.toString("base64")}`);
}
const difference = (a, b) => a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0) / a.length;
const flat = (p) => [0, 1, 2].every((channel) => { const xs = p.filter((_, i) => i % 3 === channel); return Math.max(...xs) - Math.min(...xs) < FLAT; });
/** Whether a picture shows nothing, as in the dark moment between two shots. `blank` below asks it of the canvas alone. */
export const isBlank = async (tool, picture) => flat(await small(tool, picture));
const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const round = (x) => Math.round(x * 10) / 10;

// Runs in the page: the words a player can see now, HUD included.
function wordsOnScreen() {
  const shown = (el) => {
    for (let x = el; x; x = x.parentElement) {
      const s = getComputedStyle(x);
      if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) < 0.1) return false;
    }
    return true;
  };
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n.textContent.trim().replace(/\s+/g, " ");
    if (!t || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/i.test(n.parentElement.tagName) || !shown(n.parentElement)) continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    const b = r.getBoundingClientRect();
    if (b.width && b.right > 0 && b.bottom > 0 && b.left < innerWidth && b.top < innerHeight) out.push(t);
  }
  return out;
}

/** Korean text inside the page's own code, for words drawn on the canvas or on a screen the walk did not reach. */
function koreanInCode(dir, files) {
  return files.filter((f) => /\.(html?|m?js|json)$/i.test(f) && existsSync(join(dir, ...f.split("/")))).map((f) => readFileSync(join(dir, ...f.split("/")), "utf8")
    .replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, " ")
    // Messages for developers are never on screen.
    .replace(/(console\.\w+|Error)\((?:[^()]|\([^()]*\))*\)/g, " ").replace(/(^|[\s;{}(),])\/\/.*$/gm, "$1")
    // Split first: one pattern for the whole piece slows down with the square of its length, and a page can keep a model as
    // one line of a million characters.
    .split(/["'`<>\n]/).filter((t) => /[가-힣]/.test(t)).join(" ")).join(" ");
}

/** The server path of a run's folder, when docs/results is served: "/<prompt>/<run>/". */
export const runPrefix = (dir) => `/${relative(RESULTS_DIR, dir).split(sep).join("/")}/`;
/** The files of the run a page asked for, as paths in its folder: "/<prompt>/<run>/output/a.js" → "output/a.js". */
export const loadedFiles = (requests, prefix) => [...requests].filter((p) => p.startsWith(prefix)).map((p) => p.slice(prefix.length)).map((p) => (p.endsWith("/") ? `${p}index.html` : p)).sort();

/**
 * `open(viewport)` gives a page of its own; `url` is the run's primary page, in its folder `dir`. `requirements` is the prompt's checklist, empty for a scene. Returns the `checks` of the run's meta.json and
 * the files it loaded.
 */
export async function checkStage({ open, url, dir, medium, requirements }) {
  const prefix = runPrefix(dir);
  const { viewport, walk, onSheet } = stageOf(medium);
  const page = await open(viewport);
  const tool = await open({ width: 64, height: 40 });
  const pictures = [];
  const frames = [];
  const seen = new Set();
  let stage, did;
  try {
    stage = await openStage(page, url);
    did = await walk(stage, async ({ i, label }) => {
      pictures.push(await small(tool, await page.screenshot({ type: "png", style: CANVAS_ONLY })));
      const words = await page.evaluate(wordsOnScreen).catch(() => []);
      words.forEach((w) => seen.add(w));
      if (i < onSheet) frames.push({ label, text: words.join(" · ").slice(0, TEXT_PER_FRAME) });
    });
  } finally {
    await page.close();
    await tool.close();
  }
  // After the walk, in the same browser: the shaders it compiled are cached, so no loading screen is measured.
  const live = await liveCheck(open, url, viewport, medium);
  const moved = pictures.slice(1).map((p, i) => round(difference(p, pictures[i])));
  const files = loadedFiles(stage.requests, prefix);

  const onScreen = [...seen].join(" ");
  const inCode = koreanInCode(dir, files);
  const lacks = (r, text) => (r.all ?? []).filter((p) => (text.match(new RegExp(p, "gi")) ?? []).length < (r.min ?? 1));
  const items = requirements.map((r) => {
    if (!lacks(r, onScreen).length) return { id: r.id, label: r.label, ok: true };
    const missing = lacks(r, `${onScreen} ${inCode}`);
    return missing.length ? { id: r.id, label: r.label, ok: false, missing } : { id: r.id, label: r.label, ok: true, inCode: true };
  });

  const scene = medium === "scenes" && (() => {
    const still = moved.slice(0, onSheet - 1).filter((d) => d < MOVED).length;
    const autoplay = still < (onSheet - 1) / 2;
    // The frames after the sheet repeat its first ones 20 seconds later. Each has to be back at that frame, or much closer
    // to it than the rest of the scene is; one alone could be a scene that opens dark and ends on black. A still page
    // cannot tell.
    const again = pictures.slice(onSheet).map((p, i) => {
      const typical = median(pictures.slice(0, onSheet).filter((_, k) => k !== i).map((q) => difference(pictures[i], q)));
      return { diff: difference(pictures[i], p), typical };
    });
    return { autoplay, still, loop: autoplay ? again.every((x) => x.diff <= Math.max(1, x.typical / 2)) : null, loopDiffs: again.map((x) => round(x.diff)), typicalDiffs: again.map((x) => round(x.typical)) };
  })();
  return {
    files,
    checks: {
      passed: items.filter((i) => i.ok).length, total: items.length, items,
      jsErrors: [...new Set(stage.errors)].slice(0, 10),
      stage: {
        ...live, blank: pictures.slice(0, onSheet).filter(flat).length, frames, moved: moved.slice(0, onSheet - 1),
        errorCount: stage.errors.length, missing: loadedFiles(stage.missing, prefix), ...did, ...(scene || {}),
      },
    },
  };
}

/** The frame rate in real time, on a page opened without the clock, and how many canvases it has. */
async function liveCheck(open, url, viewport, medium) {
  const page = await open(viewport);
  try {
    return { ...await measureFps(page, url, medium), canvases: await page.evaluate(() => document.querySelectorAll("canvas").length) };
  } catch (e) {
    return { fps: null, fpsError: String(e.message).split("\n")[0], canvases: null };
  } finally {
    await page.close();
  }
}
