import * as THREE from 'three';
import { Post } from './post.js';
import { buildWorld, buildTreasure, updateWorld, bakeRelief, dyn } from './world.js';
import { DUR, cameraAt, focusAt, exposureAt, whiteAt } from './timeline.js';

const D2R = Math.PI / 180;
const params = new URLSearchParams(location.search);
const fixedT = params.has('t') ? parseFloat(params.get('t')) : null;
const still = params.has('still');
const forcedW = params.has('w') ? parseInt(params.get('w'), 10) : 0;
let quality = params.has('q') ? parseFloat(params.get('q')) : 1;
const MAX_PX = params.has('hq') ? 2.1e6 : 1.5e6;
const dbgCam = params.has('cam') ? params.get('cam').split(',').map(Number) : null;

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: still });
renderer.setPixelRatio(1);
renderer.setClearColor(0x000000, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.05, 500);
const prevCam = new THREE.PerspectiveCamera(50, 16 / 9, 0.05, 500);
const post = new Post(renderer);

buildWorld(scene);
bakeRelief(renderer);
const cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
const cubeCam = new THREE.CubeCamera(0.05, 80, cubeRT);
cubeCam.position.set(-0.6, -1.35, -22.5);
scene.add(cubeCam);
const treasure = buildTreasure(scene, cubeRT.texture);

function layout() {
  const W = innerWidth, H = innerHeight;
  let w = W, h = W * 9 / 16; if (h > H) { h = H; w = H * 16 / 9; }
  canvas.style.width = `${Math.round(w)}px`; canvas.style.height = `${Math.round(h)}px`;
  let rw, rh;
  if (forcedW) { rw = forcedW; rh = Math.round(forcedW * 9 / 16); }
  else {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    rw = w * dpr * quality; rh = h * dpr * quality;
    if (rw * rh > MAX_PX * quality * quality) { const k = Math.sqrt(MAX_PX * quality * quality / (rw * rh)); rw *= k; rh *= k; }
  }
  rw = Math.max(320, Math.round(rw / 2) * 2); rh = Math.round(rw * 9 / 16 / 2) * 2;
  if (rw !== post.w || rh !== post.h) { renderer.setSize(rw, rh, false); post.setSize(rw, rh); }
}
addEventListener('resize', layout);
layout();

const prevVP = new THREE.Matrix4();
const projXY = new THREE.Vector2();
const tint = new THREE.Vector3();
let dtS = 1 / 60;

function frame(T, dt) {
  const hf = cameraAt(T, camera);
  updateWorld(T, camera.position);
  const tp = T - dt;
  if (tp >= 0) { cameraAt(tp, prevCam); prevVP.multiplyMatrices(prevCam.projectionMatrix, prevCam.matrixWorldInverse); }
  else prevVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  if (dbgCam) { camera.position.set(dbgCam[0], dbgCam[1], dbgCam[2]); camera.lookAt(dbgCam[3], dbgCam[4], dbgCam[5]);
    camera.fov = 2 * Math.atan(Math.tan(dbgCam[6] * D2R / 2) / camera.aspect) / D2R; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
    prevVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); }
  let { D, N } = focusAt(T, camera.position);
  if (dbgCam) { D = 1 / dbgCam[7]; N = 8; }
  const f = 0.018 / Math.tan(hf * D2R / 2);            // focal length (m) on a 36 mm gate
  const W = post.w;
  const nearLeaf = 4.5 - 3.5 * Math.min(1, Math.max(0, (T - 3.6) / 1.0)); // foreground leaves: defocus hard
  const K = 0.5 * (f * f / N) / 0.036 * W * (T < 4.6 ? nearLeaf : 1); // CoC radius in px per dioptre
  const maxR = 30 * W / 1600;
  const mu = dyn.motes.material.uniforms;
  mu.uDofK.value = K; mu.uFocusD.value = D; mu.uMaxR.value = maxR;
  mu.uPxScale.value = post.h / (2 * Math.tan(camera.fov * D2R / 2));
  renderer.setRenderTarget(post.sceneRT);
  if (window.__skip !== 'scene') renderer.render(scene, camera);
  if (window.__skip === 'post') return;
  const pm = camera.projectionMatrix.elements;
  projXY.set(1 / pm[0], 1 / pm[5]);
  const w = whiteAt(T);
  const warm = T > 15.5 ? Math.min(1, (T - 15.5) / 2) : 0;
  tint.set(1 + 0.03 * warm, 1, 1 - 0.05 * warm);
  if (T < 4.5) tint.set(0.985, 1.015, 0.985);
  post.run({
    prevVP, camWorld: camera.matrixWorld, projXY, shutter: Math.min(2.0, (1 / 48) / dtS * 0.85),
    dofK: K, focusD: D, maxR, edge: 1.6 * W / 1600, bloomTh: 1.1,
    exposure: exposureAt(T) * (1 + 2.5 * w * w), bloom: 0.045 * (1 + 12 * w), white: w, t: T, tint,
  });
}

let start = null, last = 0, slowAcc = 0, slowN = 0, fastN = 0;
function adapt(dtRaw) {
  if (fixedT !== null || forcedW || params.has('q')) return;
  slowAcc += dtRaw; slowN++;
  if (slowN >= 45) {
    const avg = slowAcc / slowN; slowAcc = 0; slowN = 0;
    if (avg > 0.0185 && quality > 0.5) { quality = Math.max(0.5, quality * 0.86); layout(); fastN = 0; }
    else if (avg < 0.0125 && quality < 1) { if (++fastN > 4) { quality = Math.min(1, quality * 1.1); layout(); fastN = 0; } }
  }
}
function loop(now) {
  if (!still) requestAnimationFrame(loop);
  if (start === null) { start = now; last = now; }
  const dtRaw = Math.min(0.1, Math.max(0.001, (now - last) / 1000)); last = now;
  dtS += (dtRaw - dtS) * 0.06;
  const T = fixedT !== null ? fixedT : ((now - start) / 1000) % DUR;
  frame(T, fixedT !== null ? 1 / 60 : dtS);
  if (still) { window.__done = true; }
  adapt(dtRaw);
}

async function init() {
  dyn.slit.visible = true;
  cameraAt(17.5, camera);
  if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
  // environment for the gold: the lit hall seen from the treasure
  updateWorld(17.6, new THREE.Vector3(0, -1.5, -22.5));
  treasure.visible = false;
  cubeCam.update(renderer, scene);
  treasure.visible = true;
  // warm up every program once (all sections of the take)
  for (const t of [1, 6, 10, 12.5, 14.5, 18]) frame(t, 1 / 60);
  document.getElementById('load').classList.add('gone');
  window.__ready = true;
  window.__renderAt = (t) => { frame(t, 1 / 60); return true; };
  const pc = new THREE.PerspectiveCamera(50, 16 / 9, 0.05, 500);
  window.__path = (t) => { const hf = cameraAt(t, pc); const d = new THREE.Vector3(); pc.getWorldDirection(d);
    return [pc.position.x, pc.position.y, pc.position.z, hf, d.x, d.y, d.z]; };
  window.__stats = () => ({ quality, w: post.w, h: post.h });
  window.__bench = (t, n = 30) => { const gl = renderer.getContext(); const px = new Uint8Array(4);
    const sync = () => { renderer.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
    frame(t, 1 / 60); sync();
    const t0 = performance.now(); for (let i = 0; i < n; i++) { frame(t + i / 600, 1 / 60); sync(); } return (performance.now() - t0) / n; };
  requestAnimationFrame(loop);
}
init();
