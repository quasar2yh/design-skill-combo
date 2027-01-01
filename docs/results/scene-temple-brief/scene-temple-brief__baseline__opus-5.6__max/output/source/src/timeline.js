// 20초 한 컷의 연출표: 카메라 궤적과 사건. 전부 시각 t(0~20초)의 함수다.
import { L } from './layout.js';
import { clamp, mix, noise3, smooth } from './math.js';
import { NT } from './shading.js';

export const DURATION = 20;
const FY = L.floorY,
  Z = L.slabZ,
  IZ = L.isl.z;

// ---------------------------------------------------------------- 카메라
//   초     x     y      z       보는 곳 x  y     z      화각  기울기(도)
const KEYS = [
  [0.0, 2.15, 1.05, 18.7, 0.05, 3.55, 1.0, 40, 0.0],
  [1.3, 1.95, 0.98, 17.3, 0.03, 3.5, 1.0, 40.5, 0.3],
  [2.6, 1.35, 0.98, 13.9, 0.0, 3.25, 1.0, 42, 0.5],
  [3.7, 0.6, 1.08, 9.6, 0.0, 2.75, 0.5, 45, 0.2],
  [4.6, 0.14, 1.26, 6.0, 0.0, 1.95, -1.0, 49, -0.4],
  [5.3, 0.0, 1.34, 3.7, 0.0, 1.3, -4.0, 53, -1.1],
  [6.0, 0.02, 1.3, 1.3, 0.0, 0.5, -7.0, 56, 0.5],
  [6.8, 0.05, 0.62, -1.9, 0.0, -0.55, -11.0, 58, 0.3],
  [7.5, 0.0, -0.18, -4.3, 0.0, -0.75, -14.0, 59, 0.0],
  [8.1, 0.0, -0.38, -5.35, 0.0, -0.72, -16.0, 60, 0.0],
  [9.2, 0.02, -0.4, -7.4, 0.02, -0.66, -19.0, 60, 0.0],
  [10.4, 0.06, -0.46, -11.2, 0.06, -0.62, -23.0, 59, -0.5],
  [11.4, -0.04, -0.56, -15.3, 0.0, -0.7, -26.0, 60, 0.4],
  [12.3, 0.0, -0.74, -19.3, 0.0, -0.62, -28.0, 62, -0.4],
  [12.9, 0.0, -1.06, -22.3, 0.0, -0.62, -29.0, 65, 0.5],
  [13.4, 0.0, -1.38, -25.0, 0.0, -1.24, -34.0, 65, 0.0],
  [14.0, 0.0, -1.36, -27.6, 0.0, -1.16, -37.0, 59, 0.0],
  [15.0, 0.02, -1.24, -28.9, 0.0, -0.5, IZ, 53, 0.0],
  [16.2, 0.34, -0.86, -30.2, 0.0, 0.25, IZ, 47, 0.3],
  [17.4, 0.52, -0.16, -31.8, 0.0, 0.62, IZ, 42, 0.3],
  [18.5, 0.32, 0.44, -33.5, 0.0, 0.76, IZ, 38, 0.1],
  [19.3, 0.07, 0.62, -34.5, 0.0, 0.8, IZ, 34.6, 0.0],
  [20.0, 0.0, 0.66, -34.8, 0.0, 0.8, IZ, 33.6, 0.0],
];

const HZ = 120,
  N = DURATION * HZ + 1,
  CH = 8;
/** 단조 3차 보간(넘침 없음)으로 표본을 뜬 뒤, 시간축으로 부드럽게 눌러 관성 있는 움직임을 만든다 */
const TABLE = (() => {
  const raw = new Float64Array(N * CH),
    n = KEYS.length;
  for (let c = 0; c < CH; c++) {
    const d = [],
      m = [];
    for (let i = 0; i < n - 1; i++) d.push((KEYS[i + 1][c + 1] - KEYS[i][c + 1]) / (KEYS[i + 1][0] - KEYS[i][0]));
    m.push(d[0]);
    for (let i = 1; i < n - 1; i++) {
      const a = d[i - 1],
        b = d[i],
        h0 = KEYS[i][0] - KEYS[i - 1][0],
        h1 = KEYS[i + 1][0] - KEYS[i][0];
      m.push(a * b <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b));
    }
    m.push(c < 7 ? d[n - 2] * 0.5 : 0);
    let k = 0;
    for (let i = 0; i < N; i++) {
      const t = i / HZ;
      while (k < n - 2 && t > KEYS[k + 1][0]) k++;
      const h = KEYS[k + 1][0] - KEYS[k][0],
        u = clamp((t - KEYS[k][0]) / h),
        u2 = u * u,
        u3 = u2 * u;
      raw[i * CH + c] =
        (2 * u3 - 3 * u2 + 1) * KEYS[k][c + 1] +
        (u3 - 2 * u2 + u) * h * m[k] +
        (-2 * u3 + 3 * u2) * KEYS[k + 1][c + 1] +
        (u3 - u2) * h * m[k + 1];
    }
  }
  const out = new Float64Array(N * CH),
    S = 0.2 * HZ,
    W = Math.ceil(S * 3);
  for (let i = 0; i < N; i++)
    for (let c = 0; c < CH; c++) {
      let s = 0,
        w = 0;
      for (let j = -W; j <= W; j++) {
        const q = clamp(i + j, 0, N - 1),
          g = Math.exp((-j * j) / (2 * S * S));
        s += raw[q * CH + c] * g;
        w += g;
      }
      out[i * CH + c] = s / w;
    }
  return out;
})();
const ev = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++)
    if (t < keys[i][0]) return mix(keys[i - 1][1], keys[i][1], smooth(0, 1, (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  return keys[keys.length - 1][1];
};
const wob = (t, s) => noise3(t, s * 7.31, 1.7);

// ---------------------------------------------------------------- 사건 시각
export const T = { inhale: 2.2, bats: 2.45, ignite: [7.55, 8.2, 8.7, 9.1], door: 11.15, slam: 14.1, open: 14.7, wide: 17.2, gem: 18.3 };
export const igniteAt = Float32Array.from({ length: NT }, (_, i) => T.ignite[i >> 1] + (i & 1) * 0.07);

/** 석문 아랫변 높이(바닥 기준). 덜컥 내려앉고, 버티다, 떨어진다. */
export const doorHeight = (t) => {
  const grind = 0.012 * wob(t * 26, 3) * smooth(T.door, T.door + 0.15, t) * smooth(T.slam, T.slam - 0.3, t);
  return Math.max(
    0,
    ev(
      [
        [T.door, 2.58],
        [T.door + 0.22, 2.34],
        [T.door + 0.6, 2.28],
        [12.6, 1.62],
        [13.4, 1.06],
        [13.8, 0.74],
      ],
      t,
    ) -
      (t > 13.78 ? 7.4 * (t - 13.78) * (t - 13.78) : 0) +
      grind,
  );
};
/** 천창 덮개 이동량(반지름 단위) */
export const coverShift = (t) =>
  ev(
    [
      [T.open, 0.0],
      [T.open + 0.3, 0.13],
      [T.open + 0.65, 0.17],
      [16.2, 0.95],
      [T.wide, 2.12],
    ],
    t,
  );
/** 덮개가 비켜난 만큼의 빛 비율 (두 원의 겹친 넓이로 계산) */
export const beamFrac = (s) => {
  const d = clamp(s / 2);
  return clamp(1 - (2 / Math.PI) * (Math.acos(d) - d * Math.sqrt(1 - d * d)));
};

const shakeAt = (t, t0, amp, decay) => (t < t0 ? 0 : amp * Math.exp(-(t - t0) * decay));

export function cameraAt(t, calm = 1) {
  const f = clamp(t, 0, DURATION) * HZ,
    i = Math.min(N - 2, Math.floor(f)),
    u = f - i,
    c = [];
  for (let k = 0; k < CH; k++) c.push(mix(TABLE[i * CH + k], TABLE[(i + 1) * CH + k], u));
  // 손에 든 카메라의 숨결 + 사건의 진동
  const ends = smooth(0, 0.5, t) * smooth(20, 19.2, t),
    walk = smooth(7.9, 9, t) * smooth(13.2, 12.4, t);
  const sway = (0.016 + 0.012 * walk) * ends * calm,
    sh =
      (0.01 * smooth(T.door, T.door + 0.2, t) * smooth(14.05, 13.7, t) * (1 + smooth(12, 13.6, t)) +
        shakeAt(t, T.door, 0.03, 5) +
        shakeAt(t, T.slam, 0.085, 4.2) +
        shakeAt(t, T.ignite[0], 0.022, 6) +
        shakeAt(t, T.open, 0.012, 3) +
        0.02 * smooth(4.4, 4.7, t) * smooth(5.8, 5.2, t)) *
      calm;
  c[0] += wob(t * 0.62, 1) * sway * 2.2 + wob(t * 17, 2) * sh * 0.5;
  c[1] += wob(t * 0.8, 3) * sway * 1.6 + wob(t * 19, 4) * sh * 0.7 + Math.sin(t * 11.2) * 0.008 * walk * calm;
  const d = Math.hypot(c[3] - c[0], c[4] - c[1], c[5] - c[2]) * 0.1;
  c[3] += (wob(t * 0.7, 5) * sway * 1.5 + wob(t * 21, 6) * sh * 0.5) * d;
  c[4] += (wob(t * 0.9, 7) * sway * 1.3 + wob(t * 23, 8) * sh * 0.7) * d;
  c[7] += wob(t * 0.5, 9) * 0.35 * ends * calm + wob(t * 15, 10) * sh * 14;
  return { p: [c[0], c[1], c[2]], q: [c[3], c[4], c[5]], fov: c[6], roll: (c[7] * Math.PI) / 180 };
}

/** 시각 t 의 조명·효과 상태 */
export function stateAt(t) {
  const s = { t, flame: [], eye: [] };
  for (let i = 0; i < NT; i++) {
    const a = t - igniteAt[i],
      on = smooth(0, 0.16, a),
      burst = a > 0 ? Math.exp(-a * 3.6) * smooth(0, 0.07, a) : 0,
      gut =
        1 - 0.5 * smooth(T.door, T.door + 0.2, t) * smooth(T.door + 0.75, T.door + 0.35, t) + 0.85 * smooth(T.door + 0.7, T.door + 1.5, t); // 문이 움직이면 잦아들었다가 거세게 솟는다
    const fl = 1 + 0.17 * noise3(t * 7.5, i * 3.1, 0) + 0.1 * noise3(t * 17, i * 5.3, 4);
    s.flame.push({
      on: on * (0.82 + 0.18 * gut),
      burst,
      lean: 0.35 * burst + 0.5 * (1 - gut) + 0.12 * noise3(t * 1.7, i, 8),
      light: on * (fl * gut + burst * 2.1),
    });
  }
  // 수호상: 지나가는 이를 따라 눈이 켜지고 고개가 돌아간다
  const wake = [9.25, 9.95, 10.75];
  const dark = [7.16, 6.96, 6.74]; // 횃불이 켜지기 전, 어둠 속에서 먼 쪽부터 눈이 하나둘 뜬다
  for (let i = 0; i < 6; i++) {
    const a = t - wake[i >> 1] - (i & 1) * 0.12,
      d = smooth(0, 0.16, t - dark[i >> 1] - (i & 1) * 0.05) * mix(0.5, 0.2, smooth(7.6, 8.3, t));
    s.eye.push(
      Math.max(d, a < 0 ? 0 : smooth(0, 0.5, a)) * (1 + 0.15 * noise3(t * 9, i, 2)) +
        (a < 0 ? 0 : 1.4 * Math.exp(-a * 5) * smooth(0, 0.06, a)),
    );
  }
  s.slabEye = smooth(T.door + 0.5, T.door + 1.1, t) * (1 + 0.15 * noise3(t * 9, 11, 2));
  s.door = doorHeight(t);
  s.doorTremor = smooth(T.door, T.door + 0.2, t) * smooth(T.slam + 0.9, T.slam, t);
  s.cover = coverShift(t);
  s.beam = t < T.open ? 0 : beamFrac(s.cover);
  s.gem = smooth(T.gem, T.gem + 0.9, t) + 0.16 * smooth(13.9, 14.4, t) * smooth(16.2, 15.2, t);
  s.flare = smooth(T.gem + 0.1, T.gem + 0.75, t) * (0.55 + 0.75 * Math.exp(-Math.pow((t - T.gem - 0.75) / 0.28, 2)));
  s.exposure = ev(
    [
      [0, 1.0],
      [4.6, 1.0],
      [5.6, 1.15],
      [6.6, 1.7],
      [7.5, 1.9],
      [7.72, 0.8],
      [9.5, 0.86],
      [12.5, 0.95],
      [13.3, 1.2],
      [13.9, 1.6],
      [14.9, 1.6],
      [16.4, 1.35],
      [18, 1.12],
      [20, 1.06],
    ],
    t,
  );
  s.focus = ev(
    [
      [0, 15],
      [1.2, 15.5],
      [3, 11],
      [4.6, 5.5],
      [5.6, 6],
      [8, 6],
      [11, 7],
      [13.2, 5],
      [14.4, 8],
      [15.5, 7.5],
      [17, 6.6],
      [18.5, 5.35],
      [19.3, 4.45],
      [20, 4.2],
    ],
    t,
  );
  s.aperture = ev(
    [
      [0, 0.34],
      [2.5, 0.26],
      [4.5, 0.12],
      [6, 0.05],
      [12, 0.05],
      [13.5, 0.06],
      [14.6, 0.1],
      [16, 0.12],
      [17.5, 0.3],
      [20, 0.62],
    ],
    t,
  );
  s.dust = ev(
    [
      [T.door, 0],
      [T.door + 0.25, 0.16],
      [T.door + 1, 0.1],
      [13.0, 0.18],
      [13.5, 0.05],
      [T.slam, 0.1],
      [T.slam + 0.15, 0.7],
      [15.4, 0.2],
      [17.5, 0],
    ],
    t,
  );
  s.bloom = ev(
    [
      [0, 0.075],
      [7, 0.06],
      [14, 0.06],
      [18, 0.055],
      [19, 0.06],
      [20, 0.055],
    ],
    t,
  );
  s.vignette = ev(
    [
      [0, 0.34],
      [7, 0.42],
      [14, 0.45],
      [18, 0.34],
      [20, 0.34],
    ],
    t,
  );
  return s;
}
export { Z as DOOR_Z, FY };
