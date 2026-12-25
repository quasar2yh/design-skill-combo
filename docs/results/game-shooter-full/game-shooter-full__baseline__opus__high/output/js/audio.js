// Web Audio 합성 효과음. 외부 에셋 없음.
// 첫 사용자 입력 뒤에 unlock()으로 AudioContext를 만든다.

let ctx = null;
let master = null;
let noiseBuf = null;
let muted = false;
const lastPlay = {};

function now() { return ctx.currentTime; }

export function unlock() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 12;
  comp.ratio.value = 4;
  comp.attack.value = 0.003;
  comp.release.value = 0.15;
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(comp);
  comp.connect(ctx.destination);
  const len = ctx.sampleRate * 1.0;
  noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.setTargetAtTime(m ? 0 : 0.55, now(), 0.02);
}
export function isMuted() { return muted; }

// 같은 소리가 한 프레임에 수십 번 겹치지 않도록 최소 간격
function gate(name, minGap) {
  if (!ctx || muted) return false;
  const t = now();
  if (lastPlay[name] !== undefined && t - lastPlay[name] < minGap) return false;
  lastPlay[name] = t;
  return true;
}

function env(g, t, a, peak, dec) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
}

function tone(type, f0, f1, dur, vol, t = now(), dest = master) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  env(g, t, 0.004, vol, dur);
  o.connect(g); g.connect(dest);
  o.start(t); o.stop(t + dur + 0.05);
}

function noise(dur, vol, filterType, f0, f1, q = 1, t = now()) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = filterType;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = ctx.createGain();
  env(g, t, 0.003, vol, dur);
  s.connect(f); f.connect(g); g.connect(master);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}

export const sfx = {
  shoot() {
    if (!gate('shoot', 0.05)) return;
    tone('square', 1400 + Math.random() * 120, 380, 0.06, 0.07);
    noise(0.04, 0.05, 'highpass', 3000, 3000, 0.7);
  },
  hit() {
    if (!gate('hit', 0.03)) return;
    tone('triangle', 900, 500, 0.05, 0.08);
    noise(0.03, 0.06, 'bandpass', 2500, 1800, 2);
  },
  kill(big = false) {
    if (!gate('kill', 0.04)) return;
    noise(big ? 0.5 : 0.22, big ? 0.4 : 0.22, 'lowpass', big ? 2400 : 3200, 200, 0.8);
    tone('sine', big ? 140 : 220, 40, big ? 0.5 : 0.2, big ? 0.45 : 0.25);
    tone('square', 660, 1320, 0.06, 0.03);
  },
  hurt() {
    if (!gate('hurt', 0.1)) return;
    tone('sawtooth', 220, 60, 0.35, 0.3);
    noise(0.3, 0.3, 'lowpass', 1600, 120, 1);
  },
  dash() {
    if (!gate('dash', 0.1)) return;
    noise(0.2, 0.22, 'bandpass', 600, 3800, 3);
    tone('sine', 300, 900, 0.14, 0.08);
  },
  waveStart() {
    if (!gate('wave', 0.3)) return;
    const t = now();
    tone('square', 440, 440, 0.16, 0.08, t);
    tone('square', 660, 660, 0.22, 0.08, t + 0.18);
    tone('sine', 880, 880, 0.3, 0.06, t + 0.18);
  },
  alarm() {
    if (!gate('alarm', 0.5)) return;
    const t = now();
    for (let i = 0; i < 3; i++) {
      tone('sawtooth', 520, 330, 0.32, 0.12, t + i * 0.38);
    }
  },
  aimLock() { // 저격 드론 조준 고정 경고음
    if (!gate('aim', 0.08)) return;
    tone('square', 1760, 1760, 0.05, 0.05);
    tone('square', 1760, 1760, 0.05, 0.05, now() + 0.08);
  },
  enemyShot() {
    if (!gate('eshot', 0.05)) return;
    tone('sawtooth', 600, 180, 0.12, 0.08);
  },
  charge() {
    if (!gate('charge', 0.2)) return;
    tone('sawtooth', 120, 520, 0.7, 0.1);
  },
  thud() {
    if (!gate('thud', 0.1)) return;
    tone('sine', 90, 35, 0.3, 0.4);
    noise(0.2, 0.2, 'lowpass', 800, 100, 1);
  },
  pick() {
    if (!ctx || muted) return;
    const t = now();
    tone('triangle', 660, 660, 0.08, 0.1, t);
    tone('triangle', 990, 990, 0.08, 0.1, t + 0.07);
    tone('triangle', 1320, 1320, 0.16, 0.1, t + 0.14);
  },
  ui() {
    if (!gate('ui', 0.05)) return;
    tone('triangle', 880, 880, 0.05, 0.06);
  },
  victory() {
    if (!ctx || muted) return;
    const t = now();
    [523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, f, 0.35, 0.12, t + i * 0.12));
  },
  defeat() {
    if (!ctx || muted) return;
    const t = now();
    [392, 330, 262, 196].forEach((f, i) => tone('sawtooth', f, f * 0.98, 0.35, 0.08, t + i * 0.16));
  },
};
