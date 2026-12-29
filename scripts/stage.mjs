// Open a game or an animation scene under a clock the harness drives, for prompts whose medium is "games" or "scenes"
// (docs/adr/0007). shots.mjs takes the images and check.mjs measures; both walk the page the same way. "Stage" in the
// scripts stands for what these two media share, as "deck" does for slides.
//
// The page's Date, performance.now, timers, requestAnimationFrame, CSS animations and Math.random are replaced before
// any of its scripts run. Its time stands still until the walk moves it on, one 60 fps frame after another, and it
// waits while a file is still loading or a WebGL shader program is compiling, so a slow computer or a busy one captures
// the same moment. The one exception is a task that runs for more than 3 real seconds and keeps reading the clock: it is
// taken to be waiting for time to pass, and moves the clock itself. A page that keeps time some other way (Web Audio's currentTime, a clock in a worker) is not covered,
// nor is WebGPU's asynchronous compiling.

const GAME_VIEWPORT = { width: 1440, height: 900 };
const SCENE_VIEWPORT = { width: 1440, height: 810 };
/** Seconds into a scene at which a frame is taken. A full request keeps its shot boundaries off these moments. */
const SCENE_TIMES = [2, 7, 9, 11, 13, 15, 17, 19];
/** The first two of those moments in the second round of a 20-second loop, compared with the first round. */
const LOOP_TIMES = [22, 27];

/**
 * How the runs of a medium are walked, or null for a medium that is not captured this way:
 *   viewport   the browser window
 *   walk       (stage, onFrame) => what it did; onFrame({ i, label }) runs at each frame
 *   onSheet    how many of the frames go on the sheet the gallery shows in a run's details
 *   cover      the frame the gallery shows on its card: the first of these that is not blank. A scene may be in the dark
 *              between two shots; a blank game is a defect, and the card shows it
 */
export const stageOf = (medium) => ({
  games: { viewport: GAME_VIEWPORT, walk: walkGame, onSheet: GAME_FRAMES.length, cover: [2] },
  scenes: { viewport: SCENE_VIEWPORT, walk: walkScene, onSheet: SCENE_TIMES.length, cover: [4, 5, 6, 7] },
})[medium] ?? null;

const FRAME = 1000 / 60;
/** How long the walk waits, in real time, for files a page is still loading before it moves the clock on anyway. */
const LOAD_WAIT = 20_000;
/**
 * Until this many seconds of the page's time the walk goes no faster than real time. Work a page does off its clock
 * (decoding a model, compiling shaders, starting WebGPU) then gets as long as it would with a person watching.
 */
const WARM_UP = 4;

// Runs in the page before its own scripts.
function installClock() {
  const real = {
    setTimeout: window.setTimeout.bind(window), raf: window.requestAnimationFrame.bind(window), Date: window.Date,
    now: performance.now.bind(performance),
  };
  const epoch = 1_798_156_800_000; // 2026-12-25 00:00 UTC, the same for every run
  let now = 0;
  let seq = 1;
  const timers = new Map();
  const frames = new Map();
  const failed = (e) => real.setTimeout(() => { throw e; }); // reported as an uncaught error, as the browser would
  let reads = 0; // of the clock, by the task that is running
  const call = (fn, ...args) => { reads = 0; try { fn(...args); } catch (e) { failed(e); } };

  // A page may draw again and again until some milliseconds have passed, to learn how fast the computer is, and on a
  // clock that stands still it would never stop. Once one task has gone on for 3 real seconds and read the clock 100 times,
  // each further read moves it 1 ms. A long task that only computes or compiles reads it far less often.
  let taskBegan = 0;
  const readClock = () => {
    if (!reads++) { taskBegan = real.now(); real.setTimeout(() => { reads = 0; }); }
    if (reads > 100 && real.now() - taskBegan > 3000) now++;
    return now;
  };

  class FakeDate extends real.Date {
    constructor(...a) { if (a.length) super(...a); else super(epoch + readClock()); }
    static now() { return Math.floor(epoch + readClock()); }
  }
  window.Date = new Proxy(FakeDate, { apply: () => new FakeDate().toString() });
  Object.defineProperty(performance, "now", { value: readClock, configurable: true });

  const later = (fn, ms, args, every) => {
    const id = seq++;
    const wait = Math.max(every ? 1 : 0, Number(ms) || 0);
    timers.set(id, { at: now + wait, every: every ? wait : 0, run: () => call(typeof fn === "function" ? fn : () => (0, eval)(String(fn)), ...args) });
    return id;
  };
  window.setTimeout = (fn, ms, ...args) => later(fn, ms, args, false);
  window.setInterval = (fn, ms, ...args) => later(fn, ms, args, true);
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id); };
  window.requestAnimationFrame = (fn) => { const id = seq++; frames.set(id, fn); return id; };
  window.cancelAnimationFrame = (id) => { frames.delete(id); };
  window.requestIdleCallback = (fn) => later(() => fn({ didTimeout: false, timeRemaining: () => 8 }), 1, [], false);
  window.cancelIdleCallback = window.clearTimeout;

  // The same numbers on every visit, so a page that scatters trees or enemies at random looks the same when it is
  // taken again (mulberry32).
  let seed = 0x5eed;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // A page that asks whether its shaders have compiled yet (three.js compileAsync) shows a loading screen until they
  // have, which took 14 s or under 1 s on one computer, depending on its shader cache. Asking for the link status waits
  // for the compiler, so by the page's clock they are ready at once. A page that did not turn the extension on still
  // gets null, as in a browser.
  const COMPLETION_STATUS = 0x91b1; // KHR_parallel_shader_compile
  for (const GL of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!GL) continue;
    const realParameter = GL.prototype.getProgramParameter;
    GL.prototype.getProgramParameter = function (program, name) {
      const answer = realParameter.call(this, program, name);
      if (name !== COMPLETION_STATUS || answer !== false) return answer;
      realParameter.call(this, program, this.LINK_STATUS);
      return true;
    };
  }

  // CSS animations and transitions, and element.animate(): held still and moved with the clock.
  // One that started since the last look has run on real time so far; it goes back to its beginning.
  const seen = new WeakMap();
  let looked = 0;
  const moveAnimations = () => {
    for (const a of document.getAnimations?.() ?? []) {
      if (!seen.has(a)) {
        if (a.playState !== "running") continue;
        const at = Number(a.currentTime) || 0;
        seen.set(a, { from: now, at: at <= real.now() - looked + 50 ? 0 : at });
        a.pause();
      }
      if (a.playState !== "paused") continue;
      const s = seen.get(a);
      const t = s.at + (now - s.from) * (a.playbackRate || 1);
      const end = a.effect?.getComputedTiming().endTime ?? Infinity;
      try { if (t >= end && end !== Infinity) a.finish(); else a.currentTime = t; } catch { /* scroll-driven, or gone */ }
    }
    looked = real.now();
  };

  const yieldTask = () => new Promise((done) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); done(); }; c.port2.postMessage(0); });
  const step = async (ms) => {
    const to = now + ms;
    for (let guard = 0; guard < 2000; guard++) {
      let id = null, t = null;
      for (const [k, x] of timers) if (x.at <= to && (!t || x.at < t.at)) { id = k; t = x; }
      if (!t) break;
      now = Math.max(now, t.at);
      if (t.every) t.at = now + t.every; else timers.delete(id);
      t.run();
      await null; // promises it settled run before the next timer, as in a browser
    }
    now = Math.max(now, to);
    moveAnimations();
    const due = [...frames.values()];
    frames.clear();
    for (const fn of due) call(fn, now);
    await yieldTask();
  };
  let n = 0;
  window.__stage = {
    /** Move the clock on by `count` frames. The browser gets to draw now and then, or its graphics queue fills up. */
    async run(count, frame) {
      for (let i = 0; i < count; i++) { await step(frame); if (++n % 8 === 0) await new Promise((r) => { real.raf(() => r()); real.setTimeout(r, 100); }); }
      return now;
    },
  };
}

/**
 * Open `url` with its clock at 0. Returns the page's driver:
 *   run(seconds)  move the page's time on
 *   time()        the page's time, in seconds, without what a waiting page added to it (installClock)
 *   errors        uncaught errors and console errors so far
 *   requests      files of the page's own server it asked for, and `missing` those that were not there
 */
export async function openStage(page, url) {
  const origin = new URL(url).origin;
  const errors = [];
  const requests = new Set();
  const missing = new Set();
  const loading = new Set();
  let time = 0;
  const note = (t) => { if (errors.length < 200) errors.push(t.replaceAll(origin, "").slice(0, 300)); };
  const own = (u) => u.startsWith(origin) && !u.endsWith("/favicon.ico");
  page.on("pageerror", (e) => note(String(e.message)));
  page.on("console", (m) => { if (m.type() === "error" && !m.location().url.endsWith("/favicon.ico")) note(m.text()); });
  page.on("request", (r) => { loading.add(r); if (own(r.url())) requests.add(decodeURIComponent(new URL(r.url()).pathname)); });
  for (const ev of ["requestfinished", "requestfailed"]) page.on(ev, (r) => loading.delete(r));
  page.on("response", (r) => { if (own(r.url()) && r.status() >= 400) missing.add(decodeURIComponent(new URL(r.url()).pathname)); });
  await page.addInitScript(installClock);
  await page.goto(url, { waitUntil: "load", timeout: 45_000 });

  // A stream that never ends (or a file that takes too long) holds the clock once, not at every step.
  const givenUp = new Set();
  const settle = async () => {
    if (![...loading].some((r) => !givenUp.has(r))) return;
    const end = Date.now() + LOAD_WAIT;
    let quiet = 0;
    while (quiet < 3 && Date.now() < end) { quiet = [...loading].some((r) => !givenUp.has(r)) ? 0 : quiet + 1; if (quiet < 3) await page.waitForTimeout(20); }
    for (const r of loading) if (quiet < 3) givenUp.add(r);
  };
  const opened = Date.now();
  const run = async (seconds) => {
    let left = Math.round((seconds * 1000) / FRAME);
    while (left > 0) {
      const n = Math.min(left, 15);
      await settle();
      await Promise.all(page.frames().map((f) => f.evaluate(([c, ms]) => window.__stage?.run(c, ms), [n, FRAME]).catch(() => {})));
      left -= n;
      time += (n * FRAME) / 1000;
      const ahead = time * 1000 - (Date.now() - opened);
      if (time <= WARM_UP && ahead > 0) await page.waitForTimeout(ahead);
    }
    await settle();
  };
  await settle();
  return { page, run, time: () => time, errors, requests, missing };
}

/** Take a scene through its timed frames, with no input. `onFrame({ i, label })` runs at each; the last ones are LOOP_TIMES. */
async function walkScene(stage, onFrame) {
  for (const [i, t] of [...SCENE_TIMES, ...LOOP_TIMES].entries()) {
    await stage.run(t - stage.time());
    await onFrame({ i, label: `${t}초` });
  }
  return {};
}

const START = [/시작|플레이|출격|출발|start|\bplay\b/i, /스테이지\s*1(?!\d)|1\s*스테이지|stage\s*1(?!\d)|^\s*1(?!\d)/i];
const AGAIN = [/다시|재시작|재도전|재출격|한\s*(번|판)\s*더|restart|retry|again/i];
const NOT_START = /다시|재시작|재도전|재출격|방법|설명|설정|음소거|소리|restart|setting|mute|how/i;

/** Click the first control on screen whose words match, with the mouse, as a player would. Returns its words, or null. */
async function clickControl(page, patterns, not = null) {
  const found = await page.evaluate(() => {
    const out = [];
    for (const e of document.querySelectorAll("button, a, [role=button], input[type=button], input[type=submit], [onclick], [tabindex], div, span, li, article")) {
      const words = (e.innerText || e.value || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ");
      if (!words || words.length > 80) continue;
      const native = e.matches("button, a, [role=button], input, [onclick], [tabindex]");
      if (e.disabled || e.getAttribute("aria-disabled") === "true" || (!native && getComputedStyle(e).cursor !== "pointer")) continue;
      const b = e.getBoundingClientRect();
      const x = b.left + b.width / 2, y = b.top + b.height / 2;
      const top = document.elementFromPoint(x, y);
      if (b.width < 8 || b.height < 8 || !top || !(e === top || e.contains(top))) continue;
      let seen = true;
      for (let p = e; p && seen; p = p.parentElement) seen = Number(getComputedStyle(p).opacity) > 0.1;
      if (seen) out.push({ words, x, y });
    }
    return out;
  }).catch(() => []);
  for (const p of patterns) {
    const c = found.find((x) => p.test(x.words) && !not?.test(x.words));
    if (c) { await page.mouse.click(c.x, c.y); return c.words.slice(0, 40); }
  }
  return null;
}

/**
 * Leave the start screen: press what says start (then the first stage, if one has to be chosen), at most three times.
 * With nothing to press, click the middle of the screen, then Enter and Space, which is how the rest begin.
 */
async function pressStart(page, wait) {
  const pressed = [];
  for (let i = 0; i < 3; i++) {
    const words = await clickControl(page, START, NOT_START);
    if (!words) break;
    pressed.push(words);
    await wait(0.7);
  }
  if (pressed.length) return pressed;
  await page.mouse.click(GAME_VIEWPORT.width / 2, GAME_VIEWPORT.height / 2);
  await wait(0.5);
  for (const key of ["Enter", "Space"]) { await page.keyboard.press(key); await wait(0.2); }
  return pressed;
}

/** The frames of a game, in order: the label under each. */
const GAME_FRAMES = [
  "처음 화면 (2초)", "시작을 누른 뒤", "→ 두 번", "← 두 번", "스페이스 0.25초 뒤", "↓ 0.25초 뒤",
  "W와 D를 누르고 1초", "마우스 왼쪽을 누르고 1초", "끌었다 놓고 1.5초", "손을 떼고 10초", "손을 떼고 40초", "다시 시작을 누르고 2초",
];

/** The same keys, clicks and drags for every game. `onFrame({ i, label })` runs at each frame of GAME_FRAMES. */
async function walkGame(stage, onFrame) {
  const { page, run } = stage;
  const { width, height } = GAME_VIEWPORT;
  let i = 0;
  const frame = async () => { await onFrame({ i, label: GAME_FRAMES[i] }); i++; };
  const hold = async (keys, seconds) => { for (const k of keys) await page.keyboard.down(k); await run(seconds); };
  const release = async (keys) => { for (const k of keys) await page.keyboard.up(k); };
  const tap = async (key) => { await hold([key], 0.1); await release([key]); await run(0.25); };

  await run(2); await frame();
  const start = await pressStart(page, run);
  await run(1); await frame();
  await tap("ArrowRight"); await tap("ArrowRight"); await frame();
  await tap("ArrowLeft"); await tap("ArrowLeft"); await frame();
  await hold(["Space"], 0.1); await release(["Space"]); await run(0.15); await frame();
  await run(0.5);
  await hold(["ArrowDown"], 0.25); await frame(); await release(["ArrowDown"]);
  await run(0.5);
  await hold(["KeyW", "KeyD"], 1); await frame(); await release(["KeyW", "KeyD"]);
  await page.mouse.move(width * 0.72, height * 0.33);
  await run(0.1);
  await page.mouse.down(); await run(1); await frame(); await page.mouse.up();
  await run(0.5);
  await page.mouse.move(width * 0.5, height * 0.62);
  await page.mouse.down(); await run(0.1);
  for (let k = 1; k <= 6; k++) { await page.mouse.move(width * (0.5 - 0.015 * k), height * (0.62 + 0.04 * k)); await run(0.08); }
  await page.mouse.up(); await run(1.5); await frame();
  await run(8.5); await frame();
  await run(30); await frame();
  const again = await clickControl(page, AGAIN); // null: no such control, so the R key
  if (!again) await page.keyboard.press("KeyR");
  await run(2); await frame();
  return { start, again };
}

/** Frames per second in real time, on a page opened without the clock above: a scene for one round, a game in play. */
export async function measureFps(page, url, medium) {
  await page.goto(url, { waitUntil: "load", timeout: 45_000 });
  await page.waitForTimeout(2500);
  const wait = (s) => page.waitForTimeout(s * 1000);
  if (medium === "games") await pressStart(page, wait);
  const seconds = medium === "games" ? 10 : 20;
  const measured = page.evaluate((ms) => new Promise((done) => {
    const at = [];
    const f = (t) => { at.push(t); if (t - at[0] < ms) requestAnimationFrame(f); else done(at); };
    requestAnimationFrame(f);
  }), seconds * 1000);
  if (medium === "games") for (let k = 0; k < 8; k++) { await page.keyboard.press(["ArrowLeft", "ArrowRight", "Space", "KeyD"][k % 4], { delay: 100 }); await wait(0.9); }
  const at = await measured;
  const gaps = at.slice(1).map((t, i) => t - at[i]).sort((a, b) => a - b);
  // The slowest whole second, since one heavy shot can hide in the average.
  let slowest = Infinity;
  for (let s = 0; s < seconds; s++) slowest = Math.min(slowest, at.filter((t) => t - at[0] >= s * 1000 && t - at[0] < (s + 1) * 1000).length);
  const gpu = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const e = gl?.getExtension("WEBGL_debug_renderer_info");
    return gl ? String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : null;
  });
  return { fps: Math.round((gaps.length / (at.at(-1) - at[0])) * 10_000) / 10, slowest, p95ms: Math.round(gaps[Math.floor(gaps.length * 0.95)] * 10) / 10, seconds, gpu };
}
