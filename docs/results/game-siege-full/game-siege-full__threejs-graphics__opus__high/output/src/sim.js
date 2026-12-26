// 물리 시뮬레이션 코어 — three.js 의존성 없음 (Node에서 헤드리스 검증 가능)
import * as CANNON from 'cannon-es';

export const DT = 1 / 60;

// 재질: 밀도(kg/m³, 기획서 g/cm³ × 1000), dv = 한 스텝 충격량/질량 파괴 기준(m/s)
export const MAT = {
  wood:  { density: 600,  dv: 7.0,  score: 100, label: '나무' },
  stone: { density: 2400, dv: 11.0, score: 300, label: '돌' },
  glass: { density: 2500, dv: 3.0,  score: 150, label: '유리' },
};

export const STONE_TYPES = {
  normal: { r: 0.36, density: 2600, label: '보통 돌', key: '1' },
  bomb:   { r: 0.34, density: 2000, label: '폭발 돌', key: '2' },
  split:  { r: 0.36, density: 2200, label: '분열 돌', key: '3', childR: 0.25 },
};
export const STONE_ORDER = ['normal', 'bomb', 'split'];

export const EXPLOSION = { radius: 3.0, impulse: 4200, maxDv: 16 };
export const SETTLE = { linear: 0.05, angular: 0.12, time: 1.0, maxWait: 25 };
export const LAUNCH = { minPull: 0.25, maxPull: 3.0, vMin: 6, vMax: 22, maxYaw: 25, minElev: 15, maxElev: 70 };
// 발사 지점 — 투석기 팔이 정지 각도에 닿을 때 바구니 위치 (투석기 원점 기준)
export const LAUNCH_POINT = { up: 4.15, fwd: 0.5 };

const SLEEP_SPEED = 0.2;
const REST_DAMP = { lin: 0.3, ang: 0.5, k: 0.95, calmLin: 0.15, calmAng: 0.6, calmTime: 1.5 };
const SLEEP_TIME = 0.5;
const MAX_BODIES = 300;
const SOUND_DV = 1.2;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 각도(도)와 당긴 거리(m)로 발사 위치·속도를 계산 */
export function launchParams(yawDeg, elevDeg, pull) {
  const yaw = (yawDeg * Math.PI) / 180;
  const el = (elevDeg * Math.PI) / 180;
  const p = Math.min(LAUNCH.maxPull, Math.max(0, pull));
  const speed = LAUNCH.vMin + (LAUNCH.vMax - LAUNCH.vMin) * (p / LAUNCH.maxPull);
  const fx = Math.sin(yaw), fz = -Math.cos(yaw);
  const pos = { x: fx * LAUNCH_POINT.fwd, y: LAUNCH_POINT.up, z: fz * LAUNCH_POINT.fwd };
  const vel = { x: fx * Math.cos(el) * speed, y: Math.sin(el) * speed, z: fz * Math.cos(el) * speed };
  return { pos, vel, speed };
}

const _v = new CANNON.Vec3();

export class Sim {
  constructor() {
    this.listeners = {};
    this.world = null;
  }
  on(type, fn) { (this.listeners[type] ||= []).push(fn); }
  emit(type, data) {
    const l = this.listeners[type];
    if (l) for (const f of l) f(data);
  }

  load(stage, seed = 1) {
    this.rng = mulberry32(seed);
    const w = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });
    w.broadphase = new CANNON.SAPBroadphase(w);
    w.allowSleep = true;
    w.solver.iterations = 20;
    w.quatNormalizeFast = false;
    const cm = w.defaultContactMaterial;
    cm.friction = 0.6;
    cm.restitution = 0.05;
    cm.contactEquationStiffness = 1e8;
    cm.contactEquationRelaxation = 3;
    cm.frictionEquationStiffness = 1e8;
    cm.frictionEquationRelaxation = 3;
    this.world = w;

    this.stage = stage;
    this.entities = [];
    this.nextId = 1;
    this.time = 0;
    this.armed = false;
    this.blockScore = 0;
    this.broken = { wood: 0, stone: 0, glass: 0 };
    this.flags = [];
    this.flagsDown = 0;
    this.breakQueue = [];
    this.stillTime = 0;
    this.shot = null;
    this.grounds = [];
    this.bridge = null;
    this.flagFallY = stage.flagFallY ?? 0.3;
    this.soundBudget = 0;

    this.buildTerrain(stage.terrain);
    const extra = stage.build((def) => this.addBlock(def)) || {};
    if (extra.bridge) this.bridge = extra.bridge;
    for (const e of this.entities) {
      if (e.body.type === CANNON.Body.DYNAMIC) e.body.sleep();
    }
  }

  buildTerrain(t) {
    const addGround = (cx, cy, cz, hx, hy, hz, tag) => {
      const b = new CANNON.Body({ mass: 0, type: CANNON.Body.STATIC });
      b.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)));
      b.position.set(cx, cy, cz);
      b.isGround = true;
      b.groundTag = tag;
      this.world.addBody(b);
      this.grounds.push(b);
      return b;
    };
    if (t.type === 'canyon') {
      const { nearZ, farZ, floorY } = t;
      const nearLen = 60 - nearZ; // z: nearZ..60
      this.groundNear = addGround(0, -6, (nearZ + 60) / 2, 120, 6, nearLen / 2, 'near');
      const farLen = farZ + 140; // z: -140..farZ
      this.groundFar = addGround(0, -6, (farZ - 140) / 2, 120, 6, farLen / 2, 'far');
      addGround(0, floorY - 1, (nearZ + farZ) / 2, 120, 1, (nearZ - farZ) / 2 + 0.5, 'floor');
    } else {
      addGround(0, -5, -20, 150, 5, 150, 'plain');
    }
  }

  makeEntity(props) {
    const e = Object.assign({
      id: this.nextId++, alive: true, acc: 0, maxJ: 0, lastSound: -1,
      hitPoint: new CANNON.Vec3(), prevPos: new CANNON.Vec3(), prevQuat: new CANNON.Quaternion(),
      prevVel: new CANNON.Vec3(), prevAng: new CANNON.Vec3(), wasAwake: false, calm: 0,
      flag: false, flagDown: false, breakable: false, scorable: false, vmass: 0, constraints: [],
    }, props);
    e.body.ent = e;
    e.prevPos.copy(e.body.position);
    e.prevQuat.copy(e.body.quaternion);
    this.entities.push(e);
    return e;
  }

  addBlock(def) {
    const [w, h, d] = def.size;
    const mat = MAT[def.mat];
    const vol = w * h * d;
    const mass = vol * mat.density * (def.massScale || 1);
    const pinned = !!def.pinned;
    const b = new CANNON.Body({
      mass: pinned ? 0 : mass,
      type: pinned ? CANNON.Body.STATIC : CANNON.Body.DYNAMIC,
    });
    b.addShape(new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)));
    b.position.set(def.pos[0], def.pos[1], def.pos[2]);
    if (def.rotY) b.quaternion.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), def.rotY);
    if (def.quat) b.quaternion.set(def.quat[0], def.quat[1], def.quat[2], def.quat[3]);
    if (def.vel) b.velocity.set(def.vel[0], def.vel[1], def.vel[2]);
    if (def.angVel) b.angularVelocity.set(def.angVel[0], def.angVel[1], def.angVel[2]);
    b.allowSleep = true;
    b.sleepSpeedLimit = SLEEP_SPEED;
    b.sleepTimeLimit = SLEEP_TIME;
    b.linearDamping = 0.04;
    b.angularDamping = 0.1;
    this.world.addBody(b);
    const kind = def.kind || 'block';
    const e = this.makeEntity({
      kind, mat: def.mat, size: [w, h, d], body: b, mass, pinned,
      vmass: def.vmass || 0,
      breakable: def.breakable !== undefined ? def.breakable : kind !== 'frag',
      scorable: def.scorable !== undefined ? def.scorable : kind !== 'frag',
      dvLimit: def.dvLimit || mat.dv,
      flag: !!def.flag,
      radius: Math.sqrt(w * w + h * h + d * d) / 2,
      tag: def.tag,
    });
    if (e.flag) this.flags.push(e);
    this.emit('add', e);
    return e;
  }

  addProjectile(type, r, density, pos, vel) {
    const mass = (4 / 3) * Math.PI * r * r * r * density;
    const b = new CANNON.Body({ mass, type: CANNON.Body.DYNAMIC });
    b.addShape(new CANNON.Sphere(r));
    b.position.set(pos.x, pos.y, pos.z);
    b.velocity.set(vel.x, vel.y, vel.z);
    b.linearDamping = 0;
    b.angularDamping = 0.1;
    b.allowSleep = true;
    b.sleepSpeedLimit = SLEEP_SPEED;
    b.sleepTimeLimit = SLEEP_TIME;
    this.world.addBody(b);
    const e = this.makeEntity({ kind: 'proj', stone: type, mat: 'stone', r, body: b, mass, radius: r, impacted: false });
    this.emit('add', e);
    return e;
  }

  get aliveCount() {
    let n = 0;
    for (const e of this.entities) if (e.alive) n++;
    return n;
  }

  // ───────────────────────── 발사 · 능력 ─────────────────────────
  launch(type, yawDeg, elevDeg, pull) {
    const st = STONE_TYPES[type];
    const { pos, vel } = launchParams(yawDeg, elevDeg, pull);
    this.armed = true;
    const p = this.addProjectile(type, st.r, st.density, pos, vel);
    this.shot = { type, projs: [p], abilityUsed: false, firstImpact: false, t0: this.time, impactTime: 0 };
    this.stillTime = 0;
    this.emit('launch', { ent: p, type });
    return p;
  }

  canAbility() {
    const s = this.shot;
    if (!s || s.abilityUsed) return false;
    if (!s.projs.some((p) => p.alive)) return false;
    if (s.type === 'bomb') return !s.firstImpact || this.time - s.impactTime < 1.5;
    if (s.type === 'split') return !s.firstImpact;
    return false;
  }

  ability() {
    if (!this.canAbility()) return false;
    const s = this.shot;
    s.abilityUsed = true;
    const p = s.projs.find((q) => q.alive);
    if (s.type === 'bomb') {
      const pos = p.body.position.clone();
      this.removeEntity(p, 'detonate');
      this.explode(pos);
    } else if (s.type === 'split') {
      const pos = p.body.position.clone();
      const v = p.body.velocity.clone();
      this.removeEntity(p, 'split');
      const st = STONE_TYPES.split;
      const sp = Math.hypot(v.x, v.z) || 1;
      const sideX = -v.z / sp, sideZ = v.x / sp;
      const children = [];
      for (let i = -1; i <= 1; i++) {
        const a = (i * 9 * Math.PI) / 180;
        const ca = Math.cos(a), sa = Math.sin(a);
        const nv = { x: v.x * ca - v.z * sa, y: v.y + i * -0.6 + 0.4, z: v.x * sa + v.z * ca };
        const np = { x: pos.x + sideX * i * 0.62, y: pos.y + 0.05 * i, z: pos.z + sideZ * i * 0.62 };
        children.push(this.addProjectile('split', st.childR, st.density, np, nv));
      }
      s.projs = children;
      this.emit('split', { pos, children });
    }
    return true;
  }

  explode(pos) {
    this.emit('explode', { pos: { x: pos.x, y: pos.y, z: pos.z } });
    const R = EXPLOSION.radius;
    const list = this.entities.slice();
    for (const e of list) {
      if (!e.alive) continue;
      const b = e.body;
      const dx = b.position.x - pos.x, dy = b.position.y - pos.y, dz = b.position.z - pos.z;
      const dist = Math.hypot(dx, dy, dz);
      const d = Math.max(0, dist - e.radius * 0.5);
      if (d > R) continue;
      const f = 1 - d / R;
      const J = EXPLOSION.impulse * f;
      const inv = 1 / (dist || 1);
      const nx = dx * inv, ny = dy * inv + 0.35, nz = dz * inv;
      const nl = Math.hypot(nx, ny, nz) || 1;
      const m = e.vmass || e.mass || 1;
      const dv = Math.min(J / m, EXPLOSION.maxDv);
      if (this.armed && e.breakable && J / m > e.dvLimit) {
        this.breakEntity(e, { x: (nx / nl) * dv * 0.7, y: (ny / nl) * dv * 0.7, z: (nz / nl) * dv * 0.7 }, 'explosion');
        continue;
      }
      if (b.type === CANNON.Body.DYNAMIC) {
        b.wakeUp();
        b.velocity.x += (nx / nl) * dv;
        b.velocity.y += (ny / nl) * dv;
        b.velocity.z += (nz / nl) * dv;
        b.angularVelocity.x += (this.rng() - 0.5) * dv * 0.6;
        b.angularVelocity.z += (this.rng() - 0.5) * dv * 0.6;
      }
    }
    this.wakeNear(pos, R + 3);
  }

  // ───────────────────────── 파괴 ─────────────────────────
  queueBreak(e) {
    if (!e.queued) { e.queued = true; this.breakQueue.push(e); }
  }

  breakEntity(e, extraVel, cause = 'impact') {
    if (!e.alive) return;
    const b = e.body;
    const pos = b.position.clone();
    const quat = b.quaternion.clone();
    const vel = b.velocity.clone();
    const ang = b.angularVelocity.clone();
    const size = e.size.slice();
    this.removeEntity(e, 'break');
    if (e.scorable) {
      this.blockScore += MAT[e.mat].score;
      this.broken[e.mat]++;
    }
    const frags = [];
    const room = MAX_BODIES - this.aliveCount;
    if (e.mat !== 'glass' && room > 4) {
      // 가장 긴 축을 따라 자른다
      let axis = 0;
      if (size[1] > size[axis]) axis = 1;
      if (size[2] > size[axis]) axis = 2;
      const L = size[axis];
      let n = e.mat === 'wood' ? 2 + Math.floor(this.rng() * 3) : 2;
      while (n > 1 && L / n < 0.22) n--;
      n = Math.min(n, room - 2);
      if (n >= 2) {
        const ws = [];
        let sum = 0;
        for (let i = 0; i < n; i++) { const wv = 0.6 + this.rng() * 0.8; ws.push(wv); sum += wv; }
        let cursor = -L / 2;
        for (let i = 0; i < n; i++) {
          const len = (L * ws[i]) / sum;
          const center = cursor + len / 2;
          cursor += len;
          const fs = size.map((s) => s * 0.94);
          fs[axis] = len * 0.94;
          const local = new CANNON.Vec3(0, 0, 0);
          local[['x', 'y', 'z'][axis]] = center;
          const wp = quat.vmult(local);
          const r = wp.clone();
          wp.vadd(pos, wp);
          const spin = ang.cross(r);
          const ev = extraVel || { x: 0, y: 0, z: 0 };
          const kick = e.mat === 'wood' ? 1.6 : 0.8;
          const fv = [
            vel.x + spin.x + ev.x + (this.rng() - 0.5) * kick + r.x * 1.2,
            vel.y + spin.y + ev.y + this.rng() * kick * 0.8,
            vel.z + spin.z + ev.z + (this.rng() - 0.5) * kick + r.z * 1.2,
          ];
          const fe = this.addBlock({
            mat: e.mat, kind: 'frag', size: fs, pos: [wp.x, wp.y, wp.z],
            quat: [quat.x, quat.y, quat.z, quat.w], vel: fv,
            angVel: [ang.x + (this.rng() - 0.5) * 4, ang.y + (this.rng() - 0.5) * 4, ang.z + (this.rng() - 0.5) * 4],
          });
          fe.body.angularDamping = 0.3;
          fe.body.linearDamping = 0.08;
          fe.body.wakeUp();
          frags.push(fe);
        }
      }
    }
    this.emit('break', { ent: e, pos, quat, size, mat: e.mat, vel, frags, cause, extraVel });
    this.wakeNear(pos, e.radius + 2.0);
    if (e.flag) this.setFlagDown(e);
    if (this.bridge && (e.kind === 'plank' || e.kind === 'post')) this.updateBridge();
  }

  removeEntity(e, reason) {
    if (!e.alive) return;
    e.alive = false;
    for (const c of e.constraints) {
      this.world.removeConstraint(c);
      const other = c.bodyA === e.body ? c.bodyB : c.bodyA;
      if (other.ent) other.ent.constraints = other.ent.constraints.filter((x) => x !== c);
    }
    e.constraints = [];
    this.world.removeBody(e.body);
    this.emit('remove', { ent: e, reason });
    if (reason === 'lost' && e.flag) this.setFlagDown(e);
  }

  wakeNear(pos, r) {
    const r2 = r * r;
    for (const e of this.entities) {
      if (!e.alive || e.body.type !== CANNON.Body.DYNAMIC) continue;
      const p = e.body.position;
      const dx = p.x - pos.x, dy = p.y - pos.y, dz = p.z - pos.z;
      const rr = r + e.radius;
      if (dx * dx + dy * dy + dz * dz < Math.max(r2, rr * rr)) e.body.wakeUp();
    }
  }

  setFlagDown(e) {
    if (e.flagDown) return;
    e.flagDown = true;
    this.flagsDown++;
    this.emit('flag', { ent: e, down: this.flagsDown, total: this.flags.length });
  }

  minY(e) {
    const b = e.body;
    if (e.kind === 'proj') return b.position.y - e.r;
    const q = b.quaternion;
    const [hx, hy, hz] = [e.size[0] / 2, e.size[1] / 2, e.size[2] / 2];
    // 회전 행렬의 두 번째 행
    const r10 = 2 * (q.x * q.y + q.w * q.z);
    const r11 = 1 - 2 * (q.x * q.x + q.z * q.z);
    const r12 = 2 * (q.y * q.z - q.w * q.x);
    return b.position.y - (Math.abs(r10) * hx + Math.abs(r11) * hy + Math.abs(r12) * hz);
  }

  // ───────────────────────── 출렁다리 ─────────────────────────
  updateBridge() {
    const br = this.bridge;
    const nearOk = br.near.some((e) => e.alive);
    const farOk = br.far.some((e) => e.alive);
    const P = br.planks;
    let i = 0;
    while (i < P.length) {
      if (!P[i].alive || P[i].released) { i++; continue; }
      let j = i;
      while (j + 1 < P.length && P[j + 1].alive && !P[j + 1].released) j++;
      const atNear = i === 0 && nearOk;
      const atFar = j === P.length - 1 && farOk;
      if (!(atNear && atFar)) this.releaseRun(i, j, atNear, atFar);
      i = j + 1;
    }
  }

  releaseRun(i, j, atNear, atFar) {
    const br = this.bridge;
    const P = br.planks;
    for (let k = i; k <= j; k++) {
      const pe = P[k];
      const b = pe.body;
      pe.released = true;
      b.type = CANNON.Body.DYNAMIC;
      b.mass = pe.mass;
      b.updateMassProperties();
      b.linearDamping = 0.08;
      b.angularDamping = 0.55;
      b.velocity.set(0, 0, 0);
      b.angularVelocity.set(0, 0, 0);
      b.aabbNeedsUpdate = true;
      b.wakeUp();
      pe.vmass = 0;
    }
    const hinge = (ba, pa, bb, pb) => {
      const c = new CANNON.HingeConstraint(ba, bb, {
        pivotA: pa, axisA: new CANNON.Vec3(1, 0, 0),
        pivotB: pb, axisB: new CANNON.Vec3(1, 0, 0),
        collideConnected: false, maxForce: 1e7,
      });
      this.world.addConstraint(c);
      if (ba.ent) ba.ent.constraints.push(c);
      if (bb.ent) bb.ent.constraints.push(c);
      return c;
    };
    for (let k = i; k < j; k++) {
      const A = P[k], B = P[k + 1];
      const hl = A.size[2] / 2, hlb = B.size[2] / 2;
      const gap = (A.body.position.z - B.body.position.z - hl - hlb) / 2;
      hinge(A.body, new CANNON.Vec3(0, 0, -hl - gap), B.body, new CANNON.Vec3(0, 0, hlb + gap));
    }
    if (atNear) {
      const A = P[i];
      const g = this.groundNear;
      const wp = new CANNON.Vec3(0, A.body.position.y, br.nearZ);
      hinge(g, wp.vsub(g.position), A.body, new CANNON.Vec3(0, 0, br.nearZ - A.body.position.z));
    }
    if (atFar) {
      const A = P[j];
      const g = this.groundFar;
      const wp = new CANNON.Vec3(0, A.body.position.y, br.farZ);
      hinge(g, wp.vsub(g.position), A.body, new CANNON.Vec3(0, 0, br.farZ - A.body.position.z));
    }
    // 다리 위 모든 것을 깨운다
    for (const e of this.entities) {
      if (e.alive && e.body.type === CANNON.Body.DYNAMIC) {
        const z = e.body.position.z;
        if (z < br.nearZ + 2 && z > br.farZ - 2) e.body.wakeUp();
      }
    }
    this.emit('bridge', { from: i, to: j, atNear, atFar });
  }

  // ───────────────────────── 스텝 ─────────────────────────
  step() {
    const w = this.world;
    for (const e of this.entities) {
      if (!e.alive) continue;
      const b = e.body;
      e.prevPos.copy(b.position);
      e.prevQuat.copy(b.quaternion);
      e.prevVel.copy(b.velocity);
      e.prevAng.copy(b.angularVelocity);
      e.wasAwake = b.type === CANNON.Body.DYNAMIC && b.sleepState !== CANNON.Body.SLEEPING;
    }
    w.step(DT);
    this.time += DT;
    this.afterStep();
  }

  afterStep() {
    const w = this.world;
    const s = this.shot;
    for (const c of w.contacts) {
      const bi = c.bi, bj = c.bj;
      const ea = bi.ent, eb = bj.ent;
      const J = c.multiplier * DT;
      if (J > 0) {
        if (ea) {
          ea.acc += J;
          if (J > ea.maxJ) { ea.maxJ = J; bi.position.vadd(c.ri, ea.hitPoint); }
        }
        if (eb) {
          eb.acc += J;
          if (J > eb.maxJ) { eb.maxJ = J; bj.position.vadd(c.rj, eb.hitPoint); }
        }
      }
      if (ea && ea.flag && bj.isGround) this.setFlagDown(ea);
      if (eb && eb.flag && bi.isGround) this.setFlagDown(eb);
      if (s) {
        if (ea && ea.kind === 'proj' && !ea.impacted) this.projImpact(ea, bi.position);
        if (eb && eb.kind === 'proj' && !eb.impacted) this.projImpact(eb, bj.position);
      }
    }

    let sounds = 0;
    for (const e of this.entities) {
      if (!e.alive) continue;
      if (e.acc > 0) {
        // 충격 세기: 고정 블록은 받은 충격량/가상 질량, 움직이는 블록은 실제 속도 변화(중력 제외)
        // — 위에서 누르는 정하중은 상쇄되므로 무거운 바닥판을 받친 기둥이 저절로 부서지지 않는다.
        let dv;
        const b = e.body;
        if (b.type !== CANNON.Body.DYNAMIC || e.vmass) {
          dv = e.acc / (e.vmass || e.mass || 1);
        } else if (e.wasAwake) {
          const lx = b.velocity.x - e.prevVel.x, ly = b.velocity.y - e.prevVel.y + 9.82 * DT, lz = b.velocity.z - e.prevVel.z;
          const ax = b.angularVelocity.x - e.prevAng.x, ay = b.angularVelocity.y - e.prevAng.y, az = b.angularVelocity.z - e.prevAng.z;
          dv = Math.hypot(lx, ly, lz) + 0.5 * Math.hypot(ax, ay, az) * e.radius;
        } else {
          dv = 0;
        }
        if (dv > SOUND_DV && this.time - e.lastSound > 0.12 && sounds < 6) {
          e.lastSound = this.time;
          sounds++;
          this.emit('impact', { ent: e, dv, J: e.acc, point: { x: e.hitPoint.x, y: e.hitPoint.y, z: e.hitPoint.z } });
        }
        if (this.armed && e.breakable && dv > e.dvLimit) this.queueBreak(e);
        e.acc = 0;
        e.maxJ = 0;
      }
      if (e.flag && !e.flagDown && (e.body.sleepState !== CANNON.Body.SLEEPING) && this.minY(e) < this.flagFallY) this.setFlagDown(e);
      const p = e.body.position;
      if (p.y < -30 || Math.abs(p.x) > 140 || p.z > 60 || p.z < -140) this.removeEntity(e, 'lost');
    }

    let n = 0;
    while (this.breakQueue.length && n < 10) {
      const e = this.breakQueue.shift();
      e.queued = false;
      if (e.alive) { this.breakEntity(e, null, 'impact'); n++; }
    }

    // 정지 판정 + 저속 감쇠(느리게 기어가는 흔들림을 빨리 잠재운다)
    let moving = false;
    for (const e of this.entities) {
      if (!e.alive || e.body.type !== CANNON.Body.DYNAMIC) continue;
      const b = e.body;
      if (b.sleepState === CANNON.Body.SLEEPING) continue;
      const vl = b.velocity.length(), wl = b.angularVelocity.length();
      if (vl < REST_DAMP.lin && wl < REST_DAMP.ang) {
        b.velocity.scale(REST_DAMP.k, b.velocity);
        b.angularVelocity.scale(REST_DAMP.k, b.angularVelocity);
      }
      // 접촉 떨림(jitter) 방지: 느린 상태가 일정 시간 이어지면 강제로 잠재운다
      if (vl < REST_DAMP.calmLin && wl < REST_DAMP.calmAng) {
        e.calm += DT;
        if (e.calm > REST_DAMP.calmTime) {
          b.velocity.set(0, 0, 0);
          b.angularVelocity.set(0, 0, 0);
          b.sleep();
          e.calm = 0;
          continue;
        }
      } else e.calm = 0;
      if (b.velocity.length() > SETTLE.linear || b.angularVelocity.length() > SETTLE.angular) { moving = true; break; }
    }
    this.stillTime = moving ? 0 : this.stillTime + DT;
  }

  projImpact(p, pos) {
    p.impacted = true;
    p.body.linearDamping = 0.35;
    p.body.angularDamping = 0.6;
    const s = this.shot;
    if (s && !s.firstImpact && s.projs.includes(p)) {
      s.firstImpact = true;
      s.impactTime = this.time;
      this.emit('firstImpact', { ent: p, pos: { x: pos.x, y: pos.y, z: pos.z }, speed: p.body.velocity.length() });
    }
  }

  get settled() { return this.stillTime >= SETTLE.time; }

  forceSleep() {
    for (const e of this.entities) {
      if (e.alive && e.body.type === CANNON.Body.DYNAMIC) {
        e.body.velocity.set(0, 0, 0);
        e.body.angularVelocity.set(0, 0, 0);
        e.body.sleep();
      }
    }
    this.stillTime = SETTLE.time;
  }

  get allFlagsDown() { return this.flags.length > 0 && this.flagsDown >= this.flags.length; }
}
