import type { Synth } from './synth.ts';

export interface Voice {
  synth: Synth;
  pan: number;
  /** 0–1 난수. 같은 소리가 기계적으로 반복되지 않게 음높이를 조금씩 흔든다 */
  r: number;
}

/** 효과음 정의. 이름은 게임 사건과 짝을 이룬다 */
export const SOUNDS = {
  // ── 기획서의 여섯 가지 ──
  shot: ({ synth, pan, r }: Voice) => {
    const f = 1 + (r - 0.5) * 0.1;
    synth.tone({ type: 'triangle', from: 1180 * f, to: 210 * f, time: 0.075, gain: 0.2, pan });
    synth.tone({ type: 'square', from: 520 * f, to: 120 * f, time: 0.045, gain: 0.07, pan, low: [2600, 700] });
    synth.noise({ time: 0.03, gain: 0.12, filter: 'highpass', from: 3600, pan });
  },
  hit: ({ synth, pan, r }: Voice) => {
    const f = 1 + (r - 0.5) * 0.16;
    synth.noise({ time: 0.045, gain: 0.32, filter: 'bandpass', from: 2500 * f, to: 1300, q: 2.4, pan });
    synth.tone({ type: 'triangle', from: 760 * f, to: 330 * f, time: 0.05, gain: 0.15, pan });
  },
  kill: ({ synth, pan, r }: Voice) => {
    const f = 1 + (r - 0.5) * 0.2;
    synth.tone({ from: 190 * f, to: 44, time: 0.26, gain: 0.62, pan });
    synth.noise({ time: 0.24, gain: 0.44, filter: 'lowpass', from: 3400, to: 260, pan, send: 0.25 });
    synth.noise({ time: 0.13, gain: 0.16, filter: 'bandpass', from: 4200 * f, to: 2100, q: 3, delay: 0.03, pan });
    synth.tone({ type: 'square', from: 640 * f, to: 180, time: 0.1, gain: 0.08, delay: 0.02, pan, low: [3000, 500] });
  },
  hurt: ({ synth }: Voice) => {
    synth.tone({ type: 'sawtooth', from: 260, to: 58, time: 0.34, gain: 0.5, low: [2400, 260], send: 0.2 });
    synth.noise({ time: 0.22, gain: 0.5, filter: 'lowpass', from: 2600, to: 320 });
    synth.tone({ type: 'square', from: 920, time: 0.07, gain: 0.13, delay: 0.1, low: [2600, 1800] });
    synth.tone({ type: 'square', from: 690, time: 0.1, gain: 0.13, delay: 0.19, low: [2600, 1400] });
  },
  dash: ({ synth, r }: Voice) => {
    synth.noise({ time: 0.26, gain: 0.42, filter: 'bandpass', from: 620, to: 3400 + r * 300, q: 1.1, attack: 0.03 });
    synth.noise({ time: 0.2, gain: 0.2, filter: 'bandpass', from: 2800, to: 500, q: 0.9, delay: 0.09 });
    synth.tone({ from: 130, to: 420, time: 0.17, gain: 0.26 });
  },
  wave: ({ synth }: Voice) => {
    // 두 음이 번갈아 우는 경보
    for (let i = 0; i < 2; i += 1) {
      for (const [f, d] of [[466, 0], [349, 0.21]] as const) {
        synth.tone({ type: 'sawtooth', from: f, to: f * 0.985, time: 0.2, gain: 0.17, attack: 0.02, delay: i * 0.42 + d, low: [1900, 1300], send: 0.35 });
        synth.tone({ type: 'sawtooth', from: f * 0.502, time: 0.2, gain: 0.15, attack: 0.02, delay: i * 0.42 + d, low: [900, 700], send: 0.2 });
      }
    }
    synth.tone({ from: 70, to: 46, time: 0.8, gain: 0.4 });
  },

  // ── 드론 ──
  bigKill: ({ synth, pan, r }: Voice) => {
    SOUNDS.kill({ synth, pan, r });
    synth.tone({ from: 120, to: 34, time: 0.36, gain: 0.4, pan });
    synth.noise({ time: 0.09, gain: 0.3, filter: 'bandpass', from: 1500, to: 700, q: 4, delay: 0.06, pan, send: 0.3 });
  },
  smallKill: ({ synth, pan, r }: Voice) => {
    const f = 1.25 + (r - 0.5) * 0.24;
    synth.tone({ from: 260 * f, to: 70, time: 0.15, gain: 0.42, pan });
    synth.noise({ time: 0.13, gain: 0.32, filter: 'lowpass', from: 4200, to: 600, pan });
  },
  tink: ({ synth, pan, r }: Voice) => {
    const f = 1 + (r - 0.5) * 0.12;
    synth.tone({ from: 3150 * f, to: 2900 * f, time: 0.11, gain: 0.08, pan });
    synth.tone({ from: 4720 * f, time: 0.06, gain: 0.05, pan });
    synth.noise({ time: 0.02, gain: 0.12, filter: 'highpass', from: 5200, pan });
  },
  aim: ({ synth, pan }: Voice) => {
    synth.tone({ type: 'triangle', from: 420, to: 1500, time: 0.8, gain: 0.085, attack: 0.12, pan });
    synth.tone({ type: 'sawtooth', from: 424, to: 1512, time: 0.8, gain: 0.03, attack: 0.2, pan, low: [1200, 2600] });
  },
  lock: ({ synth, pan }: Voice) => {
    for (const d of [0, 0.1, 0.2]) synth.tone({ type: 'square', from: 2050, time: 0.055, gain: 0.085, delay: d, pan, low: [5200, 4000] });
  },
  snipe: ({ synth, pan }: Voice) => {
    synth.noise({ time: 0.16, gain: 0.44, filter: 'bandpass', from: 5200, to: 700, q: 0.7, pan, send: 0.4 });
    synth.tone({ type: 'sawtooth', from: 1500, to: 130, time: 0.16, gain: 0.24, pan, low: [5000, 500], send: 0.3 });
  },
  gate: ({ synth, pan }: Voice) => {
    synth.tone({ type: 'square', from: 587, time: 0.09, gain: 0.07, pan, low: [1800, 1500], send: 0.2 });
    synth.tone({ type: 'square', from: 440, time: 0.12, gain: 0.07, delay: 0.12, pan, low: [1800, 1200], send: 0.2 });
  },
  portal: ({ synth, pan }: Voice) => {
    synth.tone({ from: 900, to: 160, time: 0.24, gain: 0.16, pan, send: 0.3 });
    synth.noise({ time: 0.2, gain: 0.18, filter: 'bandpass', from: 2600, to: 500, q: 1.4, pan });
  },

  // ── 보스 ──
  bossStart: ({ synth }: Voice) => {
    for (const [f, g] of [[55, 0.36], [82.4, 0.26], [58.3, 0.24]] as const) {
      synth.tone({ type: 'sawtooth', from: f, to: f * 0.96, time: 2, gain: g, attack: 0.32, low: [260, 1100], send: 0.5 });
    }
    synth.tone({ from: 60, to: 30, time: 1.5, gain: 0.5, attack: 0.02 });
    synth.noise({ time: 1.3, gain: 0.16, filter: 'lowpass', from: 300, to: 1500, attack: 0.5, send: 0.4 });
  },
  bossCharge: ({ synth, pan }: Voice) => {
    synth.tone({ type: 'sawtooth', from: 90, to: 260, time: 0.8, gain: 0.2, attack: 0.18, pan, low: [500, 2400], send: 0.2 });
    synth.tone({ from: 180, to: 540, time: 0.8, gain: 0.1, attack: 0.2, pan });
  },
  bossRush: ({ synth, pan }: Voice) => {
    synth.noise({ time: 0.6, gain: 0.5, filter: 'bandpass', from: 380, to: 1800, q: 0.7, attack: 0.03, pan, send: 0.2 });
    synth.tone({ type: 'sawtooth', from: 130, to: 60, time: 0.6, gain: 0.34, pan, low: [1400, 300] });
  },
  bossCrash: ({ synth, pan }: Voice) => {
    synth.tone({ from: 120, to: 26, time: 0.6, gain: 0.85, pan });
    synth.noise({ time: 0.5, gain: 0.6, filter: 'lowpass', from: 3600, to: 160, pan, send: 0.5 });
    for (const f of [310, 467, 733]) synth.tone({ type: 'square', from: f, to: f * 0.97, time: 0.32, gain: 0.05, pan, low: [2600, 600], send: 0.5 });
  },
  bossVolley: ({ synth, pan }: Voice) => {
    synth.tone({ from: 300, to: 74, time: 0.2, gain: 0.4, pan });
    synth.noise({ time: 0.16, gain: 0.26, filter: 'bandpass', from: 1500, to: 460, q: 1, pan, send: 0.2 });
    synth.tone({ type: 'square', from: 880, to: 440, time: 0.1, gain: 0.07, pan, low: [2800, 900] });
  },
  bossOpen: ({ synth, pan }: Voice) => {
    synth.noise({ time: 0.42, gain: 0.24, filter: 'highpass', from: 2300, to: 5200, attack: 0.02, pan, send: 0.2 });
    synth.tone({ type: 'triangle', from: 660, to: 990, time: 0.24, gain: 0.2, pan, send: 0.3 });
    synth.tone({ type: 'triangle', from: 1320, time: 0.26, gain: 0.1, delay: 0.09, pan, send: 0.3 });
  },
  bossClose: ({ synth }: Voice) => {
    synth.tone({ from: 210, to: 90, time: 0.12, gain: 0.4 });
    synth.noise({ time: 0.07, gain: 0.34, filter: 'bandpass', from: 1700, to: 900, q: 3, send: 0.3 });
  },
  bossRoar: ({ synth }: Voice) => {
    for (const f of [70, 74.2, 105, 111]) synth.tone({ type: 'sawtooth', from: f * 1.5, to: f * 0.7, time: 1.1, gain: 0.24, attack: 0.05, low: [2400, 300], send: 0.5 });
    synth.noise({ time: 0.9, gain: 0.4, filter: 'lowpass', from: 2400, to: 240, send: 0.5 });
    synth.tone({ from: 90, to: 28, time: 0.9, gain: 0.7 });
  },
  bossPop: ({ synth, pan, r }: Voice) => {
    synth.tone({ from: 230 + r * 120, to: 48, time: 0.2, gain: 0.45, pan });
    synth.noise({ time: 0.18, gain: 0.4, filter: 'lowpass', from: 3800, to: 340, pan, send: 0.3 });
  },
  bossBlast: ({ synth }: Voice) => {
    synth.tone({ from: 96, to: 20, time: 1.7, gain: 1 });
    synth.tone({ from: 240, to: 30, time: 0.7, gain: 0.6 });
    synth.noise({ time: 1.1, gain: 0.8, filter: 'lowpass', from: 6200, to: 110, send: 0.7 });
    synth.noise({ time: 0.8, gain: 0.3, filter: 'bandpass', from: 3600, to: 900, q: 1.6, delay: 0.08, send: 0.6 });
  },

  // ── 진행과 화면 ──
  dashReady: ({ synth }: Voice) => {
    synth.tone({ type: 'triangle', from: 1180, to: 1760, time: 0.07, gain: 0.075 });
  },
  clear: ({ synth }: Voice) => {
    for (const [f, d] of [[523.3, 0], [659.3, 0.1], [784, 0.2], [1046.5, 0.32]] as const) {
      synth.tone({ type: 'triangle', from: f, time: 0.42, gain: 0.17, delay: d, send: 0.45 });
      synth.tone({ from: f * 2, time: 0.2, gain: 0.04, delay: d, send: 0.4 });
    }
  },
  choose: ({ synth }: Voice) => {
    for (const [f, d] of [[392, 0], [587.3, 0.06], [880, 0.12]] as const) synth.tone({ type: 'triangle', from: f, time: 0.5, gain: 0.1, delay: d, attack: 0.02, send: 0.5 });
  },
  upgrade: ({ synth }: Voice) => {
    for (const [f, d] of [[659.3, 0], [987.8, 0.07], [1318.5, 0.14]] as const) {
      synth.tone({ type: 'triangle', from: f, time: 0.32, gain: 0.18, delay: d, send: 0.4 });
      synth.tone({ type: 'square', from: f / 2, time: 0.1, gain: 0.05, delay: d, low: [2200, 900] });
    }
    synth.noise({ time: 0.16, gain: 0.16, filter: 'bandpass', from: 900, to: 3400, q: 2 });
  },
  click: ({ synth }: Voice) => {
    synth.tone({ type: 'triangle', from: 620, to: 420, time: 0.05, gain: 0.16 });
    synth.noise({ time: 0.015, gain: 0.1, filter: 'highpass', from: 4200 });
  },
  hover: ({ synth }: Voice) => {
    synth.tone({ type: 'triangle', from: 880, time: 0.03, gain: 0.045 });
  },
  start: ({ synth }: Voice) => {
    synth.tone({ type: 'sawtooth', from: 98, to: 196, time: 0.7, gain: 0.22, attack: 0.06, low: [400, 2600], send: 0.4 });
    synth.tone({ type: 'triangle', from: 392, to: 784, time: 0.5, gain: 0.15, attack: 0.04, send: 0.4 });
    synth.noise({ time: 0.7, gain: 0.2, filter: 'bandpass', from: 400, to: 2600, q: 0.9, attack: 0.18 });
  },
  victory: ({ synth }: Voice) => {
    for (const [f, d, t] of [[392, 0, 0.3], [523.3, 0.16, 0.3], [659.3, 0.32, 0.3], [784, 0.48, 0.9], [1046.5, 0.66, 1.3]] as const) {
      synth.tone({ type: 'triangle', from: f, time: t, gain: 0.22, delay: d, send: 0.5 });
      synth.tone({ type: 'sawtooth', from: f / 2, time: t, gain: 0.08, delay: d, low: [1800, 500], send: 0.4 });
    }
    synth.tone({ from: 98, to: 97, time: 1.8, gain: 0.3, delay: 0.48, attack: 0.03 });
  },
  defeat: ({ synth }: Voice) => {
    for (const [f, d] of [[392, 0], [370, 0.24], [311.1, 0.48], [196, 0.78]] as const) {
      synth.tone({ type: 'triangle', from: f, to: f * 0.97, time: 0.75, gain: 0.2, delay: d, send: 0.5 });
      synth.tone({ type: 'sawtooth', from: f / 2, to: f * 0.48, time: 0.7, gain: 0.09, delay: d, low: [900, 260], send: 0.3 });
    }
    synth.tone({ from: 80, to: 34, time: 1.8, gain: 0.42 });
  },
} satisfies Record<string, (v: Voice) => void>;

export type SoundName = keyof typeof SOUNDS;

/** 같은 소리가 이 간격(초)보다 촘촘히 겹치지 않게 한다 */
export const MIN_GAP: Partial<Record<SoundName, number>> = {
  shot: 0.045, hit: 0.03, kill: 0.05, bigKill: 0.05, smallKill: 0.05, tink: 0.05, gate: 0.2, hover: 0.05, portal: 0.06, lock: 0.12, aim: 0.12,
};
