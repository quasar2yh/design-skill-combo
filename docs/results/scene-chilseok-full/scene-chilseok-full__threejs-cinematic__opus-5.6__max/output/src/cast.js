// 배역과 동선. 한 걸음에 2/3초, 두 사람의 발이 같은 순간에 거울처럼 닿는다.
import * as THREE from 'three';
import { Figure, loadMeshes, EYE } from './people.js';
import { makeProps } from './props.js';
import { STEP, STRIDE, worldTime } from './timeline.js';
import { deckY } from './bridge.js';
import { clamp, lerp, smooth, DEG } from './core.js';

const V = STRIDE / STEP, STANCE = 1.2;

// 일정하게 걷는 동안의 발 디딤. first: 짝수 걸음(0) 또는 홀수 걸음(1)에 닿는 발
const plants = (T0, T1, first) => {
  const out = [];
  for (let n = Math.floor(T0 / STEP) - 3; n * STEP < T1 + 2 * STEP; n++) if ((((n % 2) + 2) % 2) === first) out.push({ on: n * STEP, off: (n + STANCE) * STEP, s: V * (n * STEP - T0) + STANCE * 0.5 * STRIDE });
  return out;
};

// 손 모으기(공수)와 맞잡기: [x, y, z], 손끝 방향 hd, 손바닥 방향 pd (x 는 바깥이 +)
export const POSE = {
  lift: { L: [.215, .815, .185], R: [-.050, 1.030, .225], hd: [-.10, -.80, .62], pd: [-.85, -.10, -.50], out: .9 },   // 한 손으로 치맛자락을 살짝 들고
  bow: { L: [.040, 1.030, .225], R: [-.030, 1.042, .252], hd: [-.95, -.18, .30], pd: [-.25, -.25, -.95], out: 1.1 },
};

export function makeCast() {
  const geo = loadMeshes(), goneP = { value: 0 }, props = makeProps(geo, goneP), group = new THREE.Group();
  group.matrixAutoUpdate = false;
  const C = { geo, group, eye: EYE, g: new Figure(geo, 'm'), j: new Figure(geo, 'f'), props, lamp: props.lampP };
  group.add(C.g.root, C.j.root, props.group);
  C.show = (g, j, ox) => { C.g.root.visible = !!g; C.j.root.visible = !!j; props.group.visible = !!ox; };
  C.oxAt = (x, y, z, yaw, T) => props.poseOx(x, y, z, yaw, worldTime(T));
  C.lanternAt = (x, y, z, yaw, T, k) => { props.poseLantern(x, y, z, yaw, worldTime(T)); props.halo.material.uniforms.uA.value = k * props.glow.value; };
  C.fade = (k) => { C.g.gone.value = C.j.gone.value = k; };
  // 디딘 발 밑의 새가 살짝 내려앉는다
  C.feet = (out, ...who) => { out.forEach((q) => q.set(0, 0, 0, 0)); let n = 0; for (const f of who) if (f.root.visible) for (const h of [f.shoeL, f.shoeR]) { const m = h.matrixWorld.elements, F = h === f.shoeL ? f.fl : f.fr; out[n++].set(m[12], m[14], F.w, 0); } };
  const walkG = { L: plants(10, 12, 1), R: plants(10, 12, 0) }, walkJ = { L: plants(12, 14, 0), R: plants(12, 14, 1) };

  // 숏 3: 견우는 동쪽(+x)으로
  C.walkG = (T, x0) => C.g.update({
    T, t: worldTime(T), step: STEP, par: -1, walk: 1, x0, dir: 1, s: V * (T - 10), ground: deckY, ...walkG, lean: .055,
    wind: { k: .55, back: .42, arch: 0 }, hold: 0, arm: { a: .03, e: .34, ab: .20, in: .10 },
    head: { yaw: -.20, pitch: -.02 + .02 * Math.cos(T / STEP * Math.PI * 2), roll: 0 }, lid: 1 - blink(T - 11.35), look: [0, .1],
  });
  // 숏 4: 직녀는 서쪽(-x)으로
  C.walkJ = (T, x0) => C.j.update({
    T, t: worldTime(T), step: STEP, par: 1, walk: 1, x0, dir: -1, s: V * (T - 12), ground: deckY, ...walkJ, lean: .045,
    wind: { k: 1, back: 1, arch: 1 }, hold: 1, hands: POSE.lift, extR: .085, arm: { a: 0, e: 1.1, ab: .2, in: -.3, sw: .1 },
    head: { yaw: .20, pitch: -.03 + .018 * Math.cos(T / STEP * Math.PI * 2), roll: 0 }, lid: 1 - blink(T - 13.2), look: [0, .1],
  });

  // 숏 5·6: 걸음을 늦추어 다리 가운데서 마주 서고, 두 손을 맞잡는다
  const GAP = .405, T1 = 14.25, T2 = 15.05;                       // 몸 중심에서 가운데까지, 감속 구간
  const run = (T) => { const u = clamp((T - T1) / (T2 - T1)); return V * (T - 14 - Math.max(0, T - T1) + (T2 - T1) * (u - u * u * u + .5 * u * u * u * u)); };
  const END = run(20), x0 = GAP + END;
  const odd = [{ on: 12.667, off: 13.467, s: -V * 1.333 + .396 }, { on: 14, off: 14.74, s: .396 }, { on: 15.22, off: 99, s: END - .012, lift: .035, land: .2 }];
  const even = [{ on: 13.333, off: 14.133, s: -V * .667 + .396 }, { on: 14.667, off: 99, s: END + .050, lift: .055, land: .6 }];
  const clasp = (sgn, d, k) => (sgn > 0
    ? { L: [.088, 1.056, d - .112], R: [-.088, 1.056, d - .112], hd: [-.16, .06, 1], pd: [.10, 1, .05], out: .42 }       // 견우: 아래에서 받쳐 든다
    : { L: [.078, 1.094, d - .104], R: [-.078, 1.094, d - .104], hd: [-.14, -.10, 1], pd: [.06, -1, -.05], out: .50 });    // 직녀: 위에 얹는다
  C.meet = (T, o = {}) => {
    const t = worldTime(T), s = run(T), d = x0 - s, w = 1 - smooth(14.55, 15.25, T), hold = smooth(14.20, 14.96, T), reach = Math.min(d, .47 + .1 * (1 - hold));
    const sw = .10 * Math.exp(-Math.max(0, T - 14.9) * 2.2) * Math.sin(Math.max(0, T - 14.9) * 5.2) * smooth(14.8, 15.1, T);      // 멈추면 옷자락이 앞으로 쏠렸다 돌아온다
    const close = smooth(15.3, 17.6, T), wind = (k, b) => ({ k: lerp(k, .30, smooth(14.5, 15.3, T)), back: lerp(b, .10, smooth(14.5, 15.35, T)), arch: 1 - smooth(14.3, 15.5, T) * .82 });
    const mood = smooth(14.5, 15.2, T) * (1 - .65 * smooth(16, 17, T)), base = { T, t, step: STEP, walk: w, s, ground: deckY, hold, swing: sw };
    C.g.update({ ...base, par: -1, x0: -x0, dir: 1, L: odd, R: even, lean: .05 + .05 * close, wind: wind(.55, .42), hands: clasp(1, reach), grip: hold > .6, arm: { a: .03, e: .34, ab: .20, in: .10 },
      head: { yaw: 0, pitch: -.06 - .10 * smooth(14.4, 15.2, T) - .05 * close, roll: .03 * close }, lid: 1 - blink(T - 15.62) - .22 * smooth(15.2, 15.8, T), look: [0, -.25], mood });
    C.j.update({ ...base, par: 1, x0: x0, dir: -1, L: even, R: odd, lean: .045 + .05 * close, wind: wind(1, 1), hands: lerpPose(POSE.lift, clasp(-1, reach), smooth(14.1, 14.85, T)), hold: 1, extR: .085 * w, arm: { a: 0, e: 1.1, ab: .2, in: -.3, sw: .1 },
      head: { yaw: 0, pitch: .02 + .07 * smooth(14.4, 15.2, T), roll: -.04 * close }, lid: 1 - blink(T - 15.38) - .30 * smooth(16.4, 17.2, T), look: [0, .30], mood, tear: clamp((T - 16.02) / 1.35) });
  };
  return C;
}
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const lerpPose = (a, b, k) => ({ L: mix3(a.L, b.L, k), R: mix3(a.R, b.R, k), hd: mix3(a.hd, b.hd, k), pd: mix3(a.pd, b.pd, k), out: lerp(a.out, b.out, k) });
const blink = (x) => Math.exp(-(x * x) / .0035);
