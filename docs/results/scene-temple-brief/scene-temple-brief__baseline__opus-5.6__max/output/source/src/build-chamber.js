// 보물실: 원형 벽, 내쌓기 돔, 천창, 물 위의 섬과 제단. (브라우저·node 공용)
import { L } from './layout.js';
import { Mesher, mix, spline, smooth, TAU } from './geo.js';
import { noise3, rng } from './math.js';

const C = L.ch,
  I = L.isl,
  FY = L.floorY; // C: 방 중심, I: 섬(제단) 중심
export const ISLAND = [
  [4.35, 0.17],
  [3.5, 0.42],
  [2.7, 0.68],
  [1.9, 0.95],
]; // [반지름, 윗면 높이]
export const ALTAR = { r: 0.82, y: 1.5 }; // 받침 윗면 높이(바닥 기준)
export const CAUSEWAY = { w: 1.18, y: 0.085 };

/** 보물 더미 높이(바닥 기준, m). 꼭대기에서 안식각으로 흘러내리는 원뿔들을 부드럽게 합치고, 진입로는 비워 둔다. */
const HEAPS = (() => {
  const R = rng(611),
    h = [],
    add = (a, r, top, slope = 0.56) => h.push([Math.sin(a) * r, Math.cos(a) * r, top, slope]); // a=0 이 카메라 쪽(+z)
  for (const [a, r, top] of [
    [0.62, 4.5, 0.92],
    [0.95, 3.75, 1.42],
    [1.5, 3.5, 1.62],
    [2.1, 3.5, 1.5],
    [2.75, 3.7, 1.3],
    [0.72, 2.75, 1.5],
    [0.36, 5.75, 0.44],
    [1.15, 5.3, 1.05],
  ]) {
    add(a + (R() - 0.5) * 0.08, r, top + (R() - 0.5) * 0.12);
    add(-a + (R() - 0.5) * 0.08, r + 0.1, top + 0.06 + (R() - 0.5) * 0.12);
  }
  add(0.78, 1.72, 1.34, 0.62);
  add(-0.82, 1.7, 1.4, 0.62);
  add(1.35, 1.75, 1.46, 0.6);
  add(-1.4, 1.75, 1.42, 0.6);
  add(2.3, 1.9, 1.5);
  add(-2.3, 1.9, 1.5);
  return h;
})();
const stepY = (r) => {
  let y = -0.35;
  for (const [R0, h] of ISLAND) if (r < R0) y = h;
  return y;
};
export function heapY(x, z) {
  let y = -3;
  for (const [hx, hz, top, sl] of HEAPS) {
    const d = Math.sqrt((x - hx) ** 2 + (z - hz) ** 2 + 0.05),
      v = top + 0.12 - sl * d * (1 + 0.05 * d),
      k = Math.max(0.22 - Math.abs(y - v), 0) / 0.22;
    y = Math.max(y, v) + k * k * 0.055;
  }
  const edge = Math.abs(x) + (z > 1.6 ? 0 : (1.6 - z) * 1.6) + 0.1 * noise3(x * 2, 7, z * 1.4),
    keep = smooth(0.98, 1.95, edge); // 진입로와 계단
  y = mix(-0.55, y, keep);
  return y + 0.05 * noise3(x * 2.1, 0, z * 2.1) + 0.022 * noise3(x * 5, 3, z * 5);
}
/** 더미가 실제로 드러나는 곳인지 (계단 위/물 위) */
export const heapAbove = (x, z) => heapY(x, z) - Math.max(stepY(Math.hypot(x, z)), -0.03);

export function buildChamber() {
  const R = rng(9021),
    wall = new Mesher(),
    floor = new Mesher(),
    altar = new Mesher(),
    root = new Mesher(),
    panels = [],
    jit = (k) => (R() - 0.5) * 2 * k;
  // 원호 위에 블록 놓기
  const ring = (m, r, y, h, d, w, o = {}) => {
    const n = Math.max(6, Math.round((TAU * r) / w)),
      off = R() * TAU,
      inward = o.out ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const a = off + (i / n) * TAU,
        sa = Math.sin(a),
        ca = Math.cos(a),
        bw = (TAU * r) / n;
      if (o.test && !o.test(a, bw / r)) continue;
      const rr = r + inward * (d / 2) + jit(o.jr ?? 0.015),
        cz = o.cz ?? C.z;
      // 기저: x=접선, y=위, z=안쪽(중심 방향)
      const inn = [-sa * inward, 0, -ca * inward],
        tan = [inn[2], 0, -inn[0]];
      m.block(C.x + sa * rr, y + h / 2, cz + ca * rr, bw * (1 + (d / r) * 0.5 * inward), h, d, {
        basis: [tan, [0, 1, 0], inn],
        front: o.front ?? [0, 0, 1],
        rnd: R(),
        seg: 0.6,
        fine: false,
        r: 0.05,
        chip: 0.1,
        amp: 0.02,
        roll: jit(0.006),
        pitch: jit(0.008),
        skip: 16,
        ...o,
      });
    }
  };
  const ang = (a) => {
    a = ((a % TAU) + TAU) % TAU;
    return a > Math.PI ? a - TAU : a;
  };
  const doorA = (L.doorW + 0.62) / C.r;
  const openDoor = (y) => (a, w) => y > L.doorH + 0.1 || Math.abs(ang(a)) > doorA + w * 0.38;
  const NP = 12;
  const courses = 10,
    ch = C.wallH / courses;
  for (let k = 0; k < courses; k++) ring(wall, C.r + (k === 0 ? -0.12 : 0), FY + k * ch, ch, 0.5, 1.05, { test: openDoor(k * ch) });
  // 벽기둥과 기둥머리
  for (let i = 0; i < NP; i++) {
    const a = ((i + 0.5) / NP) * TAU,
      sa = Math.sin(a),
      ca = Math.cos(a),
      inn = [-sa, 0, -ca],
      tan = [inn[2], 0, -inn[0]],
      B = [tan, [0, 1, 0], inn];
    const put = (y, h, w, d) =>
      wall.block(C.x + sa * (C.r - d / 2 + 0.1), FY + y + h / 2, C.z + ca * (C.r - d / 2 + 0.1), w, h, d, {
        basis: B,
        front: [0, 0, 1],
        rnd: R(),
        r: 0.055,
        seg: 0.5,
        fine: false,
        chip: 0.1,
        skip: 16,
        roll: jit(0.01),
      });
    put(0, 0.5, 1.15, 0.85);
    for (let k = 0; k < 7; k++) put(0.5 + k * 0.6, 0.6, 0.86, 0.62);
    put(4.7, 0.28, 1.1, 0.8);
    put(4.98, 0.3, 1.35, 1.0);
    if (i !== 0 && i !== NP - 1) void 0;
    const b = ((i + 1) / NP) * TAU;
    if (Math.abs(ang(b)) > 0.3)
      panels.push({ c: b, y: FY + 2.35, w: 1.9, h: 2.25, k: i }, { c: b, y: FY + 4.0, w: 2.9, h: 0.72, band: true, k: i });
  }
  ring(wall, C.r - 0.2, FY + C.wallH, 0.34, 0.8, 1.2, {});
  // 내쌓기 돔
  const N = 12,
    y0 = C.wallH + 0.34,
    hh = (C.top - y0) / N;
  const rad = (k) => C.oculus + (C.r - 0.35 - C.oculus) * Math.pow(1 - Math.pow(k / N, 1.75), 0.62);
  for (let k = 0; k < N; k++)
    ring(wall, rad(k + 0.85), FY + y0 + k * hh, hh, Math.max(0.75, rad(k) - rad(k + 0.85) + 0.35), 1.1, {
      r: 0.06,
      front: [0, -0.5, 0.85],
      skip: 0,
      seg: 0.8,
    });
  for (let k = 0; k < 3; k++) ring(wall, C.oculus + 0.02 * k, FY + C.top + k * 0.42, 0.42, 0.7, 0.9, { r: 0.06, skip: 0 });

  // 바닥: 바깥 고리, 진입로, 섬
  for (let r = 7.6, k = 0; k < 3; k++, r += 0.85)
    ring(floor, r, FY - 0.14, 0.21, 0.85, 1.15, { front: [0, 1, 0], skip: 4, seg: 0.34, r: 0.04, jr: 0.0, amp: 0.016 });
  for (let z = C.z + C.r + 0.3; z > I.z + ISLAND[0][0] - 0.2; z -= 0.86)
    for (const e of [-1, 1])
      floor.block((e * CAUSEWAY.w) / 2 + jit(0.01), FY + CAUSEWAY.y - 0.3 + jit(0.01), z - 0.43, CAUSEWAY.w, 0.6, 0.86, {
        front: [0, 1, 0],
        skip: 4,
        rnd: R(),
        r: 0.045,
        seg: 0.2,
        chip: 0.1,
        amp: 0.016,
        pitch: jit(0.008),
        roll: jit(0.008),
      });
  let yb = -0.45;
  for (const [r, h] of ISLAND) {
    ring(floor, r, FY + yb, h - yb, 1.05, 0.95, {
      out: true,
      cz: I.z,
      front: [0, 0.7, 0.7],
      skip: 4,
      seg: 0.26,
      fine: true,
      r: 0.05,
      chip: 0.12,
      jr: 0.012,
    });
    yb = h - 0.3;
  }
  // 제단 받침
  altar.block(I.x, FY + 0.95 + 0.08, I.z, 1.9, 0.16, 1.5, { rnd: 0.4, r: 0.05, seg: 0.2, chip: 0.1 });
  altar.block(I.x, FY + 0.95 + 0.28, I.z, 1.5, 0.28, 1.1, { rnd: 0.6, r: 0.03, seg: 0.2, chip: 0.06 });
  altar.block(I.x, FY + 0.95 + 0.485, I.z, 1.86, 0.13, 1.42, { rnd: 0.2, r: 0.04, seg: 0.2, chip: 0.08 });
  altar.block(I.x, FY + 1.5 + 0.8, I.z - 0.62, 0.9, 1.7, 0.3, { rnd: 0.5, r: 0.05, seg: 0.25, chip: 0.1 });
  panels.push({ flat: [I.x, FY + 0.95 + 0.285, I.z + 0.552], w: 1.44, h: 0.24, band: true, k: 1 });

  // 천창에서 늘어진 뿌리
  for (let i = 0; i < 46; i++) {
    const a = R() * TAU,
      big = R() < 0.3;
    let x = C.x + Math.sin(a) * (C.oculus - 0.02),
      z = C.z + Math.cos(a) * (C.oculus - 0.02),
      y = FY + C.top + 0.5;
    const pts = [],
      n = 8,
      len = big ? 2.2 + R() * 2.6 : 0.6 + R() * 1.9,
      r0 = big ? 0.045 : 0.016;
    let h = R() * 6;
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      pts.push([x, y, z, r0 * (1 - 0.85 * t)]);
      h += jit(1);
      x += Math.cos(h) * 0.06 - Math.sin(a) * 0.02 * (1 - t);
      z += Math.sin(h) * 0.06 - Math.cos(a) * 0.02 * (1 - t);
      y -= (len + 0.5) / n;
    }
    root.tube(spline(pts, 4), { sides: big ? 7 : 5, rnd: R(), lump: 0.2, uvU: 0.25, uvV: 0.9 });
  }
  // 돔을 타고 내려온 뿌리
  for (let i = 0; i < 16; i++) {
    let a = R() * TAU;
    const pts = [],
      n = 12,
      end = 0.25 + R() * 0.55;
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        kk = N * (1 - t * (1 - end * 0.2)) * (1 - t * end),
        r = rad(Math.max(0, kk - 0.2)) - 0.06;
      pts.push([C.x + Math.sin(a) * r, FY + y0 + kk * hh - 0.05, C.z + Math.cos(a) * r, mix(0.1, 0.02, t) * (0.7 + R() * 0.5)]);
      a += jit(0.07);
    }
    root.tube(spline(pts, 5), { sides: 8, rnd: R(), lump: 0.25, lobes: 2, uvU: 0.75, uvV: 0.9 });
  }
  return { wall: wall.geometry(), floor: floor.geometry(), altar: altar.geometry(), root: root.geometry({ uv: true }), panels };
}

/** 금화 더미의 바탕면 */
export function buildHeap() {
  const m = new Mesher(),
    n = 150,
    S = 7.2;
  m.sheet(
    n,
    n,
    (u, v) => {
      const x = (u - 0.5) * 2 * S,
        z = (v - 0.5) * 2 * S;
      return [I.x + x, FY + Math.max(heapY(x, z), -0.5), I.z + z];
    },
    (u, v, p) => {
      const x = p[0] - I.x,
        z = p[2] - I.z;
      return [smooth(-0.02, 0.2, heapAbove(x, z)) * 0.6 + 0.4, 0.5, 0.5, 0];
    },
    true,
  );
  return m.geometry({ uv: true });
}
