// 화질 등급은 GPU 이름으로 고르고, 내부 해상도는 실제로 그려 본 시간에 맞춘다.
import { clamp } from './util.js';

export const TIERS = {
  high: { scale: 1, minScale: 0.5, budget: 16, msaa: 4, shadow: 2048, shadowTaps: 12, cloudScale: 0.5, cloudSteps: 64, cloudMap: 768, cloudMapFar: 512, cloudShadowSteps: 24, cloudEvery: 1, bloomMips: 6, raysDiv: 3, dofMin: 0.01, dofTaps: 34, rockDetail: 1, particles: 1 },
  mid: { scale: 1, minScale: 0.45, budget: 16, msaa: 4, shadow: 1536, shadowTaps: 8, cloudScale: 0.42, cloudSteps: 46, cloudMap: 512, cloudMapFar: 384, cloudShadowSteps: 18, cloudEvery: 2, bloomMips: 5, raysDiv: 4, dofMin: 0.01, dofTaps: 22, rockDetail: 1, particles: 0.7 },
  low: { scale: 0.5, minScale: 0.5, budget: 60, msaa: 0, shadow: 1024, shadowTaps: 4, cloudScale: 0.4, cloudSteps: 30, cloudMap: 256, cloudMapFar: 192, cloudShadowSteps: 12, cloudEvery: 4, bloomMips: 4, raysDiv: 4, dofMin: 10, dofTaps: 12, rockDetail: 0, particles: 0.35 },
};

// Firefox 는 RENDERER 로 바로 알려 주고, 다른 브라우저는 확장으로 물어야 한다
function gpuName(gl) {
  const name = String(gl.getParameter(gl.RENDERER)), ext = /^webkit/i.test(name) && gl.getExtension('WEBGL_debug_renderer_info');
  return (ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : name).toLowerCase();
}

export function pickTier(gl) {
  const forced = new URLSearchParams(location.search).get('q'); if (TIERS[forced]) return forced;
  const name = gpuName(gl);
  if (/swiftshader|llvmpipe|softpipe|basic render|software/.test(name)) return 'low';
  if (/mobile|mali|adreno|powervr|apple gpu/.test(name) || matchMedia('(pointer: coarse)').matches) return 'mid';
  if (/intel/.test(name) && !/arc/.test(name)) return 'mid';
  return 'high';
}

// 내부 해상도 조절기. 느리면 곧바로 낮추고, 한 바퀴를 매끄럽게 돌면 조금 올려 본다.
// 낮춰도 빨라지지 않으면(화면 주사율이 낮은 경우 등) 되돌린 뒤 그만둔다.
export class Governor {
  constructor(q) { this.q = q; this.scale = this.top = q.scale; this.limit = Math.max(19.5, q.budget * 1.3); this.dts = []; this.last = null; this.raised = 0; this.slow = this.stop = false; }

  set(k) { const old = this.scale; this.scale = clamp(k, this.q.minScale, this.top); return this.scale !== old; }

  // 재생 전에 잰 한 프레임의 그리기 시간(ms)으로 첫 해상도를 정한다
  seed(ms) { return this.set(ms > this.q.budget ? this.q.scale * Math.sqrt(this.q.budget / ms) : this.q.scale); }

  // 프레임 간격(ms)을 받아, 해상도를 바꿨으면 true
  frame(dt) {
    if (this.stop || dt > 400) return false; // 탭 전환 같은 긴 끊김은 세지 않는다
    if (this.dts.push(dt) < 36) return false;
    const ms = this.dts.sort((a, b) => a - b).slice(0, 33).reduce((a, b) => a + b, 0) / 33, prev = this.last; this.dts = []; this.last = null;
    if (ms < this.limit) return false;
    this.slow = true;
    if (this.raised) { this.top = this.raised; this.raised = 0; return this.set(this.top); }
    if (prev && ms > prev.ms * 0.94) { this.stop = true; return this.set(prev.scale); }
    this.last = { ms, scale: this.scale }; return this.set(this.scale * clamp(Math.sqrt((this.limit * 0.78) / ms), 0.7, 0.92));
  }

  // 20초 한 바퀴가 끝날 때(화면이 어두울 때)
  lap() {
    const ok = !this.slow && !this.stop; this.slow = false; this.dts = []; if (!ok || this.scale > this.top - 1e-3) return false;
    this.raised = this.scale; return this.set(this.scale * 1.12);
  }
}
