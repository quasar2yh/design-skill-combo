// 시동, 16:9 무대, 필름 시계, 셰이더 예열, 해상도 조절
import * as THREE from 'three';
import { makeFilm } from './film.js';
import { DUR, DISSOLVE, shotAt } from './timeline.js';

const canvas = document.getElementById('film');
const q = new URLSearchParams(location.search), num = (k, d) => (q.has(k) ? parseFloat(q.get(k)) : d);

const context = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
if (!context) { document.getElementById('note').hidden = false; throw new Error('WebGL 2 를 쓸 수 없습니다'); }
const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: false, alpha: false, depth: false, stencil: false });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;      // 물감 값을 그대로 내보낸다
renderer.autoClear = false;
renderer.setClearColor(0x000000, 0);
const gl = context;
renderer.debug.checkShaderErrors = q.has('debug');
const film = makeFilm(renderer);

// ---- 해상도 조절: 화면이 60fps 를 놓치는 숏이 있으면 장면 해상도만 조금 낮춘다. 바꾸는 때는 컷뿐이라 눈에 띄지 않는다 ----
const info = gl.getExtension('WEBGL_debug_renderer_info'), gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
const soft = /swiftshader|llvmpipe|basic render|software/i.test(gpu), small = /intel|uhd|iris|mali|adreno|powervr|radeon(\(tm\))? (graphics|vega|\d{3}m)/i.test(gpu), tune = !q.has('q') && !soft;
const tq = gl.getExtension('EXT_disjoint_timer_query_webgl2'), pend = [];
const aa = num('aa', soft ? 0 : 4);                            // 소프트웨어 렌더러에서는 계단 지우기를 먹선에 맡긴다
let scale = num('q', small ? 0.8 : 1), roof = 1, busy = 0, peak = 0, before = 0, missed = false;      // busy: GPU 가 한 장에 쓴 ms (이동 평균)

function fit() {
  const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  const top = num('h', 1080), h = Math.max(180, Math.min(Math.round(r.height * dpr), top)), w = Math.round(h * 16 / 9);   // ?h=1440 처럼 주면 더 촘촘하게 그린다
  if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false);
  const sh = soft ? h * scale : Math.min(Math.max(1080, top) * scale, h * 1.5);            // 화면이 작으면 장면을 더 크게 그려 줄인다: 먹선이 고와진다
  film.resize(Math.round(sh * 8 / 9) * 2, Math.round(sh / 2) * 2, aa);
}
const setScale = (s) => { s = Math.min(roof, Math.max(0.5, Math.round(s * 20) / 20)); if (s !== scale) { scale = s; fit(); } };
// avg: 이 숏에서 프레임 사이 평균 ms, late: 한 박자 늦은 프레임의 비율
function judge(avg, loopEnd, late = 0) {
  const gpuBound = tq ? busy > 11.5 : true; peak = Math.max(peak, busy);
  if ((avg > 17.5 || late > 0.025) && gpuBound) {
    if (before && avg > before * 0.97 && avg > 17.5) { roof = 1; tuneOff = true; return setScale(before2); }   // 낮춰도 나아지지 않으면 화면 주사율 탓이다
    missed = true; before = tq ? 0 : avg; before2 = scale; roof = Math.max(0.5, scale - 0.05); setScale(scale * Math.max(0.75, Math.min(1, 0.97 * Math.sqrt(16.7 / avg))));
  } else before = 0;
  if (loopEnd) { if (!missed && scale < roof && (!tq || peak < 13)) setScale(scale + 0.05); missed = false; peak = 0; }   // 한 바퀴 내내 여유가 있을 때만 올린다
}
let before2 = scale, tuneOff = false;
function draw(T) {
  while (pend.length && gl.getQueryParameter(pend[0], gl.QUERY_RESULT_AVAILABLE)) { const p = pend.shift(), ms = gl.getQueryParameter(p, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(p); if (!gl.getParameter(tq.GPU_DISJOINT_EXT) && ms > 0.05) busy += (ms - busy) * 0.1; }
  const p = tq && pend.length < 4 ? gl.createQuery() : null;
  if (p) gl.beginQuery(tq.TIME_ELAPSED_EXT, p);
  film.render(T, small || soft || scale < 1);
  if (p) { gl.endQuery(tq.TIME_ELAPSED_EXT); pend.push(p); }
}

// ---- 필름 시계 ----
const HOLD = 5 - DISSOLVE - 0.05;                             // 새 떼 계산이나 예열이 늦으면 첫 숏의 끝에서 기다린다
let t0 = null, last = 0, shot = 1, frozen = q.has('t') ? num('t', 0) : null, ready = false, soon = null, later = null, sum = 0, seen = 0, tardy = 0, cut = 0;

function loop(now) {
  requestAnimationFrame(loop);
  if (frozen !== null) return;
  const d = now - last; last = now;
  t0 ??= now;
  if ((!soon || soon.length) && now - t0 > HOLD * 1000) t0 = now - HOLD * 1000;
  const T = ((now - t0) / 1000) % DUR, n = shotAt(T).n;
  if (ready && ++cut > 8 && d < 120) { seen++; sum += d; if (d > 22) tardy++; }    // 컷 바로 뒤의 몇 장은 세지 않는다
  if (n !== shot) {
    if (tune && !tuneOff && seen > 40) judge(sum / seen, n < shot, tardy / seen);
    shot = n; sum = seen = tardy = cut = 0;
  } else if (tune && !tuneOff && seen === 24 && sum / seen > 27) { judge(sum / seen, false); sum = seen = tardy = 0; }   // 눈에 띄게 느릴 때만 컷을 기다리지 않는다
  draw(T);
  if (soon && !ready) { const step = soon.shift() ?? later.shift(); if (step) step(); else window.film.ready = ready = true; }
}

// ---- 시동: 첫 숏부터 상영하면서, 나머지 숏의 셰이더와 새 떼를 뒤에서 준비한다 ----
async function boot() {
  fit(); addEventListener('resize', fit);
  const [first, rest] = film.compile();
  await first;
  if (frozen !== null) { await film.ready; window.film.ready = true; film.render(frozen); return; }
  requestAnimationFrame(loop);
  await Promise.all([rest, film.ready]);
  [soon, later] = soft ? [[], []] : film.warm();
}
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setTimeout(() => location.reload(), 400); });

// 점검용 손잡이: 콘솔에서 film.seek(12.3), film.play()
window.film = {
  seek(T) { frozen = T; film.render(T); },
  play(T = 0) { frozen = null; t0 = performance.now() - T * 1000; requestAnimationFrame(loop); },
  get time() { return frozen ?? (t0 === null ? 0 : ((last - t0) / 1000) % DUR); },
  get state() { return { gpu, scale, size: film.P.w + 'x' + film.P.h, gpuMs: +busy.toFixed(1), ready, t0 }; },
  shotAt, renderer, film, ready: false,
};
boot();
