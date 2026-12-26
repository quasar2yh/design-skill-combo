// 펄스 챔버 (Pulse Chamber) — 20-second seamless abstract motion piece.
// Every visual channel is an analytic function of loop time t ∈ [0, 20) driven by
// a silent, deterministic 120 BPM "score" (kick / snare / hi-hat / crash / bass).
//
// URL parameters
//   ?seed=N      deterministic variation (tile sparkles, shard cloud, dust, floor relief)
//   ?q=low       quality tier: 40×40 floor, 1× pixel ratio, half-res bloom, half dust
//   ?post=0      no-post baseline (direct render + tone map, no bloom)
//   ?debug=1     Korean HUD with time, section and envelopes
//   ?field=1     floor field view (R = kick wave, G = snare ring, B = hi-hat sparkle)
//   ?t=12.3      start offset in seconds;  &freeze=1 holds that frame (for stills)
// Keys: D HUD · F field view · P post on/off · Space pause · ←/→ ±0.5 s

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ───────────────────────────── 0. Reproducible inputs ─────────────────────────────
const Q = new URLSearchParams(location.search);
const SEED = (parseInt(Q.get('seed') ?? '20', 10) >>> 0) || 1;
const QUALITY = Q.get('q') === 'low' ? 'low' : 'high';
const START = Math.max(0, parseFloat(Q.get('t') ?? '0') || 0);
const FREEZE = Q.get('freeze') === '1';

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(SEED);

// ───────────────────────────── 1. Parameters by perceptual role ─────────────────────────────
const P = {
  rhythm:   { bpm: 120, loop: 20, kickDecay: 0.16, snareDecay: 0.2, hatDecay: 0.07, crashDecay: 0.55 },
  floor:    { grid: QUALITY === 'low' ? 40 : 56, pitch: 0.9, tile: 0.8, baseH: 0.1, noiseH: 0.22, holeR: 2.2,
              kickAmp: 1.25, kickSpeed: 10, kickWidth: 0.8, kickFade: 1.7,
              snareAmp: 0.5, snareSpeed: 13, crashAmp: 2.0, crashSpeed: 16, bassAmp: 0.55, hatLift: 0.12 },
  // scene-relative HDR hierarchy: crash shock > core heart > lasers > rings > tile fronts > shards > dust
  emission: { tileKick: 1.1, tileSnare: 1.3, tileHat: 2.2, tileCrash: 2.2, tileBass: 0.9,
              core: 2.6, coreEdge: 2.2, ring: 1.7, laser: 2.1, shard: 0.6, shock: 4.5, dust: 1.3 },
  light:    { coreBase: 14, coreKick: 70, coreCrash: 110, sweep: 32, rim: 0.4, key: 0.12, hemi: 0.12, env: 0.02 },
  post:     { bloomStrength: 0.55, bloomRadius: 0.5, bloomThreshold: 1.0, exposure: 1.0, crashExposure: 0.12, fog: 0.028 },
  quality:  { pixelRatio: QUALITY === 'low' ? 1 : Math.min(devicePixelRatio || 1, 2),
              bloomScale: QUALITY === 'low' ? 0.5 : 1.0, dust: QUALITY === 'low' ? 900 : 1800 },
};
const BEAT = 60 / P.rhythm.bpm;          // 0.5 s
const LOOP = P.rhythm.loop;              // 20 s = 40 beats = 10 bars
const TAU = Math.PI * 2;

// ───────────────────────────── 2. Silent score ─────────────────────────────
// bars 0-1 인트로 (hats) · 2-3 그루브 (+kick) · 4-5 빌드업 (+snare, 16th hats, roll, silence)
// 6-8 드롭 (everything, bass) · 9 아웃트로 (half-time kick fading back into the intro)
function buildScore() {
  const kick = [], snare = [], hat = [], crash = [];
  const nBeats = Math.round(LOOP / BEAT);
  for (let b = 0; b < nBeats; b++) {
    const t = b * BEAT, bar = Math.floor(b / 4), q = b % 4;
    if (bar >= 2 && bar <= 8) kick.push({ t, v: q === 0 ? 1 : 0.82 });
    if (bar === 9 && (q === 0 || q === 2)) kick.push({ t, v: q === 0 ? 0.75 : 0.4 });
    if (bar >= 4 && bar <= 8 && (q === 1 || q === 3)) snare.push({ t, v: 1 });
  }
  for (let i = 0; i < 6; i++) {                    // snare roll into the drop
    const t = 11 + i * 0.125;
    if (Math.abs(t - 11.5) > 1e-6) snare.push({ t, v: 0.3 + 0.12 * i });
  }
  const s16 = BEAT / 4;
  for (let i = 0; i < Math.round(LOOP / s16); i++) {
    const t = i * s16, pos = i % 4, bar = Math.floor(t / 2);
    if (t >= 11.74 && t < 12) continue;            // the held breath before the drop
    const dense = bar >= 4 && bar <= 8;
    if (pos === 2) hat.push({ t, v: bar < 2 ? 0.7 : 1 });
    else if (pos === 0) hat.push({ t, v: bar < 2 ? 0.35 : 0.5 });
    else if (dense) hat.push({ t, v: 0.28 });
  }
  crash.push({ t: 8, v: 0.35 }, { t: 12, v: 1 }, { t: 16, v: 0.7 });
  for (const l of [kick, snare, hat, crash]) l.sort((a, b) => a.t - b.t);
  return { kick, snare, hat, crash };
}
const SCORE = buildScore();

// age of an event at loop time t, wrapping through the loop seam so motion is continuous
const wrapAge = (t, te) => (((t - te) % LOOP) + LOOP) % LOOP;
function envelope(list, t, decay, window = decay * 8) {
  let e = 0;
  for (const ev of list) {
    const age = wrapAge(t, ev.t);
    if (age < window) e = Math.max(e, ev.v * Math.exp(-age / decay));
  }
  return e;
}
function active(list, t, window, out) {
  out.length = 0;
  for (const ev of list) { const age = wrapAge(t, ev.t); if (age < window) out.push(age, ev.v); }
  return out;
}

// ───────────────────────────── 3. Easing, smoothing, palette ─────────────────────────────
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const EASE = {
  linear: (u) => u,
  inOutSine: (u) => 0.5 - 0.5 * Math.cos(Math.PI * u),
  inCubic: (u) => u * u * u,
  outQuad: (u) => 1 - (1 - u) * (1 - u),
  inOutCubic: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  outBack: (u) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); },
  outExpo: (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)),
};

// hue keys [time, hueA, hueB]; hard swaps land on the 12 s and 16 s downbeats
const PALETTE = [[0, .60, .50], [8, .64, .53], [11.999, .72, .80], [12, .93, .07], [15.999, .96, .11],
                 [16, .52, .89], [18, .53, .86], [20, .60, .50]];
function paletteAt(t, outA, outB) {
  let i = 0; while (i < PALETTE.length - 2 && t >= PALETTE[i + 1][0]) i++;
  const [t0, a0, b0] = PALETTE[i], [t1, a1, b1] = PALETTE[i + 1];
  const u = clamp01((t - t0) / (t1 - t0));
  outA.setHSL(lerp(a0, a1, u) % 1, 0.85, 0.55);
  outB.setHSL(lerp(b0, b1, u) % 1, 0.9, 0.55);
}

// section energies (all return to the intro state at t → 20 for a seamless loop)
function sections(t) {
  const build = t >= 8 && t < 12 ? smooth(8, 12, t) : 0;
  const drop = t < 12 ? 0 : 1 - smooth(18, 19.5, t);
  const vis = smooth(8, 9.5, t) * (1 - smooth(18.2, 19.6, t));      // rings / shards presence
  const master = t >= 11.7 && t < 12 ? 1 - 0.82 * smooth(11.7, 11.78, t) : 1;   // silence before drop
  return { build, drop, vis, master };
}
const SECTION_NAMES = [[4, '인트로'], [8, '그루브'], [12, '빌드업'], [18, '드롭'], [20, '아웃트로']];

// ───────────────────────────── 4. Renderer, scene, framing ─────────────────────────────
const stage = document.getElementById('stage');
const hud = document.getElementById('hud');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(P.quality.pixelRatio);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = P.post.exposure;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
const BG = new THREE.Color(0x04050b);
scene.background = BG;
scene.fog = new THREE.FogExp2(BG, P.post.fog);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 200);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(16, 9), P.post.bloomStrength, P.post.bloomRadius, P.post.bloomThreshold);
composer.addPass(bloom);
composer.addPass(new OutputPass());

function resize() {
  const w = Math.floor(Math.min(innerWidth, innerHeight * 16 / 9));
  const h = Math.floor(w * 9 / 16);
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  renderer.setSize(w, h, false);
  composer.setPixelRatio(P.quality.pixelRatio);
  composer.setSize(w, h);
  const pr = P.quality.pixelRatio * P.quality.bloomScale;
  bloom.setSize(Math.max(1, Math.floor(w * pr)), Math.max(1, Math.floor(h * pr)));
}
addEventListener('resize', resize);
resize();

// ───────────────────────────── 5. Lights ─────────────────────────────
const hemi = new THREE.HemisphereLight(0x2a3a66, 0x050608, P.light.hemi);
const key = new THREE.DirectionalLight(0xbfd4ff, P.light.key); key.position.set(6, 14, 8);
const rim = new THREE.DirectionalLight(0xffffff, P.light.rim); rim.position.set(-10, 6, -12);
const CORE_Y = 3.2;
const coreLight = new THREE.PointLight(0xffffff, 0, 45, 2); coreLight.position.set(0, CORE_Y, 0);
const sweepLight = new THREE.PointLight(0xffffff, 0, 26, 2);
scene.add(hemi, key, rim, coreLight, sweepLight);

// ───────────────────────────── 6. Floor: instanced LED columns ─────────────────────────────
const G = P.floor.grid, N = G * G;
const tileGeo = new THREE.BoxGeometry(P.floor.tile, 1, P.floor.tile).translate(0, 0.5, 0);
const glowArr = new Float32Array(N * 3), dbgArr = new Float32Array(N * 3);
const glowAttr = new THREE.InstancedBufferAttribute(glowArr, 3).setUsage(THREE.DynamicDrawUsage);
const dbgAttr = new THREE.InstancedBufferAttribute(dbgArr, 3).setUsage(THREE.DynamicDrawUsage);
tileGeo.setAttribute('aGlow', glowAttr);
tileGeo.setAttribute('aDbg', dbgAttr);
const floorUniforms = { uDebug: { value: Q.get('field') === '1' ? 1 : 0 } };
const tileMat = new THREE.MeshStandardMaterial({ color: 0x0a0c13, roughness: 0.5, metalness: 0.3, envMapIntensity: P.light.env });
tileMat.onBeforeCompile = (sh) => {
  sh.uniforms.uDebug = floorUniforms.uDebug;
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec3 aGlow; attribute vec3 aDbg;\nvarying vec3 vGlow; varying vec3 vDbg; varying float vTop;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow; vDbg = aDbg; vTop = step(0.5, normal.y);');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform float uDebug;\nvarying vec3 vGlow; varying vec3 vDbg; varying float vTop;')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow * mix(0.12, 1.0, vTop);')
    .replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif (uDebug > 0.5) gl_FragColor = vec4(vDbg * mix(0.35, 1.0, vTop), 1.0);');
};
const floor = new THREE.InstancedMesh(tileGeo, tileMat, N);
floor.frustumCulled = false;
scene.add(floor);

const TX = new Float32Array(N), TZ = new Float32Array(N), TR = new Float32Array(N), TC = new Float32Array(N), TN = new Float32Array(N);
const TV = new Uint8Array(N);
{
  const ph = [rand() * TAU, rand() * TAU, rand() * TAU];
  for (let i = 0; i < N; i++) {
    const gx = i % G, gz = Math.floor(i / G);
    const x = (gx - (G - 1) / 2) * P.floor.pitch, z = (gz - (G - 1) / 2) * P.floor.pitch;
    TX[i] = x; TZ[i] = z; TR[i] = Math.hypot(x, z); TC[i] = Math.max(Math.abs(x), Math.abs(z));
    TN[i] = clamp01(0.5 + 0.35 * Math.sin(x * 0.33 + ph[0]) * Math.cos(z * 0.29 + ph[1]) + 0.15 * Math.sin((x + z) * 0.8 + ph[2]) + (rand() - 0.5) * 0.3);
    TV[i] = TR[i] > P.floor.holeR ? 1 : 0;
  }
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: 0x07080d, roughness: 0.7, metalness: 0.2, envMapIntensity: 0.04 }));
scene.add(ground);

// hi-hat sparkle picks: each hat event owns a seeded tile set
const validTiles = []; for (let i = 0; i < N; i++) if (TV[i] && TR[i] < G * P.floor.pitch * 0.5) validTiles.push(i);
SCORE.hat.forEach((h) => {
  const n = Math.round(6 + h.v * 12);
  h.tiles = Array.from({ length: n }, () => validTiles[Math.floor(rand() * validTiles.length)]);
});

// ───────────────────────────── 7. Core: exploded icosahedral shell ─────────────────────────────
const coreGroup = new THREE.Group(); coreGroup.position.y = CORE_Y; scene.add(coreGroup);
function buildPlates(radius, inset, thick) {
  const ico = new THREE.IcosahedronGeometry(radius, 0);
  const p = ico.getAttribute('position');
  const plates = [];
  for (let f = 0; f < p.count; f += 3) {
    const v = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(p, f + k));
    const c = v[0].clone().add(v[1]).add(v[2]).multiplyScalar(1 / 3);
    const n = c.clone().normalize();
    const o = v.map((x) => x.clone().lerp(c, inset).sub(c));
    const back = n.clone().multiplyScalar(-thick);
    const inn = o.map((x) => x.clone().lerp(new THREE.Vector3(), 0.12).add(back));
    const center = n.clone().multiplyScalar(-thick * 0.5);
    const verts = [];
    const tri = (a, b, d) => {
      const nn = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a));
      const mid = a.clone().add(b).add(d).multiplyScalar(1 / 3).sub(center);
      if (nn.dot(mid) < 0) verts.push(a, d, b); else verts.push(a, b, d);
    };
    tri(o[0], o[1], o[2]); tri(inn[0], inn[1], inn[2]);
    for (let e = 0; e < 3; e++) { const e2 = (e + 1) % 3; tri(o[e], o[e2], inn[e2]); tri(o[e], inn[e2], inn[e]); }
    const g = new THREE.BufferGeometry().setFromPoints(verts); g.computeVertexNormals();
    plates.push({ geo: g, c, n });
  }
  return plates;
}
const plateMat = new THREE.MeshStandardMaterial({ color: 0x1b1f2b, metalness: 0.85, roughness: 0.26, envMapIntensity: 0.55, emissive: 0x000000 });
const plates = buildPlates(1.35, 0.07, 0.12).map(({ geo, c, n }) => {
  const m = new THREE.Mesh(geo, plateMat); m.userData = { c, n }; coreGroup.add(m); return m;
});
const heartMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const heart = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 3), heartMat);
coreGroup.add(heart);
const edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff });
const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.98, 0)), edgeMat);
coreGroup.add(edges);

// ───────────────────────────── 8. Rings (snare-stepped gimbals) ─────────────────────────────
const rings = [];
for (let i = 0; i < 4; i++) {
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(2.9 + i * 0.78, 0.028 + 0.006 * i, 10, 220), mat);
  const base = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 + (rand() - 0.5) * 0.9, rand() * TAU, (rand() - 0.5) * 0.6));
  const axis = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
  mesh.position.y = CORE_Y;
  scene.add(mesh);
  rings.push({ mesh, mat, base, axis, dir: i % 2 ? -1 : 1 });
}

// ───────────────────────────── 9. Laser fan (beat-ticked sweep) ─────────────────────────────
const laserGroup = new THREE.Group(); laserGroup.position.y = CORE_Y; scene.add(laserGroup);
const laserMats = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
const laserGeo = new THREE.BoxGeometry(0.035, 0.035, 42).translate(0, 0, 21 + 1.6);
for (let i = 0; i < 16; i++) {
  const pivot = new THREE.Group();
  pivot.rotation.set(i % 2 ? 0.16 : -0.07, (i / 16) * TAU, 0, 'YXZ');
  pivot.add(new THREE.Mesh(laserGeo, laserMats[i % 2]));
  laserGroup.add(pivot);
}

// ───────────────────────────── 10. Shard cloud ─────────────────────────────
const SHARDS = 180;
const shardMat = new THREE.MeshStandardMaterial({ color: 0x3a4258, metalness: 0.8, roughness: 0.32, flatShading: true, emissive: 0xffffff, emissiveIntensity: 0, envMapIntensity: 0.35 });
shardMat.onBeforeCompile = (sh) => {
  sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor;');
};
const shards = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.16, 0), shardMat, SHARDS);
shards.frustumCulled = false;
const shardData = [];
for (let i = 0; i < SHARDS; i++) {
  shardData.push({ r: 6.2 + rand() * 4, lat: (rand() - 0.5) * 1.1, ph: rand() * TAU, k: rand() < 0.5 ? 1 : -2,
                   s: 0.5 + rand() * 0.9, spin: new THREE.Vector3(rand(), rand(), rand()).normalize(), useB: rand() < 0.45 });
  shards.setColorAt(i, new THREE.Color(1, 1, 1));
}
scene.add(shards);

// ───────────────────────────── 11. Crash shock ring ─────────────────────────────
const shockMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
const shock = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 256).rotateX(Math.PI / 2), shockMat);
shock.position.y = 0.9;
scene.add(shock);

// ───────────────────────────── 12. Dust (hat-twinkled points) ─────────────────────────────
const DUST = P.quality.dust, DUST_H = 14;
const dustSeed = new Float32Array(DUST * 4);
for (let i = 0; i < DUST; i++) {
  const r = 3.5 + Math.sqrt(rand()) * 24, a = rand() * TAU;
  dustSeed.set([Math.cos(a) * r, Math.sin(a) * r, rand() * DUST_H, rand()], i * 4);
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DUST * 3), 3));
dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dustSeed, 4));
const dustMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uHat: { value: 0 }, uBright: { value: 1 }, uPx: { value: 1 },
              uColA: { value: new THREE.Color() }, uColB: { value: new THREE.Color() }, uFog: { value: P.post.fog } },
  vertexShader: /* glsl */`
    attribute vec4 aSeed; uniform float uTime, uHat, uBright, uPx, uFog; uniform vec3 uColA, uColB;
    varying vec3 vCol;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      float H = ${DUST_H.toFixed(1)};
      float k = 1.0 + floor(aSeed.w * 2.0);                       // 1 or 2 rises per loop, so periodic
      float y = mod(aSeed.z + uTime * H * k / ${LOOP.toFixed(1)}, H);
      vec4 mv = modelViewMatrix * vec4(aSeed.x, y - 0.5, aSeed.y, 1.0);
      gl_Position = projectionMatrix * mv;
      float sel = step(0.82, hash(vec2(aSeed.w * 91.7, floor(uTime * 4.0 + 0.01))));   // new subset each 8th
      float fade = smoothstep(0.0, 1.5, y) * smoothstep(H, H - 2.0, y);
      float d = -mv.z, fog = exp(-pow(uFog * d, 2.0));
      vCol = mix(uColA, uColB, step(0.5, fract(aSeed.w * 7.31))) * uBright * (0.18 + sel * uHat * 2.2) * fade * fog;
      gl_PointSize = (0.9 + aSeed.w * 1.6) * uPx * 26.0 / max(d, 0.5);
    }`,
  fragmentShader: /* glsl */`
    varying vec3 vCol;
    void main(){
      float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
      gl_FragColor = vec4(vCol * a, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
const dust = new THREE.Points(dustGeo, dustMat);
dust.frustumCulled = false;
scene.add(dust);

// ───────────────────────────── 13. Camera direction ─────────────────────────────
// Four shots. Hard cuts on the 12 s drop and the 16 s crash; shot 4 lands exactly on
// shot 1's opening pose with zero velocity, so the loop seam is invisible.
const POSE0 = { az: 0.35, el: 0.42, R: 30, ty: 1.6, fov: 34 };
const SHOTS = [
  { t0: 0, t1: 8, a: POSE0, b: { az: 1.7, el: 0.2, R: 17, ty: 2.6, fov: 38 }, ease: { default: 'inOutSine' } },
  { t0: 8, t1: 12, a: { az: 1.7, el: 0.2, R: 17, ty: 2.6, fov: 38 }, b: { az: 3.9, el: 0.6, R: 11.5, ty: 3.0, fov: 31 }, ease: { az: 'inCubic', default: 'inOutSine' } },
  { t0: 12, t1: 16, a: { az: -0.5, el: 0.12, R: 12.5, ty: 2.0, fov: 52 }, b: { az: -2.3, el: 0.2, R: 9.5, ty: 2.9, fov: 46 }, ease: { default: 'outQuad' } },
  { t0: 16, t1: 20, a: { az: -2.7, el: 1.22, R: 13, ty: 0.0, fov: 42 }, b: POSE0, ease: { default: 'inOutCubic' } },
];
const camTarget = new THREE.Vector3();
function directCamera(t, env, sec) {
  const shot = SHOTS.find((s) => t >= s.t0 && t < s.t1) ?? SHOTS[SHOTS.length - 1];
  const u = clamp01((t - shot.t0) / (shot.t1 - shot.t0));
  const ch = (k) => lerp(shot.a[k], shot.b[k], EASE[shot.ease[k] ?? shot.ease.default](u));
  const az = ch('az'), el = ch('el'), R = ch('R'), ty = ch('ty');
  // periodic hand-held float (integer cycles per loop) + kick nudge + crash shake
  const fl = 0.08 * Math.sin(TAU * t / 10) + 0.05 * Math.sin(TAU * t / 4 + 1.3);
  const shake = 0.045 * env.kick * (0.5 + sec.drop) + 0.22 * env.crash * Math.sin(t * 57.0);
  camera.position.set(R * Math.cos(el) * Math.sin(az) + fl, R * Math.sin(el) + ty + shake + 0.6 * fl, R * Math.cos(el) * Math.cos(az));
  camTarget.set(0, ty + 0.5 * shake, 0);
  camera.lookAt(camTarget);
  camera.fov = ch('fov') - 1.6 * env.kick * sec.drop + 2.5 * env.crash;
  camera.updateProjectionMatrix();
  return SHOTS.indexOf(shot) + 1;
}

// ───────────────────────────── 14. Per-frame evaluation ─────────────────────────────
const colA = new THREE.Color(), colB = new THREE.Color(), tmpC = new THREE.Color();
const WHITE = new THREE.Color(1, 1, 1);
const hatBuf = new Float32Array(N);
const aK = [], aS = [], aC = [];
const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
const state = {};

function update(t) {
  const sec = sections(t);
  const env = {
    kick: envelope(SCORE.kick, t, P.rhythm.kickDecay),
    snare: envelope(SCORE.snare, t, P.rhythm.snareDecay),
    hat: envelope(SCORE.hat, t, P.rhythm.hatDecay),
    crash: envelope(SCORE.crash, t, P.rhythm.crashDecay),
  };
  const bass = sec.drop * (0.5 + 0.5 * Math.cos(TAU * (t / BEAT - 0.5) / 1));  // offbeat pump in the drop
  const m = sec.master;
  paletteAt(t, colA, colB);
  Object.assign(state, { t, sec, env, bass });

  // floor field
  const F = P.floor, E = P.emission;
  active(SCORE.kick, t, 2.6, aK); active(SCORE.snare, t, 1.2, aS); active(SCORE.crash, t, 3.0, aC);
  hatBuf.fill(0);
  for (const h of SCORE.hat) {
    const age = wrapAge(t, h.t);
    if (age < 0.5) { const g = h.v * Math.exp(-age / 0.09); for (const i of h.tiles) hatBuf[i] += g; }
  }
  const mA = floor.instanceMatrix.array;
  const bassPhase = TAU * t / BEAT * 0.5;
  for (let i = 0; i < N; i++) {
    const o = i * 16;
    if (!TV[i]) { mA[o] = 0; mA[o + 5] = 0; mA[o + 10] = 0; mA[o + 15] = 1; continue; }
    const r = TR[i];
    let k = 0, s = 0, c = 0;
    for (let j = 0; j < aK.length; j += 2) {
      const age = aK[j], d = r - age * F.kickSpeed;
      k += aK[j + 1] * Math.exp(-age * F.kickFade - (d * d) / (F.kickWidth * F.kickWidth));
    }
    for (let j = 0; j < aS.length; j += 2) {
      const age = aS[j], d = TC[i] - (2.4 + age * F.snareSpeed);
      s += aS[j + 1] * Math.exp(-age / 0.3 - d * d * 2.0);
    }
    for (let j = 0; j < aC.length; j += 2) {
      const age = aC[j], d = r - age * F.crashSpeed;
      c += aC[j + 1] * Math.exp(-age * 0.9 - d * d * 0.25);
    }
    const band = 0.5 + 0.5 * Math.sin(r * 0.55 - bassPhase);
    const b = sec.drop * band * band * band * band * band * band * Math.exp(-r * 0.05) * (0.35 + 0.65 * bass);
    const hh = hatBuf[i];
    const h = F.baseH + F.noiseH * TN[i] + F.kickAmp * k + F.snareAmp * s + F.crashAmp * c + F.bassAmp * b + F.hatLift * Math.min(hh, 1);
    mA[o] = 1; mA[o + 5] = h; mA[o + 10] = 1; mA[o + 12] = TX[i]; mA[o + 13] = 0; mA[o + 14] = TZ[i]; mA[o + 15] = 1;
    const gk = (k * E.tileKick + b * E.tileBass) * m, gs = s * E.tileSnare * m, gh = hh * E.tileHat * m, gc = c * E.tileCrash;
    glowArr[i * 3]     = colA.r * gk + colB.r * gs + (0.75 * gh + gc);
    glowArr[i * 3 + 1] = colA.g * gk + colB.g * gs + (0.9 * gh + gc);
    glowArr[i * 3 + 2] = colA.b * gk + colB.b * gs + (1.0 * gh + gc);
    dbgArr[i * 3] = Math.min(1, k + c); dbgArr[i * 3 + 1] = Math.min(1, s); dbgArr[i * 3 + 2] = Math.min(1, hh);
  }
  floor.instanceMatrix.needsUpdate = true; glowAttr.needsUpdate = true; dbgAttr.needsUpdate = true;

  // core
  const breath = 0.5 + 0.5 * Math.sin(TAU * t / 4);
  const off = 0.06 + 0.45 * env.kick + 1.5 * env.crash + 0.15 * env.snare + 0.18 * sec.drop + 0.04 * breath;
  for (const p of plates) p.position.copy(p.userData.c).addScaledVector(p.userData.n, off);
  coreGroup.rotation.set(0.35 * Math.sin(TAU * t / 10) + 0.2 * env.snare, TAU * t / 10, 0.15 * Math.sin(TAU * t / 5));
  edges.rotation.set(-TAU * t / 20, -TAU * t / 5, 0);
  edges.scale.setScalar(1 + 0.25 * env.kick + 0.6 * env.crash);
  const heartI = (0.6 + 0.5 * breath + E.core * env.kick + 1.0 * env.crash + 0.6 * sec.build) * m;
  heartMat.color.copy(colA).lerp(WHITE, 0.15 + 0.3 * env.crash).multiplyScalar(heartI);
  edgeMat.color.copy(colB).multiplyScalar(E.coreEdge * (0.35 + 0.65 * Math.max(env.kick, env.snare, sec.build)) * m);
  heart.scale.setScalar(1 + 0.18 * env.kick + 0.4 * env.crash);
  plateMat.emissive.copy(colA).multiplyScalar(0.05 + 0.25 * env.kick * m);

  // lights
  const L = P.light;
  coreLight.color.copy(colA);
  coreLight.intensity = (L.coreBase * (0.5 + 0.5 * breath) + L.coreKick * env.kick + L.coreCrash * env.crash) * m;
  sweepLight.color.copy(colB);
  sweepLight.intensity = L.sweep * sec.drop * (0.5 + 0.5 * bass) * m;
  sweepLight.position.set(9 * Math.cos(TAU * t / 2), 1.3, 9 * Math.sin(TAU * t / 2));
  rim.color.copy(colB); rim.intensity = L.rim * (0.6 + 0.8 * sec.drop) * m;
  hemi.intensity = L.hemi * m;

  // rings: each snare advances a quarter turn with an overshooting settle
  for (let i = 0; i < rings.length; i++) {
    const R = rings[i];
    let ang = 0;
    for (const sn of SCORE.snare) if (t >= sn.t) ang += sn.v * EASE.outBack(clamp01((t - sn.t) / 0.32));
    ang = ang * (Math.PI / 2) * R.dir + TAU * t / 20 * (i + 1) * 0.5;
    q.setFromAxisAngle(R.axis, ang);
    R.mesh.quaternion.copy(R.base).premultiply(q);
    const grow = smooth(8 + 0.45 * i, 9.2 + 0.45 * i, t) * (1 - smooth(18.2 + 0.2 * i, 19.4 + 0.1 * i, t));
    R.mesh.scale.setScalar(Math.max(1e-4, grow * (1 + 0.04 * env.kick + 0.25 * env.crash)));
    R.mesh.visible = grow > 1e-3;
    R.mat.color.copy(i % 2 ? colB : colA).multiplyScalar(E.ring * (0.45 + 0.9 * env.snare + 0.4 * env.hat + 0.4 * sec.drop) * m);
  }

  // lasers: rotation ticks forward on every beat
  const beats = t / BEAT;
  laserGroup.rotation.y = (Math.floor(beats) + EASE.outExpo(beats % 1)) * (Math.PI / 8) * (t >= 12 ? -1 : 1) * 0.5;
  laserGroup.rotation.x = 0.12 * Math.sin(TAU * t / 2);
  const laserI = E.laser * (0.18 * sec.build + sec.drop * (0.35 + 0.7 * env.snare + 0.45 * env.hat) + 0.3 * env.crash) * m;
  laserMats[0].color.copy(colA).multiplyScalar(laserI);
  laserMats[1].color.copy(colB).multiplyScalar(laserI * 0.8);
  laserGroup.visible = laserI > 1e-3;

  // shards
  for (let i = 0; i < SHARDS; i++) {
    const d = shardData[i];
    const rr = d.r * (1 + 0.06 * env.kick + 0.55 * env.crash + 0.12 * sec.drop * bass);
    const a = d.ph + d.k * TAU * t / 20;
    v3.set(Math.cos(a) * Math.cos(d.lat) * rr, CORE_Y + Math.sin(d.lat) * rr * 0.6, Math.sin(a) * Math.cos(d.lat) * rr);
    q2.setFromAxisAngle(d.spin, d.ph + TAU * t / 5 * (d.k > 0 ? 1 : -1) + env.snare * 0.8);
    s3.setScalar(Math.max(1e-4, sec.vis * d.s * (1 + 0.35 * env.kick)));
    mtx.compose(v3, q2, s3); shards.setMatrixAt(i, mtx);
    tmpC.copy(d.useB ? colB : colA); shards.setColorAt(i, tmpC);
  }
  shards.instanceMatrix.needsUpdate = true; shards.instanceColor.needsUpdate = true;
  shardMat.emissiveIntensity = E.shard * (0.25 + 0.6 * env.hat + 0.8 * env.kick * sec.drop) * m;
  shards.visible = sec.vis > 1e-3;

  // shock ring from the latest crash
  let cAge = 99, cV = 0;
  for (const c of SCORE.crash) { const a = wrapAge(t, c.t); if (a < cAge) { cAge = a; cV = c.v; } }
  const sr = 1.5 + cAge * 17;
  shock.scale.set(sr, 1, sr);
  shockMat.color.copy(WHITE).lerp(colB, 0.4).multiplyScalar(E.shock * cV * Math.exp(-cAge * 2.2));
  shock.visible = cAge < 2.5;

  // dust
  dustMat.uniforms.uTime.value = t;
  dustMat.uniforms.uHat.value = env.hat;
  dustMat.uniforms.uBright.value = E.dust * m * (0.7 + 0.6 * sec.drop);
  dustMat.uniforms.uPx.value = renderer.getPixelRatio() * (renderer.domElement.height / renderer.getPixelRatio()) / 720;
  dustMat.uniforms.uColA.value.copy(colA); dustMat.uniforms.uColB.value.copy(colB);

  // exposure: a brief camera response to the crash, and a held breath before the drop
  renderer.toneMappingExposure = P.post.exposure * (1 + P.post.crashExposure * env.crash) * (0.55 + 0.45 * m);

  state.shot = directCamera(t, env, sec);
}

// ───────────────────────────── 15. Clock, debug controls, loop ─────────────────────────────
let usePost = Q.get('post') !== '0';
let paused = FREEZE, pausedT = START % LOOP;
let origin = performance.now() - START * 1000;
const nowT = () => (paused ? pausedT : ((((performance.now() - origin) / 1000) % LOOP) + LOOP) % LOOP);
if (Q.get('debug') === '1') hud.style.display = 'block';

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'd') hud.style.display = hud.style.display === 'none' ? 'block' : 'none';
  else if (k === 'f') floorUniforms.uDebug.value = 1 - floorUniforms.uDebug.value;
  else if (k === 'p') usePost = !usePost;
  else if (e.code === 'Space') {
    if (paused) { origin = performance.now() - pausedT * 1000; paused = false; } else { pausedT = nowT(); paused = true; }
    e.preventDefault();
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    const dt = e.key === 'ArrowRight' ? 0.5 : -0.5;
    if (paused) pausedT = (((pausedT + dt) % LOOP) + LOOP) % LOOP; else origin -= dt * 1000;
  }
});

const bar = (x) => '█'.repeat(Math.round(clamp01(x) * 12)).padEnd(12, '·');
let hudTimer = 0, frames = 0, fpsT = performance.now(), fps = 0;
function drawHud() {
  const s = state, name = SECTION_NAMES.find(([end]) => s.t < end)[1];
  hud.textContent =
    `시간      ${s.t.toFixed(2)} / ${LOOP}초   (${Math.floor(s.t / BEAT) + 1}박 / 40박)\n` +
    `구간      ${name}   ·   샷 ${s.shot}\n` +
    `킥        ${bar(s.env.kick)}\n스네어    ${bar(s.env.snare)}\n하이햇    ${bar(s.env.hat)}\n` +
    `크래시    ${bar(s.env.crash)}\n베이스    ${bar(s.bass)}\n` +
    `빌드업    ${bar(s.sec.build)}\n드롭      ${bar(s.sec.drop)}\n\n` +
    `시드 ${SEED} · 품질 ${QUALITY === 'low' ? '낮음' : '높음'} · 후처리 ${usePost ? '켜짐' : '꺼짐'} · 바닥 필드 ${floorUniforms.uDebug.value ? '켜짐' : '꺼짐'} · ${fps} fps\n` +
    `D 표시  F 바닥 필드(빨강 킥 · 초록 스네어 · 파랑 하이햇)  P 후처리  Space 일시정지  ←/→ 0.5초 이동`;
}

function frame(now) {
  const t = nowT();
  update(t);
  if (usePost) composer.render(); else renderer.render(scene, camera);
  frames++;
  if (now - fpsT > 1000) { fps = Math.round(frames * 1000 / (now - fpsT)); frames = 0; fpsT = now; }
  if (hud.style.display !== 'none' && now - hudTimer > 100) { hudTimer = now; drawHud(); }
  window.__pulse = { t, ready: true };
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
