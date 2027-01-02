// 신전 — 20초 원테이크. 재생, 화면 배치, 화질 자동 조정
import * as THREE from 'three';
import * as L from './layout.js';
import * as TL from './timeline.js';
import { U, makeNoiseTexture } from './core.js';
import { makeGobo, makeShaftMask } from './bake.js';
import { Post } from './post.js';
import { buildCorridor } from './corridor.js';
import { buildJungle } from './jungle.js';
import { buildHall } from './hall.js';
import { LENS, pollen, sparks, doorDust } from './motes.js';

const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), stage = $('stage'), STILL = Q.has('t');
const say = m => { $('msg').textContent = m; };
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: STILL }); }
catch (e) { say('이 브라우저에서는 WebGL 2를 사용할 수 없어 장면을 재생할 수 없습니다.'); throw e; }
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = false; renderer.info.autoReset = false; renderer.setClearColor(0x000000, 1); renderer.setPixelRatio(1);
renderer.debug.checkShaderErrors = Q.has('dbg');
$('c').addEventListener('webglcontextlost', e => { e.preventDefault(); renderer.setAnimationLoop(null); stage.classList.remove('on'); say('그래픽 장치가 초기화되었습니다. 페이지를 새로고침해 주세요.'); });

const load = (u, srgb) => new Promise((ok, no) => new THREE.TextureLoader().load(u, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; ok(t); }, undefined, () => no(new Error('텍스처를 불러오지 못했습니다: ' + u))));
const breathe = () => new Promise(r => setTimeout(r, 0));                     // lets the loader repaint between heavy steps
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 60), C = {}, parts = [], V3 = new THREE.Vector3(), FW = new THREE.Vector3();
let post, hall, out = [1920, 1080];
const q = { scale: 1, msaa: 4, steps: 20 };                                  // what the machine can afford
const depthOf = (x, y, z) => V3.set(x, y, z).sub(cam.position).dot(FW);

// ---- state of the whole film at time T. Nothing here remembers the previous frame ------------------------
let prevS = 0;
function update(T) {
  U.uT.value = T; TL.camera(T, C); const fh = TL.hfov(T), fv = TL.hToV(fh), S = TL.doorS(T);
  cam.position.set(C.x, C.y, -C.s); cam.up.set(Math.sin(C.roll), Math.cos(C.roll), 0); cam.lookAt(C.lx, C.ly, -C.ls); cam.fov = fv / L.RAD; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); cam.getWorldDirection(FW);
  U.uCam.value.copy(cam.position); U.uJ.value = 1 - TL.ss(4.6, 5.6, T);
  for (const p of parts) p.update(T, cam.position);
  const c = post.c; c.uFog.value = 0.024; c.uDust.value = 0.0022 * TL.ss(4, 5, T) * TL.lerp(1, 0.66, TL.ss(6, 7.5, T) * (1 - TL.ss(11.4, 12.6, T))) * TL.lerp(1, 0.24, TL.ss(15.2, 16.6, T)); c.uHall.value = TL.ss(10.9, 11.6, T) * TL.lerp(0.30, 1, TL.ss(12.4, 13.3, T)); c.uShVol.value = TL.lerp(0.030, 0.0036, TL.ss(14.6, 16.3, T)); U.uHush.value = TL.lerp(1, 0.40, TL.ss(14.9, 16.4, T)); c.uSteps.value = q.steps;
  // where the focus puller stands: the face of the gold, the wall behind it, the door
  const N = hall.treasure.normal, [mx, ms] = L.pol(L.HALL_R, L.MURAL_A), dT = depthOf(N.x * 0.035, L.TREASURE_Y, -S - L.HALL_C + N.z * 0.035), dM = depthOf(mx, L.TREASURE_Y + 0.3, -S - ms), foc = TL.focus(T, dT, dM, S - C.s, L.ENT_S + 0.2 - C.s), f = TL.hToMm(fh), zf = Math.max(foc.dist * 1000, f * 2);
  LENS.value.set(f * f / (foc.N * (zf - f)) / 36 * 0.5, foc.dist, post.h || 1080);
  const F = post.mFin.uniforms; F.uWhite.value = Q.has('nowhite') || (first && T < 1) ? 0 : TL.white(T); F.uExp.value = TL.expo(T); F.uVig.value = 0.34 + 0.34 * TL.squeeze(T); F.uFr.value = Math.floor(T * 24) % 97;
  const s = { scene, camera: cam, fovV: fv, fmm: f, focus: foc, shutter: 0, rail: [T > 7 ? -(S - 0.66) : -1e3, S - prevS], S }; prevS = S; return s;
}
function draw(T, shutter = 0) { const s = update(T); s.shutter = shutter; renderer.info.reset(); post.render(s, null); return renderer.info.render; }

// ---- picture size: 16:9 stage, render size follows the machine -------------------------------------------
function layout() {
  const W = Math.min(innerWidth, innerHeight * 16 / 9), dpr = Math.min(devicePixelRatio || 1, 2); stage.style.width = W + 'px'; stage.style.height = W * 9 / 16 + 'px'; stage.style.fontSize = W / 120 + 'px';
  const w = Math.max(320, Math.round(Math.min(W * dpr, q.cap || 1920) / 2) * 2), h = Math.round(w * 9 / 32) * 2; out = [w, h]; if ($('c').width !== w || $('c').height !== h) renderer.setSize(w, h, false); fit();
}
function fit() { if (!post) return; post.resize(out[0] * q.scale, out[1] * q.scale, out[0], out[1], q.msaa); post.mFin.uniforms.uSharp.value = 0.55 * Math.min(1, Math.max(0, 1 - q.scale) * 2.2); }

// ---- how fast is this GPU? Draw the heaviest second of the film and wait for it ---------------------------
function bench(n) { const gl = renderer.getContext(), px = new Uint8Array(4), t = performance.now(); for (let i = 0; i < n; i++) draw(11.2 + i * 0.017, 1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - t) / n; }
function plain(scale) { q.scale = scale; q.msaa = 0; q.steps = 10; post.c.uAO.value = 0; layout(); }
function software() { // a small, plain picture first: without a GPU it takes ages, and then 60 fps is out of reach whatever we do. Keep the picture readable and start at once
  plain(0.3); bench(1); const ms = bench(1); if (ms > 45) { plain(0.5); q.soft = true; q.ms = ms; return true; }
  q.scale = 1; q.msaa = 4; q.steps = 20; post.c.uAO.value = 1; layout(); return false;
}
function choose() {
  const want = 12.2; let ms = bench(3); if (ms < 300) ms = Math.min(bench(5), bench(5)); q.ms = ms;
  if (ms > want) { // pixels first, samples second
    let k = Math.sqrt((want - 1) / (ms - 1)); if (k < 0.80) { q.msaa = 2; k *= 1.07; } if (k < 0.42) { k *= 1.15; plain(1); } q.scale = Math.max(0.30, Math.min(1, k));
  } else { const room = (want - 1) / Math.max(ms - 0.5, 0.5); q.cap = Math.min(2560, Math.round(1920 * Math.sqrt(Math.min(room * 0.8, 4)))); if (q.cap < 2000) q.cap = 1920; }
  layout();
}

// ---- playback --------------------------------------------------------------------------------------------
let clock = 0, last = 0, first = true, paused = false, sm = 1 / 60, slow = 0, frames = 0, tick = 0, fps = 60, gpu = 0;
const timer = () => { // GPU time of one frame now and then, where the browser lets us
  const gl = renderer.getContext(), X = gl.getExtension('EXT_disjoint_timer_query_webgl2'); let cur = null, busy = null; if (!X) return { ok: false, begin() {}, end() {} };
  return { ok: true, begin() { if (busy) { if (gl.getQueryParameter(busy, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(X.GPU_DISJOINT_EXT)) gpu = gl.getQueryParameter(busy, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(busy); busy = null; } return; } cur = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, cur); }, end() { if (cur) { gl.endQuery(X.TIME_ELAPSED_EXT); busy = cur; cur = null; } } };
};
let clockGpu, peak = 0;
function preroll(now) { // the clock starts once the picture runs evenly
  const raw = now - last; last = now; preroll.t += raw; preroll.ok = raw > 0 && raw < 24 ? preroll.ok + 1 : 0; draw(0, 0); if (preroll.ok < 6 && preroll.t < 700 && !q.soft) return;
  frame.T = 0; tick = now; renderer.setAnimationLoop(frame); stage.classList.add('on'); setTimeout(() => $('load')?.remove(), 1600); document.body.dataset.playing = '1';
}
preroll.t = preroll.ok = 0;
function frame(now) {
  const raw = Math.max(0, (now - last) / 1000); last = now; const dt = Math.min(raw, sm > 0.08 ? 0.5 : 0.1); sm += (Math.min(raw, 0.5) - sm) * 0.06; if (!paused) clock += dt;
  let T = clock % TL.DURATION; if (clock >= TL.DURATION && first) first = false; const wrapped = T < frame.T; if (wrapped || Math.abs(T - frame.T) > 0.3) post.haveprev = false; frame.T = T;
  clockGpu.begin(); draw(T, paused ? 0 : Math.min(1.6, (1 / 48) / Math.max(sm, 1 / 240))); clockGpu.end(); peak = Math.max(peak, gpu);
  // too slow for a while: give up some pixels. Gentle corrections wait for the white of the seam
  if (clock > 1.5 && sm > 1 / 50 && (!clockGpu.ok || gpu > 13)) slow += raw; else slow = Math.max(0, slow - raw * 2);
  if (slow > 1.2 && q.scale > 0.34 && !q.soft) { q.scale = Math.max(0.33, q.scale * (sm > 1 / 30 ? 0.72 : 0.86)); if (q.scale < 0.7) q.msaa = Math.min(q.msaa, 2); slow = -0.5; fit(); }
  if (wrapped && !paused) { if (gpu > 0 && peak < 8.5 && q.scale < 1) { q.scale = Math.min(1, q.scale * 1.12); fit(); } peak = 0; }
  frames++; if (now - tick > 500) { fps = frames * 1000 / (now - tick); frames = 0; tick = now; } if (hud) info(T);
}

// ---- storyboard read-out for the crew (H) -----------------------------------------------------------------
let hud = Q.has('hud'); const BEATS = [[0, '밀림'], [4, '횃불 복도'], [8, '돌리 줌'], [12, '원형 홀'], [16, '보물']];
function doorPct(T) { const S = TL.doorS(T), h = TL.camera(T, {}); return 100 * L.DOOR_H / (2 * (S - h.s) * Math.tan(TL.hToV(TL.hfov(T)) / 2)); }
function info(T) {
  const b = BEATS.filter(x => T >= x[0]).pop()[1], fh = TL.hfov(T), c = TL.camera(T, {}), d = doorPct(T);
  $('hud').textContent = `${T.toFixed(2).padStart(5, '0')}초  ${b}\n렌즈 ${TL.hToMm(fh).toFixed(0)}mm · 수평 화각 ${(fh / L.RAD).toFixed(1)}°\n카메라 좌우 ${c.x.toFixed(2)} · 높이 ${c.y.toFixed(2)} · 전진 ${c.s.toFixed(2)}m\n돌문 크기 ${T < 12.2 && T > 4 ? '화면 높이의 ' + d.toFixed(1) + '%' : '—'}\n${fps.toFixed(0)}fps · ${post.w}×${post.h}`;
}
function showHud(v) { hud = v; $('hud').hidden = !v; }
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
  if (k === 'h') showHud(!hud); else if (k === ' ') { paused = !paused; e.preventDefault(); } else if (k === 'arrowright' || k === 'arrowleft') { const d = (k === 'arrowright' ? 1 : -1) * (e.shiftKey ? 1 / 24 : 0.5); clock = Math.max(0, clock + d); e.preventDefault(); } else if (k === 'r') clock = 0; else if (k === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
});
addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(layout, 120); });
document.addEventListener('visibilitychange', () => { last = performance.now(); slow = 0; });

async function boot() {
  const B = './assets/tex/';
  const [a, n, m, moss, bark, barkN, ground, groundN] = await Promise.all([load(B + 'stone_a.webp', 1), load(B + 'stone_n.jpg'), load(B + 'stone_mix.jpg'), load(B + 'moss.webp', 1), load(B + 'bark.webp', 1), load(B + 'bark_n.jpg'), load(B + 'ground.webp', 1), load(B + 'ground_n.jpg')]);
  U.uStA.value = a; U.uStN.value = n; U.uStM.value = m; U.uMoss.value = moss; U.uNoise.value = makeNoiseTexture(); U.uGobo.value = makeGobo(renderer); U.uShMask.value = makeShaftMask(); await breathe();
  const cor = buildCorridor(renderer); scene.add(cor.group); await breathe();
  const jun = buildJungle(renderer, { bark, barkN, ground, groundN }, cor.wallRel, cor.doorRel); scene.add(jun.group); await breathe();
  hall = buildHall(renderer, { bark, barkN }); scene.add(hall.group); parts.push(cor, jun, hall);
  jun.group.add(pollen()); cor.group.add(sparks(Array.from({ length: L.N_COR }, (_, k) => { const [x, y, s] = TL.torchPos(k); return [x, k === L.SKIP ? -50 : y + 0.12, -s, TL.corridorCues[k], 1]; }), 12, U.uClip)); cor.set.add(doorDust()); await breathe();
  post = new Post(renderer); if (Q.has('scale')) q.scale = +Q.get('scale'); if (Q.has('msaa')) q.msaa = +Q.get('msaa'); layout(); first = !STILL;
  scene.traverse(o => { if (o.parent === scene) o.visible = true; }); await renderer.compileAsync(scene, cam); jun.bakeShadow(); await breathe();
  update(17.4); hall.treasure.capture(scene, TL.doorS(17.4)); await breathe();
  // every set is drawn once before the film starts, so nothing has to be uploaded in the middle of the take
  if (!STILL) { const tour = async () => { for (const t of [0.5, 2.6, 4.4, 6.5, 9.5, 11, 11.7, 12.6, 13.2, 14, 15.4, 17.3, 19.2]) { draw(t - 0.02, 1); draw(t, 1); await breathe(); } }; if (Q.has('scale') || !software()) { await tour(); if (!Q.has('scale')) choose(); await tour(); renderer.getContext().finish(); } }
  clockGpu = timer();
}

const perf = async (T, n = 12) => { // GPU milliseconds per pass, from timer queries (used by the test tools)
  const gl = renderer.getContext(), X = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!X) return null; const acc = {}, wait = () => new Promise(r => setTimeout(r, 4));
  for (let k = 0; k < n; k++) { const qs = []; let u = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, u); const s = update(T + k * 0.0167); s.shutter = 1; s.mark = name => { gl.endQuery(X.TIME_ELAPSED_EXT); qs.push([name, u]); u = gl.createQuery(); gl.beginQuery(X.TIME_ELAPSED_EXT, u); }; post.render(s, null); gl.endQuery(X.TIME_ELAPSED_EXT);
    for (const [name, x] of qs) { let t = 0; while (!gl.getQueryParameter(x, gl.QUERY_RESULT_AVAILABLE) && t++ < 2000) await wait(); const ms = gl.getQueryParameter(x, gl.QUERY_RESULT) / 1e6; if (k > 2) (acc[name] ||= []).push(ms); gl.deleteQuery(x); } }
  const o = {}; let sum = 0; for (const k in acc) { const a = acc[k].sort((x, y) => x - y), m = a[a.length >> 1]; o[k] = +m.toFixed(2); sum += m; } o.total = +sum.toFixed(2); return o; };

boot().then(() => {
  window.__temple = { perf, q, TL, L, U, post, scene, cam, doorPct, state: () => ({ T: clock % 20, clock, fps, gpu, scale: q.scale, msaa: q.msaa, w: post.w, h: post.h, out, ms: q.ms }), play(t) { clock = t; paused = false; },
    seek(T, back = 0, sh = 1.25) { post.haveprev = false; if (back) { draw(T - back, 0); } const i = draw(T, back ? sh : 0); renderer.getContext().finish(); return { calls: i.calls, tris: i.triangles }; } };
  if (hud) showHud(true);
  if (STILL) { draw(+Q.get('t')); stage.classList.add('on', 'still'); }
  else { last = performance.now(); renderer.setAnimationLoop(preroll); }
  document.body.dataset.ready = '1';
}).catch(e => { console.error(e); say(e.message || '장면을 준비하지 못했습니다.'); });
