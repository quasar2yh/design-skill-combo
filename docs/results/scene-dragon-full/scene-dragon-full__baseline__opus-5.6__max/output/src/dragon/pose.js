// 자세 = 숫자 벡터. 관절 각도(도)를 이름으로 쓰고, 섞을 때는 벡터째 보간한다.
import { NECK_N, TAIL_N } from './rig.js';

const L = {};
let size = 0;
const reg = (name, n) => { L[name] = [size, n]; size += n; };
reg('pos', 3); // 골반 위치
reg('rot', 3); // 전신 [pitch, yaw, roll]
for (const c of ['P', 'Y', 'R']) {
  reg('spine' + c, 4);
  reg('neck' + c, NECK_N);
  reg('tail' + c, TAIL_N);
}
reg('head', 3); // [숙임+, 왼쪽+, 기울임]
reg('jaw', 1);
for (const l of ['lf', 'rf', 'lh', 'rh']) reg(l, 9); // upper, lower, foot 각각 [x, y, z] 회전
// 날개: flap(위+), sweep(뒤+), twist, 어깨/팔꿈치/손목/손가락 접힘(0 펼침~1 접힘), curl(손가락 끝 휨, 위+), billow(막 부풂), wrap(접은 손가락을 몸에 감기)
export const WING_KEYS = ['flap', 'sweep', 'twist', 'fs', 'fe', 'fw', 'ff', 'curl', 'billow', 'wrap'];
reg('lw', WING_KEYS.length);
reg('rw', WING_KEYS.length);

export const LAYOUT = L;
export const POSE_SIZE = size;

// 제어값 몇 개를 관절 n개로 늘린다
export function spread(ctrl, n) {
  if (typeof ctrl === 'number') return new Array(n).fill(ctrl);
  if (ctrl.length === n) return ctrl;
  const out = [];
  for (let i = 0; i < n; i++) {
    const f = (i / (n - 1)) * (ctrl.length - 1), k = Math.min(Math.floor(f), ctrl.length - 2), t = f - k;
    out.push(ctrl[k] + (ctrl[k + 1] - ctrl[k]) * t);
  }
  return out;
}

export function makePose(def, base = null) {
  const p = base ? Float64Array.from(base) : new Float64Array(POSE_SIZE);
  for (const [k, v] of Object.entries(def)) {
    if (k === 'wings') { setWing(p, 'lw', v); setWing(p, 'rw', v); continue; }
    if (k === 'lw' || k === 'rw') { setWing(p, k, v); continue; }
    if (k === 'legsF') { p.set(v, L.lf[0]); p.set(mirrorLeg(v), L.rf[0]); continue; }
    if (k === 'legsH') { p.set(v, L.lh[0]); p.set(mirrorLeg(v), L.rh[0]); continue; }
    const [o, n] = L[k];
    p.set(spread(v, n), o);
  }
  return p;
}
const mirrorLeg = (v) => v.map((x, i) => (i % 3 === 0 ? x : -x));
function setWing(p, side, v) { for (const [k, x] of Object.entries(v)) p[L[side][0] + WING_KEYS.indexOf(k)] = x; }

export function lerpPose(out, a, b, t) { for (let i = 0; i < POSE_SIZE; i++) out[i] = a[i] + (b[i] - a[i]) * t; return out; }
export function lerpPart(out, a, b, t, keys) {
  for (const k of keys) { const [o, n] = L[k]; for (let i = o; i < o + n; i++) out[i] = a[i] + (b[i] - a[i]) * t; }
  return out;
}
export const at = (k, i = 0) => L[k][0] + i;
export const wingAt = (side, key) => L[side][0] + WING_KEYS.indexOf(key);
