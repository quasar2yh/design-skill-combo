// 결 버즈 2 — 20초 제품 광고 장면 (three.js r180, WebGL2).
// URL parameters (all optional):
//   ?t=12.5          freeze a single frame (deterministic stills)
//   ?post=0          no-post baseline (direct render, renderer tone mapping only)
//   ?debug=clay|normals|zones|grain   visual debug modes
//   ?quality=high|low   resolution / shadow / reflection tier
//   ?seed=7          dust + film-grain seed
//   ?hud=1           shot / time read-out
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { buildBud, buildCase, buildPedestal, budGeometries, auditClosed, PEDESTAL } from './geometry.js';
import { createMaterials, shared } from './materials.js';
import { evaluate, DURATION, COPY, SHOTS } from './timeline.js';

const q = new URLSearchParams(location.search);
const FREEZE = q.has('t') ? parseFloat(q.get('t')) : null;
const DEBUG = q.get('debug') || '';
const USE_POST = q.get('post') !== '0' && !DEBUG;
const QUALITY = q.get('quality') === 'low' ? 'low' : 'high';
const SEED = parseInt(q.get('seed') || '7', 10);

// ── parameters grouped by perceptual role
const PARAMS = {
  frame: { aspect: 16 / 9, maxPixelRatio: QUALITY === 'high' ? 2 : 1 },
  exposure: { toneMapping: THREE.ACESFilmicToneMapping, exposure: 1.0 },
  keyLight: { color: '#fff1e0', intensity: 260, offset: [-6.5, 8.5, 6.5], angle: 0.42, penumbra: 0.9 },
  rimCool: { color: '#dfe9ff', intensity: 420, offset: [7.5, 4.0, -7.5], angle: 0.35, penumbra: 0.8 },
  rimWarm: { color: '#ffd9a8', intensity: 300, offset: [-7.5, 2.5, -6.0], angle: 0.35, penumbra: 0.8 },
  sweep: { color: '#ffffff', intensity: 600, height: 9.5, depth: 4.5, angle: 0.09, penumbra: 1.0 },
  shadows: { mapSize: QUALITY === 'high' ? 2048 : 1024 },
  floor: { y: -PEDESTAL.H, reflectRes: QUALITY === 'high' ? 0.5 : 0.3, veilCentre: 0.80 },
  backdrop: { horizon: [0.010, 0.009, 0.008], zenith: [0.0012, 0.0012, 0.0014], glow: [0.030, 0.025, 0.020] },
  bloom: { strength: 0.22, radius: 0.5, threshold: 1.1 },
  grade: { vignette: 0.30, grain: 0.022 },
  dust: { count: QUALITY === 'high' ? 520 : 260, size: 0.035, intensity: 0.55 },
};

function mulberry32(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ── renderer & stage
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = PARAMS.exposure.toneMapping;
renderer.toneMappingExposure = PARAMS.exposure.exposure;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.05, 1000);

// ── studio environment (reflections only): dark room with three softboxes, prefiltered once
function buildEnvironment() {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(40, 30, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.012, 0.012, 0.013), side: THREE.BackSide }));
  env.add(room);
  const panel = (w, h, rgb, pos, look) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(...look); env.add(m);
  };
  panel(14, 4.5, [6.0, 5.7, 5.3], [0, 13, 2], [0, 0, 0]);        // overhead strip softbox
  panel(2.0, 16, [7.5, 7.0, 6.4], [-17, 3, 4], [0, 3, 0]);        // tall warm strip, left
  panel(1.6, 14, [4.2, 4.8, 5.6], [17, 4, -6], [0, 3, 0]);        // cool strip, right-back
  panel(16, 1.2, [3.0, 2.8, 2.6], [0, 6, -17], [0, 3, 0]);        // horizon kicker, back
  panel(6, 2.5, [0.6, 0.6, 0.6], [4, 1, 17], [0, 3, 0]);          // faint front bounce card
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(env, 0.035);
  pmrem.dispose();
  return rt.texture;
}
scene.environment = buildEnvironment();

// ── materials & product assembly
const mats = createMaterials();
const turntable = new THREE.Group(); turntable.name = 'turntable';
scene.add(turntable);
const pedestal = buildPedestal(mats); turntable.add(pedestal);
const kase = buildCase(mats); turntable.add(kase.group);
const budA = buildBud(mats, false, 'bud-A'); // left ear
const budB = buildBud(mats, true, 'bud-B');  // right ear (mirrored)
turntable.add(budA, budB);

// geometry topology gate, logged for inspection
const geo = budGeometries();
window.__audit = {
  budBody: auditClosed(geo.body), nozzle: auditClosed(geo.nozzle), earTip: auditClosed(geo.tip),
};
console.log("[geometry audit]", JSON.stringify(window.__audit));

// ── floor: real planar mirror under a radial dark veil + contact-shadow catcher
const floorY = PARAMS.floor.y;
const FLOOR_R = 360;
const reflector = new Reflector(new THREE.CircleGeometry(FLOOR_R, 128), {
  clipBias: 0.002, color: new THREE.Color(0.5, 0.5, 0.5), // linear 0.5 = identity for the overlay blend
  textureWidth: 1920 * PARAMS.floor.reflectRes, textureHeight: 1080 * PARAMS.floor.reflectRes,
});
reflector.rotateX(-Math.PI / 2); reflector.position.y = floorY; scene.add(reflector);
// Black-acrylic veil: absorbs most of the mirror at normal incidence, lets Schlick-Fresnel
// reflection through at grazing angles, so the horizon is a reflected continuation, not a seam.
const veil = new THREE.Mesh(new THREE.CircleGeometry(FLOOR_R, 128), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uColor: { value: new THREE.Vector3(0.0012, 0.0011, 0.0010) }, uNormalVeil: { value: PARAMS.floor.veilCentre } },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform vec3 uColor; uniform float uNormalVeil; varying vec3 vW;
    void main(){ vec3 v = normalize(cameraPosition - vW); float c = clamp(v.y, 0.0, 1.0);
      float F = 0.04 + 0.96 * pow(1.0 - c, 5.0);
      float a = uNormalVeil * (1.0 - F) / 0.96;
      float r = length(vW.xz); a = max(a, 0.0) * mix(1.0, 0.92, smoothstep(10.0, 60.0, r));
      gl_FragColor = vec4(uColor, clamp(a, 0.0, 1.0));
      #include <colorspace_fragment>
    }`,
}));
veil.rotateX(-Math.PI / 2); veil.position.y = floorY + 0.003; veil.renderOrder = 1; scene.add(veil);
const shadowCatcher = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.ShadowMaterial({ opacity: 0.55, depthWrite: false }));
shadowCatcher.rotateX(-Math.PI / 2); shadowCatcher.position.y = floorY + 0.006; shadowCatcher.receiveShadow = true; shadowCatcher.renderOrder = 2; scene.add(shadowCatcher);

// ── backdrop: world-space gradient sphere (warm horizon glow behind the set)
const backdrop = new THREE.Mesh(new THREE.SphereGeometry(400, 64, 32), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: {
    uHorizon: { value: new THREE.Vector3(...PARAMS.backdrop.horizon) }, uZenith: { value: new THREE.Vector3(...PARAMS.backdrop.zenith) },
    uGlow: { value: new THREE.Vector3(...PARAMS.backdrop.glow) },
  },
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 uHorizon, uZenith, uGlow; varying vec3 vDir;
    void main(){ vec3 d = normalize(vDir);
      float h = exp(-abs(d.y - 0.02) * 5.0);
      vec3 col = mix(uZenith, uHorizon, h);
      float g = pow(max(dot(d, normalize(vec3(-0.15, 0.10, -1.0))), 0.0), 18.0);
      col += uGlow * g;
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
}));
backdrop.renderOrder = -1; scene.add(backdrop);

// ── dust motes drifting through the light (seeded, analytic drift)
const rand = mulberry32(SEED);
const dustN = PARAMS.dust.count;
const dustPos = new Float32Array(dustN * 3), dustSeed = new Float32Array(dustN);
for (let i = 0; i < dustN; i++) {
  dustPos[i * 3] = (rand() - 0.5) * 18; dustPos[i * 3 + 1] = rand() * 13 - 0.2; dustPos[i * 3 + 2] = (rand() - 0.5) * 12;
  dustSeed[i] = rand();
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
dustGeo.setAttribute('seed', new THREE.BufferAttribute(dustSeed, 1));
const dustMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uSize: { value: PARAMS.dust.size }, uScale: { value: 1080 }, uI: { value: PARAMS.dust.intensity } },
  vertexShader: `attribute float seed; uniform float uTime, uSize, uScale; varying float vA;
    void main(){ vec3 p = position;
      p += vec3(sin(uTime*0.21 + seed*40.0), sin(uTime*0.13 + seed*17.0)*0.6 + uTime*0.04, cos(uTime*0.17 + seed*23.0)) * 0.35;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_PointSize = clamp(uSize * (0.5 + seed) * uScale / -mv.z, 1.0, 9.0);
      float tw = 0.55 + 0.45 * sin(uTime * (0.6 + seed) + seed * 50.0);
      vA = tw * smoothstep(0.3, 2.5, -mv.z) * (1.0 - smoothstep(18.0, 30.0, -mv.z));
      gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uI; varying float vA;
    void main(){ float r = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, r);
      gl_FragColor = vec4(vec3(1.0, 0.9, 0.78) * uI * a * vA * 0.12, 1.0); }`,
});
const dust = new THREE.Points(dustGeo, dustMat); dust.frustumCulled = false; scene.add(dust);

// ── light rig (follows the shot focus)
function spot(p) {
  const l = new THREE.SpotLight(p.color, p.intensity, 0, p.angle, p.penumbra, 2);
  scene.add(l, l.target); return l;
}
const key = spot(PARAMS.keyLight);
key.castShadow = true; key.shadow.mapSize.set(PARAMS.shadows.mapSize, PARAMS.shadows.mapSize);
key.shadow.bias = -0.0002; key.shadow.normalBias = 0.015; key.shadow.camera.near = 3; key.shadow.camera.far = 40; key.shadow.radius = 4;
const rimC = spot(PARAMS.rimCool);
const rimW = spot(PARAMS.rimWarm);
const sweep = spot(PARAMS.sweep);

// ── post chain: Render → Bloom (HDR) → Output (ACES + sRGB) → Grade (vignette, grain)
let composer = null, bloomPass = null, gradePass = null;
if (USE_POST) {
  const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: QUALITY === 'high' ? 4 : 2 });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(16, 16), PARAMS.bloom.strength, PARAMS.bloom.radius, PARAMS.bloom.threshold);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  gradePass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uVig: { value: PARAMS.grade.vignette }, uGrain: { value: PARAMS.grade.grain }, uFrame: { value: 0 }, uAspect: { value: 16 / 9 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uVig, uGrain, uFrame, uAspect; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
      void main(){ vec4 c = texture2D(tDiffuse, vUv);
        vec2 d = (vUv - 0.5) * vec2(uAspect, 1.0);
        float v = 1.0 - uVig * smoothstep(0.35, 1.05, length(d));
        float n = hash(vUv * 1024.0 + fract(uFrame * 0.6180339) * 97.0) - 0.5;
        float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        c.rgb = c.rgb * v + n * uGrain * (0.35 + 0.65 * (1.0 - lum));
        gl_FragColor = vec4(c.rgb, 1.0); }`,
  });
  composer.addPass(gradePass);
}

// ── debug material overrides
if (DEBUG === 'clay') scene.overrideMaterial = mats.clay;
if (DEBUG === 'normals') scene.overrideMaterial = mats.normals;
if (DEBUG === 'zones') shared.uDebug.value = 1;
if (DEBUG === 'grain') shared.uDebug.value = 2;
if (DEBUG) { veil.visible = false; dust.visible = false; }

// ── on-screen copy
const copyRoot = document.getElementById('copy');
const copyEls = COPY.map((c) => {
  const el = document.createElement('div');
  el.className = `copy ${c.cls} ${c.pos}`; el.innerHTML = c.text; copyRoot.appendChild(el);
  return { ...c, el };
});
const fadeEl = document.getElementById('fade');
const hud = q.get('hud') === '1' ? document.getElementById('hud') : null;
if (hud) hud.style.display = 'block';

function updateCopy(t) {
  const ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  for (const c of copyEls) {
    const aIn = ss(c.in, c.in + 1.1, t), aOut = 1 - ss(c.out - 0.7, c.out, t);
    const a = aIn * aOut;
    c.el.style.opacity = a.toFixed(3);
    c.el.style.visibility = a > 0.001 ? 'visible' : 'hidden';
    const rise = (1 - aIn) * 0.9;
    if (c.cls === 'rule') { c.el.style.transform = `scaleX(${(0.05 + 0.95 * aIn).toFixed(3)})`; continue; }
    c.el.style.transform = `translateY(calc(${rise.toFixed(3)} * var(--u)))`;
    c.el.style.filter = `blur(${((1 - aIn) * 6 + (1 - aOut) * 3).toFixed(2)}px)`;
    if (c.cls === 'title') c.el.style.letterSpacing = `${(0.16 + 0.14 * (1 - easeOut(aIn))).toFixed(3)}em`;
  }
}
const easeOut = (x) => 1 - Math.pow(1 - x, 3);

// ── sizing (letterboxed 16:9)
function resize() {
  const W = window.innerWidth, H = window.innerHeight;
  let w = Math.min(W, H * PARAMS.frame.aspect); let h = w / PARAMS.frame.aspect;
  w = Math.floor(w); h = Math.floor(h);
  stage.style.width = `${w}px`; stage.style.height = `${h}px`;
  stage.style.setProperty('--u', `${w / 100}px`);
  const pr = Math.min(window.devicePixelRatio || 1, PARAMS.frame.maxPixelRatio);
  renderer.setPixelRatio(pr); renderer.setSize(w, h, true);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (composer) { composer.setPixelRatio(pr); composer.setSize(w, h); }
  dustMat.uniforms.uScale.value = h * pr * 0.9;
}
window.addEventListener('resize', resize); resize();

// ── apply timeline state
const off = (l, f, o) => l.position.set(f.x + o[0], f.y + o[1], f.z + o[2]);
function apply(s) {
  camera.position.copy(s.cam.pos); camera.fov = s.cam.fov; camera.updateProjectionMatrix(); camera.lookAt(s.cam.target);
  const buds = [budA, budB];
  for (let i = 0; i < 2; i++) { buds[i].visible = s.buds[i].visible; buds[i].position.copy(s.buds[i].pos); buds[i].quaternion.copy(s.buds[i].q); }
  kase.lidPivot.rotation.x = -s.lid;
  turntable.rotation.y = s.turntable;
  mats.led.emissiveIntensity = s.led;
  const f = s.focus;
  off(key, f, PARAMS.keyLight.offset); key.target.position.copy(f);
  off(rimC, f, PARAMS.rimCool.offset); rimC.target.position.copy(f);
  off(rimW, f, PARAMS.rimWarm.offset); rimW.target.position.copy(f);
  sweep.position.set(f.x + s.sweepX, f.y + PARAMS.sweep.height, f.z + PARAMS.sweep.depth);
  sweep.target.position.set(f.x + s.sweepX * 0.35, f.y, f.z);
  sweep.intensity = PARAMS.sweep.intensity * s.sweepI;
  scene.environmentRotation.set(0, s.envRot, 0);
  scene.environmentIntensity = s.envInt;
  dustMat.uniforms.uTime.value = s.t;
  fadeEl.style.opacity = s.fade.toFixed(3);
  updateCopy(s.t);
  if (hud) hud.textContent = `${SHOTS[s.shot].name}  t=${s.t.toFixed(2)}s`;
}

// ── loop: starts immediately, wraps at 20 s
let t0 = null, frame = 0;
function tick(now) {
  if (t0 === null) t0 = now;
  const t = FREEZE !== null ? FREEZE % DURATION : ((now - t0) / 1000) % DURATION;
  apply(evaluate(t));
  if (composer) { gradePass.uniforms.uFrame.value = FREEZE !== null ? SEED : frame + SEED; composer.render(); }
  else renderer.render(scene, camera);
  frame++;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
window.__scene = { scene, camera, renderer, evaluate };
