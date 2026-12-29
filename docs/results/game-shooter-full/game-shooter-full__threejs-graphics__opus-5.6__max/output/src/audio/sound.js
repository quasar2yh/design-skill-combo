// 효과음 재생. 첫 입력 뒤에 켜지고, M으로 끕니다.
// 파형은 불러오는 동안 미리 계산해 두고(synth.js), 재생할 때는 버퍼만 틀어 프레임을 방해하지 않습니다.

import { TYPE } from '../sim/enemies.js';
import { clamp } from '../util.js';
import { synthesize } from './synth.js';

const MUTE_KEY = 'reactor-watch:muted';
const RATE = 44100;
const VOLUME = 0.8;

const readMuted = () => {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
};

export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = readMuted();
    this.waves = {};
    this.buffers = {};
    this.last = {};
    this.aims = new Map(); // 저격 조준음: 드론 id → 재생 중인 음
    this.paused = false;
  }

  /** 파형 계산. 8ms마다 화면에 차례를 넘겨 불러오는 표시가 멈추지 않게 합니다. */
  async prepare() {
    let t0 = performance.now();
    for (const _ of synthesize(this.waves, RATE)) {
      if (performance.now() - t0 < 8) continue;
      await new Promise((done) => setTimeout(done));
      t0 = performance.now();
    }
  }

  /** 사용자 입력 안에서 불러야 합니다. 여러 번 불러도 됩니다. */
  unlock() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!this.ctx) {
      const c = (this.ctx = new Context({ latencyHint: 'interactive' }));
      const squash = c.createDynamicsCompressor();
      squash.threshold.value = -15;
      squash.ratio.value = 5;
      squash.attack.value = 0.003;
      squash.release.value = 0.14;
      this.master = c.createGain();
      this.master.gain.value = this.muted ? 0 : VOLUME;
      // 큰 폭발이 겹쳐도 찢어지지 않도록 마지막에 부드럽게 눌러 줍니다.
      const trim = c.createGain();
      trim.gain.value = 0.6;
      const soft = c.createWaveShaper();
      soft.curve = Float32Array.from({ length: 1025 }, (_, i) => (Math.tanh((i / 512 - 1) * 1.25) / Math.tanh(1.25)) * 0.97);
      this.master.connect(squash).connect(trim).connect(soft).connect(c.destination);
      for (const [name, data] of Object.entries(this.waves)) {
        const b = c.createBuffer(1, data.length, RATE);
        b.copyToChannel(data, 0);
        this.buffers[name] = b;
      }
      this.waves = null;
      const hum = c.createBufferSource();
      hum.buffer = this.buffers.hum;
      hum.loop = true;
      this.humGain = c.createGain();
      this.humGain.gain.value = 0.1;
      hum.connect(this.humGain).connect(this.master);
      hum.start();
    }
    if (this.ctx.state === 'suspended' && !this.paused) this.ctx.resume();
  }

  setPaused(on) {
    this.paused = on;
    if (!this.ctx) return;
    if (on) this.ctx.suspend();
    else this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch {
      // 저장이 막혀 있어도 이번 판에는 적용됩니다.
    }
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : VOLUME, this.ctx.currentTime, 0.015);
    return this.muted;
  }

  /** gap: 같은 소리가 이 간격(초) 안에 겹치면 건너뜁니다. */
  play(name, { gain = 1, rate = 1, pan = 0, gap = 0.03 } = {}) {
    const c = this.ctx;
    if (!c || c.state !== 'running' || this.muted) return null;
    const now = c.currentTime;
    if (now - (this.last[name] ?? -1) < gap) return null;
    this.last[name] = now;
    const src = c.createBufferSource();
    src.buffer = this.buffers[name];
    src.playbackRate.value = rate;
    const g = c.createGain();
    g.gain.value = gain;
    const p = c.createStereoPanner();
    p.pan.value = clamp(pan, -0.8, 0.8);
    src.connect(g).connect(p).connect(this.master);
    src.start();
    return { src, g };
  }

  stop(handle, fade = 0.04) {
    if (!handle || !this.ctx) return;
    const t = this.ctx.currentTime;
    handle.g.gain.setTargetAtTime(0, t, fade / 3);
    handle.src.stop(t + fade);
  }

  /** 월드 위치에서 나는 소리: 화면 좌우로 벌리고, 화면 밖이면 작게 */
  at(world, name, e, opt = {}) {
    const p = world.view.project(e.x, 0.9, e.z, _p);
    const out = Math.max(0, Math.hypot(p.x, p.y) - 1);
    return this.play(name, { ...opt, pan: p.x * 0.6, gain: (opt.gain ?? 1) / (1 + out * 1.4) });
  }

  listen(w) {
    const vary = (amount) => 1 + (Math.random() * 2 - 1) * amount; // 같은 소리가 기계적으로 반복되지 않게
    const at = (name, opt) => (e) => this.at(w, name, e, typeof opt === 'function' ? opt(e) : opt);

    w.on('shoot', () => this.play('shoot', { gain: 0.36, rate: vary(0.05), gap: 0.045 }));
    w.on('enemyHit', (e) => !e.dead && this.at(w, 'hit', e, { gain: 0.55, rate: vary(0.09), gap: 0.035 }));
    w.on('enemyKilled', (e) => {
      if (e.type === TYPE.SPLITTER) this.at(w, 'killBig', e, { gain: 0.8, rate: vary(0.06) });
      else this.at(w, 'kill', e, { gain: e.type === TYPE.MINI ? 0.5 : 0.72, rate: (e.type === TYPE.MINI ? 1.35 : 1) * vary(0.08) });
    });
    w.on('playerHit', () => this.play('hurt', { gain: 0.95 }));
    w.on('dash', () => this.play('dash', { gain: 0.75, rate: vary(0.04) }));
    w.on('dashReady', () => w.player.alive && this.play('dashReady', { gain: 0.5 }));
    w.on('waveStart', (e) => this.play(e.boss ? 'waveBoss' : 'wave', { gain: 0.8 }));
    w.on('waveClear', () => this.play('clear', { gain: 0.8 }));
    w.on('offer', () => this.play('cards', { gain: 0.9 }));
    w.on('upgrade', () => this.play('pick', { gain: 0.8 }));
    w.on('lost', () => this.play('lost', { gain: 1 }));
    w.on('won', () => this.play('won', { gain: 0.8 }));

    w.on('sniperAim', (e) => this.aims.set(e.id, this.at(w, 'aim', e, { gain: 0.55, gap: 0 })));
    w.on('sniperLock', at('lock', { gain: 0.55 }));
    w.on('sniperFire', at('sniperFire', () => ({ gain: 0.7, rate: vary(0.05) })));

    w.on('bossTell', (e) => {
      const name = { barrage: 'tellBarrage', charge: 'tellCharge', summon: 'tellSummon' }[e.pattern];
      // 예고음의 길이를 실제 예고 시간에 맞춥니다(2단계에서는 더 빠르고 높게 들림).
      const length = this.buffers[name]?.duration || e.duration;
      this.at(w, name, e, { gain: 0.8, rate: clamp(length / e.duration, 0.8, 1.6) });
    });
    w.on('bossRing', at('ring', () => ({ gain: 0.7, rate: vary(0.04) })));
    w.on('bossCharge', at('charge', { gain: 0.9 }));
    w.on('bossCrash', at('crash', { gain: 0.9 }));
    w.on('bossStop', at('ring', { gain: 0.6, rate: 0.7 }));
    w.on('bossOpen', at('open', { gain: 0.75 }));
    w.on('bossPhase', (e) => {
      this.at(w, 'killBig', e, { gain: 1, rate: 0.7 });
      this.play('waveBoss', { gain: 0.6, rate: 1.25 });
    });
    w.on('bossHit', (e) => this.at(w, e.armored ? 'armor' : 'hit', e, { gain: e.armored ? 0.42 : 0.7, rate: vary(0.08) * (e.armored ? 1 : 0.8), gap: 0.05 }));
    w.on('bossKilled', () => this.play('bossKill', { gain: 1 }));
    w.on('bossGone', () => this.play('bossKill', { gain: 0.9, rate: 0.82 }));
    w.on('reset', () => {
      for (const h of this.aims.values()) this.stop(h);
      this.aims.clear();
    });
  }

  /** 조준하던 저격 드론이 부서지거나 조준을 멈추면 조준음도 끊습니다. */
  update(world) {
    if (!this.aims.size) return;
    for (const [id, handle] of this.aims) {
      const e = world.enemies.list.find((v) => v.id === id);
      if (e && e.state === 'aim') continue;
      this.stop(handle);
      this.aims.delete(id);
    }
  }
}

const _p = { x: 0, y: 0, depth: 0 };
