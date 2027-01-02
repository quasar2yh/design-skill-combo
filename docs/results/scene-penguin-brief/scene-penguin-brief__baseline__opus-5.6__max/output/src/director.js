// 연출: 시각 t 를 받아 배우, 카메라, 빛, 효과, 글자를 모두 그 순간으로 맞춘다.
import * as THREE from 'three';
import { DURATION, FISH_SPOT, LAND_X, RIM_X, START, T, fishAct, layerPenguin, penguinAct } from './acting.js';
import { Choreo, TAU, bump, clamp, lerp, smooth, wobble } from './anim.js';
import { createEffects, createSkid } from './effects.js';
import { createFish } from './fish.js';
import { createWord } from './lettering.js';
import { createPenguin } from './penguin.js';
import { HOLE, PILE, WATER_Y, createWorld } from './world.js';

// ── 카메라 ─────────────────────────────────────────────────
// p: 카메라 위치, l: 바라보는 곳, f: 화각
const WIDE = { px: 0.12, py: 2.3, pz: 11.6, lx: 0.02, ly: 1.24, lz: 0, f: 27.6 };

function cameraPlan() {
  const C = new Choreo({ ...WIDE });
  // 1. 넓은 얼음판에서 꼬르륵거리는 배로 다가간다
  C.to(0.02, 0.72, { px: -2.55, py: 1.12, pz: 5.1, lx: -3.12, ly: 0.86, lz: 0.15, f: 30 }, 'io3');
  C.to(0.72, 1.86, { pz: 4.8, px: -2.6 }, 'linear');
  C.to(T.notice - 0.04, T.notice + 0.22, { lx: -2.95, px: -2.35, pz: 5.1, ly: 1.02 }, 'outBackSoft');
  // 2. 펭귄 눈에 비친 생선: 음식 광고처럼
  C.set(T.glam, { px: 0.72, py: 0.66, pz: 2.9, lx: 0.24, ly: 0.42, lz: 0.05, f: 30 });
  C.to(T.glam, T.joy, { px: 0.3, py: 0.54, pz: 2.5 }, 'out2');
  // 3. 얼굴 클로즈업, 훅 당겨 들어간다
  C.set(T.joy, { px: -1.95, py: 1.1, pz: 2.85, lx: -3.55, ly: 1.07, lz: 0.3, f: 40 });
  C.to(T.joy + 0.03, T.joy + 0.24, { f: 30 }, 'outBack');
  C.to(T.joy + 0.24, T.sneak, { f: 28.5 }, 'linear');
  // 4. 살금살금 옆에서 따라간다. 펭귄이 멈칫하면 카메라도 멈칫한다
  C.set(T.sneak, { px: -2.75, py: 0.95, pz: 5.1, lx: -2.95, ly: 0.76, lz: 0, f: 28 });
  C.to(T.sneak + 0.06, T.sneak + 0.7, { px: -2.15, lx: -2.35 }, 'io2');
  C.to(T.sneak + 1.02, T.wiggle, { px: -1.35, lx: -1.55 }, 'io2');
  // 5. 엉덩이 뒤 낮은 자리
  C.set(T.wiggle, { px: -4.2, py: 0.62, pz: 1.75, lx: -0.75, ly: 0.68, lz: -0.36, f: 33 });
  C.to(T.wiggle, T.wiggle + 0.95, { px: -4.05, pz: 1.72 }, 'linear');
  C.to(T.wiggle + 0.9, T.wiggle + 1.14, { lz: -0.56, f: 34 }, 'io2');
  // 6. 아래에서 올려다본 도약
  C.set(T.leap, { px: 1.05, py: 0.7, pz: 3.0, lx: -1.3, ly: 1.62, lz: 0, f: 36 });
  C.to(T.leap, T.dive, { px: 1.15, lx: -0.95, ly: 1.66, f: 33 }, 'linear');
  // 7. 옆에서 넓게: 착지, 생선, 구멍이 한눈에
  C.set(T.dive, { px: 0.5, py: 2.1, pz: 8.3, lx: 0.35, ly: 0.95, lz: 0, f: 30 });
  C.to(T.flop + 0.42, T.rim - 0.12, { px: 0.95, py: 1.7, pz: 7.2, lx: 0.85, ly: 0.9 }, 'io2');
  // 8. 구멍 위에서 펭귄을 마주 본다. 등 뒤로 생선이 보인다
  C.set(T.rim, { px: 4.5, py: 1.25, pz: 2.45, lx: 1.28, ly: 0.94, lz: 0.02, f: 36 });
  C.to(T.rim + 0.9, T.behind, { px: 4.2, pz: 2.75, lx: 1.12, ly: 0.86, f: 32.5 }, 'io2');
  // 9. 무대처럼 반듯한 고정 화면. 개그는 여기서 카메라를 움직이지 않는다
  C.set(T.behind, { px: 1.72, py: 1.25, pz: 6.4, lx: 1.72, ly: 0.94, lz: 0, f: 30 });
  C.to(T.splash - 0.06, T.splash + 0.19, { ly: 1.12, pz: 6.9 }, 'out2');
  C.to(T.splash + 0.52, T.splash + 0.94, { px: 1.2, py: 1.1, pz: 4.55, lx: 1.06, ly: 0.8 }, 'io2');
  C.to(T.splash + 0.94, T.home, { pz: 4.4 }, 'linear');
  // 10. 처음의 넓은 화면으로 돌아와 로켓 발사를 본다
  C.set(T.home, WIDE);
  // 11. 눈더미 앞으로 끊어 붙였다가, 뒤로 빠지며 첫 장면에 그대로 이어진다
  C.set(T.close, { px: -3.1, py: 1.35, pz: 5.5, lx: -4.0, ly: 1.02, lz: -0.3, f: 30 });
  C.to(T.close, T.popOut, { px: -3.2, pz: 5.3 }, 'linear');
  C.to(T.popOut, T.popOut + 0.92, WIDE, 'io2');
  return C;
}

const SHAKES = [
  [T.flop, 0.11], [T.flop + 0.35, 0.03], [T.splash, 0.07], [T.rocket, 0.08], [T.pile, 0.06],
];

// 장면마다 해의 방향을 조금씩 바꿔 얼굴이 그늘지지 않게 한다.
// 카메라가 크게 다가가거나 물러나는 순간에도 나눠서, 그림자 지도를 화면에 보이는 만큼만 펼친다
const WIDE_SUN = [-0.42, 0.82, 0.92], STAGE_SUN = [-0.3, 1, 0.75];
const SUNS = [
  [0, WIDE_SUN], [0.5, WIDE_SUN], [T.glam, WIDE_SUN], [T.joy, [0.34, 0.95, 1.05]], [T.sneak, [-0.4, 1, 0.8]], [T.wiggle, [-0.75, 1, 0.35]],
  [T.leap, [0.5, 0.95, 0.9]], [T.dive, [-0.42, 1, 0.75]], [T.rim, [0.62, 1, 0.55]], [T.behind, STAGE_SUN], [T.splash + 0.7, STAGE_SUN],
  [T.home, WIDE_SUN], [T.close, WIDE_SUN], [T.popOut, WIDE_SUN],
];

/** 장면마다 카메라에 보이는 무대를 해의 시점에서 꼭 맞게 감싼다. 장면 안에서는 범위가 고정이라 그림자가 떨리지 않는다 */
function fitShadows(aim, camera) {
  const spots = [];
  for (let x = -8.5; x <= 8.5; x += 0.5) {
    for (let z = -4.4; z <= 2.8; z += 0.45) for (const y of [0, 0.5]) spots.push(new THREE.Vector3(x, y, z));
    if (x > -5.5 && x < 4) for (const y of [1, 1.8, 2.7]) for (const z of [-0.9, 0, 0.8]) spots.push(new THREE.Vector3(x, y, z));
  }
  const p = new THREE.Vector3();
  const shots = SUNS.map(([from, dir], i) => {
    const to = SUNS[i + 1]?.[0] ?? DURATION;
    const look = new THREE.Vector3(...dir).normalize();
    const right = new THREE.Vector3(0, 1, 0).cross(look).normalize(), up = look.clone().cross(right);
    const box = { left: 99, right: -99, bottom: 99, top: -99 };
    for (let k = 0; k <= 8; k++) {
      aim(lerp(from, to - 0.001, k / 8));
      for (const s of spots) {
        p.copy(s).project(camera);
        if (Math.abs(p.x) > 1.06 || Math.abs(p.y) > 1.06 || Math.abs(p.z) > 1) continue;
        const u = s.dot(right), v = s.dot(up);
        box.left = Math.min(box.left, u - 0.3);
        box.right = Math.max(box.right, u + 0.3);
        box.bottom = Math.min(box.bottom, v - 0.3);
        box.top = Math.max(box.top, v + 0.3);
      }
    }
    return { from, look, box };
  });
  // 마지막 장면은 첫 장면으로 이어진다. 같은 범위를 써서 20초와 0초의 그림자를 똑같이 맞춘다
  const a = shots[0].box, z = shots[shots.length - 1].box;
  for (const k in a) a[k] = z[k] = k === 'left' || k === 'bottom' ? Math.min(a[k], z[k]) : Math.max(a[k], z[k]);
  return shots;
}

// 펭귄의 자세가 이어지지 않고 바뀌는 순간들
const CUTS = [T.glam, T.joy, T.sneak, T.wiggle, T.leap, T.dive, T.rim, T.behind, T.splash + 0.1, T.rocket, T.pile - 0.56];

// ── 깃털, 턱받이, 뱃살이 몸을 뒤따라 출렁이는 움직임을 미리 계산해 둔다 ──
const SOFT = ['tuftX', 'tuftZ', 'bib', 'tailX', 'bellyX', 'bellyY', 'bellyZ', 'flapLag'];
const HZ = 120;

function bakeSoftBody(act, penguin) {
  const n = DURATION * HZ, dt = 1 / HZ;
  const data = new Float32Array((n + 1) * SOFT.length);
  const spring = () => ({ x: 0, v: 0 });
  const st = Object.fromEntries(SOFT.map((k) => [k, spring()]));
  const pull = (s, target, w, z) => {
    s.v += (w * w * (target - s.x) - 2 * z * w * s.v) * dt;
    s.x += s.v * dt;
  };
  const crown = new THREE.Vector3(), hip = new THREE.Vector3(), g = new THREE.Vector3(), q = new THREE.Quaternion();
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const last = { crown: new THREE.Vector3(), hip: new THREE.Vector3(), vc: new THREE.Vector3(), vh: new THREE.Vector3(), raise: 0 };
  const p = {};
  const isCut = (t) => CUTS.some((c) => t >= c && t - dt < c);
  // 두 바퀴를 돌려 두 번째 바퀴를 쓴다. 그래야 20초 끝과 0초가 매끈하게 이어진다
  for (let lap = 0; lap < 2; lap++) {
    for (let i = 0; i < n; i++) {
      const t = i * dt;
      layerPenguin(act.sample(t, p), t);
      for (const k of SOFT) if (k !== 'flapLag') p[k] = 0;
      penguin.apply(p, false);
      penguin.root.updateMatrixWorld(true);
      crown.setFromMatrixPosition(penguin.anchors.crown.matrixWorld);
      hip.setFromMatrixPosition(penguin.hips.matrixWorld);
      const fresh = (lap === 0 && i === 0) || isCut(t);
      if (fresh) {
        last.crown.copy(crown);
        last.hip.copy(hip);
        last.vc.set(0, 0, 0);
        last.vh.set(0, 0, 0);
      }
      a.copy(crown).sub(last.crown).divideScalar(dt);
      b.copy(hip).sub(last.hip).divideScalar(dt);
      const jump = last.skip > 0 || fresh;
      const ac = jump ? new THREE.Vector3() : a.clone().sub(last.vc).divideScalar(dt).clampLength(0, 70);
      const ah = jump ? new THREE.Vector3() : b.clone().sub(last.vh).divideScalar(dt).clampLength(0, 70);
      last.skip = fresh ? 1 : Math.max(0, (last.skip ?? 0) - 1);
      last.vc.copy(a);
      last.vh.copy(b);
      last.crown.copy(crown);
      last.hip.copy(hip);

      penguin.head.getWorldQuaternion(q).invert();
      ac.applyQuaternion(q);
      pull(st.tuftX, clamp(-ac.z * 0.011, -0.75, 0.75), 23, 0.2);
      pull(st.tuftZ, clamp(ac.x * 0.011, -0.75, 0.75), 23, 0.2);
      penguin.hips.getWorldQuaternion(q).invert();
      ah.applyQuaternion(q);
      pull(st.bellyX, clamp(-ah.x * 0.0014, -0.07, 0.07), 27, 0.2);
      pull(st.bellyY, clamp(-ah.y * 0.0014, -0.08, 0.08), 27, 0.2);
      pull(st.bellyZ, clamp(-ah.z * 0.0011, -0.05, 0.05), 27, 0.22);
      pull(st.tailX, clamp(ah.y * 0.012, -0.5, 0.5), 21, 0.22);
      // 턱받이: 중력 쪽으로 늘어지되 배를 뚫지는 않는다
      penguin.chest.getWorldQuaternion(q).invert();
      g.set(0, -1, 0).applyQuaternion(q).addScaledVector(ah, -0.016);
      const hang = clamp(Math.atan2(g.z, Math.max(-g.y, -0.35)), 0, 2.1) * (1 - p.ground);
      pull(st.bib, hang, 17, 0.3);
      if (st.bib.x < 0) {
        st.bib.x = 0;
        st.bib.v *= -0.3;
      }
      const raise = (p.lRaise + p.rRaise) / 2;
      const dr = jump ? 0 : (raise - last.raise) / dt;
      pull(st.flapLag, clamp(dr * 0.035, -30, 30), 42, 0.55);
      last.raise = raise;
      if (lap === 1) SOFT.forEach((k, c) => (data[i * SOFT.length + c] = st[k].x));
    }
  }
  SOFT.forEach((_, c) => (data[n * SOFT.length + c] = data[c]));
  return (t, pose) => {
    const f = clamp(t / DURATION) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
    SOFT.forEach((k, c) => {
      pose[k] += lerp(data[i * SOFT.length + c], data[(i + 1) * SOFT.length + c], u);
    });
  };
}

function scheduleEffects(fx, act) {
  const px = (t) => act.value('x', t);
  // 놀라서 폴짝
  fx.puff(T.notice + 0.19, { x: START.x, z: START.z, n: 7, size: 0.085, speed: 1.1, up: 0.25, life: 0.42, seed: 3 });
  // 생선은 반짝반짝, 하늘로 사라진 펭귄은 별이 된다
  fx.twinkle([
    { t: T.glam + 0.05, x: -0.55, y: 0.66, z: 0.1, size: 0.13, life: 0.48 },
    { t: T.glam + 0.16, x: 0.72, y: 0.72, z: 0.15, size: 0.17, life: 0.52 },
    { t: T.glam + 0.3, x: 0.16, y: 0.84, z: 0.0, size: 0.11, life: 0.45 },
    { t: T.glam + 0.4, x: -0.78, y: 0.34, z: 0.3, size: 0.1, life: 0.46 },
    { t: T.glam + 0.48, x: 1.08, y: 0.42, z: 0.2, size: 0.13, life: 0.42 },
    { t: T.glam + 0.54, x: -0.3, y: 0.78, z: 0.1, size: 0.14, life: 0.36 },
    { t: T.rocket + 0.32, x: 2.05, y: 3.4, z: 0, size: 0.5, life: 0.38 },
  ]);
  // 침 한 방울
  fx.drop(T.joy + 0.72, { x: -3.27, y: 0.72, z: 0.72, vx: 0, vy: 0, vz: 0, size: 0.05, life: 0.3 });
  // 박차고 뛰기
  fx.puff(T.launch + 0.02, { x: -2.1, z: 0, n: 12, size: 0.2, speed: 2.6, up: 0.9, life: 0.5, seed: 8, from: Math.PI * 0.55, arc: Math.PI * 0.9 });
  // 철퍼덕
  const land = LAND_X + 0.25;
  fx.puff(T.flop, { x: land, z: 0.05, n: 24, size: 0.27, speed: 4, up: 1.1, life: 0.75, seed: 4 });
  fx.puff(T.flop + 0.02, { x: land, z: 0.05, n: 12, size: 0.16, speed: 5.6, up: 2.2, life: 0.6, seed: 14, drag: 3.6 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    fx.chip(T.flop, { x: land + Math.cos(a) * 0.5, y: 0.1, z: Math.sin(a) * 0.35, vx: Math.cos(a) * 2.4, vy: 3 + (i % 5) * 0.5, vz: Math.sin(a) * 1.6, size: 0.045 + (i % 3) * 0.014 });
  }
  fx.puff(T.flop + 0.35, { x: px(T.flop + 0.35), z: 0, n: 9, size: 0.13, speed: 1.7, up: 0.5, life: 0.45, seed: 5 });
  // 생선도 툭 떨어진다
  fx.puff(T.flop + 1.06, { x: FISH_SPOT.x, z: FISH_SPOT.z, n: 7, size: 0.1, speed: 1.3, up: 0.4, life: 0.42, seed: 6 });
  // 급브레이크: 얼음 부스러기가 앞으로 튄다
  for (let i = 0; i < 26; i++) {
    const t = T.brake + 0.06 + i * 0.016;
    const s = i % 2 ? 1 : -1;
    fx.chip(t, { x: px(t) + 0.42, y: 0.05, z: s * 0.2, vx: 2.6 + (i % 4) * 0.5, vy: 1.3 + ((i * 7) % 5) * 0.34, vz: s * (0.3 + (i % 3) * 0.3), size: 0.036 + (i % 3) * 0.012, life: 0.42 });
  }
  for (let i = 0; i < 5; i++) {
    const t = T.brake + 0.08 + i * 0.07;
    fx.puff(t, { x: px(t) + 0.3, z: 0, n: 3, size: 0.1, speed: 1.2, up: 0.5, life: 0.4, seed: 40 + i, from: -0.8, arc: 1.6 });
  }
  // 식은땀
  for (const [dt, d] of [[0.1, 1], [0.28, -1], [0.46, 1], [0.66, -1]]) {
    const t = T.rim + dt;
    fx.drop(t, { x: RIM_X + 0.05, y: 1.42, z: 0.3 * d, vx: 0.9, vy: 2.1, vz: 1.5 * d, size: 0.055, life: 0.5, gravity: 8 });
    fx.drop(t + 0.03, { x: RIM_X, y: 1.5, z: 0.18 * d, vx: 0.3, vy: 2.7, vz: 1 * d, size: 0.042, life: 0.5, gravity: 8 });
  }
  // 휴~
  fx.breath(T.phew + 0.08, { x: RIM_X + 0.66, y: 0.84, z: 0.02, dx: 0.9, dy: -0.22, dz: -0.95, n: 4, size: 0.075, life: T.behind - T.phew - 0.08 });
  // 생선 발소리
  fx.puff(T.rim + 1.7, { x: FISH_SPOT.x, z: 0.1, n: 6, size: 0.07, speed: 0.9, up: 0.25, life: 0.36, seed: 21 });
  fx.puff(T.behind + 0.33, { x: 0.48, z: 0.1, n: 5, size: 0.065, speed: 0.9, up: 0.25, life: 0.34, seed: 22 });
  fx.puff(T.behind + 0.66, { x: 0.78, z: 0.1, n: 5, size: 0.065, speed: 0.9, up: 0.25, life: 0.34, seed: 23 });
  fx.puff(T.playDead, { x: FISH_SPOT.x, z: 0.1, n: 8, size: 0.1, speed: 1.3, up: 0.35, life: 0.42, seed: 24 });
  // 첨벙. 생선이 카메라를 볼 때쯤엔 물이 모두 가라앉아 있다
  fx.splash(T.splash, { x: 3.0, y: WATER_Y, z: 0, power: 1, column: 0.95, life: 0.7, turn: 0.4 });
  fx.spray(T.splash, { x: 2.95, y: 0, z: 0, n: 72, size: 0.085, out: [0.5, 3.1], up: [3, 6.2], seed: 9, floor: WATER_Y, gravity: 16.5, life: 0.76 });
  fx.spray(T.splash + 0.2, { x: HOLE.x, y: 0.1, z: 0, n: 12, size: 0.065, out: [0.1, 0.7], up: [3, 4.4], seed: 10, radius: 0.15, floor: WATER_Y, gravity: 16.5, life: 0.54 });
  // 뽀글뽀글, 물이 부풀어 오른다
  fx.swell(T.home + 0.08, T.rocket + 0.035, { x: HOLE.x, y: WATER_Y, z: 0.05, height: 0.62 });
  const spots = [[0.1, 0.2], [-0.35, 0.05], [0.4, -0.15], [-0.1, -0.35], [0.25, 0.4], [-0.45, 0.35], [0.05, 0], [0.5, 0.25], [-0.25, -0.2], [0.15, -0.4], [-0.05, 0.15], [0.3, 0.05]];
  spots.forEach(([dx, dz], i) => {
    const t = T.home + 0.02 + i * 0.034;
    fx.bubble(t, { x: HOLE.x + dx, y: WATER_Y + 0.05 + 0.1 * smooth(T.home + 0.1, T.rocket, t), z: HOLE.z + dz, size: 0.075 + (i % 4) * 0.025, life: 0.2 + (i % 3) * 0.03 });
  });
  // 로켓 발사
  fx.splash(T.rocket, { x: HOLE.x, y: WATER_Y, z: 0, power: 1.1, column: 1.75, life: 0.88, turn: 1.7 });
  fx.spray(T.rocket, { x: HOLE.x, y: 0, z: 0, n: 64, size: 0.1, out: [0.4, 2.6], up: [4.5, 9], seed: 13, floor: WATER_Y, life: 1.6 });
  // 눈더미에 푹
  fx.puff(T.pile, { x: PILE.x, y: 0.5, z: PILE.z, n: 24, size: 0.27, speed: 3.1, up: 1.7, life: 0.6, seed: 15, drag: 3.2 });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    fx.clump(T.pile, { x: PILE.x + Math.cos(a) * 0.3, y: 0.5, z: PILE.z + Math.sin(a) * 0.3, vx: Math.cos(a) * 1.9, vy: 2.6 + (i % 5) * 0.6, vz: Math.sin(a) * 1.6, size: 0.05 + (i % 3) * 0.022 });
  }
  fx.collar(T.pile, T.popOut, { x: PILE.x, y: 0.43, z: PILE.z + 0.02 });
  [0.34, 0.5, 0.66].forEach((dt, i) => fx.puff(T.pile + dt, { x: PILE.x, y: 0.5, z: PILE.z, n: 6, size: 0.085, speed: 2.1, up: 0.7, life: 0.34, seed: 60 + i }));
  // 뽁
  fx.puff(T.popOut, { x: PILE.x, y: 0.5, z: PILE.z, n: 16, size: 0.2, speed: 2.2, up: 1.8, life: 0.62, seed: 16, drag: 3.4 });
  fx.puff(T.feet, { x: START.x, z: START.z, n: 10, size: 0.12, speed: 1.7, up: 0.35, life: 0.45, seed: 17 });
  // 부르르
  fx.spray(T.shake, { x: START.x, y: 0.85, z: START.z, n: 34, size: 0.062, out: [1.6, 3.4], up: [0.6, 3.2], seed: 18, span: 0.3, radius: 0.45, floor: 0.02, life: 0.42, gravity: 13 });
  fx.build();
}

export function createDirector(scene) {
  const penguin = createPenguin(), fish = createFish(), world = createWorld(), fx = createEffects();
  scene.add(world.group, penguin.root, fish.root, fx.group);

  const act = penguinAct(), fishy = fishAct(), plan = cameraPlan();
  const soft = bakeSoftBody(act, penguin);
  scheduleEffects(fx, act);
  const skid = createSkid(scene, {});

  const words = {
    growl: createWord('꼬르륵', { in: 0.56, out: 1.44, size: 0.44, colors: ['#fff27d', '#ffb02e'], rise: [-0.04, 0.12, 0.3], tilt: [0.16, -0.06, 0.1], stagger: 0.1, jitter: 1, gap: 0.96 }),
    huh: createWord('!', { in: T.notice, out: T.glam - 0.03, size: 0.62, colors: ['#fff27d', '#ff9f2e'], tilt: [-0.12] }),
    flop: createWord('철퍼덕!', { in: T.flop + 0.02, out: T.brake - 0.1, size: 0.74, colors: ['#ffc2a8', '#ff5f4d'], rise: [0, 0.14, 0.06, 0.2], tilt: [0.14, -0.06, 0.08, -0.14], stagger: 0.035, gap: 1.02 }),
    phew: createWord('휴~', { in: T.phew + 0.02, out: T.behind + 0.2, size: 0.36, colors: ['#ffffff', '#9fdcf7'], rise: [0, 0.1], tilt: [-0.08, 0.1], stagger: 0.12, pop: 'outBack' }),
    poke: createWord('톡', { in: T.tap, out: T.tap + 0.36, size: 0.4, colors: ['#fff27d', '#ffcf3d'], tilt: [-0.12] }),
    plop: createWord('첨벙!', { in: T.splash + 0.04, out: T.splash + 0.5, size: 0.92, colors: ['#f2fdff', '#43bdec'], rise: [0, 0.16, 0.06], tilt: [0.12, -0.06, -0.14], stagger: 0.05, gap: 1.03 }),
  };
  for (const w of Object.values(words)) scene.add(w.group);

  const sun = new THREE.DirectionalLight('#fff0dc', Math.PI * 0.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.025;
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 1.25;
  Object.assign(sun.shadow.camera, { near: 1, far: 34 });
  const hemi = new THREE.HemisphereLight('#c3d6ff', '#e6dcff', Math.PI * 0.6);
  scene.add(sun, sun.target, hemi);
  scene.fog = new THREE.Fog('#d3e8fb', 20, 88);

  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 420);
  const size = new THREE.Vector2(16, 9);
  const pose = {}, fishPose = {}, cam = {}, at = new THREE.Vector3(), screen = new THREE.Vector3();
  const stage = { focus: 5, feet: [0, 0, 1, 0], wave: 0, rings: [9, 9, 9], rays: 0, burst: 0, center: [0.5, 0.5], signHop: 0, signTilt: 0, pileSquash: 0 };

  function aim(t) {
    plan.sample(t, cam);
    let sx = 0, sy = 0;
    for (const [t0, amp] of SHAKES) {
      const a = t - t0;
      if (a < 0 || a > 0.7) continue;
      const k = amp * Math.exp(-a * 7.5);
      sx += k * wobble(a * 1.1, t0);
      sy += k * wobble(a * 1.3, t0 + 5);
    }
    camera.position.set(cam.px + sx, cam.py + sy, cam.pz);
    camera.lookAt(at.set(cam.lx + sx * 0.6, cam.ly + sy * 0.6, cam.lz));
    camera.fov = cam.f;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  const shots = fitShadows(aim, camera);
  let shot = null;

  function update(t) {
    // 배우
    layerPenguin(act.sample(t, pose), t);
    soft(t, pose);
    penguin.root.visible = pose.show > 0.5;
    penguin.apply(pose);
    fishy.sample(t, fishPose);
    fish.apply(fishPose);

    // 카메라
    aim(t);

    // 해
    let now = shots[0];
    for (const s of shots) if (t >= s.from) now = s;
    if (now !== shot) {
      shot = now;
      sun.position.copy(shot.look).multiplyScalar(17);
      Object.assign(sun.shadow.camera, shot.box).updateProjectionMatrix();
    }

    // 무대
    penguin.hips.getWorldPosition(at);
    const near = pose.show > 0.5 ? clamp(1 - (at.y - 0.45) / 0.35) : 0;
    stage.feet = [at.x, at.z, 0.43 * lerp(0.7, 1, near), near];
    stage.focus = Math.hypot(cam.px - cam.lx, cam.py - cam.ly, cam.pz - cam.lz);
    const inGlam = t >= T.glam && t < T.joy, inLeap = t >= T.leap && t < T.dive;
    stage.rays = inGlam ? 1 : 0;
    stage.burst = inLeap ? 1 : 0;
    if (inGlam) at.set(0.25, 0.32, 0.1);
    else at.set(pose.x + 0.35, pose.y + 1.0, pose.z);
    screen.copy(at).project(camera);
    stage.center[0] = screen.x * 0.5 + 0.5;
    stage.center[1] = screen.y * 0.5 + 0.5;
    stage.wave = Math.max(t > T.splash ? Math.exp(-(t - T.splash) * 1.9) : 0, t > T.rocket ? Math.exp(-(t - T.rocket) * 1.9) : 0) * smooth(DURATION, 19, t);
    [T.splash + 0.02, T.splash + 0.28, T.splash + 0.58].forEach((a, i) => {
      const b = a - T.splash + T.rocket;
      stage.rings[i] = t > b ? (t - b) * 1.15 + 0.1 : t > a ? (t - a) * 1.15 + 0.1 : 9;
    });
    const hop = (a, h, d) => (t > a && t < a + d ? h * bump(a, a + d, t) : 0);
    stage.signHop = hop(T.flop + 0.03, 0.26, 0.3) + hop(T.flop + 0.33, 0.07, 0.17) + hop(T.splash + 0.04, 0.07, 0.18) + hop(T.pile + 0.05, 0.04, 0.16);
    stage.signTilt = t > T.flop ? 0.16 * Math.exp(-(t - T.flop) * 4) * Math.sin((t - T.flop) * 17) : 0;
    stage.pileSquash = t > T.pile && t < T.pile + 1 ? Math.exp(-(t - T.pile) * 7) * Math.cos((t - T.pile) * 22) : t > T.popOut ? -Math.exp(-(t - T.popOut) * 7) * Math.cos((t - T.popOut) * 20) * 0.7 : 0;
    world.update(t, stage, camera, size);

    // 효과
    fx.update(t, camera);
    skid(LAND_X + 0.1, Math.min(act.value('x', clamp(t, T.flop, T.rim)) - 0.1, RIM_X), t < T.flop ? 0 : 0.85 * (1 - smooth(T.rim + 1.2, T.tap, t)));

    // 글자
    words.growl.update(t, at.set(-2.5, 0.78, 0.55), camera);
    words.huh.update(t, at.set(START.x + 0.92, 1.72, START.z), camera);
    words.flop.update(t, at.set(-1.45, 2.08, 0.4), camera);
    if (t < T.behind) words.phew.update(t, at.set(RIM_X + 0.5, 1.5, -0.62), camera);
    else words.phew.update(t, at.set(RIM_X + 0.92, 1.62, 0), camera);
    words.poke.update(t, at.set(0.98, 1.5, 0.5), camera);
    words.plop.update(t, at.set(3.02, 1.75, 0.9), camera);
  }

  return { update, camera, size, sun, acts: { act, fishy, plan }, penguin, fish };
}
