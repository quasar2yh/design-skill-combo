// 칠월 칠석, 은하수에 놓인 다리 — 무대를 세우고 20초를 되풀이한다
import { WebGLRenderer, Scene, PerspectiveCamera, Color, Vector3 } from 'three';
import { U, initPaint } from './core/paint.js';
import { createPost } from './core/post.js';
import { createSky } from './world/sky.js';
import { createRiver, riverCenter, riverHalf, RIVER_Y } from './world/river.js';
import { createClouds } from './world/clouds.js';
import { createMountains } from './world/mountains.js';
import { createBanks } from './world/banks.js';
import { createDrift } from './world/drift.js';
import { createTitle } from './world/title.js';
import { createGlint } from './world/glint.js';
import { createBirds, WAVE } from './actors/birds.js';
import { createJiknyeo } from './actors/jiknyeo.js';
import { createGyeonu } from './actors/gyeonu.js';
import { storyAt, LOOP } from './story.js';
import { rng, clamp } from './core/util.js';

const stage = document.getElementById('stage');

function cloudSpecs() {
  const r = rng(99), out = [];
  const kind = () => Math.floor(r() * 6);
  const hue = (x) => clamp(r.gauss() * 0.45 + x * 0.012, -1, 1);                 // 동쪽은 비췻빛, 서쪽은 연보랏빛이 도는 오색구름
  // 강을 따라 먼 데까지
  for (let i = 0; i < 84; i++) {
    const z = -9 - Math.pow(r(), 1.4) * 165, s = r() < 0.5 ? -1 : 1;
    const off = riverHalf(z) * 1.04 + Math.pow(r(), 1.3) * (22 - z * 0.45);
    out.push({ x: riverCenter(z) + s * off, y: RIVER_Y - 0.3 + r() * 0.7, z, w: r.range(9, 17) * (1 - z * 0.008), k: kind(), flip: r() < 0.5, a: r.range(0.8, 1), tone: Math.max(0.06, 0.62 - (off - riverHalf(z)) * 0.022), gold: 0.62, drift: r.range(0.4, 1.6), ph: r(), hue: hue(s * off) });
  }
  // 두 기슭의 발치
  for (const s of [-1, 1]) {
    const foot = [[10.6, 6.2, 8.5, 0.62], [14.6, 6.8, 10, 0.5], [18.8, 6.0, 10, 0.4], [9.6, -5.4, 8, 0.66], [13.4, -6.4, 10, 0.5], [22.5, 4.2, 11, 0.3], [23.5, -4.8, 12, 0.3], [8.9, 3.2, 5.0, 0.72], [9.0, -1.6, 4.6, 0.72]];
    for (const [x, z, w, tone] of foot) out.push({ x: s * (x + r.range(-0.4, 0.4)), y: RIVER_Y + r.range(0.0, 0.5), z, w, k: kind(), flip: r() < 0.5, a: 0.96, tone, gold: 0.7, drift: r.range(0.2, 0.6), ph: r(), hue: hue(s * x) });
    // 옆과 뒤쪽 구름바다
    for (let i = 0; i < 26; i++) out.push({ x: s * r.range(25, 90), y: RIVER_Y + r.range(-0.4, 0.8), z: r.range(-60, 44), w: r.range(13, 24), k: kind(), flip: r() < 0.5, a: r.range(0.8, 1), tone: r.range(0.08, 0.26), gold: 0.5, drift: r.range(0.5, 2), ph: r(), hue: hue(s * 30) });
  }
  return out;
}

async function start() {
  const renderer = new WebGLRenderer({ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false });
  renderer.setClearColor(new Color('#0a1130'), 1);
  renderer.setPixelRatio(1);
  const canvas = renderer.domElement;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', '칠석 밤, 까치와 까마귀가 은하수 위에 놓은 다리에서 견우와 직녀가 만나는 장면');
  stage.appendChild(canvas);
  initPaint();
  const post = createPost(renderer, 4);
  const scene = new Scene();
  const camera = new PerspectiveCamera(39, 16 / 9, 0.12, 1000);

  const sky = createSky(), river = createRiver(), clouds = createClouds(cloudSpecs());
  const banks = createBanks(), birds = createBirds(), drift = createDrift(), glint = createGlint();
  const J = createJiknyeo(), G = createGyeonu();
  const title = await createTitle({ pitch: 31, x: 0.462, y: 0.040, h: 0.262 });
  scene.add(sky.group, title.mesh, river.group, createMountains(), clouds.mesh, banks.group, birds.group, J.root, G.root, drift.group, glint.mesh);

  const look = new Vector3();
  const feet = [];
  let override = null;

  function draw(t) {
    const s = storyAt(t);
    U.uTime.value = t;
    U.uLoop.value = t / LOOP;
    const c = override || s.cam;
    camera.position.set(...c.p);
    camera.lookAt(look.set(...c.l));
    camera.fov = c.f;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    U.uKeyDir.value.set(...s.key).normalize();
    U.uRimDir.value.set(...s.rim).normalize();
    sky.moonAt(...s.moon);
    sky.set({ hero: 1, other: s.stars, altairPow: s.hero, vegaPow: s.hero });
    title.set(...s.title);

    feet.length = 0;
    [[G, s.g, 1, s.cast[0], 1.62], [J, s.j, -1, s.cast[1], 1.53]].forEach(([who, st, sg, on, eye], i) => {
      who.root.visible = on;
      drift.face(i, on, st.x + sg * 0.7 * Math.sin(st.lean), st.y + eye, st.z);
      if (!on) return;                                                       // 화면 밖 인물은 옷자락 계산도 쉰다
      who.root.position.set(st.x, 0, st.z);
      who.root.rotation.y = st.yaw;
      who.update(st);
      if (Math.abs(st.x) < 9) for (const f of who.feet) feet.push({ x: st.x + sg * f.z, z: st.z - sg * f.x, w: f.w, q: f.q, glow: f.glow });
    });
    WAVE.uWave.value = s.wave[0];
    WAVE.uWaveAmp.value = s.wave[1];
    birds.update(t, feet, s.shot, [...s.keep, [c.p[0], c.p[1], c.p[1], c.p[2], 2.3]]);
    banks.update(t);
    drift.petal(s.petal);
    drift.rain(s.rain);
    glint.set(...s.glint);
    clouds.update(t, camera);
    post.render(scene, camera);
  }

  /* 화면 크기와 해상도 */
  let quality = 1, cssW = 0, cssH = 0, stale = true;
  function resize() {
    stale = false;
    cssW = stage.clientWidth; cssH = stage.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const h = Math.max(270, Math.round(Math.min(dpr * cssH, 1440) * quality)), w = Math.round((h * 16) / 9);
    renderer.setSize(w, h, false);
    post.setSize(w, h);
  }
  resize();
  new ResizeObserver(() => { stale ||= stage.clientWidth !== cssW || stage.clientHeight !== cssH; }).observe(stage);

  /* 그리기가 버거운 기기에서는 해상도를 낮춰 움직임을 지킨다 */
  const pace = { from: Infinity, n: 0, before: 0, done: false };
  const measure = (at) => { pace.from = at; pace.n = 0; };
  function keepPace(now) {
    if (pace.done || now < pace.from) return;
    pace.n++;
    if (now - pace.from < 900) return;
    const ms = (now - pace.from) / pace.n;
    measure(now + 100);
    if (pace.before && ms > pace.before * 0.93) {                            // 낮춰도 빨라지지 않으면 그리기 탓이 아니다
      quality = Math.min(1, quality / 0.8); stale = pace.done = true;
    } else if (ms > 23 && ms < 90 && quality > 0.45) {                       // 그보다 느리면 낮춰도 매끄러워지지 않으니 그림을 지킨다
      pace.before = ms; quality *= 0.8; stale = true;
    } else pace.before = 0;
  }

  // 첫 장면이 뜨기 전에 셰이더와 텍스처를 모두 올려 재생 중 끊김을 없애고, 한 장 그리는 시간을 재 둔다
  renderer.setRenderTarget(post.target);
  await renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  const gl = renderer.getContext(), dot = new Uint8Array(4);
  const cost = (t) => { const a = performance.now(); draw(t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); return performance.now() - a; };
  cost(0);
  if (Math.min(cost(3.6), cost(0)) > 90) { post.light(); quality = 0.75; resize(); }                // GPU가 없거나 아주 약한 기기
  for (const t of [4.5, 6.8, 9.2, 11, 13, 16]) draw(t);
  cost(18.4);                                                                // 밀린 그리기를 모두 끝내고 시작한다

  let t0 = null, hiddenAt = 0, held = null;
  document.addEventListener('visibilitychange', () => {                      // 가려진 동안에는 이야기도 멈춘다
    if (document.hidden) hiddenAt = performance.now();
    else if (hiddenAt && t0 !== null) { t0 += performance.now() - hiddenAt; hiddenAt = 0; measure(performance.now() + 300); }
  });
  function tick(now) {
    requestAnimationFrame(tick);
    if (held !== null) return;
    if (t0 === null) { t0 = now; measure(now + 500); canvas.classList.add('on'); document.getElementById('wait')?.remove(); }
    if (stale) resize();
    draw((((now - t0) / 1000) % LOOP + LOOP) % LOOP);
    keepPace(now);
  }
  requestAnimationFrame(tick);

  // 점검용: 원하는 시각에 멈춰 보기, 지금 시각 읽기
  window.__time = () => U.uTime.value;
  window.__seek = (t, cam) => { held = t; override = cam || null; if (stale) resize(); draw(t); };
  window.__play = () => { held = null; override = null; t0 = null; };
  window.__ready = true;
}

start().catch((e) => {
  console.error(e);
  const p = document.createElement('p');
  p.setAttribute('role', 'alert');
  p.textContent = '이 브라우저에서는 3D 장면을 그릴 수 없습니다. WebGL 2를 지원하는 최신 브라우저로 열어 주세요.';
  stage.replaceChildren(p);
});
