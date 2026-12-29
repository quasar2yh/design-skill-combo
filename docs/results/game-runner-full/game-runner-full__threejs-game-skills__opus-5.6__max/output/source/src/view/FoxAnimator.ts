import * as THREE from 'three';
import type { FoxModel } from './FoxModel';
import { JOINTS, type BoneName } from './FoxShape';

/** 모델은 실제 치수로 만들고, 화면에서의 존재감을 위해 이 배율로 키운다. */
export const FOX_SCALE = 1.16;
/** 뒤에서 멀리 보아도 여우로 읽히도록 머리와 귀를 실제보다 크게 */
const HEAD_SCALE = 1.24;
/** 앉으면 등이 둥글게 말려 몸길이가 줄어드는 정도 */
const SIT_TUCK = 0.15;

const TAU = Math.PI * 2;

/**
 * 자세 하나를 숫자 묶음으로 나타낸다. 각도는 모두 몸 전체 기준(전역)이라 서로 섞어도 어색하게 꺾이지 않는다.
 * 양수 회전 = 코가 들린다. 발 위치는 지면 위 높이 y와 앞뒤 z(앞이 음수).
 */
const P = {
  rootY: 0, hips: 1, spine: 2, chest: 3, neck: 4, head: 5, ears: 6,
  flY: 7, flZ: 8, flTurn: 9, frY: 10, frZ: 11, frTurn: 12,
  hlY: 13, hlZ: 14, hlTurn: 15, hrY: 16, hrZ: 17, hrTurn: 18,
  tail1: 19, tail2: 20, tail3: 21, tail4: 22, tail5: 23,
  tailYaw: 24, sway: 25, headYaw: 26, turn: 27, roll: 28,
} as const;
const SIZE = 29;
type Pose = Float32Array;

type PoseName = 'run' | 'air' | 'slide' | 'sit' | 'lie';
const NAMES: PoseName[] = ['run', 'air', 'slide', 'sit', 'lie'];

const pose = (values: Partial<Record<keyof typeof P, number>>): Pose => {
  const out = new Float32Array(SIZE);
  for (const [key, value] of Object.entries(values)) out[P[key as keyof typeof P]] = value as number;
  return out;
};

const SLIDE = pose({
  rootY: -0.4, hips: -0.02, spine: -0.04, chest: -0.1, neck: -0.62, head: 0.06, ears: 1.0,
  flY: 0.03, flZ: -0.7, flTurn: 0.7, frY: 0.03, frZ: -0.66, frTurn: 0.7,
  hlY: 0.05, hlZ: 0.66, hlTurn: -1.0, hrY: 0.05, hrZ: 0.62, hrTurn: -1.0,
  tail1: 0.05, tail2: 0.02, tail3: -0.05, tail4: -0.12, tail5: -0.2, sway: 0.4,
  // 몸을 비스듬히 틀어 미끄러진다. 꼬리는 반대로 휘어 균형을 잡는다.
  turn: 0.5, roll: 0.16, tailYaw: -0.2, headYaw: -0.4,
});
const SIT = pose({
  rootY: -0.39, hips: 0.95, spine: 1.08, chest: 0.98, neck: 0.12, head: 0.2, ears: 0.02, headYaw: -0.78,
  flY: 0.03, flZ: -0.075, frY: 0.03, frZ: -0.03,
  hlY: 0.035, hlZ: 0.02, hlTurn: 1.02, hrY: 0.035, hrZ: 0.04, hrTurn: 1.02,
  // 꼬리는 등불처럼 옆으로 말아 세운다
  tail1: 0.08, tail2: -0.1, tail3: -0.62, tail4: -1.08, tail5: -1.2, tailYaw: -0.26, sway: 0.3,
});
const LIE = pose({
  rootY: -0.43, hips: 0.02, spine: -0.02, chest: -0.08, neck: -1.02, head: -0.12, ears: 0.75,
  flY: 0.035, flZ: -0.62, flTurn: 0.75, frY: 0.035, frZ: -0.5, frTurn: 0.75,
  hlY: 0.035, hlZ: 0.12, hlTurn: 1.05, hrY: 0.035, hrZ: 0.16, hrTurn: 1.05,
  tail1: 0.06, tail2: 0.1, tail3: 0.04, tail4: -0.06, tail5: -0.2, tailYaw: 0.5, sway: 0.08,
});

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smooth = (t: number): number => t * t * (3 - 2 * t);
const fract = (v: number): number => v - Math.floor(v);
/** 프레임 길이와 무관하게 같은 속도로 다가간다 */
const approach = (from: number, to: number, rate: number, dt: number): number => to + (from - to) * Math.exp(-rate * dt);

interface Limb {
  upper: BoneName;
  lower: BoneName;
  foot: BoneName;
  root: 'hips' | 'chest';
  y: number;
  z: number;
  turn: number;
  /** 무릎이 앞으로(+1) 굽는지 뒤로(-1) 굽는지 */
  bend: 1 | -1;
  l1: number;
  l2: number;
  upperRest: number;
  lowerRest: number;
  /** 발목에서 발끝까지 */
  footY: number;
  footZ: number;
}

const angleOf = (y: number, z: number): number => {
  const a = Math.atan2(z, y);
  return a < 0 ? a + TAU : a;
};

function limb(upper: BoneName, lower: BoneName, foot: BoneName, root: 'hips' | 'chest', key: number, bend: 1 | -1, tipZ: number): Limb {
  const a = JOINTS[upper];
  const b = JOINTS[lower];
  const c = JOINTS[foot];
  return {
    upper, lower, foot, root, y: key, z: key + 1, turn: key + 2, bend,
    l1: Math.hypot(b[1] - a[1], b[2] - a[2]),
    l2: Math.hypot(c[1] - b[1], c[2] - b[2]),
    upperRest: angleOf(b[1] - a[1], b[2] - a[2]),
    lowerRest: angleOf(c[1] - b[1], c[2] - b[2]),
    footY: 0.03 - c[1],
    footZ: tipZ - c[2],
  };
}

const LIMBS: Limb[] = [
  limb('armL', 'foreL', 'pawL', 'chest', P.flY, -1, -0.25),
  limb('armR', 'foreR', 'pawR', 'chest', P.frY, -1, -0.25),
  limb('thighL', 'shinL', 'footL', 'hips', P.hlY, 1, 0.31),
  limb('thighR', 'shinR', 'footR', 'hips', P.hrY, 1, 0.31),
];
const TAIL: BoneName[] = ['tail1', 'tail2', 'tail3', 'tail4', 'tail5'];

export interface FoxInput {
  /** 이번 프레임의 시간(초). 히트스톱 동안은 0 */
  dt: number;
  time: number;
  mode: 'run' | 'sit' | 'lie';
  speed: number;
  grounded: boolean;
  sliding: boolean;
  /** 초기 점프 속도로 나눈 수직 속도(1 → 떠오름, -1 → 떨어짐) */
  rise: number;
}

/** 뼈를 코드로 움직인다. 발은 역운동학으로 땅을 짚고, 꼬리와 몸 기울기는 스프링으로 늦게 따라온다. */
export class FoxAnimator {
  /** 달리기 한 주기(0~1). 발소리·먼지를 맞추는 데 쓴다. */
  phase = 0;
  private readonly weights: Record<PoseName, number> = { run: 0, air: 0, slide: 0, sit: 1, lie: 0 };
  private readonly run: Pose = new Float32Array(SIZE);
  private readonly air: Pose = new Float32Array(SIZE);
  private readonly mixed: Pose = new Float32Array(SIZE);
  private readonly tailPitch = new Float32Array(5);
  private readonly tailYaw = new Float32Array(5);
  private readonly tailPitchV = new Float32Array(5);
  private readonly tailYawV = new Float32Array(5);
  private squash = 0;
  private squashV = 0;
  private lean = 0;
  private leanV = 0;
  private stumble = 0;
  private stumbleV = 0;
  private lift = 0;

  constructor(private readonly fox: FoxModel) {}

  /** 새 판: 스프링과 자세를 깨끗이 되돌린다. */
  reset(mode: 'sit' | 'run'): void {
    for (const name of NAMES) this.weights[name] = name === mode ? 1 : 0;
    this.phase = 0;
    this.squash = this.squashV = this.lean = this.leanV = this.stumble = this.stumbleV = this.lift = 0;
    for (const spring of [this.tailPitch, this.tailYaw, this.tailPitchV, this.tailYawV]) spring.fill(0);
  }

  /** 점프 시작: 눌렸다가 길게 펴진다 */
  jump(): void {
    this.squash = -0.2;
    this.squashV = 5.6;
  }

  /** 착지: 충격만큼 납작해졌다가 되튄다 */
  land(impact: number): void {
    const k = Math.min(1.35, impact / 10.7);
    this.squash = Math.min(this.squash, -0.1 * k);
    this.squashV = -4.6 * k;
    for (let i = 0; i < 5; i += 1) this.tailPitchV[i] -= 5 * k;
  }

  laneChange(dir: -1 | 1): void {
    this.leanV += dir * 15;
    for (let i = 0; i < 5; i += 1) this.tailYawV[i] -= dir * (3 + i * 1.6);
  }

  hit(): void {
    this.stumbleV = -7;
    this.squashV = -2.5;
  }

  /** 꼬리 끝의 위치(여우 메시 기준 → 월드) */
  tailTip(out: THREE.Vector3): THREE.Vector3 {
    return this.fox.bones.tail5.localToWorld(out.set(0, -0.1, 0.22));
  }

  update(input: FoxInput): void {
    const { dt } = input;
    this.advance(input);
    const speedK = Math.min(1, Math.max(0, (input.speed - 12) / 12));
    // 걸음 길이도 속도와 함께 늘려 다리가 헛돌아 보이지 않게 한다: 12m/s에 초당 3.6걸음, 24m/s에 5.2걸음
    if (input.mode === 'run') this.phase = fract(this.phase + dt * lerp(3.6, 5.2, speedK) * (input.speed / Math.max(input.speed, 12)));

    this.writeRun(speedK);
    this.writeAir(input.rise);
    const w = this.weights;
    const sum = w.run + w.air + w.slide + w.sit + w.lie;
    for (let i = 0; i < SIZE; i += 1) {
      this.mixed[i] = (this.run[i] * w.run + this.air[i] * w.air + SLIDE[i] * w.slide + SIT[i] * w.sit + LIE[i] * w.lie) / sum;
    }
    this.breathe(input);
    this.apply(input);
  }

  private advance(input: FoxInput): void {
    const { dt, mode, grounded, sliding } = input;
    const target: PoseName = mode !== 'run' ? mode : sliding ? 'slide' : grounded ? 'run' : 'air';
    const rate = target === 'sit' ? 6 : target === 'lie' ? 7 : target === 'slide' ? 24 : target === 'air' ? 26 : 16;
    for (const name of NAMES) this.weights[name] = approach(this.weights[name], name === target ? 1 : 0, rate, dt);

    // 감쇠 스프링 셋: 찌그러짐, 차선 이동 기울기, 부딪혔을 때의 휘청
    const steps = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / steps;
    for (let s = 0; s < steps && h > 0; s += 1) {
      this.squashV += (-620 * this.squash - 19 * this.squashV) * h;
      this.squash += this.squashV * h;
      this.leanV += (-260 * this.lean - 21 * this.leanV) * h;
      this.lean += this.leanV * h;
      this.stumbleV += (-150 * this.stumble - 11 * this.stumbleV) * h;
      this.stumble += this.stumbleV * h;
      for (let i = 0; i < 5; i += 1) {
        const k = 170 - i * 24;
        const c = 13 - i * 1.4;
        this.tailPitchV[i] += (-k * this.tailPitch[i] - c * this.tailPitchV[i]) * h;
        this.tailPitch[i] += this.tailPitchV[i] * h;
        this.tailYawV[i] += (-k * this.tailYaw[i] - c * this.tailYawV[i]) * h;
        this.tailYaw[i] += this.tailYawV[i] * h;
      }
    }
    // 떠오를 때 꼬리는 처지고, 떨어질 때 들린다
    this.lift = approach(this.lift, grounded ? 0 : -input.rise * 0.34, 14, dt);
  }

  /** 네 발이 모였다가(gather) 쭉 뻗는(stretch) 갤럽 한 주기 */
  private writeRun(speedK: number): void {
    const out = this.run;
    const p = this.phase;
    const gather = -Math.cos(TAU * p);
    const rock = -Math.sin(TAU * p) * 0.075;
    out[P.rootY] = -0.085 - 0.02 * speedK + 0.02 * Math.cos(TAU * 2 * p) + 0.012 * Math.cos(TAU * p);
    out[P.hips] = rock + lerp(-0.16, 0.26, gather * 0.5 + 0.5);
    out[P.chest] = rock + lerp(0.1, -0.2, gather * 0.5 + 0.5);
    out[P.spine] = (out[P.hips] + out[P.chest]) * 0.5;
    out[P.neck] = -0.3 - 0.14 * speedK - 0.05 * gather;
    out[P.head] = -0.03 + 0.025 * gather;
    out[P.ears] = 0.32 + 0.38 * speedK + 0.07 * gather;
    const reach = 1 + 0.1 * speedK;
    this.step(out, P.flY, p - 0.05, 0.36, -0.235 - 0.37 * reach, -0.235 + 0.3 * reach, 0.2, -1);
    this.step(out, P.frY, p - 0.14, 0.36, -0.235 - 0.35 * reach, -0.235 + 0.31 * reach, 0.2, -1);
    this.step(out, P.hlY, p - 0.54, 0.36, 0.29 - 0.37 * reach, 0.29 + 0.42 * reach, 0.17, -1);
    this.step(out, P.hrY, p - 0.61, 0.36, 0.29 - 0.34 * reach, 0.29 + 0.43 * reach, 0.17, -1);
    out[P.tail1] = 0.12 + 0.1 * Math.sin(TAU * p);
    out[P.tail2] = 0.08 + 0.12 * Math.sin(TAU * p - 0.7);
    out[P.tail3] = 0.02 + 0.14 * Math.sin(TAU * p - 1.5);
    out[P.tail4] = 0.17 * Math.sin(TAU * p - 2.3);
    out[P.tail5] = 0.2 * Math.sin(TAU * p - 3.1);
    out[P.tailYaw] = 0;
    out[P.sway] = 1;
    out[P.headYaw] = 0;
  }

  /** 발 하나의 궤적: 디딤 구간은 곧게 뒤로 밀고, 든 구간은 접어서 앞으로 가져온다. */
  private step(out: Pose, key: number, phase: number, duty: number, front: number, back: number, height: number, fold: number): void {
    const p = fract(phase);
    if (p < duty) {
      const u = p / duty;
      out[key] = 0.03;
      out[key + 1] = lerp(front, back, u);
      out[key + 2] = lerp(0.12, -0.55, u * u);
    } else {
      const u = (p - duty) / (1 - duty);
      const arc = Math.sin(Math.PI * Math.pow(u, 0.8));
      out[key] = 0.03 + height * arc;
      out[key + 1] = lerp(back, front, smooth(u));
      out[key + 2] = -0.55 * (1 - u) + fold * 0.95 * arc;
    }
  }

  private writeAir(rise: number): void {
    const out = this.air;
    const v = Math.min(1, Math.max(-1, rise));
    const up = smooth(v * 0.5 + 0.5);
    out[P.rootY] = 0.02;
    out[P.hips] = lerp(-0.3, 0.42, up);
    out[P.spine] = lerp(-0.22, 0.34, up);
    out[P.chest] = lerp(-0.2, 0.3, up);
    out[P.neck] = lerp(-0.12, 0.06, up);
    out[P.head] = lerp(-0.12, 0.1, up);
    out[P.ears] = lerp(0.05, 0.6, up);
    // 떠오를 땐 앞발을 접고 뒷발을 끝까지 뻗는다. 내려올 땐 앞발이 먼저 땅을 찾는다.
    out[P.flY] = lerp(0.05, 0.36, up);
    out[P.flZ] = lerp(-0.52, -0.42, up);
    out[P.flTurn] = lerp(0.2, -1.1, up);
    out[P.frY] = lerp(0.09, 0.32, up);
    out[P.frZ] = lerp(-0.46, -0.48, up);
    out[P.frTurn] = lerp(0.2, -1.0, up);
    out[P.hlY] = lerp(0.3, 0.1, up);
    out[P.hlZ] = lerp(0.34, 0.68, up);
    out[P.hlTurn] = lerp(-0.4, -1.0, up);
    out[P.hrY] = lerp(0.27, 0.14, up);
    out[P.hrZ] = lerp(0.4, 0.62, up);
    out[P.hrTurn] = lerp(-0.4, -1.0, up);
    out[P.tail1] = 0.08;
    out[P.tail2] = 0.06;
    out[P.tail3] = 0.02;
    out[P.tail4] = -0.04;
    out[P.tail5] = -0.1;
    out[P.tailYaw] = 0;
    out[P.sway] = 0.35;
    out[P.headYaw] = 0;
  }

  /** 앉아 있거나 쓰러져 있을 때의 숨·귀 쫑긋·둘러보기 */
  private breathe(input: FoxInput): void {
    const rest = this.weights.sit + this.weights.lie;
    if (rest < 0.01) return;
    const t = input.time;
    const m = this.mixed;
    const breath = Math.sin(t * 1.9);
    m[P.chest] += breath * 0.018 * rest;
    m[P.neck] += breath * 0.02 * rest;
    m[P.rootY] += breath * 0.004 * this.weights.sit;
    m[P.headYaw] += Math.sin(t * 0.43) * 0.16 * Math.sin(t * 0.17 + 1) * this.weights.sit;
  }

  private apply(input: FoxInput): void {
    const { bones, mesh } = this.fox;
    const m = this.mixed;
    const hips = m[P.hips] + this.stumble * 0.5;
    const spine = m[P.spine] + this.stumble * 0.5;
    const chest = m[P.chest] + this.stumble * 0.5;
    const neck = m[P.neck] + this.stumble * 0.9;
    const head = m[P.head] + this.stumble * 1.1;

    bones.root.position.y = m[P.rootY];
    bones.root.rotation.set(0, m[P.turn] - this.lean * 0.62, m[P.roll] - this.lean * 0.4);
    bones.hips.rotation.x = hips;
    bones.spine.rotation.x = spine - hips;
    bones.chest.rotation.x = chest - spine;
    bones.neck.rotation.x = neck - chest;
    bones.head.scale.setScalar(HEAD_SCALE);
    bones.head.rotation.set(head - neck, m[P.headYaw] - this.lean * 0.3, this.lean * 0.25, 'YXZ');

    const twitch = Math.max(0, Math.sin(input.time * 0.9) - 0.96) * 14 * this.weights.sit;
    bones.earL.rotation.set(m[P.ears] + twitch * Math.sin(input.time * 38), 0, m[P.ears] * 0.16);
    bones.earR.rotation.set(m[P.ears], 0, -m[P.ears] * 0.16);

    // 어깨와 엉덩이 관절의 위치를 직접 풀어 다리 역운동학의 시작점으로 쓴다
    const hipY = JOINTS.hips[1] + m[P.rootY];
    const hipZ = JOINTS.hips[2];
    const sit = this.weights.sit;
    const tuck = 1 - SIT_TUCK * sit;
    const s1 = (JOINTS.spine[1] - JOINTS.hips[1]) * tuck;
    const s2 = (JOINTS.spine[2] - JOINTS.hips[2]) * tuck;
    const c1 = (JOINTS.chest[1] - JOINTS.spine[1]) * tuck;
    const c2 = (JOINTS.chest[2] - JOINTS.spine[2]) * tuck;
    bones.spine.position.set(0, s1, s2);
    bones.chest.position.set(0, c1, c2);
    bones.neck.position.set(0, (JOINTS.neck[1] - JOINTS.chest[1]) * tuck, (JOINTS.neck[2] - JOINTS.chest[2]) * tuck);
    bones.head.position.set(0, (JOINTS.head[1] - JOINTS.neck[1]) * tuck, (JOINTS.head[2] - JOINTS.neck[2]) * tuck);
    // 앉으면 허벅지가 양옆으로 벌어진다
    bones.thighL.position.x = JOINTS.thighL[0] * (1 + 0.42 * sit);
    bones.thighR.position.x = JOINTS.thighR[0] * (1 + 0.42 * sit);
    const chestY = hipY + rotY(s1, s2, hips) + rotY(c1, c2, spine);
    const chestZ = hipZ + rotZ(s1, s2, hips) + rotZ(c1, c2, spine);
    for (const part of LIMBS) {
      const front = part.root === 'chest';
      const base = front ? JOINTS.chest : JOINTS.hips;
      const turn = front ? chest : hips;
      const oy = JOINTS[part.upper][1] - base[1];
      const oz = JOINTS[part.upper][2] - base[2];
      const y0 = (front ? chestY : hipY) + rotY(oy, oz, turn);
      const z0 = (front ? chestZ : hipZ) + rotZ(oy, oz, turn);
      this.solve(part, y0, z0, turn, m[part.y], m[part.z], m[part.turn]);
    }

    // 꼬리: 자세의 기본 곡선 + 좌우로 흐르는 물결 + 늦게 따라오는 스프링
    let previous = hips;
    const swayRate = lerp(1.4, 5.6, this.weights.run + this.weights.air + this.weights.slide);
    for (let i = 0; i < 5; i += 1) {
      const pitch = m[P.tail1 + i] + this.tailPitch[i] * 0.16 + this.lift * (0.5 + i * 0.2);
      const wave = Math.sin(input.time * swayRate - i * 0.8) * (0.07 + i * 0.05) * m[P.sway];
      bones[TAIL[i]].rotation.set(pitch - previous, m[P.tailYaw] * (i === 0 ? 0.6 : 1) + wave + this.tailYaw[i] * 0.2 + this.lean * 0.18, 0, 'YXZ');
      previous = pitch;
    }

    const stretch = Math.max(0.62, 1 + this.squash);
    const wide = 1 / Math.sqrt(stretch);
    mesh.scale.set(FOX_SCALE * wide, FOX_SCALE * stretch, FOX_SCALE * lerp(1, wide, 0.6));
  }

  /** 두 마디 역운동학. 닿지 않는 곳은 다리를 쭉 뻗는 데서 멈춘다. */
  private solve(part: Limb, y0: number, z0: number, parentTurn: number, footY: number, footZ: number, footTurn: number): void {
    const { bones } = this.fox;
    const ty = footY - rotY(part.footY, part.footZ, footTurn) - y0;
    const tz = footZ - rotZ(part.footY, part.footZ, footTurn) - z0;
    const max = part.l1 + part.l2 - 0.004;
    const min = Math.abs(part.l1 - part.l2) + 0.02;
    const reach = Math.hypot(ty, tz);
    const d = Math.min(max, Math.max(min, reach));
    const toward = angleOf(ty, tz);
    const cos = (part.l1 * part.l1 + d * d - part.l2 * part.l2) / (2 * part.l1 * d);
    const open = Math.acos(Math.min(1, Math.max(-1, cos)));
    const upper = toward + open * part.bend;
    const ky = Math.cos(upper) * part.l1;
    const kz = Math.sin(upper) * part.l1;
    const lower = angleOf(Math.cos(toward) * d - ky, Math.sin(toward) * d - kz);
    const upperTurn = upper - part.upperRest;
    const lowerTurn = lower - part.lowerRest;
    bones[part.upper].rotation.x = upperTurn - parentTurn;
    bones[part.lower].rotation.x = lowerTurn - upperTurn;
    bones[part.foot].rotation.x = footTurn - lowerTurn;
  }
}

const rotY = (y: number, z: number, a: number): number => y * Math.cos(a) - z * Math.sin(a);
const rotZ = (y: number, z: number, a: number): number => y * Math.sin(a) + z * Math.cos(a);
