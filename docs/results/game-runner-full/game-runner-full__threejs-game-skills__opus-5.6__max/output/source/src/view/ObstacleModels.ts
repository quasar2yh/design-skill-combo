import * as THREE from 'three';
import { createRng, range } from '../sim/rng';
import { mixRgb, ramp, rgb, type Ring, type Vec3 } from './MeshBuilder';
import { fbm3 } from './noise';
import { BARK_DARK, BARK_WARM, MOSS, PAPER, PropBuilder, SOLID, STONE, STONE_DARK, STONE_FX, STRAW, curve, limb } from './PropBuilder';

const HEARTWOOD = rgb('#c9c3c6');
const HEARTRING = rgb('#7f7580');
const MOSS_LIGHT = rgb('#5f9a80');
const BARK = rgb('#7b6d78');

/** 쓰러진 통나무. 한 차선(짧은 토막) 또는 길 전체(뿌리째 넘어진 나무) */
export function buildLog(full: boolean, seed: number): THREE.BufferGeometry {
  const rng = createRng(seed);
  const b = new PropBuilder();
  const from = full ? -4.35 : -1.12;
  const to = full ? 4.9 : 1.12;
  const count = full ? 30 : 11;
  const r0 = full ? 0.35 : 0.315;
  const r1 = full ? 0.25 : 0.29;
  const rings: Ring[] = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const r = r0 + (r1 - r0) * t + (full ? 0.12 * Math.exp(-t * 16) : 0);
    return { p: [from + (to - from) * t, 0.3 + (full ? 0.02 : 0.01) * Math.sin(t * 7 + seed), Math.sin(t * 4 + seed) * (full ? 0.07 : 0.02)] as Vec3, rx: r, ry: r };
  });
  b.loft(rings, {
    segments: 18,
    right: [0, 0, 1],
    radius: (angle, ring) => 1 + 0.045 * Math.cos(angle * 9 + ring * 0.35) + 0.12 * fbm3(ring * 0.55, Math.cos(angle) * 1.6 + seed, Math.sin(angle) * 1.6),
    color: (angle, _ring, _t, p) => {
      const top = Math.sin(angle);
      const bark = mixRgb(BARK_DARK, BARK, ramp(-0.7, 0.75, top));
      const mossy = ramp(0.15, 0.85, top + fbm3(p[0] * 1.6, seed, p[2] * 3) * 1.6);
      return mixRgb(bark, mixRgb(MOSS, MOSS_LIGHT, ramp(0.5, 1, top)), mossy * 0.75);
    },
  });
  // 잘린 단면: 나이테가 달빛에 밝게 드러난다
  for (const [ring, dir] of [[0, -1], [count - 1, 1]] as const) {
    if (full && dir === -1) continue;
    const c = rings[ring];
    const discs = [1, 0.86, 0.68, 0.52, 0.34, 0.18, 0.02];
    b.loft(
      discs.map((k, i) => ({ p: [c.p[0] + dir * (0.012 + i * 0.004), c.p[1], c.p[2]] as Vec3, rx: c.rx * k, ry: c.ry * k })),
      { segments: 16, right: [0, 0, 1], color: (_a, i) => (i === 0 ? BARK : i % 2 ? HEARTWOOD : mixRgb(HEARTWOOD, HEARTRING, 0.5)) },
    );
  }
  // 부러진 가지 밑동
  const stubs = full ? [[-2.9, 1.1, 0.2], [-0.4, 2.1, 0.24], [1.5, 0.7, 0.22], [2.7, 1.9, 0.3], [4.0, 1.2, 0.9], [4.4, 2.4, 0.8]] : [[-0.55, 2.2, 0.16], [0.5, 0.75, 0.19]];
  for (const [x, angle, length] of stubs) {
    const out: Vec3 = [0.25, Math.sin(angle), Math.cos(angle)];
    limb(b, curve(3, (t) => [x + out[0] * length * t, 0.32 + out[1] * (0.22 + length * t), out[2] * (0.22 + length * t)]), [0.085, 0.066, 0.045], 6, (t) => (t > 0.9 ? HEARTWOOD : BARK), 0.2, x);
  }
  if (full) {
    // 뽑혀 올라온 뿌리
    for (let i = 0; i < 9; i += 1) {
      const a = (i / 9) * Math.PI * 2 + rng() * 0.4;
      const reach = range(rng, 0.55, 1.15) * (Math.sin(a) < -0.2 ? 0.5 : 1);
      limb(
        b,
        curve(5, (t) => [-4.3 - t * 0.5 - Math.sin(t * 3) * 0.12, Math.max(0.05, 0.42 + Math.sin(a) * (0.2 + reach * t)), Math.cos(a) * (0.2 + reach * t)]),
        [0.16, 0.12, 0.085, 0.05, 0.02],
        6,
        (t) => mixRgb(BARK, BARK_WARM, t),
        0.35,
        i,
      );
    }
    b.leaves(rng, { center: [5.2, 0.7, 0], radius: [0.9, 0.6, 1.0], count: 22, size: 0.75, kind: 'broad' });
  }
  // 통나무 위의 작은 버섯
  const caps = full ? 7 : 3;
  for (let i = 0; i < caps; i += 1) {
    const x = full ? range(rng, -3.4, 3.2) : range(rng, -0.8, 0.8);
    const z = range(rng, -0.12, 0.12);
    const h = range(rng, 0.06, 0.11);
    b.loft(
      [
        { p: [x, 0.56, z], rx: 0.014, ry: 0.014 },
        { p: [x, 0.58 + h * 0.6, z], rx: 0.013, ry: 0.013 },
        { p: [x, 0.58 + h * 0.58, z], rx: 0.052, ry: 0.052 },
        { p: [x, 0.58 + h, z], rx: 0.036, ry: 0.036 },
        { p: [x, 0.58 + h * 1.15, z], rx: 0.003, ry: 0.003 },
      ],
      { segments: 7, right: [1, 0, 0], color: () => rgb('#a9d4ff'), extra: () => -0.55 },
    );
  }
  return b.finish({ hull: true });
}

/**
 * 낮게 드리운 가지. 길가의 나무에서 뻗어 나와 머리 높이를 가로막는다.
 * 새끼줄에 매단 흰 종이가 "여기 머리 조심" 하는 높이를 멀리서도 알려 준다.
 * @param side 나무가 선 쪽(-1 왼쪽, 1 오른쪽)
 * @param trunkX 가지 중심에서 나무까지의 거리
 */
export function buildBranch(side: -1 | 1, trunkX: number, halfWidth: number, seed: number): THREE.BufferGeometry {
  const rng = createRng(seed);
  const b = new PropBuilder();
  const flip = (p: Vec3): Vec3 => [p[0] * -side, p[1], p[2]];
  const wide = halfWidth;
  const tone = (t: number, angle: number): Vec3 => mixRgb(mixRgb(BARK_DARK, BARK, ramp(-0.6, 0.7, Math.sin(angle))), BARK_WARM, t * 0.3);

  // 나무 줄기(왼쪽에 선 것으로 만들고 필요하면 뒤집는다)
  const lean = 0.5;
  const trunk = curve(9, (t) => flip([-trunkX - 0.35 + lean * t * t, t * 6.2, -0.15 + Math.sin(t * 3 + seed) * 0.18]));
  limb(b, trunk, [0.42, 0.3, 0.26, 0.24, 0.23, 0.21, 0.18, 0.14, 0.09], 10, tone, 0.35, seed);

  // 늘어진 굵은 가지: 줄기 → 차선 위로 내려와 → 가로로 뻗는다
  const start: Vec3 = [-trunkX - 0.15, 3.5, -0.1];
  const crest: Vec3 = [-trunkX * 0.62 - wide * 0.4, 3.45, 0];
  const bar = 1.42;
  const bough = curve(15, (t) => {
    if (t < 0.5) {
      const k = t / 0.5;
      const a = 1 - k;
      const x = a * a * start[0] + 2 * a * k * crest[0] + k * k * (-wide * 0.98);
      const y = a * a * start[1] + 2 * a * k * crest[1] + k * k * (bar + 0.06);
      return flip([x, y, start[2] * a]);
    }
    const k = (t - 0.5) / 0.5;
    return flip([-wide * 0.98 + k * wide * 1.98, bar + 0.06 - Math.sin(k * Math.PI) * 0.09 + k * 0.05, Math.sin(k * 5 + seed) * 0.05]);
  });
  limb(b, bough, bough.map((_, i) => 0.17 - (i / 14) * 0.09), 9, tone, 0.3, seed + 4);
  // 잔가지
  const twigs = Math.round(wide * 3);
  for (let i = 0; i < twigs; i += 1) {
    const x = -wide + ((i + 0.5) / twigs) * wide * 2;
    const down = i % 2 === 0;
    const reach = range(rng, 0.24, 0.36);
    limb(b, curve(3, (t) => flip([x + t * 0.18, bar + (down ? -1 : 1.5) * reach * t, (i % 3 - 1) * 0.16 * t])), [0.04, 0.026, 0.01], 4, () => BARK, 0, i);
  }
  // 잎: 가로 막대를 감싸는 얇은 띠. 위쪽은 비워 다음 줄이 보이게 한다.
  const clusters = Math.max(3, Math.round(wide * 2.6));
  for (let i = 0; i < clusters; i += 1) {
    const x = -wide * 0.88 + (i / (clusters - 1)) * wide * 1.76;
    b.leaves(rng, { center: flip([x, bar + 0.16 + Math.sin(i * 2.1) * 0.07, 0]), radius: [0.44, 0.4, 0.3], count: 9, size: 0.62, kind: 'broad', tint: 0.22 });
  }
  b.leaves(rng, { center: flip([-trunkX * 0.72 - wide * 0.3, 3.3, 0]), radius: [0.9, 0.5, 0.7], count: 12, size: 0.95, kind: 'broad', tint: 0.05 });
  b.leaves(rng, { center: flip([-trunkX + 0.2, 6.1, 0]), radius: [1.7, 1.1, 1.6], count: 26, size: 1.35, kind: 'broad' });

  // 새끼줄과 흰 종이
  const drops = Math.max(3, Math.round(wide * 2.5));
  const rope: Ring[] = curve(drops * 4 + 1, (t) => {
    const x = -wide * 0.94 + t * wide * 1.88;
    return flip([x, bar - 0.13 - Math.abs(Math.sin(t * drops * Math.PI)) * 0.045, 0.13]);
  }).map((p) => ({ p, rx: 0.028, ry: 0.028 }));
  b.loft(rope, { segments: 5, right: [0, 0, 1], radius: (angle, ring) => 1 + 0.3 * Math.sin(angle * 2 + ring * 2.4), color: () => STRAW });
  for (let i = 0; i < drops; i += 1) {
    const x = -wide * 0.94 + ((i + 0.5) / drops) * wide * 1.88;
    const top = bar - 0.17;
    let left = b.vertex(flip([x - 0.075, top, 0.14]), PAPER, SOLID, -0.3);
    let right = b.vertex(flip([x + 0.075, top, 0.14]), PAPER, SOLID, -0.3);
    for (let k = 1; k <= 3; k += 1) {
      const shift = (k % 2 ? 0.045 : -0.045);
      const y = top - k * 0.1;
      const l = b.vertex(flip([x + shift - 0.075, y, 0.14 + (k % 2) * 0.03]), PAPER, SOLID, -0.3);
      const r = b.vertex(flip([x + shift + 0.075, y, 0.14 + (k % 2) * 0.03]), PAPER, SOLID, -0.3);
      b.indices.push(left, l, right, right, l, r);
      left = l;
      right = r;
    }
  }
  return b.finish({ hull: true });
}

/** 이끼 바위. 뛰어넘을 수 없다는 게 한눈에 보이도록 여우 키의 두 배로 세운다. */
export function buildRock(span: 1 | 2, seed: number): THREE.BufferGeometry {
  const b = new PropBuilder();
  const parts: Array<{ center: Vec3; size: Vec3; seed: number }> =
    span === 1
      ? [
          { center: [0.06, 0.98, -0.02], size: [0.94, 1.3, 0.72], seed },
          { center: [-0.62, 0.46, 0.2], size: [0.52, 0.62, 0.5], seed: seed + 5 },
          { center: [0.7, 0.26, -0.18], size: [0.36, 0.38, 0.4], seed: seed + 9 },
        ]
      : [
          { center: [-1.12, 1.02, 0], size: [1.12, 1.34, 0.74], seed },
          { center: [1.06, 0.92, -0.05], size: [1.18, 1.2, 0.72], seed: seed + 3 },
          { center: [0.05, 0.7, 0.16], size: [0.72, 0.86, 0.6], seed: seed + 6 },
          { center: [-1.95, 0.32, 0.3], size: [0.4, 0.44, 0.4], seed: seed + 8 },
          { center: [1.95, 0.34, 0.26], size: [0.42, 0.46, 0.42], seed: seed + 11 },
        ];
  for (const part of parts) {
    b.blob({
      center: part.center,
      size: part.size,
      detail: 2,
      noise: 0.42,
      frequency: 1.25,
      seed: part.seed,
      floor: -0.72,
      color: (n, p) => {
        const stone = mixRgb(STONE_DARK, mixRgb(STONE, rgb('#9fb0cf'), 0.35), ramp(-0.5, 0.75, n[1]));
        // 이끼는 재질이 윗면에 덮는다. 여기서는 큰 얼룩만 옅게 깐다.
        const patch = fbm3(p[0] * 1.9 + seed, p[1] * 1.5, p[2] * 1.9);
        return mixRgb(stone, MOSS, ramp(0.3, 0.8, n[1] * 0.6 + patch * 1.2) * 0.35);
      },
      extra: STONE_FX,
    });
  }
  return b.finish({ facet: true, hull: true });
}
