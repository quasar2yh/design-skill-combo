import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PARAMS } from './params.js';
import { groundHeight } from './world.js';
import { GlowPoints } from './fx.js';

const ni = (g) => (g.index ? g.toNonIndexed() : g);
const LANES = PARAMS.gameplay.lanes;

function paint(geo, fn) {
  const p = geo.attributes.position, n = geo.attributes.normal;
  const col = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    fn(c, p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

// 쓰러진 통나무: 길이 방향 x, 윗면은 이끼, 한쪽 끝은 뿌리판(뽑힌 흙덩이)
function makeLogGeo(rng, length, radius, withRoot) {
  const parts = [];
  const log = new THREE.CylinderGeometry(radius * 0.82, radius, length, 16, 14, false);
  const p = log.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), x = p.getX(i), z = p.getZ(i);
    const a = Math.atan2(z, x);
    const bump = 1 + 0.06 * Math.sin(a * 7 + y * 1.3) + 0.04 * Math.sin(y * 3.1 + a * 2);
    p.setXYZ(i, x * bump, y, z * bump);
  }
  log.computeVertexNormals();
  log.rotateZ(Math.PI / 2);
  parts.push(log);
  // 부러진 가지 그루터기 (옆/뒤로만, 높이를 넘지 않게)
  for (let i = 0; i < 4; i++) {
    const s = new THREE.ConeGeometry(0.09, 0.55 + rng() * 0.3, 6);
    s.translate(0, 0.3, 0);
    s.rotateX(Math.PI / 2 * (rng() < 0.5 ? 1 : -1) + (rng() - 0.5) * 0.5);
    s.rotateZ((rng() - 0.5) * 0.6);
    s.translate((rng() - 0.5) * length * 0.8, -0.05, 0);
    parts.push(s);
  }
  if (withRoot) {
    const plate = new THREE.CylinderGeometry(1.45, 1.2, 0.45, 14, 2);
    const q = plate.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i), z = q.getZ(i), a = Math.atan2(z, x);
      const k = 1 + 0.22 * Math.sin(a * 5) + 0.12 * Math.sin(a * 11);
      q.setXYZ(i, x * k, q.getY(i), z * k);
    }
    plate.computeVertexNormals();
    plate.rotateZ(Math.PI / 2);
    plate.translate(length / 2 + 0.1, 0.45, 0);
    parts.push(plate);
    for (let i = 0; i < 9; i++) {
      const r = new THREE.ConeGeometry(0.06, 0.8 + rng() * 0.6, 5);
      r.translate(0, 0.4, 0);
      const a = rng() * Math.PI * 2;
      r.rotateX(Math.cos(a) * 1.2); r.rotateZ(-Math.PI / 2 + Math.sin(a) * 1.0);
      r.translate(length / 2 + 0.3, 0.45 + Math.sin(a) * 0.9, Math.cos(a) * 0.9);
      parts.push(r);
    }
  }
  const g = mergeGeometries(parts.map(ni));
  g.computeVertexNormals();
  return paint(g, (c, x, y, z, nx, ny) => {
    const moss = THREE.MathUtils.smoothstep(ny, 0.35, 0.85) * (0.6 + 0.4 * Math.sin(x * 2.1 + z * 3));
    const isRoot = withRoot && x > length / 2 - 0.1;
    if (isRoot) c.setRGB(0.16, 0.12, 0.09);
    else c.setRGB(0.42, 0.34, 0.27).lerp(new THREE.Color(0.2, 0.34, 0.14), moss);
  });
}

// 가시덤불: 휘어진 가시 줄기 + 가시 + 붉게 빛나는 열매 (위험 신호)
function makeBushGeo(rng) {
  const stems = [], thorns = [], berries = [];
  const core = new THREE.IcosahedronGeometry(0.72, 1);
  const cp = core.attributes.position;
  for (let i = 0; i < cp.count; i++) cp.setXYZ(i, cp.getX(i) * (0.9 + rng() * 0.25), cp.getY(i) * 0.95 + 0.62, cp.getZ(i) * (0.9 + rng() * 0.25));
  core.computeVertexNormals();
  stems.push(core);
  for (let i = 0; i < 16; i++) {
    const a = rng() * Math.PI * 2, r0 = rng() * 0.35;
    const h = 1.25 + rng() * 0.6;
    const out = 0.3 + rng() * 0.3;
    const pts = [
      new THREE.Vector3(Math.cos(a) * r0, 0, Math.sin(a) * r0),
      new THREE.Vector3(Math.cos(a) * (r0 + out * 0.4), h * 0.55, Math.sin(a) * (r0 + out * 0.4)),
      new THREE.Vector3(Math.cos(a + 0.4) * (r0 + out), h, Math.sin(a + 0.4) * (r0 + out)),
      new THREE.Vector3(Math.cos(a + 0.7) * (r0 + out * 1.15), h * 0.82, Math.sin(a + 0.7) * (r0 + out * 1.15)),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    stems.push(new THREE.TubeGeometry(curve, 12, 0.04 - i * 0.0012, 5, false));
    for (let k = 0; k < 9; k++) {
      const t = 0.15 + (k / 9) * 0.83;
      const P = curve.getPointAt(t), T = curve.getTangentAt(t);
      const side = new THREE.Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).cross(T).normalize();
      const th = new THREE.ConeGeometry(0.022, 0.16, 4);
      th.translate(0, 0.08, 0);
      th.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), side));
      th.translate(P.x, P.y, P.z);
      thorns.push(th);
      if (k % 4 === 2 && rng() < 0.7) {
        const b = new THREE.SphereGeometry(0.05 + rng() * 0.025, 8, 6);
        b.translate(P.x + side.x * 0.06, P.y + side.y * 0.06, P.z + side.z * 0.06);
        berries.push(b);
      }
    }
  }
  return {
    stems: mergeGeometries(stems.map(ni)),
    thorns: mergeGeometries(thorns.map(ni)),
    berries: mergeGeometries(berries.map(ni)),
  };
}

// 통나무 앞/윗면에 붙은 발광 버섯·이끼 (어두운 길 위에서 장애물을 읽히게 하는 신호)
function makeGlowFungusGeo(rng, length, radius) {
  const parts = [];
  const n = Math.round(6 + length * 1.6);
  for (let i = 0; i < n; i++) {
    const x = (rng() - 0.5) * length * 0.92;
    const a = Math.PI * (0.05 + rng() * 0.5);          // 윗면 ~ 플레이어 쪽(+z) 앞면
    const r = 0.045 + rng() * 0.06;
    const g = new THREE.SphereGeometry(r, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(1, 0.45, 1);
    g.rotateX(a - Math.PI / 2);
    g.translate(x, Math.cos(a) * radius * 0.98, Math.sin(a) * radius * 0.98);
    parts.push(g);
  }
  return mergeGeometries(parts.map(ni));
}

function makeBoulderGeo(rng) {
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.attributes.position;
  const seeds = [rng() * 10, rng() * 10, rng() * 10];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.12 * Math.sin(x * 3 + seeds[0]) * Math.sin(y * 4 + seeds[1]) + 0.08 * Math.sin(z * 5 + seeds[2]);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  return g;
}

function boxHelper(b) {
  const geo = new THREE.BoxGeometry(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0);
  geo.translate((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2);
  const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xff3355 }));
  l.visible = false; l.userData.isHitbox = true;
  return l;
}

export class Course {
  constructor(scene, rng, barkTexture, glowMaterial) {
    this.scene = scene; this.rng = rng;
    this.active = [];
    this.pools = { logFull: [], logShort: [], arch: [], bush: [] };
    this.showHitboxes = false;

    const barkMat = new THREE.MeshStandardMaterial({ map: barkTexture, vertexColors: true, roughness: 0.9 });
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x2a1c22, roughness: 0.8 });
    const thornMat = new THREE.MeshStandardMaterial({ color: 0xb8a6a0, roughness: 0.5, emissive: 0x4a0812, emissiveIntensity: 1.0 });
    const berryMat = new THREE.MeshStandardMaterial({ color: 0xff2a3c, emissive: 0xff1030, emissiveIntensity: 2.4, roughness: 0.35 });
    const fungusMat = new THREE.MeshStandardMaterial({ color: 0x9fe8e0, emissive: 0x30e0d0, emissiveIntensity: 2.6, roughness: 0.6 });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.92, flatShading: true });

    this.geo = {
      fungusFull: makeGlowFungusGeo(rng, 9.5, 0.45),
      fungusShort: makeGlowFungusGeo(rng, 2.2, 0.41),
      logFull: [makeLogGeo(rng, 10.8, 0.44, true), makeLogGeo(rng, 10.8, 0.46, true)],
      logShort: [makeLogGeo(rng, 2.3, 0.4, false), makeLogGeo(rng, 2.4, 0.42, false)],
      arch: [makeLogGeo(rng, 12.5, 0.42, false)],
      bush: [makeBushGeo(rng), makeBushGeo(rng), makeBushGeo(rng)],
      boulder: [makeBoulderGeo(rng), makeBoulderGeo(rng)],
    };
    this.mats = { barkMat, stemMat, thornMat, berryMat, rockMat, fungusMat };

    // 수집용 반딧불: 코어(인스턴스 메시) + 후광(가산 포인트)
    this.flyCap = 90;
    this.flies = [];
    for (let i = 0; i < this.flyCap; i++) this.flies.push({ on: false, x: 0, y: 0, z: 0, ph: 0 });
    const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 2.1, 0.8) });
    this.flyCores = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.075, 1), coreMat, this.flyCap);
    this.flyCores.frustumCulled = false;
    this.flyCores.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(this.flyCores);
    this.flyHalo = new GlowPoints(this.flyCap, glowMaterial);
    scene.add(this.flyHalo.points);
    this._m = new THREE.Matrix4();
  }

  build(type) {
    const r = this.rng, g = new THREE.Group();
    const boxes = [];
    const mesh = (geo, mat, shadow = true) => {
      const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m;
    };
    if (type === 'logFull') {
      const m = mesh(r.pick(this.geo.logFull), this.mats.barkMat);
      m.position.y = 0.4;
      m.rotation.y = (r() - 0.5) * 0.08;
      const f = mesh(this.geo.fungusFull, this.mats.fungusMat, false); f.position.y = 0.4; f.rotation.y = m.rotation.y;
      boxes.push({ x0: -4.7, x1: 4.7, y0: -1, y1: 0.86, z0: -0.45, z1: 0.45 });
    } else if (type === 'logShort') {
      const m = mesh(r.pick(this.geo.logShort), this.mats.barkMat);
      m.position.y = 0.38;
      const f = mesh(this.geo.fungusShort, this.mats.fungusMat, false); f.position.y = 0.38;
      boxes.push({ x0: -1.05, x1: 1.05, y0: -1, y1: 0.8, z0: -0.43, z1: 0.43 });
    } else if (type === 'arch') {
      const m = mesh(this.geo.arch[0], this.mats.barkMat);
      m.position.y = 1.58;
      m.rotation.z = (r() - 0.5) * 0.03;
      const f = mesh(this.geo.fungusFull, this.mats.fungusMat, false); f.position.y = 1.58; f.rotation.z = m.rotation.z;
      f.rotation.x = 0.9;  // 아래쪽 앞면에 붙어 슬라이드 높이를 암시
      for (const sx of [-1, 1]) {
        const b = mesh(r.pick(this.geo.boulder), this.mats.rockMat);
        b.scale.set(1.25, 1.2, 1.15);
        b.position.set(sx * 5.4, 0, 0);
        b.rotation.y = r() * 6;
        b.userData.side = sx;
      }
      boxes.push({ x0: -4.9, x1: 4.9, y0: 1.08, y1: 2.05, z0: -0.44, z1: 0.44 });
    } else if (type === 'bush') {
      const v = r.pick(this.geo.bush);
      mesh(v.stems, this.mats.stemMat);
      mesh(v.thorns, this.mats.thornMat, false);
      mesh(v.berries, this.mats.berryMat, false);
      g.rotation.y = r() * Math.PI * 2;
      g.userData.noRotBoxes = true;
      boxes.push({ x0: -0.82, x1: 0.82, y0: -1, y1: 1.85, z0: -0.7, z1: 0.7 });
    }
    const helpers = new THREE.Group();
    for (const b of boxes) helpers.add(boxHelper(b));
    this.scene.add(g);
    return { type, group: g, boxes, helpers, x: 0, z: 0, hit: false };
  }

  obtain(type) {
    const pool = this.pools[type];
    const o = pool.length ? pool.pop() : this.build(type);
    o.group.visible = true; o.hit = false;
    if (!o.helpers.parent) this.scene.add(o.helpers);
    o.helpers.visible = this.showHitboxes;
    o.helpers.children.forEach(h => (h.visible = true));
    return o;
  }

  place(type, x, z) {
    const o = this.obtain(type);
    o.x = x; o.z = z;
    const gy = type === 'bush' || type === 'logShort' ? groundHeight(x, z) : 0;
    o.group.position.set(x, gy, z);
    if (type === 'arch') {
      for (const c of o.group.children) if (c.userData.side) c.position.y = groundHeight(c.userData.side * 5.4, z) + 0.05;
    }
    if (type === 'logFull') o.group.scale.x = this.rng() < 0.5 ? 1 : -1;
    o.helpers.position.set(x, gy, z);
    this.active.push(o);
    return o;
  }

  addFly(x, y, z) {
    const f = this.flies.find(q => !q.on);
    if (!f) return;
    f.on = true; f.missed = false; f.x = x; f.y = y; f.z = z; f.ph = this.rng() * 6.28;
  }

  flyLine(lane, z, n, spacing, y = 0.95) {
    for (let i = 0; i < n; i++) this.addFly(LANES[lane], y, z - i * spacing);
  }

  reset(startZ) {
    for (const o of this.active) { o.group.visible = false; o.helpers.visible = false; this.pools[o.type].push(o); }
    this.active.length = 0;
    for (const f of this.flies) f.on = false;
    this.nextZ = startZ - 45;
    this.patternCount = 0;
  }

  // 다음 패턴 생성. 모든 패턴은 최소 한 가지 통과 방법이 보장된다.
  spawnPattern(z, speed, diff) {
    const r = this.rng;
    const sp = Math.max(2.6, speed * 0.14);     // 반딧불 간격
    const weights = [
      ['rest', 1.4 - diff],
      ['bush1', 1.2],
      ['bush2', 0.5 + diff * 1.2],
      ['logFull', 1.0],
      ['arch', 0.8 + diff * 0.4],
      ['logBush', 0.4 + diff],
      ['stagger', diff > 0.25 ? 0.4 + diff * 1.1 : 0],
      ['logArch', diff > 0.45 ? diff * 0.9 : 0],
    ];
    if (this.patternCount < 2) weights[0][1] = 3; // 시작 직후는 몸풀기
    if (this.forcePattern) for (const w of weights) w[1] = w[0] === this.forcePattern ? 1 : 0; // 디버그
    let tot = 0; for (const w of weights) tot += Math.max(w[1], 0);
    let pick = r() * tot, kind = 'rest';
    for (const w of weights) { pick -= Math.max(w[1], 0); if (pick <= 0) { kind = w[0]; break; } }
    this.patternCount++;
    const lane = r.int(0, 2);
    const others = [0, 1, 2].filter(l => l !== lane);
    let len = 0;

    switch (kind) {
      case 'rest': {
        // 레인을 넘나드는 반딧불 지그재그
        let l = lane;
        for (let i = 0; i < 8; i++) {
          this.addFly(LANES[l], 0.95, z - i * sp);
          if (i % 3 === 2) l = Math.max(0, Math.min(2, l + (r() < 0.5 ? -1 : 1)));
        }
        len = sp * 8;
        break;
      }
      case 'bush1': {
        this.place('bush', LANES[lane], z);
        this.flyLine(r.pick(others), z + sp * 2, 5, sp);
        len = 6;
        break;
      }
      case 'bush2': {
        for (const l of others) this.place('bush', LANES[l], z);
        this.flyLine(lane, z + sp * 2.5, 6, sp);
        len = 6;
        break;
      }
      case 'logFull': {
        this.place('logFull', 0, z);
        // 점프 궤적을 따르는 반딧불 아치
        const fl = r.int(0, 2);
        for (let i = -3; i <= 3; i++) {
          const t = i / 3;
          this.addFly(LANES[fl], 0.95 + 1.15 * (1 - t * t), z - i * sp * 0.85);
        }
        len = 8;
        break;
      }
      case 'arch': {
        this.place('arch', 0, z);
        this.flyLine(r.int(0, 2), z + sp * 1.5, 4, sp, 0.42);
        len = 6;
        break;
      }
      case 'logBush': {
        const [a, b] = others;
        this.place('logShort', LANES[a], z);
        this.place('bush', LANES[b], z);
        // 통나무 위 반딧불 = 위험을 감수하는 보상
        this.addFly(LANES[a], 1.6, z); this.addFly(LANES[a], 1.4, z - sp * 0.8); this.addFly(LANES[a], 1.4, z + sp * 0.8);
        len = 6;
        break;
      }
      case 'stagger': {
        const free1 = lane;
        const free2 = r.pick(others);
        for (const l of [0, 1, 2]) if (l !== free1) this.place('bush', LANES[l], z);
        const dz = Math.max(11, speed * 0.55);
        for (const l of [0, 1, 2]) if (l !== free2) this.place('bush', LANES[l], z - dz);
        this.flyLine(free1, z + sp, 2, sp);
        this.flyLine(free2, z - dz + sp * 1.2, 1, sp);
        len = dz + 6;
        break;
      }
      case 'logArch': {
        this.place('logFull', 0, z);
        const dz = Math.max(12, speed * 0.62);
        this.place('arch', 0, z - dz);
        this.flyLine(lane, z - dz * 0.5 + sp, 3, sp * 0.7, 0.9);
        len = dz + 6;
        break;
      }
    }
    return len;
  }

  update(dt, time, playerZ, speed, diff, gapTime) {
    const ahead = PARAMS.gameplay.spawnAhead;
    while (gapTime < 50 && this.nextZ > playerZ - ahead) {
      const len = this.spawnPattern(this.nextZ, speed, diff);
      this.nextZ -= len + Math.max(14, speed * gapTime);
    }
    // 지나간 장애물 회수
    for (let i = this.active.length - 1; i >= 0; i--) {
      const o = this.active[i];
      if (o.z > playerZ + 14) {
        o.group.visible = false; o.helpers.visible = false;
        this.pools[o.type].push(o); this.active.splice(i, 1);
      } else o.helpers.visible = this.showHitboxes;
    }
    // 반딧불 갱신
    const H = this.flyHalo;
    for (let i = 0; i < this.flyCap; i++) {
      const f = this.flies[i];
      if (f.on && f.z > playerZ + 10) f.on = false;
      if (!f.on) {
        this._m.makeScale(0, 0, 0); this.flyCores.setMatrixAt(i, this._m);
        H.alpha[i] = 0; continue;
      }
      const bob = Math.sin(time * 2.4 + f.ph) * 0.12;
      const sx = Math.sin(time * 1.7 + f.ph * 2) * 0.06;
      this._m.makeTranslation(f.x + sx, f.y + bob, f.z);
      this.flyCores.setMatrixAt(i, this._m);
      H.pos[i * 3] = f.x + sx; H.pos[i * 3 + 1] = f.y + bob; H.pos[i * 3 + 2] = f.z;
      const pulse = 0.75 + 0.25 * Math.sin(time * 5 + f.ph);
      H.alpha[i] = pulse; H.size[i] = 0.55;
      H.col[i * 3] = 1.3; H.col[i * 3 + 1] = 1.55; H.col[i * 3 + 2] = 0.42;
    }
    this.flyCores.instanceMatrix.needsUpdate = true;
    H.commit();
  }

  // 여우 AABB와 장애물 충돌
  collide(fb) {
    for (const o of this.active) {
      if (o.hit) continue;
      if (Math.abs(o.z - (fb.z0 + fb.z1) * 0.5) > 8) continue;
      const gy = o.group.position.y;
      for (const b of o.boxes) {
        if (fb.x1 > o.x + b.x0 && fb.x0 < o.x + b.x1 &&
            fb.y1 > gy + b.y0 && fb.y0 < gy + b.y1 &&
            fb.z1 > o.z + b.z0 && fb.z0 < o.z + b.z1) { o.hit = true; return o; }
      }
    }
    return null;
  }

  collect(cx, cy, cz, cb) {
    let n = 0;
    for (const f of this.flies) {
      if (!f.on) continue;
      if (Math.abs(f.x - cx) < 0.95 && Math.abs(f.y - cy) < 0.85 && Math.abs(f.z - cz) < 1.1) {
        f.on = false; n++; cb(f);
      }
    }
    return n;
  }

  // 놓친 반딧불 판정용: 플레이어 뒤로 지나간 켜진 반딧불 수
  countMissed(playerZ) {
    let n = 0;
    for (const f of this.flies) if (f.on && f.z > playerZ + 1.5 && !f.missed) { f.missed = true; n++; }
    return n;
  }

  setHitboxes(v) {
    this.showHitboxes = v;
    for (const o of this.active) o.helpers.visible = v;
  }
}
