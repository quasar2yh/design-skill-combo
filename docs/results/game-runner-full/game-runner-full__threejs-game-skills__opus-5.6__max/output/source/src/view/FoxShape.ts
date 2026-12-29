import * as THREE from 'three';
import { mixRgb, ramp, rgb, type LoftOptions, type Ring, type Vec3 } from './MeshBuilder';
import { fbm3 } from './noise';

/** 뼈 이름과 순서. 스킨 가중치의 번호로도 쓴다. */
export const BONES = [
  'root', 'hips', 'spine', 'chest', 'neck', 'head', 'earL', 'earR',
  'tail1', 'tail2', 'tail3', 'tail4', 'tail5',
  'armL', 'foreL', 'pawL', 'armR', 'foreR', 'pawR',
  'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR',
] as const;
export type BoneName = (typeof BONES)[number];
const id = (name: BoneName): number => BONES.indexOf(name);

/** 선 자세에서의 관절 위치. 여우는 -Z를 본다. */
export const JOINTS: Record<BoneName, Vec3> = {
  root: [0, 0, 0],
  hips: [0, 0.6, 0.3],
  spine: [0, 0.61, 0.07],
  chest: [0, 0.61, -0.18],
  neck: [0, 0.7, -0.37],
  head: [0, 0.87, -0.48],
  earL: [-0.095, 0.995, -0.485],
  earR: [0.095, 0.995, -0.485],
  tail1: [0, 0.615, 0.41],
  tail2: [0, 0.61, 0.65],
  tail3: [0, 0.59, 0.9],
  tail4: [0, 0.55, 1.14],
  tail5: [0, 0.485, 1.37],
  armL: [-0.098, 0.54, -0.235],
  foreL: [-0.1, 0.335, -0.15],
  pawL: [-0.1, 0.125, -0.2],
  armR: [0.098, 0.54, -0.235],
  foreR: [0.1, 0.335, -0.15],
  pawR: [0.1, 0.125, -0.2],
  thighL: [-0.102, 0.54, 0.29],
  shinL: [-0.108, 0.33, 0.17],
  footL: [-0.108, 0.16, 0.375],
  thighR: [0.102, 0.54, 0.29],
  shinR: [0.108, 0.33, 0.17],
  footR: [0.108, 0.16, 0.375],
};

export const PARENT: Partial<Record<BoneName, BoneName>> = {
  hips: 'root', spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', earL: 'head', earR: 'head',
  tail1: 'hips', tail2: 'tail1', tail3: 'tail2', tail4: 'tail3', tail5: 'tail4',
  armL: 'chest', foreL: 'armL', pawL: 'foreL', armR: 'chest', foreR: 'armR', pawR: 'foreR',
  thighL: 'hips', shinL: 'thighL', footL: 'shinL', thighR: 'hips', shinR: 'thighR', footR: 'shinR',
};

export const COAT = {
  back: rgb('#6d8bcc'),
  flank: rgb('#a5bdef'),
  belly: rgb('#dfeafe'),
  ink: rgb('#1b2a4a'),
  inkSoft: rgb('#33466f'),
  nose: rgb('#0b1020'),
  eye: rgb('#ffd86b'),
  tailDeep: rgb('#c48f3c'),
  tailGold: rgb('#ffd86b'),
  tailTip: rgb('#fff0bd'),
};

/** 관 모양 부품 하나. 살갗(메시)과 털(겹껍질)이 같은 모양을 나눠 쓴다. */
export interface Part {
  rings: Ring[];
  options: LoftOptions;
}
type Weights = NonNullable<Ring['bones']>;

const at = (y: number, z: number, rx: number, ry: number, bones: Weights, x = 0): Ring => ({ p: [x, y, z], rx, ry, bones });
export const w = (a: BoneName, wa: number, c?: BoneName): Weights => (c ? [[id(a), wa], [id(c), 1 - wa]] : [[id(a), 1]]);

/** 등은 푸른 은빛, 배와 가슴은 흰빛 */
function coat(angle: number, p: Vec3): Vec3 {
  const up = Math.sin(angle);
  const base = up > 0 ? mixRgb(COAT.flank, COAT.back, ramp(0.05, 0.95, up)) : mixRgb(COAT.flank, COAT.belly, ramp(0, 0.7, -up));
  const chest = ramp(-0.2, -0.4, p[2]) * ramp(0.35, -0.4, up);
  const rump = ramp(0.3, 0.42, p[2]) * 0.5;
  return mixRgb(mixRgb(base, COAT.flank, rump), COAT.belly, chest);
}

/** 몸통: 엉덩이에서 목까지 하나로 이어진 관 */
export const BODY: Part = {
  rings: [
    at(0.615, 0.448, 0.01, 0.01, w('hips', 1)),
    at(0.612, 0.42, 0.075, 0.075, w('hips', 1)),
    at(0.6, 0.355, 0.128, 0.128, w('hips', 1)),
    at(0.592, 0.265, 0.154, 0.15, w('hips', 1)),
    at(0.592, 0.15, 0.147, 0.144, w('hips', 0.6, 'spine')),
    at(0.602, 0.03, 0.135, 0.136, w('spine', 0.85, 'hips')),
    at(0.605, -0.08, 0.14, 0.15, w('spine', 0.5, 'chest')),
    at(0.603, -0.18, 0.156, 0.172, w('chest', 0.9, 'spine')),
    at(0.612, -0.28, 0.161, 0.186, w('chest', 1)),
    at(0.65, -0.365, 0.156, 0.184, w('chest', 0.7, 'neck')),
    at(0.715, -0.42, 0.146, 0.164, w('neck', 0.75, 'chest')),
    at(0.785, -0.455, 0.134, 0.142, w('neck', 0.8, 'head')),
    at(0.85, -0.48, 0.118, 0.112, w('head', 0.8, 'neck')),
  ],
  options: {
    segments: 20,
    capStart: true,
    capEnd: true,
    radius: (angle) => 1 - 0.04 * Math.max(0, Math.sin(angle)),
    color: (angle, _ring, _t, p) => coat(angle, p),
  },
};

const skull = w('head', 1);

/** 머리: 넓은 볼에서 가느다란 주둥이로 */
export const HEAD: Part = {
  rings: [
    at(0.898, -0.375, 0.01, 0.01, skull),
    at(0.903, -0.398, 0.085, 0.08, skull),
    at(0.908, -0.45, 0.148, 0.128, skull),
    at(0.903, -0.515, 0.172, 0.139, skull),
    at(0.888, -0.58, 0.152, 0.122, skull),
    at(0.866, -0.638, 0.104, 0.09, skull),
    at(0.847, -0.7, 0.066, 0.061, skull),
    at(0.837, -0.77, 0.046, 0.043, skull),
    at(0.834, -0.82, 0.034, 0.031, skull),
    at(0.834, -0.842, 0.01, 0.01, skull),
  ],
  options: {
    segments: 20,
    capStart: true,
    capEnd: true,
    radius: (angle, ring) => {
      const up = Math.sin(angle);
      const cheek = ring >= 2 && ring <= 4 ? 0.13 * Math.max(0, -up) * Math.abs(Math.cos(angle)) : 0;
      return 1 + cheek - 0.07 * Math.max(0, up);
    },
    color: (angle, ring, _t, p) => {
      const up = Math.sin(angle);
      const face = mixRgb(COAT.flank, COAT.back, ramp(0.1, 0.9, up) * 0.85);
      const cheek = ramp(0.28, -0.2, up) * ramp(-0.44, -0.54, p[2]);
      const bridge = ramp(-0.7, -0.79, p[2]) * ramp(0.1, 0.8, up) * 0.55;
      return mixRgb(mixRgb(face, COAT.belly, Math.max(cheek, ring > 6 ? 0.6 : 0)), COAT.inkSoft, bridge);
    },
  },
};

const sock = (p: Vec3): Vec3 => mixRgb(COAT.ink, COAT.flank, ramp(0.17, 0.36, p[1]));

export function foreleg(s: number): Part {
  const [arm, fore, paw] = s < 0 ? (['armL', 'foreL', 'pawL'] as const) : (['armR', 'foreR', 'pawR'] as const);
  const x = s * 0.1;
  return {
    rings: [
      at(0.66, -0.24, 0.012, 0.03, w(arm, 1), x * 0.72),
      at(0.625, -0.24, 0.044, 0.07, w(arm, 1), x * 0.82),
      at(0.565, -0.234, 0.064, 0.094, w(arm, 1), x * 0.94),
      at(0.48, -0.212, 0.066, 0.088, w(arm, 1), x),
      at(0.385, -0.172, 0.05, 0.062, w(arm, 0.65, fore), x),
      at(0.31, -0.158, 0.041, 0.047, w(fore, 0.85, arm), x),
      at(0.22, -0.178, 0.034, 0.037, w(fore, 1), x),
      at(0.135, -0.198, 0.031, 0.034, w(fore, 0.5, paw), x),
      at(0.075, -0.212, 0.034, 0.036, w(paw, 1), x),
      at(0.03, -0.222, 0.037, 0.04, w(paw, 1), x),
    ],
    options: { segments: 12, capEnd: true, color: (_a, _r, _t, p) => sock(p) },
  };
}

export function hindleg(s: number): Part {
  const [thigh, shin, foot] = s < 0 ? (['thighL', 'shinL', 'footL'] as const) : (['thighR', 'shinR', 'footR'] as const);
  const x = s * 0.106;
  return {
    rings: [
      at(0.69, 0.27, 0.012, 0.03, w(thigh, 1), x * 0.55),
      at(0.66, 0.275, 0.05, 0.08, w(thigh, 1), x * 0.68),
      at(0.595, 0.285, 0.077, 0.122, w(thigh, 1), x * 0.88),
      at(0.51, 0.275, 0.086, 0.132, w(thigh, 1), x),
      at(0.41, 0.222, 0.069, 0.1, w(thigh, 1), x),
      at(0.335, 0.19, 0.052, 0.069, w(thigh, 0.5, shin), x),
      at(0.265, 0.25, 0.04, 0.049, w(shin, 1), x),
      at(0.18, 0.35, 0.032, 0.038, w(shin, 0.6, foot), x),
      at(0.12, 0.36, 0.031, 0.034, w(foot, 1), x),
      at(0.032, 0.337, 0.037, 0.038, w(foot, 1), x),
    ],
    options: { segments: 12, capEnd: true, color: (_a, _r, _t, p) => sock(p) },
  };
}

/** 꼬리의 등줄기: 높이, 앞뒤, 굵기 */
const TAIL_PATH: Array<[y: number, z: number, r: number, bones: Weights]> = [
  [0.612, 0.36, 0.045, w('hips', 1)],
  [0.614, 0.44, 0.055, w('tail1', 0.75, 'hips')],
  [0.614, 0.54, 0.071, w('tail1', 1)],
  [0.61, 0.64, 0.093, w('tail1', 0.5, 'tail2')],
  [0.604, 0.75, 0.12, w('tail2', 1)],
  [0.595, 0.86, 0.143, w('tail2', 0.6, 'tail3')],
  [0.583, 0.97, 0.159, w('tail3', 0.9, 'tail2')],
  [0.566, 1.08, 0.167, w('tail3', 0.7, 'tail4')],
  [0.543, 1.19, 0.163, w('tail4', 0.8, 'tail3')],
  [0.514, 1.295, 0.149, w('tail4', 0.75, 'tail5')],
  [0.478, 1.395, 0.125, w('tail5', 0.6, 'tail4')],
  [0.436, 1.487, 0.094, w('tail5', 1)],
  [0.39, 1.57, 0.06, w('tail5', 1)],
  [0.342, 1.645, 0.028, w('tail5', 1)],
  [0.305, 1.7, 0.002, w('tail5', 1)],
];
const TAIL_LAST = TAIL_PATH.length - 1;

/** 꼬리에서 스스로 빛나는 정도. 밑동은 0, 끝으로 갈수록 1 */
const tailGlow = (t: number): number => ramp(0.16, 0.92, t);
const tailTint = (t: number): Vec3 => {
  if (t < 0.34) return mixRgb(COAT.flank, COAT.tailDeep, ramp(0.12, 0.34, t));
  return t < 0.72 ? mixRgb(COAT.tailDeep, COAT.tailGold, ramp(0.3, 0.68, t)) : mixRgb(COAT.tailGold, COAT.tailTip, ramp(0.72, 1, t));
};
const clump = (angle: number, t: number): number => Math.cos(angle * 7 + t * 5.5);
/** 끝으로 모이는 곳에서는 골을 지워 한 붓처럼 매끈하게 */
const groove = (t: number): number => ramp(0.2, 0.5, t) * ramp(0.95, 0.76, t);

/** 붓처럼 부풀었다가 한 점으로 모이는 꼬리 */
export const TAIL: Part = {
  rings: TAIL_PATH.map(([y, z, r, bones]) => ({ p: [0, y, z] as Vec3, rx: r, ry: r * 0.94, bones })),
  options: {
    segments: 28,
    capEnd: true,
    radius: (angle, _ring, t) => 1 + groove(t) * (0.07 * clump(angle, t) + 0.06 * fbm3(Math.cos(angle) * 2, t * 6, Math.sin(angle) * 2)),
    // 털 다발 사이 골은 짙은 호박색
    color: (angle, _ring, t) => mixRgb(tailTint(t), COAT.tailDeep, ramp(0.1, -0.9, clump(angle, t)) * groove(t) * 0.75),
    extra: (angle, _ring, t) => tailGlow(t) * (1 - 0.42 * ramp(0.1, -0.9, clump(angle, t)) * groove(t)),
  },
};

interface LockOptions {
  flat?: number;
  right?: Vec3;
  extraFrom?: number;
  extraTo?: number;
  bend?: Vec3;
  tipBones?: Weights;
}

/** 뿌리는 몸속에 묻히고 가운데가 도톰한 털 한 다발 */
function lock(base: Vec3, tip: Vec3, radius: number, from: Vec3, to: Vec3, bones: Weights, options: LockOptions = {}): Part {
  const bend = options.bend ?? [0, 0, 0];
  const profile: Array<[t: number, r: number]> = [[0, 0.55], [0.22, 1], [0.5, 0.78], [0.78, 0.38], [1, 0.01]];
  const extraFrom = options.extraFrom ?? 0;
  const extraTo = options.extraTo ?? 0;
  return {
    rings: profile.map(([t, r]) => {
      const arc = Math.sin(t * Math.PI);
      return {
        p: [
          base[0] + (tip[0] - base[0]) * t + bend[0] * arc,
          base[1] + (tip[1] - base[1]) * t + bend[1] * arc,
          base[2] + (tip[2] - base[2]) * t + bend[2] * arc,
        ] as Vec3,
        rx: radius * r,
        ry: radius * r * (options.flat ?? 1),
        bones: t > 0.6 ? options.tipBones ?? bones : bones,
      };
    }),
    options: {
      segments: 8,
      right: options.right ?? [0.35, 0.75, 0.55],
      color: (_angle, _ring, t) => mixRgb(from, to, t),
      extra: (_angle, _ring, t) => extraFrom + (extraTo - extraFrom) * t,
    },
  };
}

/** 볼털(뒤에서도 보이는 여우 얼굴의 옆선)과 가슴털 */
export function ruffLocks(): Part[] {
  const parts: Part[] = [];
  const { flank, belly } = COAT;
  for (const s of [-1, 1]) {
    parts.push(
      lock([s * 0.085, 0.9, -0.5], [s * 0.252, 0.846, -0.42], 0.064, flank, belly, skull, { flat: 0.55, bend: [s * 0.02, 0.012, 0] }),
      lock([s * 0.085, 0.862, -0.51], [s * 0.2, 0.758, -0.445], 0.062, belly, belly, skull, { flat: 0.55, bend: [s * 0.022, 0, 0] }),
    );
  }
  for (const [x, y, z, tx, ty, tz] of [
    [0, 0.76, -0.46, 0, 0.5, -0.5],
    [-0.055, 0.75, -0.45, -0.085, 0.53, -0.47],
    [0.055, 0.75, -0.45, 0.085, 0.53, -0.47],
  ]) parts.push(lock([x, y, z], [tx, ty, tz], 0.095, belly, belly, w('chest', 0.7, 'neck'), { flat: 0.6, bend: [0, 0, -0.035] }));
  return parts;
}

/** 꼬리 겉으로 뜬 털 다발. 뿌리는 꼬리 속에서 나와 뒤로 눕는다. */
export function tailLocks(): Part[] {
  const locks: Array<[ring: number, angle: number, reach: number]> = [
    [5, 0.5, 0.36], [5, 1.57, 0.38], [5, 2.64, 0.36],
    [6, 0.0, 0.38], [6, 1.05, 0.4], [6, 2.1, 0.4], [6, 3.14, 0.38], [6, 4.7, 0.34],
    [8, 0.45, 0.4], [8, 1.57, 0.42], [8, 2.7, 0.4], [8, 3.9, 0.36], [8, 5.5, 0.36],
    [9, -0.05, 0.38], [9, 1.05, 0.4], [9, 2.1, 0.4], [9, 3.2, 0.38], [9, 4.7, 0.34],
  ];
  return locks.map(([ring, angle, reach]) => {
    const [y, z, r, bones] = TAIL_PATH[ring];
    const next = TAIL_PATH[Math.min(TAIL_LAST, ring + 3)];
    const dir = new THREE.Vector3(0, next[0] - y, next[1] - z).normalize();
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    // 다발 끝은 꼬리 곡선을 따라가며 조금만 바깥으로 뜬다
    const endRadius = next[2] * 1.02 + 0.035;
    const base: Vec3 = [nx * r * 0.8, y + ny * r * 0.8, z];
    const tip: Vec3 = [nx * endRadius, y + ny * endRadius + dir.y * reach, z + dir.z * reach];
    const t = ring / TAIL_LAST;
    return lock(base, tip, 0.068, mixRgb(tailTint(t), COAT.tailDeep, 0.25), tailTint(Math.min(1, t + 0.36)), bones, {
      flat: 0.42,
      right: [-ny, nx, 0],
      extraFrom: tailGlow(t) * 0.8,
      extraTo: Math.min(1, tailGlow(t + 0.34)),
      bend: [nx * 0.022, ny * 0.022, 0],
      tipBones: next[3],
    });
  });
}
