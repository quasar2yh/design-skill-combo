// 보스 "관제 코어": 원형 탄막 → 돌진 → 드론 소환을 번갈아 쓰고, 패턴 사이에 장갑이 열립니다.
// 모든 공격은 예고(tell) 단계를 거칩니다.

import { CONFIG } from '../config.js';
import { TAU, angleDiff, clamp, damp, smoothstep } from '../util.js';
import { BULLET } from './bullets.js';
import { TYPE } from './enemies.js';

const B = CONFIG.boss;

export class Boss {
  constructor(world) {
    this.world = world;
    this.lane = { active: false, x: 0, z: 0, dx: 0, dz: 1, len: 0, k: 0, locked: false };
    this.reset();
  }

  reset() {
    this.active = false;
    this.state = 'off';
    this.t = 0;
    this.x = 0;
    this.z = 0;
    this.vx = 0;
    this.vz = 0;
    this.r = B.radius;
    this.hp = B.hp;
    this.phase = 0; // 0: 1단계, 1: 2단계
    this.open = 0; // 장갑 열림 정도(0..1)
    this.yaw = 0;
    this.flash = 0;
    this.charge = 0; // 예고 진행도(0..1) - 연출용
    this.pattern = '';
    this.orderIndex = 0;
    this.openFor = 0;
    this.openTaken = 0; // 이번 빈틈에 받은 피해
    this.ringsLeft = 0;
    this.chargesLeft = 0;
    this.ringT = 0;
    this.ringAngle = 0;
    this.travel = 0;
    this.strafe = 1;
    this.lane.active = false;
  }

  start(from) {
    this.reset();
    this.active = true;
    this.state = 'enter';
    this.from = from;
    this.x = from.x * 1.35;
    this.z = from.z * 1.35;
    this.to = { x: from.x * 0.5, z: from.z * 0.5 };
    this.yaw = Math.atan2(-from.x, -from.z);
    this.world.emit('bossEnter', { x: this.x, z: this.z });
  }

  get vulnerable() {
    return this.state === 'open';
  }

  set(state) {
    this.state = state;
    this.t = 0;
  }

  damage(amount, x, z, dx, dz) {
    if (!this.active || this.state === 'enter' || this.state === 'dying') {
      this.world.emit('bossHit', { x, z, dx, dz, armored: true });
      return;
    }
    const armored = !this.vulnerable;
    this.hp -= amount * (armored ? B.armor : 1);
    if (!armored) {
      this.openTaken += amount;
      if (this.openTaken >= B.openCap[this.phase]) this.openFor = Math.min(this.openFor, this.t);
    }
    this.flash = armored ? CONFIG.feel.flash * 0.5 : CONFIG.feel.flash;
    this.world.emit('bossHit', { x, z, dx, dz, armored });
    if (this.hp <= 0) this.die();
    else if (this.phase === 0 && this.hp <= B.hp * B.phaseAt) {
      this.phase = 1;
      this.lane.active = false;
      this.orderIndex = 0;
      this.set('phase');
      this.world.enemies.push(this.x, this.z, 7, 10, 0.4);
      this.world.emit('bossPhase', { x: this.x, z: this.z });
    }
  }

  die() {
    const w = this.world;
    this.hp = 0;
    this.lane.active = false;
    this.charge = 0;
    this.set('dying');
    w.kills++;
    w.addScore(B.score);
    w.purgeEnemyBullets = true; // 탄 배열을 도는 중에 불리므로 순회가 끝난 뒤 지웁니다
    for (let i = w.enemies.list.length - 1; i >= 0; i--) w.enemies.kill(w.enemies.list[i], 0, 0, false);
    w.emit('bossKilled', { x: this.x, z: this.z });
  }

  update(dt) {
    if (!this.active) return;
    const w = this.world;
    const p = w.player;
    const ph = this.phase;
    this.t += dt;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt);
    const dx = p.x - this.x;
    const dz = p.z - this.z;
    const d = Math.hypot(dx, dz) || 1;
    const facing = Math.atan2(dx, dz);
    this.open = damp(this.open, this.vulnerable || this.state === 'dying' ? 1 : 0, 9, dt);

    switch (this.state) {
      case 'enter': {
        const k = smoothstep(0, 2.5, this.t);
        const sx = this.from.x * 1.35;
        const sz = this.from.z * 1.35;
        this.x = sx + (this.to.x - sx) * k;
        this.z = sz + (this.to.z - sz) * k;
        if (this.t >= 2.7) this.beginOpen(1.1);
        break;
      }

      case 'open': {
        this.charge = 0;
        this.drift(dt, dx / d, dz / d, d);
        this.face(facing, 5, dt);
        if (this.t >= this.openFor && p.alive) this.nextPattern();
        break;
      }

      case 'phase':
        this.brake(dt);
        this.charge = 0;
        if (this.t >= 1.3) this.nextPattern();
        break;

      case 'barrageTell': {
        const tell = B.barrage.tell[ph];
        this.brake(dt);
        this.face(facing, 4, dt);
        this.charge = clamp(this.t / tell, 0, 1);
        if (this.t >= tell) {
          this.set('barrage');
          this.ringsLeft = B.barrage.rings[ph];
          this.ringT = 0;
          // 첫 고리는 플레이어 방향에 틈이 오도록 맞춥니다.
          this.ringAngle = facing + Math.PI / B.barrage.count[ph];
        }
        break;
      }

      case 'barrage': {
        this.brake(dt);
        this.ringT -= dt;
        if (this.ringT <= 0) {
          this.fireRing();
          this.ringsLeft--;
          this.ringT += B.barrage.gap[ph];
          if (this.ringsLeft <= 0) this.beginOpen(B.openTime[ph]);
        }
        break;
      }

      case 'chargeTell': {
        const tell = B.charge.tell[ph];
        const lane = this.lane;
        this.brake(dt);
        this.charge = clamp(this.t / tell, 0, 1);
        if (this.t < tell - B.charge.lock) {
          this.face(facing, 9, dt);
          this.aimLane();
        } else if (!lane.locked) {
          lane.locked = true;
          w.emit('bossLaneLock', { x: this.x, z: this.z });
        }
        lane.k = this.charge;
        if (this.t >= tell) {
          this.set('charge');
          this.travel = 0;
          w.emit('bossCharge', { x: this.x, z: this.z, dx: lane.dx, dz: lane.dz });
        }
        break;
      }

      case 'charge': {
        const lane = this.lane;
        const step = Math.min(B.charge.speed * dt, lane.len - this.travel);
        this.x += lane.dx * step;
        this.z += lane.dz * step;
        this.travel += step;
        this.vx = lane.dx * B.charge.speed;
        this.vz = lane.dz * B.charge.speed;
        if (this.travel >= lane.len - 1e-4) {
          const crashed = lane.crash;
          lane.active = false;
          this.vx = 0;
          this.vz = 0;
          this.chargesLeft--;
          if (crashed) w.emit('bossCrash', { x: this.x + lane.dx * this.r, z: this.z + lane.dz * this.r });
          else w.emit('bossStop', { x: this.x, z: this.z });
          // 2단계에서는 연달아 돌진합니다. 단, 상자나 반응로에 부딪히면 거기서 끊깁니다.
          if (this.chargesLeft > 0 && !crashed && p.alive) this.beginCharge();
          else this.beginOpen(B.openTime[ph] + (crashed ? B.crashOpen : 0));
        }
        break;
      }

      case 'summonTell': {
        const tell = B.summon.tell[ph];
        this.brake(dt);
        this.face(facing, 4, dt);
        this.charge = clamp(this.t / tell, 0, 1);
        if (this.t >= tell) {
          this.summon();
          this.set('guard');
        }
        break;
      }

      case 'guard': // 드론을 내보낸 뒤 잠시 몸을 사립니다.
        this.charge = 0;
        this.drift(dt, dx / d, dz / d, d);
        this.face(facing, 4, dt);
        if (this.t >= B.summon.guard[ph]) this.beginOpen(B.openTime[ph]);
        break;

      case 'dying':
        this.vx = 0;
        this.vz = 0;
        if (this.t >= 1.5) {
          this.active = false;
          this.state = 'off';
          w.emit('bossGone', { x: this.x, z: this.z });
          w.win();
        }
        return;
    }

    if (this.state !== 'enter') {
      const before = { x: this.x, z: this.z };
      w.arena.resolve(this, this.r - 0.1);
      const edge = w.arena.half - this.r;
      this.x = clamp(this.x, -edge, edge);
      this.z = clamp(this.z, -edge, edge);
      if (Math.abs(before.x - this.x) + Math.abs(before.z - this.z) > 1e-3 && this.state === 'open') this.strafe *= -1;
    }
    this.touchPlayer();
  }

  beginOpen(duration) {
    this.openFor = duration;
    this.openTaken = 0;
    this.charge = 0;
    this.set('open');
    this.world.emit('bossOpen', { x: this.x, z: this.z, duration });
  }

  nextPattern() {
    const order = B.order[this.phase];
    this.pattern = order[this.orderIndex % order.length];
    this.orderIndex++;
    if (this.pattern === 'charge') {
      this.chargesLeft = B.charge.repeat[this.phase];
      this.beginCharge();
      return;
    }
    this.set(`${this.pattern}Tell`);
    this.announce();
  }

  beginCharge() {
    this.set('chargeTell');
    this.lane.active = true;
    this.lane.locked = false;
    this.lane.k = 0;
    this.aimLane();
    this.announce();
  }

  announce() {
    const duration = B[this.pattern].tell[this.phase];
    this.world.emit('bossTell', { x: this.x, z: this.z, pattern: this.pattern, duration });
  }

  aimLane() {
    const w = this.world;
    const lane = this.lane;
    lane.x = this.x;
    lane.z = this.z;
    lane.dx = Math.sin(this.yaw);
    lane.dz = Math.cos(this.yaw);
    let len = B.charge.maxDistance;
    lane.crash = false;
    const ex = this.x + lane.dx * len;
    const ez = this.z + lane.dz * len;
    if (w.arena.raycast(this.x, this.z, ex, ez, this.r - 0.15)) {
      len = Math.max(0.5, len * w.arena.hit.t);
      lane.crash = true;
    }
    // 갑판 밖으로 나가지 않게
    const edge = w.arena.half - this.r;
    if (Math.abs(lane.dx) > 1e-4) {
      const t = ((lane.dx > 0 ? edge : -edge) - this.x) / lane.dx;
      if (t < len) (len = Math.max(0.5, t)), (lane.crash = false);
    }
    if (Math.abs(lane.dz) > 1e-4) {
      const t = ((lane.dz > 0 ? edge : -edge) - this.z) / lane.dz;
      if (t < len) (len = Math.max(0.5, t)), (lane.crash = false);
    }
    lane.len = len;
  }

  fireRing() {
    const w = this.world;
    const ph = this.phase;
    const n = B.barrage.count[ph];
    const speed = B.barrage.speed[ph];
    const from = this.r + 0.25;
    for (let i = 0; i < n; i++) {
      const a = this.ringAngle + (i / n) * TAU;
      const sx = Math.sin(a);
      const sz = Math.cos(a);
      w.bullets.spawn(BULLET.ORB, this.x + sx * from, this.z + sz * from, sx * speed, sz * speed, 5.5, B.bulletRadius);
    }
    this.ringAngle += Math.PI / n + (ph ? 0.05 : 0);
    w.emit('bossRing', { x: this.x, z: this.z });
  }

  summon() {
    const w = this.world;
    const room = Math.max(0, 11 - w.enemies.list.length);
    const n = Math.min(B.summon.count[this.phase], room);
    for (let i = 0; i < n; i++) {
      const a = this.yaw + ((i + 0.5) / n) * TAU;
      const sx = Math.sin(a);
      const sz = Math.cos(a);
      const e = w.enemies.spawn(TYPE.CHARGER, this.x + sx * (this.r + 0.7), this.z + sz * (this.r + 0.7));
      if (!e) break;
      e.inside = true;
      e.kx = sx * 9;
      e.kz = sz * 9;
      e.stun = 0.45;
      e.grace = 0.6;
      w.emit('bossSummon', { x: e.x, z: e.z });
    }
  }

  face(target, rate, dt) {
    this.yaw += angleDiff(this.yaw, target) * (1 - Math.exp(-rate * dt));
  }

  brake(dt) {
    const k = Math.exp(-6 * dt);
    this.vx *= k;
    this.vz *= k;
    this.x += this.vx * dt;
    this.z += this.vz * dt;
  }

  drift(dt, nx, nz, d) {
    const radial = d > B.keepDistance ? 1 : d < B.keepDistance - 2 ? -0.5 : 0;
    const side = 0.55 * this.strafe;
    const mx = nx * radial - nz * side;
    const mz = nz * radial + nx * side;
    const l = Math.hypot(mx, mz) || 1;
    const k = 1 - Math.exp(-3 * dt);
    this.vx += ((mx / l) * B.speed - this.vx) * k;
    this.vz += ((mz / l) * B.speed - this.vz) * k;
    this.x += this.vx * dt;
    this.z += this.vz * dt;
  }

  touchPlayer() {
    const w = this.world;
    const p = w.player;
    if (!p.alive || this.state === 'enter') return;
    const dx = p.x - this.x;
    const dz = p.z - this.z;
    const min = this.r + p.r * 0.85;
    const d = Math.hypot(dx, dz) || 1e-4;
    if (d >= min) return;
    if (p.dashT > 0) return; // 대시로 통과 가능
    w.hurtPlayer(this.x, this.z, 'boss', B.damage);
    const push = this.state === 'charge' ? min - d : (min - d) * 0.6;
    p.x += (dx / d) * push;
    p.z += (dz / d) * push;
  }
}
