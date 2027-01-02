// 연출표. 모든 값이 시간 t(0~20초)만의 함수라서 20초마다 같은 그림으로 돌아온다.
//
//  0.0 –  6.6  웅덩이에 네온이 하나씩 켜진다. 우산 쓴 사람이 골목으로 걸어 들어간다.
//  6.6 – 11.2  올려다본 하늘. 빈 택시가 탐조등을 비추며 머리 위를 지나간다. 서지 않는다.
// 11.2 – 15.2  뒷모습. 멀어지는 붉은 꼬리등을 바라보다 고개를 내린다.
// 15.2 – 20.0  골목 전체. 간판이 먼 곳부터 꺼지고, 광고판 하나만 남는다.
import * as THREE from 'three';
import { LOOP, SIGNS } from './world/layout.js';
import { clamp, lerp, rng } from './core/rng.js';

const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;

// 단조 구간을 부드럽게 잇는 키프레임 (에르미트)
function curve(keys) {
  const n = keys.length;
  const m = keys.map((k, i) => {
    if (i === 0 || i === n - 1) return 0;
    const a = keys[i - 1], b = keys[i + 1];
    const d0 = (k[1] - a[1]) / (k[0] - a[0]), d1 = (b[1] - k[1]) / (b[0] - k[0]);
    return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1);
  });
  m[0] = (keys[1][1] - keys[0][1]) / (keys[1][0] - keys[0][0]);
  m[n - 1] = (keys[n - 1][1] - keys[n - 2][1]) / (keys[n - 1][0] - keys[n - 2][0]);
  return (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (t > keys[i + 1][0]) i++;
    const [t0, a] = keys[i], [t1, b] = keys[i + 1], h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * b + (u3 - u2) * h * m[i + 1];
  };
}

// ───────── 사람
export const WALK = { z0: 5.75, z1: -1.6, v: 1.12, td: 1.5 };
const sEnd = WALK.z0 - WALK.z1, t1 = sEnd / WALK.v - WALK.td / 2;
export const walked = (t) => {
  if (t <= t1) return WALK.v * t;
  const u = clamp((t - t1) / WALK.td, 0, 1);
  return WALK.v * t1 + WALK.v * WALK.td * (u - (u * u * u - (u * u * u * u) / 2));
};
const gait = (t) => 1 - ss(t1, t1 + WALK.td, t);

// ───────── 택시
const cabZ = curve([[5.2, 23], [7.2, 9.5], [8.6, 1.2], [9.9, -6.4], [11.3, -15], [13, -33], [15.2, -62], [18.2, -100], [20, -122]]);
const cabY = curve([[5.2, 7.9], [8.6, 7.5], [10.4, 7.6], [11.4, 8.0], [12.4, 8.9], [13.2, 10.8], [15.2, 17.5], [18.2, 31], [20, 38]]);
const cabX = curve([[5.2, -0.1], [8.6, 0.12], [10.2, 0.05], [12, 0.1], [15.2, -0.6], [18.2, -2.2], [20, -4]]);

// ───────── 불
// 가까운 곳부터 켜지고 먼 곳부터 꺼진다
const onAt = (z) => 0.42 + 1.35 * Math.pow(clamp((4 - z) / 56, 0, 1), 0.62);
const offAt = (z) => 16.75 + 1.75 * Math.pow(clamp((z + 54) / 54, 0, 1), 2.2);

function strike(d, neon, r) {
  // 켜질 때의 깜빡임
  if (d < 0) return 0;
  if (neon) {
    if (d < 0.05) return 0.75;
    if (d < 0.13) return 0.03;
    if (d < 0.19) return 0.45 + r * 0.3;
    if (d < 0.30 + r * 0.14) return 0.05;
    return ss(0.28 + r * 0.14, 0.42 + r * 0.16, d) * (1 + 0.25 * Math.exp(-(d - 0.4) * 5));
  }
  if (d < 0.04) return 0.5;
  if (d < 0.16 + r * 0.12) return 0.04;
  if (d < 0.22 + r * 0.12) return 0.7;
  if (d < 0.27 + r * 0.16) return 0.1;
  return 0.9 + 0.1 * ss(0.3, 1.2, d);
}
function dying(d, r) {
  // 꺼질 때: 한 번 살아나려다 만다
  if (d < 0) return 1;
  if (d < 0.05) return 0.25;
  if (d < 0.09 + r * 0.05) return 0.8;
  return Math.max(0, 0.16 * (1 - (d - 0.1) * 3.5));
}

const R = rng(1984);
const signs = SIGNS.map((s, i) => ({
  i, z: s.z, neon: s.kind === 'neon', r: R(), j: R.range(-0.09, 0.13), flick: s.flick,
  w: s.w * s.h * s.k * (s.kind === 'neon' ? 0.9 : 1.1),
}));
// 낡은 간판의 떨림. 20초에 맞아떨어지는 주기만 쓴다
function tremble(s, t) {
  const hum = 1 - 0.03 * (0.5 + 0.5 * Math.sin(t * TAU * 7 + s.r * 40));
  if (s.flick === 'buzz') {
    const b = (x) => t > x && t < x + 0.05 ? 0.35 : t > x + 0.09 && t < x + 0.14 ? 0.55 : 1;
    return hum * b(4.1) * b(12.35) * b(13.9) * b(16.4);
  }
  if (s.flick === 'hero') return hum * (t > 5.15 && t < 5.2 ? 0.5 : 1) * (t > 14.05 && t < 14.11 ? 0.45 : 1);
  if (s.flick === 'hero2') return hum * (t > 3.3 && t < 3.36 ? 0.4 : 1) * (t > 12.9 && t < 12.95 ? 0.5 : 1);
  if (s.r > 0.72) return hum * (Math.sin(t * TAU * 1.35 + s.r * 90) > 0.985 ? 0.5 : 1);
  return hum;
}

export function createDirector({ U, M, man, cab, rain, pow, ad }) {
  const phase = 0.3 - sEnd / man.stride;
  const steps = man.strikes(sEnd + 0.1, phase - Math.floor(phase));
  const ph = phase - Math.floor(phase);
  // 발이 닿는 시각
  const hits = steps.map((q) => {
    let a = 0, b = t1 + WALK.td;
    if (q.s <= 0) return { t: -Infinity, ...q };
    for (let i = 0; i < 30; i++) { const m = (a + b) / 2; walked(m) < q.s ? (a = m) : (b = m); }
    return { ...q, t: (a + b) / 2 };
  }).filter((q) => q.t > -1);

  const S = {
    spot: { on: false, pos: new THREE.Vector3(), dir: new THREE.Vector3(0, -1, -0.4), fov: 46 },
    aperture: 0, focus: 5, beam: 0, bloom: 0.15, bloomSpread: 0.9, exposure: 1, still: false, canopy: man.shared,
  };
  const eye = new THREE.Vector3(), at = new THREE.Vector3(), v = new THREE.Vector3(), headP = new THREE.Vector3(), tgt = new THREE.Vector3();
  const pd = pow.image.data, PN = pow.image.width;
  const sg = U.uSign.value;
  const zAt = Array.from({ length: PN }, (_, i) => -56 + ((i + 0.5) * 68) / PN);
  const pose = { s: 0, v: 1, x: 0, z: 0, yaw: 0, look: 0, turn: 0, t: 0, phase: ph, tilt: [0, 0] };
  const baseAd = U.uAdCol.value.clone();

  return function direct(t, cam) {
    // ── 간판과 골목 전력
    for (const s of signs) {
      let k = strike(t - onAt(s.z) - s.j, s.neon, s.r) * tremble(s, t);
      const off = s.flick === 'vacancy' ? 18.98 : offAt(s.z) + s.j;
      k *= dying(t - off, s.r);
      sg[s.i] = k;
    }
    sg[60] = strike(t - onAt(-22) - 0.2, false, 0.4) * dying(t - offAt(-22), 0.5);
    for (let i = 0; i < PN; i++) {
      const z = zAt[i];
      let a = 0.5, b = 0.5 * strike(t - onAt(z), false, 0.3) * dying(t - offAt(z), 0.4);
      for (const s of signs) {
        const d = (z - s.z) / 2.6, w = s.w * Math.exp(-d * d);
        a += w; b += w * sg[s.i];
      }
      pd[i * 4] = THREE.DataUtils.toHalfFloat(b / a);
    }
    pow.needsUpdate = true;
    // 정전 뒤에는 광고판만 골목을 비춘다. 눈이 어둠에 적응하듯 조금 밝아진다
    const dark = Math.max(1 - ss(0.5, 1.6, t), ss(17.5, 18.9, t));
    U.uAdCol.value.copy(baseAd).multiplyScalar(1 + 3.4 * dark);
    ad.uniforms.uAdK.value = 1 + 0.5 * dark;
    // 높은 곳에서 내려다보는 마지막 숏은 물이 덜 비치므로 상을 돋운다
    M.ground.uniforms.uMirK.value = lerp(t < 15.2 ? 1 : 1.6, 1.9, dark);

    // ── 사람
    const s = walked(t);
    pose.s = s; pose.v = gait(t); pose.t = t;
    pose.z = WALK.z0 - s;
    pose.x = lerp(-0.34, -0.12, ss(0, 7, t)) + 0.03 * Math.sin(t * 0.9);
    pose.yaw = 0.03 * Math.sin(t * 0.7 + 1);
    const look = ss(7.8, 8.8, t) * (1 - 0.35 * ss(11, 13.2, t)) * (1 - ss(13.35, 14.9, t));
    pose.look = look;
    pose.turn = 0.2 * look;
    pose.tilt[0] = -0.03 + 0.26 * look; pose.tilt[1] = 0.03 - 0.42 * look;
    const u = man.pose(pose);
    rain.shared.uUmb.value.set(u.x, u.y, u.z, 0.47);
    M.ground.uniforms.uMan.value.set(pose.x, pose.z);
    M.ground.uniforms.uSole.value = man.soles;
    M.ground.uniforms.uBody.value = man.body;
    const F = M.ground.uniforms.uFoot.value;
    for (let i = 0; i < 4; i++) F[i].z = 2;
    let n = 0;
    for (let i = hits.length - 1; i >= 0 && n < 4; i--) {
      const q = hits[i], age = (t - q.t) / 1.15;
      if (age < 0 || age > 1) continue;
      F[n++].set(pose.x + q.x, WALK.z0 - q.at, age);
    }

    // ── 택시
    const cz = cabZ(t), cy = cabY(t), cx = cabX(t), e = 0.05;
    const vy = (cabY(t + e) - cabY(t - e)) / (2 * e), vz = (cabZ(t + e) - cabZ(t - e)) / (2 * e), vx = (cabX(t + e) - cabX(t - e)) / (2 * e);
    cab.visible = t > 5.2;
    cab.position.set(cx, cy + 0.05 * Math.sin(t * 2.2), cz);
    cab.rotation.set(Math.atan2(vy, Math.max(4, -vz)) * 0.55 + 0.02 * Math.sin(t * 1.7), -Math.atan2(vx, Math.max(4, -vz)), 0.035 * Math.sin(t * 1.3 + 0.6), 'YXZ');
    cab.updateMatrixWorld(true);
    const sp = S.spot;
    // 사람 바로 뒤까지 와서야 탐조등이 '탁' 켜진다
    const beamOn = (t < 7.84 ? 0 : t < 7.89 ? 0.5 : t < 7.97 ? 0.06 : 0.75 + 0.25 * ss(7.97, 8.3, t)) * (1 - ss(12.2, 13.2, t));
    sp.on = beamOn > 0.002;
    sp.pos.set(0, -0.28, -2.1).applyMatrix4(cab.matrixWorld);
    // 탐조등은 앞길을 훑다가 사람을 한 번 비추고 그대로 지나친다
    tgt.set(0.5 * Math.sin(t * 2.1), 0, cz - 7.2);
    v.set(pose.x, 0.7, pose.z);
    tgt.lerp(v, 1 - ss(9.15, 9.85, t));
    sp.dir.copy(tgt).sub(sp.pos).normalize();
    U.uSpPos.value.copy(sp.pos); U.uSpDir.value.copy(sp.dir);
    U.uSpCol.value.set(0.86, 0.95, 1).multiplyScalar(300 * beamOn);
    U.uSpCos.value.set(Math.cos(0.275), Math.cos(0.215));
    S.beam = 0.0036;
    // 지나가며 벽과 바닥을 물들이는 빛
    const PL = U.uPLp.value, PC = U.uPLc.value, vis = cab.visible ? 1 : 0;
    v.set(0, 0.2, 3.1).applyMatrix4(cab.matrixWorld); PL[0].set(v.x, v.y, v.z, 0.6); PC[0].set(5.2, 0.16, 0.08).multiplyScalar(vis);
    v.set(0, -0.7, 0).applyMatrix4(cab.matrixWorld); PL[1].set(v.x, v.y, v.z, 0.8); PC[1].set(2.4, 2.1, 2.6).multiplyScalar(vis);
    v.set(0, 0.2, -3.2).applyMatrix4(cab.matrixWorld); PL[2].set(v.x, v.y, v.z, 0.9); PC[2].set(3.6, 3.9, 4.2).multiplyScalar(vis);
    if (t > 11.2 && t < 15.2) {
      // 뒷모습을 빚는 빛: 화면 밖 왼쪽의 분홍 간판과 오른쪽의 초록 간판이 어깨와 머리에 걸린다
      PL[2].set(-2.3, 2.45, -3.1, 1); PC[2].set(6, 1.2, 3.8);
      PL[1].set(1.9, 2.7, -3.2, 1); PC[1].set(1.0, 4.4, 3.0);
    }

    // ── 카메라
    headP.set(pose.x, 1.6, pose.z);
    const hh = (a, b) => 0.5 * Math.sin(t * TAU * 0.35 + a) + 0.3 * Math.sin(t * TAU * 0.8 + b) + 0.2 * Math.sin(t * TAU * 1.55 + a * 2);
    let shake = 0.006, roll = 0;
    if (t < 6.6) {
      const q = ss(0.2, 6.9, t), k = ss(0.7, 4.5, t);
      eye.set(lerp(0.46, 0.22, q), lerp(0.3, 1.12, q), lerp(7.55, 4.7, q));
      const pitch = lerp(-0.235, 0.075, k), yw = lerp(0.055, 0.02, k);
      at.set(eye.x - Math.sin(yw), eye.y + Math.tan(pitch), eye.z - 1);
      cam.fov = lerp(47, 50, q);
      S.focus = 6.5; // 처음에는 물에 비친 상에 초점. 사람이 걸어 들어오며 또렷해진다
      S.aperture = 11;
      S.exposure = lerp(1.55, 1.0, ss(0.5, 2.0, t));
    } else if (t < 11.2) {
      const q = (t - 6.6) / 4.6, k = ss(0, 1, q);
      eye.set(lerp(0.66, 0.52, k), lerp(0.42, 0.5, k), lerp(2.35, 1.95, k));
      const pitch = lerp(0.56, 0.72, ss(0.1, 0.62, q)) - 0.17 * ss(0.66, 1, q), yw = lerp(0.09, 0.05, k);
      at.set(eye.x - Math.sin(yw) * Math.cos(pitch), eye.y + Math.sin(pitch), eye.z - Math.cos(pitch) * Math.cos(yw));
      cam.fov = 60;
      S.aperture = 0; S.exposure = 0.95;
      shake = 0.006 + 0.016 * Math.exp(-(((t - 8.7) / 0.55) ** 2));
      roll = 0.02;
    } else if (t < 15.2) {
      const q = (t - 11.2) / 4;
      eye.set(lerp(-0.76, -0.68, q), lerp(1.44, 1.5, q), lerp(0.52, 0.34, q));
      at.set(lerp(-0.44, -0.4, q), lerp(1.82, 1.76, ss(0.4, 1, q)), -1.7);
      cam.fov = lerp(30, 28, q);
      S.focus = eye.distanceTo(headP) - 0.05; S.aperture = 36; S.exposure = 1.0;
      shake = 0.0035;
    } else {
      const q = (t - 15.2) / 4.8, k = ss(-0.15, 1.1, q);
      eye.set(lerp(-0.34, -0.42, k), lerp(2.0, 3.7, k), lerp(5.4, 8.6, k));
      const pitch = lerp(0.085, 0.068, k);
      at.set(eye.x + 0.018, eye.y + Math.tan(pitch), eye.z - 1);
      cam.fov = lerp(47, 57, k);
      S.focus = eye.z - pose.z; S.aperture = 7; S.exposure = lerp(1, 1.5, ss(17.7, 19.1, t));
      shake = 0.004;
    }
    eye.x += hh(0.3, 1.9) * shake; eye.y += hh(2.1, 0.4) * shake;
    at.x += hh(1.2, 3.3) * shake * 0.5; at.y += hh(4.2, 2.3) * shake * 0.5;
    cam.position.copy(eye);
    cam.up.set(Math.sin(roll), Math.cos(roll), 0);
    cam.lookAt(at);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
    U.uTime.value = t;
    return S;
  };
}
export const SHOTS = [0, 6.6, 11.2, 15.2, LOOP];
