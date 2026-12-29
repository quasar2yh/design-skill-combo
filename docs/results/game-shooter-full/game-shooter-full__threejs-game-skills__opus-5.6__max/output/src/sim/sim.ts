import { Arena } from './arena.ts';
import type { CastHit } from './arena.ts';
import { Boss } from './boss.ts';
import { BulletPool, segmentCircle } from './bullets.ts';
import { CFG, GATES } from './config.ts';
import { createEnemy, resetEnemy, SPEC, updateEnemies } from './enemies.ts';
import { NavField } from './nav.ts';
import { createRng } from './rng.ts';
import type { Enemy, HurtCause, Intent, KindId, Phase, SimEvent, UpgradeId } from './types.ts';
import { Kind } from './types.ts';
import { WaveDirector } from './waves.ts';

const DEG = Math.PI / 180;
export const UPGRADE_IDS: readonly UpgradeId[] = [
  'fireRate', 'moveSpeed', 'pierce', 'heal', 'dashCooldown', 'split',
];
export const BOSS_WAVE = CFG.waves.length;

export interface PlayerState {
  x: number;
  z: number;
  vx: number;
  vz: number;
  /** 상체가 보는 방향 */
  aimX: number;
  aimZ: number;
  aimDist: number;
  hp: number;
  radius: number;
  invuln: number;
  dashT: number;
  dashDx: number;
  dashDz: number;
  dashCd: number;
  fireCd: number;
  firing: boolean;
}

export interface PlayerStats {
  fireRate: number;
  speed: number;
  pierce: number;
  dashCooldown: number;
  streams: number;
}

export interface RunStats {
  time: number;
  kills: number;
  shots: number;
  hits: number;
  score: number;
  killScore: number;
  waveScore: number;
  hpScore: number;
  accuracyScore: number;
  hitsTaken: number;
}

/**
 * 게임 규칙 전체. three.js와 DOM을 전혀 모르며, 의도(Intent)를 받아 한 스텝씩 나아가고 사건(SimEvent)을 내보낸다.
 * 덕분에 같은 코드를 Node에서 그대로 돌려 밸런스를 잴 수 있다(tests/sim).
 */
export class Sim {
  readonly arena = new Arena();
  readonly nav = new NavField(this.arena, 0.72);
  readonly bossNav = new NavField(this.arena, 1.8);
  readonly enemies: Enemy[] = [];
  readonly playerBullets = new BulletPool(CFG.pool.playerBullets);
  readonly enemyBullets = new BulletPool(CFG.pool.enemyBullets);
  readonly boss = new Boss();
  readonly waves = new WaveDirector();

  readonly player: PlayerState = {
    x: 0, z: 6, vx: 0, vz: 0, aimX: 0, aimZ: -1, aimDist: 6, hp: CFG.player.hp, radius: CFG.player.radius,
    invuln: 0, dashT: 0, dashDx: 0, dashDz: -1, dashCd: 0, fireCd: 0, firing: false,
  };
  readonly stats: PlayerStats = {
    fireRate: CFG.player.fireRate, speed: CFG.player.speed, pierce: 0, dashCooldown: CFG.player.dashCooldown, streams: 1,
  };
  readonly run: RunStats = {
    time: 0, kills: 0, shots: 0, hits: 0, score: 0, killScore: 0, waveScore: 0, hpScore: 0, accuracyScore: 0, hitsTaken: 0,
  };
  readonly owned: Record<UpgradeId, number> = {
    fireRate: 0, moveSpeed: 0, pierce: 0, heal: 0, dashCooldown: 0, split: 0,
  };

  phase: Phase = 'ready';
  phaseTimer = 0;
  /** 0부터. BOSS_WAVE이면 보스 */
  wave = 0;
  offered: UpgradeId[] = [];
  /** 마지막으로 맞은 원인 */
  lastCause: HurtCause = 'contact';
  /** 개발용 무적(?god) */
  god = false;
  rng: () => number = createRng(1);

  /** 렌더러가 카메라 시야로 바꿔 끼운다. 기본값은 대략적인 화면 크기 */
  isOnScreen: (x: number, z: number, margin: number) => boolean = (x, z, margin) => {
    const dx = x - this.player.x;
    const dz = z - this.player.z;
    return Math.abs(dx) < 15 + margin && dz > -14 - margin && dz < 9 + margin;
  };

  emit: (event: SimEvent) => void = () => {};

  private nextId = 1;
  private navTimer = 0;
  private dashBuffer = 0;
  private waveHitsTaken = 0;
  private readonly cast: CastHit = { t: 0, nx: 0, nz: 0 };

  constructor() {
    for (let i = 0; i < CFG.pool.enemies; i += 1) this.enemies.push(createEnemy(i));
  }

  /** 웨이브·강화·체력·점수까지 전부 처음 상태로 */
  reset(seed: number): void {
    this.rng = createRng(seed);
    for (const e of this.enemies) e.active = false;
    this.playerBullets.clear();
    this.enemyBullets.clear();
    this.boss.reset();
    this.waves.reset();
    Object.assign(this.player, {
      x: 0, z: 6, vx: 0, vz: 0, aimX: 0, aimZ: -1, aimDist: 6, hp: CFG.player.hp,
      invuln: 0, dashT: 0, dashDx: 0, dashDz: -1, dashCd: 0, fireCd: 0, firing: false,
    });
    Object.assign(this.stats, {
      fireRate: CFG.player.fireRate, speed: CFG.player.speed, pierce: 0,
      dashCooldown: CFG.player.dashCooldown, streams: 1,
    });
    Object.assign(this.run, {
      time: 0, kills: 0, shots: 0, hits: 0, score: 0, killScore: 0, waveScore: 0, hpScore: 0, accuracyScore: 0,
      hitsTaken: 0,
    });
    for (const id of UPGRADE_IDS) this.owned[id] = 0;
    this.offered = [];
    this.wave = 0;
    this.nextId = 1;
    this.navTimer = 0;
    this.dashBuffer = 0;
    this.phase = 'ready';
    this.phaseTimer = 0;
  }

  start(seed: number, wave = 0): void {
    this.reset(seed);
    this.beginWave(wave);
  }

  beginWave(wave: number): void {
    this.wave = wave;
    this.waveHitsTaken = 0;
    this.phase = 'intro';
    this.phaseTimer = wave === BOSS_WAVE ? CFG.flow.bossIntroTime : CFG.flow.introTime;
    this.waves.begin(wave);
    if (wave === BOSS_WAVE) {
      const gate = this.waves.pickGates(this, 1)[0];
      this.boss.spawn(gate);
      this.emit({ type: 'gateWarn', gate, count: 1 });
    }
    this.emit({ type: 'waveStart', wave, boss: wave === BOSS_WAVE });
  }

  aliveCount(): number {
    let n = 0;
    for (const e of this.enemies) if (e.active) n += 1;
    return n;
  }

  /** HUD의 남은 적 수: 살아 있는 적 + 아직 나오지 않은 적 */
  remaining(): number {
    return this.aliveCount() + this.waves.waiting + (this.boss.active ? 1 : 0);
  }

  get accuracy(): number {
    return this.run.shots > 0 ? this.run.hits / this.run.shots : 0;
  }

  step(dt: number, intent: Intent): void {
    if (this.phase === 'ready' || this.phase === 'choose') return;
    if (this.phase !== 'won' && this.phase !== 'dead') this.run.time += dt;

    this.updatePlayer(dt, intent);

    this.navTimer -= dt;
    if (this.navTimer <= 0) {
      this.navTimer = 0.12;
      this.nav.compute(this.player.x, this.player.z);
      if (this.boss.active) this.bossNav.compute(this.player.x, this.player.z);
    }

    if (this.phase === 'intro' || this.phase === 'fight') this.waves.update(this, dt);
    if (this.phase !== 'dead') {
      updateEnemies(this, dt);
      this.boss.update(this, dt);
    }
    this.updatePlayerBullets(dt);
    this.updateEnemyBullets(dt);
    this.updatePhase(dt);
  }

  private updatePhase(dt: number): void {
    this.phaseTimer -= dt;
    switch (this.phase) {
      case 'intro':
        if (this.phaseTimer <= 0) this.phase = 'fight';
        break;
      case 'fight':
        if (this.wave !== BOSS_WAVE && this.waves.done && this.aliveCount() === 0) this.clearWave();
        break;
      case 'rest':
        if (this.phaseTimer <= 0) this.openChoice();
        break;
      default:
        break;
    }
  }

  private clearWave(): void {
    const noHit = this.waveHitsTaken === 0;
    const bonus = CFG.score.waveClear * (this.wave + 1) + (noHit ? CFG.score.noHitWave : 0);
    this.run.waveScore += bonus;
    this.run.score += bonus;
    this.clearEnemyBullets();
    this.phase = 'rest';
    this.phaseTimer = CFG.flow.restTime;
    this.emit({ type: 'waveClear', wave: this.wave, noHit, bonus });
  }

  /** 쉬는 시간을 건너뛰고 바로 강화를 고른다 */
  skipRest(): void {
    if (this.phase === 'rest') this.phaseTimer = 0;
  }

  private openChoice(): void {
    this.offered = this.rollUpgrades();
    this.phase = 'choose';
    this.emit({ type: 'choose' });
  }

  /** 지금 의미가 있는 강화만 후보로 삼아 3개를 무작위로 뽑는다 */
  private rollUpgrades(): UpgradeId[] {
    const pool = UPGRADE_IDS.filter((id) => this.canOffer(id));
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(this.rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 3);
  }

  private canOffer(id: UpgradeId): boolean {
    switch (id) {
      case 'heal':
        return this.player.hp < CFG.player.hp;
      case 'split':
        return this.stats.streams < 2;
      case 'dashCooldown':
        return this.stats.dashCooldown > CFG.upgrades.dashCooldownMin + 1e-6;
      case 'pierce':
        return this.stats.pierce < CFG.upgrades.maxPierce;
      default:
        return true;
    }
  }

  choose(index: number): UpgradeId | null {
    if (this.phase !== 'choose') return null;
    const id = this.offered[index];
    if (!id) return null;
    this.applyUpgrade(id);
    this.offered = [];
    this.emit({ type: 'upgrade', id });
    this.beginWave(this.wave + 1);
    return id;
  }

  applyUpgrade(id: UpgradeId): void {
    const s = this.stats;
    const U = CFG.upgrades;
    this.owned[id] += 1;
    if (id === 'fireRate') s.fireRate *= U.fireRate;
    else if (id === 'moveSpeed') s.speed *= U.moveSpeed;
    else if (id === 'pierce') s.pierce += 1;
    else if (id === 'heal') this.player.hp = Math.min(CFG.player.hp, this.player.hp + U.heal);
    else if (id === 'dashCooldown') s.dashCooldown = Math.max(U.dashCooldownMin, s.dashCooldown - U.dashCooldown);
    else if (id === 'split') s.streams = 2;
  }

  // ───────────── 플레이어 ─────────────

  private updatePlayer(dt: number, intent: Intent): void {
    const p = this.player;
    const P = CFG.player;
    p.invuln = Math.max(0, p.invuln - dt);
    if (this.phase === 'dead') {
      p.vx = 0;
      p.vz = 0;
      p.firing = false;
      return;
    }

    const adx = intent.aimX - p.x;
    const adz = intent.aimZ - p.z;
    const ad = Math.hypot(adx, adz);
    if (ad > 0.05) {
      p.aimX = adx / ad;
      p.aimZ = adz / ad;
    }
    p.aimDist = ad;

    let mx = intent.moveX;
    let mz = intent.moveZ;
    const ml = Math.hypot(mx, mz);
    if (ml > 1) {
      mx /= ml;
      mz /= ml;
    }

    // 대시
    const wasCooling = p.dashCd > 0;
    p.dashCd = Math.max(0, p.dashCd - dt);
    if (wasCooling && p.dashCd === 0) this.emit({ type: 'dashReady' });
    this.dashBuffer = intent.dash ? P.dashBuffer : Math.max(0, this.dashBuffer - dt);
    if (this.dashBuffer > 0 && p.dashCd <= 0 && p.dashT <= 0) {
      this.dashBuffer = 0;
      const useMove = ml > 0.15;
      const l = Math.hypot(mx, mz) || 1;
      p.dashDx = useMove ? mx / l : p.aimX;
      p.dashDz = useMove ? mz / l : p.aimZ;
      p.dashT = P.dashTime;
      p.dashCd = this.stats.dashCooldown;
      this.emit({ type: 'dash', x: p.x, z: p.z, dx: p.dashDx, dz: p.dashDz });
    }

    if (p.dashT > 0) {
      const step = Math.min(dt, p.dashT);
      const speed = P.dashDistance / P.dashTime;
      p.vx = p.dashDx * speed;
      p.vz = p.dashDz * speed;
      this.movePlayer(p.vx * step, p.vz * step);
      p.dashT -= dt;
      if (p.dashT <= 0) {
        p.dashT = 0;
        p.vx = p.dashDx * this.stats.speed;
        p.vz = p.dashDz * this.stats.speed;
      }
    } else {
      const tx = mx * this.stats.speed;
      const tz = mz * this.stats.speed;
      const maxDelta = (this.stats.speed / P.accelTime) * dt;
      const dvx = tx - p.vx;
      const dvz = tz - p.vz;
      const dv = Math.hypot(dvx, dvz);
      if (dv <= maxDelta) {
        p.vx = tx;
        p.vz = tz;
      } else {
        p.vx += (dvx / dv) * maxDelta;
        p.vz += (dvz / dv) * maxDelta;
      }
      this.movePlayer(p.vx * dt, p.vz * dt);
    }

    // 사격
    p.firing = intent.fire && this.phase !== 'won';
    p.fireCd -= dt;
    if (p.firing) {
      while (p.fireCd <= 0) {
        this.shoot();
        p.fireCd += 1 / this.stats.fireRate;
      }
    } else if (p.fireCd < 0) {
      p.fireCd = 0;
    }
  }

  private movePlayer(dx: number, dz: number): void {
    const p = this.player;
    const len = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(len / 0.25));
    for (let i = 0; i < steps; i += 1) {
      p.x += dx / steps;
      p.z += dz / steps;
      this.arena.pushOut(p, p.radius);
      this.arena.clampInside(p, p.radius);
    }
  }

  private shoot(): void {
    const p = this.player;
    const P = CFG.player;
    // 총구는 몸 오른쪽 앞. 탄은 커서 위치로 모인다
    const rx = -p.aimZ;
    const rz = p.aimX;
    const mx = p.x + p.aimX * 0.95 + rx * 0.34;
    const mz = p.z + p.aimZ * 0.95 + rz * 0.34;
    let dx = p.aimX;
    let dz = p.aimZ;
    if (p.aimDist > 2.4) {
      const tx = p.x + p.aimX * p.aimDist - mx;
      const tz = p.z + p.aimZ * p.aimDist - mz;
      const l = Math.hypot(tx, tz) || 1;
      dx = tx / l;
      dz = tz / l;
    }
    const n = this.stats.streams;
    const counted = this.aliveCount() > 0 || this.boss.active;
    this.emit({ type: 'shot', x: mx, z: mz, dx, dz, count: n });

    // 상자에 바짝 붙어 총구가 상자 안에 있으면 그 자리에서 막힌다
    const wall = this.arena.cast(p.x, p.z, mx, mz, P.bulletRadius * 0.5, this.cast);
    if (wall.t !== Infinity) {
      this.emit({ type: 'wallHit', x: mx, z: mz, nx: wall.nx, nz: wall.nz, hostile: false });
      if (counted) this.run.shots += n;
      return;
    }
    for (let i = 0; i < n; i += 1) {
      const spread = (this.rng() * 2 - 1) * P.spreadDeg * DEG;
      const fan = n > 1 ? (i - (n - 1) / 2) * 2 * CFG.upgrades.splitAngleDeg * DEG : 0;
      const a = spread + fan;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const vx = (dx * c - dz * s) * P.bulletSpeed;
      const vz = (dx * s + dz * c) * P.bulletSpeed;
      const b = this.playerBullets.spawn(mx, mz, vx, vz, P.bulletRadius, 0, this.rng());
      if (b < 0) continue;
      this.playerBullets.pierce[b] = this.stats.pierce;
      if (counted) {
        this.playerBullets.counted[b] = 1;
        this.run.shots += 1;
      }
    }
  }

  /** 피해를 입으면 true. 무적·대시 중이면 false */
  hurtPlayer(fromX: number, fromZ: number, cause: HurtCause): boolean {
    const p = this.player;
    if (p.invuln > 0 || p.dashT > 0 || this.phase === 'dead' || this.phase === 'won' || this.god) return false;
    p.hp -= 1;
    p.invuln = CFG.player.hitInvuln;
    this.run.hitsTaken += 1;
    this.waveHitsTaken += 1;
    // 숨 돌릴 틈: 주변 드론을 밀어낸다
    const R = CFG.player.hitRepulseRadius;
    for (const e of this.enemies) {
      if (!e.active) continue;
      const dx = e.x - p.x;
      const dz = e.z - p.z;
      const d = Math.hypot(dx, dz);
      if (d > R + e.radius || d < 1e-3) continue;
      const power = CFG.player.hitRepulseSpeed * (1 - (d / (R + e.radius)) * 0.5);
      e.kx = (dx / d) * power;
      e.kz = (dz / d) * power;
      e.stun = Math.max(e.stun, 0.35);
    }
    this.emit({ type: 'playerHit', x: p.x, z: p.z, fromX, fromZ, hp: p.hp, cause });
    this.lastCause = cause;
    if (p.hp <= 0) {
      p.hp = 0;
      this.phase = 'dead';
      this.phaseTimer = 0;
      this.emit({ type: 'playerDead', x: p.x, z: p.z });
    }
    return true;
  }

  // ───────────── 탄 ─────────────

  private updatePlayerBullets(dt: number): void {
    const b = this.playerBullets;
    const limit = this.arena.half + 7;
    for (let i = b.count - 1; i >= 0; i -= 1) {
      const x0 = b.x[i];
      const z0 = b.z[i];
      const x1 = x0 + b.vx[i] * dt;
      const z1 = z0 + b.vz[i] * dt;
      const wall = this.arena.cast(x0, z0, x1, z1, b.radius[i] * 0.5, this.cast);
      const wallT = wall.t;
      const wnx = wall.nx;
      const wnz = wall.nz;

      let dead = false;
      // 관통이 있으면 한 스텝에 여러 적을 맞힐 수 있다
      for (;;) {
        let bestT = Math.min(wallT, 1.0001);
        let bestE: Enemy | null = null;
        let bossHit = false;
        for (const e of this.enemies) {
          if (!e.active || b.hasHit(i, e.id)) continue;
          const t = segmentCircle(x0, z0, x1, z1, e.x, e.z, e.radius + b.radius[i]);
          if (t < bestT) {
            bestT = t;
            bestE = e;
          }
        }
        if (this.boss.active && !b.hasHit(i, 0)) {
          const reach = this.boss.radius + b.radius[i] * 0.5;
          const t = segmentCircle(x0, z0, x1, z1, this.boss.x, this.boss.z, reach);
          if (t < bestT) {
            bestT = t;
            bestE = null;
            bossHit = true;
          }
        }
        if (!bestE && !bossHit) break;

        const speed = Math.hypot(b.vx[i], b.vz[i]) || 1;
        const dx = b.vx[i] / speed;
        const dz = b.vz[i] / speed;
        const hx = x0 + (x1 - x0) * bestT;
        const hz = z0 + (z1 - z0) * bestT;
        if (b.counted[i] && !b.scored[i]) {
          b.scored[i] = 1;
          this.run.hits += 1;
        }
        if (bestE) {
          b.recordHit(i, bestE.id);
          this.hitEnemy(bestE, dx, dz, hx, hz);
        } else {
          b.recordHit(i, 0);
          const armored = !this.boss.open;
          this.boss.damage(this, 1);
          this.emit({ type: 'hit', x: hx, z: hz, dx, dz, armored, boss: true });
          if (this.boss.hp <= 0) this.killBoss();
        }
        if (b.pierce[i] > 0 && !bossHit) {
          b.pierce[i] -= 1;
        } else {
          dead = true;
          break;
        }
      }

      if (!dead && wallT !== Infinity) {
        const wx = x0 + (x1 - x0) * wallT;
        const wz = z0 + (z1 - z0) * wallT;
        this.emit({ type: 'wallHit', x: wx, z: wz, nx: wnx, nz: wnz, hostile: false });
        dead = true;
      }
      b.age[i] += dt;
      if (dead || Math.abs(x1) > limit || Math.abs(z1) > limit) {
        b.remove(i);
      } else {
        b.x[i] = x1;
        b.z[i] = z1;
      }
    }
  }

  private updateEnemyBullets(dt: number): void {
    const b = this.enemyBullets;
    const p = this.player;
    const limit = this.arena.half + 5;
    for (let i = b.count - 1; i >= 0; i -= 1) {
      const x0 = b.x[i];
      const z0 = b.z[i];
      const x1 = x0 + b.vx[i] * dt;
      const z1 = z0 + b.vz[i] * dt;
      const wall = this.arena.cast(x0, z0, x1, z1, b.radius[i] * 0.6, this.cast);
      const t = segmentCircle(x0, z0, x1, z1, p.x, p.z, p.radius + b.radius[i]);
      b.age[i] += dt;
      if (t <= Math.min(1, wall.t) && this.hurtPlayer(x0, z0, b.kind[i] === 0 ? 'sniper' : 'barrage')) {
        b.remove(i);
        continue;
      }
      if (wall.t !== Infinity) {
        const wx = x0 + (x1 - x0) * wall.t;
        const wz = z0 + (z1 - z0) * wall.t;
        this.emit({ type: 'wallHit', x: wx, z: wz, nx: wall.nx, nz: wall.nz, hostile: true });
        b.remove(i);
        continue;
      }
      if (Math.abs(x1) > limit || Math.abs(z1) > limit) {
        b.remove(i);
        continue;
      }
      b.x[i] = x1;
      b.z[i] = z1;
    }
  }

  private clearEnemyBullets(): void {
    if (this.enemyBullets.count === 0) return;
    this.emit({ type: 'bulletsCleared' });
    this.enemyBullets.clear();
  }

  // ───────────── 적 ─────────────

  private hitEnemy(e: Enemy, dx: number, dz: number, hx: number, hz: number): void {
    e.hp -= 1;
    e.flash = CFG.feel.hitFlash;
    const knock = SPEC[e.kind].knock;
    e.kx += dx * knock;
    e.kz += dz * knock;
    this.emit({ type: 'hit', x: hx, z: hz, dx, dz, armored: false, boss: false });
    if (e.hp <= 0) this.killEnemy(e, dx, dz);
  }

  private killEnemy(e: Enemy, dx: number, dz: number): void {
    e.active = false;
    const score = SPEC[e.kind].score;
    this.run.kills += 1;
    this.run.killScore += score;
    this.run.score += score;
    this.emit({ type: 'kill', x: e.x, z: e.z, dx, dz, kind: e.kind, score });
    if (e.kind === Kind.Splitter) {
      // 탄이 지나간 방향의 양옆으로 갈라져 나온다
      for (const side of [-1, 1]) {
        const m = this.spawnEnemy(Kind.Mini, e.x - dz * side * 0.45, e.z + dx * side * 0.45);
        if (!m) continue;
        const burst = CFG.mini.burst;
        m.vx = (-dz * side + dx * 0.45) * burst;
        m.vz = (dx * side + dz * 0.45) * burst;
        m.yaw = Math.atan2(m.vx, m.vz);
        m.grace = CFG.mini.graceTime;
      }
    }
  }

  private killBoss(): void {
    const b = this.boss;
    b.active = false;
    b.open = false;
    b.marks.length = 0;
    this.phase = 'won';
    this.phaseTimer = 0;
    this.run.kills += 1;
    this.run.killScore += CFG.boss.score;
    this.run.score += CFG.boss.score;
    this.emit({ type: 'bossKilled', x: b.x, z: b.z });
    for (const e of this.enemies) {
      if (!e.active) continue;
      e.active = false;
      this.run.kills += 1;
      this.emit({ type: 'kill', x: e.x, z: e.z, dx: 0, dz: 0, kind: e.kind, score: 0 });
    }
    this.clearEnemyBullets();
    this.run.hpScore = this.player.hp * CFG.score.hpBonus;
    this.run.accuracyScore = Math.round(this.accuracy * 100) * CFG.score.accuracyBonus;
    this.run.score += this.run.hpScore + this.run.accuracyScore;
  }

  spawnEnemy(kind: KindId, x: number, z: number): Enemy | null {
    for (const e of this.enemies) {
      if (e.active) continue;
      resetEnemy(e, kind, x, z, this.nextId, this.rng());
      this.nextId += 1;
      return e;
    }
    return null;
  }

  spawnFromGate(kind: KindId, gate: number, lateral: number): void {
    const g = GATES[gate];
    const d = CFG.arena.spawnDistance;
    // 게이트 축에 수직인 방향으로 lateral만큼 비껴 선다
    const x = g.dx * d + (g.dx === 0 ? lateral : 0);
    const z = g.dz * d + (g.dz === 0 ? lateral : 0);
    const e = this.spawnEnemy(kind, x, z);
    if (!e) return;
    e.state = 'enter';
    e.aimDx = -g.dx;
    e.aimDz = -g.dz;
    e.yaw = Math.atan2(e.aimDx, e.aimDz);
    e.gate = gate;
    this.emit({ type: 'spawn', x, z, kind, portal: false });
  }

  spawnPortal(kind: KindId, x: number, z: number): void {
    const e = this.spawnEnemy(kind, x, z);
    if (!e) return;
    e.grace = 0.35;
    this.emit({ type: 'spawn', x, z, kind, portal: true });
  }
}
