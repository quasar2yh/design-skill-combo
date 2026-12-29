/**
 * Web Audio로 소리를 합성하는 도구. 녹음 파일을 쓰지 않는다.
 * 실시간 컨텍스트와 OfflineAudioContext를 모두 받으므로, 스피커 없이 음량을 재는 검사에도 그대로 쓴다.
 */
export interface ToneOptions {
  type?: OscillatorType;
  from: number;
  to?: number;
  time: number;
  gain: number;
  attack?: number;
  delay?: number;
  /** 저역 통과 필터 시작·끝 주파수 */
  low?: [number, number];
  detune?: number;
  pan?: number;
  send?: number;
}

export interface NoiseOptions {
  time: number;
  gain: number;
  filter: BiquadFilterType;
  from: number;
  to?: number;
  q?: number;
  attack?: number;
  delay?: number;
  pan?: number;
  send?: number;
}

export class Synth {
  readonly ctx: BaseAudioContext;
  readonly out: GainNode;
  readonly reverb: GainNode;
  private readonly noiseBuffer: AudioBuffer;

  constructor(ctx: BaseAudioContext, destination: AudioNode, rng: () => number) {
    this.ctx = ctx;
    this.out = ctx.createGain();
    this.out.connect(destination);

    const length = Math.floor(ctx.sampleRate * 1.2);
    this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = rng() * 2 - 1;

    // 금속 격납고 같은 짧은 울림
    const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.1), ctx.sampleRate);
    for (let c = 0; c < 2; c += 1) {
      const d = impulse.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < d.length; i += 1) {
        const t = i / d.length;
        lp += ((rng() * 2 - 1) - lp) * (0.55 - 0.4 * t);
        d[i] = lp * (1 - t) ** 3.2;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    this.reverb = ctx.createGain();
    this.reverb.gain.value = 0.5;
    this.reverb.connect(convolver).connect(this.out);
  }

  private route(node: AudioNode, pan: number, send: number): void {
    let tail = node;
    if (pan !== 0) {
      const p = this.ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      node.connect(p);
      tail = p;
    }
    tail.connect(this.out);
    if (send > 0) {
      const s = this.ctx.createGain();
      s.gain.value = send;
      tail.connect(s).connect(this.reverb);
    }
  }

  private envelope(gain: number, start: number, attack: number, time: number): GainNode {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(attack + 0.005, time));
    return g;
  }

  tone(o: ToneOptions): void {
    const start = this.ctx.currentTime + (o.delay ?? 0);
    const osc = this.ctx.createOscillator();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(Math.max(1, o.from), start);
    if (o.to !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.to), start + o.time);
    if (o.detune) osc.detune.value = o.detune;
    const env = this.envelope(o.gain, start, o.attack ?? 0.003, o.time);
    let node: AudioNode = osc;
    if (o.low) {
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.Q.value = 1.2;
      f.frequency.setValueAtTime(o.low[0], start);
      f.frequency.exponentialRampToValueAtTime(Math.max(20, o.low[1]), start + o.time);
      osc.connect(f);
      node = f;
    }
    node.connect(env);
    this.route(env, o.pan ?? 0, o.send ?? 0);
    osc.start(start);
    osc.stop(start + o.time + 0.03);
  }

  noise(o: NoiseOptions): void {
    const start = this.ctx.currentTime + (o.delay ?? 0);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = o.filter;
    f.Q.value = o.q ?? 0.8;
    f.frequency.setValueAtTime(o.from, start);
    if (o.to !== undefined) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), start + o.time);
    const env = this.envelope(o.gain, start, o.attack ?? 0.002, o.time);
    src.connect(f).connect(env);
    this.route(env, o.pan ?? 0, o.send ?? 0);
    // 매번 다른 지점에서 시작해 같은 소리가 반복되는 느낌을 줄인다
    src.start(start, (start * 7.31) % 1);
    src.stop(start + o.time + 0.03);
  }
}
