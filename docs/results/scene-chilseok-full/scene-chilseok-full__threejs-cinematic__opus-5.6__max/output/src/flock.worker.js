// 군집 비행 (Boids): 분리 · 정렬 · 응집 + 길잡이 따라가기, 그리고 다리 자리로 끌려가기.
// 고정 시간 간격으로 미리 계산해 15Hz 키프레임으로 넘긴다. 그래서 몇 번을 반복해도 같은 비행이다.
import { L, N_BIRDS as N, makeSlots, deckY } from './bridge.js';
import { rng as makeRng } from './rng.js';
import { bandToPolar, polarToDir, END } from './band.js';

const DT = 1 / 30;
const S = makeSlots(makeRng(2024));
const px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N);
const vx = new Float32Array(N), vy = new Float32Array(N), vz = new Float32Array(N);
const fx = new Float32Array(N), fy = new Float32Array(N), fz = new Float32Array(N);

// ---- 이웃 찾기: 해시 격자 ----
const CELL = 2.3, HB = 15, HN = 1 << HB, HM = HN - 1;
const head = new Int32Array(HN + 1), sorted = new Int32Array(N), keyOf = new Int32Array(N);
const hash = (i, j, k) => (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791)) & HM;
function buildGrid() {
  head.fill(0);
  for (let i = 0; i < N; i++) { const h = hash(Math.floor(px[i] / CELL), Math.floor(py[i] / CELL), Math.floor(pz[i] / CELL)); keyOf[i] = h; head[h + 1]++; }
  for (let h = 0; h < HN; h++) head[h + 1] += head[h];
  const at = head.slice(0, HN);
  for (let i = 0; i < N; i++) sorted[at[keyOf[i]]++] = i;
}

// 분리 · 정렬 · 응집
const R_SEP = 0.98, R_SEE = 2.5, MAX_LOOK = 44;
function flockForce(i, kSep, kAli, kCoh) {
  const x = px[i], y = py[i], z = pz[i];
  const ci = Math.floor(x / CELL), cj = Math.floor(y / CELL), ck = Math.floor(z / CELL);
  let sx = 0, sy = 0, sz = 0, ax = 0, ay = 0, az = 0, cx = 0, cy = 0, cz = 0, n = 0, looked = 0;
  for (let q = 0; q < 27 && looked < MAX_LOOK; q++) {
    const w = (q * 11 + i) % 27;                                    // 칸을 섞어 보아 한쪽으로 치우치지 않게
    const h = hash(ci + (w % 3) - 1, cj + (((w / 3) | 0) % 3) - 1, ck + ((w / 9) | 0) - 1);
    const a = head[h], b = head[h + 1], m = b - a;
    if (!m) continue;
    const take = Math.min(m, 6), o = (i * 7) % m;
    for (let t = 0; t < take; t++) {
      const j = sorted[a + ((o + t) % m)];
      if (j === i) continue;
      looked++;
      const dx = px[j] - x, dy = py[j] - y, dz = pz[j] - z, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > R_SEE * R_SEE || d2 < 1e-8) continue;
      n++;
      ax += vx[j]; ay += vy[j]; az += vz[j];
      cx += dx; cy += dy; cz += dz;
      if (d2 < R_SEP * R_SEP) { const d = Math.sqrt(d2), k = (1 - d / R_SEP) / d; sx -= dx * k; sy -= dy * k; sz -= dz * k; }
    }
  }
  if (n) { ax = ax / n - vx[i]; ay = ay / n - vy[i]; az = az / n - vz[i]; cx /= n; cy /= n; cz /= n; }
  fx[i] = sx * kSep + ax * kAli + cx * kCoh;
  fy[i] = sy * kSep + ay * kAli + cy * kCoh;
  fz[i] = sz * kSep + az * kAli + cz * kCoh;
}

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// 공기의 결: 무리가 한 덩어리 공처럼 뭉치지 않고 천처럼 일렁이게 한다
const wind = (x, y, z, t, o) => {
  o[0] = Math.sin(y * 0.21 + t * 1.3) + 0.6 * Math.sin(z * 0.33 - t * 0.9 + 1.7);
  o[1] = Math.sin(x * 0.17 + z * 0.13 + t * 1.7) + 0.5 * Math.sin(x * 0.41 - t * 1.1);
  o[2] = Math.sin(x * 0.19 - t * 1.2 + 0.6) + 0.6 * Math.sin(y * 0.37 + t * 0.8);
};
function cr(P, t, o) {
  let i = 1; while (i < P.length - 3 && t > P[i + 1][0]) i++;
  const a = P[i - 1], b = P[i], c = P[i + 1], d = P[i + 2], u = Math.min(1, Math.max(0, (t - b[0]) / (c[0] - b[0])));
  for (let k = 0; k < 3; k++) {
    const p0 = a[k + 1], p1 = b[k + 1], p2 = c[k + 1], p3 = d[k + 1];
    o[k] = 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);
  }
}

function pack(T0, T1, every, step) {
  const steps = Math.round((T1 - T0) / DT), frames = Math.floor(steps / every) + 1;
  const W = 2048, rows = Math.ceil((frames * N) / W), out = new Float32Array(W * rows * 4);
  let f = 0;
  for (let s = 0; s <= steps; s++) {
    if (s % every === 0 && f < frames) {
      let o = f * N * 4;
      for (let i = 0; i < N; i++) { out[o++] = px[i]; out[o++] = py[i]; out[o++] = pz[i]; out[o++] = settle[i]; }
      f++;
    }
    step(T0 + s * DT, s);
  }
  return { data: out, w: W, h: rows, frames, t0: T0, dt: DT * every };
}
const settle = new Float32Array(N);

// ================= 숏 2: 날아와 다리가 된다 =================
function gather() {
  const r = makeRng(7), T0 = 3.6, T1 = 9.9;
  // 길잡이 네 무리의 길 [t, x, y, z]. 오른쪽 앞에서 들어와 왼쪽으로 크게 감아 돈다.
  const lead = [
    [[3, 86, 17, 60], [3.6, 70, 16, 50], [4.6, 47, 15, 37], [5.5, 24, 15, 24], [6.3, 2, 14, 9], [7.1, -18, 12, -7], [7.9, -20, 11, -18], [8.8, -4, 10, -14], [10, 8, 9, -4]],
    [[3, 96, 12, 50], [3.6, 82, 11, 42], [4.6, 58, 10, 28], [5.5, 34, 11, 13], [6.3, 12, 13, -3], [7.1, -7, 15, -15], [7.9, -18, 14, -20], [8.8, -12, 11, -10], [10, 0, 9, 0]],
    [[3, 104, 24, 66], [3.6, 88, 23, 56], [4.6, 62, 22, 42], [5.5, 38, 21, 30], [6.3, 16, 20, 18], [7.1, -6, 18, 6], [7.9, -22, 15, -3], [8.8, -18, 11, -8], [10, -8, 9, -3]],
    [[3, 108, 15, 34], [3.6, 94, 14, 28], [4.6, 70, 13, 18], [5.5, 47, 14, 4], [6.3, 26, 17, -9], [7.1, 9, 18, -17], [7.9, -2, 16, -18], [8.8, 2, 12, -10], [10, 6, 9, 0]],
  ];
  const group = new Uint8Array(N), rel = new Float32Array(N), ox = new Float32Array(N), oy = new Float32Array(N), oz = new Float32Array(N), pace = new Float32Array(N);
  // 가까운 자리를 가까운 새가 맡도록: 새는 들어오는 순서로, 자리는 x 순서로 짝짓는다
  const L0 = [0, 0, 0], W0 = [0, 0, 0];
  const byX = Array.from({ length: N }, (_, i) => i).sort((a, b) => S[a * 8] - S[b * 8]);
  for (let k = 0; k < N; k++) {
    const i = byX[k], g = r() < 0.34 ? 0 : r() < 0.5 ? 1 : r() < 0.55 ? 2 : 3;
    group[i] = g;
    const u = k / N;                                                // 0 서쪽 끝 .. 1 동쪽 끝
    const e = Math.abs(S[i * 8]) / L;
    rel[i] = 6.55 + 1.42 * Math.pow(1 - e, 0.85) + r.range(-0.18, 0.28);   // 양쪽 둑에서 먼저 놓이고 가운데가 마지막에 이어진다
    cr(lead[g], T0 + 0.37, L0);
    const tail = (u - 0.5) * 26 + r.gauss() * 5;                    // 서쪽 자리를 맡은 새가 앞장선다
    ox[i] = r.gauss() * 2.0; oy[i] = r.gauss() * 1.55; oz[i] = r.gauss() * 2.0;
    px[i] = L0[0] + tail * 0.78 + ox[i] * 2.0; py[i] = L0[1] + oy[i] * 2.0; pz[i] = L0[2] + tail * 0.42 + oz[i] * 2.0;
    vx[i] = -19 + r.gauss() * 1.5; vy[i] = r.gauss(); vz[i] = -11 + r.gauss() * 1.5;
    ox[i] += tail * 0.5; oz[i] += tail * 0.27;
    pace[i] = r.range(0.9, 1.1);
    settle[i] = 0;
  }
  return pack(T0, T1, 2, (t, s) => {
    buildGrid();
    for (let i = s & 1; i < N; i += 2) if (t < rel[i] + 0.9) flockForce(i, 26, 2.1, 1.5); else { fx[i] = fy[i] = fz[i] = 0; }
    const P = lead.map((p) => { const o = [0, 0, 0]; cr(p, t + 0.72, o); return o; });
    for (let i = 0; i < N; i++) {
      const w = smooth(rel[i], rel[i] + 0.75, t), k = i * 8, g = P[group[i]];
      wind(px[i], py[i], pz[i], t, W0);
      let ax = fx[i], ay = fy[i], az = fz[i];
      // 길잡이
      const lx = g[0] + ox[i] - px[i], ly = g[1] + oy[i] - py[i], lz = g[2] + oz[i] - pz[i];
      ax = ax * (1 - w) + (1 - w) * (lx * 2.6 - vx[i] * 0.75 + W0[0] * 7);
      ay = ay * (1 - w) + (1 - w) * (ly * 2.6 - vy[i] * 1.1 + W0[1] * 6);
      az = az * (1 - w) + (1 - w) * (lz * 2.6 - vz[i] * 0.75 + W0[2] * 7);
      if (w > 0) {                                                  // 다리 자리로 끌려간다 (도착 조향)
        const dx = S[k] - px[i], dy = S[k + 1] - py[i], dz = S[k + 2] - pz[i], d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-5;
        const sp = Math.min(27, d * 3.4 + 0.3), kk = 7.5 * w;
        const lift = Math.min(1, d / 9) * 3.2;                      // 살짝 위로 돌아 내려앉는다
        ax += ((dx / d) * sp - vx[i]) * kk; ay += ((dy / d) * sp + lift - vy[i]) * kk; az += ((dz / d) * sp - vz[i]) * kk;
      }
      vx[i] += ax * DT; vy[i] += ay * DT; vz[i] += az * DT;
      const v = Math.sqrt(vx[i] ** 2 + vy[i] ** 2 + vz[i] ** 2) + 1e-6, lim = 30 * pace[i], lo = 9 * (1 - w);
      const c = v > lim ? lim / v : v < lo ? lo / v : 1;
      vx[i] *= c; vy[i] *= c; vz[i] *= c;
      px[i] += vx[i] * DT; py[i] += vy[i] * DT; pz[i] += vz[i] * DT;
      const q = smooth(rel[i] + 0.95, rel[i] + 1.55, t);            // 마지막 한 뼘은 자리에 맞춘다
      if (q > 0) { px[i] += (S[k] - px[i]) * q; py[i] += (S[k + 1] - py[i]) * q; pz[i] += (S[k + 2] - pz[i]) * q; }
      settle[i] = smooth(rel[i] + 0.8, rel[i] + 1.5, t);
    }
  });
}

// ================= 숏 6: 흩어졌다가 은하수로 모여든다 =================
// 새마다 은하수 위의 한 점을 맡는다. 하늘은 20mm, 세계는 24mm 로 그리므로 화면에서 겹치도록 방향을 옮긴다.
function bandTarget(r, out) {
  const cy = Math.cos(END.yaw), sy = Math.sin(END.yaw), cx = Math.cos(END.pitch), sx = Math.sin(END.pitch), k = END.lensSky / END.lensWorld;
  const F = [sy * cx, sx, -cy * cx], R = [cy, 0, sy], U = [-sy * sx, cx, cy * sx];            // 카메라의 앞, 오른쪽, 위
  for (let n = 0; n < 40; n++) {
    const [a, ph] = bandToPolar(r.range(-64, 44) * Math.PI / 180, r.gauss() * (r() < 0.65 ? 2.6 : 5.5) * Math.PI / 180), d = polarToDir(a, ph);
    const f = d[0] * F[0] + d[1] * F[1] + d[2] * F[2]; if (f < 0.25) continue;
    const X = (d[0] * R[0] + d[2] * R[2]) / f * k, Y = (d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) / f * k;
    if (Math.abs(X) > 0.8 || Math.abs(Y) > 0.46 || d[1] < 0.16) continue;
    const q = r.range(95, 150);
    out[0] = END.x + (F[0] + R[0] * X + U[0] * Y) * q; out[1] = END.y + (F[1] + U[1] * Y) * q; out[2] = END.z + (F[2] + R[2] * X + U[2] * Y) * q; return;
  }
}
function scatter() {
  const r = makeRng(99), T0 = 17.9, T1 = 20.1, W0 = [0, 0, 0], B = [0, 60, -60];
  const A = () => new Float32Array(N), rel = A(), kx = A(), ky = A(), kz = A(), tx = A(), ty = A(), tz = A(), arr = A();
  for (let i = 0; i < N; i++) {
    const k = i * 8, e = Math.abs(S[k]) / L;
    px[i] = S[k]; py[i] = S[k + 1]; pz[i] = S[k + 2]; vx[i] = vy[i] = vz[i] = 0; fx[i] = fy[i] = fz[i] = 0;
    rel[i] = 18.0 + 0.46 * (1 - e) + r.range(-0.03, 0.13);          // 양쪽 둑에서부터 풀려 가운데가 마지막
    const a = r() * 6.283, s = r.range(3, 13);
    kx[i] = Math.cos(a) * s * 1.2 + Math.sign(S[k]) * r.range(0, 6); ky[i] = r.range(10, 27); kz[i] = Math.sin(a) * s - r.range(0, 10);
    bandTarget(r, B); tx[i] = B[0]; ty[i] = B[1]; tz[i] = B[2]; arr[i] = 19.66 + r.range(0, 0.20);
    settle[i] = 1;
  }
  return pack(T0, T1, 2, (t, s) => {
    buildGrid();
    for (let i = s & 1; i < N; i += 2) if (t > rel[i] + 0.1 && t < 19.2) flockForce(i, 20, 1.5, 0.35); else fx[i] = fy[i] = fz[i] = 0;
    for (let i = 0; i < N; i++) {
      if (t < rel[i]) continue;
      const u = t - rel[i], w = smooth(0, 0.35, u), go = smooth(18.72, 19.25, t), left = Math.max(0.10, arr[i] - t);
      wind(px[i], py[i], pz[i], t, W0);
      const kk = 5.5 * (1 - smooth(0.30, 0.85, u)), g = 9.5 * go;    // 처음에는 저마다 솟구치고, 이내 은하수의 제 자리로 끌려간다
      vx[i] += (fx[i] * w + (kx[i] - vx[i]) * kk + ((tx[i] - px[i]) / left - vx[i]) * g + W0[0] * 10 * w * (1 - go)) * DT;
      vy[i] += (fy[i] * w + (ky[i] - vy[i]) * kk + ((ty[i] - py[i]) / left - vy[i]) * g + (W0[1] * 8 + 7) * w * (1 - go)) * DT;
      vz[i] += (fz[i] * w + (kz[i] - vz[i]) * kk + ((tz[i] - pz[i]) / left - vz[i]) * g + W0[2] * 10 * w * (1 - go)) * DT;
      if (t > arr[i] - 0.02) { const q = 1 - Math.exp(-DT * 14); vx[i] *= 1 - q; vy[i] *= 1 - q; vz[i] *= 1 - q; }
      px[i] += vx[i] * DT; py[i] += vy[i] * DT; pz[i] += vz[i] * DT;
      settle[i] = 1 - smooth(0, 0.20, u);
    }
  });
}

const t = performance.now();
const a = gather();
const end = new Float32Array(a.data.buffer, (a.frames - 1) * N * 16, N * 4);
// 마지막 키프레임은 자리와 정확히 같다: 이후 숏은 이 자리를 쓴다
for (let i = 0; i < N; i++) { end[i * 4] = S[i * 8]; end[i * 4 + 1] = S[i * 8 + 1]; end[i * 4 + 2] = S[i * 8 + 2]; end[i * 4 + 3] = 1; }
const b = scatter();
self.postMessage({ slots: S, gather: a, scatter: b, ms: performance.now() - t, deck: deckY(0) }, [S.buffer, a.data.buffer, b.data.buffer]);
