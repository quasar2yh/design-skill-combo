// 비 내리는 뒷골목 — a 20-second looping neon-noir alley. Entry point: world, lights, shots, render loop.
import * as THREE from 'three';
import { U, NL, smooth } from './util.js';
import { buildWorld, reflU } from './world.js';
import { buildSigns, flicker, TEXT_V, TEXT_H, TEXT_BIG } from './signs.js';
import { Rain, Steam } from './rain.js';
import { Vehicles } from './vehicles.js';
import { buildFigure } from './figure.js';
import { Post } from './post.js';
import { SHOTS, DUR, evalCamera } from './shots.js';

const qs = new URLSearchParams(location.search);
const stage = document.getElementById('stage');
const canvas = document.getElementById('c');
const cap1 = document.getElementById('cap1'), cap2 = document.getElementById('cap2');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: false });
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setPixelRatio(1);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0, 0, 0);
const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 2000);
const reflCam = camera.clone();

let world, signs, rain, steam, vehicles, figure, post;
const pool = [];

async function loadFonts() {
  const txt = [...TEXT_V, ...TEXT_H, ...TEXT_BIG, '라멘 · 국수 여인숙 꿈 수리합니다 24 COLD NEO 서울'].join('');
  const capTxt = cap1.textContent + cap2.textContent;
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('64px "Do Hyeon"', txt), document.fonts.load('64px "Black Han Sans"', txt),
        document.fonts.load('40px "Nanum Myeongjo"', capTxt), document.fonts.load('800 40px "Nanum Myeongjo"', capTxt),
      ]),
      new Promise((r) => setTimeout(r, 5000)),
    ]);
  } catch (e) { /* fall back to system fonts */ }
}

function init() {
  world = buildWorld(scene);
  signs = buildSigns(scene, world);
  figure = buildFigure(scene);
  world.emitters.push(...figure.emitters);
  vehicles = new Vehicles(scene, world);
  rain = new Rain(scene, qs.has('lowrain') ? 6000 : 22000);
  steam = new Steam(scene, world.steam);
  for (let i = 0; i < NL; i++) { const l = new THREE.PointLight(0xffffff, 0, 0, 2); scene.add(l); pool.push(l); }
  post = new Post(renderer);
  reflU.tRefl.value = null;
}

// --- light pool: the NL emitters nearest to the shot's focus point get real lights (and in-scattering)
let poolSet = [];
function assignPool(shot) {
  const forced = world.emitters.filter((e) => shot.force && shot.force.includes(e.tag));
  const rest = world.emitters.filter((e) => !forced.includes(e) && e.power > 0 && e.tag !== 'hero' && e.tag !== 'heroGlow')
    .map((e) => ({ e, d: e.pos.distanceTo(shot.focusPt) / Math.sqrt(e.power / 20) }))
    .sort((a, b) => a.d - b.d).map((x) => x.e);
  poolSet = [...forced, ...rest].slice(0, NL);
}
function updatePool() {
  for (let i = 0; i < NL; i++) {
    const e = poolSet[i], l = pool[i];
    if (!e) { l.intensity = 0; U.uLC.value[i].set(0, 0, 0); continue; }
    const I = e.power * e.f;
    l.position.copy(e.pos); l.color.setRGB(e.col[0], e.col[1], e.col[2]); l.intensity = I;
    U.uLP.value[i].copy(e.pos); U.uLC.value[i].set(e.col[0] * I, e.col[1] * I, e.col[2] * I);
  }
}

// --- layout: a 16:9 stage fitted to the window, render size capped for speed
let quality = parseFloat(qs.get('q') || '1');
const maxPx = parseFloat(qs.get('mp') || '1.6') * 1e6;
let pxScale = 1;
function layout() {
  const ww = window.innerWidth, wh = window.innerHeight;
  let w = Math.min(ww, wh * 16 / 9), h = w * 9 / 16;
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  stage.style.fontSize = (h / 1080 * 100) + 'px';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rw = w * dpr, rh = h * dpr;
  const lim = maxPx * quality * quality;
  if (rw * rh > lim) { const k = Math.sqrt(lim / (rw * rh)); rw *= k; rh *= k; }
  if (qs.has('w')) { rw = parseInt(qs.get('w'), 10); rh = Math.round(rw * 9 / 16); }
  rw = Math.round(rw / 4) * 4; rh = Math.round(rh / 4) * 4;
  renderer.setSize(rw, rh, false);
  post.setSize(rw, rh);
  pxScale = rh / 1080;
}

// --- one frame at trailer time T
let lastShot = -1;
const ctx = {};
function renderAt(T) {
  U.uT.value = T;
  ctx.vehicles = vehicles; ctx.figure = figure;
  figure.update(T);
  vehicles.update(T, pxScale);
  const c = evalCamera(T, ctx);
  if (c.idx !== lastShot) { lastShot = c.idx; assignPool(c.shot); }
  for (const e of world.emitters) {
    if (e.flick === undefined) continue;
    e.f = e.flick ? flicker(e.flick, T, e.seed || 0) : 1;
    if (e.mat) e.mat.color.setScalar(e.k * e.f);
  }
  updatePool();

  camera.fov = c.fov; camera.aspect = 16 / 9; camera.updateProjectionMatrix();
  camera.position.copy(c.pos); camera.up.set(0, 1, 0); camera.lookAt(c.look); camera.rotateZ(c.roll);
  camera.updateMatrixWorld();
  world.sky.position.copy(camera.position);

  // mirrored camera for the wet ground
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  reflCam.fov = camera.fov; reflCam.aspect = camera.aspect; reflCam.near = camera.near; reflCam.far = camera.far; reflCam.updateProjectionMatrix();
  reflCam.position.set(camera.position.x, -camera.position.y, camera.position.z);
  reflCam.up.set(up.x, -up.y, up.z);
  reflCam.lookAt(reflCam.position.clone().add(new THREE.Vector3(fwd.x, -fwd.y, fwd.z)));
  reflCam.updateMatrixWorld();
  const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  reflU.uReflMat.value.copy(bias).multiply(reflCam.projectionMatrix).multiply(reflCam.matrixWorldInverse);
  reflU.tRefl.value = post.refl.texture;

  const pxAngle = (camera.fov * Math.PI / 180) / post.h;
  rain.update(camera, pxAngle);

  const fade = Math.min(smooth(0.0, 0.7, T), 1 - smooth(19.15, 19.95, T));
  post.render(scene, camera, reflCam, [world.ground, rain.mesh], {
    T, dof: c.dof, exp: (c.shot.exp || 1) * 1.0, tint: c.shot.tint, fade,
  });
  // Korean captions
  cap1.style.opacity = (smooth(1.0, 2.0, T) * (1 - smooth(3.9, 4.7, T))).toFixed(3);
  cap2.style.opacity = (smooth(16.2, 17.4, T) * (1 - smooth(18.7, 19.5, T))).toFixed(3);
}

// --- loop (autoplay, no click needed); ?t=seconds freezes a frame for checks
let fixedT = qs.has('t') ? parseFloat(qs.get('t')) : null;
let t0 = null, ready = false;
let slow = 0, lastNow = 0, adaptAt = 0;
function tick(now) {
  requestAnimationFrame(tick);
  if (!ready) return;
  if (t0 === null) t0 = now;
  const dt = lastNow ? (now - lastNow) / 1000 : 0.016; lastNow = now;
  const T = fixedT ?? (((now - t0) / 1000) % DUR);
  // adaptive resolution: step down after sustained slow frames
  if (fixedT === null && !qs.has('q') && !qs.has('w')) {
    slow = slow * 0.97 + (dt > 0.045 ? 1 : 0) * 0.03;
    if (slow > 0.6 && quality > 0.56 && now - adaptAt > 3000) { quality *= 0.82; adaptAt = now; slow = 0; layout(); }
  }
  renderAt(T);
}

(async () => {
  await loadFonts();
  init();
  layout();
  window.addEventListener('resize', layout);
  // warm-up compile on the first frame of every shot
  for (const s of SHOTS) renderAt(s.t0 + 0.01);
  ready = true;
  document.body.classList.add('ready');
  window.__ready = true;
  window.__seek = (t) => { fixedT = t; renderAt(t); };
  requestAnimationFrame(tick);
})();
