// 게임 이벤트 → 눈에 보이는 반응. 시뮬레이션은 이 파일을 전혀 모릅니다.

import { CONFIG } from '../config.js';
import { GATES } from '../sim/director.js';
import { TYPE } from '../sim/enemies.js';
import { Rng, TAU } from '../util.js';
import { Debris, SPRITE, Sparks, SpriteBatch } from './particles.js';

const Y = CONFIG.weapon.muzzleHeight;
const F = CONFIG.feel;

// 선형 색
const CYAN = [0.048, 0.791, 1.0];
const CYAN_DIM = [0.02, 0.3, 0.4];
const WHITE = [1, 1, 1];
const WARM = [1.0, 0.78, 0.52];
const RED = [1.0, 0.05, 0.022];
const RED_DIM = [0.4, 0.02, 0.01];
const ORANGE = [1.0, 0.195, 0.0103];
const MAGENTA = [1.0, 0.035, 0.6];
const SMOKE = [0.05, 0.052, 0.058];
const EMBER = [0.5, 0.045, 0.025]; // 식어 가는 불덩이
const PLUM = [0.34, 0.03, 0.22];
const RING_WARM = [0.34, 0.27, 0.2];

// 파편 색(드론 도색과 같은 계열)
const STEEL = [0.16, 0.18, 0.2];
const DARK = [0.03, 0.033, 0.038];
const CRIMSON = [0.27, 0.02, 0.012];
const VIOLET = [0.11, 0.085, 0.13];
const IVORY = [0.72, 0.67, 0.52];

const KILL = {
  [TYPE.CHARGER]: { size: 1.15, sparks: 15, debris: [STEEL, CRIMSON, CRIMSON, DARK, STEEL, CRIMSON], glow: RED, scorch: 1.05 },
  [TYPE.MINI]: { size: 0.8, sparks: 9, debris: [CRIMSON, STEEL, DARK], glow: RED, scorch: 0.7 },
  [TYPE.SNIPER]: { size: 1.1, sparks: 16, debris: [STEEL, STEEL, DARK, DARK, CRIMSON, STEEL], glow: RED, scorch: 1.0 },
  [TYPE.SPLITTER]: { size: 1.45, sparks: 22, debris: [VIOLET, VIOLET, DARK, VIOLET, STEEL, VIOLET, DARK], glow: MAGENTA, scorch: 1.35 },
};

export class Effects {
  constructor({ scene, stage, rig, robot, bossView, world, reduced = false }) {
    this.stage = stage;
    this.rig = rig;
    this.robot = robot;
    this.bossView = bossView;
    this.world = world;
    this.rng = new Rng(4242); // 표현용 난수는 게임 난수와 분리(같은 시드면 같은 판이 나오도록)
    this.ground = new SpriteBatch(scene, 96, { ground: true, order: 2 });
    this.air = new SpriteBatch(scene, 140, { order: 14 });
    this.sparks = new Sparks(scene, 900);
    this.debris = new Debris(scene, reduced ? 80 : 180);
    this.density = reduced ? 0.55 : 1;
    this.muzzle = 0;
    this.hurt = 0;
    this.shock = 0;
    this.wreckT = 0;
    this.lowT = 0;
    this.dyingT = 0;
    this.listen(world);
  }

  clear() {
    this.ground.clear();
    this.air.clear();
    this.sparks.clear();
    this.debris.clear();
    this.muzzle = 0;
    this.hurt = 0;
    this.shock = 0;
  }

  // ── 재료 ──

  burst(x, y, z, count, { speed = [4, 11], up = [0.5, 5], life = [0.2, 0.5], colors = [WARM], width = 0.035, dir = null, spread = TAU }) {
    const g = this.rng;
    const base = dir ? Math.atan2(dir[0], dir[1]) : 0;
    const n = Math.max(1, Math.round(count * this.density));
    for (let i = 0; i < n; i++) {
      const a = base + g.range(-0.5, 0.5) * spread;
      const v = g.range(speed[0], speed[1]);
      const c = colors[i % colors.length];
      this.sparks.add(x, y, z, Math.sin(a) * v, g.range(up[0], up[1]), Math.cos(a) * v, g.range(life[0], life[1]), c[0], c[1], c[2], width * g.range(0.7, 1.3));
    }
  }

  shatter(x, y, z, colors, { speed = [2, 7], up = [2.5, 7], size = [0.13, 0.3], dx = 0, dz = 0 }) {
    const g = this.rng;
    const n = Math.max(1, Math.round(colors.length * this.density));
    for (let i = 0; i < n; i++) {
      const a = g.range(0, TAU);
      const v = g.range(speed[0], speed[1]);
      this.debris.add(
        x + Math.sin(a) * 0.2,
        y + g.range(-0.1, 0.2),
        z + Math.cos(a) * 0.2,
        Math.sin(a) * v + dx,
        g.range(up[0], up[1]),
        Math.cos(a) * v + dz,
        g.range(size[0], size[1]),
        colors[i % colors.length],
      );
    }
  }

  smoke(x, y, z, count, size, life = 1.0) {
    const g = this.rng;
    for (let i = 0; i < count * this.density; i++) {
      this.air.add(SPRITE.SMOKE, x + g.range(-0.3, 0.3) * size, y, z + g.range(-0.3, 0.3) * size, size * 0.35, size * g.range(0.8, 1.15), life * g.range(0.75, 1.15), SMOKE, {
        seed: g.next(),
        rot: g.range(0, TAU),
        vy: g.range(0.5, 1.3),
        vx: g.range(-0.4, 0.4),
        vz: g.range(-0.4, 0.4),
      });
    }
  }

  /** thin: 고리 굵기 배율. 큰 고리는 가늘게 */
  ring(x, z, from, to, life, color, thin = 1) {
    this.ground.add(SPRITE.RING, x, 0.05, z, from, to, life, color, { seed: thin });
  }

  explode(x, y, z, size, tint, { scorch = size, smoke = 2, light = 46, ring = RING_WARM } = {}) {
    const g = this.rng;
    this.air.add(SPRITE.BLAST, x, y, z, size * 0.3, size, 0.24 + size * 0.13, tint, { seed: g.next(), rot: g.range(0, TAU) });
    this.air.add(SPRITE.GLOW, x, y, z, size * 0.9, size * 1.9, 0.15, WARM);
    this.ring(x, z, size * 0.4, size * 1.9, 0.3, ring);
    if (scorch) this.ground.add(SPRITE.SCORCH, x, 0.035, z, scorch * 0.7, scorch * 1.1, 11, tint, { seed: g.next(), rot: g.range(0, TAU) });
    if (smoke) this.smoke(x, y + 0.2, z, smoke, size * 1.05);
    if (light) this.stage.blast(x, y + 0.7, z, light, 0.22);
  }

  // ── 이벤트 연결 ──

  listen(w) {
    const g = this.rng;

    w.on('shoot', (e) => {
      this.robot.fire();
      this.muzzle = 1;
      const x = e.x + Math.sin(e.a) * 0.12;
      const z = e.z + Math.cos(e.a) * 0.12;
      this.air.add(SPRITE.STAR, x, Y, z, 0.55, 0.34, 0.055, CYAN, { rot: g.range(0, TAU), seed: g.next() });
      this.air.add(SPRITE.GLOW, x, Y, z, 0.7, 0.9, 0.07, CYAN_DIM);
    });

    w.on('wallHit', (e) => {
      const c = e.enemy ? ORANGE : CYAN;
      this.burst(e.x, Y, e.z, e.enemy ? 3 : 5, { speed: [2, 8], up: [0.5, 4], life: [0.12, 0.34], colors: [c, WHITE], width: 0.028, dir: [e.nx || 0.01, e.nz || 0], spread: 2.4 });
      this.air.add(SPRITE.GLOW, e.x, Y, e.z, 0.24, 0.5, 0.1, c);
    });

    w.on('enemyHit', (e) => {
      if (e.dead) return;
      const c = e.type === TYPE.SPLITTER ? MAGENTA : RED;
      this.burst(e.x - e.dx * 0.35, Y, e.z - e.dz * 0.35, 5, { speed: [3, 9], up: [0.5, 4.5], life: [0.12, 0.32], colors: [WHITE, CYAN, c], width: 0.03, dir: [-e.dx, -e.dz], spread: 2.2 });
      this.air.add(SPRITE.GLOW, e.x - e.dx * 0.4, Y + 0.1, e.z - e.dz * 0.4, 0.35, 0.65, 0.09, CYAN);
    });

    w.on('enemyKilled', (e) => {
      const k = KILL[e.type];
      this.explode(e.x, Y, e.z, k.size, e.type === TYPE.SPLITTER ? PLUM : EMBER, { scorch: k.scorch });
      this.burst(e.x, Y, e.z, k.sparks, { speed: [4, 15], up: [0.5, 7], life: [0.22, 0.62], colors: [WARM, WHITE, k.glow], width: 0.04 });
      this.shatter(e.x, Y, e.z, k.debris, { dx: e.dx * 4.5, dz: e.dz * 4.5 });
      this.rig.shake(F.shakeKill, 0.11);
    });

    w.on('sniperFire', (e) => {
      this.air.add(SPRITE.STAR, e.x, Y, e.z, 0.8, 0.5, 0.08, ORANGE, { rot: g.range(0, TAU), seed: g.next() });
      this.burst(e.x, Y, e.z, 7, { speed: [3, 10], up: [0, 2.5], life: [0.1, 0.3], colors: [ORANGE, WHITE], width: 0.03, dir: [e.dx, e.dz], spread: 1.1 });
      this.stage.blast(e.x, Y + 0.4, e.z, 26, 0.12);
    });

    w.on('dash', (e) => {
      this.ring(e.x, e.z, 0.5, 2.1, 0.3, CYAN);
      this.air.add(SPRITE.GLOW, e.x, 0.7, e.z, 1.1, 1.9, 0.16, CYAN);
      this.burst(e.x, 0.45, e.z, 14, { speed: [4, 13], up: [0.2, 2.4], life: [0.15, 0.42], colors: [CYAN, CYAN, WHITE], width: 0.035, dir: [-e.dx, -e.dz], spread: 1.3 });
    });
    w.on('dashEnd', (e) => this.ring(e.x, e.z, 0.4, 1.3, 0.22, CYAN_DIM));
    w.on('dashReady', () => {
      const p = w.player;
      if (p.alive) this.ring(p.x, p.z, 1.3, 0.75, 0.24, CYAN);
    });

    w.on('playerHit', (e) => {
      this.robot.hurt();
      this.air.add(SPRITE.GLOW, e.x, Y, e.z, 1.0, 2.6, 0.2, RED);
      this.air.add(SPRITE.STAR, e.x, Y + 0.1, e.z, 1.3, 0.7, 0.1, WHITE, { rot: g.range(0, TAU), seed: g.next() });
      this.ring(e.x, e.z, 0.6, 3.4, 0.4, WHITE, 0.7);
      this.burst(e.x, Y, e.z, 26, { speed: [4, 14], up: [1, 7], life: [0.25, 0.7], colors: [WHITE, CYAN, WARM], width: 0.045 });
      this.shatter(e.x, Y, e.z, [IVORY, IVORY, DARK, IVORY], { dx: e.dx * 3, dz: e.dz * 3, size: [0.09, 0.18] });
      this.stage.blast(e.x, 1.5, e.z, 70, 0.26, '#ff5a40');
      this.rig.shake(F.shakeHit, F.shakeHit);
      this.hurt = 1;
      this.shock = 1;
    });

    w.on('lost', (e) => {
      this.explode(e.x, 1.0, e.z, 2.5, EMBER, { scorch: 2.2, smoke: 6, light: 170 });
      this.air.add(SPRITE.GLOW, e.x, 1.0, e.z, 2, 5, 0.35, CYAN);
      this.burst(e.x, 1.0, e.z, 70, { speed: [4, 17], up: [1, 9], life: [0.35, 1.0], colors: [WARM, WHITE, CYAN, RED], width: 0.05 });
      this.shatter(e.x, 1.0, e.z, [IVORY, IVORY, DARK, STEEL, IVORY, DARK, IVORY, STEEL, IVORY, DARK], { size: [0.12, 0.28], up: [3, 9] });
      this.ring(e.x, e.z, 1, 8, 0.7, WHITE, 0.4);
      this.rig.shake(0.6, 0.65);
      this.wreckT = 0.3;
    });

    w.on('waveStart', () => {
      this.stage.alarm = 1;
    });
    w.on('gate', (e) => {
      const gate = GATES[e.gate];
      const x = gate.x + gate.nx * 4.4;
      const z = gate.z + gate.nz * 4.4;
      this.stage.alarm = Math.max(this.stage.alarm, 0.6);
      this.ring(x, z, 1.5, 4.6, 0.7, RED_DIM, 0.4);
      this.air.add(SPRITE.GLOW, x, 1, z, 2.4, 3.6, 0.6, RED_DIM);
    });
    w.on('upgrade', () => {
      const p = w.player;
      this.ring(p.x, p.z, 0.4, 3.2, 0.55, CYAN);
      this.ring(p.x, p.z, 0.3, 1.8, 0.4, WHITE);
      this.air.add(SPRITE.GLOW, p.x, 1, p.z, 1, 2.6, 0.4, CYAN);
      this.burst(p.x, 0.3, p.z, 26, { speed: [1, 4], up: [5, 11], life: [0.4, 0.8], colors: [CYAN, WHITE], width: 0.035 });
    });

    // ── 보스 ──
    w.on('bossEnter', () => this.rig.shake(0.16, 0.2));
    w.on('bossTell', (e) => {
      if (e.pattern === 'charge') this.ring(e.x, e.z, 3.6, 2.1, 0.35, RED);
    });
    w.on('bossRing', (e) => {
      this.bossView.punch(0.6);
      this.ring(e.x, e.z, 1.8, 4.4, 0.34, RED, 0.5);
      this.stage.blast(e.x, 1.8, e.z, 60, 0.2, '#ff5030');
      this.rig.shake(0.035, 0.1);
    });
    w.on('bossSummon', (e) => {
      this.air.add(SPRITE.GLOW, e.x, Y, e.z, 1.2, 2.2, 0.3, RED);
      this.ring(e.x, e.z, 0.3, 1.8, 0.35, RED);
      this.burst(e.x, Y, e.z, 7, { colors: [RED, WHITE], life: [0.15, 0.4] });
    });
    w.on('bossCharge', (e) => {
      this.rig.shake(0.12, 0.16);
      this.ring(e.x, e.z, 1.5, 4.5, 0.4, RED);
      this.smoke(e.x - e.dx * 1.4, 0.5, e.z - e.dz * 1.4, 4, 1.6);
    });
    w.on('bossCrash', (e) => {
      this.bossView.punch(1.2);
      this.explode(e.x, 0.8, e.z, 1.7, EMBER, { smoke: 5, light: 110 });
      this.burst(e.x, 0.8, e.z, 42, { speed: [5, 18], up: [1, 8], life: [0.3, 0.8], colors: [WARM, WHITE, RED], width: 0.045 });
      this.shatter(e.x, 0.8, e.z, [STEEL, DARK, STEEL, CRIMSON, STEEL, DARK], { size: [0.14, 0.32] });
      this.rig.shake(0.34, 0.4);
    });
    w.on('bossStop', (e) => {
      this.rig.shake(0.1, 0.16);
      this.ring(e.x, e.z, 1.8, 4, 0.3, RED_DIM);
    });
    w.on('bossOpen', (e) => {
      this.ring(e.x, e.z, 1.6, 3.2, 0.4, CYAN);
      this.smoke(e.x, 1.4, e.z, 3, 1.3, 0.8);
    });
    w.on('bossPhase', (e) => {
      this.explode(e.x, 1.4, e.z, 2.8, EMBER, { smoke: 6, light: 220 });
      // 붉은 고리는 공격 예고로 읽히므로, 피해가 없는 충격파는 흰빛으로만 그립니다.
      this.ring(e.x, e.z, 1.5, 8, 0.6, RING_WARM, 0.3);
      this.burst(e.x, 1.4, e.z, 60, { speed: [6, 20], up: [1, 9], life: [0.35, 0.9], colors: [RED, WHITE, MAGENTA], width: 0.05 });
      this.shatter(e.x, 1.4, e.z, [CRIMSON, STEEL, DARK, CRIMSON, STEEL, CRIMSON, DARK, STEEL], { size: [0.16, 0.36], speed: [4, 10], up: [4, 9] });
      this.rig.shake(0.36, 0.42);
      this.shock = Math.max(this.shock, 0.6);
    });
    w.on('bossHit', (e) => {
      if (e.armored) {
        // 닫힌 장갑: 탄이 튕겨 나갑니다.
        this.burst(e.x, 1.2, e.z, 3, { speed: [4, 10], up: [1, 5], life: [0.1, 0.28], colors: [WHITE, CYAN], width: 0.026, dir: [-e.dx, -e.dz], spread: 1.7 });
        this.air.add(SPRITE.GLOW, e.x, 1.2, e.z, 0.2, 0.4, 0.08, CYAN_DIM);
      } else {
        this.burst(e.x, 1.2, e.z, 6, { speed: [4, 13], up: [1, 7], life: [0.15, 0.45], colors: [WARM, RED, WHITE], width: 0.038, dir: [-e.dx, -e.dz], spread: 2.4 });
        this.air.add(SPRITE.GLOW, e.x, 1.25, e.z, 0.5, 1.0, 0.11, WARM);
      }
    });
    w.on('bossKilled', (e) => {
      this.explode(e.x, 1.4, e.z, 3.4, EMBER, { scorch: 0, smoke: 6, light: 300 });
      this.air.add(SPRITE.GLOW, e.x, 1.4, e.z, 3, 9, 0.5, WHITE);
      this.ring(e.x, e.z, 2, 15, 1.0, WARM, 0.35);
      this.burst(e.x, 1.4, e.z, 90, { speed: [6, 22], up: [1, 11], life: [0.4, 1.1], colors: [WARM, WHITE, RED], width: 0.055 });
      this.rig.shake(F.shakeBoss, F.shakeBoss);
      this.shock = 1;
      this.dyingT = 0;
    });
    w.on('bossGone', (e) => {
      for (let i = 0; i < 4; i++) this.explode(e.x + g.range(-1.2, 1.2), 1.0 + g.range(0, 0.8), e.z + g.range(-1.2, 1.2), g.range(2.6, 4.2), EMBER, { scorch: i ? 0 : 3.6, smoke: 4, light: i ? 0 : 420 });
      this.air.add(SPRITE.GLOW, e.x, 1.5, e.z, 5, 14, 0.6, WHITE);
      this.ring(e.x, e.z, 2, 18, 1.1, WHITE, 0.35);
      this.ring(e.x, e.z, 1, 12, 0.9, CYAN, 0.4);
      this.burst(e.x, 1.4, e.z, 160, { speed: [5, 26], up: [2, 14], life: [0.5, 1.5], colors: [WARM, WHITE, RED, CYAN], width: 0.06 });
      const parts = [];
      for (let i = 0; i < 34; i++) parts.push([STEEL, CRIMSON, DARK, STEEL][i % 4]);
      this.shatter(e.x, 1.4, e.z, parts, { size: [0.2, 0.62], speed: [3, 13], up: [4, 13] });
      this.rig.shake(F.shakeBoss, F.shakeBoss);
    });
  }

  update(dt, realDt) {
    const w = this.world;
    const g = this.rng;
    const p = w.player;

    // 총구 조명
    this.muzzle = Math.max(0, this.muzzle - realDt * 16);
    const L = this.stage.muzzleLight;
    if (this.muzzle > 0) {
      const s = Math.sin(p.aim);
      const c = Math.cos(p.aim);
      const W = CONFIG.weapon;
      L.position.set(p.x + s * (W.muzzleForward + 0.35) - c * W.muzzleSide, 1.15, p.z + c * (W.muzzleForward + 0.35) + s * W.muzzleSide);
    }
    L.intensity = 34 * this.muzzle * this.muzzle;

    // 부서진 로봇에서 피어오르는 연기와 스파크
    if (w.phase === 'lost') {
      this.wreckT -= dt;
      if (this.wreckT <= 0) {
        this.wreckT = g.range(0.16, 0.42);
        this.smoke(p.x, 1.1, p.z, 1, 1.1, 1.3);
        if (g.next() < 0.6) this.burst(p.x, 1.0, p.z, 7, { speed: [2, 7], up: [2, 6], life: [0.2, 0.55], colors: [CYAN, WHITE], width: 0.032 });
      }
    } else if (p.alive && p.hp === 1 && (w.phase === 'wave' || w.phase === 'rest')) {
      // 체력 1: 몸체에서 불꽃이 튑니다.
      this.lowT -= dt;
      if (this.lowT <= 0) {
        this.lowT = g.range(0.25, 0.6);
        this.burst(p.x, 0.95, p.z, 5, { speed: [1, 5], up: [2, 5], life: [0.2, 0.45], colors: [WARM, WHITE], width: 0.028 });
        this.smoke(p.x, 1.1, p.z, 1, 0.7, 0.8);
      }
    }

    // 무너지는 보스: 여기저기서 연쇄 폭발
    const b = w.boss;
    if (b.state === 'dying') {
      this.dyingT -= dt;
      if (this.dyingT <= 0) {
        this.dyingT = 0.13;
        const a = g.range(0, TAU);
        const r = g.range(0.4, 1.8);
        const x = b.x + Math.sin(a) * r;
        const z = b.z + Math.cos(a) * r;
        this.explode(x, g.range(0.6, 1.8), z, g.range(0.8, 1.6), EMBER, { scorch: 0, smoke: 1, light: 90 });
        this.burst(x, 1.2, z, 12, { speed: [4, 15], up: [1, 8], life: [0.25, 0.7], colors: [WARM, WHITE, RED], width: 0.045 });
        this.shatter(x, 1.2, z, [STEEL, CRIMSON], { size: [0.15, 0.34] });
        this.rig.shake(0.09, 0.3);
      }
    }

    this.ground.update(dt);
    this.air.update(dt);
    this.sparks.update(dt);
    this.debris.update(dt);

    // 피격 화면 효과는 실제 시간으로 가라앉습니다.
    this.hurt = Math.max(0, this.hurt - realDt * 2.4);
    this.shock = Math.max(0, this.shock - realDt * 4.2);
    const low = p.alive && p.hp === 1 && w.phase !== 'idle' ? 0.2 + 0.1 * Math.sin(this.stage.time * 5) : 0;
    const u = this.stage.post.u;
    u.uHurt.value = Math.max(this.hurt * this.hurt, low);
    u.uShock.value = this.shock * this.shock;
  }
}
