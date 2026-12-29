// Opens the page, loads the world, measures the machine, then runs the film against the wall clock.
import * as THREE from 'three';
import { Pass } from './core.js';
import { World } from './world.js';
import { stateAt, shotAt, LENGTH, CUTS } from './shots.js';

// goal: milliseconds one frame may cost; base: the share of a frame that does not shrink with the picture
const TIERS = {
  high: { goal: 12.5, base: 0.1, noise3: 96, tile: 1024, aniso: 8, skyW: 192, skyH: 128, skySteps: 28, shadow: 3072, shadowTaps: 14, lod: 0, summit: 0, peaks: 96, msaa: 4, cloudRes: 0.5, cloudSteps: 150, cloudRefine: 3, cloudNear: 0.34, lightSteps: 6, mistSteps: 26, ao: true, dof: true, dofTaps: 56, mb: true, mbTaps: 24, life: 1, max: 1440, scales: [1, 0.88, 0.76, 0.66, 0.56, 0.48] },
  mid: { goal: 28, base: 0.05, noise3: 64, tile: 1024, aniso: 4, skyW: 160, skyH: 96, skySteps: 22, shadow: 2048, shadowTaps: 8, lod: 0, summit: 0, peaks: 64, msaa: 4, cloudRes: 0.42, cloudSteps: 88, cloudRefine: 2, cloudNear: 0.52, lightSteps: 4, mistSteps: 14, ao: false, dof: true, dofTaps: 30, mb: true, mbTaps: 12, life: 0.8, max: 1080, scales: [1, 0.92, 0.84, 0.76, 0.68, 0.6, 0.52, 0.44, 0.38] },
  low: { goal: 110, base: 0.5, noise3: 32, tile: 512, aniso: 2, skyW: 96, skyH: 64, skySteps: 14, shadow: 1024, shadowTaps: 4, lod: 1, summit: 2, peaks: 36, msaa: 0, aa: true, out: 1.3, cloudRes: 0.36, cloudSteps: 52, cloudRefine: 2, cloudNear: 0.72, lightSteps: 3, mistSteps: 7, ao: false, dof: true, dofTaps: 14, mb: false, mbTaps: 6, life: 0.45, max: 720, scales: [0.9, 0.8, 0.7, 0.62, 0.55, 0.48, 0.42, 0.36, 0.3] },
};
const qs = new URLSearchParams(location.search), $ = (id) => document.getElementById(id);
const canvas = $('film'), stage = $('stage'), veil = $('veil'), bar = $('bar'), note = $('note');
const wait = (ms = 0) => new Promise((ok) => setTimeout(ok, ms));
const progress = async (v) => { bar.style.transform = `scaleX(${v})`; await wait(); };
const say = (...a) => { if (qs.has('stats')) console.log(...a); };
function fail(a, b) { note.innerHTML = ''; for (const t of [a, b]) { const p = document.createElement('p'); p.textContent = t; note.append(p); } veil.classList.add('stop'); }

function gpuClass(gl) {
  const e = gl.getExtension('WEBGL_debug_renderer_info'), n = String(e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).toLowerCase();
  if (/swiftshader|llvmpipe|softpipe|basic render|software/.test(n)) return 'low';
  if (/intel(?!.*arc\(tm\) [ab]\d)|mali|adreno|powervr|apple gpu|apple a\d|radeon\(tm\) graphics|vega \d+ graphics/.test(n) || matchMedia('(pointer: coarse)').matches) return 'mid';
  return 'high';
}

async function main() {
  let r; try { r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', depth: false, stencil: false, alpha: false }); } catch { r = null; }
  if (!r) return fail('이 장면은 WebGL 2가 있어야 볼 수 있습니다.', '최신 크롬, 엣지, 사파리, 파이어폭스에서 하드웨어 가속을 켜고 다시 열어 주세요.');
  r.autoClear = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(1);
  const gl = r.getContext(), hold = qs.has('hold'), q = {}; let tier = TIERS[qs.get('q')] ? qs.get('q') : gpuClass(gl); Object.assign(q, TIERS[tier]);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setTimeout(() => location.reload(), 800); });

  const world = new World(r, q); await world.load(async (v) => progress(v * 0.8));

  // picture size: 16:9, as many pixels as the stage shows, within reason. Every shot has its own step down from there,
  // and the size only ever changes on a cut, where nobody can see it.
  const step = CUTS.slice(1).map(() => 0); let W = 0, H = 0;
  const fit = (shot, force) => {
    const css = stage.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2), h = hold ? innerHeight : Math.min(Math.max(css.height * dpr, 270), q.max), oh = Math.round(h / 2) * 2, ow = Math.round((oh * 16) / 9 / 2) * 2, k = hold ? +(qs.get('s') ?? 1) : q.scales[step[shot]], w2 = Math.round((ow * k) / 4) * 4, h2 = Math.round((oh * k) / 4) * 4;
    const z = q.out ? Math.min(1, k * q.out) : 1, cw = Math.round((ow * z) / 2) * 2, ch = Math.round((oh * z) / 2) * 2; // without a graphics card even the last pass is dear
    if (canvas.width !== cw || canvas.height !== ch) r.setSize(cw, ch, false);
    if (force || w2 !== W || h2 !== H) { W = w2; H = h2; world.size(W, H); q.sharp = k < 0.95 ? 0.32 : 0; }
  };
  fit(0, true);

  // compile everything the six shots need before the curtain goes up
  const box = new THREE.Scene(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); for (const m of [...Pass.all, ...world.programs()]) box.add(new THREE.Mesh(g, m));
  const compile = () => r.compileAsync(box, world.dummy); await compile(); await progress(0.9);
  const px = new Uint8Array(4), sync = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const cost = (T) => { const t = performance.now(); world.draw({ ...stateAt(T, 1 / 24, { fresh: true }), reset: true }); r.setRenderTarget(null); sync(); return performance.now() - t; };

  let pace = 0;
  if (!hold) {
    // what does this machine manage? One heavy moment of every shot, at a middling size on slow machines
    const at = [2.0, 7.0, 9.8, 13.1, 15.2, 16.6], s0 = tier === 'low' ? 5 : 0; let c;
    const probe = async () => { const c = []; for (const T of at) { c.push(cost(T)); await wait(); } return c; };
    const measure = async () => { step.fill(s0); fit(0, true); await probe(); c = await probe(); if (tier !== 'low') { const e = await probe(); c = c.map((v, i) => Math.min(v, e[i])); } }; // the first round only warms up
    // in software the eye may take longer: it hardly moves, so sharpness counts for more than pace
    const pick = (ms) => c.map((v, s) => { const goal = tier === 'low' && s === 1 ? ms * 1.35 : ms, a = v * q.base, b = (v - a) / q.scales[s0] ** 2; let i = 0; while (i < q.scales.length - 1 && a + b * q.scales[i] ** 2 > goal) i++; return i; });
    await measure(); await progress(0.95);
    // the name of a graphics card says little. A full-size picture from cheaper shaders beats a small one from dear ones
    const other = tier === 'high' && Math.max(...pick(q.goal)) > 1 ? 'mid' : tier === 'mid' && Math.max(...c) < 6.5 && !matchMedia('(pointer: coarse)').matches ? 'high' : null;
    if (other) { say('tier', tier, '->', other, 'cost', c.map((v) => v.toFixed(1)).join(' ')); tier = other; world.retune(TIERS[tier]); await compile(); await measure(); }
    await progress(0.98);
    const smooth = pick(14.5); if (tier === 'mid' && Math.max(...smooth) > 2) pace = 1000 / 30 - 5; // steady 30 beats a stumbling 45
    (tier === 'mid' && !pace ? smooth : pick(q.goal)).forEach((v, i) => { step[i] = v; }); fit(0);
    say('tier', tier, 'pace', pace ? 30 : 'free', 'cost', c.map((v) => v.toFixed(1)).join(' '), 'scale', step.map((i) => q.scales[i]).join(' '));
  } else for (const T of [2, 6.9, 9.4, 13, 15.4, 18]) cost(T);
  await progress(1);

  if (hold) {
    window.__film = { ready: true, world, stateAt, r,
      still(T, dt = 1 / 24, o = {}) { const s = stateAt(T, dt, { fresh: true }); if (!o.fade) s.look.fade = 0; world.draw({ ...s, ...o, look: { ...s.look, ...o.look }, reset: true, settle: o.settle ?? 10 }); },
      seq(T, dt, first, look) { const s = stateAt(T, dt, { fresh: true }); world.draw({ ...s, look: { ...s.look, ...look }, reset: first, settle: first ? 10 : 1 }); },
      cost };
    veil.remove(); return;
  }

  // ---- the projector
  let start = 0, prev = -1, shot = -1, n = 0, sum = 0, resized = false; const limit = tier === 'high' ? 21 : tier === 'mid' ? 38 : 170;
  new ResizeObserver(() => { resized = true; }).observe(stage);
  const frame = (now) => {
    requestAnimationFrame(frame);
    if (prev < 0) { start = now; prev = now - 16; }
    const gap = now - prev; if (gap < pace && now > start) return;
    if (gap > 1000) start += gap - 16; // the tab was asleep: hold the film, do not skip it
    const T = ((now - start) / 1000) % LENGTH, i = shotAt(T), cut = i !== shot, dt = Math.min(Math.max(gap / 1000, 1 / 240), 0.1); prev = now;
    if (cut) {
      if (n > 8) { const avg = sum / n; if (avg > limit && step[shot] < q.scales.length - 1) step[shot]++; say('shot', shot, 'avg', avg.toFixed(1), 'ms', `${W}x${H}`); }
      n = sum = 0; shot = i;
    } else if (gap < 1000) { sum += gap; n++; }
    if (cut || resized) { resized = false; fit(i); }
    world.draw({ ...stateAt(T, dt, { fresh: cut }), reset: cut || gap > 250, settle: cut ? 3 : 1 });
    if (!veil.dataset.gone) { veil.dataset.gone = 1; veil.classList.add('gone'); setTimeout(() => veil.remove(), 900); }
  };
  requestAnimationFrame(frame);
}
main().catch((e) => { console.error(e); fail('장면을 불러오지 못했습니다.', '네트워크 연결을 확인하고 새로고침해 주세요.'); });
