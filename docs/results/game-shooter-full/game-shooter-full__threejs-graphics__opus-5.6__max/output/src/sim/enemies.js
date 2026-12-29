// 일반 적 4종(돌진 · 작은 돌진 · 저격 · 분열)의 풀과 행동

import { CONFIG } from '../config.js';
import { angleDiff, clamp, damp } from '../util.js';
import { BULLET } from './bullets.js';

export const TYPE = { CHARGER: 0, MINI: 1, SNIPER: 2, SPLITTER: 3 };
export const TYPE_KEY = ['charger', 'mini', 'sniper', 'splitter'];
const E = CONFIG.enemies;
const SPEC = TYPE_KEY.map((k) => E[k]);
const S = E.sniper;

const TRACK = 14; // 조준선이 목표를 따라가는 빠르기(1/초)

const _dir = { x: 0, z: 0 };

let nextId = 1;

const createEnemy = () => ({
  id: 0,
  type: 0,
  x: 0,
  z: 0,
  vx: 0,
  vz: 0,
  kx: 0, // 넉백 속도
  kz: 0,
  r: 0.5,
  hp: 1,
  yaw: 0,
  flash: 0,
  stun: 0, // 이동·충돌 피해가 멈춘 시간
  grace: 0, // 부딪혀도 피해를 주지 않는 시간
  age: 0,
  phase: 0, // 개체별 애니메이션 위상
  inside: false, // 갑판 안으로 들어왔는지
  // 저격 전용
  state: 'move',
  t: 0,
  reload: 0,
  strafe: 1,
  strafeT: 0,
  blind: 0, // 플레이어가 엄폐물에 가려 보이지 않은 시간
  aimX: 0,
  aimZ: 1,
  aimEnd: 0, // 조준선 길이(m)
  recoil: 0,
});

export class EnemySystem {
  constructor(world) {
    this.world = world;
    this.pool = Array.from({ length: E.poolSize }, createEnemy);
    this.list = []; // 살아 있는 적
    this.free = this.pool.slice();
    this.aiming = 0;
    this.flowT = 0;
    this.run = { x: 0, z: 0 }; // 플레이어가 최근 달린 속도(짧은 좌우 흔들림은 평균으로 사라짐)
  }

  clear() {
    this.list.length = 0;
    this.free = this.pool.slice();
    this.aiming = 0;
    this.flowT = 0;
    this.run.x = this.run.z = 0;
  }

  spawn(type, x, z, vx = 0, vz = 0) {
    const e = this.free.pop();
    if (!e) return null;
    const spec = SPEC[type];
    const rng = this.world.rng;
    e.id = nextId++;
    e.type = type;
    e.x = x;
    e.z = z;
    e.vx = vx;
    e.vz = vz;
    e.kx = 0;
    e.kz = 0;
    e.r = spec.radius;
    e.hp = spec.hp;
    e.flash = 0;
    e.stun = 0;
    e.grace = 0;
    e.age = 0;
    e.phase = rng.next();
    e.inside = false;
    e.state = 'move';
    e.t = 0;
    e.reload = rng.range(0.3, 1.1);
    e.strafe = rng.next() < 0.5 ? -1 : 1;
    e.strafeT = rng.range(1.2, 2.6);
    e.blind = 0;
    e.aimEnd = 0;
    e.recoil = 0;
    const p = this.world.player;
    e.yaw = Math.atan2(p.x - x, p.z - z);
    this.list.push(e);
    return e;
  }

  removeAt(i) {
    const e = this.list[i];
    const last = this.list.pop();
    if (last !== e) this.list[i] = last;
    this.free.push(e);
  }

  /** 피해를 줍니다. 죽었으면 true */
  damage(e, amount, dx, dz) {
    e.hp -= amount;
    e.flash = CONFIG.feel.flash;
    const mass = e.type === TYPE.SPLITTER ? 0.6 : e.type === TYPE.MINI ? 1.4 : 1;
    e.kx += dx * E.knockback * mass;
    e.kz += dz * E.knockback * mass;
    this.world.emit('enemyHit', { x: e.x, z: e.z, dx, dz, type: e.type, dead: e.hp <= 0 });
    if (e.hp > 0) return false;
    this.kill(e, dx, dz);
    return true;
  }

  kill(e, dx, dz, scored = true) {
    const i = this.list.indexOf(e);
    if (i < 0) return;
    const w = this.world;
    const { x, z, type, inside } = e; // removeAt 뒤에는 이 객체가 재사용될 수 있어 먼저 꺼내 둡니다
    if (scored) {
      w.kills++;
      w.addScore(SPEC[type].score);
    }
    this.removeAt(i);
    w.emit('enemyKilled', { x, z, dx, dz, type, score: scored ? SPEC[type].score : 0 });
    if (type === TYPE.SPLITTER && scored) {
      // 진행 방향의 좌우로 튕겨 나가며 갈라집니다.
      const side = Math.hypot(dx, dz) > 0.01 ? { x: -dz, z: dx } : { x: 1, z: 0 };
      const l = Math.hypot(side.x, side.z) || 1;
      for (const sg of [-1, 1]) {
        const sx = (side.x / l) * sg;
        const sz = (side.z / l) * sg;
        const m = this.spawn(TYPE.MINI, x + sx * 0.45, z + sz * 0.45);
        if (!m) continue;
        m.kx = sx * 9 + dx * 2;
        m.kz = sz * 9 + dz * 2;
        m.stun = 0.28;
        m.grace = E.splitGrace;
        m.inside = inside;
      }
    }
  }

  /** 반경 안의 적을 바깥으로 밀어냅니다(플레이어 피격 순간의 숨 돌릴 틈). */
  push(x, z, radius, speed, stun = 0.3) {
    for (const e of this.list) {
      const dx = e.x - x;
      const dz = e.z - z;
      const d = Math.hypot(dx, dz);
      if (d > radius + e.r) continue;
      const f = 1 - 0.5 * clamp(d / radius, 0, 1);
      const l = d || 1;
      e.kx += (dx / l) * speed * f;
      e.kz += (dz / l) * speed * f;
      e.stun = Math.max(e.stun, stun);
      if (e.state === 'aim') this.cancelAim(e);
    }
  }

  cancelAim(e) {
    e.state = 'move';
    e.t = 0;
    e.reload = 0.8;
  }

  update(dt) {
    const w = this.world;
    const p = w.player;
    const arena = w.arena;

    this.flowT -= dt;
    if (this.flowT <= 0) {
      this.flowT = 0.12;
      arena.flow.update(p.x, p.z);
    }

    this.run.x = damp(this.run.x, p.vx, 6, dt);
    this.run.z = damp(this.run.z, p.vz, 6, dt);

    this.aiming = 0;
    for (const e of this.list) if (e.type === TYPE.SNIPER && e.state === 'aim') this.aiming++;

    this.separate(dt);

    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i];
      e.age += dt;
      if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);
      if (e.grace > 0) e.grace -= dt;
      if (e.recoil > 0) e.recoil = Math.max(0, e.recoil - dt * 4);

      if (e.type === TYPE.SNIPER) this.updateSniper(e, dt);
      else this.updateChaser(e, dt);

      // 이동 = 주행 속도 + 넉백
      e.x += (e.vx + e.kx) * dt;
      e.z += (e.vz + e.kz) * dt;
      const k = Math.exp(-7.5 * dt);
      e.kx *= k;
      e.kz *= k;
      arena.resolve(e, e.r);
      if (!e.inside && Math.abs(e.x) < arena.half - 0.6 && Math.abs(e.z) < arena.half - 0.6) e.inside = true;

      this.touchPlayer(e);
    }
  }

  separate(dt) {
    const list = this.list;
    const n = list.length;
    const boss = this.world.boss;
    for (let i = 0; i < n; i++) {
      const a = list[i];
      for (let j = i + 1; j < n; j++) {
        const b = list[j];
        const dx = b.x - a.x;
        const min = (a.r + b.r) * 1.12;
        if (dx > min || dx < -min) continue;
        const dz = b.z - a.z;
        const d2 = dx * dx + dz * dz;
        if (d2 >= min * min || d2 < 1e-8) continue;
        const d = Math.sqrt(d2);
        const push = ((min - d) / d) * Math.min(1, 14 * dt) * 0.5;
        a.x -= dx * push;
        a.z -= dz * push;
        b.x += dx * push;
        b.z += dz * push;
      }
      if (boss.active) {
        const dx = a.x - boss.x;
        const dz = a.z - boss.z;
        const min = a.r + boss.r + 0.1;
        const d = Math.hypot(dx, dz);
        if (d < min && d > 1e-4) {
          const push = ((min - d) / d) * Math.min(1, 16 * dt);
          a.x += dx * push;
          a.z += dz * push;
        }
      }
    }
  }

  /** 플레이어까지 직선으로 갈 수 있으면 직진, 막혔으면 돌아가는 방향을 _dir에 담습니다. */
  route(e, tx, tz) {
    const arena = this.world.arena;
    const dx = tx - e.x;
    const dz = tz - e.z;
    const d = Math.hypot(dx, dz) || 1;
    _dir.x = dx / d;
    _dir.z = dz / d;
    if (arena.raycast(e.x, e.z, tx, tz, e.r - 0.08)) arena.flow.steer(e.x, e.z, e.r - 0.08, _dir);
    return d;
  }

  updateChaser(e, dt) {
    const p = this.world.player;
    const spec = SPEC[e.type];
    if (e.stun > 0) {
      e.stun -= dt;
      const k = Math.exp(-9 * dt);
      e.vx *= k;
      e.vz *= k;
      return;
    }
    let speed = spec.speed;
    if (p.alive) {
      this.route(e, p.x, p.z);
    } else {
      // 로봇이 멈추면 주위를 천천히 맴돕니다.
      const a = e.age * 0.6 + e.phase * 6.28;
      _dir.x = Math.sin(a);
      _dir.z = Math.cos(a);
      speed *= 0.35;
    }
    const k = 1 - Math.exp(-spec.turn * dt);
    e.vx += (_dir.x * speed - e.vx) * k;
    e.vz += (_dir.z * speed - e.vz) * k;
    if (e.vx * e.vx + e.vz * e.vz > 0.05) {
      e.yaw += angleDiff(e.yaw, Math.atan2(e.vx, e.vz)) * (1 - Math.exp(-12 * dt));
    }
  }

  /**
   * 저격 드론이 겨눌 방향. 조준선은 플레이어 위에서 시작해, 그대로 달리면 탄과 만나게 될 곳으로 앞질러 갑니다.
   * 그래서 고정 신호를 보고 대시하거나 방향을 바꿔야 피할 수 있습니다.
   */
  sightAngle(e) {
    const p = this.world.player;
    const edge = this.world.arena.half - p.r;
    const lead = S.lead * clamp(e.t / 0.5, 0, 1);
    let x = p.x;
    let z = p.z;
    for (let i = 0; i < 2; i++) {
      const eta = S.lockTime + 1 / TRACK + Math.hypot(x - e.x, z - e.z) / S.bulletSpeed;
      x = clamp(p.x + this.run.x * eta * lead, -edge, edge);
      z = clamp(p.z + this.run.z * eta * lead, -edge, edge);
    }
    return Math.atan2(x - e.x, z - e.z);
  }

  updateSniper(e, dt) {
    const w = this.world;
    const p = w.player;
    const arena = w.arena;
    const dx = p.x - e.x;
    const dz = p.z - e.z;
    const d = Math.hypot(dx, dz) || 1;
    if (e.stun > 0) e.stun -= dt;

    if (e.state === 'aim') {
      e.t += dt;
      const lockAt = S.telegraph - S.lockTime;
      if (e.t < lockAt) {
        // 추적 구간
        const cur = Math.atan2(e.aimX, e.aimZ);
        const next = cur + angleDiff(cur, this.sightAngle(e)) * (1 - Math.exp(-TRACK * dt));
        e.aimX = Math.sin(next);
        e.aimZ = Math.cos(next);
      } else if (e.t - dt < lockAt) {
        // 고정 순간: 이후에는 방향이 바뀌지 않으므로 이 신호를 보고 피하면 됩니다.
        w.emit('sniperLock', { x: e.x, z: e.z, id: e.id });
      }
      const reach = 34;
      const blocked = arena.raycast(e.x, e.z, e.x + e.aimX * reach, e.z + e.aimZ * reach, 0.05);
      e.aimEnd = blocked ? reach * arena.hit.t : reach;
      const k = Math.exp(-6 * dt);
      e.vx *= k;
      e.vz *= k;
      e.yaw += angleDiff(e.yaw, Math.atan2(e.aimX, e.aimZ)) * (1 - Math.exp(-18 * dt));
      if (!p.alive) this.cancelAim(e);
      else if (e.t >= S.telegraph) {
        w.bullets.spawn(
          BULLET.BOLT,
          e.x + e.aimX * 0.95,
          e.z + e.aimZ * 0.95,
          e.aimX * S.bulletSpeed,
          e.aimZ * S.bulletSpeed,
          2.2,
          S.bulletRadius,
        );
        e.kx -= e.aimX * 5;
        e.kz -= e.aimZ * 5;
        e.recoil = 1;
        e.state = 'move';
        e.t = 0;
        e.reload = w.rng.range(S.reload[0], S.reload[1]);
        w.emit('sniperFire', { x: e.x + e.aimX, z: e.z + e.aimZ, dx: e.aimX, dz: e.aimZ });
      }
      return;
    }

    // 이동: 12m 고리를 유지하되, 화면 밖이면 먼저 화면 안으로 들어옵니다(예고 없이 맞는 일이 없도록).
    e.reload -= dt;
    const onScreen = w.view.contains(e.x, e.z, 0.08);
    const clear = !arena.raycast(e.x, e.z, p.x, p.z, 0.12);
    // 엄폐물에 가리면 한쪽으로 돌아 나오고, 그래도 안 보이면 길을 찾아 다가갑니다.
    e.blind = clear ? 0 : e.blind + dt;
    if (clear) e.strafeT -= dt;
    if (e.strafeT <= 0) {
      e.strafe = -e.strafe;
      e.strafeT = w.rng.range(1.4, 3);
    }
    let radial = 0;
    let strafe = 0.55 * e.strafe;
    if (!onScreen || d > S.range + 0.8 || e.blind > 1.5) radial = 1;
    else if (d < S.range - 1.6) {
      const bx = e.x - (dx / d) * 1.6;
      const bz = e.z - (dz / d) * 1.6;
      const edge = arena.half - 1.2;
      const room = Math.abs(bx) < edge && Math.abs(bz) < edge && w.view.contains(bx, bz, 0.08);
      radial = room ? -1 : 0;
      if (!room) strafe = e.strafe;
    }
    if (!clear && onScreen) strafe = e.strafe;

    let mx;
    let mz;
    if (radial > 0 && (!clear || !e.inside)) {
      this.route(e, p.x, p.z);
      mx = _dir.x;
      mz = _dir.z;
    } else {
      mx = (dx / d) * radial + (-dz / d) * strafe;
      mz = (dz / d) * radial + (dx / d) * strafe;
    }
    const l = Math.hypot(mx, mz) || 1;
    const speed = p.alive ? S.speed : S.speed * 0.4;
    const k = 1 - Math.exp(-S.turn * dt);
    e.vx += ((mx / l) * speed - e.vx) * k;
    e.vz += ((mz / l) * speed - e.vz) * k;
    e.yaw += angleDiff(e.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-8 * dt));

    // 갑판 가장자리에서 되돌아오기
    if (e.inside) {
      const edge = arena.half - 1;
      if (Math.abs(e.x) > edge || Math.abs(e.z) > edge) {
        e.x = clamp(e.x, -edge, edge);
        e.z = clamp(e.z, -edge, edge);
        e.strafe = -e.strafe;
        e.strafeT = 1.6;
      }
    }

    if (
      p.alive &&
      e.stun <= 0 &&
      e.reload <= 0 &&
      e.inside &&
      onScreen &&
      clear &&
      d < S.range + 3 &&
      this.aiming < S.maxAiming
    ) {
      e.state = 'aim';
      e.t = 0;
      e.aimX = dx / d;
      e.aimZ = dz / d;
      e.aimEnd = d;
      this.aiming++;
      w.emit('sniperAim', { x: e.x, z: e.z, id: e.id });
    }
  }

  touchPlayer(e) {
    const w = this.world;
    const p = w.player;
    if (!p.alive) return;
    const dx = e.x - p.x;
    const dz = e.z - p.z;
    const min = e.r + p.r * 0.9;
    const d2 = dx * dx + dz * dz;
    if (d2 >= min * min) return;
    const d = Math.sqrt(d2) || 1e-4;
    const nx = dx / d;
    const nz = dz / d;
    if (p.dashT > 0) {
      // 대시로 스쳐 지나가면 드론이 옆으로 밀려납니다.
      e.kx += nx * 6;
      e.kz += nz * 6;
      e.stun = Math.max(e.stun, 0.2);
      return;
    }
    e.x = p.x + nx * min;
    e.z = p.z + nz * min;
    if (e.grace > 0 || e.stun > 0) return;
    if (w.hurtPlayer(e.x, e.z, TYPE_KEY[e.type], SPEC[e.type].damage)) return;
    // 무적 중이면 가볍게 튕겨 나갑니다.
    e.kx += nx * 4;
    e.kz += nz * 4;
  }
}
