// Rapier 물리 래퍼: 고정 60Hz 스텝 + 렌더 보간, 섬(island) 기반 수면, 쿨롱 마찰, 돌의 CCD.
// (cannon-es는 마찰 한계가 접촉점 수에 비례해 누적되어 충격이 흡수되는 문제가 있어 Rapier를 사용)
import RAPIER from '@dimforge/rapier3d-compat';

export const KIND_PROPS = {
  stone: { density: 2.2, friction: 0.7 },
  capStone: { density: 1.0, friction: 0.7 },
  heavy: { density: 6.0, friction: 0.8 },
  wood: { density: 0.75, friction: 0.65 },
  plank: { density: 0.6, friction: 0.65 },
};

export const BALL = { radius: 0.6, mass: 20 }; // 큰 바위: 블록 하나만 뚫고 지나가지 않고 여러 단에 충격을 나눠 준다
export const FLAG_DOWN_Y = 1.5; // 깃발 받침 중심이 이 높이 아래로 내려오면 '땅에 떨어진' 것으로 판정
export const PLAY_BOUNDS = { x: 58, zMin: -150, zMax: 48 }; // 평지 경계(물리 바닥이 유효한 범위)

const H = 1 / 60;
const FAST2 = 0.5 * 0.5;

export async function initPhysics() {
  await RAPIER.init();
}

class PBody {
  constructor(rb, kind) {
    this.rb = rb;
    this.kind = kind; // 'block' | 'flag' | 'ball'
    const t = rb.translation(), q = rb.rotation();
    this.pos = { x: t.x, y: t.y, z: t.z };
    this.quat = { x: q.x, y: q.y, z: q.z, w: q.w };
    this.prevPos = { ...this.pos };
    this.prevQuat = { ...this.quat };
    this.ipos = { ...this.pos };
    this.iquat = { ...this.quat };
    this.vel = { x: 0, y: 0, z: 0 };
    this.speed2 = 0;
    this.sleeping = false;
    this.onImpact = null; // (strength, otherKind, isStart) => void
  }
}

export class Physics {
  constructor() {
    this.world = new RAPIER.World({ x: 0, y: -9.82, z: 0 });
    this.world.timestep = H;
    const ip = this.world.integrationParameters;
    if ('numSolverIterations' in ip) ip.numSolverIterations = 8;
    this.events = new RAPIER.EventQueue(true);
    this.owners = new Map(); // collider handle → PBody | 'ground'
    const ground = this.world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, -1, 0));
    const gc = this.world.createCollider(RAPIER.ColliderDesc.cuboid(600, 1, 600).setFriction(0.8).setRestitution(0.1), ground);
    this.owners.set(gc.handle, 'ground');
    this.dynamic = [];
    this.balls = [];
    this.wind = { x: 0, z: 0 };
    this.fastCount = 0;
    this.stepMs = 0;
    this.acc = 0;
  }

  setWind(x, z) { this.wind = { x, z }; }

  _make(desc, colDesc, kind, sleep) {
    const rb = this.world.createRigidBody(desc);
    const col = this.world.createCollider(colDesc, rb);
    const b = new PBody(rb, kind);
    this.owners.set(col.handle, b);
    b.collider = col;
    if (sleep) { rb.sleep(); b.sleeping = true; }
    return b;
  }

  addBlock(s) {
    const P = KIND_PROPS[s.kind];
    const half = (s.rotY || 0) / 2;
    const desc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(s.x, s.y, s.z)
      .setRotation({ x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) })
      .setLinearDamping(0.05)
      .setAngularDamping(0.15)
      .setCanSleep(true);
    const cd = (s.type === 'cyl' ? RAPIER.ColliderDesc.cylinder(s.sy / 2, s.r) : RAPIER.ColliderDesc.cuboid(s.sx / 2, s.sy / 2, s.sz / 2))
      .setDensity(P.density)
      .setFriction(P.friction)
      .setRestitution(0.03)
      .setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS);
    const b = this._make(desc, cd, 'block', false);
    b.collider.setContactForceEventThreshold(b.rb.mass() * 60 * 3.0); // ≈ 3 m/s 속도 변화
    this.dynamic.push(b);
    return b;
  }

  addFlag(f) {
    // 원점 = 받침 중심. 받침 0.6×0.24×0.6, 깃대 높이 2.5 (질량중심은 Rapier가 콜라이더로 계산)
    const desc = RAPIER.RigidBodyDesc.dynamic().setTranslation(f.x, f.y + 0.12, f.z).setLinearDamping(0.05).setAngularDamping(0.15).setCanSleep(true);
    const rb = this.world.createRigidBody(desc);
    const c1 = this.world.createCollider(RAPIER.ColliderDesc.cuboid(0.3, 0.12, 0.3).setDensity(2.0).setFriction(0.7), rb);
    const c2 = this.world.createCollider(RAPIER.ColliderDesc.cuboid(0.05, 1.25, 0.05).setTranslation(0, 0.12 + 1.25, 0).setDensity(1.5).setFriction(0.5), rb);
    const b = new PBody(rb, 'flag');
    this.owners.set(c1.handle, b);
    this.owners.set(c2.handle, b);
    this.dynamic.push(b);
    return b;
  }

  addBall(pos, vel, spin) {
    const desc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(pos.x, pos.y, pos.z)
      .setLinvel(vel.x, vel.y, vel.z)
      .setAngvel(spin || { x: 0, y: 0, z: 0 })
      .setLinearDamping(0.01)
      .setAngularDamping(0.3)
      .setCcdEnabled(true)
      .setCanSleep(true);
    const cd = RAPIER.ColliderDesc.ball(BALL.radius)
      .setMass(BALL.mass)
      .setFriction(0.5)
      .setRestitution(0.15)
      .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS | RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS);
    const b = this._make(desc, cd, 'ball', false);
    b.collider.setContactForceEventThreshold(BALL.mass * 60 * 2.0);
    b.airborne = true;
    b.vel = { ...vel };
    b.speed2 = vel.x * vel.x + vel.y * vel.y + vel.z * vel.z;
    this.balls.push(b);
    return b;
  }

  removeBall(b) {
    this.owners.delete(b.collider.handle);
    this.world.removeRigidBody(b.rb);
    const i = this.balls.indexOf(b);
    if (i >= 0) this.balls.splice(i, 1);
  }

  _landed(b) {
    if (!b.airborne) return;
    // 첫 충돌 이후: 바람 영향 해제 + 굴림 저항(구름 마찰 대용)
    b.airborne = false;
    b.rb.resetForces(true);
    b.rb.setLinearDamping(0.25);
    b.rb.setAngularDamping(0.8);
  }

  _preStep() {
    for (const b of this.balls) {
      if (!b.airborne) continue;
      b.rb.resetForces(false);
      b.rb.addForce({ x: this.wind.x * BALL.mass, y: 0, z: this.wind.z * BALL.mass }, true);
    }
  }

  _drain() {
    this.events.drainCollisionEvents((h1, h2, started) => {
      if (!started) return;
      const a = this.owners.get(h1), c = this.owners.get(h2);
      for (const [x, y] of [[a, c], [c, a]]) {
        if (x && x !== 'ground' && x.kind === 'ball') {
          const s = Math.sqrt(x.lastSpeed2 || 0);
          this._landed(x);
          if (x.onImpact) x.onImpact(s / 20, y === 'ground' ? 'ground' : y ? y.kind : 'none', true);
        }
      }
    });
    this.events.drainContactForceEvents((e) => {
      const a = this.owners.get(e.collider1()), c = this.owners.get(e.collider2());
      const f = e.totalForceMagnitude();
      for (const [x, y] of [[a, c], [c, a]]) {
        if (!x || x === 'ground' || !x.onImpact) continue;
        const dv = f / (x.rb.mass() * 60);
        x.onImpact(dv / 12, y === 'ground' ? 'ground' : y ? y.kind : 'none', false);
      }
    });
  }

  _read(b) {
    const rb = b.rb;
    const sleeping = rb.isSleeping();
    b.prevPos.x = b.pos.x; b.prevPos.y = b.pos.y; b.prevPos.z = b.pos.z;
    b.prevQuat.x = b.quat.x; b.prevQuat.y = b.quat.y; b.prevQuat.z = b.quat.z; b.prevQuat.w = b.quat.w;
    if (sleeping && b.sleeping) { b.speed2 = 0; return; }
    b.sleeping = sleeping;
    const t = rb.translation(), q = rb.rotation(), v = rb.linvel(), w = rb.angvel();
    b.pos.x = t.x; b.pos.y = t.y; b.pos.z = t.z;
    b.quat.x = q.x; b.quat.y = q.y; b.quat.z = q.z; b.quat.w = q.w;
    b.vel.x = v.x; b.vel.y = v.y; b.vel.z = v.z;
    b.speed2 = v.x * v.x + v.y * v.y + v.z * v.z + 0.25 * (w.x * w.x + w.y * w.y + w.z * w.z);
    if (b.speed2 > FAST2) this.fastCount++;
  }

  _interp(b, a) {
    const p = b.prevPos, c = b.pos, o = b.ipos;
    o.x = p.x + (c.x - p.x) * a; o.y = p.y + (c.y - p.y) * a; o.z = p.z + (c.z - p.z) * a;
    const q0 = b.prevQuat, q1 = b.quat, r = b.iquat;
    const sgn = q0.x * q1.x + q0.y * q1.y + q0.z * q1.z + q0.w * q1.w < 0 ? -1 : 1;
    r.x = q0.x + (q1.x * sgn - q0.x) * a; r.y = q0.y + (q1.y * sgn - q0.y) * a;
    r.z = q0.z + (q1.z * sgn - q0.z) * a; r.w = q0.w + (q1.w * sgn - q0.w) * a;
    const l = Math.hypot(r.x, r.y, r.z, r.w) || 1;
    r.x /= l; r.y /= l; r.z /= l; r.w /= l;
  }

  step(dt) {
    const t0 = performance.now();
    this.acc += dt;
    let n = 0;
    while (this.acc >= H && n < 3) {
      for (const b of this.balls) b.lastSpeed2 = b.speed2;
      this._preStep();
      this.world.step(this.events);
      this.fastCount = 0;
      for (const b of this.dynamic) this._read(b);
      for (const b of this.balls) this._read(b);
      this._drain();
      this.acc -= H;
      n++;
    }
    if (n === 3 && this.acc > H) this.acc = 0; // 느린 프레임: 따라잡기 포기(슬로모션)
    const a = this.acc / H;
    for (const b of this.dynamic) this._interp(b, a);
    for (const b of this.balls) this._interp(b, a);
    if (n) this.stepMs = this.stepMs * 0.9 + ((performance.now() - t0) / n) * 0.1;
  }

  // 시작 전에 구조물을 자연스럽게 안착시켜 잠재운다. 수동 sleep()으로 시작하면 접촉 그래프가
  // 없어서, 받침이 순식간에 날아가도 위의 블록/깃발이 깨어나지 않고 공중에 떠 있게 된다.
  settle(maxSteps = 300) {
    const t0 = performance.now();
    let i = 0;
    for (; i < maxSteps; i++) {
      this.world.step(this.events);
      if (i > 30 && i % 10 === 0 && this.dynamic.every((b) => b.rb.isSleeping())) break;
    }
    this.events.drainCollisionEvents(() => {});
    this.events.drainContactForceEvents(() => {});
    this.fastCount = 0;
    for (const b of this.dynamic) {
      b.sleeping = false;
      this._read(b);
      this._read(b);
      this._interp(b, 1);
    }
    this.settleSteps = i;
    this.settleMs = performance.now() - t0;
  }

  awakeCount() {
    let k = 0;
    for (const b of this.dynamic) if (!b.sleeping) k++;
    return k;
  }

  dispose() {
    this.world.free();
    this.events.free();
  }
}
