// 칠석 — Ojakgyo. A 20-second looping three.js scene.
import * as THREE from 'three';
import { DURATION, sstep } from './util.js';
import { createSky, MOON_DIR } from './sky.js';
import { createRiver } from './river.js';
import { createClouds } from './clouds.js';
import { createBirds, createBridgeBase } from './birds.js';
import { createLovers } from './people.js';
import { createFx } from './fx.js';
import { createPost } from './post.js';
import { shotAt, handheld } from './shots.js';

const params = new URLSearchParams(location.search);
let FIXED_T = params.has('t') ? parseFloat(params.get('t')) : null;

const stage = document.getElementById('stage');
const canvas = document.getElementById('c');
const titleEl = document.getElementById('title');
const capEl = document.getElementById('caption');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x000000, 1);

const FOG = new THREE.Color(0x0a1024);
const U = {
  uTime: { value: 0 },
  uMeet: { value: 0 },
  uPx: { value: 1 },
  uScale: { value: 1000 },
  uRain: { value: 0 },
  uMoonDir: { value: MOON_DIR.clone() },
  uFogCol: { value: FOG },
  uFogD: { value: 0.0045 },
};

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(FOG, 0.0045);
const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 4000);

// light: moonlight, sky above and the glow of the star river below
scene.add(new THREE.HemisphereLight(0x34437a, 0x4f78d0, 1.15));
const moon = new THREE.DirectionalLight(0xc8d4ff, 1.1);
moon.position.copy(MOON_DIR).multiplyScalar(50);
scene.add(moon);
const riverUp = new THREE.DirectionalLight(0x6f9cff, 0.9);
riverUp.position.set(0, -40, -10);
scene.add(riverUp);
const backRim = new THREE.DirectionalLight(0xffd6a8, 0.55);
backRim.position.set(0, 12, -40);
scene.add(backRim);

const sky = createSky(U);
const river = createRiver(U);
const clouds = createClouds(U);
const birds = createBirds(U);
const lovers = createLovers(U);
const fx = createFx(U);
scene.add(sky.group, river.group, clouds.group, birds.mesh, createBridgeBase(U), lovers.group, fx.group);

const post = createPost(renderer, scene, camera);

let W = 0, H = 0;
function resize() {
  const r = stage.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(320, Math.min(1920, Math.round(r.width * dpr)));
  const h = Math.round((w * 9) / 16);
  if (w === W && h === H) return;
  W = w;
  H = h;
  renderer.setSize(w, h, false);
  post.setSize(w, h);
  stage.style.setProperty('--fs', `${r.width / 100}px`);
}
window.addEventListener('resize', resize);
resize();

function frame(T) {
  U.uTime.value = T;
  const shot = shotAt(T);
  const u = (T - shot.t0) / (shot.t1 - shot.t0);

  // world first (camera of shots 3/4 follows the lovers)
  const meet = lovers.update(T, shot.aura);
  birds.update(T);
  clouds.update(T);

  const c = shot.cam(u, T);
  const hh = handheld(T, shot.hand);
  camera.position.copy(c.pos).add(hh.dp);
  const look = c.look.clone();
  const dist = look.distanceTo(camera.position);
  look.addScaledVector(hh.dl, dist);
  camera.up.set(Math.sin(hh.roll), Math.cos(hh.roll), 0);
  camera.lookAt(look);
  camera.fov = c.fov;
  camera.updateProjectionMatrix();
  sky.update(T, camera, meet);

  U.uPx.value = H / 1080;
  U.uScale.value = H / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  U.uRain.value = sstep(16.3, 17.6, T);

  const fade = sstep(0.0, 0.85, T) * (1 - sstep(19.25, 19.96, T));
  post.film.uniforms.uFade.value = fade;
  post.film.uniforms.uTime.value = T;
  post.film.uniforms.uWarm.value = meet;
  post.film.uniforms.uExposure.value = 1.0 + 0.08 * meet;
  post.bloom.strength = shot.bloom;

  titleEl.style.opacity = (sstep(0.7, 1.7, T) * (1 - sstep(4.0, 4.9, T))).toFixed(3);
  capEl.style.opacity = (sstep(16.9, 17.8, T) * (1 - sstep(18.9, 19.5, T))).toFixed(3);

  post.composer.render();
}

// ---- clock: starts by itself, loops every 20 s ----
let start = 0;
function tick(now) {
  const T = FIXED_T !== null ? FIXED_T : ((now - start) / 1000) % DURATION;
  frame(T);
  requestAnimationFrame(tick);
}

window.__seek = (t) => { FIXED_T = t; frame(t); };

async function boot() {
  // compile everything before the clock starts so the first second is not eaten by shader compiles
  frame(FIXED_T ?? 0);
  try {
    await Promise.race([document.fonts.load('700 40px "Gowun Batang"'), new Promise((r) => setTimeout(r, 1500))]);
  } catch (e) { /* font is optional */ }
  document.body.classList.add('ready');
  start = performance.now();
  window.__ready = true;
  requestAnimationFrame(tick);
}
boot();
