import { createRng } from '../sim/rng';

/** 라(A) 계면조 다섯 음. 반딧불 소리와 배경음이 같은 음계를 써서 언제 겹쳐도 어울린다. */
const SCALE = [0, 3, 5, 7, 10];
const A3 = 220;

/** 음계의 n번째 음(0 = A3) */
export const note = (degree: number): number => {
  const octave = Math.floor(degree / SCALE.length);
  const step = ((degree % SCALE.length) + SCALE.length) % SCALE.length;
  return A3 * Math.pow(2, octave + SCALE[step] / 12);
};

/** 표본률을 고정해 두면, 소리를 켜기 전에 아래 재료를 미리 만들어 둘 수 있다. */
export const SAMPLE_RATE = 48000;

/** 만드는 데 시간이 걸리는 소리 재료. 불러오는 동안 한 번만 만들어, 첫 입력 때 화면이 끊기지 않게 한다. */
export interface SoundBank {
  noise: AudioBuffer;
  /** 숲속의 짧은 울림 */
  impulse: AudioBuffer;
  wind: AudioBuffer;
}

export function createSoundBank(): SoundBank {
  return { noise: createNoise(2), impulse: createImpulse(1.9), wind: createWind(4) };
}

/** 바람 소리에서 앞뒤를 이어 붙이느라 겹친 길이(초). 반복은 이 뒤부터 한다. */
export const WIND_BLEND = 4000 / SAMPLE_RATE;

interface ToneOptions {
  type?: OscillatorType;
  from: number;
  to?: number;
  /** 음높이가 to까지 미끄러지는 시간 */
  glide?: number;
  attack?: number;
  decay: number;
  gain: number;
  pan?: number;
  /** 울림으로 보내는 양 */
  send?: number;
}

interface NoiseOptions {
  filter: BiquadFilterType;
  from: number;
  to?: number;
  q?: number;
  attack?: number;
  decay: number;
  gain: number;
  pan?: number;
  send?: number;
}

/**
 * 효과음을 모두 그 자리에서 합성한다. 소리 파일을 하나도 받지 않는다.
 * 실시간 컨텍스트와 오프라인 컨텍스트(소리 크기 검사용)에서 같은 코드가 돈다.
 */
export class Synth {
  private readonly wet: AudioNode;
  private readonly plucks = new Map<string, AudioBuffer>();

  constructor(
    private readonly context: BaseAudioContext,
    private readonly dry: AudioNode,
    private readonly bank: SoundBank,
  ) {
    this.wet = createReverb(context, dry, bank.impulse);
  }

  jump(at: number): void {
    this.tone(at, { type: 'triangle', from: 330, to: 700, glide: 0.13, attack: 0.008, decay: 0.2, gain: 0.17, send: 0.12 });
    this.noise(at, { filter: 'bandpass', from: 700, to: 2600, q: 0.9, attack: 0.03, decay: 0.2, gain: 0.16 });
  }

  land(at: number, power: number): void {
    const k = Math.min(1.4, power);
    this.tone(at, { from: 150, to: 58, glide: 0.09, attack: 0.003, decay: 0.14, gain: 0.34 * k });
    this.noise(at, { filter: 'lowpass', from: 900, to: 260, attack: 0.002, decay: 0.13, gain: 0.26 * k });
  }

  lane(at: number, dir: number): void {
    this.noise(at, { filter: 'bandpass', from: 1500, to: 2900, q: 1.0, attack: 0.025, decay: 0.13, gain: 0.3, pan: dir * 0.45 });
  }

  slide(at: number): void {
    this.noise(at, { filter: 'bandpass', from: 1300, to: 420, q: 0.8, attack: 0.03, decay: 0.55, gain: 0.23 });
    this.noise(at, { filter: 'lowpass', from: 300, to: 160, attack: 0.02, decay: 0.45, gain: 0.2 });
  }

  /** 이어서 모을수록 음계를 한 칸씩 올라간다. */
  pickup(at: number, streak: number): void {
    const degree = 8 + Math.min(streak - 1, 9);
    const freq = note(degree);
    const pan = ((streak % 3) - 1) * 0.14;
    this.pluck(at, freq, 0.2, 0.3, pan);
    this.tone(at, { from: freq * 2, attack: 0.002, decay: 0.34, gain: 0.105, pan, send: 0.42 });
    this.tone(at, { from: freq * 3.01, attack: 0.001, decay: 0.12, gain: 0.04, pan, send: 0.3 });
  }

  hit(at: number): void {
    this.tone(at, { type: 'triangle', from: 210, to: 46, glide: 0.2, attack: 0.002, decay: 0.42, gain: 0.44 });
    this.noise(at, { filter: 'lowpass', from: 3400, to: 240, attack: 0.001, decay: 0.26, gain: 0.42, send: 0.12 });
    // 나무가 쪼개지는 "딱"
    this.tone(at, { type: 'square', from: 410, to: 190, glide: 0.04, attack: 0.001, decay: 0.07, gain: 0.13 });
    this.tone(at + 0.05, { type: 'sine', from: 466, to: 370, glide: 0.3, attack: 0.01, decay: 0.4, gain: 0.08, send: 0.4 });
  }

  /** 가호를 두른 채 장애물을 깨뜨릴 때 */
  smash(at: number): void {
    this.noise(at, { filter: 'highpass', from: 1800, to: 5200, attack: 0.001, decay: 0.3, gain: 0.24, send: 0.25 });
    this.tone(at, { from: 240, to: 90, glide: 0.12, attack: 0.002, decay: 0.2, gain: 0.32 });
    for (let i = 0; i < 4; i += 1) this.tone(at + i * 0.022, { from: note(13 + i * 2), attack: 0.001, decay: 0.26, gain: 0.05, pan: (i - 1.5) * 0.35, send: 0.5 });
  }

  moonStart(at: number): void {
    [5, 7, 10, 12, 15].forEach((degree, i) => {
      this.tone(at + i * 0.07, { from: note(degree), attack: 0.006, decay: 0.75, gain: 0.105, pan: (i - 2) * 0.2, send: 0.5 });
      this.tone(at + i * 0.07, { from: note(degree) * 2.005, attack: 0.004, decay: 0.4, gain: 0.05, send: 0.5 });
    });
    this.tone(at, { type: 'triangle', from: note(0), attack: 0.12, decay: 1.5, gain: 0.13, send: 0.4 });
    this.noise(at, { filter: 'bandpass', from: 1200, to: 6400, q: 0.7, attack: 0.25, decay: 0.7, gain: 0.06, send: 0.4 });
  }

  /** 끝나기 직전의 깜빡임 한 번 */
  moonTick(at: number, index: number): void {
    this.tone(at, { from: note(12 - index), attack: 0.002, decay: 0.12, gain: 0.16, send: 0.25 });
  }

  moonEnd(at: number): void {
    [10, 7, 5].forEach((degree, i) => this.tone(at + i * 0.08, { from: note(degree), attack: 0.004, decay: 0.4, gain: 0.08, send: 0.5 }));
  }

  speedUp(at: number): void {
    this.drum(at, 'low', 0.32);
    this.drum(at + 0.12, 'high', 0.24);
    this.drum(at + 0.2, 'high', 0.28);
    this.drum(at + 0.3, 'low', 0.4);
    this.noise(at, { filter: 'bandpass', from: 500, to: 3200, q: 0.8, attack: 0.3, decay: 0.35, gain: 0.12, send: 0.2 });
  }

  gameOver(at: number): void {
    [9, 7, 5, 3, 0].forEach((degree, i) => this.pluck(at + i * 0.19, note(degree), 0.15 - i * 0.012, 0.55, 0));
    this.tone(at + 0.5, { type: 'triangle', from: note(-5), attack: 0.2, decay: 1.7, gain: 0.16, send: 0.5 });
  }

  newRecord(at: number): void {
    [5, 7, 9, 10, 12, 15].forEach((degree, i) => {
      this.pluck(at + i * 0.1, note(degree), 0.2, 0.5, (i - 2.5) * 0.16);
      this.tone(at + i * 0.1, { from: note(degree) * 2, attack: 0.002, decay: 0.5, gain: 0.06, send: 0.6 });
    });
  }

  click(at: number): void {
    this.tone(at, { from: 880, to: 660, glide: 0.03, attack: 0.001, decay: 0.06, gain: 0.12 });
  }

  /** 가야금처럼 뜯는 줄 소리(카플러스-스트롱). 음마다 한 번만 만들어 다시 쓴다. */
  pluck(at: number, freq: number, gain: number, send: number, pan: number): void {
    const source = this.context.createBufferSource();
    source.buffer = this.pluckBuffer(freq);
    this.route(source, gain, pan, send);
    source.start(at);
  }

  /** 장구. low = 왼편의 "쿵", high = 오른편 채의 "덕" */
  drum(at: number, side: 'low' | 'high', gain: number): void {
    if (side === 'low') {
      this.tone(at, { from: 128, to: 66, glide: 0.08, attack: 0.003, decay: 0.3, gain: gain * 0.7, pan: -0.15, send: 0.1 });
      this.noise(at, { filter: 'lowpass', from: 420, attack: 0.001, decay: 0.05, gain: gain * 0.3, pan: -0.15 });
      return;
    }
    this.noise(at, { filter: 'bandpass', from: 1900, q: 2.2, attack: 0.001, decay: 0.055, gain: gain * 0.8, pan: 0.2, send: 0.1 });
    this.tone(at, { type: 'triangle', from: 430, to: 330, glide: 0.03, attack: 0.001, decay: 0.07, gain: gain * 0.26, pan: 0.2 });
  }

  tone(at: number, options: ToneOptions): void {
    const { context } = this;
    const oscillator = context.createOscillator();
    oscillator.type = options.type ?? 'sine';
    oscillator.frequency.setValueAtTime(options.from, at);
    if (options.to) oscillator.frequency.exponentialRampToValueAtTime(options.to, at + (options.glide ?? options.decay));
    const end = this.envelope(oscillator, at, options);
    oscillator.start(at);
    oscillator.stop(end);
  }

  noise(at: number, options: NoiseOptions): void {
    const { context } = this;
    const source = context.createBufferSource();
    source.buffer = this.bank.noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = options.filter;
    filter.Q.value = options.q ?? 0.7;
    filter.frequency.setValueAtTime(options.from, at);
    if (options.to) filter.frequency.exponentialRampToValueAtTime(options.to, at + options.decay);
    source.connect(filter);
    const end = this.envelope(filter, at, options);
    source.start(at, (at * 7.31) % 1.7);
    source.stop(end);
  }

  private envelope(node: AudioNode, at: number, options: { attack?: number; decay: number; gain: number; pan?: number; send?: number }): number {
    const envelope = this.context.createGain();
    const attack = options.attack ?? 0.004;
    // 처음 값을 미리 낮춰 둔다. 기본값 1인 채로 첫 표본이 새어 나가면 딱 소리가 난다.
    envelope.gain.value = 0.0001;
    envelope.gain.setValueAtTime(0.0001, at);
    envelope.gain.exponentialRampToValueAtTime(options.gain, at + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + attack + options.decay);
    node.connect(envelope);
    this.route(envelope, 1, options.pan ?? 0, options.send ?? 0);
    return at + attack + options.decay + 0.02;
  }

  private route(node: AudioNode, gain: number, pan: number, send: number): void {
    const { context } = this;
    const level = context.createGain();
    level.gain.value = gain;
    node.connect(level);
    let tail: AudioNode = level;
    if (pan !== 0) {
      const panner = context.createStereoPanner();
      panner.pan.value = pan;
      level.connect(panner);
      tail = panner;
    }
    tail.connect(this.dry);
    if (send > 0) {
      const amount = context.createGain();
      amount.gain.value = send;
      tail.connect(amount);
      amount.connect(this.wet);
    }
  }

  private pluckBuffer(freq: number): AudioBuffer {
    const key = freq.toFixed(1);
    const cached = this.plucks.get(key);
    if (cached) return cached;
    const { sampleRate } = this.context;
    const length = Math.floor(sampleRate * Math.min(1.5, 0.55 + 260 / freq));
    const buffer = this.context.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    const period = sampleRate / freq;
    const size = Math.floor(period);
    const line = new Float32Array(size + 1);
    const rng = createRng(Math.round(freq * 10));
    let last = 0;
    for (let i = 0; i < size; i += 1) {
      // 손끝으로 뜯은 부드러운 시작
      last = last * 0.45 + (rng() * 2 - 1) * 0.55;
      line[i] = last;
    }
    const keep = Math.pow(0.001, 1 / (freq * Math.min(1.35, 0.5 + 220 / freq)));
    let position = 0;
    let filtered = 0;
    for (let i = 0; i < length; i += 1) {
      const next = (position + 1) % size;
      const value = line[position];
      filtered = (value * 0.62 + line[next] * 0.38) * keep;
      line[position] = filtered;
      data[i] = value * Math.min(1, (length - i) / 900);
      position = next;
    }
    this.plucks.set(key, buffer);
    return buffer;
  }
}

/** 숲속의 짧은 울림. 낮은 소리는 걸러 내 웅웅거리지 않게 하고, 결과를 output으로 보낸다. */
function createReverb(context: BaseAudioContext, output: AudioNode, impulse: AudioBuffer): AudioNode {
  const input = context.createBiquadFilter();
  input.type = 'highpass';
  input.frequency.value = 260;
  const convolver = context.createConvolver();
  convolver.buffer = impulse;
  const level = context.createGain();
  level.gain.value = 1.5;
  input.connect(convolver).connect(level).connect(output);
  return input;
}

function createBuffer(seconds: number, channels: number): AudioBuffer {
  return new AudioBuffer({ length: Math.floor(SAMPLE_RATE * seconds), numberOfChannels: channels, sampleRate: SAMPLE_RATE });
}

function createNoise(seconds: number): AudioBuffer {
  const buffer = createBuffer(seconds, 1);
  const data = buffer.getChannelData(0);
  const rng = createRng(4242);
  for (let i = 0; i < data.length; i += 1) data[i] = rng() * 2 - 1;
  return buffer;
}

function createWind(seconds: number): AudioBuffer {
  const buffer = createBuffer(seconds, 1);
  const data = buffer.getChannelData(0);
  const rng = createRng(90210);
  let slow = 0;
  for (let i = 0; i < data.length; i += 1) {
    slow = slow * 0.985 + (rng() * 2 - 1) * 0.015;
    data[i] = slow * 6;
  }
  // 이어 붙는 자리의 딱 소리를 없앤다
  const blend = Math.round(WIND_BLEND * SAMPLE_RATE);
  for (let i = 0; i < blend; i += 1) {
    const k = i / blend;
    data[data.length - blend + i] = data[data.length - blend + i] * (1 - k) + data[i] * k;
  }
  return buffer;
}

function createImpulse(seconds: number): AudioBuffer {
  const buffer = createBuffer(seconds, 2);
  const { length } = buffer;
  const rng = createRng(777);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    let low = 0;
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      // 뒤로 갈수록 높은 소리가 먼저 사라진다
      const damping = 0.35 + 0.55 * t;
      low = low * damping + (rng() * 2 - 1) * (1 - damping);
      data[i] = low * Math.pow(1 - t, 2.6) * (i < 260 ? i / 260 : 1);
    }
  }
  return buffer;
}
