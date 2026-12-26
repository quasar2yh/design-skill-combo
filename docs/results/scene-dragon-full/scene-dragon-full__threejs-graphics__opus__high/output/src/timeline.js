// 콘티 → 시간 함수. 모든 값은 t(0~20초)의 순수 함수. 월드 시간 τ 는 숏 4 슬로모션(0.4배속)을 반영한다.
import * as THREE from 'three';
import { smoothstep, smootherstep, easeInOut, easeOutBack, lerp, trackNum, trackColor, hexLin, kelvinToRGB, wobble, deg, clamp } from './util.js';
import { POSES, blendPose, clonePose, GROUND_Y } from './dragon.js';
import { SUN_AZ_DEG } from './terrain.js';

export const DURATION = 20;
export const SHOTS = [
  { id: 1, start: 0, end: 4, focal: 24, fnum: 8, name: '익스트림 와이드 · 눈높이' },
  { id: 2, start: 4, end: 8, focal: 85, fnum: 1.8, cocScale: 0.14, name: '익스트림 클로즈업 · 랙 포커스' },
  { id: 3, start: 8, end: 12, focal: 35, fnum: 2.8, name: '미디엄 와이드 · 로앵글' },
  { id: 4, start: 12, end: 16, focal: 28, fnum: 4, name: '와이드 · 크레인 업 (0.4배속)' },
  { id: 5, start: 16, end: 20, focal: 24, fnum: 8, name: '익스트림 와이드 · 고정' },
];
export const shotAt = (t) => SHOTS.find((s) => t >= s.start && t < s.end) || SHOTS[4];

// 월드 시간: 숏 4 구간은 0.4배속
export function worldTime(t) {
  if (t < 12) return t;
  if (t < 16) return 12 + 0.4 * (t - 12);
  return 13.6 + (t - 16);
}

// ---------------- 컬러 스크립트 ----------------
const C = (hex, k = 1) => hexLin(hex, k);
const SKY = {
  zenith: [[0, C('#2b2f5c', 0.75)], [4, C('#3a3a70', 0.9)], [8, C('#6b5b95', 1.05)], [10, C('#7a6c9e', 1.2)], [12, C('#8a9cc8', 1.35)], [16, C('#7aa8dc', 1.5)], [20, C('#6fa2e0', 1.6)]],
  horSun: [[0, C('#7a5f98', 1.1)], [4, C('#a06a8e', 1.3)], [7, C('#d08070', 1.5)], [8.5, C('#ff9e4a', 1.6)], [11, C('#ff9e4a', 2.0)], [13, C('#ffc27a', 1.9)], [16, C('#ffd28a', 1.45)], [20, C('#ffe2b0', 1.3)]],
  horAnti: [[0, C('#2b2f5c', 0.95)], [4, C('#3d3b6e', 1.05)], [8, C('#6b5b95', 1.2)], [12, C('#c9b3b8', 1.3)], [16, C('#e8d2b4', 1.15)], [20, C('#d8dde4', 1.15)]],
  glow: [[0, C('#c0708a', 0.25)], [5, C('#d07a7a', 0.45)], [8, C('#ff9e4a', 0.6)], [9.5, C('#ff9e4a', 1.0)], [12, C('#ffb870', 0.75)], [16, C('#ffd28a', 0.6)], [20, C('#ffd28a', 0.5)]],
};
// 해 고도(도) — 시간에 따라 계속 상승. 능선 고도(약 16°)를 9초 무렵 넘는다.
const SUN_ELEV = [[0, 2.5], [4, 5.5], [8, 10.4], [9.4, 13.4], [12, 18.0], [16, 24.0], [20, 29.0]];
const KELVIN = [[0, 2500], [8, 2500], [12, 3200], [16, 3900], [20, 4500]];
const EXPOSURE = [[0, 1.45], [4, 1.35], [7.5, 1.1], [9.3, 0.62], [12, 0.6], [16, 0.56], [20, 0.55]];

export function sunDirAt(elevDeg, out = new THREE.Vector3()) {
  const az = deg(SUN_AZ_DEG), el = deg(elevDeg);
  return out.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
}

// ---------------- 용 포즈 (τ 기준) ----------------
const _pose = clonePose(POSES.sleep);
const _tmp = clonePose(POSES.sleep);
export function dragonState(tau) {
  let pose;
  const wake = smootherstep(8.0, 10.6, tau);
  const spreadW = smootherstep(12.0, 13.3, tau);
  const flyW = smootherstep(14.25, 15.2, tau);
  blendPose(POSES.sleep, POSES.alert, wake, _pose);
  if (spreadW > 0) { blendPose(_pose, POSES.rise, spreadW, _tmp); Object.assign(_pose, clonePose(_tmp)); }
  // 비행 궤적 (14.4 이후 상승, 해 쪽으로)
  const k = Math.max(0, tau - 14.45);
  const flight = clonePose(POSES.flight);
  const riseRoot = POSES.rise.root;
  flight.root = [riseRoot[0] - 1.1 * k, riseRoot[1] + 9.5 * Math.pow(k, 1.55) + 0.6 * smoothstep(14.3, 14.8, tau), riseRoot[2] - 5.0 * Math.pow(k, 1.3)];
  if (flyW > 0) { blendPose(_pose, flight, flyW, _tmp); Object.assign(_pose, clonePose(_tmp)); }
  pose = _pose;
  // 잠든 머리: 눈을 뜬 뒤 살짝 들림
  pose.head[0] += 5 * smootherstep(7.1, 8.0, tau) * (1 - wake);
  // 도약 전 웅크림
  const crouch = smoothstep(13.6, 14.05, tau) * (1 - smoothstep(14.2, 14.5, tau));
  pose.root[1] -= 0.45 * crouch;
  // 날개: 펼침(오버슈트) → 날갯짓
  let spread = lerp(pose.wing[0], 1, 0);
  if (tau >= 12.0) spread = lerp(0.06, 1, easeOutBack((tau - 12.0) / 1.4, 2.2));
  const flapAmp = 52 * smoothstep(14.25, 14.7, tau) * (1 + 0.35 * Math.exp(-Math.pow((tau - 16.1) / 0.45, 2)));
  const arg = 2 * Math.PI * (tau - 15.8) / 1.2;
  let flap = flapAmp * Math.cos(arg) + 8 * smoothstep(14.25, 14.7, tau);
  // 날개를 펼칠 때 살짝 들어 올렸다 내림 (구름을 밀어냄)
  flap += 14 * Math.sin(Math.PI * clamp((tau - 12.6) / 1.0, 0, 1)) * (1 - smoothstep(14.2, 14.6, tau)) - 6 * smoothstep(13.0, 13.4, tau) * (1 - smoothstep(14.2, 14.5, tau));
  const fold = 0.32 * Math.max(0, -Math.sin(arg)) * smoothstep(14.3, 14.8, tau);
  pose.wing = [spread, flap, fold];
  // 숨쉬기: 느린 주기(잠: 4.6초), 깨어난 뒤 조금 빨라짐
  const breath = Math.sin(2 * Math.PI * tau / 4.6) * (1 - 0.6 * wake) + Math.sin(2 * Math.PI * tau / 2.4) * 0.3 * wake * (1 - flyW);
  // 눈
  const eyeOpen = smootherstep(6.5, 6.85, tau);
  const pupil = lerp(0.62, 0.11, smootherstep(6.6, 7.6, tau));
  return { pose, breath, eyeOpen, pupil, eyeGlow: eyeOpen * lerp(0.55, 0.25, smoothstep(8, 12, tau)) };
}

// ---------------- 카메라 (t 기준) ----------------
// anchors: main 에서 용 포즈로 계산한 기준점들 (eye2, cam2, rockDist, eyeDist, head3, chest3 ...)
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOT1 = { p0: V(10.5, 0.55, 64), p1: V(8.4, 0.8, 53), t0: V(0, 2.2, 0), t1: V(0, 3.4, 0) };
const SHOT5 = { p: V(9.6, 1.5, 63), t: V(0, 8.0, -4) };
const SHOT4 = { p0: V(-14.5, -3.4, -3.5), p1: V(-14.0, 6.8, -4.2), t0: V(0.3, 3.4, -1.2), t1: V(0.3, 2.4, -1.2) };

export function cameraAt(t, anchors, out) {
  const sh = shotAt(t);
  const u = (t - sh.start) / (sh.end - sh.start);
  const e = easeInOut(u);
  const pos = out.pos, tgt = out.target;
  out.focal = sh.focal; out.fnum = sh.fnum; out.shot = sh.id; out.cocScale = sh.cocScale || 1;
  out.roll = 0; out.shakeYaw = 0; out.shakePitch = 0;
  if (sh.id === 1) {
    pos.lerpVectors(SHOT1.p0, SHOT1.p1, e);
    tgt.lerpVectors(SHOT1.t0, SHOT1.t1, e);
    out.focus = pos.distanceTo(V(0, 1, 0)); out.maxCoC = 6;
  } else if (sh.id === 2) {
    pos.copy(anchors.cam2); tgt.copy(anchors.eye2);
    // 아주 미세한 핸드헬드 흔들림
    out.shakeYaw = 0.05 * wobble(t, 1.3, 0.9); out.shakePitch = 0.04 * wobble(t, 4.1, 0.8); out.roll = 0.04 * wobble(t, 7.7, 0.6);
    // 랙 포커스: 서리 바위 → 눈 (5.1~6.2초)
    out.focus = lerp(anchors.rockDist, anchors.eyeDist, smootherstep(5.1, 6.2, t));
    out.maxCoC = 26;
  } else if (sh.id === 3) {
    const right = anchors.right3;
    const off = lerp(1.0, -1.0, e);    // 오른쪽 → 왼쪽으로 트럭
    pos.copy(anchors.cam3).addScaledVector(right, off);
    tgt.copy(anchors.tgt3).addScaledVector(right, off);
    out.focus = anchors.head3Dist; out.maxCoC = 14;
  } else if (sh.id === 4) {
    pos.lerpVectors(SHOT4.p0, SHOT4.p1, e);
    tgt.lerpVectors(SHOT4.t0, SHOT4.t1, e);
    out.focus = pos.distanceTo(V(0.3, 2.5, -1.2)); out.maxCoC = 10;
  } else {
    pos.copy(SHOT5.p); tgt.copy(SHOT5.t);
    // 마지막 0.5초: 숏 1 의 시작 구도로 부드럽게 돌아감
    const back = easeInOut((t - 19.5) / 0.36);
    if (back > 0) { pos.lerp(SHOT1.p0, back); tgt.lerp(SHOT1.t0, back); }
    // 18.5초 날갯짓 충격파 — 짧은 감쇠 흔들림
    if (t >= 18.5) {
      const k = t - 18.5;
      const env = Math.exp(-k * 6.5) * smoothstep(0, 0.03, k);
      out.shakeYaw = env * 0.55 * Math.sin(k * 47 + 0.3) + env * 0.25 * Math.sin(k * 83);
      out.shakePitch = env * 0.75 * Math.sin(k * 59 + 1.1);
      out.roll = env * 0.35 * Math.sin(k * 37 + 2.0);
    }
    out.focus = 60; out.maxCoC = 6;
  }
  return out;
}

// ---------------- 상태 ----------------
export function stateAt(t, anchors, st) {
  const tau = worldTime(t);
  st.t = t; st.tau = tau;
  st.dragon = dragonState(tau);
  const sh = shotAt(t); st.shot = sh.id;
  // 하늘
  trackColor(SKY.zenith, t, st.sky.zenith); trackColor(SKY.horSun, t, st.sky.horSun);
  trackColor(SKY.horAnti, t, st.sky.horAnti); trackColor(SKY.glow, t, st.sky.glow);
  // 해
  const elev = trackNum(SUN_ELEV, t);
  st.sun.elev = elev; sunDirAt(elev, st.sun.dir);
  const kel = trackNum(KELVIN, t);
  st.sun.kelvin = kel; kelvinToRGB(kel, st.sun.color);
  const vis = smoothstep(-0.6, 1.4, elev - anchors.ridgeElevOrigin);   // 능선 위로 넘었는가
  st.sun.vis = vis;
  st.sun.intensity = 3.4 * vis * (0.85 + 0.15 * smoothstep(9, 16, t));
  st.sky.sunDisc.copy(st.sun.color).multiplyScalar(90);
  // 구름 조명
  st.cloud.sunRad.copy(st.sun.color).multiplyScalar(2.3 * (0.8 + 0.2 * smoothstep(9, 16, t)) * smoothstep(7.8, 9.6, t));
  st.cloud.ambTop.copy(st.sky.zenith).lerp(st.sky.horAnti, 0.5).multiplyScalar(lerp(1.5, 1.0, smoothstep(7, 11, t))).lerp(st.sky.horSun, 0.25);
  st.cloud.ambBot.copy(st.sky.zenith).multiplyScalar(0.3).lerp(st.sky.horAnti, 0.1);
  // 해가 뜨기 전: 능선 뒤 하늘빛(글로)이 구름 윗면을 비춤
  st.cloud.glowRad.copy(st.sky.horSun).multiplyScalar(0.55 * (1 - smoothstep(8.5, 11, t)));
  st.cloud.mist = lerp(1.0, 0.65, smoothstep(10, 16, t));
  // 날개 바람/소용돌이/충격파 (τ 기준)
  const pushR = tau > 12.85 ? 3 + 26 * Math.pow(tau - 12.85, 0.75) : 0;
  const pushA = smoothstep(12.85, 13.1, tau) * (1 - 0.6 * smoothstep(13.6, 16, tau));
  st.cloud.push.set(0, 0, pushR, pushA);
  const dp = { x: st.dragon.pose.root[0], z: st.dragon.pose.root[2] };
  const vort = smoothstep(14.3, 15.6, tau) * (tau - 14.3) * 0.55;
  st.cloud.vortex.set(dp.x * 0.5, dp.z * 0.5, vort, 5.0 * smoothstep(14.4, 16.0, tau));
  const sk = tau - 16.1;
  st.cloud.shock.set(dp.x, dp.z, sk > 0 ? 6 + 40 * sk : 0, sk > 0 ? 2.6 * Math.exp(-sk * 1.4) * smoothstep(0, 0.08, sk) : 0);
  // 안개
  st.fog.den = lerp(0.0028, 0.0013, smoothstep(8, 17, t)); st.fog.h = 16; st.fog.y0 = -6;
  // 갓레이 / 플레어
  st.rays.k = vis * (0.16 + 0.34 * Math.exp(-Math.pow((t - 9.8) / 1.4, 2))) * (sh.id === 2 ? 0 : 1);
  st.rays.color.copy(st.sun.color).multiplyScalar(1.0);
  st.post.flare = sh.id === 3 ? 0.9 : sh.id === 5 ? 0.2 : 0.0;
  // 후처리
  st.post.exposure = trackNum(EXPOSURE, t);
  st.post.bloom = 0.04; st.post.bloomThresh = 4.0;
  st.post.vignette = sh.id === 2 ? 0.5 : 0.36; st.post.grain = 0.011;
  // 별: 0~8초에 하나씩 사라짐
  st.stars.t = t; st.stars.k = 1.0;
  // 림 라이트 / 보조광
  const dawnRim = C('#9aa0ff', 1.0), sunRim = st.sun.color.clone().multiplyScalar(1.0);
  st.rim.color.copy(dawnRim).lerp(sunRim, smoothstep(8.5, 11, t)).multiplyScalar(lerp(1.4, 1.1, smoothstep(8, 12, t)));
  st.hemi.sky.copy(st.sky.zenith).lerp(st.sky.horAnti, 0.4).multiplyScalar(0.9);
  st.hemi.ground.copy(st.cloud.ambTop).multiplyScalar(0.8).lerp(st.sun.color, 0.12 * vis);
  st.hemi.k = 1.0;
  st.bounce.copy(st.hemi.ground).multiplyScalar(0.5 + 0.6 * vis);
  st.envTint.copy(st.sky.horAnti).lerp(st.sky.horSun, 0.35).multiplyScalar(0.9);
  return st;
}

export function makeState() {
  const c = () => new THREE.Color();
  return {
    t: 0, tau: 0, shot: 1, debug: 0, noPost: false, ridgeH: 50, ridgeZ: -165,
    sky: { zenith: c(), horSun: c(), horAnti: c(), glow: c(), sunDisc: c() },
    sun: { elev: 0, dir: new THREE.Vector3(), color: c(), kelvin: 2500, vis: 0, intensity: 0 },
    cloud: { sunRad: c(), glowRad: c(), ambTop: c(), ambBot: c(), mist: 1, push: new THREE.Vector4(), vortex: new THREE.Vector4(), shock: new THREE.Vector4() },
    fog: { den: 0.01, h: 16, y0: -6 },
    rays: { k: 0, color: c() },
    post: { exposure: 1, bloom: 0.05, bloomThresh: 2, vignette: 0.35, grain: 0.012, flare: 0 },
    stars: { t: 0, k: 1 },
    rim: { color: c() }, hemi: { sky: c(), ground: c(), k: 1 }, bounce: c(), envTint: c(),
    cam: { pos: new THREE.Vector3(), target: new THREE.Vector3(), focal: 24, fnum: 8, cocScale: 1, focus: 50, maxCoC: 8, roll: 0, shakeYaw: 0, shakePitch: 0, shot: 1 },
    quality: { steps: 64 },
    dragon: null,
  };
}
