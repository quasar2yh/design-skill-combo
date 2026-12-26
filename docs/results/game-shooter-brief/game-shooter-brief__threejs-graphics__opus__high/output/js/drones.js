import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CONFIG } from './config.js';

// ---------------------------------------------------------------------------
// 드론 종류. 모델은 프리미티브를 조립한 하드서피스 어셈블리이며, 종류마다
// [금속 / 도색 / 발광 / 회전날개] 4개의 InstancedMesh로 그려 드론 수와 무관하게 드로우콜이 고정된다.
// ---------------------------------------------------------------------------
export const DRONE_TYPES = {
  scout: { name: '정찰 드론', hp: 1, speed: 7.4, agility: 4.5, radius: 0.78, size: 1.35, score: 100, max: 170, empGain: 3, contact: { player: 8, core: 4 }, paint: [0.82, 0.16, 0.1], glow: [5, 0.5, 0.25], hover: 0.12 },
  gunner: { name: '사격 드론', hp: 3, speed: 4.6, agility: 3, radius: 1.05, size: 1.3, score: 250, max: 90, empGain: 5, fire: { interval: 2.3, speed: 12.5, dmg: 8, range: 16 }, paint: [0.92, 0.48, 0.08], glow: [4.5, 1.1, 0.2], hover: 0.1 },
  bomber: { name: '자폭 드론', hp: 2, speed: 6.2, agility: 3.5, radius: 0.95, size: 1.3, score: 200, max: 90, empGain: 4, blast: { radius: 3.6, player: 20, core: 14, drone: 4 }, paint: [0.95, 0.78, 0.1], glow: [6, 1.6, 0.15], hover: 0.15 },
  tank: { name: '중장갑 드론', hp: 16, speed: 2.4, agility: 1.5, radius: 1.85, size: 1.2, score: 900, max: 30, empGain: 12, fire: { interval: 3.0, speed: 10, dmg: 9, coreDmg: 3, range: 19, spread: 3 }, paint: [0.28, 0.34, 0.4], glow: [0.4, 2.4, 5], hover: 0.06 },
};
const ELITE_PAINT = [0.5, 0.12, 0.85];
const ELITE_GLOW = [4.5, 0.4, 5];

function P(geo, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  const q = rot.isQuaternion ? rot : new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...pos), q, new THREE.Vector3(...scl)));
  geo.dispose();
  return g;
}
const merge = (list) => mergeGeometries(list, false);
const PI = Math.PI;

const BUILDERS = {
  scout() {
    const angs = [PI / 4, (3 * PI) / 4, (5 * PI) / 4, (7 * PI) / 4];
    const rotors = angs.map((a) => [Math.sin(a) * 0.72, 0.08, Math.cos(a) * 0.72]);
    return {
      metal: merge([
        P(new THREE.SphereGeometry(0.42, 18, 10), [0, 0, 0], [0, 0, 0], [1, 0.5, 1.15]),
        ...angs.map((a) => P(new THREE.BoxGeometry(0.08, 0.06, 0.8), [Math.sin(a) * 0.38, 0.04, Math.cos(a) * 0.38], [0, a, 0])),
        P(new THREE.CylinderGeometry(0.1, 0.14, 0.14, 12), [0, -0.22, 0.05]),
      ]),
      paint: merge([
        P(new THREE.SphereGeometry(0.34, 18, 8, 0, PI * 2, 0, PI / 2), [0, 0.1, -0.02], [0, 0, 0], [1, 0.6, 1.15]),
        ...rotors.map((p) => P(new THREE.TorusGeometry(0.27, 0.035, 6, 24), p, [PI / 2, 0, 0])),
      ]),
      glow: merge([
        P(new THREE.SphereGeometry(0.1, 12, 8), [0, 0.02, 0.47]),
        P(new THREE.BoxGeometry(0.3, 0.03, 0.03), [0, -0.02, -0.48]),
      ]),
      blade: P(new THREE.BoxGeometry(0.48, 0.015, 0.07)),
      rotors, spin: 38,
    };
  },
  gunner() {
    const rotors = [[0.98, 0.1, 0], [-0.98, 0.1, 0]];
    return {
      metal: merge([
        P(new THREE.CylinderGeometry(0.52, 0.62, 0.38, 6)),
        P(new THREE.CylinderGeometry(0.075, 0.075, 0.9, 10), [0.18, -0.18, 0.5], [PI / 2, 0, 0]),
        P(new THREE.CylinderGeometry(0.075, 0.075, 0.9, 10), [-0.18, -0.18, 0.5], [PI / 2, 0, 0]),
        P(new THREE.BoxGeometry(0.5, 0.16, 0.3), [0.72, 0.04, 0]),
        P(new THREE.BoxGeometry(0.5, 0.16, 0.3), [-0.72, 0.04, 0]),
        P(new THREE.CylinderGeometry(0.22, 0.26, 0.2, 14), [0, -0.26, 0.1]),
      ]),
      paint: merge([
        P(new THREE.CylinderGeometry(0.46, 0.52, 0.1, 6), [0, 0.24, 0]),
        ...rotors.map((p) => P(new THREE.TorusGeometry(0.38, 0.06, 8, 28), p, [PI / 2, 0, 0])),
      ]),
      glow: merge([
        P(new THREE.SphereGeometry(0.11, 12, 8), [0, 0.04, 0.56]),
        P(new THREE.SphereGeometry(0.065, 8, 6), [0.18, -0.18, 0.96]),
        P(new THREE.SphereGeometry(0.065, 8, 6), [-0.18, -0.18, 0.96]),
      ]),
      blade: P(new THREE.BoxGeometry(0.66, 0.02, 0.09)),
      rotors, spin: 30,
    };
  },
  bomber() {
    const Y = new THREE.Vector3(0, 1, 0);
    const dirs = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0.6, -0.6, 0.6], [-0.6, -0.6, 0.6], [0.6, -0.6, -0.6], [-0.6, -0.6, -0.6], [0, -1, 0]];
    return {
      metal: merge([
        P(new THREE.IcosahedronGeometry(0.46, 0)),
        P(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 8), [0, 0.55, 0]),
      ]),
      paint: merge(dirs.map((d) => {
        const v = new THREE.Vector3(...d).normalize();
        return P(new THREE.ConeGeometry(0.09, 0.34, 6), [v.x * 0.52, v.y * 0.52, v.z * 0.52], new THREE.Quaternion().setFromUnitVectors(Y, v));
      })),
      glow: merge([
        P(new THREE.TorusGeometry(0.47, 0.05, 8, 32), [0, 0.02, 0], [PI / 2, 0, 0]),
        P(new THREE.SphereGeometry(0.1, 10, 8), [0, -0.42, 0]),
      ]),
      blade: P(new THREE.BoxGeometry(1.25, 0.02, 0.09)),
      rotors: [[0, 0.75, 0]], spin: 26,
    };
  },
  tank() {
    const rotors = [[1.22, 0.05, 1.0], [-1.22, 0.05, 1.0], [1.22, 0.05, -1.0], [-1.22, 0.05, -1.0]];
    return {
      metal: merge([
        P(new RoundedBoxGeometry(1.9, 0.62, 2.3, 2, 0.12)),
        ...rotors.map((p) => P(new THREE.TorusGeometry(0.55, 0.11, 8, 26), p, [PI / 2, 0, 0])),
        ...rotors.map((p) => P(new THREE.BoxGeometry(0.5, 0.1, 0.12), [p[0] * 0.72, 0.05, p[2]])),
        P(new THREE.CylinderGeometry(0.11, 0.13, 1.2, 12), [0.35, -0.05, 1.45], [PI / 2, 0, 0]),
        P(new THREE.CylinderGeometry(0.11, 0.13, 1.2, 12), [-0.35, -0.05, 1.45], [PI / 2, 0, 0]),
        P(new THREE.SphereGeometry(0.42, 16, 10), [0, -0.32, 0.25], [0, 0, 0], [1, 0.6, 1]),
      ]),
      paint: merge([
        P(new RoundedBoxGeometry(1.5, 0.26, 1.7, 2, 0.08), [0, 0.42, -0.1]),
        P(new THREE.BoxGeometry(2.0, 0.18, 0.3), [0, 0.14, -1.12]),
        P(new THREE.BoxGeometry(0.12, 0.34, 1.9), [0.98, -0.05, 0]),
        P(new THREE.BoxGeometry(0.12, 0.34, 1.9), [-0.98, -0.05, 0]),
      ]),
      glow: merge([
        P(new THREE.BoxGeometry(1.0, 0.1, 0.05), [0, 0.15, 1.16]),
        P(new THREE.SphereGeometry(0.1, 10, 8), [0.35, -0.05, 2.06]),
        P(new THREE.SphereGeometry(0.1, 10, 8), [-0.35, -0.05, 2.06]),
        P(new THREE.BoxGeometry(0.9, 0.08, 0.05), [0, 0.05, -1.29]),
      ]),
      blade: P(new THREE.BoxGeometry(0.95, 0.02, 0.13)),
      rotors, spin: 22,
    };
  },
};

const FLY = CONFIG.arena.flyHeight;

export class DroneSystem {
  constructor(scene) {
    this.drones = [];
    this.pool = [];
    this.counts = {};
    this.meshes = {};
    this.nextId = 1;
    this.rand = Math.random; // 게임 쪽에서 시드 난수로 교체한다
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, metalness: 0.75, roughness: 0.35 });
    const paintMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.3, roughness: 0.45 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1b1e23, metalness: 0.5, roughness: 0.6 });
    const white = new THREE.Color(1, 1, 1);
    for (const [key, T] of Object.entries(DRONE_TYPES)) {
      const g = BUILDERS[key]();
      const mk = (geo, mat, count, shadow) => {
        const im = new THREE.InstancedMesh(geo, mat, count);
        im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        im.frustumCulled = false;
        im.castShadow = shadow;
        for (let i = 0; i < count; i++) im.setColorAt(i, white);
        im.count = 0;
        scene.add(im);
        return im;
      };
      this.meshes[key] = {
        metal: mk(g.metal, metalMat, T.max, true),
        paint: mk(g.paint, paintMat, T.max, true),
        glow: mk(g.glow, glowMat, T.max, false),
        blades: mk(g.blade, bladeMat, T.max * g.rotors.length, false),
        rotors: g.rotors.map((p) => new THREE.Vector3(...p)),
        spin: g.spin,
      };
      this.counts[key] = 0;
    }
    this._m = new THREE.Matrix4(); this._mr = new THREE.Matrix4(); this._rot = new THREE.Matrix4();
    this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ');
    this._p = new THREE.Vector3(); this._s = new THREE.Vector3(); this._c = new THREE.Color();
  }

  canSpawn(type) { return this.counts[type] < DRONE_TYPES[type].max; }

  spawn(type, o) {
    if (!this.canSpawn(type)) return null;
    const T = DRONE_TYPES[type];
    const d = this.pool.pop() || {};
    const hpMul = (o.hpMul || 1) * (o.elite ? 1.6 : 1);
    Object.assign(d, {
      id: this.nextId++, type, T, dead: false,
      x: o.x, y: o.y, z: o.z, vx: 0, vz: 0,
      sx: o.x, sy: o.y, sz: o.z, ex: o.ex, ez: o.ez,
      state: 'enter', enterT: -(o.delay || 0), enterDur: o.enterDur || 1.1, from: o.from,
      hp: T.hp * hpMul, maxHp: T.hp * hpMul,
      speedMul: (o.speedMul || 1) * (o.elite ? 1.15 : 1),
      elite: !!o.elite, target: o.target || 'player',
      yaw: Math.atan2(o.ex - o.x, o.ez - o.z), pitch: 0, roll: 0,
      flash: 0, stun: 0, arm: -1, fireT: 1 + this.rand() * (T.fire ? T.fire.interval : 1),
      seed: this.rand(), age: 0, strafe: this.rand() < 0.5 ? -1 : 1, scale: 0.6,
      dieAt: -1,
    });
    this.counts[type]++;
    this.drones.push(d);
    return d;
  }

  kill(d) {
    if (d.dead) return;
    d.dead = true;
    this.counts[d.type]--;
  }

  compact() {
    let w = 0;
    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i];
      if (d.dead) this.pool.push(d); else this.drones[w++] = d;
    }
    this.drones.length = w;
  }

  clear() {
    for (const d of this.drones) this.kill(d);
    this.compact();
  }

  // ctx: { dt, time, player:{x,z,alive}, coreAlive, circles, fire(d,x,z,dx,dz,speed,dmg), contact(d, what), arm(d) }
  update(ctx) {
    const dt = ctx.dt;
    const list = this.drones;
    const pl = ctx.player;
    for (const d of list) {
      if (d.dead) continue;
      d.age += dt;
      d.flash = Math.max(0, d.flash - dt * 7);
      if (d.state === 'enter') {
        d.enterT += dt / d.enterDur;
        if (d.enterT < 0) { d.y = -50; continue; }
        const k = Math.min(1, d.enterT);
        const ek = 1 - Math.pow(1 - k, 3);
        if (d.from === 'hole') {
          d.x = d.sx; d.z = d.sz;
          d.y = d.sy + (FLY - d.sy) * ek;
          d.pitch = 0; d.roll = Math.sin(d.age * 8) * 0.15 * (1 - k);
        } else {
          const px = d.x, pz = d.z;
          d.x = d.sx + (d.ex - d.sx) * ek;
          d.z = d.sz + (d.ez - d.sz) * ek;
          d.y = d.sy + (FLY - d.sy) * ek;
          d.vx = (d.x - px) / dt; d.vz = (d.z - pz) / dt;
        }
        d.scale = 0.6 + 0.4 * ek;
        if (k >= 1) { d.state = 'active'; d.scale = 1; d.y = FLY; }
        continue;
      }
      const T = d.T;
      const spd = T.speed * d.speedMul * ctx.speedMul;
      let tx, tz;
      if (d.target === 'core' || !pl.alive) { tx = 0; tz = 0; } else { tx = pl.x; tz = pl.z; }
      let dx = tx - d.x, dz = tz - d.z;
      const dist = Math.hypot(dx, dz) || 0.001;
      dx /= dist; dz /= dist;
      const px = -dz, pz = dx; // 옆 방향
      let wx = 0, wz = 0;
      if (d.stun > 0) {
        d.stun -= dt;
      } else if (d.type === 'scout') {
        const weave = Math.sin(d.age * 3.2 + d.seed * 20) * 0.55;
        wx = (dx + px * weave) * spd; wz = (dz + pz * weave) * spd;
      } else if (d.type === 'gunner') {
        let fwd = dist > 11 ? 1 : dist < 7.5 ? -0.8 : 0;
        if (Math.sin(d.age * 0.6 + d.seed * 10) > 0.8) d.strafe *= -1;
        wx = (dx * fwd + px * d.strafe * 0.8) * spd; wz = (dz * fwd + pz * d.strafe * 0.8) * spd;
      } else if (d.type === 'bomber') {
        const boost = d.arm >= 0 ? 0.2 : 1.0;
        wx = dx * spd * boost; wz = dz * spd * boost;
      } else if (d.type === 'tank') {
        const hold = d.target === 'core' ? 8.5 : 9;
        const fwd = dist > hold ? 1 : -0.3;
        wx = (dx * fwd + px * 0.35) * spd; wz = (dz * fwd + pz * 0.35) * spd;
      }
      const k = Math.min(1, dt * T.agility);
      d.vx += (wx - d.vx) * k;
      d.vz += (wz - d.vz) * k;
      d.x += d.vx * dt;
      d.z += d.vz * dt;

      // 바라보는 방향: 사격형은 표적, 나머지는 진행 방향
      const faceTarget = d.type === 'gunner' || d.type === 'tank';
      const wantYaw = faceTarget ? Math.atan2(dx, dz) : Math.atan2(d.vx, d.vz);
      let dy = wantYaw - d.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      d.yaw += dy * Math.min(1, dt * 6);
      // 속도 기반 기울임(뱅킹)
      const cy = Math.cos(d.yaw), sy = Math.sin(d.yaw);
      const fwdV = d.vx * sy + d.vz * cy, sideV = d.vx * cy - d.vz * sy;
      d.pitch += (Math.max(-0.45, Math.min(0.45, fwdV * 0.05)) - d.pitch) * Math.min(1, dt * 5);
      d.roll += (Math.max(-0.5, Math.min(0.5, -sideV * 0.06)) - d.roll) * Math.min(1, dt * 5);

      // 사격
      if (T.fire && d.stun <= 0) {
        d.fireT -= dt;
        const ft = (d.target === 'core' && d.type === 'tank') ? Math.hypot(d.x, d.z) : dist;
        if (d.fireT <= 0 && ft < T.fire.range) {
          d.fireT = T.fire.interval * (0.85 + this.rand() * 0.3) / (d.elite ? 1.3 : 1);
          ctx.fire(d, dx, dz);
        }
      }
      // 자폭 드론 무장
      if (d.type === 'bomber') {
        const reach = d.target === 'core' ? CONFIG.core.radius + 1.4 : 1.8;
        if (d.arm < 0 && dist < reach) d.arm = 0.45;
        if (d.arm >= 0) { d.arm -= dt; if (d.arm <= 0) ctx.detonate(d); }
      }
      // 정찰 드론 들이받기
      if (d.type === 'scout') {
        if (pl.alive && Math.hypot(pl.x - d.x, pl.z - d.z) < T.radius + CONFIG.player.radius) ctx.contact(d, 'player');
        else if (Math.hypot(d.x, d.z) < CONFIG.core.radius + T.radius * 0.6) ctx.contact(d, 'core');
      }
    }

    // 분리(겹침 방지)와 장애물 회피
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (a.dead || a.state !== 'active') continue;
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j];
        if (b.dead || b.state !== 'active') continue;
        const ddx = b.x - a.x, ddz = b.z - a.z;
        const rr = a.T.radius + b.T.radius;
        const d2 = ddx * ddx + ddz * ddz;
        if (d2 < rr * rr && d2 > 1e-6) {
          const dd = Math.sqrt(d2), push = (rr - dd) * 0.5;
          const nx = ddx / dd, nz = ddz / dd;
          const wa = b.T.radius / rr, wb = a.T.radius / rr;
          a.x -= nx * push * wa * 2; a.z -= nz * push * wa * 2;
          b.x += nx * push * wb * 2; b.z += nz * push * wb * 2;
        }
      }
      for (const c of ctx.circles) {
        if (!c.drones) continue;
        const ddx = a.x - c.x, ddz = a.z - c.z, rr = c.r + a.T.radius;
        const d2 = ddx * ddx + ddz * ddz;
        if (d2 < rr * rr) { const dd = Math.sqrt(d2) || 0.01; a.x = c.x + (ddx / dd) * rr; a.z = c.z + (ddz / dd) * rr; }
      }
      if (a.type !== 'scout' && a.type !== 'bomber') {
        const rr = CONFIG.core.radius + a.T.radius + 0.5, dd = Math.hypot(a.x, a.z);
        if (dd < rr && dd > 0.01) { a.x = (a.x / dd) * rr; a.z = (a.z / dd) * rr; }
      }
      const lim = 34;
      a.x = Math.max(-lim, Math.min(lim, a.x));
      a.z = Math.max(-26, Math.min(26, a.z));
    }
  }

  render(time) {
    const counts = {};
    for (const k in this.meshes) counts[k] = 0;
    const m = this._m, mr = this._mr, rot = this._rot, c = this._c;
    for (const d of this.drones) {
      if (d.dead) continue;
      const M = this.meshes[d.type];
      const i = counts[d.type]++;
      const bob = Math.sin(time * 3 + d.seed * 10) * d.T.hover;
      this._e.set(d.pitch, d.yaw, d.roll);
      this._q.setFromEuler(this._e);
      const s = d.scale * d.T.size;
      m.compose(this._p.set(d.x, d.y + bob, d.z), this._q, this._s.set(s, s, s));
      M.metal.setMatrixAt(i, m);
      M.paint.setMatrixAt(i, m);
      M.glow.setMatrixAt(i, m);
      const f = d.flash;
      M.metal.setColorAt(i, c.setScalar(1 + f * 1.1));
      const pc = d.elite ? ELITE_PAINT : d.T.paint;
      M.paint.setColorAt(i, c.setRGB(pc[0] + f * 0.7, pc[1] + f * 0.7, pc[2] + f * 0.7));
      const gc = d.elite ? ELITE_GLOW : d.T.glow;
      let gk = 1;
      if (d.type === 'bomber') gk = d.arm >= 0 ? (Math.sin(time * 40) > 0 ? 2.2 : 0.2) : 0.6 + 0.4 * Math.sin(time * 6 + d.seed * 9);
      if (d.stun > 0) gk *= 0.25 + 0.75 * (Math.sin(time * 30) > 0 ? 1 : 0);
      M.glow.setColorAt(i, c.setRGB(gc[0] * gk + f * 3, gc[1] * gk + f * 3, gc[2] * gk + f * 3));
      const nr = M.rotors.length;
      const spinRate = d.stun > 0 ? 6 : M.spin;
      for (let r = 0; r < nr; r++) {
        rot.makeRotationY(time * spinRate * (r % 2 ? -1 : 1) + r * 0.7 + d.seed * 5).setPosition(M.rotors[r]);
        mr.multiplyMatrices(m, rot);
        M.blades.setMatrixAt(i * nr + r, mr);
      }
    }
    for (const k in this.meshes) {
      const M = this.meshes[k];
      const n = counts[k];
      M.metal.count = M.paint.count = M.glow.count = n;
      M.blades.count = n * M.rotors.length;
      for (const im of [M.metal, M.paint, M.glow, M.blades]) {
        im.instanceMatrix.needsUpdate = true;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
      }
    }
  }
}
