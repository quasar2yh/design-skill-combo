// 20초 연기 대본. 펭귄과 생선이 언제 어떤 포즈를 취하는지 모두 여기에 적는다.
//
//  0.0 배에서 꼬르륵  →  2.3 눈부신 생선  →  3.3 반짝이는 눈  →  4.3 살금살금  →  6.0 엉덩이 씰룩
//  7.4 위풍당당 도약  →  8.5 철퍼덕! 생선은 공중으로  →  10.2 구멍 앞에서 아슬아슬, 휴~
// 12.3 생선이 뒤에서 "톡"  →  14.7 첨벙!  →  16.4 로켓처럼 발사  →  17.8 눈더미에 거꾸로  →  다시 처음으로
import { Choreo, TAU, bump, clamp, ease, lerp, smooth } from './anim.js';
import { FISH_REST } from './fish.js';
import { PENGUIN_REST } from './penguin.js';
import { PILE } from './world.js';

export const DURATION = 20;

/** 이야기의 마디. 연기, 카메라, 효과, 글자가 모두 이 시각을 함께 쓴다 */
export const T = (() => {
  const glam = 2.35, joy = 3.27, sneak = 4.3, wiggle = 6.0, leap = 7.39, dive = 8.42;
  const flop = dive + 0.2, rim = flop + 1.54, behind = rim + 2.0;
  const tap = behind + 1.14, fall = tap + 0.72, splash = fall + 0.58, playDead = splash + 1.62;
  const home = playDead + 0.2, rocket = home + 0.42, pile = rocket + 0.96, popOut = pile + 0.98;
  return {
    rumble: 0.45, notice: 1.98, glam, joy, sneak, wiggle, launch: leap - 0.12, leap, dive, flop, brake: flop + 0.88,
    rim, phew: rim + 1.46, behind, tap, fall, splash, playDead,
    home, rocket, close: pile - 0.24, pile, popOut, feet: popOut + 0.3, shake: popOut + 0.42,
  };
})();

export const START = { x: -3.7, z: 0.25 };
export const FISH_SPOT = { x: 0.2, z: 0.1 };
export const RIM_X = 1.66; // 구멍 앞에 멈춰 선 자리
export const LAND_X = -1.12; // 배로 떨어지는 자리
const WIGGLE_X = -1.95;

// 시작 포즈이자 마지막 포즈: 배고파서 축 처진 모습
const HOME = {
  ...PENGUIN_REST,
  x: START.x, z: START.z, yaw: 24, sq: 0.97, chestPitch: 7, headPitch: 9,
  lRaise: 18, rRaise: 18, lSwing: 4, rSwing: 4,
  lid: 0.36, lidTilt: 0.7, lookY: -0.45, browA: 1, browTilt: 0.42,
};

// 손으로 잡은 포즈 위에 얹는 반복 동작의 세기
const LAYERS = { rumble: 0, flap: 0, wiggle: 0, windmill: 0, kick: 0, shake: 0, chew: 0, tremble: 0, flutter: 0, sway: 0, show: 1 };

// 살금살금: 두 걸음, 멈칫, 두 걸음
const STEPS = [0.02, 0.34, 1.02, 1.34].map((s) => T.sneak + s);
const STEP_LEN = 0.32;
const STRIDE = (WIGGLE_X - START.x) / (STEPS.length - 0.5);

const both = (pose) => {
  const out = {};
  for (const k in pose) for (const side of ['l', 'r']) out[side + k] = pose[k];
  return out;
};

export function penguinAct() {
  const A = new Choreo({ ...HOME, ...LAYERS });

  // ── 1. 꼬르륵 ──
  A.to(0.04, 0.4, { sq: 1.01, headPitch: 3, chestPitch: 3 }, 'sine');
  A.to(0.44, 0.52, { rumble: 1 }, 'out2');
  A.to(0.42, 0.58, { sq: 0.92, headPitch: 17, chestPitch: 5, lid: 0.16, lidTilt: 0.85, lookY: -0.9, eyeS: 1.06, browTilt: 0.55, brow: 0.5, ...both({ Raise: 48 }) }, 'outBack');
  // 두 날개로 배를 감싸 쥔다 (짧은 팔은 만화처럼 늘인다)
  A.to(0.66, 0.88, both({ Raise: 12, Swing: 58, Bend: -46, Twist: 0, Long: 1.8 }), 'outBackSoft');
  A.to(0.9, 1.3, { headRoll: -5 }, 'sine');
  A.to(1.3, 1.48, { rumble: 0 }, 'out2');
  A.to(1.4, 1.72, { headPitch: 13, headRoll: 9, sq: 0.94, chestPitch: 10, lid: 0.48, lidTilt: 0.9, lookY: -0.45, eyeS: 1, browTilt: 0.62, brow: 0.1 }, 'io2');
  // 어? 저게 뭐지
  A.to(1.84, 1.9, { eyeOpen: 0.06 }, 'in2');
  A.set(1.9, { lid: 0, lidTilt: 0, lookY: 0.1, lookX: 0.5 });
  A.to(1.9, 1.97, { eyeOpen: 1 }, 'out2');
  A.to(1.94, 2.12, {
    yaw: 46, headYaw: 8, headPitch: -6, headRoll: 0, chestPitch: -2, sq: 1.14, eyeS: 1.14, pupil: 0.84,
    browTilt: 0.12, brow: 0.9, ...both({ Raise: 62, Swing: 6, Bend: 2, Twist: 42, Long: 1 }),
  }, 'outBack');
  A.to(1.96, 2.07, { y: 0.16 }, 'out2');
  A.to(2.07, 2.18, { y: 0 }, 'in2');
  A.to(2.18, 2.24, { sq: 0.93 }, 'out2');
  A.to(2.24, 2.5, { sq: 1.02 }, 'jelly');

  // ── 3. 반짝이는 눈, 침 ──
  let b = T.joy;
  A.set(b, {
    yaw: 46, headYaw: 6, headPitch: -2, chestPitch: 0, sq: 1, y: 0, sparkle: 1, pupil: 1, eyeS: 1.08, lookX: 0, lookY: 0,
    beak: 0.2, beakS: 1.1, brow: 0.8, browTilt: 0.22, blush: 0.9, ...both({ Raise: 30, Swing: 30 }),
  });
  A.to(b + 0.03, b + 0.24, { beak: 0.95, beakS: 1.22, sq: 1.07, eyeS: 1.2, brow: 1.1, blush: 1 }, 'outBack');
  A.to(b + 0.14, b + 0.26, { flap: 1 }, 'out2');
  A.to(b + 0.18, b + 0.7, { drool: 1 }, 'io2');
  A.set(b + 0.72, { drool: 0 });
  A.to(b + 0.7, b + 0.79, { flap: 0 }, 'io2');
  A.to(b + 0.78, b + 0.94, {
    beak: 0, beakS: 1, sparkle: 0, eyeS: 1, sq: 0.94, headPitch: 9, headYaw: 20, lid: 0.43, lidTilt: -0.62, browTilt: -0.42, brow: -0.25,
    lookX: 0.5, pupil: 0.84, blush: 0.75, ...both({ Raise: 24, Swing: 46 }),
  }, 'outBack');

  // ── 4. 살금살금 (발걸음은 아래 sneak 이 만든다) ──
  b = T.sneak;
  A.set(b, {
    yaw: 68, chestPitch: 13, headPitch: -8, headYaw: -6, sq: 0.97, beak: 0, lid: 0.43, lidTilt: -0.62, browTilt: -0.42, brow: -0.25, pupil: 0.84,
    lookX: 0.7, lookY: -0.1, ...both({ Raise: 48, Swing: 100, Bend: -30, Twist: 80 }),
  });
  // 멈칫, 카메라를 힐끗
  A.to(b + 0.68, b + 0.76, { headYaw: -48, headPitch: -2, lookX: -0.3, lookY: 0, lid: 0.3, lidTilt: -0.3, brow: 0.3 }, 'outBack');
  A.to(b + 0.95, b + 1.03, { headYaw: -6, headPitch: -8, lookX: 0.7, lookY: -0.1, lid: 0.43, lidTilt: -0.62, brow: -0.25 }, 'io2');

  // ── 5. 엉덩이 씰룩씰룩 ──
  b = T.wiggle;
  A.set(b, {
    x: WIGGLE_X, y: 0, z: 0, yaw: 82, pitch: 22, pivotY: 0.1, pivotZ: 0.05, sq: 0.98, lift: 0.07, chestPitch: -6, headPitch: -16, headYaw: 0, headRoll: 0,
    ...both({ Raise: 40, Swing: -16, Bend: 10, Twist: 42, fx: 0.06, fYaw: 24 }),
  });
  A.to(b + 0.04, b + 0.28, { pitch: 38, sq: 0.88, lift: 0.14, ...both({ Raise: 58 }) }, 'outBack');
  A.to(b + 0.22, b + 0.36, { wiggle: 1 }, 'io2');
  A.to(b + 0.86, b + 0.97, { wiggle: 0 }, 'io2');
  A.to(b + 0.93, b + 1.13, { sq: 0.76, pitch: 24, x: WIGGLE_X - 0.17, lift: 0.03, tremble: 1, lid: 0.3, ...both({ Swing: -74, Raise: 46 }) }, 'out3');
  A.to(T.launch, T.leap, { sq: 1.36, pitch: 60, x: -1.3, y: 0.85, tremble: 0, plant: 0, ...both({ fPitch: 60 }) }, 'in2');

  // ── 6. 위풍당당 도약 (느린 화면) ──
  b = T.leap;
  A.set(b, {
    x: -1.95, y: 0.72, z: 0.05, yaw: 58, pitch: 54, pivotY: 0.55, pivotZ: 0, sq: 1.16, lift: 0.02, headPitch: -40, headYaw: -12, chestPitch: -8, plant: 0,
    beak: 1, beakS: 1.24, sparkle: 1, pupil: 1, eyeS: 1.16, lid: 0, lidTilt: 0, lookX: 0, lookY: 0, brow: 0.5, browTilt: -0.24, blush: 1,
    ...both({ Raise: 84, Swing: -14, Bend: 6, Twist: 78, fx: 0, fy: -0.06, fz: -0.12, fPitch: 72 }), flutter: 1,
  });
  A.to(b, T.dive, { x: -1.15, pitch: 74, headPitch: -52 }, 'linear');
  A.to(b, b + 0.56, { y: 1.18, sq: 1.08 }, 'out3');
  A.to(b + 0.7, T.dive, { y: 0.9 }, 'in2');

  // ── 7. 철퍼덕! 생선 밑으로 미끄러진다 ──
  const slide = (u) => 1 - (1 - u) ** 2.35;
  A.set(T.dive, {
    x: -1.78, y: 1.45, z: 0, yaw: 70, pitch: 80, pivotY: 0.45, sq: 1.14, headPitch: -46, headYaw: -20, chestPitch: -6, ground: 1, flutter: 0,
    beak: 1, beakS: 1.36, sparkle: 1, ...both({ Raise: 96, Swing: -20 }),
  });
  A.to(T.dive, T.flop, { x: LAND_X, y: 0, pitch: 92 }, 'in2');
  b = T.flop;
  A.set(b, { eyeMode: 'squeeze', sparkle: 0 });
  A.to(b, b + 0.04, { fz: 0.56, fx: 1.28, sq: 1.1, beak: 0, beakS: 1.1, headPitch: -62, ...both({ Raise: 112, Swing: 24 }) }, 'out2');
  A.to(b, b + 1.42, { x: RIM_X }, slide);
  A.to(b + 0.09, b + 0.23, { fz: 1.15, fx: 0.94, sq: 1.02, y: 0.2, headPitch: -56 }, 'out2');
  A.to(b + 0.23, b + 0.35, { y: 0 }, 'in2');
  A.to(b + 0.35, b + 0.41, { fz: 0.82, fx: 1.1 }, 'out2');
  A.to(b + 0.41, b + 0.72, { fz: 1, fx: 1, sq: 1 }, 'elastic');
  // 잡은 줄 알고 냠냠
  A.set(b + 0.28, { eyeMode: 'happy' });
  A.to(b + 0.28, b + 0.42, { chew: 1, headYaw: -30, ...both({ Raise: 74, Swing: 0 }) }, 'io2');
  A.to(b + 0.66, b + 0.72, { chew: 0 }, 'io2');
  A.set(b + 0.72, { eyeMode: 'open', eyeOpen: 0.1, pupil: 0.8, lookX: 0.4, lookY: -0.2, browTilt: 0.1, brow: 0.2, eyeS: 1 });
  A.to(b + 0.72, b + 0.78, { eyeOpen: 1 }, 'out2');
  // 구멍이다! 급브레이크: 벌떡 서서 뒤로 버틴다
  A.to(b + 0.83, b + 0.92, { pupil: 0.3, eyeS: 1.16, beak: 1, beakS: 1.3, brow: 1, browTilt: 0.35, lookX: 0.3, headYaw: -14 }, 'outBack');
  A.to(T.brake, b + 1.14, {
    pitch: -30, headPitch: 18, chestPitch: 12, plant: 1, windmill: 1,
    lfz: 0.34, rfz: 0.24, ...both({ fy: 0, fPitch: -16, fx: 0.02, Swing: 0, Raise: 84, Twist: 42 }),
  }, 'outBackSoft');
  A.to(b + 1.3, T.rim + 0.04, { pitch: 16, lfz: 0.04, rfz: 0, ...both({ fPitch: 0 }) }, 'in2');

  // ── 8. 아슬아슬, 휴~ ──
  b = T.rim;
  A.set(b, {
    x: RIM_X, y: 0, z: 0, ground: 0, yaw: 76, pitch: 14, pivotY: 0, pivotZ: 0.28, lift: 0.07, sq: 1.05, chestPitch: 4, headPitch: -6, headYaw: 0,
    lfz: 0.02, rfz: 0, ...both({ fx: 0, fy: 0, fPitch: 0, fYaw: 10 }), windmill: 1,
  });
  [[0.16, 27, -16], [0.38, -12, 12], [0.58, 21, -12], [0.76, -6, 6], [0.92, 6, -3]].forEach(([e, pitch, headPitch], i, all) => {
    A.to(b + (i ? all[i - 1][0] : 0), b + e, { pitch, headPitch }, i ? 'io2' : 'out2');
  });
  A.to(b + 0.82, b + 1.02, { windmill: 0 }, 'io2');
  A.to(b + 0.92, b + 1.06, { pitch: 0, headPitch: 0, sq: 1, beak: 0.1, beakS: 1, eyeS: 1.06, pupil: 0.62, ...both({ Raise: 42 }) }, 'io2');
  for (const k of [1.08, 1.24]) {
    A.to(b + k, b + k + 0.05, { eyeOpen: 0.05 }, 'in2');
    A.to(b + k + 0.05, b + k + 0.11, { eyeOpen: 1 }, 'out2');
  }
  A.to(b + 1.22, T.phew - 0.04, { sq: 1.08, headPitch: -8, pupil: 0.9, ...both({ Raise: 30 }) }, 'sine');
  A.set(T.phew, { eyeMode: 'calm', pupil: 1 });
  A.to(T.phew, T.phew + 0.28, { sq: 0.91, headPitch: 9, headRoll: 7, chestPitch: 7, beak: 0.34, browTilt: 0.3, brow: 0.3, blush: 0.9, lRaise: 16 }, 'out3');
  // 날개로 이마를 쓱쓱
  A.to(T.phew - 0.08, T.phew + 0.14, { rRaise: 146, rSwing: -44, rBend: 24, rTwist: 20, rLong: 1.42 }, 'outBackSoft');
  A.to(T.phew + 0.2, T.phew + 0.34, { rBend: 8, rRaise: 138 }, 'sine');
  A.to(T.phew + 0.34, T.phew + 0.5, { rBend: 24, rRaise: 146 }, 'sine');

  // ── 9. 안심한 등 뒤에서 ──
  A.set(T.behind, { yaw: 82, headYaw: -10, beak: 0.08, sway: 1 });
  A.to(T.behind + 0.02, T.behind + 0.32, { rRaise: 20, rSwing: 4, rBend: 5, rTwist: 42, rLong: 1, sq: 0.97, headRoll: 3, headPitch: 3, chestPitch: 2 }, 'io2');
  b = T.tap;
  A.set(b, { eyeMode: 'dot', sway: 0, beak: 0, browA: 0, headRoll: 0 });
  A.to(b, b + 0.07, { pitch: 3.5, sq: 1.05, headPitch: 0, headYaw: -14, chestPitch: 0, blush: 0.2, ...both({ Raise: 12, Swing: 0 }) }, 'outBack');
  A.to(b + 0.07, b + 0.13, { plant: 0 }, 'linear');
  // 상황 파악이 안 된 얼굴로 카메라를 본다
  A.to(b + 0.2, b + 0.36, { headYaw: -60 }, 'io2');
  // 통나무처럼 뻣뻣하게 넘어간다
  A.to(T.fall, T.splash, { pitch: 104 }, 'in3');
  A.to(T.splash - 0.2, T.splash + 0.1, { y: -1.3, x: RIM_X + 0.25 }, 'in2');
  A.set(T.splash + 0.1, { show: 0 });

  // ── 10. 물속에서 로켓처럼 튀어나와 눈더미에 거꾸로 ──
  b = T.rocket;
  A.set(b, {
    show: 1, x: 3.0, y: -1.4, z: 0, yaw: 40, pitch: -6, roll: 0, pivotY: 0.75, pivotZ: 0, sq: 1.42, lift: 0, plant: 0, browA: 1, brow: 1, browTilt: 0.35,
    eyeMode: 'open', eyeOpen: 1, pupil: 0.28, eyeS: 1.16, beak: 0.9, beakS: 1.3, headYaw: 0, headPitch: -6, headRoll: 0, chestPitch: 0, blush: 0.6,
    ...both({ Raise: 6, Bend: 0, fz: -0.08, fy: -0.14, fPitch: 74 }),
  });
  A.to(b, b + 0.3, { y: 7.5, x: 2.2 }, 'linear');
  b = T.pile;
  A.set(b - 0.56, { x: PILE.x + 0.4, z: PILE.z - 0.02, y: 8, pitch: 180, yaw: 20, sq: 1.24, eyeMode: 'squeeze', ...both({ Raise: 30, fy: -0.02, fz: 0, fPitch: 20 }) });
  A.to(b - 0.44, b, { y: -0.3, x: PILE.x }, 'in2');
  A.to(b, b + 0.05, { sq: 0.72 }, 'out2');
  A.to(b + 0.05, b + 0.5, { sq: 1 }, 'elastic');
  A.to(b, b + 0.06, both({ fx: 0.1, fYaw: 34, fPitch: -8 }), 'out2');
  // 다리를 쭉 뻗고 바둥바둥
  A.to(b + 0.2, b + 0.34, both({ fy: -0.24, fx: 0.03 }), 'outBack');
  A.to(b + 0.26, b + 0.36, { kick: 1 }, 'out2');
  A.to(b + 0.74, b + 0.82, { kick: 0 }, 'io2');
  A.to(b + 0.8, T.popOut, { sq: 0.76, ...both({ fy: -0.04 }) }, 'io2');
  // 뽁! 공중제비로 제자리에 돌아온다
  b = T.popOut;
  A.to(b, T.feet, { pitch: 360, yaw: 24 }, 'io2');
  A.to(b, T.feet, { x: START.x, z: START.z }, 'linear');
  A.to(b, b + 0.13, { y: 0.95, sq: 1.16 }, 'out2');
  A.to(b + 0.13, T.feet, { y: 0, ...both({ fx: 0, fy: 0, fYaw: 14, fPitch: 0 }) }, 'in2');
  b = T.feet;
  A.set(b, { pitch: 0, pivotY: 0, plant: 1 });
  A.to(b, b + 0.05, { sq: 0.7, lift: 0.02, ...both({ Raise: 70 }) }, 'out2');
  A.to(b + 0.05, b + 0.2, { sq: 1.05, lift: 0.05 }, 'outBack');
  // 부르르 털고
  A.to(T.shake, T.shake + 0.06, { shake: 1, headPitch: 6, ...both({ Raise: 58 }) }, 'out2');
  A.to(T.shake + 0.24, T.shake + 0.42, { shake: 0 }, 'io2');
  const calm = T.shake + 0.38;
  A.set(calm, { eyeMode: 'open', eyeOpen: 0.08, pupil: 1, eyeS: 1, beak: 0, beakS: 1, lid: 0.3, lidTilt: 0.7, lookX: 0, lookY: -0.45 });
  A.to(calm, calm + 0.08, { eyeOpen: 1 }, 'out2');
  // 다시 배고픈 처음 자세로. 20초와 0초가 정확히 이어진다
  const rest = {};
  for (const k in HOME) if (k !== 'eyeOpen' && typeof HOME[k] === 'number' && A.value(k, calm) !== HOME[k]) rest[k] = HOME[k];
  A.to(calm, DURATION - 0.02, rest, 'io2');
  return A;
}

/** 살금살금 걷기: 발이 땅에서 미끄러지지 않게 세계 좌표로 계산한다 */
function sneak(p, t) {
  const feet = { l: 0, r: 0 }, lift = { l: 0, r: 0 }, toe = { l: 0, r: 0 };
  let body = 0, up = 0, roll = 0;
  STEPS.forEach((t0, i) => {
    const who = i % 2 ? 'r' : 'l';
    const u = clamp((t - t0) / STEP_LEN);
    if (u <= 0) return;
    const move = ease.io2(clamp((u - 0.08) / 0.62));
    feet[who] = lerp(i === 0 ? 0 : (i - 1) * STRIDE, (i + 1) * STRIDE, move);
    const from = i === 0 ? 0 : (i - 0.5) * STRIDE;
    body = lerp(from, (i + 0.5) * STRIDE, ease.io2(clamp((u - 0.12) / 0.74)));
    lift[who] = 0.25 * Math.sin(Math.PI * clamp((u - 0.04) / 0.7)) ** 0.9;
    toe[who] = 46 * Math.sin(Math.PI * clamp(u / 0.94)) ** 0.7;
    up = bump(0.04, 0.72, u) * 0.13 - bump(0.66, 1, u) * 0.07;
    roll = (who === 'l' ? -1 : 1) * bump(0, 0.9, u) * 6;
  });
  p.x = START.x + body;
  p.z = lerp(START.z, 0, smooth(T.sneak, T.wiggle - 0.1, t));
  p.sq *= 1 + up;
  p.lift += Math.max(0, up) * 0.55;
  p.roll += roll;
  const yaw = (p.yaw * Math.PI) / 180;
  for (const [k, side] of [['l', 1], ['r', -1]]) {
    const dx = feet[k] - body;
    p[`${k}fz`] += dx * Math.sin(yaw);
    p[`${k}fx`] += side * dx * Math.cos(yaw);
    p[`${k}fy`] += lift[k] + Math.sin((toe[k] * Math.PI) / 180) * 0.1;
    p[`${k}fPitch`] += toe[k];
  }
  // 도둑고양이 손: 걸음에 맞춰 번갈아 까딱
  p.lSwing += up * 90 + roll * 1.6;
  p.rSwing += up * 90 - roll * 1.6;
  p.headPitch -= up * 40;
}

/** 손으로 잡은 포즈에 떨림, 날갯짓, 걸음 같은 반복 동작을 더한다 */
export function layerPenguin(p, t) {
  const s = (hz, ph = 0) => Math.sin(TAU * (hz * t + ph));
  p.sq *= 1 + 0.01 * s(0.5);

  if (p.rumble > 0) {
    const r = p.rumble;
    p.bellyW += r * 0.05 * s(9);
    p.bellyX += r * 0.035 * s(7, 0.2);
    p.bellyY += r * 0.03 * s(11, 0.4);
    p.sq *= 1 + r * 0.014 * s(9, 0.5);
    p.x += r * 0.008 * s(13);
    p.lRaise += r * 3 * s(9);
    p.rRaise += r * 3 * s(9, 0.5);
  }
  if (p.flap > 0) {
    const f = p.flap;
    p.lRaise += f * (26 + 34 * s(6.5));
    p.rRaise += f * (26 + 34 * s(6.5));
    p.sq *= 1 + f * 0.045 * s(3.25, 0.1);
    p.y += f * 0.05 * Math.abs(s(3.25));
    p.headRoll += f * 4 * s(1.6);
  }
  if (t >= T.sneak && t < T.wiggle) sneak(p, t);
  if (p.wiggle > 0) {
    // 점점 빨라지는 씰룩임
    const u = t - T.wiggle - 0.22;
    const ph = TAU * (2.7 * u + 1.5 * u * u);
    const w = p.wiggle * Math.sin(ph);
    p.hipsYaw += w * 24;
    p.hipsRoll += w * 13;
    p.chestYaw -= w * 17;
    p.chestRoll -= w * 9;
    p.headYaw -= w * 5;
    p.bx += w * 0.06;
    p.tailY -= p.wiggle * Math.cos(ph) * 0.6;
    p.lRaise -= w * 8;
    p.rRaise += w * 8;
  }
  if (p.tremble > 0) {
    p.bx += p.tremble * 0.012 * s(23);
    p.hipsYaw += p.tremble * 3 * s(17);
  }
  if (p.flutter > 0) {
    p.lRaise += p.flutter * 9 * s(5.5);
    p.rRaise += p.flutter * 9 * s(5.5, 0.1);
    p.lfz += p.flutter * 0.05 * s(4);
    p.rfz -= p.flutter * 0.05 * s(4);
    p.headRoll += p.flutter * 2.5 * s(1.1);
  }
  if (p.chew > 0) {
    p.beak += p.chew * 0.16 * (0.5 + 0.5 * s(5.2));
    p.headSq *= 1 + p.chew * 0.028 * s(5.2);
  }
  if (p.windmill > 0) {
    // 두 날개를 반대 위상으로 크게 돌린다
    const w = p.windmill, a = TAU * 3.1 * t;
    for (const [k, ph] of [['l', 0], ['r', Math.PI * 0.8]]) {
      p[`${k}Raise`] = lerp(p[`${k}Raise`], 92 + 62 * Math.sin(a + ph), w);
      p[`${k}Swing`] = lerp(p[`${k}Swing`], 52 * Math.cos(a + ph), w);
    }
  }
  // 앞으로 쏠리면 발끝으로 선다
  if (t >= T.rim && t < T.fall) {
    const k = Math.max(0, p.pitch) * 1.15;
    p.lfPitch += k;
    p.rfPitch += k;
    const h = Math.sin((k * Math.PI) / 180) * 0.24;
    p.lfy += h;
    p.rfy += h;
    p.lift += h * 0.7;
  }
  if (p.sway > 0) {
    p.headRoll += p.sway * 3 * s(0.9);
    p.sq *= 1 + p.sway * 0.014 * s(1.4);
  }
  // 눈더미에 거꾸로 박히면 머리는 그대로 있고 몸만 위에서 눌린다
  if (t >= T.pile && t < T.popOut + 0.13) p.y -= Math.max(0, 1 - p.sq) * 1.45;
  if (p.kick > 0) {
    // 거꾸로 박혀 있으니 발의 '아래'가 하늘 쪽이다. 두 발을 번갈아 내지른다
    const k = p.kick, a = s(4.4), c = s(4.4, 0.25);
    p.lfy -= k * 0.13 * a;
    p.rfy += k * 0.13 * a;
    p.lfx += k * 0.07 * c;
    p.rfx -= k * 0.07 * c;
    p.lfz += k * 0.14 * c;
    p.rfz -= k * 0.14 * c;
    p.lfPitch += k * 42 * c;
    p.rfPitch -= k * 42 * c;
    // 엉덩이만 흔들고 가슴은 반대로 돌려서, 눈 속에 박힌 머리는 제자리에 있다
    p.hipsRoll += k * 9 * a;
    p.hipsYaw += k * 8 * c;
    p.chestRoll -= k * 9 * a;
    p.chestYaw -= k * 8 * c;
    p.lRaise += k * 14 * s(4.4, 0.1);
    p.rRaise -= k * 14 * s(4.4, 0.1);
  }
  if (p.shake > 0) {
    const k = p.shake;
    p.hipsYaw += k * 17 * s(9);
    p.chestYaw += k * 12 * s(9, -0.1);
    p.headYaw += k * 20 * s(9, -0.2);
    p.headRoll += k * 8 * s(9, 0.1);
    p.lRaise += k * 16 * s(9, 0.3);
    p.rRaise -= k * 16 * s(9, 0.3);
    p.bellyX += k * 0.05 * s(9, 0.4);
  }
  return p;
}

export function fishAct() {
  const F = new Choreo({ ...FISH_REST, x: FISH_SPOT.x, z: FISH_SPOT.z });

  // ── 펭귄이 떨어진 충격으로 공중에 뜬다 ──
  const t0 = T.flop + 0.03, t1 = T.flop + 1.06;
  const arc = (u) => 4 * u * (1 - u);
  F.set(t0, { cy: 0.18 });
  F.to(t0, t1, { spin: 720 }, 'linear');
  F.to(t0, t1, { cy: 2.05 }, arc); // 포물선: 끝나면 아래에서 cy 를 되돌린다
  F.set(t1, { cy: 0, spin: 0 });
  F.to(t0, t0 + 0.1, { curl: -44, sq: 1.12 }, 'out2');
  F.to(t0 + 0.1, t1 - 0.05, { curl: 30 }, 'sine');
  F.to(t1, t1 + 0.05, { sq: 0.9, curl: -26 }, 'out2');
  F.to(t1 + 0.03, t1 + 0.16, { y: 0.2, curl: 24 }, 'out2');
  F.to(t1 + 0.16, t1 + 0.28, { y: 0 }, 'in2');
  F.to(t1 + 0.28, t1 + 0.5, { curl: 0, sq: 1 }, 'elastic');

  // ── 사실은 멀쩡하다: 펭귄이 안심하는 사이 벌떡 ──
  let b = T.rim + 1.28;
  F.set(b, { dead: 0, tongue: 0, lid: 0.95, lookX: 0.5, eyeS: 1.25 });
  F.to(b, b + 0.14, { lid: 0.4, eyeS: 1 }, 'outBack');
  F.to(b + 0.08, b + 0.2, { curl: -34, sq: 0.92 }, 'out2');
  F.to(b + 0.2, b + 0.4, { tip: 0, roll: 0, bend: 5, curl: 0, sq: 1.16 }, 'outBackSoft');
  F.to(b + 0.2, b + 0.31, { y: 0.34 }, 'out2');
  F.to(b + 0.31, b + 0.42, { y: 0 }, 'in2');
  F.to(b + 0.42, b + 0.48, { sq: 0.84, tailFan: 1.2 }, 'out2');
  F.to(b + 0.48, b + 0.74, { sq: 1, tailFan: 1, lid: 0.44 }, 'elastic');

  // ── 콩, 콩 다가가서 ──
  const hop = (a, x) => {
    F.to(a, a + 0.07, { sq: 0.82, bend: 12, tailFan: 1.25 }, 'out2');
    F.to(a + 0.07, a + 0.17, { sq: 1.14, bend: -4, tailFan: 0.86 }, 'out2');
    F.to(a + 0.07, a + 0.27, { x }, 'linear');
    F.to(a + 0.07, a + 0.17, { y: 0.24 }, 'out2');
    F.to(a + 0.17, a + 0.27, { y: 0 }, 'in2');
    F.to(a + 0.27, a + 0.32, { sq: 0.86, tailFan: 1.2 }, 'out2');
    F.to(a + 0.32, a + 0.5, { sq: 1, bend: 5, tailFan: 1 }, 'elastic');
  };
  b = T.behind;
  hop(b + 0.06, 0.48);
  hop(b + 0.39, 0.78);
  // 펭귄 등을 쓱 보고
  F.to(b + 0.72, b + 0.8, { lookX: 0.9, lookY: 0.15 }, 'io2');
  F.to(b + 0.86, b + 1.02, { finL: -40, bend: -9 }, 'io2');
  // 톡. 지느러미를 쭉 뻗어 등을 건드린다
  b = T.tap;
  F.to(b - 0.07, b, { finL: 96, bend: 17, tip: 6, finLong: 1.75 }, 'in2');
  F.to(b + 0.12, b + 0.26, { finL: 58, bend: 6, tip: 0, finLong: 1 }, 'out2');
  F.to(b + 0.28, b + 0.46, { finL: 0, bend: -5, lookX: -0.5, lookY: 0.75 }, 'io2'); // 딴청
  // 첨벙! 움찔
  b = T.splash;
  F.to(b - 0.22, b - 0.1, { lookX: 0.9, lookY: -0.1 }, 'io2');
  F.to(b, b + 0.06, { lid: 1, sq: 0.88 }, 'out2');
  F.to(b + 0.06, b + 0.34, { sq: 1 }, 'elastic');
  F.to(b + 0.26, b + 0.34, { lid: 0.44 }, 'io2');
  // 구멍을 들여다보고
  F.to(b + 0.34, b + 0.5, { bend: 34, tip: 11, lookX: 0.9, lookY: -0.5 }, 'outBackSoft');
  // 카메라를 본다. 끔뻑
  F.to(b + 0.68, b + 0.8, { bend: 3, tip: 0, lookX: 0, lookY: 0, lid: 0.42 }, 'outBack');
  F.to(b + 1.06, b + 1.1, { lid: 1 }, 'in2');
  F.to(b + 1.14, b + 1.2, { lid: 0.42 }, 'out2');
  // 아무 일 없었다는 듯 원래 자리에 드러눕는다
  const d = T.playDead;
  F.to(d - 0.26, d - 0.2, { sq: 0.82, bend: 10 }, 'out2');
  F.to(d - 0.2, d - 0.1, { sq: 1.14, y: 0.42, bend: -6 }, 'out2');
  F.to(d - 0.2, d, { x: FISH_SPOT.x }, 'linear');
  F.to(d - 0.18, d, { tip: 90, roll: -58, bend: 0 }, 'io2');
  F.to(d - 0.1, d, { y: 0 }, 'in2');
  F.to(d, d + 0.04, { sq: 0.92, curl: -18 }, 'out2');
  F.to(d + 0.04, d + 0.3, { sq: 1, curl: 0 }, 'elastic');
  F.set(d + 0.06, { dead: 1, eyeS: 1.3 });
  F.to(d + 0.06, d + 0.2, { eyeS: 1, tongue: 1 }, 'outBackHard');
  // 펭귄이 솟구칠 때 살짝 들썩
  b = T.rocket;
  F.to(b + 0.04, b + 0.14, { y: 0.16, curl: -16 }, 'out2');
  F.to(b + 0.14, b + 0.25, { y: 0, curl: 10 }, 'in2');
  F.to(b + 0.25, b + 0.5, { curl: 0, lookX: 0, lookY: 0, lid: 0 }, 'out2');
  return F;
}
