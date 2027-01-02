// 기기 성능에 맞춰 화질 단계를 고르고, 재생 중에도 끊기면 낮춘다.
// 시간은 늘 실제 시계를 따르므로 어떤 단계에서도 한 바퀴는 20초다.
import { SHOTS } from './director.js';

// scale: 화면 대비 내부 해상도, steps: 빛줄기 표본, step: 보케 간격, rain: 빗줄기 비율
// taps: 바닥 반사 표본 수, aniso·gap·jit: 표본 하나가 읽는 영역의 길쭉한 정도와 크기, 흔드는 폭
export const TIERS = [
  { scale: 1.0, msaa: 4, refl: 0.5, taps: 14, aniso: 8, gap: 1.15, jit: 0.2, fog: 6, steps: 20, beam: 0.5, maxCoc: 15, step: 1.1, rain: 1, shadow: 2048, sharp: 0 },
  { scale: 0.9, msaa: 4, refl: 0.5, taps: 9, aniso: 8, gap: 1.15, jit: 0.2, fog: 4, steps: 16, beam: 0.5, maxCoc: 15, step: 1.4, rain: 0.9, shadow: 2048, sharp: 0.08 },
  { scale: 0.8, msaa: 2, refl: 0.5, taps: 7, aniso: 4, gap: 1.1, jit: 0.2, fog: 3, steps: 14, beam: 0.5, maxCoc: 15, step: 1.7, rain: 0.8, shadow: 1024, sharp: 0.1 },
  { scale: 0.68, msaa: 2, refl: 0.5, taps: 6, aniso: 1, gap: 0.55, jit: 0.2, fog: 3, steps: 12, beam: 0.5, maxCoc: 15, step: 2.0, rain: 0.7, shadow: 1024, sharp: 0.14 },
  { scale: 0.56, msaa: 2, refl: 0.45, taps: 5, aniso: 1, gap: 0.55, jit: 0.2, fog: 2, steps: 10, beam: 0.5, maxCoc: 15, step: 2.3, rain: 0.6, shadow: 1024, sharp: 0.18 },
  { scale: 0.45, msaa: 2, refl: 0.45, taps: 5, aniso: 1, gap: 0.55, jit: 0.2, fog: 2, steps: 9, beam: 0.45, maxCoc: 15, step: 2.5, rain: 0.5, shadow: 1024, sharp: 0.2 },
  { scale: 0.3, msaa: 2, refl: 0.4, taps: 4, aniso: 1, gap: 0.55, jit: 0.2, fog: 2, steps: 8, beam: 0.4, maxCoc: 14, step: 2.8, rain: 0.4, shadow: 512, sharp: 0.2 },
];
// 그래픽카드 없이 CPU 로만 그리는 환경(가상 머신 등). 화면 자체를 작게 두고 형태도 성기게 만든다
export const SOFT = { scale: 1, msaa: 0, refl: 0.5, taps: 5, aniso: 1, gap: 0.55, jit: 0.2, fog: 2, steps: 8, beam: 0.4, maxCoc: 14, step: 2.4, rain: 0.3, shadow: 512, sharp: 0.1 };
export function gpuName(gl) {
  const name = String(gl.getParameter(gl.RENDERER));
  const x = /^webkit/i.test(name) && gl.getExtension('WEBGL_debug_renderer_info'); // 크롬·사파리는 이름을 따로 물어야 한다
  return x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : name;
}
export const isSoftware = (name) => /swiftshader|llvmpipe|softpipe|basic render|software/i.test(name);
// 그런 환경에서는 움직임이 어차피 끊기므로 한 장면 한 장면이 알아볼 만한 크기를 먼저 지킨다
export function softWidth(ms, w) {
  for (const q of [960, 800]) if (ms * Math.pow(q / w, 1.5) < 330) return q;
  return 640;
}
// 단계별로 한 프레임에 드는 시간의 비 (내장 그래픽에서 잰 값)
const LOAD = [1, 0.775, 0.482, 0.374, 0.282, 0.235, 0.175];
const BUDGET = 15; // ms. 60fps(16.7ms)에 여유를 둔 목표
// 막 깨어난 GPU는 클록이 오르기 전이라 제 실력보다 느리게 재진다 (내장 그래픽은 많게는 1.8배).
// 그만큼 깎아서 고르고, 틀렸다면 재생하면서 바로잡는다
const COLD = 0.7, COLDEST = 0.55;

// cost(i, n): 단계 i 로 n 번 그려 가장 빨랐던 한 프레임의 시간(ms)
export function pickTier(cost) {
  const last = TIERS.length - 1;
  if (cost(last, 2) > 45) return { tier: last, top: last };
  const c = cost(3, 10) / LOAD[3];
  const under = (k) => { for (let i = 0; i < last; i++) if (c * k * LOAD[i] < BUDGET) return i; return last; };
  return { tier: under(COLD), top: under(COLDEST) }; // top: 클록이 다 오르면 노려 볼 만한 단계
}

const DARK = 1.6; // 여기까지는 골목이 어두워 화질을 바꿔도 눈에 띄지 않는다

export class Governor {
  constructor({ tier, top }, last, apply) {
    this.top = Math.min(tier, top);
    this.last = last;    // 가장 낮은 단계
    this.apply = apply;
    this.fails = [];     // 단계별로 버티지 못한 횟수
    this.locked = false; // 화질을 낮춰도 빨라지지 않는 환경(절전 30fps 등)
    this.trial = 0;      // 방금 낮췄다면 그 전의 프레임 간격
    this.take(tier);
  }

  // 새 단계는 네 장면을 모두 겪을 때까지 장면이 시작될 때마다 깐깐하게 본다
  take(i) {
    this.tier = i;
    this.fresh = 4;
    this.reset();
  }

  reset() {
    this.prev = -1;
    this.skip = 8;
    this.sum = this.n = this.all = this.allN = 0;
  }

  set(i) {
    this.apply(i);
    this.take(i);
  }

  // 평균 간격이 limit(ms)보다 길면 낮춘다
  slow(avg, limit) {
    if (this.locked) return false;
    if (this.trial && avg > 17.4 && avg > this.trial * 0.93) {
      // 낮췄는데도 그대로라면 GPU 탓이 아니다
      this.locked = true;
      this.set(this.before);
      return true;
    }
    this.trial = 0;
    if (this.tier >= this.last || avg <= limit) return false;
    this.trial = avg;
    this.before = this.tier;
    this.fails[this.tier] = (this.fails[this.tier] || 0) + 1;
    this.set(Math.min(this.last, this.tier + (avg > 34 ? 2 : 1)));
    return true;
  }

  frame(now, t) {
    const dt = now - this.prev, first = this.prev < 0;
    const cut = !first && (t < this.t || SHOTS.some((c) => c > 0 && this.t < c && t >= c));
    this.prev = now;
    this.t = t;
    if (first || dt > 400) return;
    if (this.skip > 0) this.skip--;
    else {
      this.sum += dt; this.n++;
      this.all += dt; this.allN++;
    }
    const avg = this.sum / this.n;
    if (cut) {
      // 가벼운 끊김은 눈에 띄지 않게 컷에서 낮추고, 매끄러웠고 여력이 있을 만하면 한 단계 올린다
      if (this.n >= 40 && this.slow(avg, 17.6)) return;
      const up = this.tier - 1;
      if (this.allN > 120 && this.all / this.allN < 17.2 && !this.locked && up >= this.top && (this.fails[up] || 0) < 2) { this.set(up); return; }
      this.sum = this.n = this.all = this.allN = 0;
      this.fresh--;
      return;
    }
    // 아직 어둡거나 새 단계가 낯선 장면을 만났을 때는 몇 프레임만 보고, 그 밖에는 심하게 끊길 때만 도중에 낮춘다
    const quick = t < DARK || (this.fresh > 0 && this.allN < 60);
    if (this.n >= (quick ? 12 : 40) && this.slow(avg, quick ? 18.6 : 24)) return;
    if (this.n >= 90) { this.sum *= 0.5; this.n *= 0.5; }
  }
}
