// 배고픈 꼬마 펭귄 — a 20 s looping toon comedy short in three.js.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createWorld, HOLE, WATER_Y } from './world.js';
import { createPenguin } from './penguin.js';
import { createFish } from './fish.js';
import { createFx } from './fx.js';
import { penguinPose, fishPose, cameraAt, CAPTIONS, DURATION } from './timeline.js';
import { win, clamp, easeOutBack, sstep } from './util.js';

const params = new URLSearchParams(location.search);
const stage = document.getElementById('stage');
const canvas = document.getElementById('gl');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.05, 1200);
const world = createWorld(scene, renderer);
const pen = createPenguin(); scene.add(pen.root);
const fish = createFish(); scene.add(fish.root);
const fx = createFx(scene);

// ---------- choreography helpers: where is the penguin's back / head at time t ----------
const tmp = new THREE.Vector3();
function poseAt(t) { pen.apply(penguinPose(t)); pen.root.updateMatrixWorld(true); }
const cache = new Map();
function cached(key, fn) { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key).clone(); }
const A = {
  back: (t) => { poseAt(t); return pen.anchors.backAnchor.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.13, 0)); },
  headTop: (t) => cached('head' + t, () => { poseAt(t); return pen.anchors.headTop.getWorldPosition(new THREE.Vector3()); }),
  dp: (t) => penguinPose(t).dp || 0,
};
// fixed lookups cached once
A.back = ((raw) => (t) => (t === 10.35 || t === 12.42 ? cached('back' + t, () => raw(t)) : raw(t)))(A.back);

// ---------- effects timeline (emitters need the rig, so they are registered here) ----------
const SPLASH_MAIN = new THREE.Vector3(HOLE.x - 0.1, WATER_Y, 0.0);
const SPLASH_FISH = new THREE.Vector3(4.08, WATER_Y, 0.32);
fx.burst({ t0: 9.9, origin: new THREE.Vector3(1.0, 0.05, 0), n: 18, up: [0.8, 1.6], out: [0.5, 1.4], size: [0.03, 0.06], seed: 3, snow: true, life: 0.8 });
fx.burst({ t0: 10.36, origin: new THREE.Vector3(2.2, 0.85, 0), n: 8, up: [0.6, 1.2], out: [0.3, 0.8], size: [0.02, 0.04], seed: 4, snow: true, life: 0.6 });
fx.burst({ t0: 12.66, origin: SPLASH_MAIN, n: 60, up: [2.2, 4.2], out: [0.5, 1.7], size: [0.035, 0.075], seed: 5, life: 1.5 });
fx.crown({ t0: 12.66, center: SPLASH_MAIN, n: 12, radius: 0.4, height: 0.6, dur: 0.6 });
fx.burst({ t0: 13.8, origin: new THREE.Vector3(HOLE.x, WATER_Y, 0), n: 16, up: [1.0, 1.8], out: [0.4, 1.0], size: [0.03, 0.05], seed: 6, life: 0.8 });
fx.burst({ t0: 14.08, origin: (t) => { poseAt(Math.min(t, 14.45)); return pen.anchors.beakTip.getWorldPosition(new THREE.Vector3()); },
  n: 34, dt: 0.011, dir: new THREE.Vector3(0.05, 1, 0.35).normalize(), up: [2.4, 3.2], spread: 0.6, size: [0.03, 0.055], seed: 7, life: 1.2 });
fx.burst({ t0: 14.55, origin: (t) => { poseAt(t); return pen.anchors.head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.25, 0)); },
  n: 30, dt: 0.016, up: [0.8, 1.6], out: [1.2, 2.2], size: [0.025, 0.045], seed: 8, life: 0.9 });
fx.burst({ t0: 15.97, origin: SPLASH_FISH, n: 26, up: [1.6, 2.8], out: [0.3, 0.9], size: [0.03, 0.055], seed: 9, life: 1.2 });
fx.crown({ t0: 15.97, center: SPLASH_FISH, n: 7, radius: 0.16, height: 0.38, dur: 0.45 });
fx.burst({ t0: 12.95, origin: new THREE.Vector3(2.35, 0.05, 0.4), n: 8, up: [0.5, 1.0], out: [0.3, 0.7], size: [0.02, 0.04], seed: 10, snow: true, life: 0.6 });
world.waterMat.uniforms.uSplash.value[0].set(SPLASH_MAIN.x, SPLASH_MAIN.z, 12.66, 1.0);
world.waterMat.uniforms.uSplash.value[1].set(HOLE.x, 0, 13.8, 0.6);
world.waterMat.uniforms.uSplash.value[2].set(SPLASH_FISH.x, SPLASH_FISH.z, 15.97, 0.8);

// ---------- post: MSAA HDR → bloom → grade/vignette/grain → tone map + sRGB ----------
const rt = new THREE.WebGLRenderTarget(16, 9, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(16, 9), 0.2, 0.5, 1.35);
composer.addPass(bloom);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(16, 9) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.2126,0.7152,0.0722));
      c *= mix(vec3(0.96,1.0,1.06), vec3(1.035,1.0,0.96), smoothstep(0.08,0.9,l));   // cool shadows, warm highlights
      c = mix(vec3(l), c, 1.1);                                                       // a little more colour
      vec2 q = vUv - 0.5; q.x *= uRes.x/uRes.y;
      c *= 1.0 - 0.26*smoothstep(0.38, 1.05, length(q));                             // vignette
      float n = fract(sin(dot(floor(vUv*uRes) + fract(uTime*7.13)*97.0, vec2(12.9898,78.233)))*43758.5453);
      c *= 1.0 + (n-0.5)*0.035;                                                       // fine grain
      gl_FragColor = vec4(max(c, 0.0), 1.0);
    }`,
});
composer.addPass(grade);
composer.addPass(new OutputPass());

// ---------- captions ----------
const capLayer = document.getElementById('captions');
const caps = CAPTIONS.map((c) => { const el = document.createElement('div'); el.className = 'cap ' + c.cls; el.textContent = c.text; capLayer.appendChild(el); return { ...c, el }; });
const titleEl = document.getElementById('title'), endEl = document.getElementById('endcard'), fadeEl = document.getElementById('fade');

let W = 16, H = 9;
function resize() {
  const r = stage.getBoundingClientRect();
  W = Math.max(16, Math.round(r.width)); H = Math.max(9, Math.round(r.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / (W * H)));
  renderer.setPixelRatio(dpr);
  renderer.setSize(W, H, false);
  composer.setPixelRatio(dpr);
  composer.setSize(W, H);
  grade.uniforms.uRes.value.set(W * dpr, H * dpr);
  camera.aspect = W / H; camera.updateProjectionMatrix();
  stage.style.setProperty('--u', (W / 100) + 'px');
}
window.addEventListener('resize', resize);
resize();

const proj = new THREE.Vector3();
function toScreen(v) { proj.copy(v).project(camera); return [(proj.x * 0.5 + 0.5) * W, (-proj.y * 0.5 + 0.5) * H, proj.z]; }

function updateCaptions(t, anchors) {
  const u = W / 100;
  for (const c of caps) {
    const on = t >= c.t0 && t <= c.t1;
    if (!on) { if (c.el.style.opacity !== '0') c.el.style.opacity = '0'; continue; }
    let x, y;
    if (Array.isArray(c.at)) { x = c.at[0] * W; y = c.at[1] * H; }
    else { [x, y] = toScreen(anchors[c.at]); }
    x += (c.dx || 0) * u; y += (c.dy || 0) * u;
    const pop = easeOutBack(win(t, c.t0, c.t0 + 0.22), 2.6);
    const out = win(t, c.t1 - 0.18, c.t1);
    const s = Math.max(0.01, pop * (1 + out * 0.25));
    const wob = Math.sin((t - c.t0) * 9) * 2.5 * (1 - win(t, c.t0, c.t0 + 0.6));
    const bw = c.el.offsetWidth, bh = c.el.offsetHeight;
    x = clamp(x, bw * 0.5 + u, W - bw * 0.5 - u); y = clamp(y, bh * 0.5 + u, H - bh * 0.5 - u);
    c.el.style.transform = `translate(${(x - bw / 2).toFixed(1)}px, ${(y - bh / 2).toFixed(1)}px) rotate(${(c.rot || 0) + wob}deg) scale(${s.toFixed(3)})`;
    c.el.style.opacity = (1 - out).toFixed(3);
  }
  // title + end card + loop fade
  const ti = easeOutBack(win(t, 0.3, 0.6), 2.2), to = win(t, 2.45, 2.75);
  titleEl.style.opacity = t < 0.3 || t > 2.75 ? 0 : (1 - to).toFixed(3);
  titleEl.style.transform = `scale(${Math.max(0.01, ti).toFixed(3)}) translateY(${(-to * 3 * u).toFixed(1)}px)`;
  const ei = easeOutBack(win(t, 17.95, 18.3), 2.0);
  endEl.style.opacity = t < 17.95 ? 0 : 1;
  endEl.style.transform = `scale(${Math.max(0.01, ei).toFixed(3)}) rotate(${(-2 + Math.sin(t * 2.2) * 1.2).toFixed(2)}deg)`;
  fadeEl.style.opacity = Math.max(1 - win(t, 0, 0.45), sstep(19.55, 19.98, t)).toFixed(3);
}

// ---------- frame ----------
const anchors = { head: new THREE.Vector3(), belly: new THREE.Vector3(), fish: new THREE.Vector3(), hole: HOLE.clone(), splash2: SPLASH_FISH.clone() };
function renderAt(t) {
  t = ((t % DURATION) + DURATION) % DURATION;
  const F = fishPose(t, A);          // may pose the rig at other times — do it first
  fish.apply(F);
  const P = penguinPose(t);
  pen.apply(P);
  scene.updateMatrixWorld(true);
  const headTop = pen.anchors.headTop.getWorldPosition(new THREE.Vector3());
  anchors.head.copy(headTop);
  pen.anchors.bellyPt.getWorldPosition(anchors.belly);
  anchors.fish.set(F.x, F.y + 0.15, F.z);
  world.waterMat.uniforms.uBob.value.set(HOLE.x, 0, t > 14.0 && P.visible ? 1 : 0);
  fx.update(t, { headTop });

  const c = cameraAt(t, { pen: P });
  camera.position.copy(c.pos);
  camera.lookAt(c.look);
  camera.rotateZ(c.roll);
  camera.fov = c.fov; camera.updateProjectionMatrix();
  world.update(t, H * renderer.getPixelRatio() * camera.projectionMatrix.elements[5] * 0.5);
  grade.uniforms.uTime.value = t;
  composer.render();
  updateCaptions(t, anchors);
  return c;
}

// ---------- clock: autoplay + loop; ?t=12.3 freezes a frame; __seek(t) for tools ----------
const frozen = params.has('t') ? parseFloat(params.get('t')) : null;
let startMs = null, seekT = null;
window.__seek = (t) => { seekT = t; const c = renderAt(t); return c.shot; };
window.__duration = DURATION;
function loop(now) {
  if (seekT === null) {
    if (startMs === null) startMs = now;
    const t = frozen !== null ? frozen : ((now - startMs) / 1000) % DURATION;
    renderAt(t);
    window.__t = t; window.__frames = (window.__frames || 0) + 1;
  }
  requestAnimationFrame(loop);
}
const fontsReady = Promise.race([document.fonts ? document.fonts.load('40px Jua', '꼬마펭귄') : Promise.resolve(), new Promise((r) => setTimeout(r, 2500))]);
fontsReady.then(() => {
  renderAt(0);                       // compile everything before the clock starts
  document.getElementById('loading').classList.add('gone');
  window.__ready = true;
  if (!params.has('noplay')) requestAnimationFrame(loop);
});
