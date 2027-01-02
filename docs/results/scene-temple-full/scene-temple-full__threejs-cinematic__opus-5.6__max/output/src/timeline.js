// 카메라 동선표를 그대로 옮긴 모듈. 모든 값은 시간 T(0–20초)만의 함수라서 탐색·반복·검증이 가능하다.
import * as L from './layout.js';
const { RAD, DUR } = L;

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const sss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); }; // C2

// ---- C2 cubic spline through time-stamped keys (clamped ends) --------------------------------------------
export class Spline {
  constructor(ts, xs, v0 = null, v1 = null) {
    const n = ts.length, a = new Float64Array(n), b = new Float64Array(n), c = new Float64Array(n), d = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      if (i === 0) {
        const h = ts[1] - ts[0];
        if (v0 === null) { b[0] = 1; c[0] = 0; d[0] = 0; } else { b[0] = 2 * h; c[0] = h; d[0] = 6 * ((xs[1] - xs[0]) / h - v0); }
      } else if (i === n - 1) {
        const h = ts[i] - ts[i - 1];
        if (v1 === null) { b[i] = 1; a[i] = 0; d[i] = 0; } else { a[i] = h; b[i] = 2 * h; d[i] = 6 * (v1 - (xs[i] - xs[i - 1]) / h); }
      } else {
        const h0 = ts[i] - ts[i - 1], h1 = ts[i + 1] - ts[i];
        a[i] = h0; b[i] = 2 * (h0 + h1); c[i] = h1;
        d[i] = 6 * ((xs[i + 1] - xs[i]) / h1 - (xs[i] - xs[i - 1]) / h0);
      }
    }
    for (let i = 1; i < n; i++) { const m = a[i] / b[i - 1]; b[i] -= m * c[i - 1]; d[i] -= m * d[i - 1]; }
    const M = new Float64Array(n); M[n - 1] = d[n - 1] / b[n - 1];
    for (let i = n - 2; i >= 0; i--) M[i] = (d[i] - c[i] * M[i + 1]) / b[i];
    this.ts = ts; this.xs = xs; this.M = M;
  }
  at(t) {
    const { ts, xs, M } = this; const n = ts.length;
    t = clamp(t, ts[0], ts[n - 1]);
    let i = 0; while (i < n - 2 && t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], A = (ts[i + 1] - t) / h, B = (t - ts[i]) / h;
    return A * xs[i] + B * xs[i + 1] + ((A * A * A - A) * M[i] + (B * B * B - B) * M[i + 1]) * h * h / 6;
  }
}

// ---- lens ------------------------------------------------------------------------------------------------
// 렌즈 mm <-> 수평 화각(36mm 풀프레임 게이트)
export const mmToH = mm => 2 * Math.atan(18 / mm);
export const hToMm = h => 18 / Math.tan(h / 2);
export const hToV = h => 2 * Math.atan(Math.tan(h / 2) / L.ASPECT);
const zoom = (a, b, e) => a * Math.pow(b / a, e);            // zoom evenly in focal length

export function hfov(T) {                                     // horizontal field of view, radians
  if (T < 7.4) return mmToH(zoom(24, 28, sss(3.5, 4.5, T)));  // 24mm -> 28mm
  if (T < 8.0) return lerp(mmToH(28), 70 * RAD, sss(7.4, 8.0, T));
  if (T < 12.0) return lerp(70 * RAD, 30 * RAD, sss(8.0, 12.0, T));     // dolly zoom, 70 -> 30 degrees
  const m30 = hToMm(30 * RAD);
  if (T < 15.1) return mmToH(zoom(m30, 35, sss(12.0, 13.1, T)));        // opens up to 35mm through the door
  return mmToH(zoom(35, 85, sss(15.1, 16.15, T)));                       // 35mm -> 85mm
}

// ---- the door: it backs away so that its picture size stays put ------------------------------------------
// 콘티의 "6m 전진 + 화각 70->30도 + 문 크기 고정"은 문이 제자리에 있으면 동시에 성립하지 않는다
// (다가가며 좁히면 문은 약 6배로 커진다). 그래서 문과 끝벽 세트가 레일 위에서 뒤로 물러난다.
const KD = L.D1 * Math.tan(35 * RAD);                         // distance * tan(h/2) = const  <=>  constant size
export const RET = 3.0;                                       // part of the stretch released when the door opens
const S8 = 11.0, VW = 1.5;                                    // camera position at 8 s, walking speed
const O12 = S8 + 6.0 + KD / Math.tan(15 * RAD);
const softStart = T => { // integral of a C1 ramp 0 -> VW over 7.4..8.0 (door starts to back off before the zoom does)
  const a = 7.4, b = 8.0, w = b - a, u = clamp((T - a) / w); return VW * w * (u * u * u - 0.5 * u * u * u * u);
};
const DOOR_REST = S8 + L.D1 - softStart(8.0);
export const O_FINAL = O12 + VW * 0.5 * 0.5 - RET;
export function doorS(T) {
  if (T <= 8) return DOOR_REST + softStart(T);
  if (T <= 12) return SS.at(T) + KD / Math.tan(hfov(T) / 2);  // exact: measured from the real camera position
  const w = 0.5, u = clamp((T - 12) / w);                     // the recession dies out ...
  const coast = VW * w * (u - u * u * u + 0.5 * u * u * u * u);
  return O12 + coast - RET * sss(12.05, 13.35, T);            // ... and the corridor lets go again
}

// ---- camera path: one C2 spline over all 20 s ------------------------------------------------------------
const F = O_FINAL;                                            // the hall rests behind this door position
const hall = (r, deg) => { const [x, s] = L.pol(r, deg * RAD); return [x, F + s]; };
const keys = [
  // t,     x,     y,     s
  [0.0,   0.62,  1.02,  0.00],
  [1.0,   0.50,  1.05,  1.10],
  [2.0,   0.28,  1.10,  2.28],
  [3.0,   0.08,  1.20,  3.58],
  [4.0,   0.00,  1.32,  5.00],
  [5.0,   0.00,  1.35,  6.50],
  [6.0,   0.00,  1.35,  8.00],
  [7.0,   0.00,  1.35,  9.50],
  [8.0,   0.00,  1.35, 11.00],
  [9.0,   0.00,  1.35, 12.50],
  [10.0,  0.00,  1.35, 14.00],
  [11.0,  0.00,  1.35, 15.50],
  [12.0,  0.00,  1.35, 17.00],
  [12.55, 0.00,  1.35, 19.20],
  [13.1,  0.02,  1.34, F - 0.9],
  [13.6,  0.20,  1.20, F + 1.75],
];
for (const [t, r, a, y] of [
  [14.2, 6.45, 76, 0.80],
  [15.0, 5.55, 56, 0.06],
  [16.0, 4.45, 34.5, -0.72],
  [17.0, 3.60, 27, -1.03],
  [18.0, 2.85, 22.0, -1.13],
  [19.0, 2.17, 18.2, -1.15],
  [20.0, 1.62, 15.2, -1.15],
]) { const [x, s] = hall(r, a); keys.push([t, x, y, s]); }
const kt = keys.map(k => k[0]);
const SX = new Spline(kt, keys.map(k => k[1]), -0.06, -0.5), SY = new Spline(kt, keys.map(k => k[2]), 0.02, 0), SS = new Spline(kt, keys.map(k => k[3]), 1.05, 0.12);

// what the camera looks at
const C = [0, F + L.HALL_C];
const look = [
  [0.0,  -0.16, 1.98, 7.5],
  [1.5,  -0.05, 1.98, 9.0],
  [3.0,   0.00, 1.70, 12.0],
  [4.2,   0.00, 1.40, 18.0],
  [6.0,   0.00, 1.35, 26.0],
  [8.0,   0.00, 1.35, 34.0],
  [10.0,  0.00, 1.35, 35.0],
  [12.0,  0.00, 1.35, 36.0],
  [12.8,  0.06, 1.70, C[1]],
  [13.4,  0.42, 4.25, C[1]],
  [14.25, 0.26, 1.70, C[1]],
  [15.2,  -0.05, -0.77, C[1]],
  [16.1, -0.10, L.TREASURE_Y + 0.03, C[1] + 0.16],
  [17.0, -0.10, L.TREASURE_Y + 0.08, C[1] + 0.26],
  [18.0, -0.08, L.TREASURE_Y + 0.09, C[1] + 0.26],
  [19.0, -0.04, L.TREASURE_Y + 0.05, C[1] + 0.15],
  [20.0, -0.02, L.TREASURE_Y + 0.03, C[1] + 0.09],
];
const lt = look.map(k => k[0]);
const LX = new Spline(lt, look.map(k => k[1])), LY = new Spline(lt, look.map(k => k[2])), LS = new Spline(lt, look.map(k => k[3]));

// operator's hand: a few slow unrelated sines, almost off during the dolly zoom and the close-up
const hand = T => 0.25 + 0.75 * (1 - ss(7.2, 8.0, T) * (1 - ss(12.2, 13.2, T))) * (1 - 0.75 * ss(15.6, 16.4, T));
export function camera(T, out = {}) {
  const h = hand(T), w = 2 * Math.PI;
  const walk = ss(3.6, 4.8, T) * (1 - ss(7.4, 8.2, T));       // a hint of footsteps in the corridor
  out.x = SX.at(T) + h * (0.007 * Math.sin(w * 0.31 * T + 0.4) + 0.004 * Math.sin(w * 0.73 * T + 2.1)) + walk * 0.006 * Math.sin(w * 0.95 * T);
  out.y = SY.at(T) + h * (0.006 * Math.sin(w * 0.27 * T + 1.3) + 0.003 * Math.sin(w * 0.89 * T)) + walk * 0.007 * Math.sin(w * 1.9 * T);
  out.s = SS.at(T);
  out.lx = LX.at(T) + h * 0.02 * Math.sin(w * 0.23 * T + 0.7);
  out.ly = LY.at(T) + h * 0.018 * Math.sin(w * 0.37 * T + 2.9);
  out.ls = LS.at(T);
  out.roll = h * 0.0035 * Math.sin(w * 0.19 * T + 1.1);
  return out;
}

// ---- lighting cues ---------------------------------------------------------------------------------------
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const ignite = x => x <= 0 ? 0 : (1 - Math.exp(-x * 9)) * (1 + 0.9 * Math.exp(-x * 5.5));     // catches, flares, settles
// cue times, one beat every 0.5 s, always 2.7-5 m ahead of the camera:
// wall torches k = 0..5 at 4.0 ... 6.5 s, the pair on the door set at 7.0 and 7.5 s.
// In the dolly zoom new ones catch fire right after the door has backed past them.
const torchS = k => L.TORCH_S0 + L.TORCH_DS * k;
const CUE = [];
for (let k = 0; k < L.N_COR; k++) {
  if (k < 6) { CUE.push(4.0 + 0.5 * k); continue; }
  const gap = k === 6 ? 1.35 : 0.42; if (doorS(12.0) < torchS(k) + gap) { CUE.push(99); continue; }
  let a = 8, b = 12; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; doorS(m) > torchS(k) + gap ? b = m : a = m; } CUE.push(b);
}
export const doorCue = [7.0, 7.5];
export const corridorCues = CUE;
export const torchPos = k => [(k % 2 ? 1 : -1) * (L.COR_W - 0.34), L.TORCH_Y, torchS(k)];
// flicker: smooth noise of T, loop-safe because the seam is white
function vnoise(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; }
export function flick(k, T, amt) { return 1 - amt * (0.62 * vnoise(T * 7.3 + k * 17.3) + 0.38 * vnoise(T * 15.1 + k * 31.7)); }
export const nervous = T => ss(8.0, 9.5, T) * (1 - ss(12.4, 13.2, T));       // tension in the dolly zoom
export function corridorTorch(k, T) {
  const on = ignite(T - CUE[k]); if (on <= 0) return 0;
  const n = nervous(T), amt = 0.28 + 0.30 * n;
  const dip = 1 - n * 0.34 * ss(0.55, 0.95, vnoise(T * 1.7 + 5.0));          // all flames duck together now and then
  return on * flick(k, T, amt) * dip * (1 - 0.14 * n);
}
// hall torches wake in pairs, left and right, from the door round to the far side: the room opens in front of the lens
const ringPair = [0, 0, 1, 2, 3, 4, 4, 3, 2, 1];
export const hallCue = i => 12.5 + 0.30 * ringPair[i] + (i >= 1 && i <= 5 ? 0.12 : 0);
export function hallTorch(i, T) { const on = ignite(T - hallCue(i)); if (on <= 0) return 0;
  const byMural = i === 3 || i === 4 ? 1 - 0.55 * ss(18.3, 19.2, T) : 1;                                                // focus comes back to the gold, the wall steps back into the dark
  return on * flick(40 + i, T, 0.26) * byMural; }
export const muralLamps = T => ss(15.2, 16.6, T) * (0.55 + 0.75 * ss(16.8, 17.5, T) * (1 - ss(18.35, 19.0, T)) - 0.25 * ss(18.5, 19.2, T));
// two braziers flank the altar: they catch as the lens closes in on the gold
export const brazierCue = [15.2, 14.8];                       // left, right
export const brazier = (i, T) => ignite(T - brazierCue[i]) * flick(70 + i, T, 0.22);
export const doorOpen = T => 0.075 * ss(10.9, 12.0, T) + 0.925 * sss(11.85, 13.0, T);   // 0..1 -> 0..88 degrees
export const shaftGain = T => lerp(0.45, 1, ss(11.5, 13.6, T)) * (1 + 0.25 * ss(18.6, 19.6, T));   // the light opens
export const white = T => { const a = ss(19.5, 19.97, T), b = 1 - ss(0.0, 0.75, T); return Math.max(a, b * b); };

// ---- focus -----------------------------------------------------------------------------------------------
// distance in metres, f-number. rack: treasure -> mural -> treasure
export function focus(T, dTreasure, dMural, dDoor, dEntrance) {
  const jungle = Math.max(dEntrance, 2.2), toDoor = ss(2.5, 4.4, T);     // first the carved entrance, then the dark behind it
  let inv = lerp(1 / jungle, 1 / Math.max(dDoor * 0.9, 1.5), toDoor);
  const hallK = ss(12.2, 13.2, T); inv = lerp(inv, 1 / 8, hallK);
  inv = lerp(inv, 1 / dTreasure, ss(14.0, 15.8, T));
  const rack = sss(16.95, 17.6, T) * (1 - sss(18.35, 19.0, T));
  inv = lerp(inv, 1 / dMural, rack);                           // rack linearly in dioptres
  const N = lerp(lerp(0.55, 4.0, ss(4.0, 5.0, T)), lerp(4.0, 1.4, ss(15.0, 16.2, T)), ss(12.0, 13.0, T));
  return { dist: 1 / inv, N, rack };
}
// iris: opens while the lens leaves the sun for the dark, closes a little for the gold
export const expo = T => (1 + 0.75 * ss(2.2, 3.7, T) * (1 - ss(4.1, 5.3, T))) * lerp(1, 0.86, ss(15.2, 16.4, T));
// the corners close in while the corridor stretches
export const squeeze = T => ss(8.0, 11.6, T) * (1 - ss(12.3, 13.3, T));
export { S8, KD, F as HALL_S, CUE };
export const DURATION = DUR;
