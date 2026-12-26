// 비 내리는 밤, 네온 뒷골목 — 20초 루프 three.js 장면
import * as THREE from 'three';
import { LOOP, mulberry32, smooth, NOISE_GLSL } from './util.js';
import { loadFonts } from './signs.js';
import { createFacadeMaterial } from './materials.js';
import { createWetGround } from './ground.js';
import { createRain, createSplashes, createSteam, createLightUniforms, MAX_RAIN_LIGHTS } from './rain.js';
import { createTraffic } from './vehicles.js';
import { buildCity, allSignText } from './city.js';
import { buildFigure } from './figure.js';
import { createPost } from './post.js';

// ---------------- 파라미터 (지각적 역할별 그룹) ----------------
const U = (v) => ({ value: v });
const PARAMS = {
  weather: { wetness: U(1.0), rainOpacity: U(0.55), rainLength: U(0.32), wind: U(new THREE.Vector3(0.7, 0, 0)), splashOpacity: U(0.9) },
  puddles: { puddleThreshold: U(0.6), puddleSoftness: U(0.05), rippleStrength: U(1.0), rippleRate: U(1.0), rippleCell: U(0.34) },
  reflection: { reflStrength: U(1.0), streak: U(1.0), distort: U(0.35), reflScale: 0.5 },
  light: { windowGain: U(1.0), exposure: 1.0, envIntensity: 0.16 },
  post: { bloomStrength: U(0.5), bloomRadius: U(0.42), bloomThreshold: U(1.1) },
};
const flat = { ...PARAMS.weather, ...PARAMS.puddles, ...PARAMS.reflection, ...PARAMS.post };

const query = new URLSearchParams(location.search);
const SEED = parseInt(query.get('seed') || '7', 10);
const FREEZE = query.has('t') ? parseFloat(query.get('t')) : null;
const DEBUG_MODES = ['final', 'mask', 'ripple', 'refl', 'rain', 'nopost', 'clay'];
const DEBUG_LABEL = { final: '최종', mask: '디버그: 물웅덩이 마스크', ripple: '디버그: 리플 노멀', refl: '디버그: 반사만', rain: '디버그: 빗줄기/스플래시', nopost: '디버그: 후처리 없음', clay: '디버그: 클레이' };
let debugMode = Math.max(0, DEBUG_MODES.indexOf(query.get('debug') || 'final'));
const showUi = !query.has('noui');
// 품질 단계: high(기본) → mid(픽셀비 1.0) → low(픽셀비 0.8 + 반사 해상도 0.35). ?q=low|mid|high 로 고정 가능.
const QUALITY = { high: { maxPr: 1.5, refl: 0.5 }, mid: { maxPr: 1.0, refl: 0.5 }, low: { maxPr: 0.8, refl: 0.35 } };
let quality = QUALITY[query.get('q')] ? query.get('q') : 'high';
const qualityLocked = QUALITY[query.get('q')] !== undefined;

const shared = {
  uTime: U(0), uLoop: U(LOOP), uDebug: U(0), uWetness: PARAMS.weather.wetness, uWindowGain: PARAMS.light.windowGain,
};

// ---------------- 렌더러 ----------------
const stage = document.getElementById('stage');
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = PARAMS.light.exposure;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
const fogCol = new THREE.Color().setRGB(0.016, 0.013, 0.028);
scene.fog = new THREE.FogExp2(fogCol, 0.013);
scene.background = fogCol;

const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.08, 1200);
camera.layers.enable(1);

// ---------------- 하늘 (도시광에 물든 스모그) ----------------
const skyU = { uTime: shared.uTime };
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(1000, 32, 16),
  new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec3 vDir;
      ${NOISE_GLSL}
      void main(){
        float h = vDir.y;
        vec3 horizon = vec3(0.07, 0.035, 0.07);
        vec3 mid = vec3(0.016, 0.014, 0.032);
        vec3 zen = vec3(0.003, 0.004, 0.009);
        vec3 col = mix(horizon, mid, smoothstep(-0.05, 0.22, h));
        col = mix(col, zen, smoothstep(0.22, 0.85, h));
        vec2 drift = vec2(sin(uTime * 0.314159), cos(uTime * 0.314159)) * 0.04;
        vec2 cp = vDir.xz / (max(h, 0.0) + 0.15) * 1.6 + drift;
        float cl = fbm(cp) * fbm(cp * 2.3 + 4.0);
        col += vec3(0.085, 0.04, 0.07) * smoothstep(0.15, 0.55, cl) * (1.0 - smoothstep(0.05, 0.7, h)) * step(0.0, h);
        gl_FragColor = vec4(col, 1.0);
      }`,
  }),
);
sky.frustumCulled = false;
sky.renderOrder = -10;
scene.add(sky);

// ---------------- 환경광: 네온 패널로 이루어진 작은 씬을 PMREM으로 ----------------
{
  const env = new THREE.Scene();
  env.background = new THREE.Color(0.004, 0.004, 0.008);
  const panel = (c, k, w, h, pos, look) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(...look); env.add(m);
  };
  panel(0xff2d8f, 4, 2, 6, [-6, 2, -4], [0, 0, 0]);
  panel(0x22e6ff, 4, 2, 7, [6, 3, -6], [0, 0, 0]);
  panel(0xffae2a, 2.5, 3, 2, [-5, 1, 5], [0, 0, 0]);
  panel(0x9a5bff, 3, 2, 5, [5, 2, 6], [0, 0, 0]);
  panel(0x30364a, 1.2, 14, 14, [0, 9, 0], [0, 0, 0]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, 0.04).texture;
  scene.environmentIntensity = PARAMS.light.envIntensity;
  pmrem.dispose();
}
scene.add(new THREE.HemisphereLight(0x2a3050, 0x0a0608, 0.1));

// ---------------- 구성 ----------------
const overlayTitle = document.getElementById('title');
await loadFonts(allSignText());

const rnd = mulberry32(SEED);
const facadeMat = createFacadeMaterial(shared);
const city = buildCity({ scene, rnd, facadeMat });
const ground = createWetGround({ shared, params: flat });
scene.add(ground.mesh);
const traffic = createTraffic(scene);
const figure = buildFigure();
figure.root.position.set(0.85, 0, -13.2);
scene.add(figure.root);

const lightU = createLightUniforms();
const rain = createRain({ shared, params: flat, lightU, rnd: mulberry32(SEED * 31 + 1) });
const splashes = createSplashes({ shared, params: flat, lightU });
const steam = createSteam({
  shared, lightU, rnd: mulberry32(SEED * 7 + 3),
  emitters: [
    { pos: new THREE.Vector3(0.0, 0.0, -24.0), dirX: 0.4 },   // 배수로 그레이팅
    { pos: new THREE.Vector3(2.6, 2.4, -23.0), dirX: -0.9 },  // 벽 환풍구
  ],
});
scene.add(rain.mesh, splashes.mesh, steam.mesh);

const rainLights = [...city.lights, ...traffic.lights, figure.glow];

const post = createPost(renderer, scene, camera, flat);
const clayMat = new THREE.MeshStandardMaterial({ color: 0x808080, roughness: 0.8 });

// ---------------- 카메라 연출 ----------------
// 0~7초: 바닥 가까이, 물웅덩이 반사 너머로 우산 쓴 인물
// 7~12초: 비행차가 머리 위로 지나가며 카메라가 고개를 들고 뒤따름
// 12~20초: 천천히 크레인 업, 골목 끝 홀로그램과 멀어지는 차량, 홀로 선 인물
const keyPos = [
  [-0.95, 0.36, 7.6], [-0.75, 0.44, 5.4], [-0.45, 0.62, 3.2], [-0.1, 1.2, 0.9], [0.3, 2.4, -1.3], [0.5, 3.3, -3.1],
].map((p) => new THREE.Vector3(...p));
const keyTgt = [
  [0.55, 1.25, -22], [0.6, 1.4, -22], [0.45, 2.6, -22], [0.2, 4.5, -32], [0.45, 2.6, -40], [0.6, 1.5, -46],
].map((p) => new THREE.Vector3(...p));
const posCurve = new THREE.CatmullRomCurve3(keyPos, false, 'centripetal');
const tgtCurve = new THREE.CatmullRomCurve3(keyTgt, false, 'centripetal');
const tmpT = new THREE.Vector3();
const dBase = new THREE.Vector3(), dCar = new THREE.Vector3();
function updateCamera(t) {
  const u = t / LOOP;
  posCurve.getPoint(u, camera.position);
  tgtCurve.getPoint(u, tmpT);
  // 손떨림: LOOP 안에서 정수 주기인 저주파 사인
  const w = (k) => Math.sin((t / LOOP) * Math.PI * 2 * k);
  camera.position.x += 0.012 * w(7) + 0.006 * w(13);
  camera.position.y += 0.01 * w(9);
  tmpT.x += 0.05 * w(5);
  tmpT.y += 0.04 * w(6);
  // 비행차가 머리 위로 지나가면 촬영자가 고개를 들어 쫓는다 (방향 블렌드)
  const follow = smooth(8.85, 9.75, t) * (1 - smooth(12.2, 14.6, t)) * 0.82;
  dBase.subVectors(tmpT, camera.position).normalize();
  dCar.subVectors(traffic.hero.car.position, camera.position).normalize();
  if (follow > 0 && dCar.y < 0.97) {
    dBase.lerp(dCar, follow).normalize();
    tmpT.copy(camera.position).addScaledVector(dBase, 20);
  }
  camera.lookAt(tmpT);
  camera.rotateZ(0.012 * w(3));
  camera.updateMatrixWorld();
}

// ---------------- 크기 (16:9 레터박스) ----------------
let vpW = 16, vpH = 9, pr = 1;
function resize() {
  const ww = window.innerWidth, wh = window.innerHeight;
  vpW = Math.min(ww, Math.floor((wh * 16) / 9));
  vpH = Math.floor((vpW * 9) / 16);
  stage.style.width = vpW + 'px';
  stage.style.height = vpH + 'px';
  pr = Math.min(window.devicePixelRatio || 1, QUALITY[quality].maxPr);
  PARAMS.reflection.reflScale = QUALITY[quality].refl;
  renderer.setPixelRatio(pr);
  renderer.setSize(vpW, vpH, false);
  camera.aspect = 16 / 9;
  camera.updateProjectionMatrix();
  post.setSize(vpW, vpH, pr);
  ground.setSize(vpW * pr, vpH * pr, PARAMS.reflection.reflScale);
}
window.addEventListener('resize', resize);
resize();

// ---------------- 디버그 UI ----------------
const dbgEl = document.getElementById('debug');
function applyDebug() {
  const m = DEBUG_MODES[debugMode];
  shared.uDebug.value = { mask: 1, ripple: 2, refl: 3, rain: 4 }[m] || 0;
  scene.overrideMaterial = m === 'clay' ? clayMat : null;
  if (m === 'clay') camera.layers.disable(1); else camera.layers.enable(1);
  dbgEl.textContent = m === 'final' ? '' : DEBUG_LABEL[m] + '  (0~6 키로 전환)';
}
window.addEventListener('keydown', (e) => {
  const k = parseInt(e.key, 10);
  if (!Number.isNaN(k) && k >= 0 && k < DEBUG_MODES.length) { debugMode = k; applyDebug(); }
});
applyDebug();

// ---------------- 루프 ----------------
const lp = new THREE.Vector3();
function feedRainLights() {
  const scored = rainLights
    .map((l) => { l.getWorldPosition(lp); return { l, p: lp.clone(), d: lp.distanceToSquared(camera.position) }; })
    .filter((s) => s.l.intensity > 0.01)
    .sort((a, b) => a.d - b.d)
    .slice(0, MAX_RAIN_LIGHTS);
  for (let i = 0; i < MAX_RAIN_LIGHTS; i++) {
    const s = scored[i];
    if (!s) { lightU.uLightPos.value[i].set(0, -999, 0); lightU.uLightCol.value[i].set(0, 0, 0); continue; }
    lightU.uLightPos.value[i].copy(s.p);
    const k = 0.035 * s.l.intensity;
    lightU.uLightCol.value[i].set(s.l.color.r * k, s.l.color.g * k, s.l.color.b * k);
  }
}

// 적응형 품질: 처음 몇 초 동안 프레임 시간을 재서 느리면 한 단계씩 내린다 (전 화면 품질을 균일하게 깎지 않음)
let perfAcc = 0, perfN = 0, lastNow = performance.now();
function adaptQuality(now) {
  const dt = now - lastNow; lastNow = now;
  if (qualityLocked || FREEZE !== null || dt > 250) return;
  perfAcc += dt; perfN++;
  if (perfN >= 90) {
    const avg = perfAcc / perfN; perfAcc = 0; perfN = 0;
    const next = quality === 'high' ? 'mid' : quality === 'mid' ? 'low' : null;
    if (avg > 24 && next) { quality = next; resize(); console.info('[품질] 평균 ' + avg.toFixed(1) + 'ms → ' + quality); }
  }
}

const start = performance.now();
function frame() {
  adaptQuality(performance.now());
  const t = FREEZE !== null ? FREEZE % LOOP : (((performance.now() - start) / 1000) % LOOP);
  shared.uTime.value = t;

  updateCamera(t);
  city.update(t);
  traffic.update(t, vpH * pr);
  figure.update(t);
  rain.update(camera, vpH * pr);
  splashes.update(camera);
  steam.update(camera);
  feedRainLights();

  renderer.shadowMap.needsUpdate = true;
  ground.render(renderer, scene, camera);

  const fade = smooth(0, 0.9, t) * (1 - smooth(19.1, 20, t));
  post.render(t, fade, { noPost: DEBUG_MODES[debugMode] === 'nopost' });

  if (showUi && overlayTitle) {
    overlayTitle.style.opacity = (smooth(1.2, 2.6, t) * (1 - smooth(5.6, 7.0, t))).toFixed(3);
  }
  requestAnimationFrame(frame);
}
document.body.classList.add('ready');
requestAnimationFrame(frame);
window.__scene = { scene, camera, renderer, PARAMS };
