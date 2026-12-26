// 칠석 — 오작교. 20-second looping ink-wash scene.
import * as THREE from 'three';
import { U } from './core.js';
import { createSky } from './sky.js';
import { createBirds } from './birds.js';
import { createPeople } from './people.js';
import { createFx } from './fx.js';
import { createPost } from './post.js';
import { LOOP, layersAt, cameraFor, lookFor, skyClock, skyAngle, trailAngle, shotAt, SHOTS } from './shots.js';

const params = new URLSearchParams(location.search);
const stage = document.getElementById('stage');
const loadEl = document.getElementById('load');

const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
renderer.autoClear = false;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.05, 6500);
const post = createPost(renderer, params.has('msaa') ? Number(params.get('msaa')) : 4);

let sky, birds, people, fx;

// Render scale: drops in steps if the machine cannot hold ~60 fps (never below 55 %).
let quality = 1;
function resize() {
  const r = stage.getBoundingClientRect();
  const cap = Number(params.get('maxw')) || 1920;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = Math.round(r.width * dpr * quality);
  w = Math.max(320, Math.min(w, Math.round(cap * quality)));
  if (params.get('w')) w = Number(params.get('w'));
  const h = Math.round(w * 9 / 16);
  renderer.setPixelRatio(1);
  renderer.setSize(w, h, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  post.resize(w, h);
  U.uRes.value.set(w, h);
  U.uPxScale.value = h / 1080;
}

function applyLook(L) {
  U.uAmb.value.set(...L.amb);
  U.uMoonCol.value.set(...L.moon);
  U.uLanternI.value = L.lan;
  U.uRim.value = L.rim;
  U.uRimCol.value.set(...L.rimCol);
  U.uHazeCol.value.set(...L.haze);
  U.uHazeDist.value = L.hazeD;
  U.uTipGlint.value = L.tip;
}

// Set the whole world to trailer time t as seen in shot `shot`.
function setState(t, shot) {
  const S = skyClock(t, shot);
  U.uTime.value = t;
  U.uSkyClock.value = S;
  U.uSkyAng.value = skyAngle(S);
  U.uTrail.value = trailAngle(t, shot);
  const L = lookFor(shot, t);
  applyLook(L);
  sky.update(t);
  birds.update(t);
  cameraFor(shot, t, cam);
  people.update(t, shot, cam.position);
  fx.update(t, shot, people.sparkSrc[0], people.sparkSrc[1]);
  return L;
}

function renderAt(T) {
  const { layers, f } = layersAt(T);
  let look = null;
  layers.forEach((ly, i) => {
    const L = setState(ly.t, ly.shot);
    if (!look || (f >= 0.5 && i === 1)) look = L;
    post.renderLayer(i, scene, cam, 1.55);
  });
  // blend the grade across a dissolve
  if (layers.length === 2) {
    const a = lookFor(layers[0].shot, layers[0].t), b = lookFor(layers[1].shot, layers[1].t);
    look = { ...a, tint: a.tint.map((v, k) => v + (b.tint[k] - v) * f), sat: a.sat + (b.sat - a.sat) * f, glow: a.glow + (b.glow - a.glow) * f };
  }
  post.composite(layers.length === 2 ? f : 0, look);
  return layers;
}

// ---------- boot ----------
async function boot() {
  await new Promise(r => setTimeout(r, 30)); // let the loading text paint
  sky = createSky(scene);
  birds = createBirds(scene);
  people = createPeople(scene);
  fx = createFx(scene);
  resize();
  window.addEventListener('resize', resize);
  // compile everything once
  renderAt(0.5); renderAt(5.0); renderAt(11.0); renderAt(16.5); renderAt(18.9); renderAt(0.0);
  loadEl.style.display = 'none';

  const dbg = params.has('debug') ? document.getElementById('dbg') : null;
  if (dbg) dbg.style.display = 'block';
  const fixed = params.has('t') ? Number(params.get('t')) : null;
  let start = null, frames = 0, fpsT = performance.now(), fps = 0;
  let slowAcc = 0, slowN = 0, lastNow = null;
  const adaptive = !params.has('w') && !params.has('noadapt');
  window.__ready = true;
  window.__dbg = { U, scene, sky, birds, people, cam, renderer, shot: shotAt };
  window.__seek = (t) => { renderAt(((t % LOOP) + LOOP) % LOOP); return true; };
  window.__info = () => ({ bakeMs: birds.bakeMs, slots: birds.nSlots, size: post.size });
  if (params.has('manual')) return;
  function frame(now) {
    if (start === null) start = now;
    const span = params.has('from') ? [Number(params.get('from')), Number(params.get('to'))] : [0, LOOP];
    const T = fixed !== null ? fixed : span[0] + ((now - start) / 1000) % (span[1] - span[0]);
    const layers = renderAt(T);
    frames++;
    if (now - fpsT > 1000) { fps = frames * 1000 / (now - fpsT); frames = 0; fpsT = now; }
    if (adaptive && lastNow !== null && now - start > 1500) {
      slowAcc += Math.min(now - lastNow, 50); slowN++;
      if (slowN >= 90) {
        const avg = slowAcc / slowN;
        if (avg > 19.5 && quality > 0.56) { quality = Math.max(0.55, quality * 0.85); resize(); }
        slowAcc = 0; slowN = 0;
      }
    }
    lastNow = now;
    if (dbg) dbg.textContent = `${T.toFixed(2)}초 · 숏 ${layers.map(l => l.shot).join('→')} (${SHOTS[shotAt(T) - 1].mm}mm) · ${fps.toFixed(0)} fps · ${post.size.join('×')}`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
boot().catch(e => { loadEl.textContent = '오류: ' + e.message; console.error(e); });
