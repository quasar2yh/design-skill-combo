// 천 년의 잠 — a 20 s loop: dawn over a sea of clouds, a dragon wakes on the summit, spreads its wings and takes to the sky.
import * as THREE from 'three';
import { U, DEG, clamp, lerp, smooth, makeNoise3D } from './core.js';
import { buildMountains, buildHeightTex, buildSky, mainHeight } from './world.js';
import { buildDragon, makeAct, WF } from './dragon.js';
if (Q0().has('wf')) { const v = Q0().get('wf').split(',').map(Number); Object.keys(WF).forEach((k, i) => { if (!isNaN(v[i])) WF[k] = v[i]; }); }
function Q0() { return new URLSearchParams(location.search); }
import { buildFX } from './fx.js';
import { Post } from './post.js';

const LOOP = 20;
const Q = new URLSearchParams(location.search);
const stage = document.getElementById('stage');
const msg = document.getElementById('msg');
const titleEl = document.getElementById('title');

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('shot') });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.autoClear = false;
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 16 / 9, 1.5, 60000);

// ---------- world ----------
U.uNoise3.value = makeNoise3D(64);
U.uHeight.value = buildHeightTex(768);
buildSky(scene);
buildMountains(scene);
const D = buildDragon(scene);
const act = makeAct(D, (x, z) => mainHeight(x, z));
const groundY = mainHeight(0.5, 1.5);
const fxScene = new THREE.Scene();
const fx = buildFX(fxScene, new THREE.Vector3(0.5, groundY, 1.5));

const sun = new THREE.DirectionalLight(0xffffff, 1);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 800 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0x8899bb, 0x9a8f88, 0.5);
scene.add(hemi);

const post = new Post(renderer);
if (Q.has('only')) scene.children.forEach(o => { if (o.isMesh && o.renderOrder !== -10) o.visible = false; });

// ---------- sun & sky over time ----------
const sunH = act.sunH;
const sunAz = Math.atan2(sunH.x, -sunH.z);
function bankTopJS(az) { return 0.0105 + 0.0060 * Math.sin(az * 5.0 + 1.3) + 0.0035 * Math.sin(az * 13.0 + 0.4) + 0.0018 * Math.sin(az * 31.0 + 2.0); }
const BT = bankTopJS(sunAz);
function sunElev(T) { return BT + (T - 4.4) * 0.0070; } // radians; the disk clears the far cloud bank at T≈4.4
function sunColour(el) { // transmittance through a spherical atmosphere (Kasten-Young airmass), softened
  const e = Math.max(el, -0.01) / DEG;
  const am = 1 / (Math.sin(Math.max(el, -0.01) + 0.0001) + 0.50572 * Math.pow(Math.max(e, 0) + 6.07995, -1.6364));
  const tau = [0.046 + 0.045, 0.108 + 0.045, 0.265 + 0.045];
  const t = tau.map(x => Math.exp(-am * x * 0.55));
  const m = Math.max(...t);
  return [t[0] / m, Math.max(t[1] / m, 0.16), Math.max(t[2] / m, 0.04)];
}
function updateSky(T) {
  const el = sunElev(T);
  U.uSunDir.value.set(sunH.x * Math.cos(el), Math.sin(el), sunH.z * Math.cos(el)).normalize();
  const c = sunColour(el + 0.004);
  U.uSunCol.value.setRGB(c[0], c[1], c[2]);
  U.uSunVis.value = smooth(-0.0078, 0.0110, el - BT);
  U.uSunI.value = 0.75 + 0.45 * smooth(0, 7 * DEG, el);
  U.uDawn.value = clamp(0.12 + T * 0.042, 0, 1);
  U.uSkyI.value = lerp(0.55, 1.0, smooth(0, 14, T));
  U.uTime.value = 10 + T;
  sun.color.copy(U.uSunCol.value);
  sun.intensity = U.uSunI.value * U.uSunVis.value * 4.2;
  const d = U.uDawn.value;
  hemi.color.setRGB(lerp(0.20, 0.42, d), lerp(0.26, 0.52, d), lerp(0.45, 0.78, d));
  hemi.groundColor.setRGB(lerp(0.22, 0.62, d) * (0.6 + 0.4 * c[0]), lerp(0.20, 0.52, d) * (0.6 + 0.4 * c[1]), lerp(0.25, 0.48, d));
  hemi.intensity = lerp(0.55, 0.95, d) * U.uSkyI.value;
}

// ---------- shots ----------
const stand = new THREE.Vector3(0.5, groundY, 1.5).addScaledVector(sunH, -2.0);
const side = act.side;
const up = new THREE.Vector3(0, 1, 0);
const rot = (v, a) => new THREE.Vector3(v.x * Math.cos(a) - v.z * Math.sin(a), 0, v.x * Math.sin(a) + v.z * Math.cos(a));

// pre-compute eye placement for the close-up (pose at T=5.6)
function eyeFrame(T) {
  act.apply(T);
  const hf = new THREE.Vector3(0, 0, 1).transformDirection(D.head.matrixWorld);
  const body = new THREE.Vector3(); D.B.b1.getWorldPosition(body);
  let best = null;
  for (const eye of D.eyes) {
    const p = new THREE.Vector3(); eye.getWorldPosition(p);
    const n = new THREE.Vector3(0, 0, 1).transformDirection(eye.parent.matrixWorld);
    const lat = n.clone().addScaledVector(hf, -n.dot(hf)); lat.y = 0; lat.normalize();
    const out = lat.dot(p.clone().sub(body).setY(0).normalize());
    const sun = lat.dot(U.uSunDir.value);
    const score = out * 2 + sun;
    if (!best || score > best.score) best = { p, n, lat, out, sun, score, mesh: eye };
  }
  return { ...best, hf };
}
updateSky(5.6);
const EYE = eyeFrame(5.6);
// flight path sample for the finale (dragon crosses the sun at T≈18.4)
function dragonPosAt(T) { act.apply(T); return D.group.position.clone(); }
const CROSS_T = 18.3;
updateSky(CROSS_T);
const crossP = dragonPosAt(CROSS_T);
const finaleCam = crossP.clone().addScaledVector(U.uSunDir.value, -165).add(new THREE.Vector3(0, -2, 0)).addScaledVector(side, 6);

const SHOTS = [
  { name: 'wide', t0: 0, t1: 5.0, near: 2, exposure: [1.75, 1.45], mb: 1, dof: [30, 480, 5], hand: 0.5, shaft: 1.0,
    cam(u) {
      const dir = rot(sunH, -15 * DEG);
      const e = u * u * (3 - 2 * u) * 0.5 + u * 0.5;
      const dist = lerp(600, 400, e);
      const p = new THREE.Vector3(0, 0, 0).addScaledVector(dir, -dist).add(new THREE.Vector3(0, lerp(-46, -24, e), 0)).addScaledVector(side, lerp(-14, 8, u));
      const t = new THREE.Vector3(0, lerp(-40, -14, e), 0);
      return { p, t, fov: lerp(30, 19, e) };
    } },
  { name: 'eye', t0: 5.0, t1: 9.0, near: 0.2, exposure: [1.3, 1.15], mb: 1, hand: 0.35, shaft: 0.4, edge: 8,
    cam(u) {
      const lat = EYE.lat;
      const dist = lerp(4.6, 3.7, u);
      const live = new THREE.Vector3(); EYE.mesh.getWorldPosition(live);
      const follow = live.clone().sub(EYE.p);
      const p = EYE.p.clone().addScaledVector(lat, dist * 0.72).addScaledVector(EYE.hf, dist * 0.66).add(new THREE.Vector3(0, dist * 0.16, 0)).addScaledVector(follow, 0.5);
      const t = EYE.p.clone().addScaledVector(EYE.hf, 0.35).add(new THREE.Vector3(0, 0.05, 0)).addScaledVector(follow, 0.9);
      return { p, t, fov: 26, focus: p.distanceTo(live) };
    }, dofK: [70, 0, 22] },
  { name: 'rise', t0: 9.0, t1: 13.0, near: 1, exposure: [1.15, 1.0], mb: 1, dof: [30, 34, 9], hand: 0.6, shaft: 1.6,
    cam(u) {
      const e = u * u * (3 - 2 * u);
      const a = lerp(-50, -33, e) * DEG;
      const back = rot(sunH, a);
      const p = stand.clone().addScaledVector(back, -lerp(30, 25, e)).add(new THREE.Vector3(0, lerp(-2.6, 0.2, e), 0));
      const t = stand.clone().add(new THREE.Vector3(0, lerp(4.0, 8.0, e), 0)).addScaledVector(sunH, 4);
      return { p, t, fov: 38, focus: p.distanceTo(D.group.position) };
    } },
  { name: 'takeoff', t0: 13.0, t1: 16.3, near: 1, exposure: [1.05, 1.0], mb: 1.4, dof: [30, 55, 8], hand: 0.8, shaft: 1.2,
    cam(u, T) {
      const p = stand.clone().addScaledVector(side, 50).addScaledVector(sunH, lerp(-16, -2, u)).add(new THREE.Vector3(0, lerp(1.0, 12, u * u), 0));
      const dp = D.group.position.clone();
      const t = stand.clone().add(new THREE.Vector3(0, 4, 0)).lerp(dp, 0.92 * smooth(13.4, 15.0, T)).add(new THREE.Vector3(0, 2, 0));
      return { p, t, fov: lerp(36, 42, u), focus: p.distanceTo(dp) };
    } },
  { name: 'finale', t0: 16.3, t1: 20.0, near: 2, exposure: [0.50, 0.46], mb: 1, dof: [20, 230, 4], hand: 0.25, shaft: 0.45, shth: 2.6, punch: 1,
    cam(u, T) {
      const p = finaleCam.clone().add(new THREE.Vector3(0, lerp(-3, 3, u), 0));
      const dp = D.group.position.clone();
      const t = crossP.clone().lerp(dp, 0.55).add(new THREE.Vector3(0, -4, 0));
      return { p, t, fov: lerp(30, 32, u), focus: p.distanceTo(dp) };
    } },
];
function shotAt(T) { for (const s of SHOTS) if (T >= s.t0 && T < s.t1) return s; return SHOTS[SHOTS.length - 1]; }

// ---------- operator's hand ----------
function hand(T, k) {
  const s = Math.sin;
  return {
    p: new THREE.Vector3(s(T * 0.71 + 1.0) + 0.5 * s(T * 1.37), s(T * 0.53 + 2.0) + 0.5 * s(T * 1.11 + 0.3), s(T * 0.61 + 4.0)).multiplyScalar(0.05 * k),
    l: new THREE.Vector3(s(T * 0.43 + 0.7) + 0.4 * s(T * 1.7 + 1.1), s(T * 0.37 + 2.4) + 0.4 * s(T * 1.9), 0).multiplyScalar(0.0042 * k),
    roll: (s(T * 0.29 + 0.5) + 0.3 * s(T * 1.3)) * 0.2 * DEG * k,
  };
}

// ---------- size ----------
let W = 0, H = 0, pxScale = 800;
function resize() {
  const r = stage.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const maxPx = Q.has('hi') ? 1920 * 1080 : 1600 * 900;
  let w = Math.round(r.width * dpr), h = Math.round(w * 9 / 16);
  if (w * h > maxPx) { w = Math.round(Math.sqrt(maxPx * 16 / 9)); h = Math.round(w * 9 / 16); }
  if (Q.has('w')) { w = +Q.get('w'); h = Math.round(w * 9 / 16); }
  if (w === W && h === H) return;
  W = w; H = h;
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  post.setSize(W, H);
}
window.addEventListener('resize', resize);
resize();

// ---------- frame ----------
let lastShot = null, lastT = -1;
function frame(T, dt) {
  updateSky(Q.has('sky') ? +Q.get('sky') : T);
  act.apply(T);
  const S = shotAt(T);
  const u = (T - S.t0) / (S.t1 - S.t0);
  const c = S.cam(u, T);
  const h = hand(T, S.hand ?? 0.5);
  camera.position.copy(c.p).add(h.p);
  camera.near = S.near; camera.fov = c.fov * (1 - 0.12 / Math.max(c.focus || 400, 1)); camera.aspect = 16 / 9;
  camera.updateProjectionMatrix();
  const look = c.t.clone().sub(c.p);
  const dist = look.length();
  camera.lookAt(c.t.clone().add(h.l.clone().multiplyScalar(dist)));
  camera.rotateZ(h.roll);
  camera.updateMatrixWorld();
  U.uCamPos.value.copy(camera.position);
  // free camera for debugging: ?cam=px,py,pz,tx,ty,tz,fov
  if (Q.has('cam')) { const v = Q.get('cam').split(',').map(Number); camera.position.set(v[0], v[1], v[2]); camera.lookAt(v[3], v[4], v[5]); camera.fov = v[6] || 30; camera.near = 0.3; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); U.uCamPos.value.copy(camera.position); }
  if (Q.has('orb')) { const v = Q.get('orb').split(',').map(Number); const c0 = Q.get('orbt') === 'head' ? D.head.localToWorld(new THREE.Vector3(0, 0, 1.5)) : D.group.position.clone().add(new THREE.Vector3(0, 2, 0)); if (Q.has('bind')) { for (const b of D.bones) b.quaternion.identity(); D.group.updateMatrixWorld(true); }
    const a = v[0] * DEG, e = v[1] * DEG; camera.position.copy(c0).add(new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(v[2])); camera.lookAt(c0); camera.fov = v[3] || 40; camera.near = 0.3; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); U.uCamPos.value.copy(camera.position); }
  // shadow follows the dragon once it leaves the summit
  const fly = smooth(15.0, 16.3, T);
  const sc = stand.clone().lerp(D.group.position, fly);
  sun.target.position.copy(sc); sun.position.copy(sc).addScaledVector(U.uSunDir.value, 400);
  sun.shadow.camera.far = 900; sun.target.updateMatrixWorld();
  fx.update(T, pxScale = H / (2 * Math.tan(camera.fov * DEG / 2)), D);
  // sun on screen for the god-ray pass
  const sp = camera.position.clone().addScaledVector(U.uSunDir.value, 10000).project(camera);
  const cut = S !== lastShot || T < lastT;
  lastShot = S; lastT = T;
  const fade = smooth(0.0, 1.3, T) * (1 - smooth(19.15, 19.95, T));
  let dof = S.dof;
  if (c.focus) dof = [(S.dofK || S.dof)[0], c.focus, (S.dofK || S.dof)[2]];
  post.render(scene, camera, {
    fxScene,
    dt, cut, time: T, exposure: lerp(S.exposure[0], S.exposure[1], u) * (Q.has('exp') ? +Q.get('exp') : 1), fade, mb: Q.has('nomb') ? 0 : S.mb,
    dof: Q.has('nodof') ? null : dof, edge: S.edge ?? 6, sunScreen: sp, shaft: S.shaft ?? 1, shth: S.shth ?? 1.4,
    bloom: 0.075, streak: 0.085, tint: T > 16.3 ? [1.03, 1.0, 0.95] : [1, 1, 1], punch: S.punch || 0,
  });
  // title
  const ta = smooth(16.9, 18.0, T) * (1 - smooth(19.0, 19.7, T));
  titleEl.style.opacity = ta.toFixed(3);
  titleEl.style.transform = `translateY(${(1 - smooth(16.9, 18.4, T)) * 8}px)`;
  titleEl.style.letterSpacing = '0';
}

// ---------- run ----------
window.__frame = (T, dt = 1 / 24) => { frame(T, dt); };
window.__D = D; window.__THREE = THREE; window.__EYE = EYE; window.__cam = camera;
window.__ready = false;
renderer.compile(scene, camera);
msg.remove();
const fixedT = Q.has('t') ? parseFloat(Q.get('t')) : null;
let start = null, prev = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  if (fixedT !== null || Q.has('shot')) return;
  if (start === null) start = now;
  const dt = Math.min((now - prev) / 1000, 0.1); prev = now;
  const T = ((now - start) / 1000) % LOOP;
  frame(T, dt);
}
if (fixedT !== null) { frame(fixedT - 1 / 24, 1 / 24); frame(fixedT, 1 / 24); }
window.__ready = true;
requestAnimationFrame(loop);
