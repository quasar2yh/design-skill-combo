/**
 * 화질 조절. 그래픽 장치 이름으로 첫 단계를 고르고, 실제 프레임이 밀리면 한 단계씩 낮춘다.
 * 낮춰도 빨라지지 않으면(절전 모드의 30 fps 제한 등) 원래 화질로 되돌리고 더는 건드리지 않는다.
 */
import { QUALITY_ORDER } from '../config.js';

const WINDOW = 45;
const SLOW = 21; // ms. 60 Hz 화면에서 네 프레임에 한 번꼴로 놓치면 넘는다.

function gpuName(gl) {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
}

/** 그래픽 장치 없이 CPU로 그리는 환경인가 */
export const isSoftware = (gl) => /swiftshader|llvmpipe|basic render|software/i.test(gpuName(gl));

function guess(gl) {
  if (isSoftware(gl)) return 'min';
  const name = gpuName(gl);
  if (/mali|adreno|powervr/i.test(name)) return 'low';
  if (/nvidia|geforce|quadro|radeon (rx|pro)|apple|arc.{0,6} [ab]\d{3}/i.test(name)) return 'high';
  return 'mid';
}

export class Governor {
  /** apply(단계 이름), forced: 주소로 고정한 단계 */
  constructor(gl, apply, forced) {
    this.apply = apply;
    this.locked = Boolean(forced);
    this.level = QUALITY_ORDER.indexOf(forced ?? guess(gl));
    this.origin = null; // 처음 낮추기 직전의 단계와 속도
    this.rest(0);
    apply(this.tier);
  }

  get tier() {
    return QUALITY_ORDER[this.level];
  }

  /** seconds 동안 재지 않는다. 화면이 막 바뀌어 끊기는 것은 화질 탓이 아니다. */
  rest(seconds) {
    this.wait = seconds * 1000;
    this.samples = [];
    this.strikes = 0;
  }

  frame(ms) {
    if (this.locked || ms > 400) return;
    if (this.wait > 0) {
      this.wait -= ms;
      return;
    }
    this.samples.push(ms);
    if (this.samples.length < WINDOW) return;
    // 가장 느린 몇 프레임은 버리고 평균을 낸다. 한두 번의 끊김에 화질을 바꾸지 않는다.
    const kept = this.samples.sort((a, b) => a - b).slice(0, Math.round(WINDOW * 0.92));
    const mean = kept.reduce((a, b) => a + b, 0) / kept.length;
    this.samples = [];
    this.strikes = mean > SLOW ? this.strikes + 1 : 0;
    if (this.strikes < 2) return;

    const { origin } = this;
    const useless = origin && origin.level - this.level >= 2 && mean > origin.mean * 0.92;
    if (useless || this.level === 0) {
      this.locked = true;
      if (useless) this.change(origin.level);
      return;
    }
    this.origin ??= { level: this.level, mean };
    this.change(this.level - 1);
  }

  change(level) {
    this.level = level;
    this.apply(this.tier);
    this.rest(1);
  }
}
