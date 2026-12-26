// 물리 시뮬레이션 (Rapier). three.js 의존 없음 — Node에서도 해법 검증용으로 실행 가능
import RAPIER from '@dimforge/rapier3d-compat';

export const DT = 1 / 60;

// 재질: 밀도는 기획서 값 그대로.
// strength = 부서지는 데 필요한 "질량당 충격량"(= 한 스텝에 받은 충격량 / 블록 질량, 단위 m/s)
// → 실제 판정 기준 충격량 = strength × 블록 질량 (N·s)
export const MATERIALS = {
  wood:  { name: '나무', density: 0.6, strength: 4.0,  points: 100, friction: 0.7, restitution: 0.05 },
  stone: { name: '돌',   density: 2.4, strength: 10.5, points: 300, friction: 0.75, restitution: 0.02 },
  glass: { name: '유리', density: 2.5, strength: 1.6,  points: 150, friction: 0.4, restitution: 0.1 },
};

export const STONES = {
  normal:    { name: '보통 돌', radius: 0.36, density: 3.4 },
  explosive: { name: '폭발 돌', radius: 0.34, density: 2.2 },
  split:     { name: '분열 돌', radius: 0.33, density: 3.0 },
};
export const STONE_ORDER = ['normal', 'explosive', 'split'];

export const EXPLOSION_RADIUS = 3;
export const MAX_BODIES = 300;
export const SETTLE_SPEED = 0.05;   // m/s
export const SETTLE_TIME = 1.0;     // s
export const LAUNCH_LOCAL = { x: 0, y: 4.4, z: -0.45 }; // 투석기 기준 발사 지점
export const MAX_PULL = 3;

let initPromise = null;
export function initPhysics() {
  return (initPromise ||= RAPIER.init());
}

// 끈 거리(0~3m) → 발사 속도
export function pullToSpeed(pull) {
  return 5 + (Math.min(MAX_PULL, Math.max(0, pull)) / MAX_PULL) * 15; // 5 ~ 20 m/s
}

export function launchVector(yawDeg, elevDeg, pull) {
  const yaw = (yawDeg * Math.PI) / 180;
  const el = (elevDeg * Math.PI) / 180;
  const s = pullToSpeed(pull);
  // 앞 = -z, yaw 양수 = 왼쪽(-x)
  return {
    x: -Math.sin(yaw) * Math.cos(el) * s,
    y: Math.sin(el) * s,
    z: -Math.cos(yaw) * Math.cos(el) * s,
  };
}

export function launchOrigin(catapult, yawDeg) {
  const yaw = (yawDeg * Math.PI) / 180;
  const lx = LAUNCH_LOCAL.x, lz = LAUNCH_LOCAL.z;
  return {
    x: catapult.x + lx * Math.cos(yaw) + lz * Math.sin(yaw),
    y: catapult.y + LAUNCH_LOCAL.y,
    z: catapult.z - lx * Math.sin(yaw) + lz * Math.cos(yaw),
  };
}

// ---------- 작은 수학 도구 ----------
function quatFromYaw(a) { return { x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) }; }
export function rotateVec(q, v) {
  const { x, y, z, w } = q;
  const ix = w * v.x + y * v.z - z * v.y;
  const iy = w * v.y + z * v.x - x * v.z;
  const iz = w * v.z + x * v.y - y * v.x;
  const iw = -x * v.x - y * v.y - z * v.z;
  return {
    x: ix * w + iw * -x + iy * -z - iz * -y,
    y: iy * w + iw * -y + iz * -x - ix * -z,
    z: iz * w + iw * -z + ix * -y - iy * -x,
  };
}
const len3 = (v) => Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);

// 재질별 파괴 기준 충격량 (N·s) = 강도 × 질량 + 하중 여유분
export const IMPULSE_FLOOR = 0.2;
export function breakThreshold(ent) {
  return MATERIALS[ent.mat].strength * (ent.strengthMul || 1) * ent.mass + IMPULSE_FLOOR;
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Sim {
  constructor(stage, seed = 1234) {
    this.stage = stage;
    this.rng = mulberry32(seed + stage.id * 7919);
    this.listeners = {};
    this.entities = new Map();
    this.byCollider = new Map();
    this.groundHandles = new Set();
    this.nextId = 1;
    this.time = 0;
    this.score = 0;
    this.armed = false;          // 첫 발사 전에는 부서지지 않음
    this.phase = 'ready';        // ready | active
    this.activeTime = 0;
    this.quietTime = 0;
    this.shotImpacted = false;
    this.breakQueue = new Set();
    this.flagQueue = new Set();
    this.links = [];
    this.stones = { ...stage.stones };
    this.flags = [];
    this.brokenCount = { wood: 0, stone: 0, glass: 0 };
    this.currentProjectiles = [];
    this.stepCount = 0;
    this.pairImpulse = new Map();

    const world = new RAPIER.World({ x: 0, y: -9.82, z: 0 });
    world.timestep = DT;
    world.numSolverIterations = 8;
    this.world = world;
    this.events = new RAPIER.EventQueue(true);

    this._buildTerrain();
    this._buildBlocks();
    if (stage.bridge) this._buildBridge();
  }

  dispose() {
    try { this.world.free(); this.events.free(); } catch (e) { /* noop */ }
  }

  on(name, fn) { (this.listeners[name] ||= []).push(fn); }
  emit(name, data) { const l = this.listeners[name]; if (l) for (const fn of l) fn(data); }

  // ---------- 지형 ----------
  _addStatic(hx, hy, hz, x, y, z) {
    const body = this.world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x, y, z));
    const col = this.world.createCollider(
      RAPIER.ColliderDesc.cuboid(hx, hy, hz).setFriction(0.8).setRestitution(0.05)
        .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS), body);
    this.groundHandles.add(col.handle);
    return body;
  }

  _buildTerrain() {
    const t = this.stage.terrain;
    if (t.type === 'plain') {
      this._addStatic(200, 1, 200, 0, -1, 0);
    } else if (t.type === 'canyon') {
      const { nearEdge, farEdge, floorY } = t;
      const depth = -floorY + 2;
      const nearLen = 60 - nearEdge;
      this.nearCliff = this._addStatic(200, depth / 2, nearLen / 2, 0, -depth / 2, nearEdge + nearLen / 2);
      const farLen = 80;
      this.farCliff = this._addStatic(200, depth / 2, farLen / 2, 0, -depth / 2, farEdge - farLen / 2);
      this._addStatic(200, 1, 200, 0, floorY - 1, 0);
    }
  }

  // ---------- 엔티티 ----------
  _createBody(mat, size, pos, quat, opts = {}) {
    const [w, h, d] = size;
    const desc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(pos[0], pos[1], pos[2])
      .setRotation(quat || { x: 0, y: 0, z: 0, w: 1 })
      .setLinearDamping(opts.linearDamping ?? 0.05)
      .setAngularDamping(opts.angularDamping ?? 0.15)
      .setSleeping(!!opts.sleeping);
    const body = this.world.createRigidBody(desc);
    const M = MATERIALS[mat];
    const cd = RAPIER.ColliderDesc.cuboid(w / 2, h / 2, d / 2)
      .setDensity(M.density).setFriction(M.friction).setRestitution(M.restitution)
      .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS | RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS)
      .setContactForceEventThreshold(opts.forceThreshold ?? 2);
    if (opts.groups !== undefined) cd.setCollisionGroups(opts.groups);
    const col = this.world.createCollider(cd, body);
    return { body, col };
  }

  _addEntity(ent) {
    ent.id = this.nextId++;
    ent.quiet = 0;
    ent.mass = ent.body.mass();
    this.entities.set(ent.id, ent);
    this.byCollider.set(ent.col.handle, ent);
    this.emit('add', ent);
    return ent;
  }

  _removeEntity(ent, reason) {
    if (!this.entities.has(ent.id)) return;
    this.entities.delete(ent.id);
    this.byCollider.delete(ent.col.handle);
    if (ent.links) {
      for (const l of ent.links) {
        if (l.alive) { l.alive = false; this.emit('linkRemove', l); }
      }
    }
    this.world.removeRigidBody(ent.body);
    this.emit('remove', { ent, reason });
  }

  _buildBlocks() {
    for (const def of this.stage.blocks) {
      const q = quatFromYaw(def.rotY || 0);
      const { body, col } = this._createBody(def.mat, def.size, def.pos, q, { sleeping: true });
      const ent = this._addEntity({
        kind: 'block', mat: def.mat, size: def.size.slice(), body, col,
        breakable: true, flag: -1, points: MATERIALS[def.mat].points, cable: def.cable,
      });
      if (def.flag) {
        ent.flag = this.flags.length;
        this.flags.push({ index: ent.flag, entId: ent.id, down: false });
      }
    }
  }

  _buildBridge() {
    const br = this.stage.bridge;
    const n = br.planks;
    const span = br.zStart - br.zEnd;
    const len = span / n;
    const pl = len - 0.04;
    const planks = [];
    // 판자끼리는 서로 부딪치지 않음 (그룹 2, 필터 = 1)
    const groups = (0x0002 << 16) | 0x0001;
    for (let i = 0; i < n; i++) {
      const zc = br.zStart - len * (i + 0.5);
      const { body, col } = this._createBody('wood', [br.width, br.thick, pl], [0, -br.thick / 2, zc], null,
        { linearDamping: 0.9, angularDamping: 1.2, sleeping: true, groups });
      const ent = this._addEntity({
        kind: 'plank', mat: 'wood', size: [br.width, br.thick, pl], body, col,
        breakable: true, flag: -1, points: MATERIALS.wood.points, links: [], strengthMul: br.plankStrength || 1,
      });
      planks.push(ent);
    }
    const xs = [-br.width / 2 + 0.2, br.width / 2 - 0.2];
    const half = pl / 2 + 0.02;
    for (let i = 0; i < n - 1; i++) {
      const a = planks[i], b = planks[i + 1];
      for (const x of xs) this._addLink(a, { x, y: 0, z: -half }, b, { x, y: 0, z: half }, null);
    }
    const ends = [
      { ent: planks[0], lz: half, cliff: this.nearCliff },
      { ent: planks[n - 1], lz: -half, cliff: this.farCliff },
    ];
    // 양 끝은 절벽 가장자리에 얹혀만 있음 (기본값). anchorEnds=true면 절벽에 고정
    for (const e of br.anchorEnds ? ends : []) {
      for (const x of xs) {
        const p = e.ent.body.translation();
        const c = e.cliff.translation();
        this._addLink(e.ent, { x, y: 0, z: e.lz }, null, { x: x - c.x, y: p.y - c.y, z: p.z + e.lz - c.z }, e.cliff);
      }
    }
    this.planks = planks;

    // 현수 케이블: 양쪽(L/R) 탑 기둥 사이에 걸린 케이블에서 판자 끝으로 매단 줄(로프)
    this.cables = {};
    for (const side of ['L', 'R']) {
      const towers = [...this.entities.values()].filter((e) => e.cable === side);
      if (towers.length < 2) continue;
      towers.sort((a, b) => b.body.translation().z - a.body.translation().z);
      const tops = towers.map((t) => {
        const p = t.body.translation();
        return { x: p.x, y: p.y + t.size[1] / 2 - 0.15, z: p.z };
      });
      const cable = { side, alive: true, towers, tops, hangers: [], towerStart: towers.map((t) => ({ ...t.body.translation() })) };
      const xEnd = (side === 'L' ? -1 : 1) * (br.width / 2 - 0.1);
      const c = this.nearCliff.translation();
      for (const pk of planks) for (const zl of [-pl * 0.36, pl * 0.36]) {
        const pp = pk.body.translation();
        const zz = pp.z + zl;
        const u = (tops[0].z - zz) / (tops[0].z - tops[1].z);
        const yTop = tops[0].y + (tops[1].y - tops[0].y) * u - (br.cableSag || 2.4) * 4 * u * (1 - u);
        const top = { x: xEnd, y: yTop, z: zz };
        const bottomLocal = { x: xEnd, y: br.thick / 2, z: zl };
        const length = yTop - (pp.y + br.thick / 2);
        const data = RAPIER.JointData.rope(length, bottomLocal, { x: top.x - c.x, y: top.y - c.y, z: top.z - c.z });
        const joint = this.world.createImpulseJoint(data, pk.body, this.nearCliff, true);
        joint.setContactsEnabled(false);
        const link = { id: this.links.length, kind: 'hanger', side, a: pk, b: null, anchorA: bottomLocal,
          anchorB: { x: top.x - c.x, y: top.y - c.y, z: top.z - c.z }, fixedBody: this.nearCliff, joint, alive: true, top, cable };
        this.links.push(link);
        pk.links.push(link);
        cable.hangers.push(link);
        this.emit('linkAdd', link);
      }
      this.cables[side] = cable;
      for (const t of towers) t.tower = cable;
    }
  }

  _snapCable(cable) {
    if (!cable.alive) return;
    cable.alive = false;
    for (const h of cable.hangers) this._cutLink(h);
    // 한쪽 케이블이 끊기면 매달린 판자들의 흔들림을 빨리 가라앉힘 (밧줄 마찰)
    for (const pk of this.planks) if (this.entities.has(pk.id)) { pk.body.setLinearDamping(1.2); pk.body.setAngularDamping(1.8); }
    this.emit('cableSnap', { cable });
    this._wakeAll();
  }

  _checkCables() {
    if (!this.cables) return;
    for (const cable of Object.values(this.cables)) {
      if (!cable.alive) continue;
      for (let i = 0; i < cable.towers.length; i++) {
        const t = cable.towers[i];
        if (!this.entities.has(t.id)) { this._snapCable(cable); break; }
        const p = t.body.translation();
        const s = cable.towerStart[i];
        const r = t.body.rotation();
        const tilt = 2 * Math.acos(Math.min(1, Math.sqrt(r.w * r.w + r.y * r.y)));
        if (Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z) > 0.4 || tilt > 0.3) { this._snapCable(cable); break; }
      }
    }
  }

  _addLink(a, anchorA, b, anchorB, fixedBody) {
    const data = RAPIER.JointData.spherical(anchorA, anchorB);
    const joint = this.world.createImpulseJoint(data, a.body, b ? b.body : fixedBody, true);
    joint.setContactsEnabled(false);
    const link = { id: this.links.length, kind: fixedBody ? 'anchor' : 'chain', a, b, anchorA, anchorB, fixedBody, joint, alive: true };
    this.links.push(link);
    a.links.push(link);
    if (b) b.links.push(link);
    this.emit('linkAdd', link);
    return link;
  }

  _cutLink(link) {
    if (!link.alive) return;
    link.alive = false;
    this.world.removeImpulseJoint(link.joint, true);
    this.emit('linkRemove', link);
    this._wakeAll();
  }

  linkEnds(link) {
    const pa = this._worldPoint(link.a.body, link.anchorA);
    const ob = link.b ? link.b.body : link.fixedBody;
    const pb = this._worldPoint(ob, link.anchorB);
    return [pa, pb];
  }

  _worldPoint(body, local) {
    const t = body.translation();
    const r = rotateVec(body.rotation(), local);
    return { x: t.x + r.x, y: t.y + r.y, z: t.z + r.z };
  }

  _wakeAll() { for (const ent of this.entities.values()) { ent.body.wakeUp(); ent.quiet = 0; } }

  wakeNear(p, r) {
    const r2 = r * r;
    for (const ent of this.entities.values()) {
      const t = ent.body.translation();
      const dx = t.x - p.x, dz = t.z - p.z;
      if (dx * dx + dz * dz < r2) { ent.body.wakeUp(); ent.quiet = 0; }
    }
  }

  bodyCount() { return this.entities.size; }

  // ---------- 이벤트 처리 ----------
  _handleEvents() {
    const step = this.stepCount;
    const pj = this.pairImpulse;
    this.events.drainContactForceEvents((ev) => {
      const h1 = ev.collider1(), h2 = ev.collider2();
      const J = ev.totalForceMagnitude() * DT;   // 이번 스텝 동안 받은 충격량 (N·s)
      const key = h1 < h2 ? h1 + ':' + h2 : h2 + ':' + h1;
      const prev = pj.get(key);
      // 직전 스텝에도 닿아 있던 쌍이면 "계속 받치고 있는 무게"만큼은 빼고 충격으로 봄
      const base = prev && prev.step === step - 1 ? prev.J : 0;
      pj.set(key, { J, step });
      const dJ = J - base;
      if (!this.armed || dJ <= 0) return;
      const e1 = this.byCollider.get(h1), e2 = this.byCollider.get(h2);
      for (const ent of [e1, e2]) {
        if (!ent || !ent.breakable) continue;
        if (dJ > breakThreshold(ent)) this.breakQueue.add(ent);
      }
    });
    if (step % 120 === 0) for (const [k, v] of pj) if (v.step < step - 2) pj.delete(k);
    this.events.drainCollisionEvents((h1, h2, started) => {
      if (!started) return;
      const e1 = this.byCollider.get(h1), e2 = this.byCollider.get(h2);
      const g1 = this.groundHandles.has(h1), g2 = this.groundHandles.has(h2);
      if ((!e1 && !g1) || (!e2 && !g2)) return;
      // 깃발 블록이 땅에 닿음
      if (e1 && e1.flag >= 0 && g2) this.flagQueue.add(e1.flag);
      if (e2 && e2.flag >= 0 && g1) this.flagQueue.add(e2.flag);
      // 돌의 첫 충돌
      for (const [p, o, og] of [[e1, e2, g2], [e2, e1, g1]]) {
        if (!p || p.kind !== 'projectile') continue;
        if (!p.impacted) {
          p.impacted = true;
          p.body.setLinearDamping(1.0);
          p.body.setAngularDamping(1.6);
        }
        if (!this.shotImpacted && o && o.kind !== 'projectile') {
          this.shotImpacted = true;
          this.emit('firstImpact', { pos: p.body.translation(), ent: o });
        }
      }
      // 소리용 충돌 세기 (직전 속도 차)
      const va = e1 ? e1.prevVel || { x: 0, y: 0, z: 0 } : { x: 0, y: 0, z: 0 };
      const vb = e2 ? e2.prevVel || { x: 0, y: 0, z: 0 } : { x: 0, y: 0, z: 0 };
      const vrel = len3({ x: va.x - vb.x, y: va.y - vb.y, z: va.z - vb.z });
      if (vrel > 0.8) {
        const src = e1 || e2;
        const ma = e1 ? e1.mass : Infinity, mb = e2 ? e2.mass : Infinity;
        const mEff = ma === Infinity ? mb : mb === Infinity ? ma : (ma * mb) / (ma + mb);
        const matOf = (e, g) => (g ? 'ground' : e.kind === 'projectile' ? 'proj' : e.mat);
        this.emit('impact', {
          mat: matOf(e1, g1), otherMat: matOf(e2, g2), vrel, J: vrel * mEff,
          pos: src.body.translation(),
          proj: (e1 && e1.kind === 'projectile') || (e2 && e2.kind === 'projectile'),
        });
      }
    });
  }

  // ---------- 발사 ----------
  canFire(type) { return this.phase === 'ready' && (this.stones[type] || 0) > 0; }

  fire(type, yawDeg, elevDeg, pull) {
    if (!this.canFire(type)) return null;
    this.stones[type]--;
    this.armed = true;
    const origin = launchOrigin(this.stage.catapult, yawDeg);
    const v = launchVector(yawDeg, elevDeg, pull);
    const p = this._spawnProjectile(type, STONES[type].radius, origin, v);
    this.currentProjectiles = [p];
    this.phase = 'active';
    this.activeTime = 0;
    this.quietTime = 0;
    this.shotImpacted = false;
    this.emit('fire', { ent: p, type, origin, v });
    return p;
  }

  _spawnProjectile(type, radius, pos, vel) {
    const st = STONES[type];
    const body = this.world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic().setTranslation(pos.x, pos.y, pos.z)
        .setLinvel(vel.x, vel.y, vel.z).setLinearDamping(0).setAngularDamping(0.05).setCcdEnabled(true));
    const col = this.world.createCollider(
      RAPIER.ColliderDesc.ball(radius).setDensity(st.density).setFriction(0.7).setRestitution(0.15)
        .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS), body);
    return this._addEntity({
      kind: 'projectile', stoneType: type, radius, body, col, breakable: false, flag: -1,
      abilityUsed: type === 'normal', impacted: false, mat: null,
    });
  }

  // 비행 중 클릭: 특수 능력
  activateAbility() {
    if (this.phase !== 'active') return false;
    for (const p of this.currentProjectiles) {
      if (!this.entities.has(p.id) || p.abilityUsed) continue;
      if (p.stoneType === 'explosive') {
        p.abilityUsed = true;
        const t = p.body.translation();
        const pos = { x: t.x, y: t.y, z: t.z };
        this._removeEntity(p, 'explode');
        this.explode(pos);
        return true;
      }
      if (p.stoneType === 'split' && !p.impacted) {
        p.abilityUsed = true;
        const t = p.body.translation();
        const pos = { x: t.x, y: t.y, z: t.z };
        const v = p.body.linvel();
        this._removeEntity(p, 'split');
        const sp = Math.hypot(v.x, v.z) || 1;
        const side = { x: -v.z / sp, z: v.x / sp };
        const kids = [];
        const r = 0.25;
        for (let i = -1; i <= 1; i++) {
          const ang = i * 0.12;
          const c = Math.cos(ang), s = Math.sin(ang);
          const nv = { x: v.x * c - v.z * s, y: v.y + (i === 0 ? 0.8 : -0.4), z: v.x * s + v.z * c };
          const np = { x: pos.x + side.x * i * 0.6, y: pos.y + (i === 0 ? 0.3 : 0), z: pos.z + side.z * i * 0.6 };
          const kid = this._spawnProjectile('split', r, np, nv);
          kid.abilityUsed = true;
          kid.child = true;
          kids.push(kid);
        }
        this.currentProjectiles = kids;
        this.emit('split', { pos, kids });
        return true;
      }
    }
    return false;
  }

  explode(pos) {
    const R = EXPLOSION_RADIUS;
    this.emit('explode', { pos, radius: R });
    for (const ent of [...this.entities.values()]) {
      const b = ent.body;
      const t = b.translation();
      const dx = t.x - pos.x, dy = t.y - pos.y, dz = t.z - pos.z;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;
      const ext = ent.size ? Math.max(...ent.size) * 0.4 : (ent.radius || 0.3);
      const dSurf = Math.max(0, d - ext);
      if (dSurf > R) continue;
      const f = 1 - dSurf / R;
      const J = 8 * f;                       // 폭발 충격량 (N·s)
      const dv = Math.min(J / ent.mass, 16 * f);
      const nx = dx / d, ny = dy / d + 0.45, nz = dz / d;
      const nl = Math.hypot(nx, ny, nz);
      b.wakeUp();
      const v = b.linvel();
      b.setLinvel({ x: v.x + (nx / nl) * dv, y: v.y + (ny / nl) * dv, z: v.z + (nz / nl) * dv }, true);
      const w = b.angvel();
      b.setAngvel({ x: w.x + (this.rng() - 0.5) * dv * 1.5, y: w.y, z: w.z + (this.rng() - 0.5) * dv * 1.5 }, true);
      if (ent.breakable && J > breakThreshold(ent)) this.breakQueue.add(ent);
    }
    // 폭발 근처의 다리 연결을 끊음
    for (const l of this.links) {
      if (!l.alive) continue;
      const [pa] = this.linkEnds(l);
      const d = Math.hypot(pa.x - pos.x, pa.y - pos.y, pa.z - pos.z);
      if (d < R * 0.75) this._cutLink(l);
    }
    this.wakeNear(pos, R * 2.5);
  }

  // ---------- 부서짐 ----------
  _processBreaks() {
    if (!this.breakQueue.size) return;
    const list = [...this.breakQueue];
    this.breakQueue.clear();
    for (const ent of list) if (this.entities.has(ent.id)) this._breakEntity(ent);
  }

  _breakEntity(ent) {
    const b = ent.body;
    const tp = b.translation();
    const pos = { x: tp.x, y: tp.y, z: tp.z };
    const lv = b.linvel();
    const vel = { x: lv.x, y: lv.y, z: lv.z };
    const rq = b.rotation();
    const quat = { x: rq.x, y: rq.y, z: rq.z, w: rq.w };
    const mat = ent.mat;
    this._removeEntity(ent, 'break');
    if (ent.kind === 'block' || ent.kind === 'plank') {
      this.score += ent.points;
      this.brokenCount[mat]++;
    }
    if (ent.flag >= 0) this.flagQueue.add(ent.flag);

    const room = MAX_BODIES - this.entities.size;
    const frags = [];
    const [w, h, d] = ent.size;
    if (mat === 'wood' || mat === 'stone') {
      let n = mat === 'wood' ? 2 + Math.floor(this.rng() * 3) : 2;
      const dims = [w, h, d];
      const axis = dims.indexOf(Math.max(...dims));
      if (dims[axis] < 0.5) n = Math.min(n, 2);
      n = Math.min(n, Math.max(0, room));
      for (let i = 0; i < n; i++) {
        const sz = dims.slice();
        sz[axis] = (dims[axis] / n) * 0.94;
        for (let k = 0; k < 3; k++) if (k !== axis) sz[k] = dims[k] * (0.72 + this.rng() * 0.2);
        const off = { x: 0, y: 0, z: 0 };
        off['xyz'[axis]] = -dims[axis] / 2 + (dims[axis] / n) * (i + 0.5);
        const wo = rotateVec(quat, off);
        const { body, col } = this._createBody(mat, sz, [pos.x + wo.x, pos.y + wo.y, pos.z + wo.z], quat,
          { linearDamping: 0.15, angularDamping: 0.4, forceThreshold: 1e9 });
        const spread = 1.8;
        body.setLinvel({
          x: vel.x * 0.8 + wo.x * spread + (this.rng() - 0.5) * 1.5,
          y: vel.y * 0.8 + Math.abs(wo.y) * spread + this.rng() * 1.5,
          z: vel.z * 0.8 + wo.z * spread + (this.rng() - 0.5) * 1.5,
        }, true);
        body.setAngvel({ x: (this.rng() - 0.5) * 6, y: (this.rng() - 0.5) * 6, z: (this.rng() - 0.5) * 6 }, true);
        frags.push(this._addEntity({ kind: 'fragment', mat, size: sz, body, col, breakable: false, flag: -1, points: 0, born: this.time }));
      }
    } else if (mat === 'glass') {
      const n = Math.min(5, Math.max(0, room - 4));
      for (let i = 0; i < n; i++) {
        const s = 0.12 + this.rng() * 0.16;
        const sz = [s * (0.6 + this.rng()), s * (0.6 + this.rng()), s * 0.5];
        const lo = { x: (this.rng() - 0.5) * w * 0.8, y: (this.rng() - 0.5) * h * 0.8, z: (this.rng() - 0.5) * d * 0.8 };
        const wo = rotateVec(quat, lo);
        const { body, col } = this._createBody('glass', sz, [pos.x + wo.x, pos.y + wo.y, pos.z + wo.z], quat,
          { linearDamping: 0.2, angularDamping: 0.4, forceThreshold: 1e9 });
        body.setLinvel({ x: vel.x * 0.6 + wo.x * 4 + (this.rng() - 0.5) * 3, y: vel.y * 0.6 + this.rng() * 3, z: vel.z * 0.6 + wo.z * 4 + (this.rng() - 0.5) * 3 }, true);
        body.setAngvel({ x: (this.rng() - 0.5) * 10, y: (this.rng() - 0.5) * 10, z: (this.rng() - 0.5) * 10 }, true);
        frags.push(this._addEntity({ kind: 'shard', mat, size: sz, body, col, breakable: false, flag: -1, points: 0, born: this.time, life: 2.5 + this.rng() * 1.5 }));
      }
    }
    this.emit('break', { ent, pos, vel, quat, mat, size: ent.size, frags });
    if (this.stage.bridge) this._wakeAll(); else this.wakeNear(pos, 6);
  }

  _processFlags() {
    if (!this.flagQueue.size) return;
    for (const idx of this.flagQueue) {
      const f = this.flags[idx];
      if (!f || f.down) continue;
      f.down = true;
      const ent = this.entities.get(f.entId);
      this.emit('flagDown', { index: idx, ent, pos: ent ? ent.body.translation() : null });
    }
    this.flagQueue.clear();
  }

  flagsRemaining() { return this.flags.filter((f) => !f.down).length; }
  stonesRemaining() { return Object.values(this.stones).reduce((a, b) => a + b, 0); }

  // ---------- 고정 간격 한 스텝 ----------
  step() {
    // 소리 세기 계산용 직전 속도
    for (const ent of this.entities.values()) {
      if (ent.body.isSleeping()) { ent.prevVel = null; continue; }
      const v = ent.body.linvel();
      ent.prevVel = { x: v.x, y: v.y, z: v.z };
    }
    this.world.step(this.events);
    this.time += DT;
    this.stepCount++;
    this._handleEvents();
    this._processBreaks();

    this._checkCables();
    // 다리 연결: 너무 벌어지면 끊어짐
    for (const l of this.links) {
      if (!l.alive || l.kind === 'hanger') continue;
      const [pa, pb] = this.linkEnds(l);
      if (Math.hypot(pa.x - pb.x, pa.y - pb.y, pa.z - pb.z) > 0.3) this._cutLink(l);
    }

    // 수명/범위 밖 정리 + 정지 판정 + 잠재우기
    let moving = false;
    const lim = SETTLE_SPEED;
    for (const ent of [...this.entities.values()]) {
      const b = ent.body;
      const p = b.translation();
      if (ent.life !== undefined && this.time - ent.born > ent.life) { this._removeEntity(ent, 'fade'); continue; }
      if (p.y < -40 || Math.abs(p.x) > 150 || p.z > 80 || p.z < -180) {
        if (ent.flag >= 0) this.flagQueue.add(ent.flag);
        this._removeEntity(ent, 'out');
        continue;
      }
      if (ent.flag >= 0 && p.y < -3) this.flagQueue.add(ent.flag);
      if (b.isSleeping()) { ent.quiet = SETTLE_TIME; continue; }
      const v = b.linvel(), w = b.angvel();
      const sp = len3(v), ws = len3(w);
      if (sp < lim && ws < 0.25) {
        ent.quiet += DT;
        if (ent.quiet >= SETTLE_TIME) b.sleep();   // 1초 동안 멈춰 있던 물체는 잠재움
      } else {
        ent.quiet = 0;
        moving = true;
      }
    }
    this._processFlags();

    if (this.phase === 'active') {
      this.activeTime += DT;
      // 안전장치: 아주 오래(16초+) 미세하게 떨리는 물체는 강제로 재움
      if (moving && this.activeTime > 16) {
        for (const ent of this.entities.values()) {
          const sp = len3(ent.body.linvel());
          if (!ent.body.isSleeping() && (sp < 0.5 || this.activeTime > 24)) ent.body.sleep();
        }
      }
      if (moving) this.quietTime = 0; else this.quietTime += DT;
      if (this.quietTime >= SETTLE_TIME && this.activeTime > 0.5 && this.breakQueue.size === 0) {
        this.phase = 'ready';
        this.currentProjectiles = [];
        this.emit('settled', { flagsRemaining: this.flagsRemaining(), stones: this.stonesRemaining() });
      }
    }
  }

  result() {
    const cleared = this.flagsRemaining() === 0;
    const left = this.stonesRemaining();
    const bonus = cleared ? left * 1000 : 0;
    const total = this.score + bonus;
    let stars = 0;
    if (cleared) {
      stars = 1;
      if (total >= this.stage.stars[1]) stars = 2;
      if (total >= this.stage.stars[2]) stars = 3;
    }
    return { cleared, blockScore: this.score, bonus, left, total, stars };
  }
}
