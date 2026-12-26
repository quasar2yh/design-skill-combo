// WebAudio 합성 효과음. 외부 음원 파일 없음.
let ctx = null, master = null, sfxBus = null, ambBus = null, noiseBuf = null;
let muted = false;
let recent = 0, recentT = 0;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.8;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
  master.connect(comp); comp.connect(ctx.destination);
  sfxBus = ctx.createGain(); sfxBus.connect(master);
  ambBus = ctx.createGain(); ambBus.gain.value = 0.0; ambBus.connect(master);
  const len = ctx.sampleRate * 2;
  noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  startAmbience();
}

export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.8; }
export function isMuted() { return muted; }

function now() { return ctx.currentTime; }

function out(pan = 0, gain = 1) {
  const g = ctx.createGain(); g.gain.value = gain;
  if (ctx.createStereoPanner) {
    const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
    g.connect(p); p.connect(sfxBus);
  } else g.connect(sfxBus);
  return g;
}

function noise(dest, t0, dur, { type = 'bandpass', freq = 1000, q = 1, freqEnd = null, gain = 1, attack = 0.002 } = {}) {
  const src = ctx.createBufferSource(); src.buffer = noiseBuf;
  src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t0); f.Q.value = q;
  if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(dest);
  src.start(t0, Math.random() * 1.5); src.stop(t0 + dur + 0.05);
}

function tone(dest, t0, dur, { type = 'sine', freq = 200, freqEnd = null, gain = 1, attack = 0.003 } = {}) {
  const o = ctx.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(dest);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

function budget() {
  // 한꺼번에 너무 많은 소리가 나지 않게 100ms 당 개수 제한
  const t = performance.now();
  if (t - recentT > 100) { recentT = t; recent = 0; }
  if (recent > 9) return false;
  recent++;
  return true;
}

// 재질별 충돌음. k = 0..1 세기
export function impact(mat, k, pan = 0, dist = 10) {
  if (!ctx || muted || !budget()) return;
  const t = now();
  const att = Math.min(1, 14 / Math.max(6, dist));
  const v = Math.max(0.05, Math.min(1, k)) * att;
  const o = out(pan, v);
  const pitch = 0.85 + Math.random() * 0.3;
  if (mat === 'wood') {
    noise(o, t, 0.09, { freq: 750 * pitch, q: 3, gain: 0.7 });
    tone(o, t, 0.16, { freq: 190 * pitch, freqEnd: 110, gain: 0.6, type: 'triangle' });
  } else if (mat === 'stone') {
    noise(o, t, 0.22, { type: 'lowpass', freq: 520 * pitch, q: 0.7, gain: 0.9 });
    tone(o, t, 0.2, { freq: 80 * pitch, freqEnd: 45, gain: 0.8 });
    noise(o, t, 0.05, { freq: 2600, q: 2, gain: 0.25 });
  } else if (mat === 'glass') {
    for (let i = 0; i < 3; i++) tone(o, t + i * 0.008, 0.25 + Math.random() * 0.2, { freq: (2400 + Math.random() * 2600), gain: 0.18 });
    noise(o, t, 0.05, { type: 'highpass', freq: 3500, q: 0.7, gain: 0.35 });
  } else { // ground / projectile
    noise(o, t, 0.25, { type: 'lowpass', freq: 380 * pitch, q: 0.8, gain: 0.8 });
    tone(o, t, 0.18, { freq: 65, freqEnd: 40, gain: 0.5 });
  }
}

export function breakSound(mat, pan = 0, dist = 10) {
  if (!ctx || muted) return;
  const t = now();
  const att = Math.min(1, 16 / Math.max(6, dist));
  const o = out(pan, att);
  if (mat === 'wood') {
    noise(o, t, 0.06, { freq: 1800, q: 1.5, gain: 0.9, attack: 0.001 });
    noise(o, t + 0.02, 0.35, { freq: 520, q: 2, freqEnd: 260, gain: 0.5 });
    tone(o, t, 0.12, { freq: 140, freqEnd: 70, gain: 0.5, type: 'sawtooth' });
  } else if (mat === 'glass') {
    noise(o, t, 0.4, { type: 'highpass', freq: 2500, q: 0.6, gain: 0.6, attack: 0.001 });
    for (let i = 0; i < 9; i++) tone(o, t + Math.random() * 0.25, 0.2 + Math.random() * 0.35, { freq: 2000 + Math.random() * 4500, gain: 0.12 });
  } else {
    noise(o, t, 0.45, { type: 'lowpass', freq: 900, q: 0.7, freqEnd: 200, gain: 1 });
    tone(o, t, 0.3, { freq: 60, freqEnd: 35, gain: 0.8 });
  }
}

export function explosion(pan = 0) {
  if (!ctx || muted) return;
  const t = now();
  const o = out(pan, 1.2);
  noise(o, t, 1.2, { type: 'lowpass', freq: 2400, freqEnd: 90, q: 0.5, gain: 1, attack: 0.002 });
  tone(o, t, 0.9, { freq: 70, freqEnd: 28, gain: 1 });
  noise(o, t + 0.05, 0.6, { freq: 300, q: 1, gain: 0.4 });
}

export function splitSound(pan = 0) {
  if (!ctx || muted) return;
  const t = now(); const o = out(pan, 0.7);
  noise(o, t, 0.12, { freq: 1500, q: 2, gain: 0.8, attack: 0.001 });
  for (let i = 0; i < 3; i++) tone(o, t + i * 0.03, 0.18, { freq: 500 + i * 160, freqEnd: 900 + i * 200, gain: 0.25, type: 'triangle' });
}

let creak = null;
export function creakStart() {
  if (!ctx || muted || creak) return;
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 300; f.Q.value = 8;
  const g = ctx.createGain(); g.gain.value = 0.0;
  src.connect(f); f.connect(g); g.connect(sfxBus);
  src.start();
  creak = { src, f, g };
}
export function creakUpdate(power, speed) {
  if (!creak) return;
  const t = now();
  creak.f.frequency.setTargetAtTime(180 + power * 520, t, 0.05);
  creak.g.gain.setTargetAtTime(Math.min(0.35, speed * 0.5) * (0.4 + power), t, 0.04);
}
export function creakStop() {
  if (!creak) return;
  const c = creak; creak = null;
  c.g.gain.setTargetAtTime(0, now(), 0.03);
  setTimeout(() => { try { c.src.stop(); } catch (e) { /* 이미 정지 */ } }, 200);
}

// 래칫 딸깍 (힘 10% 단위)
export function ratchet(power) {
  if (!ctx || muted) return;
  const t = now(); const o = out(0, 0.5);
  noise(o, t, 0.03, { freq: 2200 + power * 1500, q: 6, gain: 0.8, attack: 0.001 });
  tone(o, t, 0.04, { freq: 300 + power * 400, gain: 0.3, type: 'square' });
}

export function launch(power) {
  if (!ctx || muted) return;
  const t = now(); const o = out(0, 1);
  noise(o, t, 0.35, { freq: 400, freqEnd: 1800, q: 1.2, gain: 0.5 + power * 0.4 });
  // 팔이 멈춤대에 부딪히는 쿵
  tone(o, t + 0.1, 0.25, { freq: 120, freqEnd: 55, gain: 0.9 });
  noise(o, t + 0.1, 0.18, { type: 'lowpass', freq: 700, gain: 0.8 });
  noise(o, t + 0.1, 0.06, { freq: 1600, q: 3, gain: 0.5 });
}

export function whoosh(speed) {
  if (!ctx || muted) return;
  const t = now(); const o = out(0, 0.4);
  noise(o, t, 0.5, { freq: 300 + speed * 30, freqEnd: 200, q: 2, gain: 0.5 });
}

export function flagDown() {
  if (!ctx || muted) return;
  const t = now(); const o = out(0, 0.55);
  const notes = [392, 523.25, 659.25];
  notes.forEach((f, i) => {
    tone(o, t + i * 0.1, 0.35, { freq: f, gain: 0.35, type: 'sawtooth' });
    tone(o, t + i * 0.1, 0.35, { freq: f * 2, gain: 0.1, type: 'triangle' });
  });
}

export function winFanfare() {
  if (!ctx || muted) return;
  const t = now(); const o = out(0, 0.5);
  const seq = [[523.25, 0], [659.25, 0.14], [783.99, 0.28], [1046.5, 0.42], [783.99, 0.62], [1046.5, 0.76]];
  for (const [f, d] of seq) {
    tone(o, t + d, 0.4, { freq: f, gain: 0.3, type: 'sawtooth' });
    tone(o, t + d, 0.4, { freq: f / 2, gain: 0.2, type: 'triangle' });
  }
}

export function loseSound() {
  if (!ctx || muted) return;
  const t = now(); const o = out(0, 0.5);
  [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(o, t + i * 0.22, 0.5, { freq: f, gain: 0.28, type: 'triangle' }));
}

export function uiClick() {
  if (!ctx || muted) return;
  const t = now(); const o = out(0, 0.35);
  tone(o, t, 0.08, { freq: 660, freqEnd: 880, gain: 0.4, type: 'triangle' });
}

export function starSound(i) {
  if (!ctx || muted) return;
  const t = now(); const o = out(0, 0.45);
  tone(o, t, 0.5, { freq: 880 * Math.pow(1.26, i), gain: 0.3, type: 'triangle' });
  tone(o, t, 0.5, { freq: 1760 * Math.pow(1.26, i), gain: 0.1 });
}

function startAmbience() {
  // 평원의 바람: 저역 필터 노이즈 + 느린 LFO
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; f.Q.value = 0.6;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.08;
  const lfoG = ctx.createGain(); lfoG.gain.value = 180;
  lfo.connect(lfoG); lfoG.connect(f.frequency);
  const g = ctx.createGain(); g.gain.value = 0.22;
  src.connect(f); f.connect(g); g.connect(ambBus);
  src.start(); lfo.start();
  ambBus.gain.setTargetAtTime(0.35, now(), 2);
}
