import { CFG } from './config.ts';
import type { Sim } from './sim.ts';
import type { Enemy, KindId } from './types.ts';
import { Kind } from './types.ts';

export const SPEC = [CFG.rusher, CFG.sniper, CFG.splitter, CFG.mini] as const;

export function createEnemy(id: number): Enemy {
  return {
    active: false,
    id,
    kind: Kind.Rusher,
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    kx: 0,
    kz: 0,
    yaw: 0,
    hp: 0,
    radius: 0.5,
    flash: 0,
    age: 0,
    stun: 0,
    grace: 0,
    state: 'move',
    timer: 0,
    aimDx: 0,
    aimDz: 1,
    aimLen: 0,
    locked: false,
    strafe: 1,
    strafeTimer: 0,
    flank: 0,
    seed: 0,
    gate: -1,
  };
}

export function resetEnemy(e: Enemy, kind: KindId, x: number, z: number, id: number, seed: number): void {
  const spec = SPEC[kind];
  e.active = true;
  e.id = id;
  e.kind = kind;
  e.x = x;
  e.z = z;
  e.vx = 0;
  e.vz = 0;
  e.kx = 0;
  e.kz = 0;
  e.yaw = 0;
  e.hp = spec.hp;
  e.radius = spec.radius;
  e.flash = 0;
  e.age = 0;
  e.stun = 0;
  e.grace = 0;
  e.state = 'move';
  e.timer = 0.5;
  e.aimLen = 0;
  e.locked = false;
  e.strafe = seed > 0.5 ? 1 : -1;
  e.strafeTimer = 1.5 + seed * 2;
  e.flank = (seed - 0.5) * 0.9;
  e.seed = seed;
  e.gate = -1;
}

const dir = { x: 0, z: 0 };

export function updateEnemies(sim: Sim, dt: number): void {
  const p = sim.player;
  let aiming = 0;
  for (const e of sim.enemies) if (e.active && e.state === 'aim') aiming += 1;

  for (const e of sim.enemies) {
    if (!e.active) continue;
    const spec = SPEC[e.kind];
    e.age += dt;
    e.flash = Math.max(0, e.flash - dt);
    e.grace = Math.max(0, e.grace - dt);
    e.stun = Math.max(0, e.stun - dt);

    const dx = p.x - e.x;
    const dz = p.z - e.z;
    const dist = Math.hypot(dx, dz) || 1;
    const ux = dx / dist;
    const uz = dz / dist;
    let wantX = 0;
    let wantZ = 0;
    let faceX = ux;
    let faceZ = uz;
    let accel: number = spec.accel;
    // 화면 밖에서는 서둘러 와서 전장이 비지 않게 한다
    const hurry = sim.isOnScreen(e.x, e.z, 1.2) ? 1 : CFG.flow.offscreenBoost;

    if (e.state === 'enter') {
      // 게이트를 곧장 통과해 갑판으로 들어온다
      const speed = Math.max(spec.speed * 1.25, 5.5) * hurry;
      wantX = e.aimDx * speed;
      wantZ = e.aimDz * speed;
      faceX = e.aimDx;
      faceZ = e.aimDz;
      accel = 12;
      if (Math.max(Math.abs(e.x), Math.abs(e.z)) < sim.arena.half - 1.6) e.state = 'move';
    } else if (e.stun > 0) {
      accel = 5;
    } else if (e.kind === Kind.Sniper) {
      aiming = updateSniper(sim, e, dt, dist, ux, uz, aiming);
      wantX = dir.x * hurry;
      wantZ = dir.z * hurry;
      if (e.state === 'aim') {
        faceX = e.aimDx;
        faceZ = e.aimDz;
      }
    } else if (e.grace > 0 && e.kind === Kind.Mini) {
      accel = 0.6; // 튕겨 나온 관성을 그대로 탄다
    } else {
      const speed = spec.speed * hurry;
      const clear = sim.arena.hasLineOfSight(e.x, e.z, p.x, p.z, e.radius * 0.85);
      if (clear || !sim.nav.direction(e.x, e.z, dir)) {
        // 멀리서는 부채꼴로 퍼져 오다가 가까워지면 곧장 달려든다
        const a = e.flank * Math.min(1, Math.max(0, (dist - 3) / 9));
        const c = Math.cos(a);
        const s = Math.sin(a);
        dir.x = ux * c - uz * s;
        dir.z = ux * s + uz * c;
      }
      wantX = dir.x * speed;
      wantZ = dir.z * speed;
      faceX = dir.x;
      faceZ = dir.z;
    }

    const k = 1 - Math.exp(-accel * dt);
    e.vx += (wantX - e.vx) * k;
    e.vz += (wantZ - e.vz) * k;
    const decay = Math.exp(-9 * dt);
    e.x += (e.vx + e.kx) * dt;
    e.z += (e.vz + e.kz) * dt;
    e.kx *= decay;
    e.kz *= decay;

    const target = Math.atan2(faceX, faceZ);
    let dy = target - e.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    const turn = e.stun > 0 ? 0 : e.state === 'aim' ? 14 : 9;
    e.yaw += dy * (1 - Math.exp(-turn * dt)) + (e.stun > 0 ? 9 * dt * e.strafe : 0);
  }

  separate(sim);

  for (const e of sim.enemies) {
    if (!e.active) continue;
    if (e.state !== 'enter') {
      sim.arena.pushOut(e, e.radius * 0.9);
      sim.arena.clampInside(e, e.radius * 0.9);
    }
    // 접촉 피해. 대시 중에는 통과한다
    if (p.dashT > 0 || e.grace > 0 || e.stun > 0) continue;
    const cx = e.x - p.x;
    const cz = e.z - p.z;
    const reach = e.radius + p.radius;
    const d2 = cx * cx + cz * cz;
    if (d2 >= reach * reach) continue;
    const d = Math.sqrt(d2) || 1;
    const hurt = sim.hurtPlayer(e.x, e.z, 'contact');
    const speed = hurt ? CFG.player.hitRepulseSpeed : 6;
    e.kx = (cx / d) * speed;
    e.kz = (cz / d) * speed;
    e.vx = 0;
    e.vz = 0;
    e.stun = Math.max(e.stun, hurt ? 0.5 : 0.28);
    if (e.state === 'aim') cancelAim(e);
  }
}

function cancelAim(e: Enemy): void {
  e.state = 'move';
  e.locked = false;
  e.timer = 0.8;
}

/** 저격 드론: 12m를 유지하며 돌다가, 화면 안에서 시야가 트였을 때만 조준을 시작한다 */
function updateSniper(
  sim: Sim,
  e: Enemy,
  dt: number,
  dist: number,
  ux: number,
  uz: number,
  aiming: number,
): number {
  const S = CFG.sniper;
  const p = sim.player;
  dir.x = 0;
  dir.z = 0;
  e.timer -= dt;

  if (e.state === 'aim') {
    if (e.timer > S.lockTime) {
      const k = 1 - Math.exp(-16 * dt);
      e.aimDx += (ux - e.aimDx) * k;
      e.aimDz += (uz - e.aimDz) * k;
      const l = Math.hypot(e.aimDx, e.aimDz) || 1;
      e.aimDx /= l;
      e.aimDz /= l;
    } else if (!e.locked) {
      e.locked = true;
      sim.emit({ type: 'sniperLock', x: e.x, z: e.z });
    }
    e.aimLen = sim.arena.rayLength(e.x, e.z, e.aimDx, e.aimDz, 44, CFG.sniper.radius * 0.2);
    if (e.timer <= 0) {
      const mx = e.x + e.aimDx * 1.05;
      const mz = e.z + e.aimDz * 1.05;
      sim.enemyBullets.spawn(mx, mz, e.aimDx * S.bulletSpeed, e.aimDz * S.bulletSpeed, 0.2, 0, e.seed);
      sim.emit({ type: 'sniperShot', x: mx, z: mz, dx: e.aimDx, dz: e.aimDz });
      e.kx -= e.aimDx * 5;
      e.kz -= e.aimDz * 5;
      e.state = 'move';
      e.locked = false;
      e.timer = S.cooldown[0] + sim.rng() * (S.cooldown[1] - S.cooldown[0]);
      return aiming - 1;
    }
    return aiming;
  }

  e.strafeTimer -= dt;
  if (e.strafeTimer <= 0) {
    e.strafe = -e.strafe;
    e.strafeTimer = 1.8 + sim.rng() * 2.2;
  }
  const visible = sim.isOnScreen(e.x, e.z, -0.6);
  const clear = sim.arena.hasLineOfSight(e.x, e.z, p.x, p.z, 0.22);
  let radial = 0;
  if (!visible) radial = 1;
  else if (dist > S.keepDistance + 0.8) radial = 1;
  else if (dist < S.keepDistance - 1.5) radial = -1;

  if (radial > 0 && !clear && sim.nav.direction(e.x, e.z, dir)) {
    dir.x *= S.speed;
    dir.z *= S.speed;
  } else {
    // 거리 조절과 옆걸음을 섞는다. 시야가 막히면 옆걸음 비중을 높여 각을 연다
    const side = (radial === 0 ? 0.75 : 0.45) + (clear ? 0 : 0.4);
    let wx = ux * radial + -uz * e.strafe * side;
    let wz = uz * radial + ux * e.strafe * side;
    const l = Math.hypot(wx, wz);
    const speed = S.speed * (radial === 0 ? 0.7 : 1);
    if (l > 1e-3) {
      wx = (wx / l) * speed;
      wz = (wz / l) * speed;
    }
    dir.x = wx;
    dir.z = wz;
    const edge = sim.arena.half - 1.4;
    if ((Math.abs(e.x) > edge || Math.abs(e.z) > edge) && e.strafeTimer < 1.6) {
      e.strafe = -e.strafe;
      e.strafeTimer = 2.4;
    }
  }

  if (e.timer <= 0 && clear && visible && dist < 17 && aiming < S.maxAiming) {
    e.state = 'aim';
    e.timer = S.aimTime;
    e.locked = false;
    e.aimDx = ux;
    e.aimDz = uz;
    dir.x = 0;
    dir.z = 0;
    sim.emit({ type: 'sniperAim', x: e.x, z: e.z });
    return aiming + 1;
  }
  return aiming;
}

/** 서로 겹치지 않게 절반씩 밀어낸다 */
function separate(sim: Sim): void {
  const list = sim.enemies;
  for (let i = 0; i < list.length; i += 1) {
    const a = list[i];
    if (!a.active) continue;
    for (let j = i + 1; j < list.length; j += 1) {
      const b = list[j];
      if (!b.active) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const min = (a.radius + b.radius) * 1.12;
      const d2 = dx * dx + dz * dz;
      if (d2 >= min * min) continue;
      const d = Math.sqrt(d2);
      const push = (min - d) * 0.28;
      const nx = d > 1e-3 ? dx / d : 1;
      const nz = d > 1e-3 ? dz / d : 0;
      a.x -= nx * push;
      a.z -= nz * push;
      b.x += nx * push;
      b.z += nz * push;
    }
    const boss = sim.boss;
    if (boss.active) {
      const dx = a.x - boss.x;
      const dz = a.z - boss.z;
      const min = a.radius + boss.radius;
      const d = Math.hypot(dx, dz);
      if (d < min && d > 1e-3) {
        a.x = boss.x + (dx / d) * min;
        a.z = boss.z + (dz / d) * min;
      }
    }
  }
}
