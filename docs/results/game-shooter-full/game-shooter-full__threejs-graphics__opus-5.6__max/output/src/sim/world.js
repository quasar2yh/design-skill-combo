// 게임 규칙 전체를 담은 시뮬레이션. 화면·소리·UI는 여기서 내보내는 이벤트만 듣습니다.

import { CONFIG } from '../config.js';
import { DEG, Emitter, Rng, clamp } from '../util.js';
import { Arena, segmentCircle } from './arena.js';
import { Boss } from './boss.js';
import { BULLET, BulletPool } from './bullets.js';
import { Director } from './director.js';
import { EnemySystem } from './enemies.js';
import { barrelsOf, createStats, dashCooldownOf, fireRateOf, pierceOf, speedOf, upgradeById } from './upgrades.js';
import { ViewBox } from './viewbox.js';

const P = CONFIG.player;
const W = CONFIG.weapon;
const D = CONFIG.dash;

const MAX_STEP = 1 / 120;

export const createInput = () => ({ mx: 0, mz: 0, aimX: 0, aimZ: 0, fire: false, dash: false });
const REST = createInput(); // 아무것도 누르지 않은 입력

export class World extends Emitter {
  constructor(seed = 1) {
    super();
    this.rng = new Rng(seed);
    this.view = new ViewBox();
    this.arena = new Arena();
    this.bullets = new BulletPool(CONFIG.pools.bullets);
    this.player = {};
    this.enemies = new EnemySystem(this);
    this.boss = new Boss(this);
    this.director = new Director(this);
    this.god = false; // 검증용 무적
    this.reset(seed);
  }

  /** 웨이브 · 강화 · 체력 · 점수 · 풀을 모두 처음 상태로 */
  reset(seed) {
    if (seed !== undefined) this.rng.reseed(seed);
    this.phase = 'idle'; // idle | wave | rest | upgrade | lost | won
    this.time = 0;
    this.score = 0;
    this.kills = 0;
    this.shots = 0;
    this.hits = 0;
    this.stats = createStats();
    this.taken = [];
    this.purgeEnemyBullets = false;
    Object.assign(this.player, {
      x: P.start.x,
      z: P.start.z,
      vx: 0,
      vz: 0,
      r: P.radius,
      hp: P.hp,
      alive: true,
      invuln: 0,
      aim: Math.PI,
      fireCd: 0,
      dashT: 0,
      dashCd: 0,
      dashX: 0,
      dashZ: 1,
      dashBuffer: 0,
      moving: false,
      firing: false,
    });
    this.bullets.clear();
    this.enemies.clear();
    this.boss.reset();
    this.director.reset();
    this.emit('reset');
  }

  start() {
    this.director.beginWave(1, CONFIG.flow.firstDelay);
  }

  get accuracy() {
    return this.shots ? this.hits / this.shots : 0;
  }

  get dashCooldown() {
    return dashCooldownOf(this.stats);
  }

  addScore(n) {
    this.score += n;
  }

  /** 프레임 시간을 1/120초 이하로 나눠 진행합니다. 주사율과 무관하게 같은 판정을 얻습니다. */
  step(dt, input) {
    if (this.phase === 'idle') return;
    if (this.phase === 'upgrade') {
      this.settle(dt);
      return;
    }
    const n = Math.max(1, Math.ceil(dt / MAX_STEP - 1e-6));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      this.tick(h, input);
      input.dash = false;
      if (this.phase === 'upgrade') break;
    }
  }

  /** 강화를 고르는 동안: 날아가던 탄은 마저 날아가고 로봇은 멈춰 섭니다. */
  settle(dt) {
    REST.aimX = this.player.x;
    REST.aimZ = this.player.z;
    this.updatePlayer(dt, REST);
    this.updateBullets(dt);
  }

  tick(dt, input) {
    if (this.phase === 'wave' || this.phase === 'rest') this.time += dt;
    this.updatePlayer(dt, input);
    this.director.update(dt);
    if (this.phase === 'upgrade') return;
    this.enemies.update(dt);
    this.boss.update(dt);
    this.updateBullets(dt);
  }

  choose(id) {
    if (this.phase !== 'upgrade') return false;
    const offer = this.director.offer;
    if (!offer || !offer.some((u) => u.id === id)) return false;
    upgradeById(id).apply(this);
    this.taken.push(id);
    this.emit('upgrade', { id });
    this.director.beginWave(this.director.wave + 1);
    return true;
  }

  updatePlayer(dt, input) {
    const p = this.player;
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
    if (p.dashCd > 0) {
      p.dashCd -= dt;
      if (p.dashCd <= 0) {
        p.dashCd = 0;
        this.emit('dashReady');
      }
    }
    if (!p.alive) {
      p.firing = false;
      const k = Math.exp(-6 * dt);
      p.vx *= k;
      p.vz *= k;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      this.arena.resolve(p, p.r);
      return;
    }

    const ax = input.aimX - p.x;
    const az = input.aimZ - p.z;
    if (ax * ax + az * az > 0.04) p.aim = Math.atan2(ax, az);

    let mx = input.mx;
    let mz = input.mz;
    const ml = Math.hypot(mx, mz);
    if (ml > 1) {
      mx /= ml;
      mz /= ml;
    }
    p.moving = ml > 0.05;

    // 재사용 직전에 눌러도 먹히도록 대시 입력을 잠깐 기억합니다.
    if (input.dash) p.dashBuffer = 0.14;
    else if (p.dashBuffer > 0) p.dashBuffer -= dt;
    if (p.dashBuffer > 0 && p.dashCd <= 0 && p.dashT <= 0) {
      p.dashBuffer = 0;
      p.dashT = D.duration;
      p.dashCd = this.dashCooldown;
      if (ml > 0.05) {
        p.dashX = mx / Math.min(ml, 1);
        p.dashZ = mz / Math.min(ml, 1);
        const l = Math.hypot(p.dashX, p.dashZ) || 1;
        p.dashX /= l;
        p.dashZ /= l;
      } else {
        p.dashX = Math.sin(p.aim);
        p.dashZ = Math.cos(p.aim);
      }
      this.emit('dash', { x: p.x, z: p.z, dx: p.dashX, dz: p.dashZ });
    }

    const top = speedOf(this.stats);
    if (p.dashT > 0) {
      const step = Math.min(dt, p.dashT);
      const v = D.distance / D.duration;
      p.x += p.dashX * v * step;
      p.z += p.dashZ * v * step;
      p.dashT -= dt;
      p.vx = p.dashX * top;
      p.vz = p.dashZ * top;
      if (p.dashT <= 0) {
        p.dashT = 0;
        this.emit('dashEnd', { x: p.x, z: p.z });
      }
    } else {
      const maxDelta = (top / P.accelTime) * dt;
      const dvx = mx * top - p.vx;
      const dvz = mz * top - p.vz;
      const dl = Math.hypot(dvx, dvz);
      const f = dl > maxDelta ? maxDelta / dl : 1;
      p.vx += dvx * f;
      p.vz += dvz * f;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
    }

    this.arena.resolve(p, p.r);
    const edge = this.arena.half - 0.75;
    p.x = clamp(p.x, -edge, edge);
    p.z = clamp(p.z, -edge, edge);

    p.firing = input.fire;
    p.fireCd -= dt;
    if (input.fire) {
      const interval = 1 / fireRateOf(this.stats);
      while (p.fireCd <= 0) {
        this.shoot(input);
        p.fireCd += interval;
      }
    } else if (p.fireCd < 0) p.fireCd = 0;
  }

  shoot(input) {
    const p = this.player;
    const sin = Math.sin(p.aim);
    const cos = Math.cos(p.aim);
    // 총은 오른팔에 있으므로 총구에서 커서까지의 방향을 다시 구해 탄이 커서를 지나게 합니다.
    const mx = p.x + sin * W.muzzleForward - cos * W.muzzleSide;
    const mz = p.z + cos * W.muzzleForward + sin * W.muzzleSide;
    let ang = p.aim;
    const tx = input.aimX - mx;
    const tz = input.aimZ - mz;
    const reach = Math.hypot(input.aimX - p.x, input.aimZ - p.z);
    if (reach > 2.2) ang = Math.atan2(tx, tz);

    const barrels = barrelsOf(this.stats);
    const pierce = pierceOf(this.stats);
    const blocked = this.arena.raycast(p.x, p.z, mx, mz, 0);
    for (let b = 0; b < barrels; b++) {
      const split = barrels === 1 ? 0 : (b ? 1 : -1) * W.splitAngle * DEG;
      const a = ang + split + this.rng.range(-W.spread, W.spread) * DEG;
      const dx = Math.sin(a);
      const dz = Math.cos(a);
      this.shots++;
      if (blocked) {
        // 상자에 바짝 붙어 쏘면 총구가 상자 안에 들어가므로 바로 맞은 것으로 처리합니다.
        const h = this.arena.hit;
        this.emit('wallHit', { x: p.x + (mx - p.x) * h.t, z: p.z + (mz - p.z) * h.t, nx: h.nx, nz: h.nz, enemy: false });
        continue;
      }
      this.bullets.spawn(BULLET.PLAYER, mx, mz, dx * W.bulletSpeed, dz * W.bulletSpeed, W.life, W.bulletRadius, pierce);
    }
    this.emit('shoot', { x: mx, z: mz, a: ang });
  }

  /** 피해를 입으면 true. cause는 결과 화면의 조언에 쓰입니다. */
  hurtPlayer(sx, sz, cause, damage = 1) {
    const p = this.player;
    if (!p.alive || p.invuln > 0 || p.dashT > 0 || (this.phase !== 'wave' && this.phase !== 'rest')) return false;
    if (this.boss.state === 'dying') return false;
    if (!this.god) p.hp = Math.max(0, p.hp - damage);
    p.invuln = P.invuln;
    const dx = p.x - sx;
    const dz = p.z - sz;
    const l = Math.hypot(dx, dz) || 1;
    p.vx += (dx / l) * 5;
    p.vz += (dz / l) * 5;
    this.enemies.push(p.x, p.z, P.hitPushRadius, P.hitPushSpeed);
    this.emit('playerHit', { x: p.x, z: p.z, dx: dx / l, dz: dz / l, cause, hp: p.hp });
    if (p.hp <= 0) {
      p.alive = false;
      this.phase = 'lost';
      this.emit('lost', { x: p.x, z: p.z });
    }
    return true;
  }

  win() {
    if (this.phase === 'lost') return;
    this.addScore(this.player.hp * CONFIG.flow.hpBonus);
    this.phase = 'won';
    this.emit('won');
  }

  updateBullets(dt) {
    const b = this.bullets;
    const arena = this.arena;
    const p = this.player;
    const enemies = this.enemies;
    const boss = this.boss;
    const limit = arena.half + 9;

    for (let i = b.n - 1; i >= 0; i--) {
      b.age[i] += dt;
      const x0 = b.x[i];
      const z0 = b.z[i];
      const x1 = x0 + b.vx[i] * dt;
      const z1 = z0 + b.vz[i] * dt;
      if (b.age[i] > b.life[i] || Math.abs(x1) > limit || Math.abs(z1) > limit) {
        b.remove(i);
        continue;
      }
      const wall = arena.raycast(x0, z0, x1, z1, 0.04);
      const tWall = wall ? arena.hit.t : 2;
      const nx = arena.hit.nx;
      const nz = arena.hit.nz;
      const r = b.radius[i];
      let gone = false;

      if (b.kind[i] === BULLET.PLAYER) {
        const speed = Math.hypot(b.vx[i], b.vz[i]) || 1;
        const dx = b.vx[i] / speed;
        const dz = b.vz[i] / speed;
        // 한 스텝에 여러 적을 지나갈 수 있으므로 가까운 순서로 처리합니다.
        for (;;) {
          let best = null;
          let bestT = tWall;
          for (const e of enemies.list) {
            if (e.age < 0.06) continue; // 막 갈라져 나온 드론이 같은 탄에 바로 터지지 않게
            const reach = e.r + r;
            if (Math.abs(e.x - x0) > reach + 0.4 || Math.abs(e.z - z0) > reach + 0.4) continue;
            const t = segmentCircle(x0, z0, x1, z1, e.x, e.z, reach);
            if (t < 0 || t >= bestT || b.hasHit(i, e.id)) continue;
            best = e;
            bestT = t;
          }
          let hitBoss = false;
          if (boss.active && !b.hasHit(i, -1)) {
            const t = segmentCircle(x0, z0, x1, z1, boss.x, boss.z, boss.r + r);
            if (t >= 0 && t < bestT) {
              hitBoss = true;
              bestT = t;
            }
          }
          if (!hitBoss && !best) break;
          if (!b.scored[i]) {
            b.scored[i] = 1;
            this.hits++;
          }
          const hx = x0 + (x1 - x0) * bestT;
          const hz = z0 + (z1 - z0) * bestT;
          if (hitBoss) {
            // 보스는 관통되지 않습니다.
            b.recordHit(i, -1);
            boss.damage(W.damage, hx, hz, dx, dz);
            gone = true;
            break;
          }
          b.recordHit(i, best.id);
          enemies.damage(best, W.damage, dx, dz);
          if (b.pierce[i] === 0) {
            gone = true;
            break;
          }
          b.pierce[i]--;
        }
      } else if (p.alive && p.invuln <= 0 && p.dashT <= 0) {
        const t = segmentCircle(x0, z0, x1, z1, p.x, p.z, P.hitRadius + r);
        const bolt = b.kind[i] === BULLET.BOLT;
        if (t >= 0 && t < tWall && this.hurtPlayer(x0, z0, bolt ? 'bolt' : 'orb', bolt ? CONFIG.enemies.sniper.damage : CONFIG.boss.damage)) gone = true;
      }

      if (gone) {
        b.remove(i);
        continue;
      }
      if (wall) {
        this.emit('wallHit', {
          x: x0 + (x1 - x0) * tWall,
          z: z0 + (z1 - z0) * tWall,
          nx,
          nz,
          enemy: b.kind[i] !== BULLET.PLAYER,
        });
        b.remove(i);
        continue;
      }
      b.x[i] = x1;
      b.z[i] = z1;
    }

    if (this.purgeEnemyBullets) {
      this.purgeEnemyBullets = false;
      b.removeKind(true);
    }
  }
}
