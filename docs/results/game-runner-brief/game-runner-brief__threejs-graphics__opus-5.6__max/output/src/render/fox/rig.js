/**
 * 여우의 자세. 발이 닿을 곳과 몸통 기울기를 정하고, 두 마디 역운동학으로 다리를 맞춘다.
 * 질주는 여우와 치타가 쓰는 회전 갤럽이다. 네 발이 LH → RH → RF → LF 순서로 닿고,
 * 몸을 폈을 때와 모았을 때 한 번씩, 한 걸음에 두 번 공중에 뜬다.
 */
import * as THREE from 'three';
import { TAU, clamp, damp, lerp, smoothstep } from '../../core/math.js';
import { BONES, BONE_INDEX, JOINT, jointAt } from './anatomy.js';

const V = () => new THREE.Vector3();
const X = new THREE.Vector3(1, 0, 0);
const dist = (a, b, s = 1) => jointAt(a, s).distanceTo(jointAt(b, s));

const LEGS = [
  { side: -1, front: false, start: 0.0, arm: 'armHL', fore: 'foreHL', paw: 'pawHL' },
  { side: 1, front: false, start: 0.11, arm: 'armHR', fore: 'foreHR', paw: 'pawHR' },
  { side: 1, front: true, start: 0.5, arm: 'armFR', fore: 'foreFR', paw: 'pawFR' },
  { side: -1, front: true, start: 0.62, arm: 'armFL', fore: 'foreFL', paw: 'pawFL' },
];
const LENGTH = {
  front: [dist('shoulder', 'elbow'), dist('elbow', 'wrist'), dist('wrist', 'toeF')],
  hind: [dist('thigh', 'knee'), dist('knee', 'hock'), dist('hock', 'toeH')],
};
const STANCE = 0.27;
const HEAD = 1.18; // 머리와 귀는 몸보다 조금 크게 그린다
const ease = (t) => t * t * (3 - 2 * t);

/** 발끝 마디의 각도. 0이면 수직, 양수면 발끝이 앞을 향한다. */
function pawAngle(front, u, stance) {
  if (front) return stance ? lerp(0.42, -0.55, u) : u < 0.38 ? lerp(-0.55, -1.75, ease(u / 0.38)) : lerp(-1.75, 0.42, ease((u - 0.38) / 0.62));
  return stance ? lerp(0.95, -0.25, u) : u < 0.34 ? lerp(-0.25, -0.75, ease(u / 0.34)) : lerp(-0.75, 0.95, ease((u - 0.34) / 0.66));
}

function newPose() {
  return {
    bodyY: 0, pitch: 0, arch: 0, stretch: 0, chestDrop: 0, headPitch: 0, neckPitch: 0, headYaw: 0, headRoll: 0, ear: 0,
    feet: LEGS.map(() => ({ x: 0, y: 0, z: 0, angle: 0 })),
  };
}
const SCALARS = ['bodyY', 'pitch', 'arch', 'stretch', 'chestDrop', 'headPitch', 'neckPitch', 'headYaw', 'headRoll', 'ear'];

/** 선 자세. 숨을 쉬며 이쪽을 돌아보다가 이따금 달빛 길로 눈을 돌린다. */
function idlePose(pose, time) {
  const breath = Math.sin(time * 1.7);
  pose.bodyY = 0.004 * breath;
  pose.pitch = 0.015 + 0.006 * breath;
  pose.arch = 0.03 * breath;
  pose.stretch = 0;
  pose.chestDrop = 0;
  pose.neckPitch = 0.12 + 0.03 * Math.sin(time * 0.53);
  pose.headPitch = 0.04 * Math.sin(time * 0.41 + 1);
  const away = smoothstep(0.55, 0.95, Math.sin(time * 0.31 - 1.2));
  pose.headYaw = lerp(1.02, 0.1, away) + 0.05 * Math.sin(time * 0.93 + 2);
  pose.headRoll = 0.07 * (1 - away) * Math.sin(time * 0.47 + 0.6);
  pose.ear = 0.04 * Math.sin(time * 0.9) + 0.22 * Math.max(0, Math.sin(time * 2.3) * Math.sin(time * 0.61)) ** 8;
  LEGS.forEach((leg, i) => {
    const toe = JOINT[leg.front ? 'toeF' : 'toeH'];
    const f = pose.feet[i];
    f.x = toe[0] * leg.side;
    f.y = 0;
    // 네 발을 살짝 어긋나게 디뎌 석상처럼 보이지 않게 한다.
    f.z = toe[2] + (leg.front ? 0.06 : -0.05) * leg.side;
    f.angle = leg.front ? 0.23 : 0.33;
  });
}

function gallopPose(pose, phase, speed) {
  const s = clamp((speed - 6) / 24, 0, 1);
  const gathered = Math.cos(TAU * (phase - 0.93)); // +1 모음, -1 폄
  pose.bodyY = -0.035 + 0.05 * Math.cos(2 * TAU * (phase - 0.42));
  pose.pitch = 0.1 * Math.sin(TAU * (phase + 0.02));
  pose.arch = gathered * lerp(0.2, 0.32, s);
  pose.stretch = -gathered * lerp(0.03, 0.055, s);
  pose.chestDrop = lerp(0.02, 0.07, s);
  pose.neckPitch = lerp(-0.25, -0.5, s) + 0.1 * Math.sin(TAU * (phase + 0.2));
  pose.headPitch = -0.02;
  pose.headYaw = 0;
  pose.ear = lerp(0.35, 0.85, s) + 0.06 * Math.sin(TAU * phase * 2);
  LEGS.forEach((leg, i) => {
    const p = (((phase - leg.start) % 1) + 1) % 1;
    const stance = p < STANCE;
    const u = stance ? p / STANCE : (p - STANCE) / (1 - STANCE);
    const reach = leg.front ? lerp(0.36, 0.46, s) : lerp(0.4, 0.54, s);
    const center = leg.front ? -0.42 : 0.24;
    const f = pose.feet[i];
    f.x = leg.side * lerp(0.085, 0.055, s);
    f.z = stance ? lerp(center - reach, center + reach, u) : lerp(center + reach, center - reach, ease(u) * 0.6 + u * 0.4);
    const lift = leg.front ? 0.27 : 0.23;
    f.y = stance ? 0 : lift * Math.sin(Math.PI * u ** 0.82) ** 1.15;
    f.angle = pawAngle(leg.front, u, stance);
  });
}

/** 도약. rise: 1 솟구침, 0 정점, -1 내려앉기 */
function jumpPose(pose, rise) {
  const up = clamp(rise, 0, 1);
  const down = clamp(-rise, 0, 1);
  const top = 1 - Math.max(up, down);
  pose.bodyY = 0;
  pose.pitch = 0.34 * up - 0.3 * down;
  pose.arch = -0.2 * up + 0.22 * top + 0.05 * down;
  pose.stretch = 0.04 * up;
  pose.chestDrop = 0;
  pose.neckPitch = -0.2 * up - 0.12 * top + 0.12 * down;
  pose.headPitch = 0.08 * down;
  pose.headYaw = 0;
  pose.ear = 0.55 + 0.3 * down;
  LEGS.forEach((leg, i) => {
    const f = pose.feet[i];
    const lag = leg.side * 0.05;
    f.x = leg.side * 0.08;
    if (leg.front) {
      f.z = -0.74 * up - 0.66 * top - 0.8 * down + lag;
      f.y = 0.4 * up + 0.36 * top + 0.06 * down;
      f.angle = -0.9 * up - 1.3 * top + 0.5 * down;
    } else {
      f.z = 0.92 * up + 0.5 * top + 0.22 * down - lag;
      f.y = -0.02 * up + 0.34 * top + 0.3 * down;
      f.angle = -0.7 * up + 0.2 * top + 0.9 * down;
    }
  });
}

/** 낮게 미끄러지기. 배를 깔고 앞발을 뻗는다. */
function slidePose(pose, time) {
  pose.bodyY = -0.42 + 0.008 * Math.sin(time * 40);
  pose.pitch = 0.03;
  pose.arch = -0.05;
  pose.stretch = 0.07;
  pose.chestDrop = 0.05;
  pose.neckPitch = -0.72;
  pose.headPitch = 0.12;
  pose.headYaw = 0;
  pose.ear = 1.15;
  LEGS.forEach((leg, i) => {
    const f = pose.feet[i];
    f.x = leg.side * (leg.front ? 0.12 : 0.17);
    f.y = 0.01;
    f.z = leg.front ? -0.86 + leg.side * 0.05 : 0.62 - leg.side * 0.05;
    f.angle = leg.front ? 1.25 : -1.2;
  });
}

function blend(out, pose, weight, first) {
  for (const key of SCALARS) out[key] = (first ? 0 : out[key]) + pose[key] * weight;
  for (let i = 0; i < 4; i++) {
    const a = out.feet[i];
    const b = pose.feet[i];
    for (const key of ['x', 'y', 'z', 'angle']) a[key] = (first ? 0 : a[key]) + b[key] * weight;
  }
}

export class FoxRig {
  constructor() {
    // 뼈의 월드 행렬 대신 몸 좌표 행렬을 직접 채운다(detached 스키닝).
    this.bones = BONES.map(() => {
      const bone = new THREE.Bone();
      bone.matrixAutoUpdate = false;
      bone.matrixWorldAutoUpdate = false;
      return bone;
    });
    this.skeleton = new THREE.Skeleton(this.bones, BONES.map(() => new THREE.Matrix4()));
    this.rest = BONES.map((b) => ({
      origin: jointAt(b.from, b.side),
      direction: jointAt(b.to, b.side).sub(jointAt(b.from, b.side)).normalize(),
    }));
    this.phase = 0;
    this.weights = { idle: 1, gallop: 0, jump: 0, slide: 0 };
    this.poses = { idle: newPose(), gallop: newPose(), jump: newPose(), slide: newPose() };
    this.pose = newPose();
    this.tail = V();
    this.tailDirection = V().set(0, 0.4, 1).normalize();
    this.toes = LEGS.map(V);
    this.steps = []; // 이번 프레임에 땅을 디딘 발
    this.tmp = { q: new THREE.Quaternion(), q2: new THREE.Quaternion(), a: V(), b: V(), c: V(), d: V(), e: V(), hint: V() };
  }

  setBone(name, origin, quaternion, scale = 1) {
    const i = BONE_INDEX[name];
    const m = this.bones[i].matrixWorld;
    const { a } = this.tmp;
    m.makeRotationFromQuaternion(quaternion).scale(a.setScalar(scale));
    a.copy(this.rest[i].origin).applyQuaternion(quaternion).multiplyScalar(scale);
    m.setPosition(origin.x - a.x, origin.y - a.y, origin.z - a.z);
  }

  aim(name, origin, target) {
    const { q, b } = this.tmp;
    b.subVectors(target, origin).normalize();
    q.setFromUnitVectors(this.rest[BONE_INDEX[name]].direction, b);
    this.setBone(name, origin, q);
  }

  /**
   * state: { mode: 'idle'|'run', speed, airborne, rise(1..-1), sliding }
   */
  update(dt, time, state) {
    const target = {
      idle: state.mode === 'idle' ? 1 : 0,
      gallop: state.mode === 'run' && !state.airborne && !state.sliding ? 1 : 0,
      jump: state.airborne ? 1 : 0,
      slide: !state.airborne && state.sliding ? 1 : 0,
    };
    let total = 0;
    for (const key in target) {
      this.weights[key] = damp(this.weights[key], target[key], key === 'idle' ? 7 : 17, dt);
      total += this.weights[key];
    }

    const before = this.phase;
    const stride = lerp(2.7, 4.1, clamp((state.speed - 8) / 25, 0, 1));
    if (state.mode === 'run' && !state.airborne) this.phase = (this.phase + dt * stride) % 1;
    this.steps.length = 0;
    if (target.gallop && dt > 0) {
      LEGS.forEach((leg, i) => {
        const a = (((before - leg.start) % 1) + 1) % 1;
        const b = (((this.phase - leg.start) % 1) + 1) % 1;
        if (b < a) this.steps.push(i);
      });
    }

    idlePose(this.poses.idle, time);
    gallopPose(this.poses.gallop, this.phase, state.speed);
    jumpPose(this.poses.jump, state.rise ?? 0);
    slidePose(this.poses.slide, time);
    let first = true;
    for (const key in this.weights) {
      blend(this.pose, this.poses[key], this.weights[key] / total, first);
      first = false;
    }
    this.solve(this.pose);
  }

  solve(pose) {
    const { q, q2, c, d, e, hint } = this.tmp;
    const pivotY = JOINT.belly[1] + pose.bodyY;
    const cos = Math.cos(pose.pitch);
    const sin = Math.sin(pose.pitch);
    // 몸통: 배를 중심으로 앞뒤가 시소처럼 움직이고, 등이 활처럼 굽는다.
    const place = (joint, out, extraY = 0, extraZ = 0) => {
      const y = JOINT[joint][1] - JOINT.belly[1] + extraY;
      const z = JOINT[joint][2] + extraZ;
      return out.set(0, pivotY + y * cos - z * sin, y * sin + z * cos);
    };
    const hip = place('hip', c, -0.03 * Math.abs(pose.arch), pose.stretch);
    const chest = place('chest', d, -pose.chestDrop, -pose.stretch);
    const belly = place('belly', e, 0.13 * pose.arch - pose.chestDrop * 0.4);

    const hipPitch = pose.pitch + pose.arch * 0.75;
    const chestPitch = pose.pitch - pose.arch * 0.5;
    const hipQ = new THREE.Quaternion().setFromAxisAngle(X, hipPitch);
    const chestQ = new THREE.Quaternion().setFromAxisAngle(X, chestPitch);
    this.setBone('hip', hip, hipQ);
    this.setBone('belly', belly, q.setFromAxisAngle(X, pose.pitch + pose.arch * 0.1));
    this.setBone('chest', chest, chestQ);

    const offset = (joint, from, quaternion, origin, side, out, scale = 1) =>
      out.copy(jointAt(joint, side)).sub(jointAt(from, 0)).multiplyScalar(scale).applyQuaternion(quaternion).add(origin);

    // 목과 머리. 머리는 몸이 출렁여도 앞을 본다.
    const neck = offset('neck', 'chest', chestQ, chest, 0, V());
    const neckQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(chestPitch * 0.4 + pose.neckPitch, pose.headYaw * 0.42, 0, 'YXZ'));
    this.setBone('neck', neck, neckQ);
    const head = offset('head', 'neck', neckQ, neck, 0, V());
    const headQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(pose.headPitch + pose.neckPitch * 0.12, pose.headYaw, pose.headRoll, 'YXZ'));
    this.setBone('head', head, headQ, HEAD);
    for (const side of [-1, 1]) {
      const name = side < 0 ? 'earL' : 'earR';
      const at = offset('ear', 'head', headQ, head, side, V(), HEAD);
      q2.setFromEuler(new THREE.Euler(pose.ear, 0, side * pose.ear * 0.25));
      this.setBone(name, at, q.copy(headQ).multiply(q2), HEAD);
    }

    LEGS.forEach((leg, i) => {
      const f = pose.feet[i];
      const [l1, l2, l3] = leg.front ? LENGTH.front : LENGTH.hind;
      const rootQ = leg.front ? chestQ : hipQ;
      const root = leg.front
        ? offset('shoulder', 'chest', rootQ, chest, leg.side, V())
        : offset('thigh', 'hip', rootQ, hip, leg.side, V());
      const toe = V().set(f.x, f.y + JOINT.toeF[1], f.z);
      const ankle = V().set(f.x, toe.y + Math.cos(f.angle) * l3, toe.z + Math.sin(f.angle) * l3);
      // 두 마디 역운동학. 앞다리 팔꿈치는 뒤로, 뒷다리 무릎은 앞으로 굽는다.
      const direction = V().subVectors(ankle, root);
      const span = clamp(direction.length(), Math.abs(l1 - l2) + 0.02, l1 + l2 - 0.002);
      direction.normalize();
      const shift = V().copy(root).addScaledVector(direction, span).sub(ankle);
      ankle.add(shift);
      toe.add(shift);
      const along = (l1 * l1 + span * span - l2 * l2) / (2 * span);
      const out = Math.sqrt(Math.max(l1 * l1 - along * along, 0));
      hint.set(leg.side * 0.12, 0, leg.front ? 1 : -1);
      hint.addScaledVector(direction, -hint.dot(direction)).normalize();
      const joint = V().copy(root).addScaledVector(direction, along).addScaledVector(hint, out);
      this.aim(leg.arm, root, joint);
      this.aim(leg.fore, joint, ankle);
      this.aim(leg.paw, ankle, toe);
      this.toes[i].copy(toe);
    });

    offset('tail', 'hip', hipQ, hip, 0, this.tail);
    this.tailDirection.set(0, 0.55, 1).normalize().applyQuaternion(hipQ);
  }
}

export { LEGS };
