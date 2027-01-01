// 목구멍 계단 + 내쌓기 아치 회랑 + 석문틀의 돌 쌓기. (브라우저·node 공용)
import { L } from './layout.js';
import { Mesher, mix, noise3, spline, smooth } from './geo.js';
import { rng } from './math.js';

const FY = L.floorY,
  W = L.halfW;

/** 한 줄(course)을 길이 방향으로 블록 쌓기. len 축을 [a,b] 로 채운다. */
function course(m, R, a, b, size, put) {
  let t = a;
  const dir = Math.sign(b - a) || 1,
    total = Math.abs(b - a);
  let left = total;
  while (left > 1e-3) {
    let w = size * (0.72 + R() * 0.56);
    if (left - w < size * 0.45) w = left;
    put(t + dir * w * 0.5, w);
    t += dir * w;
    left -= w;
  }
}

export function buildCorridor() {
  const R = rng(4127),
    wall = new Mesher(),
    floor = new Mesher(),
    root = new Mesher();
  const panels = []; // {p:[x,y,z], s:±1|0, w,h, win:[u,v,du,dv]}
  const z0 = L.corrZ0,
    z1 = L.corrZ1,
    PW = 0.38,
    NW = 0.64,
    rnd = () => R(),
    jit = (k) => (R() - 0.5) * 2 * k;

  for (const s of [-1, 1]) {
    const front = [-s, 0, 0],
      skip = s < 0 ? 1 : 2; // 벽 뒤쪽 면 생략
    const blk = (x, y, zc, d, h, w, o = {}) =>
      wall.block(s * (x + d / 2) + jit(0.006), y + h / 2, zc, d, h, w, {
        front,
        skip,
        rnd: rnd(),
        r: 0.032,
        roll: jit(0.006),
        yaw: jit(0.008),
        amp: 0.014,
        ...o,
      });
    const nearN = (z) => L.nicheZ.some((n) => Math.abs(z - n) < NW),
      nearP = (z) => L.torchZ.some((n) => Math.abs(z - n) < PW);
    // 구간 경계
    const cuts = [z0, z1];
    for (const n of L.nicheZ) cuts.push(n - NW, n + NW);
    for (const p of L.torchZ) cuts.push(p - PW, p + PW);
    cuts.sort((a, b) => b - a);
    for (let i = 0; i < cuts.length - 1; i++) {
      const a = cuts[i],
        b = cuts[i + 1],
        mid = (a + b) / 2,
        len = a - b;
      if (len < 0.02) continue;
      if (nearN(mid)) {
        // 수호상 벽감: 받침 + 뒷벽 + 옆벽
        blk(W - 0.05, FY, mid, 0.95, 0.3, len, { r: 0.045, seg: 0.25 });
        for (let y = 0.3, k = 0; k < 5; k++, y += 0.5) {
          const cut = mix(-0.2, 0.2, R());
          blk(W + 0.78, FY + y, mid + (cut + len / 2) / 2, 0.3, 0.48, len / 2 - cut, { seg: 0.5, fine: false });
          blk(W + 0.78, FY + y, mid + (cut - len / 2) / 2, 0.3, 0.48, len / 2 + cut, { seg: 0.5, fine: false });
        }
        for (const e of [-1, 1])
          for (let y = 0.38, k = 0; k < 4; k++, y += 0.6)
            wall.block(s * (W + 0.4), FY + y + 0.3, mid + e * (len / 2 + 0.1), 0.86, 0.6, 0.2, {
              front: [0, 0, -e],
              rnd: rnd(),
              seg: 0.45,
              fine: false,
            });
        wall.block(s * (W + 0.35), FY + 2.86, mid, 0.95, 0.22, len + 0.3, { front: [0, -1, 0], rnd: rnd(), seg: 0.5 });
      } else if (nearP(mid)) {
        // 횃불 벽기둥
        for (let y = 0, k = 0; k < 6; k++, y += 0.44)
          blk(W - 0.22 - (k === 0 ? 0.05 : 0), FY + y, mid, 0.62, 0.44, len + (k === 0 ? 0.08 : 0), { r: 0.04, seg: 0.22, chip: 0.07 });
        blk(W - 0.3, FY + 2.6, mid, 0.7, 0.2, len + 0.16, { r: 0.045, seg: 0.25 });
      } else {
        course(wall, R, a, b, 0.7, (z, w) => blk(W - 0.07, FY, z, 0.5, 0.42, w));
        // 부조판 둘레
        const fr = 0.055;
        panels.push({ p: [s * (W + 0.02), FY + 0.42 + 0.815, mid], s, w: len - fr * 2, h: 1.63 - fr * 2, k: panels.length });
        for (const [yy, hh] of [
          [0.42, fr],
          [2.05 - fr, fr],
        ])
          blk(W - 0.012, FY + yy, mid, 0.3, hh, len, { r: 0.014, seg: 0.3, chip: 0.02, amp: 0.006 });
        for (const e of [-1, 1])
          blk(W - 0.012, FY + 0.42 + fr, mid + e * (len / 2 - fr / 2), 0.3, 1.63 - fr * 2, fr, {
            r: 0.014,
            seg: 0.3,
            chip: 0.02,
            amp: 0.006,
          });
        panels.push({ p: [s * (W + 0.0), FY + 2.05 + 0.27, mid], s, w: len, h: 0.54, band: true, k: panels.length });
        blk(W - 0.02, FY + 2.59, mid, 0.5, 0.21, len, { seg: 0.35 });
      }
    }
    // 처마돌림
    course(wall, R, z0, z1, 0.85, (z, w) => blk(W - 0.17, FY + 2.8, z, 0.7, 0.2, w, { r: 0.04 }));
    // 내쌓기 천장
    const N = 5,
      H = 0.36;
    for (let k = 0; k < N; k++) {
      const x = W - 0.14 - 0.235 * (k + 0.55),
        y = FY + 3.0 + k * H;
      course(wall, R, z0, z1, 0.8, (z, w) => blk(x, y, z, 0.66, H, w, { r: 0.045, seg: 0.5, chip: 0.08, yaw: jit(0.014), fine: k < 2 }));
      for (const p of L.torchZ) blk(x - 0.15, y + 0.01, p, 0.5, H - 0.02, 0.5, { r: 0.05, seg: 0.3, chip: 0.08, fine: k < 2 });
    }
    // 목구멍 옆벽
    for (let y = FY, k = 0; k < 10; k++, y += 0.46)
      course(wall, R, -0.35, z0, 0.9, (z, w) =>
        blk(mix(1.22, 1.5, smooth(-0.6, -4.4, z)) + jit(0.02), y, z, 0.6, 0.46, w, {
          r: 0.05,
          chip: 0.1,
          amp: 0.022,
          moss: 0.25 * smooth(-4, -0.5, z),
        }),
      );
    // 회랑 첫머리 안쪽 막음벽(뒤를 향함)
    for (let y = FY + 3.0, k = 0; k < 4; k++, y += 0.46)
      wall.block(s * 1.25, y + 0.23, z0 + 0.15, 1.2, 0.46, 0.3, { rnd: rnd(), fine: false, seg: 0.6 });
  }
  const mid = (x, y, z, sx, sy, sz, o) => wall.block(x, y, z, sx, sy, sz, { rnd: rnd(), ...o });
  // 천장 덮개돌
  course(wall, R, z0 + 0.3, z1, 0.75, (z, w) => mid(jit(0.02), FY + 4.9, z, 1.3, 0.3, w, { front: [0, -1, 0], roll: jit(0.02), r: 0.05 }));
  // 목구멍 천장보
  course(wall, R, -0.3, z0 - 0.1, 0.62, (z, w) =>
    mid(jit(0.03), 2.42 + 0.17 + jit(0.03), z, 3.3, 0.4, w, {
      front: [0, -1, 0],
      roll: jit(0.02),
      r: 0.06,
      chip: 0.12,
      amp: 0.025,
      moss: 0.3,
    }),
  );
  // 석문틀
  const dz = L.slabZ,
    fz = z1 - 0.001;
  for (const s of [-1, 1])
    for (let y = 0, k = 0; k < 6; k++, y += L.doorH / 6) {
      mid(s * (L.doorW + 0.27), FY + y + L.doorH / 12, (fz + dz - 0.0) / 2 + 0.03, 0.54, L.doorH / 6, fz - dz + 0.06, {
        front: [0, 0, 1],
        r: 0.045,
        seg: 0.25,
        chip: 0.08,
      });
      mid(s * (L.doorW + 0.3), FY + y + L.doorH / 12, dz - L.slabT - 0.35, 0.6, L.doorH / 6, 0.7, {
        front: [-s, 0, 0],
        r: 0.045,
        seg: 0.3,
      });
      mid(s * (L.doorW + 0.34), FY + y + L.doorH / 12, dz - L.slabT / 2, 0.5, L.doorH / 6, L.slabT, { front: [-s, 0, 0], fine: false });
    }
  const ly = FY + L.doorH; // 상인방
  mid(0, ly + 0.2, (fz + dz) / 2 + 0.06, 3.1, 0.4, fz - dz + 0.12, { front: [0, 0, 1], r: 0.06, seg: 0.25, chip: 0.1 });
  mid(0, ly + 0.25, dz - L.slabT - 0.35, 3.1, 0.5, 0.7, { front: [0, -1, 0], r: 0.06, seg: 0.3 });
  for (let k = 0; k < 4; k++)
    for (const e of [-1, 1])
      mid(e * 0.78, ly + 0.4 + 0.24 + k * 0.48, (fz + dz) / 2 - 0.02, 1.56, 0.48, fz - dz, { front: [0, 0, 1], fine: false, seg: 0.4 });
  panels.push(
    { p: [0, ly + 0.4 + 0.5, fz + 0.045], s: 0, w: 0.92, h: 0.98, k: 2 },
    { p: [-0.86, ly + 0.62, fz + 0.045], s: 0, w: 0.72, h: 0.4, band: true, k: 1 },
    { p: [0.86, ly + 0.62, fz + 0.045], s: 0, w: 0.72, h: 0.4, band: true, k: 2 },
  );

  // 바닥 판석: 높이와 기울기가 조금씩 달라 낮은 곳에 물이 고인다
  const slab = (x, z, w, d, wet, o = {}) =>
    floor.block(x, FY - 0.11 + wet + jit(0.016), z, w, 0.22, d, {
      front: [0, 1, 0],
      skip: 4,
      rnd: rnd(),
      r: 0.032,
      seg: 0.16,
      amp: 0.02,
      chip: 0.06,
      pitch: jit(0.016),
      roll: jit(0.016),
      ...o,
    });
  const cols = [-1.56, -0.56, 0.48, 1.56];
  for (let c = 0; c < 3; c++)
    course(floor, R, z0, z1 - 0.1, 0.92, (z, w) =>
      slab((cols[c] + cols[c + 1]) / 2, z, cols[c + 1] - cols[c], w, 0.006 + 0.018 * noise3(c * 1.7, 0, z * 0.42)),
    );
  course(floor, R, z1 - 0.1, -26.75, 0.75, (z, w) => {
    for (const e of [-1, 1]) slab(e * 0.6, z, 1.2, w, 0.012);
  });
  // 계단
  const ns = 9,
    run = (L.stairZ0 - L.stairZ1) / ns;
  for (let i = 0; i < ns; i++) {
    const z = L.stairZ0 - run * (i + 0.5),
      top = -((i + 1) * -FY) / (ns + 0),
      cut = jit(0.5);
    for (const e of [-1, 1]) {
      const a = e < 0 ? -1.62 : cut,
        b = e < 0 ? cut : 1.62;
      floor.block((a + b) / 2, top - 0.2 + (i === ns - 1 ? 0.0 : 0), z - 0.03, b - a, 0.4, run + 0.1, {
        front: [0, 0.8, 0.6],
        skip: 4 | 16,
        rnd: rnd(),
        r: 0.05,
        seg: 0.16,
        amp: 0.02,
        chip: 0.14,
        moss: 0.35 * smooth(-4, -1, z),
        pitch: jit(0.01),
        roll: jit(0.012),
      });
    }
  }
  course(floor, R, 1.9, L.stairZ0, 0.8, (z, w) => {
    for (const e of [-1, 1])
      floor.block(e * 0.78, -0.13 + jit(0.015), z, 1.56, 0.26, w, {
        front: [0, 1, 0],
        skip: 4,
        rnd: rnd(),
        r: 0.045,
        seg: 0.16,
        amp: 0.02,
        chip: 0.1,
        moss: 0.3,
        pitch: jit(0.014),
        roll: jit(0.014),
      });
  });
  // 떨어진 돌조각
  for (let i = 0; i < 70; i++) {
    const s = R() < 0.5 ? -1 : 1,
      z = mix(-5.2, -24.6, R()),
      q = 0.03 + R() * R() * 0.13;
    floor.block(s * mix(0.95, 1.42, Math.sqrt(R())), FY + q * 0.25, z, q * (1 + R()), q * (0.7 + R() * 0.5), q * (1 + R()), {
      rnd: rnd(),
      r: q * 0.3,
      seg: 1,
      fine: false,
      chip: 0.3 * q,
      amp: q * 0.16,
      yaw: R() * 6,
      pitch: jit(0.5),
      roll: jit(0.5),
    });
  }

  // 벽을 뚫고 내려온 뿌리
  const roots = (x, y, z, dx, dz, len, r, k = 7) => {
    const pts = [];
    let px = x,
      py = y,
      pz = z,
      a = R() * 6;
    for (let i = 0; i <= k; i++) {
      const t = i / k;
      pts.push([px, py, pz, r * (1 - t * 0.86)]);
      a += jit(1.2);
      px += dx / k + Math.cos(a) * 0.045;
      pz += dz / k + Math.sin(a) * 0.06;
      py -= (len / k) * (0.7 + R() * 0.6);
    }
    root.tube(spline(pts, 4), { sides: r > 0.03 ? 7 : 5, rnd: rnd(), lump: 0.22, uvU: Math.max(1, Math.round(r * 24)) * 0.25, uvV: 0.9 });
  };
  for (let i = 0; i < 26; i++) {
    const s = R() < 0.5 ? -1 : 1,
      z = mix(-0.2, -4.6, R());
    roots(s * mix(0.9, 1.3, R()), 2.45, z, s * 0.18, jit(0.3), 0.5 + R() * 2.4, 0.012 + R() * R() * 0.045);
  }
  for (let i = 0; i < 34; i++) {
    const z = mix(-5.5, -24, R()),
      s = R() < 0.5 ? -1 : 1,
      k = Math.floor(R() * 4);
    roots(s * (W - 0.2 - 0.235 * k - 0.05), FY + 3.05 + k * 0.36, z, -s * 0.06, jit(0.25), 0.35 + R() * 1.25, 0.006 + R() * R() * 0.02, 6);
  }
  for (const [s, z] of [
    [1, -5.9],
    [-1, -11.35],
    [1, -16.3],
    [-1, -20.9],
  ])
    for (let j = 0; j < 5; j++) {
      const pts = [];
      let zz = z + jit(0.5),
        y = FY + 3.4;
      const sgn = R() < 0.5 ? -1 : 1;
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        pts.push([s * (W - mix(0.34, 0.02, smooth(0, 0.28, t)) - 0.02 - R() * 0.03), y, zz, mix(0.05, 0.012, t) * (0.6 + R() * 0.6)]);
        y -= 0.36 + R() * 0.07;
        zz += sgn * 0.07 * (1 + t * 2) * R() + jit(0.06);
      }
      root.tube(spline(pts, 5), { sides: 7, rnd: rnd(), lump: 0.25, uvU: 0.5, uvV: 0.9 });
    }

  return { wall: wall.geometry(), floor: floor.geometry(), root: root.geometry({ uv: true }), panels };
}

/** 석문 판 (아랫변이 y=0) */
export function buildSlab() {
  const m = new Mesher(),
    h = 3.1;
  m.block(0, h / 2, 0, L.doorW * 2 - 0.05, h, L.slabT - 0.06, { front: null, rnd: 0.37, r: 0.055, seg: 0.14, amp: 0.02, chip: 0.16 });
  return m.geometry();
}
