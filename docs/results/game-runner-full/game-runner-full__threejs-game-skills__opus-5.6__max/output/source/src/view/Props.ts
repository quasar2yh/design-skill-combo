import * as THREE from 'three';
import { createRng, range } from '../sim/rng';
import { mixRgb, ramp, rgb, type Ring, type Vec3 } from './MeshBuilder';
import { fbm3 } from './noise';
import {
  BARK_DARK, BARK_OLD, BARK_PALE, BARK_WARM, GLOW, MOSS, PAPER, PropBuilder, SOLID, STONE, STONE_DARK, STONE_FX, STRAW, WOOD, curve, limb,
} from './PropBuilder';

/**
 * 숲을 이루는 조각들. 모두 같은 재질을 쓰고 정점 색으로만 구분해 인스턴싱 한 번에 그린다.
 */

/** 붉은 소나무. 굽은 줄기에 구름처럼 납작한 솔잎 층 */
export function buildPine(seed: number, detail: 'near' | 'far'): THREE.BufferGeometry {
  const rng = createRng(seed);
  const b = new PropBuilder();
  const near = detail === 'near';
  const height = range(rng, 8.6, 11.5);
  const sway = range(rng, 0.5, 1.15);
  const phase = rng() * 6;
  const trunkAt = (t: number): Vec3 => [
    Math.sin(t * 3.6 + phase) * sway * t - Math.sin(phase) * sway * t * 0.5,
    t * height,
    Math.cos(t * 2.9 + phase) * sway * 0.7 * t,
  ];
  const rings = near ? 11 : 6;
  limb(
    b,
    curve(rings, trunkAt),
    Array.from({ length: rings }, (_, i) => {
      const t = i / (rings - 1);
      return 0.3 * (1 - t * 0.78) + 0.16 * Math.exp(-t * 14);
    }),
    near ? 9 : 5,
    (t) => mixRgb(BARK_DARK, BARK_WARM, ramp(0.1, 0.55, t)),
    0.35,
    seed,
  );
  const layers = near ? 8 : 5;
  for (let i = 0; i < layers; i += 1) {
    const t = 0.46 + (i / (layers - 1)) * 0.54;
    const from = trunkAt(t);
    const angle = i * 2.4 + rng() * 0.8;
    const reach = i === layers - 1 ? 0.2 : (1.15 - t * 0.55) * range(rng, 2.1, 3.3);
    const tip: Vec3 = [from[0] + Math.cos(angle) * reach, from[1] + range(rng, 0.2, 0.7), from[2] + Math.sin(angle) * reach];
    if (reach > 0.5) {
      limb(
        b,
        curve(4, (k) => [from[0] + (tip[0] - from[0]) * k, from[1] + (tip[1] - from[1]) * k * k + Math.sin(k * 3) * 0.14, from[2] + (tip[2] - from[2]) * k]),
        [0.1, 0.075, 0.05, 0.02],
        near ? 5 : 3,
        () => BARK_WARM,
      );
    }
    const wide = range(rng, 1.0, 1.55) * (1.1 - t * 0.25);
    b.leaves(rng, {
      center: [tip[0], tip[1] + 0.2, tip[2]],
      radius: [wide, 0.36, wide * 0.9],
      count: near ? 24 : 9,
      size: near ? 1.15 : 2.0,
      kind: 'needle',
      lift: 0.7,
      tint: 0.05,
    });
  }
  return b.finish();
}

/** 자작나무. 흰 줄기가 달빛을 받아 속도의 기준이 된다. */
export function buildBirch(seed: number, detail: 'near' | 'far'): THREE.BufferGeometry {
  const rng = createRng(seed);
  const b = new PropBuilder();
  const near = detail === 'near';
  const height = range(rng, 10.5, 13.5);
  const lean = range(rng, -0.7, 0.7);
  const phase = rng() * 6;
  const trunkAt = (t: number): Vec3 => [lean * t * t + Math.sin(t * 4 + phase) * 0.16 * t, t * height, Math.cos(t * 3 + phase) * 0.2 * t];
  const rings = near ? 10 : 5;
  limb(
    b,
    curve(rings, trunkAt),
    Array.from({ length: rings }, (_, i) => {
      const t = i / (rings - 1);
      return 0.17 * (1 - t * 0.75) + 0.07 * Math.exp(-t * 26);
    }),
    near ? 8 : 5,
    (t) => mixRgb(mixRgb(BARK_DARK, BARK_PALE, 0.75), BARK_PALE, ramp(0, 0.12, t)),
    0.12,
    seed,
  );
  const branches = near ? 8 : 4;
  for (let i = 0; i < branches; i += 1) {
    const t = 0.42 + (i / branches) * 0.55;
    const from = trunkAt(t);
    const angle = i * 2.4 + rng();
    const reach = range(rng, 1.0, 2.1) * (1.25 - t * 0.6);
    const tip: Vec3 = [from[0] + Math.cos(angle) * reach, from[1] + reach * 0.75, from[2] + Math.sin(angle) * reach];
    limb(b, curve(3, (k) => [from[0] + (tip[0] - from[0]) * k, from[1] + (tip[1] - from[1]) * k, from[2] + (tip[2] - from[2]) * k]), [0.05, 0.03, 0.012], near ? 4 : 3, () => mixRgb(BARK_PALE, BARK_DARK, 0.45));
    b.leaves(rng, {
      center: tip,
      radius: [range(rng, 0.7, 1.1), range(rng, 0.7, 1.0), range(rng, 0.7, 1.1)],
      count: near ? 17 : 7,
      size: near ? 0.95 : 1.7,
      kind: 'broad',
      tint: 0.12,
    });
  }
  return b.finish();
}

/** 금줄을 두른 당산나무. 굵은 뿌리와 이끼 */
export function buildOldTree(seed: number): THREE.BufferGeometry {
  const rng = createRng(seed);
  const b = new PropBuilder();
  const height = 6.4;
  const phase = rng() * 6;
  const at = (t: number): Vec3 => [Math.sin(t * 2.4 + phase) * 0.5 * t, t * height, Math.cos(t * 2 + phase) * 0.45 * t];
  const count = 13;
  const roots = 6;
  const rings: Ring[] = Array.from({ length: count }, (_, i) => {
    const t = Math.pow(i / (count - 1), 1.35);
    const r = 0.86 * (1 - t * 0.35) + 0.12 * Math.sin(t * 9 + phase);
    return { p: at(t), rx: r, ry: r };
  });
  b.loft(rings, {
    segments: 20,
    right: [0.95, 0.05, 0.3],
    radius: (angle, ring) => {
      const y = rings[ring].p[1];
      const flare = Math.exp(-y * 1.6);
      const lobe = Math.pow(Math.max(0, 0.5 + 0.5 * Math.cos(angle * roots + phase)), 2.2);
      const furrow = 0.07 * Math.cos(angle * 11 + ring * 0.4) + 0.12 * fbm3(Math.cos(angle) * 2, y * 0.7, Math.sin(angle) * 2);
      return 1 + flare * (0.18 + lobe * 1.5) + furrow;
    },
    color: (angle, _ring, _t, p) => {
      const mossy = ramp(-0.15, 0.4, fbm3(p[0] * 1.2 + seed, p[1] * 0.9, p[2] * 1.2)) * ramp(3.6, 0.2, p[1]);
      const groove = 0.75 + 0.25 * Math.cos(angle * 11);
      const bark = mixRgb(BARK_DARK, BARK_OLD, groove);
      return mixRgb(bark, MOSS, mossy * 0.85);
    },
  });
  // 위로 갈라지는 큰 가지
  const top = at(1);
  for (let i = 0; i < 4; i += 1) {
    const angle = i * 1.57 + rng() * 0.7;
    const reach = range(rng, 2.6, 4.2);
    const rise = range(rng, 2.0, 3.8);
    const tip: Vec3 = [top[0] + Math.cos(angle) * reach, top[1] + rise, top[2] + Math.sin(angle) * reach];
    limb(
      b,
      curve(5, (k) => [
        top[0] + (tip[0] - top[0]) * k + Math.sin(k * 5 + i) * 0.18,
        top[1] - 0.4 + (rise + 0.4) * Math.pow(k, 0.8),
        top[2] + (tip[2] - top[2]) * k,
      ]),
      [0.42, 0.32, 0.22, 0.13, 0.05],
      7,
      () => BARK_OLD,
      0.3,
      seed + i,
    );
    b.leaves(rng, { center: tip, radius: [1.9, 1.35, 1.9], count: 34, size: 1.5, kind: 'broad' });
  }
  b.leaves(rng, { center: [top[0], top[1] + 3.6, top[2]], radius: [2.4, 1.5, 2.4], count: 34, size: 1.6, kind: 'broad' });

  // 금줄: 짚으로 꼰 새끼줄과 흰 종이
  const ropeY = 1.75;
  const c = at(ropeY / height);
  const ropeRadius = 1.02;
  const rope: Ring[] = Array.from({ length: 25 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return { p: [c[0] + Math.cos(a) * ropeRadius, ropeY + Math.sin(a * 2) * 0.05, c[2] + Math.sin(a) * ropeRadius] as Vec3, rx: 0.055, ry: 0.055 };
  });
  b.loft(rope, { segments: 5, right: [0, 1, 0], radius: (angle, ring) => 1 + 0.25 * Math.sin(angle * 2 + ring * 2.2), color: (_a, ring) => mixRgb(STRAW, BARK_DARK, ring % 2 ? 0.25 : 0) });
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * Math.PI * 2 + 0.2;
    const x = c[0] + Math.cos(a) * (ropeRadius + 0.06);
    const z = c[2] + Math.sin(a) * (ropeRadius + 0.06);
    const tx = -Math.sin(a) * 0.07;
    const tz = Math.cos(a) * 0.07;
    // 지그재그로 접은 종이 한 장
    let left = b.vertex([x - tx, ropeY, z - tz], PAPER, SOLID, 0.15);
    let right = b.vertex([x + tx, ropeY, z + tz], PAPER, SOLID, 0.15);
    for (let k = 1; k <= 3; k += 1) {
      const shift = (k % 2 ? 1 : -1) * 0.55;
      const y = ropeY - k * 0.13;
      const l = b.vertex([x + tx * (shift - 1), y, z + tz * (shift - 1)], PAPER, SOLID, 0.15);
      const r = b.vertex([x + tx * (shift + 1), y, z + tz * (shift + 1)], PAPER, SOLID, 0.15);
      b.indices.push(left, l, right, right, l, r);
      left = l;
      right = r;
    }
  }
  return b.finish();
}

export function buildShrub(seed: number): THREE.BufferGeometry {
  const rng = createRng(seed);
  const b = new PropBuilder();
  for (let i = 0; i < 3; i += 1) {
    b.leaves(rng, {
      center: [range(rng, -0.55, 0.55), range(rng, 0.35, 0.65), range(rng, -0.45, 0.45)],
      radius: [range(rng, 0.45, 0.7), range(rng, 0.35, 0.5), range(rng, 0.45, 0.7)],
      count: 13,
      size: 0.72,
      kind: 'broad',
      tint: -0.02,
    });
  }
  return b.finish();
}

export function buildFern(seed: number): THREE.BufferGeometry {
  const rng = createRng(seed);
  const b = new PropBuilder();
  const fronds = 8;
  for (let i = 0; i < fronds; i += 1) {
    const angle = (i / fronds) * Math.PI * 2 + rng() * 0.5;
    const reach = range(rng, 0.55, 0.9);
    const before = b.vertexCount;
    b.blade({
      base: [0, 0.02, 0],
      reach: [Math.cos(angle) * reach, range(rng, 0.55, 0.85), Math.sin(angle) * reach],
      width: 0.3,
      droop: range(rng, 0.35, 0.55),
      segments: 8,
      baseColor: rgb('#17302b'),
      tipColor: rgb('#5d8b80'),
      serrate: 0.55,
    });
    for (let k = before; k < b.vertexCount; k += 1) b.extras[k] = b.positions[k * 3 + 1] * 0.6;
  }
  return b.finish();
}

export function buildGrass(seed: number, flowers: boolean): THREE.BufferGeometry {
  const rng = createRng(seed);
  const b = new PropBuilder();
  const blades = 9;
  for (let i = 0; i < blades; i += 1) {
    const angle = rng() * Math.PI * 2;
    const spread = range(rng, 0.04, 0.2);
    const height = range(rng, 0.2, 0.42);
    const before = b.vertexCount;
    b.blade({
      base: [Math.cos(angle) * spread * 0.7, 0, Math.sin(angle) * spread * 0.7],
      reach: [Math.cos(angle) * (spread + 0.1), height, Math.sin(angle) * (spread + 0.1)],
      width: 0.045,
      droop: height * 0.22,
      segments: 3,
      baseColor: rgb('#142a26'),
      tipColor: mixRgb(rgb('#4f7f74'), rgb('#9fc0c4'), rng() * 0.7),
    });
    for (let k = before; k < b.vertexCount; k += 1) b.extras[k] = b.positions[k * 3 + 1] * 1.6;
  }
  if (flowers) {
    for (let i = 0; i < 3; i += 1) {
      const x = range(rng, -0.16, 0.16);
      const z = range(rng, -0.16, 0.16);
      const y = range(rng, 0.3, 0.46);
      const center = b.vertex([x, y, z], rgb('#ffffff'), SOLID, y * 1.6);
      const petals: number[] = [];
      for (let k = 0; k < 10; k += 1) {
        const a = (k / 10) * Math.PI * 2;
        const r = k % 2 ? 0.022 : 0.058;
        petals.push(b.vertex([x + Math.cos(a) * r, y + 0.012, z + Math.sin(a) * r], rgb('#b9d2ff'), SOLID, y * 1.6));
      }
      for (let k = 0; k < 10; k += 1) b.indices.push(center, petals[(k + 1) % 10], petals[k]);
    }
  }
  return b.finish();
}

/** 바닥에 흩어진 이끼 낀 돌 */
export function buildStone(seed: number): THREE.BufferGeometry {
  const b = new PropBuilder();
  b.blob({
    center: [0, 0.16, 0],
    size: [0.5, 0.36, 0.42],
    detail: 1,
    noise: 0.55,
    seed,
    floor: -0.45,
    color: (n, p) => mixRgb(mixRgb(STONE_DARK, STONE, ramp(-0.4, 0.7, n[1])), MOSS, ramp(0.35, 0.85, n[1] + p[0] * 0.4) * 0.6),
    extra: STONE_FX,
  });
  return b.finish({ facet: true });
}

export function buildMushrooms(seed: number): THREE.BufferGeometry {
  const rng = createRng(seed);
  const b = new PropBuilder();
  for (let i = 0; i < 5; i += 1) {
    const angle = i * 1.9 + rng();
    const d = i === 0 ? 0 : range(rng, 0.1, 0.26);
    const h = i === 0 ? 0.3 : range(rng, 0.1, 0.2);
    const x = Math.cos(angle) * d;
    const z = Math.sin(angle) * d;
    const r = h * 0.55;
    const stem = rgb('#8fa6c4');
    b.loft(
      [
        { p: [x, 0, z], rx: r * 0.26, ry: r * 0.26 },
        { p: [x, h * 0.8, z], rx: r * 0.2, ry: r * 0.2 },
      ],
      { segments: 5, right: [1, 0, 0], color: () => stem, extra: () => -0.12 },
    );
    b.loft(
      [
        { p: [x, h * 0.74, z], rx: r * 0.25, ry: r * 0.25 },
        { p: [x, h * 0.72, z], rx: r * 1.02, ry: r * 1.02 },
        { p: [x, h * 0.88, z], rx: r * 0.86, ry: r * 0.86 },
        { p: [x, h * 1.04, z], rx: r * 0.42, ry: r * 0.42 },
        { p: [x, h * 1.08, z], rx: 0.004, ry: 0.004 },
      ],
      { segments: 8, right: [1, 0, 0], color: (_a, ring) => (ring < 2 ? GLOW : rgb('#5f7fb4')), extra: (_a, ring) => (ring < 2 ? -0.85 : -0.22) },
    );
  }
  return b.finish();
}

/** 돌탑. 지나간 이들이 하나씩 올린 소원 */
export function buildCairn(seed: number): THREE.BufferGeometry {
  const rng = createRng(seed);
  const b = new PropBuilder();
  let y = 0;
  const stones = 8;
  for (let i = 0; i < stones; i += 1) {
    const k = 1 - i / stones;
    const w = 0.16 + k * 0.52;
    const h = 0.1 + k * 0.1;
    b.blob({
      center: [range(rng, -0.05, 0.05), y + h * 0.8, range(rng, -0.05, 0.05)],
      size: [w, h, w * range(rng, 0.8, 1)],
      detail: 1,
      noise: 0.35,
      seed: seed + i * 3.1,
      color: (n) => mixRgb(mixRgb(STONE_DARK, STONE, ramp(-0.3, 0.6, n[1])), MOSS, i < 3 ? ramp(0.3, 0.9, n[1]) * 0.5 : 0),
      extra: STONE_FX,
    });
    y += h * 1.55;
  }
  return b.finish({ facet: true });
}

/** 솟대. 하늘과 숲을 잇는 새 */
export function buildSotdae(): THREE.BufferGeometry {
  const b = new PropBuilder();
  const pole = (x: number, z: number, height: number, turn: number): void => {
    limb(b, curve(6, (t) => [x + Math.sin(t * 5) * 0.05, t * height, z]), [0.075, 0.065, 0.058, 0.052, 0.046, 0.04], 6, () => WOOD, 0.2, x);
    const m = new THREE.Matrix4().makeRotationY(turn).setPosition(x, height, z);
    const put = (p: Vec3): Vec3 => {
      const v = new THREE.Vector3(...p).applyMatrix4(m);
      return [v.x, v.y, v.z];
    };
    const body: Ring[] = [
      { p: put([0, 0.1, 0.42]), rx: 0.012, ry: 0.012 },
      { p: put([0, 0.09, 0.26]), rx: 0.075, ry: 0.05 },
      { p: put([0, 0.08, 0.06]), rx: 0.105, ry: 0.095 },
      { p: put([0, 0.1, -0.12]), rx: 0.085, ry: 0.085 },
      { p: put([0, 0.2, -0.22]), rx: 0.045, ry: 0.045 },
      { p: put([0, 0.31, -0.28]), rx: 0.052, ry: 0.052 },
      { p: put([0, 0.31, -0.36]), rx: 0.03, ry: 0.024 },
      { p: put([0, 0.29, -0.48]), rx: 0.01, ry: 0.008 },
    ];
    b.loft(body, { segments: 7, capStart: true, capEnd: true, color: (_a, ring) => (ring > 5 ? rgb('#8a8794') : WOOD) });
  };
  pole(0, 0, 3.9, 0.3);
  pole(0.55, 0.35, 3.1, -0.5);
  return b.finish();
}

/** 장승 한 쌍. 부리부리한 눈으로 길을 지킨다. */
export function buildJangseung(): THREE.BufferGeometry {
  const b = new PropBuilder();
  const figure = (x: number, height: number, hat: boolean): void => {
    const count = 11;
    const rings: Ring[] = Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      const face = ramp(0.52, 0.62, t) * ramp(1.02, 0.9, t);
      return { p: [x + Math.sin(t * 3 + x) * 0.03, t * height, 0], rx: 0.2 + face * 0.06, ry: 0.19 + face * 0.05 };
    });
    b.loft(rings, {
      segments: 10,
      capEnd: true,
      radius: (angle, ring) => 1 + fbm3(Math.cos(angle) * 2 + x, ring * 0.5, Math.sin(angle) * 2) * 0.12,
      color: (_a, ring, t) => mixRgb(mixRgb(WOOD, BARK_DARK, 0.35), WOOD, ring % 3 === 0 ? 0.4 : t),
    });
    const at = (px: number, py: number, pz: number): THREE.Matrix4 => new THREE.Matrix4().makeTranslation(x + px, py * height, pz);
    for (const side of [-1, 1]) {
      b.merge(new THREE.SphereGeometry(0.068, 8, 6), at(side * 0.095, 0.79, 0.215), PAPER);
      b.merge(new THREE.SphereGeometry(0.03, 6, 5), at(side * 0.095, 0.785, 0.272), rgb('#0c1016'));
      const brow = new THREE.Matrix4().makeRotationZ(side * 0.42).setPosition(x + side * 0.1, 0.845 * height, 0.24);
      b.merge(new THREE.BoxGeometry(0.17, 0.04, 0.08), brow, BARK_DARK);
    }
    b.merge(new THREE.ConeGeometry(0.075, 0.3, 4), new THREE.Matrix4().makeRotationX(-0.25).setPosition(x, 0.71 * height, 0.25), WOOD);
    b.merge(new THREE.BoxGeometry(0.27, 0.085, 0.08), at(0, 0.615, 0.225), rgb('#0c1016'));
    for (let i = 0; i < 5; i += 1) b.merge(new THREE.BoxGeometry(0.04, 0.055, 0.05), at((i - 2) * 0.05, 0.617, 0.25), PAPER);
    if (hat) {
      b.merge(new THREE.CylinderGeometry(0.2, 0.24, 0.24, 10), at(0, 1.05, 0), BARK_DARK);
      b.merge(new THREE.CylinderGeometry(0.42, 0.42, 0.035, 14), at(0, 1.0, 0), BARK_DARK);
    } else {
      b.merge(new THREE.ConeGeometry(0.2, 0.3, 8), at(0, 1.05, 0), WOOD);
    }
  };
  figure(-0.42, 2.3, true);
  figure(0.42, 2.05, false);
  return b.finish();
}

/** 석등. 푸른 도깨비불이 길섶을 밝힌다. */
export function buildLantern(): THREE.BufferGeometry {
  const b = new PropBuilder();
  const box = (w: number, h: number, d: number, y: number, tint = 0, extra = STONE_FX): void => {
    b.merge(new THREE.BoxGeometry(w, h, d), new THREE.Matrix4().makeTranslation(0, y, 0), (p) => mixRgb(mixRgb(STONE_DARK, STONE, ramp(y - h, y + h, p[1])), MOSS, tint), extra);
  };
  b.merge(new THREE.CylinderGeometry(0.36, 0.44, 0.2, 8), new THREE.Matrix4().makeTranslation(0, 0.1, 0), mixRgb(STONE_DARK, MOSS, 0.4), STONE_FX);
  b.merge(new THREE.CylinderGeometry(0.13, 0.17, 0.72, 8), new THREE.Matrix4().makeTranslation(0, 0.54, 0), STONE, STONE_FX);
  b.merge(new THREE.CylinderGeometry(0.31, 0.2, 0.15, 8), new THREE.Matrix4().makeTranslation(0, 0.96, 0), STONE, STONE_FX);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    b.merge(new THREE.BoxGeometry(0.07, 0.34, 0.07), new THREE.Matrix4().makeTranslation(x * 0.17, 1.2, z * 0.17), STONE, STONE_FX);
  }
  b.blob({ center: [0, 1.2, 0], size: [0.1, 0.15, 0.1], detail: 1, noise: 0.2, color: () => GLOW, extra: -2.4 });
  b.merge(new THREE.ConeGeometry(0.46, 0.3, 4), new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(0, 1.51, 0), (p) => mixRgb(STONE, MOSS, ramp(1.36, 1.6, p[1]) * 0.5), STONE_FX);
  box(0.1, 0.14, 0.1, 1.72);
  return b.finish();
}

/** 줄기만 그림자를 드리운다. 잎까지 드리우면 길이 온통 어두워져 장애물을 읽기 어렵다. */
export function trunkOnlyDepth(): THREE.MeshDepthMaterial {
  const material = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aFx;')
      .replace('#include <begin_vertex>', 'vec3 transformed = aFx > 0.0 ? vec3(0.0) : position;');
  };
  material.customProgramCacheKey = () => 'trunk-depth';
  return material;
}
