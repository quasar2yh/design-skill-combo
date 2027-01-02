// 애니메이션 도구: 이징, 포즈 타임라인, 난수.
// 모든 움직임은 시간 t(0~20초)의 함수라서, 어느 시점이든 같은 그림이 나온다.

export const DEG = Math.PI / 180;
export const TAU = Math.PI * 2;

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** [a, b] 구간에서 0→1→0 으로 부풀었다 가라앉는 값 */
export const bump = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return Math.sin(Math.PI * t);
};

const back = (s) => (t) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
const elastic = (period, decay) => (t) =>
  t <= 0 ? 0 : t >= 1 ? 1 : 1 - 2 ** (-decay * t) * Math.cos((t * TAU) / period);

export const ease = {
  linear: (t) => t,
  in2: (t) => t * t,
  in3: (t) => t ** 3,
  in4: (t) => t ** 4,
  out2: (t) => 1 - (1 - t) ** 2,
  out3: (t) => 1 - (1 - t) ** 3,
  out4: (t) => 1 - (1 - t) ** 4,
  io2: (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2),
  io3: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2),
  io4: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (2 - 2 * t) ** 4 / 2),
  sine: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t),
  outBack: back(1.9),
  outBackSoft: back(1.1),
  outBackHard: back(3.4),
  inBack: (t) => 1 - back(2.2)(1 - t),
  elastic: elastic(0.42, 7),
  elasticSoft: elastic(0.55, 6),
  jelly: elastic(0.28, 5.5),
  bounce: (t) => {
    const n = 7.5625;
    const d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  },
};

/**
 * 포즈 타임라인. 채널마다 "언제부터 언제까지 어떤 값으로" 움직임을 쌓는다.
 *   act.to(0.4, 0.7, { headPitch: 20, beak: 0.3 }, 'outBack')
 * 적지 않은 채널은 마지막 값을 그대로 유지한다.
 */
export class Choreo {
  constructor(defaults) {
    this.tracks = {};
    this.keys = Object.keys(defaults);
    for (const k of this.keys) this.tracks[k] = [{ t0: -1, t1: -1, a: defaults[k], b: defaults[k], f: ease.linear }];
  }

  value(k, t) {
    const segs = this.tracks[k];
    let i = segs.length - 1;
    while (i > 0 && segs[i].t0 > t) i--;
    const s = segs[i];
    if (t >= s.t1) return s.b;
    if (typeof s.b !== 'number') return s.a;
    return s.a + (s.b - s.a) * s.f((t - s.t0) / (s.t1 - s.t0));
  }

  to(t0, t1, pose, easing = 'io2') {
    const f = typeof easing === 'function' ? easing : ease[easing];
    if (!f) throw new Error(`모르는 이징: ${easing}`);
    for (const k in pose) {
      const segs = this.tracks[k];
      if (!segs) throw new Error(`모르는 채널: ${k}`);
      if (segs[segs.length - 1].t0 > t0 + 1e-6) throw new Error(`${k}: ${t0}초 동작이 시간 순서에 맞지 않음`);
      segs.push({ t0, t1, a: this.value(k, t0), b: pose[k], f });
    }
    return this;
  }

  /** t 에서 곧바로 값을 바꾼다 (컷이 바뀌는 순간, 표정 교체 등) */
  set(t, pose) {
    for (const k in pose) {
      const segs = this.tracks[k];
      if (!segs) throw new Error(`모르는 채널: ${k}`);
      if (segs[segs.length - 1].t0 > t + 1e-6) throw new Error(`${k}: ${t}초 전환이 시간 순서에 맞지 않음`);
      segs.push({ t0: t, t1: t, a: pose[k], b: pose[k], f: ease.linear });
    }
    return this;
  }

  sample(t, out = {}) {
    for (const k of this.keys) out[k] = this.value(k, t);
    return out;
  }
}

/** 씨앗이 같은 난수: 새로고침해도 매번 같은 물방울과 눈가루가 나온다 */
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 부드러운 1차원 흔들림 (카메라 흔들기용), -1~1 */
export function wobble(t, seed = 0) {
  return (
    Math.sin(t * 31.7 + seed * 12.9) * 0.5 +
    Math.sin(t * 53.3 + seed * 4.1) * 0.3 +
    Math.sin(t * 17.1 + seed * 7.7) * 0.2
  );
}
