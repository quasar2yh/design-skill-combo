import { rng, gauss, clamp, smooth, lerp, TAU } from '../util.js';

// 군집 비행. 분리·정렬·응집으로 무리 짓다가 저마다 다리의 제자리로 끌려간다.
// 60분의 1초 고정 걸음으로 풀고 화면에는 두 걸음 사이를 이어 그리므로 주사율과 무관하게 같은 그림이 된다.
const DT = 1 / 60;
const CELL = 1.7, NX = 96, NY = 40, NZ = 56, OX = -72, OY = -18, OZ = -48;

// 무리가 따라 흐르는 길: 오른쪽 하늘에서 들어와 은하수 앞을 가로질러 왼쪽으로 내려앉는다
const PATH = [
  [1.0, 46, 19, -20], [2.0, 37, 18, -15], [3.0, 27, 14.5, -8], [4.0, 16.5, 10.0, -0.5], [5.0, 5.5, 8.6, 4.5],
  [6.0, -6.0, 11.0, 3.0], [7.0, -16.5, 12.8, -3.0], [8.0, -25, 9.5, -5.0], [9.0, -31, 6.0, -3.0], [10.0, -36, 4.0, 0],
];
function path(t, out) {
  const u = clamp(t, 1, 9.999) - 1, i = Math.floor(u), f = u - i, n = PATH.length;
  const a = PATH[Math.max(0, i - 1)], b = PATH[i], c = PATH[i + 1], d = PATH[Math.min(n - 1, i + 2)];
  for (let k = 0; k < 3; k++) {
    const p0 = a[k + 1], p1 = b[k + 1], p2 = c[k + 1], p3 = d[k + 1];
    out[k] = 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f);
  }
}

export class Flock {
  constructor(slots) {
    const n = this.n = slots.length;
    this.slots = slots;
    for (const k of ['px', 'py', 'pz', 'vx', 'vy', 'vz', 'qx', 'qy', 'qz', 'wx', 'wy', 'wz', 'sx', 'sy', 'sz', 'fx', 'fy', 'fz', 'ex', 'ey', 'ez', 'lag', 'arr', 'ang', 'rad', 'strand', 'rel', 'roll', 'hx', 'hz', 'settle', 'turnX', 'turnY', 'turnZ']) this[k] = new Float32Array(n);
    this.head = new Int32Array(NX * NY * NZ + 1);
    this.cell = new Int32Array(n); this.order = new Int32Array(n);
    const r = rng(4242);
    for (let i = 0; i < n; i++) {
      const s = slots[i];
      this.sx[i] = s.x; this.sy[i] = s.y; this.sz[i] = s.z;
      this.hx[i] = Math.cos(s.yaw); this.hz[i] = -Math.sin(s.yaw);
      // 서쪽 끝에 앉을 새일수록 무리의 앞쪽에서 난다
      const west = (20 - s.x) / 40;
      this.lag[i] = (1 - west) * 2.9 + gauss(r) * 0.16;
      this.arr[i] = 7.7 + west * 1.55 + 0.22 * r() + s.layer * 0.05;
      this.strand[i] = Math.floor(r() * 3);
      this.ang[i] = r() * TAU; this.rad[i] = Math.sqrt(r());
      this.turnX[i] = gauss(r); this.turnY[i] = gauss(r); this.turnZ[i] = gauss(r);
      this.rel[i] = 18.14 + Math.pow(Math.abs(s.x) / 20, 0.85) * 0.50 + 0.17 * r() + 0.03 * s.layer;
    }
    this.mode = ''; this.time = -1;
  }

  // 무리 안에서 이 새가 따라갈 자리: 세 가닥이 서로 꼬이며 흐른다
  guide(i, t, out) {
    const u = t - this.lag[i];
    path(u, out);
    const k = this.strand[i], tw = u * 1.55 + k * TAU / 3, R = 2.5 + 0.9 * Math.sin(u * 1.9 + k * 2.1);
    const thick = (1.15 + 0.75 * Math.sin(u * 2.7 + k * 1.7)) * 1.5;
    const a = this.ang[i] + u * 0.6, q = this.rad[i] * thick;
    out[0] += Math.cos(a * 1.3) * q * 0.8;
    out[1] += Math.sin(tw) * R * 0.72 + Math.sin(a) * q * 0.72;
    out[2] += Math.cos(tw) * R * 1.15 + Math.cos(a) * q * 1.1;
  }

  start(mode) {
    const g = [0, 0, 0], h = [0, 0, 0];
    this.mode = mode; this.steps = 0;
    if (mode === 'gather') {
      this.time = 3.4;
      for (let i = 0; i < this.n; i++) {
        this.guide(i, this.time, g); this.guide(i, this.time + 0.05, h);
        this.px[i] = g[0]; this.py[i] = g[1]; this.pz[i] = g[2];
        this.vx[i] = (h[0] - g[0]) * 20; this.vy[i] = (h[1] - g[1]) * 20; this.vz[i] = (h[2] - g[2]) * 20;
        this.fx[i] = this.vx[i]; this.fy[i] = this.vy[i]; this.fz[i] = this.vz[i];
        this.settle[i] = 0; this.roll[i] = 0;
      }
    } else {
      this.time = 18;
      for (let i = 0; i < this.n; i++) {
        this.px[i] = this.sx[i]; this.py[i] = this.sy[i]; this.pz[i] = this.sz[i];
        this.vx[i] = this.vy[i] = this.vz[i] = 0;
        this.fx[i] = this.hx[i]; this.fy[i] = 0; this.fz[i] = this.hz[i];
        this.settle[i] = 1; this.roll[i] = 0;
      }
    }
    for (let i = 0; i < this.n; i++) {
      this.normalizeF(i);
      this.qx[i] = this.px[i]; this.qy[i] = this.py[i]; this.qz[i] = this.pz[i];
      this.ex[i] = this.fx[i]; this.ey[i] = this.fy[i]; this.ez[i] = this.fz[i];
    }
    this.ax = this.ax || new Float32Array(this.n); this.ay = this.ay || new Float32Array(this.n); this.az = this.az || new Float32Array(this.n);
    this.ax.fill(0); this.ay.fill(0); this.az.fill(0);
  }
  normalizeF(i) {
    const l = Math.hypot(this.fx[i], this.fy[i], this.fz[i]) || 1;
    this.fx[i] /= l; this.fy[i] /= l; this.fz[i] /= l;
  }

  // 이웃 찾기용 격자(계수 정렬)
  grid() {
    const { n, px, py, pz, cell, head, order } = this;
    head.fill(0);
    for (let i = 0; i < n; i++) {
      const cx = clamp(((px[i] - OX) / CELL) | 0, 1, NX - 2), cy = clamp(((py[i] - OY) / CELL) | 0, 1, NY - 2), cz = clamp(((pz[i] - OZ) / CELL) | 0, 1, NZ - 2);
      const c = (cy * NZ + cz) * NX + cx;
      cell[i] = c; head[c]++;
    }
    let sum = 0;
    for (let c = 0; c < head.length; c++) { sum += head[c]; head[c] = sum; }
    for (let i = n - 1; i >= 0; i--) order[--head[cell[i]]] = i;
  }

  // 분리·정렬·응집. 계산량을 줄이려고 새의 절반씩 번갈아 이웃을 다시 살핀다
  rules(half, wSep, wAli, wCoh) {
    const { n, px, py, pz, vx, vy, vz, head, order, ax, ay, az, settle } = this;
    for (let i = half; i < n; i += 2) {
      if (settle[i] >= 0.98) { ax[i] = ay[i] = az[i] = 0; continue; }
      const x = px[i], y = py[i], z = pz[i];
      const gx = (x - OX) / CELL, gy = (y - OY) / CELL, gz = (z - OZ) / CELL;
      // 가까운 여덟 칸만 본다
      const x0 = clamp(Math.floor(gx - 0.5), 0, NX - 2), y0 = clamp(Math.floor(gy - 0.5), 0, NY - 2), z0 = clamp(Math.floor(gz - 0.5), 0, NZ - 2);
      let sx = 0, sy = 0, sz = 0, mx = 0, my = 0, mz = 0, cx = 0, cy = 0, cz = 0, m = 0;
      for (let b = y0; b <= y0 + 1 && m < 14; b++) for (let c = z0; c <= z0 + 1 && m < 14; c++) {
        const row = (b * NZ + c) * NX, s = head[row + x0], e = head[row + x0 + 2];
        for (let k = s; k < e; k++) {
          const j = order[k];
          if (j === i) continue;
          const dx = px[j] - x, dy = py[j] - y, dz = pz[j] - z, d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > 1.45) continue;
          if (d2 < 0.55) { const f = (0.55 - d2) / (d2 + 0.03); sx -= dx * f; sy -= dy * f; sz -= dz * f; }
          mx += vx[j]; my += vy[j]; mz += vz[j]; cx += dx; cy += dy; cz += dz;
          if (++m >= 14) break;
        }
      }
      if (m) {
        const q = 1 / m;
        ax[i] = sx * wSep + (mx * q - vx[i]) * wAli + cx * q * wCoh;
        ay[i] = sy * wSep + (my * q - vy[i]) * wAli + cy * q * wCoh;
        az[i] = sz * wSep + (mz * q - vz[i]) * wAli + cz * q * wCoh;
        const l = Math.hypot(ax[i], ay[i], az[i]);
        if (l > 34) { const s = 34 / l; ax[i] *= s; ay[i] *= s; az[i] *= s; }
      } else ax[i] = ay[i] = az[i] = 0;
    }
  }

  step() {
    const { n, px, py, pz, vx, vy, vz, fx, fy, fz, ax, ay, az, sx, sy, sz, arr, settle, roll } = this;
    this.qx.set(px); this.qy.set(py); this.qz.set(pz);
    this.ex.set(fx); this.ey.set(fy); this.ez.set(fz); (this.eroll ||= new Float32Array(n)).set(roll);
    const t = this.time, gather = this.mode === 'gather';
    this.grid();
    if (gather) this.rules(this.steps & 1, 7.5, 2.6, 1.7); else this.rules(this.steps & 1, 6, 2.2, 0.4);
    const g = [0, 0, 0], g2 = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      let Ax, Ay, Az;
      if (gather) {
        const T = arr[i] - t, pull = smooth(1.75, 1.1, T);   // 도착 전부터 제자리로 끌린다
        Ax = ax[i]; Ay = ay[i]; Az = az[i];
        if (pull < 1) {
          this.guide(i, t, g); this.guide(i, t + 0.04, g2);
          const k = 2.6, d = 2.4;
          Ax += (g[0] - px[i]) * k + ((g2[0] - g[0]) * 25 - vx[i]) * d;
          Ay += (g[1] - py[i]) * k + ((g2[1] - g[1]) * 25 - vy[i]) * d;
          Az += (g[2] - pz[i]) * k + ((g2[2] - g[2]) * 25 - vz[i]) * d;
          Ax *= 1 - pull; Ay *= 1 - pull; Az *= 1 - pull;
        } else { const s = smooth(0.25, 0.9, T) * 0.35; Ax *= s; Ay *= s; Az *= s; }
        if (pull > 0) {
          // 정해진 시각에 속도 0으로 닿는 최소 가속 유도
          const R = Math.max(T, 0.16), k6 = 6 / (R * R), k4 = 4 / R;
          Ax += pull * ((sx[i] - px[i]) * k6 - vx[i] * k4);
          Ay += pull * ((sy[i] + 0.25 * clamp(T) - py[i]) * k6 - vy[i] * k4);
          Az += pull * ((sz[i] - pz[i]) * k6 - vz[i] * k4);
        }
        const near = Math.hypot(sx[i] - px[i], sy[i] - py[i], sz[i] - pz[i]);
        const goal = T < 0.35 && near < 0.5 ? 1 : 0;
        settle[i] += (goal - settle[i]) * (goal ? 0.10 : 0.2);
      } else {
        const dt = t - this.rel[i];
        if (dt < 0) { Ax = Ay = Az = 0; vx[i] = vy[i] = vz[i] = 0; } else {
          const side = Math.sign(sx[i]) || 1, out = Math.min(1, Math.abs(sx[i]) / 6), burst = smooth(0.34, 0, dt);
          // 놀란 듯 솟구친 뒤 소용돌이치며 하늘로 흩어진다. 셋에 하나는 카메라 쪽으로 날아와 화면을 스친다
          const near = this.ang[i] < 2.1 ? 1 : 0, swirl = Math.sin(px[i] * 0.45 + pz[i] * 0.3 + t * 3.2);
          const wx = side * (3.0 + 4.6 * out) * (1 - 0.45 * near) + this.turnX[i] * 3.6 - pz[i] * 0.10, wy = 15.5 + this.turnY[i] * 4.2 + 3.4 * swirl - 2.5 * near, wz = near ? 11 + this.turnZ[i] * 3.5 : -3.5 + this.turnZ[i] * 4.6 + px[i] * 0.08;
          Ax = (wx - vx[i]) * 3.4 + ax[i] * 0.7 + this.turnX[i] * 14 * burst;
          Ay = (wy - vy[i]) * 3.0 + ay[i] * 0.7 + 24 * burst;
          Az = (wz - vz[i]) * 2.8 + az[i] * 0.7 + this.turnZ[i] * 18 * burst;
          settle[i] += (0 - settle[i]) * 0.16;
        }
      }
      vx[i] += Ax * DT; vy[i] += Ay * DT; vz[i] += Az * DT;
      const sp = Math.hypot(vx[i], vy[i], vz[i]), cap = gather ? 19 : 25;
      if (sp > cap) { const s = cap / sp; vx[i] *= s; vy[i] *= s; vz[i] *= s; }
      px[i] += vx[i] * DT; py[i] += vy[i] * DT; pz[i] += vz[i] * DT;
      // 머리 방향: 날 때는 속도를 따르고 앉으면 자리의 방향을 본다
      const fly = smooth(1.2, 5, sp) * (1 - settle[i]);
      const tx = lerp(this.hx[i], vx[i] / (sp || 1), fly), ty = lerp(0, vy[i] / (sp || 1) * 0.8, fly), tz = lerp(this.hz[i], vz[i] / (sp || 1), fly);
      const k = 0.16;
      // 옆으로 꺾는 만큼 몸을 기울인다
      const lat = (Ax * -fz[i] + Az * fx[i]) * fly;
      roll[i] += (clamp(lat * 0.035, -1.0, 1.0) - roll[i]) * 0.10;
      fx[i] += (tx - fx[i]) * k; fy[i] += (ty - fy[i]) * k; fz[i] += (tz - fz[i]) * k;
      this.normalizeF(i);
    }
    this.time += DT; this.steps++;
  }

  // 시각 t의 상태로 맞추고, 두 걸음 사이 비율을 돌려준다
  seek(mode, t) {
    if (this.mode !== mode || t < this.time - DT * 1.5) this.start(mode);
    if (this.idle) return 1;
    let guard = 0;
    while (this.time < t && guard++ < 480) this.step();
    return clamp((t - (this.time - DT)) / DT);
  }
}
