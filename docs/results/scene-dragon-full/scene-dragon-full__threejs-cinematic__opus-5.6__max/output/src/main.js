// Loads the set, warms it up behind the title card, then plays the film on a wall clock, for ever.
import * as THREE from 'three';
import { U } from './gl.js';
import { loadPack } from './pack.js';
import { Stage } from './stage.js';
import * as TL from './timeline.js';

// Picture quality, best first. Every shot plays at the best tier its machine can hold; the tier only ever changes on a cut,
// where nobody can see it (5 -> 1 is not a cut, so these two always share one).
// h: lines, taps: share of the blur samples, an: texture filtering, load: cost relative to the last tier, the rest drives the cloud march (see clouds.js)
export const TIERS = [
  { h: 1440, msaa: 4, taps: 1.0, steps: 108, light: 5, stepK: .011, stepMin: 2.2, warm: 5, hist: .90, an: 8, load: 7.8 },
  { h: 1080, msaa: 4, taps: 1.0, steps: 96, light: 5, stepK: .012, stepMin: 2.4, warm: 5, hist: .90, an: 8, load: 4.9 },
  { h: 1080, msaa: 2, taps: .7, steps: 72, light: 4, stepK: .016, stepMin: 3.2, warm: 4, hist: .92, an: 4, load: 3.8 },
  { h: 864, msaa: 2, taps: .6, steps: 60, light: 3, stepK: .020, stepMin: 4.0, warm: 4, hist: .93, an: 2, load: 2.6 },
  { h: 756, msaa: 2, taps: .55, steps: 54, light: 3, stepK: .023, stepMin: 4.6, warm: 3, hist: .93, an: 2, load: 2.1 },
  { h: 648, msaa: 2, taps: .5, steps: 48, light: 3, stepK: .026, stepMin: 5.5, warm: 3, hist: .94, an: 2, load: 1.7 },
  { h: 432, msaa: 0, taps: .4, steps: 38, light: 3, stepK: .034, stepMin: 7.5, warm: 2, hist: .94, an: 1, load: 1 },
];
const LOW = TIERS.length - 1, BUDGET = 13;                                         // ms per frame a tier may take in the test before it is accepted (60 fps = 16.7)
const HEAVY = [[2.5, 18.45], [6.9], [10.4], [14.4]], group = (shot) => (shot - 1) % 4;       // costly moments of shots 1 + 5, 2, 3 and 4
const frame = () => new Promise((r) => requestAnimationFrame(r));

export async function start(canvas) {
  const Q = new URLSearchParams(location.search), manual = Q.has('manual');
  const gl = canvas.getContext('webgl2', { alpha: false, depth: false, stencil: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) throw Object.assign(new Error('WebGL 2 with float targets is not available'), { code: 'webgl' });
  THREE.ColorManagement.enabled = false;                                           // every colour is already scene-linear; film.js is the only transform
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl }); renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1);
  let lost = false; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; window.sceneNote?.stop('lost'); });

  const assets = Object.fromEntries(await Promise.all(['dragon', 'peak', 'closeup'].map(async (n) => [n, await loadPack(new URL(`../assets/${n}.bin`, import.meta.url))])));
  await frame();
  const stage = new Stage(renderer, assets, { ...TIERS[LOW], shadow: 2048 });

  // ---------- size: 16:9, never more pixels than the window has or the tier allows ----------
  let tier = LOW; const pick = HEAVY.map(() => LOW), top = () => (lines() > 1110 ? 0 : 1), load = (k) => TIERS[k].load * (Math.min(TIERS[k].h, lines()) / TIERS[k].h) ** 1.7, lines = () => Math.max(270, Math.round(canvas.getBoundingClientRect().height * Math.min(devicePixelRatio || 1, 3)));
  const fit = (k = tier) => { tier = k; const h = +Q.get('h') || Math.min(TIERS[k].h, lines()), w = Math.round(h * 8 / 9) * 2; canvas.dataset.tier = k; if (stage.w === w && stage.h === h && stage.q.id === k) return; stage.quality({ ...TIERS[k], id: k }); renderer.setSize(w, h, false); stage.setSize(w, h); };
  fit(LOW); await stage.compile();

  // ---------- rehearsal: draw every shot once so that no cut waits for the driver, then find the best tier that fits the budget ----------
  const px = new Uint8Array(4), sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const cost = (T, n) => { stage.render(T); sync(); const t = performance.now(); for (let i = 1; i <= n; i++) stage.render(T + i / 60); sync(); return (performance.now() - t) / n; }, worst = (g, n) => Math.max(...HEAVY[g].map((T) => cost(T, n)));
  for (const T of HEAVY.flat()) { stage.render(T); sync(); if (!manual) await frame(); }
  if (Q.has('tier') || manual) { fit(Math.min(LOW, Math.max(0, +(Q.get('tier') ?? 1)))); pick.fill(tier); }
  else {
    // wake the graphics chip first: its clock only climbs under steady load, and a cold test would settle for far too little
    let i = 0, ms = 0; const t = performance.now(); do { const a = performance.now(); for (let j = 0; j < 4; j++) stage.render(6.4 + (i++ % 60) / 60); sync(); ms = (performance.now() - a) / 4; } while (ms < 60 && performance.now() - t < (ms < 4 ? 120 : 600));
    if (ms < 60) {                                                                 // (slower than that is no graphics chip at all)
      const mid = 4; fit(mid); worst(1, 6); const first = pick.map((_, g) => worst(g, 3)), at = pick.map((_, g) => Math.min(first[g], worst(g, 3))); await frame();       // measured in the middle, then up or down from there
      const plan = at.map((v) => { let k = top(); while (k < LOW && v * load(k) / load(mid) > BUDGET * 1.12) k++; return k; });
      for (let k = Math.min(...plan); k < LOW; k++) { if (!plan.includes(k)) continue; fit(k); worst(plan.indexOf(k), 2); plan.forEach((p, g) => { if (p === k) { if (worst(g, 5) <= BUDGET) pick[g] = k; else plan[g]++; } }); await frame(); }
    }
    fit(pick[0]);
  }
  if (lost) throw new Error('context lost while loading');

  if (manual) {                                                                    // ?manual: frame-exact stills for review, no playback
    window.__film = { U, TL, stage, fit, frame: (T) => stage.render(T), async at(T, n = 24, dt = 1 / 60, over = null) { stage.last = 0; for (let i = n; i >= 0; i--) stage.render(Math.max(TL.shotAt(T).t0, T - i * dt), over); return canvas.toDataURL('image/png'); } };
    window.__ready = true; return;
  }

  // ---------- playback ----------
  let t0 = null, prev = 0, last = 0, shot = 0, n = 0, sum = 0, base = 1e3, hid = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) hid = performance.now(); else if (hid && t0 !== null) { t0 += performance.now() - hid; prev = 0; hid = 0; n = sum = 0; } });      // a hidden tab pauses the film
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => fit(), 140); });
  // where the browser has a timer query, what a frame really costs the chip is sampled while the film runs
  const watch = gl.getExtension('EXT_disjoint_timer_query_webgl2'); let ask = null, spent = [];
  const draw = (T) => {
    if (ask && gl.getQueryParameter(ask.q, gl.QUERY_RESULT_AVAILABLE)) { if (ask.shot === shot && !gl.getParameter(watch.GPU_DISJOINT_EXT)) spent.push(gl.getQueryParameter(ask.q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(ask.q); ask = null; }
    const on = watch && !ask && n > 12; if (on) { ask = { q: gl.createQuery(), shot }; gl.beginQuery(watch.TIME_ELAPSED_EXT, ask.q); } stage.render(T); if (on) gl.endQuery(watch.TIME_ELAPSED_EXT);
  };
  // on every cut: a shot that stuttered plays a tier lower the next time round, one with room to spare a tier better
  const best = [...pick], calm = pick.map(() => 0), fell = pick.map(() => 0), fixed = Q.has('tier') || Q.has('h');
  const rate = (g, avg, ms) => {
    const up = tier - 1; canvas.dataset.ms = ms ? ms.toFixed(1) : ''; if (fixed) return;
    if (avg > Math.max(17.8, base * 1.07)) { calm[g] = 0; fell[g]++; pick[g] = Math.min(LOW, Math.max(pick[g], tier + (avg > 34 ? 2 : 1))); }
    else if (pick[g] === tier && up >= top() && fell[g] < 2 && (ms && !fell[g] ? ms * load(up) / load(tier) < BUDGET * .95 : tier > best[g] && ++calm[g] > 2)) { pick[g] = up; calm[g] = 0; }
  };
  const cut = (s, now, T) => {
    if (sum > 1500 && shot) rate(group(shot), sum / (n - 3), spent.sort((a, b) => a - b)[spent.length * .8 | 0]); if (!(shot === 5 && s === 1)) fit(pick[group(s)]);
    n = sum = 0; spent = []; shot = s; canvas.dispatchEvent(new CustomEvent('cut', { detail: { shot: s, film: T, clock: now } }));
  };
  await new Promise((done, fail) => {
    const tick = (now) => {
      if (lost) return; requestAnimationFrame(tick);
      if (t0 === null) { t0 = now; done(); }
      const dt = now - prev; if (prev && dt > 1500 && last < 400) t0 += dt; else if (prev && dt > 0) { base = Math.min(base, Math.max(dt, 4)); if (++n > 3) sum += dt; } last = prev ? dt : 0; prev = now;      // a sudden gap (sleep, a dialog) pauses the film too
      const T = Math.max(0, now - t0) / 1000 % TL.DUR, s = TL.shotAt(T).n; if (s !== shot) cut(s, now, T);
      try { draw(T); } catch (e) { lost = true; console.error(e); window.sceneNote?.stop('load'); fail(e); }
    };
    requestAnimationFrame(tick);
  });
}
