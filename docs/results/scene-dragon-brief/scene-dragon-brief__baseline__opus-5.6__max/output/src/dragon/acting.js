// 20초 연기. 모든 값은 시간 t(초)의 순수 함수라서 어느 시점이든 바로 그릴 수 있다.
//  0.0 잠 / 5.2 눈 뜸 / 7.6 고개 듦 / 10.4 일어섬 / 12.9 날개 활짝 / 13.2 포효 / 14.9 도약 / 20 하늘로
import { track, clamp, mix, smooth, pulse } from '../util.js';
import { SLEEP, STAND } from './poses.js';

let groundFn = () => 0;
export const setGround = (g) => { groundFn = g; };
export const ground = (x, z) => groundFn(x, z);

export const LAUNCH = 14.92;
export const SHED = [7.42, 10.5]; // 몸의 눈이 떨어지는 구간 (셰이더와 입자가 함께 쓴다)
const BEAT = 1.36; // 날갯짓 한 번(초)

// 몸 중심은 바닥에서 하늘까지 끊김 없는 한 곡선이다 (14.76 웅크림의 바닥, 15.08 발이 떨어짐)
const T = {
  x: track([[7.9, SLEEP.root.x], [9.3, 2.6], [10.6, 0], [15.08, 0], [16.2, 0.6], [17.3, 4.0], [18.05, 7.4], [18.55, 6.4], [19.03, -2.5], [19.43, -14.5], [20, -35], [21.5, -92]]),
  y: track([[7.8, SLEEP.root.y], [8.8, 2.6], [9.7, 4.5], [10.6, 5.75], [11.3, 5.9], [12.8, 6.25], [13.85, 6.15], [14.6, 4.15], [14.76, 4.0], [15.08, 6.3], [15.5, 10.0], [16.2, 18.5], [17.2, 34], [18.1, 49.5], [18.65, 57.5], [19.15, 62], [20, 66], [21.5, 70]]),
  z: track([[7.9, SLEEP.root.z], [10.6, 0.4], [13.85, 0.4], [14.6, 1.75], [14.76, 1.85], [15.08, -1.1], [15.5, -8.2], [16.2, -25], [17.2, -56], [18.1, -91], [18.65, -112], [19.15, -126], [20, -138], [21.5, -146]]),
  pitch: track([[7.7, 0], [9.0, 13], [9.9, 9], [10.8, 4], [12.9, 11], [13.85, 9], [14.6, -5], [14.76, -4], [15.25, 27], [15.9, 26], [17.2, 27], [18.15, 20], [18.95, 7], [20, 5]]),
  roll: track([[7.8, SLEEP.root.roll], [8.9, 4], [9.9, -2], [10.7, 0], [16.2, 0], [17.3, -5], [18.05, -14], [18.57, -36], [19.02, -54], [19.6, -61], [21.5, -60]]),
  yaw: track([[17.45, 0], [18.12, 6], [18.62, 26], [19.02, 50], [19.42, 68], [20, 80], [21.5, 88]]), // 마지막 선회: 해 앞에서 두 날개의 넓은 면을 보여 준다
  spineYaw: track([[7.6, SLEEP.spine.yaw], [9.1, 24], [10.1, 4], [10.8, 0]]),
  spinePitch: track([[7.7, 0], [8.9, 16], [10.1, 6], [12.9, 10], [13.85, 8], [14.65, -8], [15.25, 13], [15.8, 4], [20, 4]]),
  neckYaw: track([[7.6, [6, 8, 7]], [9.2, [4, 5, 4]], [10.2, [1.5, 2, 1]], [10.9, [0, 0, 0]], [16.2, [0, 0, 0]], [17.8, [0.5, 0.6, 0.5]], [18.9, [2.6, 3.0, 2.4]], [20, [1.6, 2.0, 1.6]]]),
  neckPitch: track([[7.6, [8, 9, 0]], [9.6, [10, 9, -7]], [10.5, [11.5, 8, -9]], [11.3, [9, 6, -7]], [12.2, [11, 7, -9]], [13.15, [13, 6, -3]], [13.85, [12, 6, -5]], [14.65, [7, 5, -8]], [15.3, [-1, -2, -2]], [16.2, [0.5, -1, -2.5]], [20, [0.5, -0.5, -2]]]),
  headYaw: track([[7.45, SLEEP.head.yaw], [8.9, 270], [10.0, 208], [10.9, 180]]),
  headPitch: track([[4.0, SLEEP.head.pitch], [6.9, SLEEP.head.pitch], [7.8, 1], [9.1, 12], [9.9, 7], [10.9, 0], [12.3, -4], [13.1, 18], [13.8, 23], [14.45, 3], [14.76, 0], [15.3, 16], [16.4, 14], [20, 10]]),
  headRoll: track([[7.2, SLEEP.head.roll], [8.9, -6], [10.0, 0]]),
  jaw: track([[8.4, 0], [9.2, 6], [10.0, 1], [12.8, 1], [13.2, 33], [13.88, 35], [14.32, 6], [14.6, 3], [15.0, 14], [15.6, 6], [20, 4]]),
  tailYaw: track([[7.9, SLEEP.tail.yaw], [9.5, [7, 11, 13]], [10.8, [2, 5, 8]], [12.2, [-1, 2, 6]], [13.9, [0, 3, 5]], [15.3, [0, 0, 0]], [18.2, [0, 0, 0]], [19.3, [-1.5, -3, -4]], [21.5, [-1, -2, -3]]]),
  tailPitch: track([[7.9, SLEEP.tail.pitch], [9.7, [-6, 1, 2]], [12.4, [-3, 1, 4]], [14.7, [0, 1, 2]], [15.5, [-5, -3, -1]], [16.4, [-3, -1, 1]], [20, [-2, 0, 1]]]),
};
// 목은 머리 쪽부터 천천히 들리고(1 = 선 자세), 꼬리는 뿌리부터 들려 끝이 늦게 따라온다(1 = 바닥에 누움)
const neckUp = (t) => (s) => smooth(7.85 - 0.4 * s, 10.55 - 0.3 * s, t);
const tailLay = (t) => (s) => 1 - smooth(14.0 + 0.75 * s, 14.95 + 0.75 * s, t);

// 발: [시각, [x, z, 들림, yaw, meta]]
const foot = (sl, st, t0, t1, lift = 0.9) => {
  const tr = track([[t0, [sl.x, sl.z, sl.yaw, sl.meta, sl.splay]], [t1, [st.x, st.z, st.yaw, st.meta, st.splay]]]);
  return (t) => { const v = tr(t), k = smooth(t0, t1, t); return { x: v[0], z: v[1], yaw: v[2], meta: v[3], splay: v[4], lift: Math.sin(Math.PI * k) * lift }; };
};
const FEET = {
  armL: foot(SLEEP.arms.L, STAND.arms.L, 8.15, 8.85), armR: foot(SLEEP.arms.R, STAND.arms.R, 8.9, 9.7),
  legL: foot(SLEEP.legs.L, STAND.legs.L, 9.0, 9.75), legR: foot(SLEEP.legs.R, STAND.legs.R, 9.55, 10.3),
};
const AIR = { arm: track([[LAUNCH + 0.0, 0], [LAUNCH + 0.55, 1]]), leg: track([[LAUNCH + 0.14, 0], [LAUNCH + 0.85, 1]]) };

const wing = (S, k) => ({
  elev: track([[7.6, S.elev], [8.9, 34], [10.1, 70], [10.7, 74], [11.35, 84], [12.15, 62], [12.9, 27], [13.35, 33], [13.9, 32], [14.5, 46], [LAUNCH - 0.06, 72]]),
  sweep: track([[7.6, S.sweep], [10.0, 0], [11.4, -8], [12.8, -5], [14.4, 6], [LAUNCH, 0]]),
  twist: track([[7.6, S.twist], [10.0, 0], [11.5, 14], [12.7, 46], [13.6, 48], [14.4, 12], [LAUNCH, 0]]), // 활짝 펼 때는 앞깃을 세워 막 전체가 해를 가린다
  elbow: track([[7.6, S.elbow], [9.9, 1], [10.55, 1], [11.35, 0.55], [12.2, 0.12], [12.8, 0], [13.9, 0], [14.5, 0.22], [LAUNCH, 0.04]]),
  wrist: track([[7.6, S.wrist], [9.9, 1], [10.7, 1], [11.5, 0.78], [12.3, 0.28], [12.95, 0], [13.9, 0], [14.5, 0.14], [LAUNCH, 0]]),
  curl: track([[7.6, S.curl], [9.9, 2], [11.4, -7], [12.4, -10], [12.95, 6], [13.4, 2], [14.4, -7], [LAUNCH, -10]]),
  flex: track([[7.6, S.flex], [9.9, 0], [LAUNCH, 0]]),
  droop: track([[7.6, S.droop], [9.9, 0], [LAUNCH, 0]]),
  fan: track([[7.6, S.fan], [9.9, 1], [LAUNCH, 0]]),
  lag: k,
});
const WL = wing(SLEEP.wings.L, 0), WR = wing(SLEEP.wings.R, 0.05);

const BILLOW = track([[7.5, 0.1], [10.8, 0.1], [11.6, -0.9], [12.5, -1.3], [12.95, 1.5], [13.4, 0.7], [14.0, 0.8], [14.6, -0.6], [LAUNCH, -1.1]]);

const soft = (x) => (x + Math.sqrt(x * x + 0.05)) * 0.5; // 모서리 없는 max(x, 0): 팔꿈치가 끝까지 펴질 때 딱 멈추지 않는다
// 날갯짓. ph: 0 = 가장 높이 든 순간, 0→0.46 내려치기, 나머지 올리기
function flap(t, amp, glide) {
  let ph = (t - LAUNCH) / BEAT;
  ph -= Math.floor(ph);
  const D = 0.44, w = ph < D ? (ph / D) * Math.PI : Math.PI + ((ph - D) / (1 - D)) * Math.PI;
  const c = Math.cos(w), s = Math.sin(w); // s>0 내려치는 중
  const up = soft(-s), dn = soft(s), lagUp = soft(-Math.sin(w - 0.55)), lagDn = soft(Math.sin(w - 0.45));
  const k = amp * (1 - glide);
  return {
    elev: mix(12 + c * 48 * k, 11, glide), twist: mix(-15 * dn * k + 17 * up * k, 3, glide), sweep: mix(-7 * dn * k + 9 * up * k, 1, glide),
    elbow: 0.34 * up * k + 0.03, wrist: 0.26 * lagUp * k + 0.01, curl: mix(11 * lagDn * k - 13 * lagUp * k, 5, glide),
    billow: mix(1.9 * lagDn * k - 0.9 * lagUp * k, 0.9, glide), bob: -Math.sin(w - 0.5) * k, c, s,
  };
}

// 눈: 첫 햇살에 실눈 → 크게 뜬 뒤 동공이 가늘게 조인다
const LID = track([[5.0, 0], [5.28, 0.16], [5.5, 0.12], [5.95, 0.92], [6.4, 0.86], [7.4, 0.9]]);
const PUPIL = track([[5.3, 1], [5.9, 0.95], [6.55, 0.16], [7.2, 0.22], [9, 0.3]]);
const LOOK_X = track([[5.9, -0.1], [6.3, -0.1], [6.55, 0.28], [7.2, 0.3], [8, 0]]), LOOK_Y = track([[5.9, -0.1], [6.5, 0.05], [8, 0]]);

export function act(t) {
  const br = Math.sin((t / 3.6) * Math.PI * 2 - 0.6); // 잠결의 깊은 숨
  const calm = 1 - smooth(7.4, 9.2, t);
  const fly = smooth(LAUNCH + 0.05, LAUNCH + 0.65, t); // 땅의 연기 → 하늘의 연기
  const glide = smooth(18.6, 19.2, t);
  const F = flap(t, mix(1.15, 0.92, smooth(15.5, 17, t)), glide);
  const wf = smooth(LAUNCH - 0.2, LAUNCH + 0.08, t);
  const roar = pulse(12.9, 13.2, 13.88, 14.25, t);
  const wob = (f, a) => Math.sin(t * f + a);

  const root = {
    x: T.x(t), y: T.y(t) + F.bob * 0.75 * fly + br * 0.05 * calm, z: T.z(t),
    yaw: 180 + 1.6 * wob(1.3, 0) * smooth(8, 9, t) * (1 - smooth(14, 15, t)) + T.yaw(t),
    pitch: T.pitch(t) + F.bob * -3.2 * fly, roll: T.roll(t),
  };
  // 지면 높이를 몸 높이에 반영 (정상이 살짝 기울어 있어도 발이 뜨지 않게)
  const g0 = groundFn(root.x, root.z);
  root.y += g0 * (1 - smooth(14.6, 15.3, t));

  const limb = (kind, side, local) => {
    const f = FEET[kind + side](t), air = AIR[kind](t);
    const push = kind === 'leg' ? smooth(14.72, LAUNCH + 0.16, t) : smooth(14.62, LAUNCH - 0.02, t);
    return {
      x: f.x, y: groundFn(f.x, f.z) + 0.42 + f.lift, z: f.z, yaw: f.yaw, splay: f.splay,
      meta: mix(mix(f.meta, 98, push), 158, air), pitch: mix(mix(f.lift * -18, -18, push), -128, air) + 6 * air * wob(3, kind.length), air, local,
    };
  };
  const wingAt = (W, side) => {
    const u = t - W.lag, quiver = roar * Math.sin(t * 38 + side) * 0.5 + 0.5 * Math.sin(t * 2.1 + side * 2) * smooth(12.6, 13.2, t) * (1 - wf);
    return {
      elev: mix(W.elev(u), F.elev, wf) + quiver + br * 0.5 * calm, sweep: mix(W.sweep(u), F.sweep, wf), twist: mix(W.twist(u), F.twist, wf),
      elbow: mix(W.elbow(u), F.elbow, wf), wrist: mix(W.wrist(u), F.wrist, wf), curl: mix(W.curl(u), F.curl, wf) + quiver * 0.6,
      flex: W.flex(u) * (1 - wf), droop: W.droop(u) * (1 - wf), fan: W.fan(u), pron: 0, open: 0,
    };
  };

  const waveAmp = mix(0.5 * smooth(8.5, 10, t), 1.5, fly);
  const pose = {
    root, breath: br * calm + roar * 1.6 + smooth(11.8, 12.8, t) * (1 - smooth(12.95, 13.7, t)) * 1.4,
    spine: { yaw: T.spineYaw(t), pitch: T.spinePitch(t) + F.bob * 2.4 * fly, roll: mix(SLEEP.spine.roll, 0, smooth(7.8, 10.0, t)) },
    neck: {
      yaw: T.neckYaw(t).slice(), pitch: T.neckPitch(t).slice(), roll: 0, drape: 0,
      wave: (i, n, ax) => (ax ? (F.bob * -1.1 * fly * Math.cos(i * 0.35) + 0.22 * wob(1.7, i * 0.4) * smooth(9, 10, t) + roar * 0.35 * Math.sin(t * 34 + i)) : 0.35 * wob(1.1, i * 0.35) * smooth(8.6, 10, t)),
    },
    neckDown: SLEEP.neck, neckUp: neckUp(t),
    head: { yaw: T.headYaw(t) + 1.5 * wob(0.9, 1) * smooth(9.4, 10.4, t) + (root.yaw - 180) * fly + 16 * smooth(18.0, 18.7, t), pitch: T.headPitch(t) + br * 0.25 * calm + roar * 0.7 * Math.sin(t * 41), roll: T.headRoll(t) + 1.2 * wob(1.2, 2) * smooth(9.4, 10.4, t) + root.roll * 0.4 * fly },
    jaw: Math.max(T.jaw(t) + roar * 1.4 * Math.sin(t * 47), 0),
    tail: {
      yaw: T.tailYaw(t).slice(), pitch: T.tailPitch(t).slice(), roll: 0, drape: tailLay(t),
      wave: (i, n, ax) => {
        const s = (i + 1) / n;
        return ax ? (0.9 * wob(2.0, -i * 0.5) * waveAmp * s * mix(0.15, 1, smooth(14.2, 15.4, t)) - F.bob * 1.6 * fly * Math.cos(i * 0.5)) : (1.5 * wob(1.5, -i * 0.42) * waveAmp * s + 0.5 * calm * Math.sin(t * 1.1 - i * 0.6) * smooth(0.6, 1, s));
      },
    },
    arms: { L: limb('arm', 'L', [1.55, 3.25, 1.9]), R: limb('arm', 'R', [1.55, 3.25, 1.9]) },
    legs: { L: limb('leg', 'L', [1.75, 3.9, -7.3]), R: limb('leg', 'R', [1.75, 3.9, -7.3]) },
    wings: { L: wingAt(WL, 0), R: wingAt(WR, 1) },
  };
  const bil = mix(BILLOW(t), F.billow, wf);
  const membrane = {
    billow: [bil, bil], time: t,
    fold: [clamp(pose.wings.L.wrist * 1.1), clamp(pose.wings.R.wrist * 1.1)],
  };
  const lid = LID(t) * (1 - pulse(6.86, 6.95, 7.0, 7.12, t) * 0.9);
  const eye = { open: lid * (1 - roar * 0.45), pupil: PUPIL(t), lookX: LOOK_X(t), lookY: LOOK_Y(t), haw: smooth(5.55, 6.15, t) };
  return { pose, membrane, eye, roar, flap: F, fly, breath: br * calm };
}
