// 카메라 동선표 → 시간 함수. 위치는 하나의 Catmull-Rom 스플라인 위를 호 길이로 이동한다.
import * as THREE from 'three';
import { EYE, DOLLY, DOOR, DOOR_HALF, TREASURE, MURAL_FOCUS, hallPos, vfovFromMM, mmFromVfov } from './layout.js';
import { pchip, pchipVec, smoother, clamp, lerp } from './util.js';

export const DURATION = 20;
const K = (t, x, y, z) => ({ t, p: x instanceof THREE.Vector3 ? x : new THREE.Vector3(x, y, z) });

// ── 위치 키 (시간, 위치) ─────────────────────────────────────────────
export const PATH_KEYS = [
  K(0.0, 0.30, 0.70, 6.40),        // 0–4초 밀림: 낮은 눈높이로 잎 사이를 천천히
  K(1.3, 0.05, 0.86, 4.90),
  K(2.6, -0.12, 1.12, 3.20),
  K(4.0, 0.00, 1.50, 1.00),        // 4–8초 입구를 지나 돌 복도 (보행 속도 1.5m/s)
  K(6.0, 0.00, EYE, -2.00),
  K(8.0, 0.00, EYE, DOLLY.z0),     // 8–12초 돌리 줌 6m (문까지 9.72m → 3.72m)
  K(10.0, 0.00, EYE, DOLLY.z0 - 3),
  K(12.0, 0.00, EYE, DOLLY.z0 - 6),
  K(13.8, 0.00, 1.50, -15.10),     // 12–16초 문을 통과해 원형 홀, 원을 그리며 하강
  K(15.0, hallPos(112, 4.9, 0.70)),
  K(16.0, hallPos(128, 4.1, -0.25)),
  K(17.5, hallPos(143, 3.0, -0.70)), // 16–20초 원호를 이어가며 보물로 접근
  K(20.0, hallPos(160, 1.85, -0.92)),
];

// ── 시선 키 ──────────────────────────────────────────────────────────
const LOOK_KEYS = [
  K(0.0, 0.55, 2.15, -1.0), K(2.0, 0.2, 2.0, -3.0), K(4.0, 0, 1.72, -8.0), K(6.0, 0, 1.78, -12.0),
  K(7.2, DOOR.center), K(8.0, DOOR.center), K(12.0, DOOR.center),
  K(13.0, 0, 0.9, -18.0), K(14.5, 0.35, -0.35, -20.3), K(16.0, TREASURE), K(20.0, TREASURE),
];
// ── 초점 대상 키 (16초 이후는 랙 포커스) ─────────────────────────────
const FOCUS_KEYS = [
  K(0.0, 0, 1.6, -0.6), K(3.0, 0, 1.8, -1.6), K(4.5, 0, 1.8, -4.8), K(7.0, DOOR.center), K(12.0, DOOR.center),
  K(13.0, 0, 0.2, -18.3), K(14.5, TREASURE), K(20.0, TREASURE),
];

const curve = new THREE.CatmullRomCurve3(PATH_KEYS.map((k) => k.p), false, 'centripetal');
const DIV = (PATH_KEYS.length - 1) * 400;
curve.arcLengthDivisions = DIV;
const lens = curve.getLengths(DIV);
const TOTAL = lens[DIV];
const sAtKey = PATH_KEYS.map((_, i) => lens[i * 400]);
const sOfT = pchip(PATH_KEYS.map((k) => k.t), sAtKey);
const lookOfT = pchipVec(LOOK_KEYS.map((k) => k.t), LOOK_KEYS.map((k) => k.p));
const focusOfT = pchipVec(FOCUS_KEYS.map((k) => k.t), FOCUS_KEYS.map((k) => k.p));

const fN = pchip([0, 3.2, 4.5, 15.2, 16.0, 20], [1.2, 1.2, 2.8, 2.8, 1.4, 1.4]);
const fExposure = pchip([0, 3.4, 5.2, 10.6, 12.6, 15.5, 18.2, 19.5, 20], [1.25, 1.2, 1.85, 1.85, 1.6, 1.5, 1.45, 1.5, 1.5]);
const fBloom = pchip([0, 0.8, 4, 12, 16, 18.5, 19.5, 20], [1.3, 0.5, 0.45, 0.5, 0.36, 0.4, 0.7, 1.3]);
const fTension = pchip([0, 7.4, 9.0, 11.8, 13.6, 20], [0, 0, 1, 1, 0.25, 0.25]);
const fVig = pchip([0, 4, 8, 11.6, 13.2, 16, 20], [0.3, 0.35, 0.42, 0.62, 0.38, 0.45, 0.45]);
const fGrade = pchip([0, 3.5, 5.5, 12, 14, 20], [0, 0, 1, 1, 2, 2]); // 0 밀림, 1 복도, 2 홀

const mmLerp = (a, b, w) => vfovFromMM(Math.exp(lerp(Math.log(a), Math.log(b), w)));
const wnd = (t, a, b) => smoother((t - a) / (b - a));

export const SHOT_INFO = [
  { t0: 0, t1: 4, name: '밀림 진입 · 전경 프레이밍' },
  { t0: 4, t1: 8, name: '돌 복도 · 횃불 큐' },
  { t0: 8, t1: 12, name: '돌리 줌 · 돌문' },
  { t0: 12, t1: 16, name: '원형 홀 · 빛기둥' },
  { t0: 16, t1: 20, name: '보물 · 랙 포커스' },
];

const _p = new THREE.Vector3(), _l = new THREE.Vector3(), _f = new THREE.Vector3();
const FOV12 = 2 * Math.atan(DOOR_HALF / curve.getPointAt(sOfT(DOLLY.t1) / TOTAL, new THREE.Vector3()).distanceTo(DOOR.center)) * 180 / Math.PI;

export function evalShot(t, out) {
  t = clamp(t, 0, DURATION);
  // 위치
  const s = clamp(sOfT(t), 0, TOTAL);
  curve.getPointAt(s / TOTAL, _p);
  out.pos.copy(_p);
  lookOfT(t, out.target);
  // 렌즈 (수직 화각)
  const dDoor = _p.distanceTo(DOOR.center);
  const fovDolly = Math.min(2 * Math.atan(DOOR_HALF / Math.max(dDoor, 0.5)) * 180 / Math.PI, 100);
  const f24 = vfovFromMM(24), f28 = vfovFromMM(28), f35 = vfovFromMM(35), f85 = vfovFromMM(85);
  let fov;
  if (t < 3.4) fov = f24;
  else if (t < 4.4) fov = mmLerp(24, 28, wnd(t, 3.4, 4.4));
  else if (t < 7.2) fov = f28;
  else if (t < DOLLY.t0) fov = lerp(f28, fovDolly, wnd(t, 7.2, DOLLY.t0));
  else if (t < DOLLY.t1) fov = fovDolly;
  else if (t < 13.8) {
    // 12초의 화각(≈70°)과 변화 속도를 이어받아 완만히 멈춘 뒤 35mm로 (70°를 크게 넘지 않음)
    const hold = FOV12 + 4 * (1 - Math.exp(-5 * (t - DOLLY.t1)));
    fov = lerp(hold, f35, wnd(t, DOLLY.t1, 13.8));
  }
  else if (t < 15.2) fov = f35;
  else if (t < 16.0) fov = mmLerp(35, 85, wnd(t, 15.2, 16.0));
  else fov = f85;
  out.fov = fov;
  out.focal = mmFromVfov(fov);
  out.dDoor = dDoor;
  // 초점: 16초부터 보물 → 벽화 → 보물 (디옵터 공간 보간)
  out.N = fN(t);
  focusOfT(t, _f);
  let focus = _p.distanceTo(_f);
  out.rack = 0;
  if (t >= 16) {
    const dT = _p.distanceTo(TREASURE), dM = _p.distanceTo(MURAL_FOCUS);
    const w = t < 18.4 ? wnd(t, 16.9, 17.8) : 1 - wnd(t, 18.4, 19.25);
    focus = 1 / lerp(1 / dT, 1 / dM, w);
    out.rack = w;
  }
  out.focus = Math.max(focus, 0.3);
  // 노출 · 흰빛 이음새
  const white = t < 0.6 ? 1 - smoother(t / 0.6) : (t > 19.5 ? smoother((t - 19.5) / 0.5) : 0);
  out.white = white;
  out.exposure = fExposure(t) * (1 + 5 * white * white);
  out.bloom = fBloom(t);
  out.tension = fTension(t);
  out.vignette = fVig(t);
  out.grade = fGrade(t);
  out.door = wnd(t, 10.9, 12.7);
  out.rumble = t > 10.9 && t < 12.9 ? Math.sin(Math.PI * (t - 10.9) / 2.0) : 0;
  out.sun = 1 - wnd(t, 3.6, 5.4);
  out.interior = wnd(t, 3.0, 5.6);
  out.wonder = wnd(t, 15.8, 18.5);
  return out;
}

export function makeShotState() {
  return {
    pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: 45, focal: 24, dDoor: 0, N: 2, focus: 5, rack: 0,
    white: 0, exposure: 1, bloom: 0.5, tension: 0, vignette: 0.3, grade: 0, door: 0, rumble: 0, sun: 1, interior: 0, wonder: 0,
  };
}
