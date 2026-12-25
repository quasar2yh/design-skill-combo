// Procedural dragon: FK spine (sleep -> head-up -> stand -> roar -> crouch -> flight),
// 2-bone IK legs, FK wings with Coons-patch membranes, lofted head with lids & jaw.
// Everything is evaluated analytically from time t (scrubbable, deterministic).
import * as THREE from 'three';
import { Tube, loftGeometry } from './tube.js';
import { ATMO_GLSL, HAZE_GLSL } from './atmosphere.js';
import { heightAt, PLATFORM_Y } from './terrain.js';
import { hash01 } from './noise.js';

const D2R = Math.PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const sm = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const arr = (n, v) => new Array(n).fill(v);
const _e = new THREE.Euler();

export const TL = {
  eyeTwitch: [7.95, 8.15], eyeOpen: [8.25, 8.95], pupil: [8.9, 9.8], blink: [9.55, 9.7, 9.85],
  head: [9.9, 11.0], stand: [10.4, 12.0], snow: [10.7, 12.2],
  spread1: [12.0, 13.0], spread2: [12.4, 13.5], spread3: [12.8, 14.0],
  roar: [13.3, 13.9, 14.5, 15.0], crouch: [14.7, 15.15, 15.35, 15.6], fly: [15.3, 15.9],
  beatStart: 14.9, beatTop: 15.45, beatPeriod: 0.95,
};

// ---------------------------------------------------------------- poses
const NT = 3, NN = 8, NTL = 18;
const LT = 2.0, LN = 0.72, LTL = 0.75;
const SLEEP = {
  root: [-3.6, 1.4, -1.2], yaw: 0, pitch: 0, roll: 0,
  tY: [7, 7, 7], tL: [0, 0, 0],
  nY: arr(NN, 9.5), nL: [-2, -3, -3, -2, -1, 0, 0, 0],
  hY: 6, hL: -4, hR: -10, jaw: 0,
  tlY: arr(NTL, -14), tlD: [6, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};
const HEADUP = { ...SLEEP, nY: arr(NN, 6.5), nL: [12, 10, 8, 6, 4, 0, -6, -12], hY: 4, hL: -2, hR: 0 };
const STAND = {
  root: [-3.2, 3.35, -0.6], yaw: 4, pitch: 4, roll: 0,
  tY: [2, 2, 2], tL: [3, 2, 0],
  nY: [3, 3, 3, 3, 2, 2, 1, 1], nL: [13, 10, 7, 4, 0, -6, -9, -10],
  hY: 0, hL: -6, hR: 0, jaw: 0.05,
  tlY: arr(NTL, -6), tlD: [12, 9, 6, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
};
const ROAR_ADD = { nL: [3, 4, 4, 4, 3, 2, 2, 2], hL: 24, jaw: 0.62, pitch: 3 };
const CROUCH_ADD = { rootY: -1.0, pitch: -4, nL: [-8, -6, -4, -2, 0, 0, 0, 0], hL: -4 };

function blend(a, b, w) {
  if (w <= 0) return a;
  const o = {};
  for (const k in a) {
    const x = a[k], y = b[k];
    if (Array.isArray(x)) o[k] = x.map((v, i) => v + (y[i] - v) * w);
    else o[k] = x + (y - x) * w;
  }
  return o;
}
function addPose(p, add, w) {
  if (w <= 0) return p;
  const o = { ...p };
  for (const k in add) {
    if (k === 'rootY') { o.root = [p.root[0], p.root[1] + add.rootY * w, p.root[2]]; continue; }
    if (Array.isArray(add[k])) o[k] = p[k].map((v, i) => v + add[k][i] * w);
    else o[k] = p[k] + add[k] * w;
  }
  return o;
}

// flight path (dragon-local), keyed in time, starts at crouch root
const FLY_KEYS = [
  [15.3, 0, 0, 0], [15.85, 0, 5, 4], [16.45, 0.5, 12, 14], [17.15, 1.5, 20, 32], [17.95, 3, 28, 58],
  [18.85, 5, 36, 92], [19.65, 7, 44, 128], [20.45, 9, 52, 168], [21.3, 11, 60, 210],
];
function flyPos(t, out) {
  const base = [STAND.root[0], STAND.root[1] - 1.0, STAND.root[2]];
  const K = FLY_KEYS;
  if (t <= K[0][0]) return out.set(base[0], base[1], base[2]);
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const f = Math.min(1, (t - K[i][0]) / (K[i + 1][0] - K[i][0]));
  const g = (j) => K[Math.max(0, Math.min(K.length - 1, j))];
  const c = (a, b, cc, d, t2) => 0.5 * (2 * b + (-a + cc) * t2 + (2 * a - 5 * b + 4 * cc - d) * t2 * t2 + (-a + 3 * b - 3 * cc + d) * t2 * t2 * t2);
  const p = [1, 2, 3].map((k) => c(g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k], f));
  return out.set(base[0] + p[0], base[1] + p[1], base[2] + p[2]);
}

export function wingBeat(t) {
  if (t < TL.beatStart) return 0;
  if (t < TL.beatTop) return sm(TL.beatStart, TL.beatTop, t);
  return Math.cos((2 * Math.PI * (t - TL.beatTop)) / TL.beatPeriod);
}

const FOLD = { sweep: 76, lift: 30, twist: 0, elbow: -158, fan: [163, 168, 172, 176], droop: [18, 22, 26, 30], curl: [5, 5, 5, 5] };
const SPREAD = { sweep: 8, lift: 14, twist: -5, elbow: -42, fan: [16, 46, 76, 106], droop: [3, 5, 7, 9], curl: [8, 10, 12, 14] };
const ARM = [3.6, 5.0];
const FING = [8.6, 9.0, 8.0, 6.4];

function wingPose(t, wStand, wRoar) {
  const w1 = sm(...TL.spread1, t), w2 = sm(...TL.spread2, t), w3 = sm(...TL.spread3, t);
  const L = (a, b, w) => a + (b - a) * w;
  const p = {
    sweep: L(FOLD.sweep, SPREAD.sweep, w1) - 6 * wStand * (1 - w1), lift: L(FOLD.lift, SPREAD.lift, w1) + 6 * wStand * (1 - w1),
    twist: L(FOLD.twist, SPREAD.twist, w1), elbow: L(FOLD.elbow, SPREAD.elbow, w2),
    fan: FOLD.fan.map((v, i) => L(v, SPREAD.fan[i], w3)), droop: FOLD.droop.map((v, i) => L(v, SPREAD.droop[i], w3)),
    curl: FOLD.curl.map((v, i) => L(v, SPREAD.curl[i], w3)),
  };
  // breathing of the spread wing + roar pose
  p.lift += 15 * wRoar + 2 * Math.sin(t * 2.1) * w1;
  p.sweep -= 8 * wRoar;
  const wB = sm(14.8, 15.1, t);
  if (wB > 0) {
    const b = wingBeat(t), bl = wingBeat(t - 0.13);
    p.lift += 50 * b * wB;
    p.sweep -= 7 * b * wB;
    p.elbow += 12 * b * wB;
    p.twist += 10 * b * wB;
    p.fan = p.fan.map((v, i) => v - 10 * b * wB * (0.5 + i * 0.25));
    p.curl = p.curl.map((v) => v - 16 * bl * wB);
  }
  p.sag = 0.06 + 0.16 * w3;
  p.billow = 0.4 * w3 + (wB > 0 ? -0.6 * wingBeat(t - 0.1) * wB : 0);
  return p;
}

function wingFK(wp) {
  const S = V(0.75, 1.05, -0.2);
  const qSh = new THREE.Quaternion().setFromEuler(_e.set(wp.twist * D2R, wp.sweep * D2R, wp.lift * D2R, 'YZX'));
  const E = S.clone().addScaledVector(X.clone().applyQuaternion(qSh), ARM[0]);
  const qE = qSh.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y, wp.elbow * D2R));
  const W = E.clone().addScaledVector(X.clone().applyQuaternion(qE), ARM[1]);
  const mids = [], tips = [];
  for (let i = 0; i < 4; i++) {
    const qF = qE.clone()
      .multiply(new THREE.Quaternion().setFromAxisAngle(Y, wp.fan[i] * D2R))
      .multiply(new THREE.Quaternion().setFromAxisAngle(Z, -wp.droop[i] * D2R));
    const m = W.clone().addScaledVector(X.clone().applyQuaternion(qF), FING[i] * 0.55);
    const qF2 = qF.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y, wp.curl[i] * D2R));
    const tp = m.clone().addScaledVector(X.clone().applyQuaternion(qF2), FING[i] * 0.45);
    mids.push(m); tips.push(tp);
  }
  return { S, E, W, mids, tips, qE };
}

function radiusKey(i) {
  const K = [[0, 0.05], [6, 0.32], [12, 0.74], [16, 1.12], [18, 1.55], [19.5, 1.9], [21, 1.68], [22.5, 1.2], [25, 0.95], [29, 0.78]];
  for (let k = 0; k < K.length - 1; k++) {
    if (i <= K[k + 1][0]) {
      const f = (i - K[k][0]) / (K[k + 1][0] - K[k][0]);
      const s = f * f * (3 - 2 * f);
      return K[k][1] + (K[k + 1][1] - K[k][1]) * s;
    }
  }
  return K[K.length - 1][1];
}

function ik2(A, T, l1, l2, pole) {
  const d = T.clone().sub(A);
  let dist = d.length();
  const dir = d.normalize();
  dist = Math.min(Math.max(dist, 0.05), l1 + l2 - 1e-3);
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  const pd = pole.clone().sub(A);
  pd.addScaledVector(dir, -pd.dot(dir)).normalize();
  const knee = A.clone().addScaledVector(dir, a).addScaledVector(pd, h);
  const ankle = A.clone().addScaledVector(dir, dist);
  return { knee, ankle };
}

// ---------------------------------------------------------------- materials
function makeScaleTextures(seed) {
  const N = 256, C = 8;
  const H = new Float32Array(N * N), alb = new Uint8Array(N * N * 4), rough = new Uint8Array(N * N * 4), nrm = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const gx = (x / N) * C, gy = (y / N) * C;
      let f1 = 9, f2 = 9, id = 0, dyl = 0;
      const ry = Math.floor(gy);
      for (let oy = -1; oy <= 1; oy++) {
        const row = ry + oy, off = ((row % 2) + 2) % 2 * 0.5;
        const rx = Math.floor(gx - off);
        for (let ox = -1; ox <= 1; ox++) {
          const col = rx + ox;
          const wc = ((col % C) + C) % C, wr = ((row % C) + C) % C;
          const fx = col + off + 0.5 + (hash01(wc, wr, 1, seed) - 0.5) * 0.25;
          const fy = row + 0.5 + (hash01(wc, wr, 2, seed) - 0.5) * 0.25;
          const dx = gx - fx, dy = (gy - fy) * 1.15;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < f1) { f2 = f1; f1 = d; id = hash01(wc, wr, 3, seed); dyl = gy - fy; }
          else if (d < f2) f2 = d;
        }
      }
      const edge = f2 - f1;
      const hh = Math.min(1, edge / 0.1) * (1 - 0.55 * Math.min(1, (f1 / 0.62) ** 2));
      const shingle = 0.55 + 0.45 * Math.min(1, Math.max(0, 0.5 + dyl));
      H[y * N + x] = (hh * hh * (3 - 2 * hh)) * shingle;
      const q = (y * N + x) * 4;
      const a = Math.round(255 * Math.min(1, (0.55 + 0.45 * hh) * (0.8 + 0.4 * id)));
      alb[q] = alb[q + 1] = alb[q + 2] = a; alb[q + 3] = 255;
      rough[q] = 0; rough[q + 1] = Math.round(255 * (0.82 - 0.42 * hh)); rough[q + 2] = 0; rough[q + 3] = 255;
    }
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const hL = H[y * N + ((x - 1 + N) % N)], hR = H[y * N + ((x + 1) % N)];
      const hD = H[((y - 1 + N) % N) * N + x], hU = H[((y + 1) % N) * N + x];
      const k = 2.2;
      let nx = (hL - hR) * k, ny = (hD - hU) * k, nz = 1;
      const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const q = (y * N + x) * 4;
      nrm[q] = Math.round((nx * 0.5 + 0.5) * 255); nrm[q + 1] = Math.round((ny * 0.5 + 0.5) * 255); nrm[q + 2] = Math.round((nz * 0.5 + 0.5) * 255); nrm[q + 3] = 255;
    }
  const mk = (d, srgb) => {
    const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true; return t;
  };
  return { map: mk(alb, true), roughnessMap: mk(rough, false), normalMap: mk(nrm, false) };
}

function injectHaze(sh, shared) {
  sh.uniforms.tSkyLUT = shared.tSkyLUT;
  sh.uniforms.uHazeBeta = shared.uHazeBeta;
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\n' + ATMO_GLSL + HAZE_GLSL)
    .replace('#include <fog_fragment>', `{ vec3 wdir = normalize(transpose(mat3(viewMatrix)) * (-vViewPosition));
       gl_FragColor.rgb = applyHaze(gl_FragColor.rgb, wdir, length(vViewPosition)); }`);
}

function makeBodyMaterial(shared, tex) {
  const m = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0.06, 0.04, 0.034), map: tex.map, roughnessMap: tex.roughnessMap, normalMap: tex.normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8), roughness: 1, metalness: 0.22,
  });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSnow = shared.uSnow;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 surf; varying vec2 vSurf; varying vec3 vWN2; varying vec3 vWP2; varying vec2 vUvB;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvSurf = surf; vUvB = uv; vWN2 = normalize(mat3(modelMatrix) * objectNormal); vWP2 = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vSurf; varying vec3 vWN2; varying vec3 vWP2; varying vec2 vUvB; uniform float uSnow;
        float bh(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
        float bn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
          return mix(mix(mix(bh(i), bh(i+vec3(1,0,0)), f.x), mix(bh(i+vec3(0,1,0)), bh(i+vec3(1,1,0)), f.x), f.y),
                     mix(mix(bh(i+vec3(0,0,1)), bh(i+vec3(1,0,1)), f.x), mix(bh(i+vec3(0,1,1)), bh(i+vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float aroundB = min(vSurf.x, 1.0 - vSurf.x);
        float belly = smoothstep(0.17, 0.09, aroundB);
        float plates = smoothstep(0.0, 0.12, abs(fract(vUvB.y * 2.2) - 0.5) * 2.0);
        vec3 bellyCol = vec3(0.2, 0.13, 0.075) * (0.55 + 0.45 * plates);
        diffuseColor.rgb = mix(diffuseColor.rgb, bellyCol, belly);
        // bronze tint near flank, darker spine
        float dorsal = smoothstep(0.32, 0.5, aroundB);
        diffuseColor.rgb *= mix(vec3(1.25, 1.05, 0.8), vec3(0.8, 0.85, 0.9), dorsal);
        float snowN = bn(vWP2 * 2.3) * 0.5 + bn(vWP2 * 9.0) * 0.5;
        float snowMask = uSnow * smoothstep(0.7, 0.95, normalize(vWN2).y + (snowN - 0.5) * 0.4) * smoothstep(0.4, 0.62, snowN) * 0.85;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.82, 0.85, 0.9), snowMask);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.5, belly); roughnessFactor = mix(roughnessFactor, 0.8, snowMask);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        metalnessFactor *= (1.0 - snowMask) * (1.0 - belly * 0.8);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(mix(normal, nonPerturbedNormal, max(belly * 0.7, snowMask * 0.8)));`);
    injectHaze(sh, shared);
  };
  return m;
}

function makeMembraneMaterial(shared) {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.15, 0.055, 0.04), roughness: 0.6, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSunDirW = shared.uSunDir;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMUv;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMUv = uv;');
    sh.uniforms.uSunE = shared.uSunE;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSunDirW; uniform vec3 uSunE; varying vec2 vMUv;')
      .replace('#include <opaque_fragment>', `
        {
          vec3 Lv = normalize((viewMatrix * vec4(uSunDirW, 0.0)).xyz);
          vec3 Vv = normalize(vViewPosition);
          float back = max(-dot(normal, Lv), 0.0);
          float fwd = pow(max(dot(-Vv, Lv), 0.0), 3.0);
          float veins = 1.0 - 0.55 * smoothstep(0.08, 0.0, abs(fract(vMUv.x * 4.0) - 0.5) - 0.42);
          float edge = smoothstep(0.0, 0.12, vMUv.y) * (0.75 + 0.25 * (1.0 - vMUv.y));
          vec3 trans = uSunE * vec3(1.0, 0.3, 0.1) * (0.18 * back + 0.9 * fwd * back) * veins * edge;
          outgoingLight += trans * 0.3;
        }
        #include <opaque_fragment>`);
    injectHaze(sh, shared);
  };
  return m;
}

function makeBoneMaterial(shared) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 surf; varying vec2 vSurf;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf = surf;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vSurf;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb = mix(vec3(0.07, 0.06, 0.05), vec3(0.62, 0.56, 0.44), smoothstep(0.1, 0.95, vSurf.y));`);
    injectHaze(sh, shared);
  };
  return m;
}

function makeEyeMaterial(shared) {
  return new THREE.ShaderMaterial({
    uniforms: { uSunDir: shared.uSunDir, uSunE: shared.uSunE, uAmb: shared.uAmb, uGlow: { value: 0 }, uPupil: { value: 0.4 }, uTime: shared.uTime },
    vertexShader: `varying vec3 vL; varying vec3 vWN; varying vec3 vWP;
      void main(){ vL = position; vWN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position, 1.0); vWP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform vec3 uSunDir, uSunE, uAmb; uniform float uGlow, uPupil, uTime;
      varying vec3 vL; varying vec3 vWN; varying vec3 vWP;
      void main(){
        vec3 p = normalize(vL);
        vec2 q = p.xy / max(0.35, p.z + 0.65) * 1.25;
        float r = length(q);
        float ang = atan(q.y, q.x);
        float fib = 0.62 + 0.38 * (0.5 + 0.5 * sin(ang * 41.0 + 3.0 * sin(ang * 7.0 + r * 9.0)));
        vec3 iris = mix(vec3(1.0, 0.62, 0.12), vec3(0.7, 0.14, 0.01), smoothstep(0.05, 0.8, r)) * fib;
        iris *= smoothstep(1.15, 0.7, r) * smoothstep(-0.2, 0.4, p.z);
        float pup = smoothstep(1.0, 0.75, length(vec2(q.x / max(uPupil, 0.02), q.y / 0.95)));
        vec3 alb = iris * (1.0 - pup);
        vec3 N = normalize(vWN), Vd = normalize(cameraPosition - vWP);
        float ndl = max(dot(N, uSunDir), 0.0);
        vec3 lit = alb * 0.45 * (uSunE * ndl / 3.14159 + uAmb);
        vec3 H = normalize(uSunDir + Vd);
        float spec = pow(max(dot(N, H), 0.0), 1400.0) * 60.0;
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, Vd), 0.0), 5.0);
        vec3 emis = alb * uGlow * (0.9 + 0.1 * sin(uTime * 2.7)) * (1.0 + 0.6 * pow(1.0 - r * 0.8, 3.0));
        vec3 col = lit + emis + uSunE * spec * 0.06 + uAmb * fres * 0.6;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

// ---------------------------------------------------------------- dragon
export class Dragon {
  constructor(shared, seed, yawWorld) {
    this.shared = shared;
    this.root = new THREE.Group();
    this.root.position.set(0, PLATFORM_Y, 0);
    this.root.rotation.y = yawWorld;
    this.root.updateMatrixWorld(true);
    const tex = makeScaleTextures(seed);
    this.matBody = makeBodyMaterial(shared, tex);
    this.matMem = makeMembraneMaterial(shared);
    this.matBone = makeBoneMaterial(shared);
    this.matEye = makeEyeMaterial(shared);

    // cross-section: flatter belly, slight dorsal ridge along the spine
    const bodyShape = (sh, a) => {
      sh.y *= sh.y < 0 ? 0.82 : 0.95;
      sh.r = 1 + 0.06 * Math.pow(Math.max(0, Math.cos(a - Math.PI)), 24);
    };
    this.body = new Tube(30, 5, 28, this.matBody, { shape: bodyShape, uvTile: 1.25 });
    this.root.add(this.body.mesh);
    this.legs = [0, 1, 2, 3].map(() => {
      const t = new Tube(5, 5, 14, this.matBody, { uvTile: 0.9 });
      this.root.add(t.mesh); return t;
    });
    this.arms = [0, 1].map(() => { const t = new Tube(4, 5, 12, this.matBody, { uvTile: 0.9 }); this.root.add(t.mesh); return t; });
    this.fingers = [];
    for (let i = 0; i < 8; i++) { const t = new Tube(3, 5, 8, this.matBody, { uvTile: 0.6 }); this.root.add(t.mesh); this.fingers.push(t); }
    // membranes
    this.NS = 10; this.NTm = 10;
    this.membranes = [0, 1].map(() => this._makeMembrane());
    // claws / spikes (bone material)
    const cone = new THREE.ConeGeometry(0.5, 1, 7, 1);
    cone.translate(0, 0.5, 0);
    const surf = new Float32Array(cone.attributes.position.count * 2);
    for (let i = 0; i < cone.attributes.position.count; i++) { surf[i * 2] = 0; surf[i * 2 + 1] = cone.attributes.position.getY(i); }
    cone.setAttribute('surf', new THREE.BufferAttribute(surf, 2));
    this.NSPIKE = 46;
    this.spikes = new THREE.InstancedMesh(cone, this.matBone, this.NSPIKE);
    this.spikes.castShadow = true; this.spikes.frustumCulled = false;
    this.claws = new THREE.InstancedMesh(cone, this.matBone, 14);
    this.claws.castShadow = true; this.claws.frustumCulled = false;
    this.root.add(this.spikes, this.claws);
    this._buildHead();
    this.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.eyeMeshes.forEach((e) => { e.castShadow = false; });
    this.state = {};
  }

  _makeMembrane() {
    const NS = this.NS, NT = this.NTm, per = (NS + 1) * (NT + 1);
    const pos = new Float32Array(per * 4 * 3), uv = new Float32Array(per * 4 * 2);
    const idx = [];
    for (let p = 0; p < 4; p++) {
      for (let j = 0; j <= NT; j++) for (let i = 0; i <= NS; i++) { const q = p * per + j * (NS + 1) + i; uv[q * 2] = p + i / NS; uv[q * 2 + 1] = j / NT; }
      for (let j = 0; j < NT; j++)
        for (let i = 0; i < NS; i++) {
          const a = p * per + j * (NS + 1) + i, b = a + 1, c = a + NS + 1, d = c + 1;
          idx.push(a, b, c, b, d, c);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    const mesh = new THREE.Mesh(g, this.matMem);
    mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
    this.root.add(mesh);
    return { mesh, g, pos, per };
  }

  _buildHead() {
    const head = new THREE.Group();
    this.head = head;
    this.root.add(head);
    const inner = new THREE.Group();
    inner.position.z = -0.45;
    inner.scale.setScalar(1.28);
    head.add(inner);
    this.headInner = inner;
    const secs = [
      { z: 0.0, w: 0.52, h: 0.52, cy: 0.05 }, { z: 0.45, w: 0.72, h: 0.66, cy: 0.1 }, { z: 1.0, w: 0.76, h: 0.6, cy: 0.12 },
      { z: 1.55, w: 0.6, h: 0.48, cy: 0.04 }, { z: 2.2, w: 0.5, h: 0.4, cy: -0.02 }, { z: 2.7, w: 0.46, h: 0.35, cy: -0.05 },
      { z: 3.02, w: 0.3, h: 0.25, cy: -0.07 }, { z: 3.15, w: 0.09, h: 0.08, cy: -0.08 },
    ];
    this.headSecs = secs;
    const g2 = (x, s) => Math.exp(-(x * x) / (s * s));
    const skullFn = (sx, sy, a, z) => {
      let m = 1;
      for (const side of [1, -1]) {
        const ab = side > 0 ? Math.PI / 2 + 0.72 : Math.PI * 2 - (Math.PI / 2 + 0.72);
        const ae = side > 0 ? Math.PI / 2 + 0.3 : Math.PI * 2 - (Math.PI / 2 + 0.3);
        m += 0.15 * g2(z - 0.92, 0.3) * g2(a - ab, 0.3);
        m -= 0.1 * g2(z - 1.02, 0.2) * g2(a - ae, 0.24);
        // cheek ridge
        m += 0.06 * g2(z - 0.5, 0.35) * g2(a - (side > 0 ? Math.PI / 2 - 0.2 : Math.PI * 1.5 + 0.2), 0.3);
      }
      // nostril bumps
      m += 0.08 * g2(z - 2.85, 0.15) * (g2(a - (Math.PI - 0.5), 0.25) + g2(a - (Math.PI + 0.5), 0.25));
      if (sy < 0) m *= 1 - 0.38 * Math.pow(-sy, 1.5);
      return m;
    };
    const skull = new THREE.Mesh(loftGeometry(secs, { radial: 40, samples: 64, shapeFn: skullFn, uvTile: 0.2 }), this.matBody);
    inner.add(skull);
    // jaw
    const jaw = new THREE.Group();
    jaw.position.set(0, -0.28, 0.35);
    inner.add(jaw);
    this.jaw = jaw;
    const jsecs = [
      { z: 0, w: 0.46, h: 0.2, cy: -0.06 }, { z: 0.7, w: 0.46, h: 0.2, cy: -0.1 }, { z: 1.4, w: 0.39, h: 0.16, cy: -0.1 },
      { z: 2.1, w: 0.31, h: 0.12, cy: -0.08 }, { z: 2.55, w: 0.2, h: 0.08, cy: -0.06 }, { z: 2.7, w: 0.06, h: 0.04, cy: -0.05 },
    ];
    const jawFn = (sx, sy) => (sy > 0 ? 1 - 0.4 * Math.pow(sy, 1.5) : 1);
    jaw.add(new THREE.Mesh(loftGeometry(jsecs, { radial: 24, samples: 30, shapeFn: jawFn, uvTile: 0.2 }), this.matBody));
    // teeth
    const tooth = new THREE.ConeGeometry(0.035, 0.16, 5);
    const tsurf = new Float32Array(tooth.attributes.position.count * 2).fill(0.95);
    tooth.setAttribute('surf', new THREE.BufferAttribute(tsurf, 2));
    const upperT = new THREE.InstancedMesh(tooth, this.matBone, 20), lowerT = new THREE.InstancedMesh(tooth, this.matBone, 18);
    const mtx = new THREE.Matrix4(), qd = new THREE.Quaternion().setFromAxisAngle(X, Math.PI), qu = new THREE.Quaternion();
    const lerpSec = (S, z) => { let i = 0; while (i < S.length - 2 && z > S[i + 1].z) i++; const f = (z - S[i].z) / (S[i + 1].z - S[i].z); return { w: S[i].w + (S[i + 1].w - S[i].w) * f, h: S[i].h + (S[i + 1].h - S[i].h) * f, cy: S[i].cy + (S[i + 1].cy - S[i].cy) * f }; };
    let n = 0;
    for (let i = 0; i < 10; i++) for (const sd of [1, -1]) {
      const z = 1.25 + i * 0.18, s = lerpSec(secs, z);
      mtx.compose(V(sd * s.w * 0.82, s.cy - s.h * 0.58, z), qd, V(0.8, 0.5 + 0.35 * (i === 1 ? 1.6 : hash01(i, sd, 3, 5)), 0.8));
      upperT.setMatrixAt(n++, mtx);
    }
    n = 0;
    for (let i = 0; i < 9; i++) for (const sd of [1, -1]) {
      const z = 0.95 + i * 0.17, s = lerpSec(jsecs, z);
      mtx.compose(V(sd * s.w * 0.78, s.cy + s.h * 0.55 + 0.04, z), qu, V(0.8, 0.45 + 0.3 * hash01(i, sd, 4, 5), 0.8));
      lowerT.setMatrixAt(n++, mtx);
    }
    inner.add(upperT); jaw.add(lowerT);
    // horns
    const hornSets = [
      { p: [[0.38, 0.42, 0.25], [0.56, 0.76, -0.35], [0.7, 1.02, -1.2], [0.64, 1.32, -2.1], [0.5, 1.6, -2.8]], r: [0.2, 0.16, 0.11, 0.06, 0.012] },
      { p: [[0.62, -0.02, 0.4], [0.92, -0.04, -0.2], [1.08, -0.12, -0.78]], r: [0.09, 0.05, 0.01] },
      { p: [[0.5, 0.25, 0.1], [0.78, 0.36, -0.45], [0.95, 0.42, -1.05]], r: [0.08, 0.05, 0.01] },
    ];
    for (const hs of hornSets) for (const sd of [1, -1]) {
      const t = new Tube(hs.p.length, 6, 10, this.matBone, { uvTile: 0.5 });
      t.update(hs.p.map((q) => V(q[0] * sd, q[1], q[2])), hs.r, null, V(0, 0, 1));
      inner.add(t.mesh);
    }
    // eyes + lids
    this.eyes = []; this.eyeMeshes = []; this.lids = []; this.eyeLights = [];
    const eyeGeo = new THREE.SphereGeometry(0.135, 32, 24);
    eyeGeo.rotateX(Math.PI / 2);
    const lidGeo = new THREE.SphereGeometry(0.15, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const lidLow = new THREE.SphereGeometry(0.148, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    for (const lg of [lidGeo, lidLow]) { const u = lg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 6.0, u.getY(i) * 2.2); }
    for (const lg of [lidGeo, lidLow]) lg.setAttribute('surf', new THREE.BufferAttribute(new Float32Array(lg.attributes.position.count * 2).fill(0.5), 2));
    for (const sd of [1, -1]) {
      const eg = new THREE.Group();
      eg.position.set(sd * 0.64, 0.27, 1.02);
      const gaze = V(sd, 0.12, 0.5).normalize();
      const up = V(0, 1, 0).addScaledVector(gaze, -gaze.y).normalize();
      const xa = V().crossVectors(up, gaze);
      eg.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xa, up, gaze));
      inner.add(eg);
      const eye = new THREE.Mesh(eyeGeo, this.matEye);
      eg.add(eye);
      const lid = new THREE.Mesh(lidGeo, this.matBody);
      eg.add(lid);
      const low = new THREE.Mesh(lidLow, this.matBody);
      low.rotation.x = Math.PI + 0.42;
      eg.add(low);
      const pl = new THREE.PointLight(0xff9a3a, 0, 2.6, 2);
      pl.position.set(0, 0, 0.5);
      eg.add(pl);
      this.eyes.push(eg); this.eyeMeshes.push(eye); this.lids.push(lid); this.eyeLights.push(pl);
    }
  }

  // ------------------------------------------------ analytic evaluation
  weights(t) {
    return {
      head: sm(...TL.head, t), stand: sm(...TL.stand, t),
      roar: sm(TL.roar[0], TL.roar[1], t) * (1 - sm(TL.roar[2], TL.roar[3], t)),
      crouch: sm(TL.crouch[0], TL.crouch[1], t) * (1 - sm(TL.crouch[2], TL.crouch[3], t)),
      fly: sm(...TL.fly, t),
    };
  }

  groundLocal(x, z) {
    const c = Math.cos(this.root.rotation.y), s = Math.sin(this.root.rotation.y);
    const wx = x * c + z * s, wz = -x * s + z * c;
    return heightAt(wx, wz) - PLATFORM_Y;
  }

  evalSkeleton(t) {
    const w = this.weights(t);
    let p = blend(SLEEP, HEADUP, w.head);
    p = blend(p, STAND, w.stand);
    // sleep micro motion
    const tailSway = (1 - w.stand) * Math.sin(t * 0.8);
    p = { ...p, tlY: p.tlY.map((v, i) => v + (i > 12 ? tailSway * 2.5 : 0)) };
    p = addPose(p, ROAR_ADD, w.roar);
    if (w.roar > 0) p.hY += Math.sin(t * 23) * 1.2 * w.roar;
    p = addPose(p, CROUCH_ADD, w.crouch);
    // flight pose
    if (w.fly > 0) {
      const fp = flyPos(t, V()), fp2 = flyPos(t + 0.05, V());
      const vel = fp2.sub(fp).multiplyScalar(20);
      const horiz = Math.hypot(vel.x, vel.z);
      const pitch = Math.min(52, (Math.atan2(vel.y, Math.max(horiz, 0.01)) / D2R) * 0.85);
      const yaw = Math.atan2(vel.x, vel.z) / D2R;
      const b = wingBeat(t);
      const ph = t * 2 * Math.PI * 0.9;
      const FLY = {
        root: [fp.x, fp.y - 0.35 * b, fp.z], yaw, pitch, roll: 4 * Math.sin(t * 1.3),
        tY: [0, 0, 0], tL: [-2, -2, -1],
        nY: arr(NN, 0).map((_, i) => 1.5 * Math.sin(ph - i * 0.3)), nL: arr(NN, 0).map((_, i) => (i < 4 ? 2 : -pitch * 0.14)),
        hY: 0, hL: -pitch * 0.25, hR: 0, jaw: 0.08,
        tlY: arr(NTL, 0).map((_, i) => 4.5 * Math.sin(ph - i * 0.42)), tlD: arr(NTL, 0).map((_, i) => -1 + 2.2 * Math.sin(ph * 1.0 - i * 0.35) * 0.6 + (i < 4 ? 3 : 0)),
      };
      p = blend(p, FLY, w.fly);
    }
    // FK
    const rootQ = new THREE.Quaternion().setFromEuler(_e.set(-p.pitch * D2R, p.yaw * D2R, p.roll * D2R, 'YXZ'));
    const rootP = V(...p.root);
    const qYL = (yaw, lift) => new THREE.Quaternion().setFromEuler(_e.set(-lift * D2R, yaw * D2R, 0, 'YXZ'));
    const fP = [rootP.clone()], fQ = [rootQ.clone()];
    let q = rootQ.clone(), pp = rootP.clone();
    for (let i = 0; i < NT + NN; i++) {
      const isT = i < NT;
      q = q.clone().multiply(qYL(isT ? p.tY[i] : p.nY[i - NT], isT ? p.tL[i] : p.nL[i - NT]));
      pp = pp.clone().addScaledVector(Z.clone().applyQuaternion(q), isT ? LT : LN);
      fP.push(pp); fQ.push(q);
    }
    const bP = [], bQ = [];
    q = rootQ.clone(); pp = rootP.clone();
    for (let i = 0; i < NTL; i++) {
      q = q.clone().multiply(qYL(p.tlY[i], p.tlD[i]));
      pp = pp.clone().addScaledVector(Z.clone().applyQuaternion(q), -LTL);
      bP.push(pp); bQ.push(q);
    }
    const P = [...bP.slice().reverse(), ...fP];
    const Q = [...bQ.slice().reverse(), ...fQ];
    const breath = Math.sin((2 * Math.PI * t) / 4.2);
    const R = P.map((_, i) => radiusKey(i) * (i >= 17 && i <= 22 ? 1 + 0.035 * breath * (1 - w.stand) : 1));
    // ground contact
    const stickBody = (1 - w.stand), stickNeck = (1 - w.head);
    for (let i = 0; i < P.length; i++) {
      const g = this.groundLocal(P[i].x, P[i].z);
      const st = i <= 21 ? stickBody : stickNeck;
      const target = g + R[i] * 0.84;
      P[i].y += (target - P[i].y) * st;
      P[i].y = Math.max(P[i].y, g + R[i] * 0.7);
    }
    // head frame
    const headQ = Q[29].clone().multiply(new THREE.Quaternion().setFromEuler(_e.set(-p.hL * D2R, p.hY * D2R, p.hR * D2R, 'YXZ')));
    const headP = P[29].clone();
    // head on ground while sleeping
    if (stickNeck > 0) {
      const fwd = Z.clone().applyQuaternion(headQ);
      const tip = headP.clone().addScaledVector(fwd, 2.6);
      const g = this.groundLocal(tip.x, tip.z);
      const want = g + 0.42;
      if (tip.y > want) {
        const ang = Math.atan2(tip.y - want, 2.6) * stickNeck;
        const right = X.clone().applyQuaternion(headQ);
        headQ.premultiply(new THREE.Quaternion().setFromAxisAngle(right, ang));
      }
    }
    return { P, Q, R, w, pose: p, headQ, headP, breath };
  }

  update(t) {
    const sk = this.evalSkeleton(t);
    const { P, Q, R, w } = sk;
    this.state = sk;
    const ups = Q.map((q) => Y.clone().applyQuaternion(q));
    this.body.update(P, R, ups);
    // head
    this.head.position.copy(sk.headP);
    this.head.quaternion.copy(sk.headQ);
    this.jaw.rotation.x = sk.pose.jaw;
    // eyes
    const twitch = sm(TL.eyeTwitch[0], TL.eyeTwitch[0] + 0.07, t) * (1 - sm(TL.eyeTwitch[1] - 0.07, TL.eyeTwitch[1], t)) * 0.12;
    const blink = sm(TL.blink[0], TL.blink[1], t) * (1 - sm(TL.blink[1], TL.blink[2], t));
    const open = Math.max(twitch, sm(...TL.eyeOpen, t) * (1 - blink));
    // lid edge clears the lower lid at ~24 deg; map openness onto the visible range
    const lidAng = (31 - open * 59) * D2R;
    this.lids.forEach((l) => (l.rotation.x = lidAng));
    const glow = sm(TL.eyeOpen[0] + 0.05, TL.eyeOpen[1] + 0.3, t) * (1 + 0.6 * w.roar);
    this.matEye.uniforms.uGlow.value = 2.4 * glow;
    this.matEye.uniforms.uPupil.value = 0.26 + (0.08 - 0.26) * sm(...TL.pupil, t);
    this.eyeLights.forEach((l) => (l.intensity = 0.5 * glow * open));
    this.eyeGlow = glow;
    this.eyeOpenAmt = open;
    // spikes along the dorsal line
    const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), sc = V();
    const M = this.body.M, sps = this.body.sps;
    for (let i = 0; i < this.NSPIKE; i++) {
      const ci = 4 + (i / (this.NSPIKE - 1)) * 23.5;
      const k = Math.min(M - 1, Math.round(ci * sps));
      const C = this.body.centers[k], up = this.body.ups[k], tg = this.body.tangents[k], r = this.body.radii[k];
      const base = C.clone().addScaledVector(up, r * 0.9);
      const dir = up.clone().multiplyScalar(0.85).addScaledVector(tg, -0.55).normalize();
      qq.setFromUnitVectors(Y, dir);
      const hgt = 0.18 + r * 0.42 * (0.85 + 0.3 * Math.sin(i * 2.1));
      sc.set(hgt * 0.32, hgt, hgt * 0.32 * 1.6);
      m4.compose(base, qq, sc);
      this.spikes.setMatrixAt(i, m4);
    }
    this.spikes.instanceMatrix.needsUpdate = true;
    // legs
    let claw = 0;
    const legDefs = [
      { j: 21, side: 1, front: true }, { j: 21, side: -1, front: true },
      { j: 18, side: 1, front: false }, { j: 18, side: -1, front: false },
    ];
    legDefs.forEach((L, li) => {
      const c = P[L.j], q = Q[L.j];
      const fwd = Z.clone().applyQuaternion(q), up = Y.clone().applyQuaternion(q), rt = X.clone().applyQuaternion(q);
      const A = c.clone().addScaledVector(rt, L.side * (L.front ? 1.05 : 1.1)).addScaledVector(up, L.front ? -0.55 : -0.4).addScaledVector(fwd, L.front ? -0.2 : 0.3);
      const fwdH = V(fwd.x, 0, fwd.z).normalize();
      const rtH = V(rt.x, 0, rt.z).normalize();
      const ground = (v) => { v.y = this.groundLocal(v.x, v.z); return v; };
      const sleepT = ground(A.clone().addScaledVector(rtH, L.side * (L.front ? 0.9 : 1.0)).addScaledVector(fwdH, L.front ? 1.6 : 1.2));
      const standT = ground(A.clone().addScaledVector(rtH, L.side * (L.front ? 0.35 : 0.45)).addScaledVector(fwdH, L.front ? 0.6 : 0.15));
      const flyT = A.clone().addScaledVector(fwd, L.front ? 0.9 : -2.4).addScaledVector(up, L.front ? -1.5 : -1.0).addScaledVector(rt, L.side * 0.2);
      const target = sleepT.lerp(standT, w.stand).lerp(flyT, w.fly);
      const footFwd = fwdH.clone().lerp(fwd.clone().multiplyScalar(L.front ? 0.4 : -1).add(up.clone().multiplyScalar(-0.6)), w.fly).normalize();
      const ankleT = target.clone().add(V(0, 0.48 * (1 - w.fly), 0)).addScaledVector(footFwd, -0.25);
      const l1 = L.front ? 1.9 : 2.2, l2 = L.front ? 1.8 : 2.0;
      const pole = A.clone().addScaledVector(fwd, L.front ? -2 : 2).addScaledVector(rt, L.side * 0.6);
      const { knee, ankle } = ik2(A, ankleT, l1, l2, pole);
      const toe = ankle.clone().addScaledVector(footFwd, 0.62).add(V(0, -0.36 * (1 - w.fly), 0));
      const Ain = A.clone().addScaledVector(rt, -L.side * 0.5).addScaledVector(up, 0.3);
      const rr = L.front ? [0.8, 0.7, 0.46, 0.3, 0.19] : [1.0, 0.9, 0.55, 0.34, 0.21];
      this.legs[li].update([Ain, A, knee, ankle, toe], rr, null, fwd);
      for (let k = -1; k <= 1; k++) {
        const base = toe.clone().addScaledVector(rtH, k * 0.16 * L.side).addScaledVector(footFwd, 0.08);
        const dir = footFwd.clone().addScaledVector(rtH, k * 0.25).add(V(0, -0.55, 0)).normalize();
        qq.setFromUnitVectors(Y, dir);
        m4.compose(base, qq, V(0.12, 0.36, 0.12));
        this.claws.setMatrixAt(claw++, m4);
      }
    });
    // wings
    const wp = wingPose(t, w.stand, w.roar);
    const fk = wingFK(wp);
    const chestP = P[21], chestQ = Q[21], hipP = P[18], hipQ = Q[18], midP = P[19].clone().lerp(P[20], 0.5), midQ = Q[19];
    for (let side = 0; side < 2; side++) {
      const sx = side === 0 ? 1 : -1;
      const toL = (v) => V(v.x * sx, v.y, v.z).applyQuaternion(chestQ).add(chestP);
      const S = toL(fk.S), E = toL(fk.E), Wr = toL(fk.W);
      const mids = fk.mids.map(toL), tips = fk.tips.map(toL);
      const hipRt = X.clone().applyQuaternion(hipQ), hipUp = Y.clone().applyQuaternion(hipQ);
      const H = hipP.clone().addScaledVector(hipRt, sx * 1.0).addScaledVector(hipUp, 0.6);
      const midRt = X.clone().applyQuaternion(midQ), midUp = Y.clone().applyQuaternion(midQ);
      const Mb = midP.clone().addScaledVector(midRt, sx * 1.25).addScaledVector(midUp, 1.15);
      const Sin = S.clone().addScaledVector(X.clone().applyQuaternion(chestQ), -sx * 0.5).addScaledVector(Y.clone().applyQuaternion(chestQ), -0.35);
      this.arms[side].update([Sin, S, E, Wr], [0.42, 0.33, 0.22, 0.16], null, Y.clone().applyQuaternion(chestQ));
      for (let f = 0; f < 4; f++) this.fingers[side * 4 + f].update([Wr, mids[f], tips[f]], [0.13, 0.085, 0.02], null, Y.clone().applyQuaternion(chestQ));
      // thumb claw
      const fa = Wr.clone().sub(E).normalize();
      qq.setFromUnitVectors(Y, fa.clone().add(Y.clone().applyQuaternion(chestQ).multiplyScalar(0.4)).normalize());
      m4.compose(Wr, qq, V(0.12, 0.55, 0.12));
      this.claws.setMatrixAt(claw++, m4);
      this._updateMembrane(this.membranes[side], S, E, Wr, mids, tips, H, Mb, wp, sx);
    }
    this.claws.instanceMatrix.needsUpdate = true;
  }

  _updateMembrane(mb, S, E, W, mids, tips, H, Mb, wp, sx) {
    const NS = this.NS, NT = this.NTm, per = mb.per, pos = mb.pos;
    const tmp = V(), a = V(), b = V();
    const fingerCurve = (f, t, out) => (t < 0.55 ? out.copy(W).lerp(mids[f], t / 0.55) : out.copy(mids[f]).lerp(tips[f], (t - 0.55) / 0.45));
    for (let p = 0; p < 4; p++) {
      let c0, c1, d0, d1;
      if (p < 3) {
        const A = tips[p], B = tips[p + 1];
        const inner = W.clone().sub(A.clone().add(B).multiplyScalar(0.5));
        const len = A.distanceTo(B);
        inner.normalize();
        c0 = (s, o) => o.copy(W);
        c1 = (s, o) => o.copy(A).lerp(B, s).addScaledVector(inner, Math.sin(Math.PI * s) * wp.sag * len);
        d0 = (t, o) => fingerCurve(p, t, o);
        d1 = (t, o) => fingerCurve(p + 1, t, o);
      } else {
        const A = tips[3], B = H;
        const inner = E.clone().lerp(W, 0.5).sub(A.clone().add(B).multiplyScalar(0.5)).normalize();
        const len = A.distanceTo(B);
        c0 = (s, o) => (s < 0.5 ? o.copy(W).lerp(E, s * 2) : o.copy(E).lerp(S, s * 2 - 1));
        c1 = (s, o) => o.copy(A).lerp(B, s).addScaledVector(inner, Math.sin(Math.PI * s) * wp.sag * len * 0.8);
        d0 = (t, o) => fingerCurve(3, t, o);
        d1 = (t, o) => { const u = 1 - t; return o.set(0, 0, 0).addScaledVector(S, u * u).addScaledVector(Mb, 2 * u * t).addScaledVector(H, t * t); };
      }
      const P00 = c0(0, V()), P10 = c0(1, V()), P01 = c1(0, V()), P11 = c1(1, V());
      const nrm = V().crossVectors(P10.clone().sub(P00).add(P11.clone().sub(P01)), P01.clone().sub(P00).add(P11.clone().sub(P10)));
      if (nrm.lengthSq() > 1e-8) nrm.normalize();
      const bil = wp.billow * 0.06 * sx;
      for (let j = 0; j <= NT; j++) {
        const t = j / NT;
        for (let i = 0; i <= NS; i++) {
          const s = i / NS;
          c0(s, a); c1(s, b);
          tmp.copy(a).multiplyScalar(1 - t).addScaledVector(b, t);
          d0(t, a); d1(t, b);
          tmp.addScaledVector(a, 1 - s).addScaledVector(b, s);
          tmp.addScaledVector(P00, -(1 - s) * (1 - t)).addScaledVector(P10, -s * (1 - t)).addScaledVector(P01, -(1 - s) * t).addScaledVector(P11, -s * t);
          const len = P01.distanceTo(P00) + P11.distanceTo(P10);
          tmp.addScaledVector(nrm, Math.sin(Math.PI * s) * Math.sin(Math.PI * t) * bil * len * 0.5);
          const q = (p * per + j * (NS + 1) + i) * 3;
          pos[q] = tmp.x; pos[q + 1] = tmp.y; pos[q + 2] = tmp.z;
        }
      }
    }
    mb.g.attributes.position.needsUpdate = true;
    mb.g.computeVertexNormals();
  }

  // ---- helpers for camera / fx (dragon-local -> world)
  toWorld(v) { return v.clone().applyMatrix4(this.root.matrixWorld); }
  headWorld() { return this.toWorld(this.head.position); }
  eyeWorld(i = 1) { const v = V(); this.eyes[i].getWorldPosition(v); return v; }
  headAxes() {
    const q = new THREE.Quaternion(); this.head.getWorldQuaternion(q);
    return { fwd: Z.clone().applyQuaternion(q), up: Y.clone().applyQuaternion(q), right: X.clone().applyQuaternion(q) };
  }
  nostrilWorld() {
    const v = V(0, -0.02, 2.9); this.headInner.localToWorld(v); return v;
  }
  chestWorld() { return this.toWorld(this.state.P[21]); }
  jointWorld(i) { return this.toWorld(this.state.P[i]); }
}
