// 빈차 — 비 내리는 네온 뒷골목, 20초 반복
import * as THREE from 'three';
import LIGHT from './data/light.bin';
import { VOL } from './core/volume.js';
import { setDetail } from './core/geom.js';
import { LOOP } from './world/layout.js';
import { buildAlley, BRIDGE_Y } from './world/alley.js';
import { buildSigns } from './world/signs.js';
import { buildCity } from './world/city.js';
import { buildRain } from './world/rain.js';
import { buildCab } from './world/cab.js';
import { buildFigure } from './world/figure.js';
import { prepareTextures } from './gfx/textures.js';
import { loadVolume } from './gfx/volume-tex.js';
import { paintAtlas, paintPanels, paintLed, paintGround, paintAd, paintCab } from './gfx/atlas.js';
import { basinTexture } from './gfx/ground.js';
import { makeMaterials } from './gfx/materials.js';
import { Pipeline, LAYER } from './gfx/pipeline.js';
import { createDirector } from './director.js';
import { TIERS, SOFT, gpuName, isSoftware, softWidth, pickTier, Governor } from './quality.js';

const canvas = document.getElementById('c');
const note = document.getElementById('msg');
const params = new URLSearchParams(location.search);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const say = (text) => {
  note.textContent = text;
  note.className = 'say';
  document.body.classList.remove('on');
  document.body.append(note);
};

const geometry = (b) => {
  const r = b.result();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(r.position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(r.normal, 4, true));
  g.setAttribute('uv', new THREE.BufferAttribute(r.uv, 2));
  g.setAttribute('aCol', new THREE.BufferAttribute(r.color, 4, true));
  g.setAttribute('aProp', new THREE.BufferAttribute(r.props, 4, true));
  g.setIndex(new THREE.BufferAttribute(r.index, 1));
  return g;
};

// 카메라는 늘 -z 쪽을 본다. 삼각형을 가까운(+z) 것부터 늘어놓으면 가려질 면을 덜 칠하고,
// 등 뒤에 있는 앞부분과 필요 없는 먼 부분은 slice 로 통째로 건너뛸 수 있다
function frontToBack(g) {
  const I = g.index.array, P = g.attributes.position.array, n = I.length / 3, K = 512, Z = 20, S = 6;
  const key = new Uint16Array(n), at = new Uint32Array(K + 1), top = new Float32Array(K + 1).fill(-1e9);
  for (let i = 0; i < n; i++) {
    const a = P[I[i * 3] * 3 + 2], b = P[I[i * 3 + 1] * 3 + 2], c = P[I[i * 3 + 2] * 3 + 2];
    const k = key[i] = Math.max(0, Math.min(K - 1, Math.floor((Z - Math.min(a, b, c)) * S)));
    top[k] = Math.max(top[k], a, b, c);
    at[k + 1]++;
  }
  for (let k = 0; k < K; k++) at[k + 1] += at[k];
  for (let k = K - 1; k >= 0; k--) top[k] = Math.max(top[k], top[k + 1]);
  const O = new I.constructor(I.length), put = at.slice();
  for (let i = 0; i < n; i++) O.set(I.subarray(i * 3, i * 3 + 3), put[key[i]]++ * 3);
  g.setIndex(new THREE.BufferAttribute(O, 1));
  // z0 보다 통째로 뒤에 있거나 z1 보다 통째로 먼 삼각형은 그리지 않는다
  g.userData.slice = (z0, z1) => {
    const a = Math.max(0, Math.min(K, Math.floor((Z - z0) * S)));
    let b = K;
    while (b > a && top[b - 1] < z1) b--;
    g.setDrawRange(at[a] * 3, (at[b] - at[a]) * 3);
  };
  return g;
}

const canvasTexture = (c, srgb = true, mip = true) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = mip;
  t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  t.anisotropy = 8;
  return t;
};

// 16:9 를 지키며 창에 꽉 차는 화면의 실제 가로 픽셀 수
const MAX_W = 2560;
function screenSize() {
  const w = Math.min(innerWidth, (innerHeight * 16) / 9) * Math.min(devicePixelRatio || 1, 2);
  return Math.max(320, Math.min(MAX_W, Math.round(w)));
}

async function boot() {
  const t0 = performance.now();
  const lap = (n) => { if (__DEV__) console.log(n, Math.round(performance.now() - t0)); };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });
  renderer.autoClear = false;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // 색 변환은 마지막 패스에서 직접 한다
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(1);

  const gl = renderer.getContext();
  const soft = isSoftware(gpuName(gl)) || (__DEV__ && params.has('soft'));
  const tiers = soft ? [SOFT] : TIERS;
  if (soft) setDetail(0.5);

  // 표면 텍스처용 셰이더를 먼저 드라이버에 맡겨 두고, 그동안 CPU 일을 한다
  const baked = prepareTextures(renderer, soft ? 512 : 1024);
  const vol = await loadVolume(LIGHT);
  // 골목을 z 로 나눈 구간별 전력. 반정밀도라야 모든 기기에서 부드럽게 이어진다
  const pow = new THREE.DataTexture(new Uint16Array(64 * 4), 64, 1, THREE.RGBAFormat, THREE.HalfFloatType);
  pow.minFilter = pow.magFilter = THREE.LinearFilter;
  lap('volume');

  // 모든 재질이 같은 객체를 나눠 쓰는 공용 값
  const U = {
    uV0: { value: vol[0] }, uV1: { value: vol[1] }, uV2: { value: vol[2] }, uV3: { value: vol[3] },
    uVMin: { value: V3(...VOL.min) }, uVInv: { value: V3(...VOL.max.map((v, i) => 1 / (v - VOL.min[i]))) },
    uPow: { value: pow },
    uSky: { value: V3(0.008, 0.014, 0.019) }, uAdDir: { value: V3(0.05, 0.3, -1).normalize() }, uAdCol: { value: V3(0.05, 0.075, 0.085) },
    uSpPos: { value: V3(0, 9, 30) }, uSpDir: { value: V3(0, -1, 0) }, uSpCol: { value: V3() },
    uSpCos: { value: new THREE.Vector2(0.86, 0.92) }, uSpMat: { value: new THREE.Matrix4() }, uSpMap: { value: null },
    uPLp: { value: [0, 1, 2].map(() => new THREE.Vector4(0, -100, 0, 1)) }, uPLc: { value: [0, 1, 2].map(() => V3()) },
    uFog: { value: 0.0145 }, uFogSky: { value: V3(0.007, 0.0125, 0.0165) }, uFogN: { value: 4 }, uFrame: { value: 0 }, uGlow: { value: 0.085 },
    uEnv: { value: new THREE.CubeTexture() }, uEnvK: { value: 0 },
    uTime: { value: 0 }, uSign: { value: new Float32Array(64).fill(1) }, uCam: { value: V3() },
  };

  // ───────── 장면
  const alley = buildAlley();
  const signs = buildSigns(alley.B);
  const area = [-3.4, 3.4, 14, -58];
  const led = paintLed();
  const tex = {
    albedo: baked.albedo, normal: baked.normal, noise: baked.noise,
    atlas: canvasTexture(paintAtlas(signs.slots)),
    panels: canvasTexture(paintPanels()),
    led: canvasTexture(led.canvas, false, false),
    ledAspect: led.aspect,
    ground: canvasTexture(paintGround(...area), false),
    groundArea: area,
    basin: basinTexture(area),
    cab: canvasTexture(paintCab(), false),
  };
  const M = makeMaterials(U, tex);
  const scene = new THREE.Scene();
  const add = (o, ...layers) => {
    o.layers.disableAll();
    layers.forEach((l) => o.layers.enable(l));
    o.frustumCulled = false;
    scene.add(o);
    return o;
  };
  const walls = frontToBack(geometry(alley.B));
  add(new THREE.Mesh(walls, M.surf), LAYER.ALL, LAYER.CAST).renderOrder = -2;
  add(new THREE.Mesh(geometry(alley.W), M.win), LAYER.ALL);
  add(new THREE.Mesh(geometry(signs.F), M.sign), LAYER.ALL);
  add(new THREE.Mesh(frontToBack(geometry(signs.N)), M.neon), LAYER.ALL);
  add(new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.74), M.led), LAYER.ALL).position.set(0, BRIDGE_Y + 0.44, -27.2 + 0.205);
  const floor = new THREE.PlaneGeometry(24, 110);
  floor.rotateX(-Math.PI / 2);
  const ground = add(new THREE.Mesh(floor, M.ground), LAYER.MAIN);
  ground.position.set(0, 0, -35);
  ground.renderOrder = -1;
  const city = buildCity(U, M, tex, canvasTexture(paintAd()));
  scene.add(city.group);
  const cab = buildCab(M, geometry);
  scene.add(cab);

  const pipe = new Pipeline(renderer, scene, U, M, tex, tiers[tiers.length - 1], walls.userData.slice);
  const man = buildFigure(M, U, tex, pipe.D, pipe.lens);
  add(man.mesh, LAYER.ALL).renderOrder = -3;
  add(man.shadow, LAYER.SKIN);
  add(man.canopy, LAYER.AIR);
  add(man.canopyMirror, LAYER.MIRROR);
  const rain = buildRain(U, pipe.D, pipe.lens, tex, alley, signs, man.tips, LAYER.AIR);
  scene.add(rain.group);
  const cam = new THREE.PerspectiveCamera(50, 16 / 9, 0.05, 420);
  lap('scene');

  // 장면 셰이더가 컴파일되는 동안 인물을 빚는다
  const compiled = Promise.all([renderer.compileAsync(scene, cam), pipe.compile()]);
  man.sculpt(soft ? 1.6 : 1);
  lap('figure');
  await baked.bake();
  lap('textures');
  await compiled;
  lap('compiled');

  const direct = createDirector({ U, M, man, cab, rain, pow, ad: city.ad });
  let [W, H] = [0, 0], tier = tiers.length - 1, h = 0;
  // 화질 단계 i 를 지금 창 크기에 맞춰 적용한다
  const apply = (i) => {
    tier = i;
    const q = tiers[i];
    const w = Math.max(320, Math.round((W * q.scale) / 2) * 2);
    h = Math.round((w * 9) / 16);
    pipe.resize(w, h, q);
    rain.density(q.rain);
  };
  const fit = (w, hh) => {
    if (w === W && hh === H) return;
    W = w;
    H = hh;
    renderer.setSize(W, H, false);
    apply(tier);
  };
  const frame = (t, still = false) => {
    const s = direct(t, cam);
    s.still = still;
    rain.update(cam, h);
    pipe.render(cam, s);
  };

  // 첫 사용 때 생기는 멈칫거림을 작은 화면에서 미리 겪어 둔다
  fit(480, 270);
  direct(4, cam);
  // 모든 불이 켜진 순간의 주변을 반사용으로 찍어 둔다
  man.mesh.visible = cab.visible = false;
  U.uEnv.value = pipe.captureEnv(V3(0, 2.6, -3.5));
  U.uEnvK.value = 1;
  man.mesh.visible = true;
  for (const t of soft ? [] : [0, 8.8, 12, 19]) frame(t);
  lap('warm');

  // ───────── 크기와 화질
  const fixed = +params.get('w');
  let cap = soft ? 640 : MAX_W;
  const size = () => { const w = fixed || Math.min(cap, screenSize()); return [w, Math.round((w * 9) / 16)]; };
  const px = new Uint8Array(4);
  // 막 깨어난 그래픽 장치는 처음 몇 장이 느리므로 여러 번 그려 가장 빠른 값을 쓴다
  const cost = (i, n = 2, t = 12.3) => {
    apply(i);
    const shot = () => {
      const a = performance.now();
      frame(t);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return performance.now() - a;
    };
    shot();
    let sum = 0, best = 1e9;
    for (let k = 0; k < n && sum < 250; k++) { const d = shot(); sum += d; best = Math.min(best, d); }
    return best;
  };
  fit(...size());
  let pick = { tier: 0, top: 0 };
  if (soft) cap = softWidth(cost(0), W);
  else apply((pick = params.has('q') ? { tier: +params.get('q'), top: +params.get('q') } : pickTier(cost)).tier);
  fit(...size());
  lap(`ready (${soft ? '소프트웨어 ' : ''}단계 ${tier}, ${Math.round(W * tiers[tier].scale)}/${W})`);

  const done = () => { note.remove(); document.body.classList.add('on'); };
  if (__DEV__) {
    window.__seek = (t) => frame(((t % LOOP) + LOOP) % LOOP, true);
    window.__cost = cost;
    window.__tier = () => tier;
    window.__r = renderer;
    window.__pipe = pipe;
    window.__ready = true;
  }
  // ?t=12.3 처럼 열면 그 순간에 멈춘 화면을 보여 준다
  if (params.has('t')) {
    const still = () => { fit(...size()); frame(+params.get('t') % LOOP, true); };
    still();
    addEventListener('resize', still);
    done();
    return;
  }

  // ───────── 재생
  const gov = new Governor(pick, tiers.length - 1, apply);
  let start = -1, hidden = 0;
  document.addEventListener('visibilitychange', () => {
    // 탭이 가려진 동안은 시간을 멈춘다
    if (document.hidden) hidden = performance.now();
    else if (start >= 0 && hidden) { start += performance.now() - hidden; gov.reset(); }
  });
  let resized = false;
  addEventListener('resize', () => { resized = true; });
  const tick = (now) => {
    requestAnimationFrame(tick);
    if (start < 0) { start = now; done(); }
    if (resized) { resized = false; fit(...size()); gov.reset(); }
    const t = (Math.max(0, now - start) / 1000) % LOOP;
    gov.frame(now, t);
    frame(t);
  };
  requestAnimationFrame(tick);
}

canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  say('그래픽 장치와의 연결이 끊겼습니다.\n페이지를 새로고침해 주세요.');
});
canvas.addEventListener('webglcontextrestored', () => location.reload());

boot().catch((e) => {
  console.error(e);
  if (__DEV__) window.__err = String(e && e.stack);
  say('이 브라우저에서는 장면을 재생할 수 없습니다.\nWebGL 2를 지원하는 최신 브라우저에서 열어 주세요.');
});
