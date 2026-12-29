import { DepthTexture, HalfFloatType, LessEqualCompare, LinearFilter, LinearSRGBColorSpace, Mesh, NearestFilter, NoToneMapping, OrthographicCamera, PerspectiveCamera, RGBAFormat, Scene, UnsignedIntType, Vector3, WebGLRenderer, WebGLRenderTarget } from 'three';
import { U } from './gfx/common.js';
import { bakeTextures } from './gfx/bake.js';
import { Clouds } from './gfx/clouds.js';
import { Particles } from './gfx/particles.js';
import { Post } from './gfx/post.js';
import { makeSky } from './gfx/sky.js';
import { depthMaterial, terrainMaterial } from './gfx/surface.js';
import { loadTerrain } from './terrain.js';
import { Dragon } from './dragon/dragon.js';
import { setGround } from './dragon/acting.js';
import { DURATION, Director } from './director.js';
import { Governor, TIERS, pickTier } from './quality.js';
import { D2R, clamp, smooth } from './util.js';

const canvas = document.getElementById('film');
const letters = [...document.querySelectorAll('#title path')];
const params = new URLSearchParams(location.search);

// 구름 위로 솟은 먼 산군 [종류, x, z, 높이배율, 폭배율, 회전, y]. 가까운 것은 낮게 잠기고 먼 것일수록 크다
const FAR_PEAKS = [
  // 해 쪽(-Z)
  [0, -1750, -2900, 1.15, 2.0, 0.15, -260], [2, 1350, -3300, 1.25, 2.1, 1.4, -268], [1, 3300, -4200, 1.5, 3.0, -0.35, -275], [2, -4200, -4700, 1.6, 3.2, 0.25, -300], [1, 250, -8200, 1.9, 4.6, 0.1, -330], [0, 720, -1500, 0.75, 1.2, 1.1, -200],
  // 해를 등진 쪽(+Z)과 옆
  [0, -900, 2700, 1.35, 2.3, 0.3, -285], [2, 1700, 3000, 1.45, 2.4, -0.4, -290], [1, 300, 5600, 1.9, 3.8, 0.15, -330], [1, 3400, 1300, 1.3, 2.4, 1.3, -270], [0, 3900, -1300, 1.4, 2.6, 1.7, -280], [2, -3300, 1500, 1.4, 2.6, 1.9, -285], [1, -3900, -1700, 1.5, 2.8, 1.45, -290], [0, -3300, 5200, 1.8, 3.6, 0.6, -330],
];

// 제목: 어둠이 걷힐 때 한 글자씩 떠올랐다가, 해가 뜨기 전에 사라진다
let titleOn = true;
function drawTitle(t) {
  const on = t < 3.4; if (!on && !titleOn) return; titleOn = on;
  letters.forEach((p, i) => { p.style.opacity = (smooth(0.75 + i * 0.14, 1.65 + i * 0.14, t) * (1 - smooth(2.65, 3.3, t))).toFixed(3); });
}

async function boot() {
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  renderer.autoClear = false; renderer.toneMapping = NoToneMapping; renderer.outputColorSpace = LinearSRGBColorSpace; renderer.setPixelRatio(1); renderer.info.autoReset = false;
  renderer.debug.checkShaderErrors = params.has('debug'); // 배포 화면에서는 컴파일 로그를 기다리지 않는다
  const gl = renderer.getContext(), tier = pickTier(gl), q = { ...TIERS[tier] };
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float render target');

  const [terrain, tex] = await Promise.all([loadTerrain(), Promise.resolve().then(() => bakeTextures(renderer, tier !== 'low'))]);
  U.uNoise.value = tex.noise; setGround(terrain.ground);
  const dragon = await Dragon.load(tex, q);

  // 장면
  const scene = new Scene(), shadowScene = new Scene(); scene.matrixAutoUpdate = false;
  const rockM = terrainMaterial(tex, q), farM = terrainMaterial(tex, q, true);
  const summit = new Mesh(terrain.summit, rockM), skirt = new Mesh(terrain.skirt, rockM); summit.frustumCulled = skirt.frustumCulled = false; scene.add(summit, skirt);
  const caster = new Mesh(terrain.summit, depthMaterial(false)); caster.frustumCulled = false; shadowScene.add(caster, dragon.shadows);
  scene.add(dragon.group, makeSky(tex));
  for (const [k, x, z, sy, sx, ry, y] of FAR_PEAKS) { const m = new Mesh(terrain.far[k], farM); m.position.set(x, y, z); m.scale.set(sx, sy, sx); m.rotation.y = ry; scene.add(m); }

  const cam = new PerspectiveCamera(36, 16 / 9, 0.5, 30000), sunCam = new OrthographicCamera(-1, 1, 1, -1, 1, 600);
  const shadowRT = new WebGLRenderTarget(q.shadow, q.shadow, { depthTexture: new DepthTexture(q.shadow, q.shadow, UnsignedIntType), minFilter: NearestFilter, magFilter: NearestFilter, generateMipmaps: false });
  shadowRT.depthTexture.compareFunction = LessEqualCompare; shadowRT.depthTexture.minFilter = shadowRT.depthTexture.magFilter = LinearFilter; U.uShadowMap.value = shadowRT.depthTexture;

  const clouds = new Clouds(tex, q), post = new Post(q), director = new Director(), particles = new Particles(dragon, tex, q), governor = new Governor(q);
  let hdr = null, W = 0, H = 0;
  function resize() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const full = clamp(Math.round(r.width * dpr), 320, 2560), w = Math.round((full * governor.scale) / 2) * 2, h = Math.round((w * 9) / 16 / 2) * 2;
    if (w === W && h === H) return; W = w; H = h;
    renderer.setSize(W, H, false);
    if (hdr) { hdr.depthTexture.dispose(); hdr.dispose(); }
    hdr = new WebGLRenderTarget(W, H, { type: HalfFloatType, format: RGBAFormat, samples: q.msaa, minFilter: LinearFilter, magFilter: LinearFilter, depthTexture: new DepthTexture(W, H, UnsignedIntType) });
    clouds.resize(W, H); post.resize(W, H); U.uRes.value.set(W, H);
  }
  resize();

  const sun = new Vector3(), up = new Vector3(), fwd = new Vector3(), right = new Vector3();
  // 시각 t(초)의 한 장면을 그린다. 모든 상태가 t 의 함수라 어느 순간이든 바로 그릴 수 있다
  function render(t, force = false) {
    renderer.info.reset(); U.uTime.value = t; drawTitle(t);
    dragon.update(t); director.light(t);
    const c = director.camera(t, dragon), look = director.look(t, c);
    cam.fov = c.fov; cam.near = c.near; cam.far = c.far; cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.target); cam.rotateZ(c.roll * D2R); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    U.uCam.value.copy(cam.position); const th = Math.tan(c.fov * 0.5 * D2R);
    cam.matrixWorld.extractBasis(right, up, fwd); U.uRayF.value.copy(fwd).negate(); U.uRayR.value.copy(right).multiplyScalar((th * 16) / 9); U.uRayU.value.copy(up).multiplyScalar(th);
    // 그림자
    const b = director.shadowBox(t, dragon, c.shot), sd = U.uSunDir.value;
    sunCam.left = sunCam.bottom = -b.r; sunCam.right = sunCam.top = b.r; sunCam.near = 1; sunCam.far = 300; sunCam.position.copy(b.c).addScaledVector(sd, 150); sunCam.up.set(0, 1, 0); sunCam.lookAt(b.c); sunCam.updateProjectionMatrix(); sunCam.updateMatrixWorld();
    U.uShadowMat.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse); U.uShadowPar.value.set(1 / q.shadow, 0.0006 + 0.00001 * b.r, 1, (2 * b.r) / q.shadow);
    renderer.setRenderTarget(shadowRT); renderer.clear(true, true, false); if (sd.y > -0.02) renderer.render(shadowScene, sunCam);
    // 장면 → 구름 → 입자 → 후처리
    clouds.updateMaps(renderer, t, force);
    renderer.setRenderTarget(hdr); renderer.clear(true, true, false); renderer.render(scene, cam);
    clouds.march(renderer, hdr.depthTexture, W, H, cam.near, cam.far);
    post.composite(renderer, hdr, clouds.rt, cam.near, cam.far);
    particles.render(renderer, cam, t, post.color, hdr.depthTexture, look);
    sun.copy(sd).multiplyScalar(1e4).add(cam.position).project(cam); const vis = clamp(1 - (Math.max(Math.abs(sun.x), Math.abs(sun.y)) - 1) * 2.2) * (sun.z < 1 ? 1 : 0);
    look.sunUv = { x: sun.x * 0.5 + 0.5, y: sun.y * 0.5 + 0.5 }; look.rays *= vis; look.streak *= vis;
    post.finish(renderer, hdr, clouds.rt, look, null);
  }

  // ?t=12.3 : 그 순간에 멈춘 화면 (확인용)
  if (params.has('debug')) window.__film = { render: (t) => render(t, true), get info() { return { tier, W, H, scale: governor.scale, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; } };
  if (params.has('t')) { render(clamp(Number(params.get('t')) || 0, 0, DURATION), true); document.documentElement.dataset.state = 'still'; return; }

  // 샷마다 한 번씩 그려 셰이더를 데우고, 무거운 두 장면의 그리기 시간을 재어 첫 해상도를 정한다.
  // 잠들어 있던 GPU 는 처음 몇 장이 느리므로 여러 장을 그려 가장 빠른 값을 쓴다
  for (const t of [0.5, 5.5, 9, 12.5, 15.4, 18]) render(t, true);
  let cost = 0;
  if (q.minScale < q.scale) {
    const pixel = new Uint8Array(4), timed = (t) => { const a = performance.now(); render(t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return performance.now() - a; };
    timed(9); cost = Infinity; for (let i = 0, a = performance.now(); i < 12 && performance.now() - a < 320; i++) cost = Math.min(cost, Math.max(timed(5.6 + i * 0.03), timed(9 + i * 0.03)));
    governor.seed(cost); resize();
  }
  render(0, true); gl.finish(); await new Promise(requestAnimationFrame);

  let start = performance.now(), last = start, hidden = 0, lap = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) hidden = performance.now(); else if (hidden) { start += performance.now() - hidden; hidden = 0; } }); // 탭을 벗어나면 멈췄다가 이어 간다
  addEventListener('resize', resize);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); canvas.addEventListener('webglcontextrestored', () => location.reload(), { once: true }); });
  document.documentElement.dataset.state = 'playing';
  const loop = (now) => {
    const s = Math.max(0, now - start) / 1000, n = Math.floor(s / DURATION);
    if (n !== lap ? governor.lap() : governor.frame(now - last)) resize(); last = now; lap = n;
    render(s - n * DURATION); requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  if (window.__film) Object.assign(window.__film, { start, cost });
}
boot().catch((e) => { console.error(e); document.documentElement.dataset.state = e.state ?? 'no-webgl'; }); // 상태별 안내문은 index.html 에 있다
