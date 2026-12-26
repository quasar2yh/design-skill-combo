// Entry: renderer, 16:9 stage, take clock (loops every 20 s), debug hooks.
import * as THREE from 'three';
import { U } from './shared.js';
import { buildWorld } from './world.js';
import { buildFauna } from './fauna.js';
import { applyCam, looks, DURATION } from './camera.js';
import { Post } from './post.js';

const Q = new URLSearchParams(location.search);
const fixedT = Q.has('t') ? parseFloat(Q.get('t')) : null;
let budget = Q.has('mp') ? parseFloat(Q.get('mp')) * 1e6 : 1.45e6;      // render pixel budget
const ASPECT = 16 / 9;

const stage = document.getElementById('stage');
const titleEl = document.getElementById('title');
const loader = document.getElementById('loader');

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('shot') });
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, ASPECT, 0.08, 400);
const prevCam = camera.clone();
const world = buildWorld(scene, renderer);
const fauna = buildFauna(scene);
const post = new Post(renderer);

let W = 0, H = 0;
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  let cw = vw, ch = vw / ASPECT;
  if (ch > vh) { ch = vh; cw = vh * ASPECT; }
  stage.style.width = cw + 'px'; stage.style.height = ch + 'px';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = Math.round(cw * dpr), h = Math.round(ch * dpr);
  if (Q.has('w')) { w = parseInt(Q.get('w'), 10); h = Math.round(w / ASPECT); }
  else if (w * h > budget) { const s = Math.sqrt(budget / (w * h)); w = Math.round(w * s); h = Math.round(h * s); }
  if (w === W && h === H) return;
  W = w; H = h;
  renderer.setSize(W, H, false);
  renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
  post.setSize(W, H);
}
resize();
window.addEventListener('resize', resize);

const prevVP = new THREE.Matrix4();
function renderAt(T) {
  U.uT.value = T;
  const c = applyCam(camera, T, ASPECT);
  if (window.__cam) {   // debug: free camera [px,py,pz, lx,ly,lz, fov]
    const k = window.__cam;
    camera.position.set(k[0], k[1], k[2]); camera.up.set(0, 1, 0); camera.lookAt(k[3], k[4], k[5]);
    camera.fov = k[6]; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    prevCam.copy(camera); c.K = 0; c.maxPx = 0;
  }
  if (!window.__cam) applyCam(prevCam, Math.max(0, T - 1 / 48), ASPECT);
  prevVP.multiplyMatrices(prevCam.projectionMatrix, prevCam.matrixWorldInverse);
  world.sky.position.copy(camera.position);
  fauna(T, H);
  const sh = world.sun.shadow;
  if (sh.map && sh.map.depthTexture) { U.uSunShadow.value = sh.map.depthTexture; U.uSunMat.value.copy(sh.matrix); }
  const lk = looks(T);
  post.render(scene, camera, {
    T, prevVP, mb: T < 0.02 ? 0 : 1.0,
    K: c.K, focus: c.focus, maxPx: c.maxPx,
    exposure: lk.exposure, fade: lk.fade, warm: lk.warm, vol: lk.vol, punch: lk.punch, grain: Q.has('nograin') ? 0 : 0.045,
    bloom: 0.075, bloomTh: 0.85,
  });
  // on-screen title (Korean), fades in and out at the start of the take
  const a = Math.min(1, Math.max(0, (T - 1.0) / 0.9)) * Math.min(1, Math.max(0, (4.6 - T) / 0.8));
  titleEl.style.opacity = a.toFixed(3);
}

// the take clock: starts once the first frames are on screen, loops every DURATION seconds
let T = fixedT !== null ? fixedT : 0, last = null, frames = 0, running = false;
let perfAcc = 0, perfN = 0, earlyChecked = false;
function tick(now) {
  requestAnimationFrame(tick);
  if (window.__hold) return;
  if (last === null) last = now;
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (running && fixedT === null) {
    T += dt;
    perfAcc += dt; perfN++;
    // one early check right after the fade-in: drop resolution if this machine is clearly too slow
    if (!earlyChecked && perfAcc > 1.2) {
      earlyChecked = true;
      const fps = perfN / perfAcc;
      if (!Q.has('mp') && !Q.has('w') && fps < 28) { budget *= Math.max(0.45, (fps / 34) ** 2); resize(); }
      perfAcc = 0; perfN = 0;
    }
    if (T >= DURATION) {
      T -= DURATION;
      // adapt the resolution only at the loop point (inside the black fade)
      const fps = perfN / Math.max(perfAcc, 1e-3);
      if (!Q.has('mp') && !Q.has('w') && fps < 40 && budget > 0.5e6) { budget *= 0.72; resize(); }
      perfAcc = 0; perfN = 0;
    }
  }
  renderAt(T);
  frames++;
  if (!running && frames >= 3) {
    running = true; last = null;
    loader.style.opacity = '0';
    window.__ready = true;
  }
}
requestAnimationFrame(tick);

// hooks for headless checks
window.__render = (t) => { loader.style.display = 'none'; renderAt(t); return true; };
