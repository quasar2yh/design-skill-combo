import { CFG, GATES } from './config.ts';
import type { Sim } from './sim.ts';
import type { SummonMark } from './types.ts';
import { Kind } from './types.ts';

export type BossState =
  | 'enter'
  | 'rest'
  | 'barrageWarn'
  | 'barrage'
  | 'chargeWarn'
  | 'charge'
  | 'stun'
  | 'summonWarn'
  | 'roar';

const PATTERNS = ['barrage', 'charge', 'summon'] as const;
const B = CFG.boss;

/**
 * 보스 "관제 코어".
 * 탄막 → 돌진 → 소환을 번갈아 쓰고, 패턴 사이에는 장갑을 열어 빈틈을 보인다.
 * 모든 공격은 Warn 상태(예고)를 거친 뒤에만 나간다.
 */
export class Boss {
  active = false;
  x = 0;
  z = 0;
  vx = 0;
  vz = 0;
  yaw = 0;
  hp = 0;
  readonly radius = B.radius;
  flash = 0;
  state: BossState = 'enter';
  timer = 0;
  /** 현재 상태의 전체 길이. 예고 진행률 계산에 쓴다 */
  duration = 1;
  phase: 0 | 1 = 0;
  /** 장갑이 열려 피해가 온전히 들어가는지 */
  open = false;
  laneDx = 0;
  laneDz = 1;
  laneLen = 0;
  laneLocked = false;
  readonly marks: SummonMark[] = [];

  private patternIndex = 0;
  private volleysLeft = 0;
  private volleyTimer = 0;
  private volleyAngle = 0;
  private repeatsLeft = 0;
  private travelled = 0;
  /** 이번에 열린 동안 받은 피해 */
  private windowDamage = 0;
  private readonly dir = { x: 0, z: 0 };

  spawn(gate: number): void {
    const g = GATES[gate];
    this.active = true;
    this.x = g.dx * 26;
    this.z = g.dz * 26;
    this.vx = 0;
    this.vz = 0;
    this.yaw = Math.atan2(-g.dx, -g.dz);
    this.hp = B.hp;
    this.flash = 0;
    this.phase = 0;
    this.open = false;
    this.patternIndex = 0;
    this.marks.length = 0;
    this.laneDx = -g.dx;
    this.laneDz = -g.dz;
    this.laneLen = 0;
    this.laneLocked = false;
    this.set('enter', B.enterTime);
  }

  reset(): void {
    this.active = false;
    this.open = false;
    this.marks.length = 0;
    this.hp = 0;
  }

  /** 예고 진행률 0–1 */
  get progress(): number {
    return this.duration > 0 ? 1 - Math.max(0, this.timer) / this.duration : 1;
  }

  update(sim: Sim, dt: number): void {
    if (!this.active) return;
    this.flash = Math.max(0, this.flash - dt);
    this.timer -= dt;
    const p = sim.player;
    const dx = p.x - this.x;
    const dz = p.z - this.z;
    const dist = Math.hypot(dx, dz) || 1;
    const ph = this.phase;
    let wantX = 0;
    let wantZ = 0;

    switch (this.state) {
      case 'enter': {
        // 게이트에서 갑판 안쪽 11m 지점까지 들어온다
        const speed = 15 / B.enterTime;
        wantX = this.laneDx * speed;
        wantZ = this.laneDz * speed;
        if (this.timer <= 0) this.beginRest(sim, 1);
        break;
      }
      case 'rest': {
        if (dist > 5.5) {
          if (sim.arena.hasLineOfSight(this.x, this.z, p.x, p.z, this.radius * 0.95) ||
              !sim.bossNav.direction(this.x, this.z, this.dir)) {
            this.dir.x = dx / dist;
            this.dir.z = dz / dist;
          }
          // 화면 밖에서는 드론처럼 서둘러 따라붙는다
          const speed = B.speed * (sim.isOnScreen(this.x, this.z, 0) ? 1 : CFG.flow.offscreenBoost);
          wantX = this.dir.x * speed;
          wantZ = this.dir.z * speed;
        }
        if (this.timer <= 0) this.nextPattern(sim);
        break;
      }
      case 'roar': {
        if (this.timer <= 0) this.nextPattern(sim);
        break;
      }
      case 'barrageWarn': {
        if (this.timer <= 0) {
          this.volleysLeft = B.barrage.volleys[ph];
          this.volleyTimer = 0;
          this.volleyAngle = sim.rng() * Math.PI * 2;
          this.set('barrage', B.barrage.volleys[ph] * B.barrage.interval[ph]);
        }
        break;
      }
      case 'barrage': {
        this.volleyTimer -= dt;
        while (this.volleyTimer <= 0 && this.volleysLeft > 0) {
          this.fireVolley(sim);
          this.volleysLeft -= 1;
          this.volleyTimer += B.barrage.interval[ph];
        }
        if (this.volleysLeft === 0 && this.volleyTimer <= 0) this.beginRest(sim, 1);
        break;
      }
      case 'chargeWarn': {
        if (this.timer > B.charge.lockTime[ph]) {
          this.laneDx = dx / dist;
          this.laneDz = dz / dist;
        } else {
          this.laneLocked = true;
        }
        this.laneLen = sim.arena.rayLength(
          this.x, this.z, this.laneDx, this.laneDz, B.charge.maxDistance, this.radius * 0.9, sim.arena.half - 0.2,
        );
        if (this.timer <= 0) {
          this.travelled = 0;
          this.set('charge', this.laneLen / B.charge.speed[ph]);
          sim.emit({ type: 'bossCharge', x: this.x, z: this.z, dx: this.laneDx, dz: this.laneDz });
        }
        break;
      }
      case 'charge': {
        const speed = B.charge.speed[ph];
        const step = Math.min(speed * dt, this.laneLen - this.travelled);
        this.x += this.laneDx * step;
        this.z += this.laneDz * step;
        this.travelled += step;
        this.vx = this.laneDx * speed;
        this.vz = this.laneDz * speed;
        if (this.travelled >= this.laneLen - 1e-3) {
          const crashed = this.laneLen < B.charge.maxDistance - 0.05;
          this.vx = 0;
          this.vz = 0;
          this.laneLocked = false;
          if (crashed) {
            sim.emit({ type: 'bossCrash', x: this.x, z: this.z, dx: this.laneDx, dz: this.laneDz });
            this.repeatsLeft = 0;
            this.windowDamage = 0;
            this.setOpen(sim, true);
            this.set('stun', B.charge.crashStun);
          } else if (this.repeatsLeft > 0) {
            this.repeatsLeft -= 1;
            this.beginCharge(sim);
          } else {
            this.beginRest(sim, 1);
          }
        }
        break;
      }
      case 'stun': {
        if (this.timer <= 0) this.beginRest(sim, 0.4);
        break;
      }
      case 'summonWarn': {
        if (this.timer <= 0) {
          for (const m of this.marks) sim.spawnPortal(Kind.Rusher, m.x, m.z);
          this.marks.length = 0;
          this.beginRest(sim, 1);
        }
        break;
      }
    }

    if (this.state !== 'charge') {
      const k = 1 - Math.exp(-6 * dt);
      this.vx += (wantX - this.vx) * k;
      this.vz += (wantZ - this.vz) * k;
      this.x += this.vx * dt;
      this.z += this.vz * dt;
      if (this.state !== 'enter') {
        sim.arena.pushOut(this, this.radius * 0.9);
        sim.arena.clampInside(this, this.radius * 0.9);
      }
    }

    // 몸체는 천천히 플레이어 쪽을, 돌진할 때는 경로를 본다
    const tx = this.state === 'charge' || this.state === 'chargeWarn' || this.state === 'enter' ? this.laneDx : dx / dist;
    const tz = this.state === 'charge' || this.state === 'chargeWarn' || this.state === 'enter' ? this.laneDz : dz / dist;
    const target = Math.atan2(tx, tz);
    let dy = target - this.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    this.yaw += dy * (1 - Math.exp(-(this.state === 'stun' ? 0 : 7) * dt));

    // 몸통 접촉 피해. 대시 중이면 그대로 통과한다
    if (p.dashT <= 0) {
      const cx = p.x - this.x;
      const cz = p.z - this.z;
      const reach = this.radius + p.radius;
      const cd = Math.hypot(cx, cz);
      if (cd < reach) {
        // 입장하는 동안에는 밀어내기만 한다. 예고 없이 맞는 일이 없어야 한다
        if (this.state !== 'enter') sim.hurtPlayer(this.x, this.z, 'boss');
        const nx = cd > 1e-3 ? cx / cd : 0;
        const nz = cd > 1e-3 ? cz / cd : 1;
        p.x = this.x + nx * reach;
        p.z = this.z + nz * reach;
        sim.arena.pushOut(p, p.radius);
        sim.arena.clampInside(p, p.radius);
      }
    }
  }

  damage(sim: Sim, amount: number): number {
    const dealt = amount * (this.open ? 1 : B.armoredDamage);
    this.hp -= dealt;
    if (this.open) this.flash = CFG.feel.hitFlash;
    if (this.hp <= 0) {
      this.hp = 0;
      return dealt;
    }
    if (this.phase === 0 && this.hp <= B.hp * B.phase2At) {
      this.phase = 1;
      this.marks.length = 0;
      this.laneLocked = false;
      this.setOpen(sim, false);
      this.set('roar', 1.2);
      sim.emit({ type: 'bossPhase2', x: this.x, z: this.z });
      return dealt;
    }
    if (this.state === 'rest' || this.state === 'stun') {
      this.windowDamage += dealt;
      if (this.windowDamage >= (this.state === 'stun' ? B.crashCap : B.windowCap)) this.nextPattern(sim);
    }
    return dealt;
  }

  private set(state: BossState, duration: number): void {
    this.state = state;
    this.timer = duration;
    this.duration = Math.max(1e-3, duration);
  }

  private setOpen(sim: Sim, open: boolean): void {
    if (this.open === open) return;
    this.open = open;
    if (open) sim.emit({ type: 'bossOpen', x: this.x, z: this.z });
    else sim.emit({ type: 'bossClose' });
  }

  private beginRest(sim: Sim, scale: number): void {
    this.windowDamage = 0;
    this.setOpen(sim, true);
    this.set('rest', B.rest[this.phase] * scale);
  }

  private nextPattern(sim: Sim): void {
    this.setOpen(sim, false);
    let pattern = PATTERNS[this.patternIndex % PATTERNS.length];
    this.patternIndex += 1;
    if (pattern === 'summon' && sim.aliveCount() >= B.summon.maxAdds) pattern = 'barrage';
    if (pattern === 'charge') {
      // 바로 앞이 막혀 있으면 돌진 대신 탄막을 쓴다
      const p = sim.player;
      const d = Math.hypot(p.x - this.x, p.z - this.z) || 1;
      const len = sim.arena.rayLength(
        this.x, this.z, (p.x - this.x) / d, (p.z - this.z) / d, B.charge.maxDistance, this.radius * 0.9,
      );
      if (len < 2.5) pattern = 'barrage';
    }
    if (pattern === 'barrage') {
      this.set('barrageWarn', B.barrage.telegraph[this.phase]);
      sim.emit({ type: 'bossWarn', pattern });
    } else if (pattern === 'charge') {
      this.repeatsLeft = B.charge.repeats[this.phase] - 1;
      this.beginCharge(sim);
    } else {
      this.placeMarks(sim);
      this.set('summonWarn', B.summon.telegraph);
      sim.emit({ type: 'bossWarn', pattern });
    }
  }

  private beginCharge(sim: Sim): void {
    this.laneLocked = false;
    this.set('chargeWarn', B.charge.telegraph[this.phase]);
    sim.emit({ type: 'bossWarn', pattern: 'charge' });
  }

  private fireVolley(sim: Sim): void {
    const n = B.barrage.count[this.phase];
    const speed = B.barrage.speed[this.phase];
    const step = (Math.PI * 2) / n;
    for (let i = 0; i < n; i += 1) {
      const a = this.volleyAngle + i * step;
      const cx = Math.cos(a);
      const cz = Math.sin(a);
      sim.enemyBullets.spawn(
        this.x + cx * (this.radius + 0.2), this.z + cz * (this.radius + 0.2), cx * speed, cz * speed, 0.24, 1, i / n,
      );
    }
    // 다음 발은 반 칸 비껴 쏴서 같은 틈이 계속 안전하지 않게 한다
    this.volleyAngle += step * 0.5;
    sim.emit({ type: 'bossVolley', x: this.x, z: this.z });
  }

  private placeMarks(sim: Sim): void {
    this.marks.length = 0;
    const want = B.summon.rushers[this.phase];
    const p = sim.player;
    for (let i = 0; i < want; i += 1) {
      for (let attempt = 0; attempt < 14; attempt += 1) {
        const a = sim.rng() * Math.PI * 2;
        const r = 4 + sim.rng() * 4;
        const spot = { x: this.x + Math.cos(a) * r, z: this.z + Math.sin(a) * r };
        sim.arena.clampInside(spot, 1);
        sim.arena.pushOut(spot, 1);
        if (Math.hypot(spot.x - p.x, spot.z - p.z) < 5) continue;
        if (Math.hypot(spot.x - this.x, spot.z - this.z) < this.radius + 0.8) continue;
        if (this.marks.some((m) => Math.hypot(m.x - spot.x, m.z - spot.z) < 1.8)) continue;
        this.marks.push(spot);
        break;
      }
    }
  }
}
