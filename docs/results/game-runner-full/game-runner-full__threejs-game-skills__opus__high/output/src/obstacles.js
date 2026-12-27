// 장애물: 종류별 InstancedMesh(본체 + 달빛 윤곽선) 슬롯 풀. 스폰/회수 시에만 행렬을 쓴다.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CONFIG, laneX } from './config.js';
import { OBSTACLE_SPECS } from './patterns.js';
import { createRng } from './rng.js';
import { addRim, paint, paintBy, hullGeometry } from './materials.js';

const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

class InstancePool {
  constructor(group, geometry, material, outlineGeo, outlineMat, capacity) {
    this.mesh = new THREE.InstancedMesh(geometry, material, capacity);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.outline = new THREE.InstancedMesh(outlineGeo, outlineMat, capacity);
    this.outline.frustumCulled = false;
    this.free = [];
    for (let i = capacity - 1; i >= 0; i--) {
      this.free.push(i);
      this.mesh.setMatrixAt(i, ZERO);
      this.outline.setMatrixAt(i, ZERO);
    }
    group.add(this.outline, this.mesh);
    this.inUse = 0;
    this.capacity = capacity;
  }
  acquire(matrix) {
    const slot = this.free.pop();
    if (slot === undefined) return -1;
    this.mesh.setMatrixAt(slot, matrix);
    this.outline.setMatrixAt(slot, matrix);
    this.mesh.instanceMatrix.needsUpdate = true;
    this.outline.instanceMatrix.needsUpdate = true;
    this.inUse++;
    return slot;
  }
  release(slot) {
    if (slot < 0) return;
    this.mesh.setMatrixAt(slot, ZERO);
    this.outline.setMatrixAt(slot, ZERO);
    this.mesh.instanceMatrix.needsUpdate = true;
    this.outline.instanceMatrix.needsUpdate = true;
    this.free.push(slot);
    this.inUse--;
  }
}

export class Obstacles {
  constructor(group) {
    this.group = group;
    this.rng = createRng(2024);
    this.active = []; // d 오름차순
    this.rows = []; // 디버그/봇용 줄 정보
    // 달빛 윤곽선: 숲(18–64m 안개)보다 먼 자체 안개(30–92m)를 써서, 40m 너머에서도 장애물 실루엣이 먼저 읽힌다.
    const outlineMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        uColor: { value: new THREE.Color(CONFIG.palette.moon).multiplyScalar(0.85) },
        uFogColor: { value: new THREE.Color(0x22345a) },
        uNear: { value: 30 },
        uFar: { value: 92 },
      },
      vertexShader: /* glsl */ `
        varying float vDepth;
        void main() {
          vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
          vDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform vec3 uFogColor; uniform float uNear; uniform float uFar;
        varying float vDepth;
        void main() {
          float f = smoothstep(uNear, uFar, vDepth);
          gl_FragColor = vec4(mix(uColor, uFogColor, f), 1.0);
        }`,
    });
    const mk = () =>
      addRim(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }), {
        strength: 0.7,
        power: 2.4,
        topBoost: 0.06,
      });
    const logGeo = makeLogGeometry(2.1, 3);
    const wideGeo = makeLogGeometry(7.4, 7);
    const branchGeo = makeBranchGeometry();
    const rockGeo = makeRockGeometry();
    this.pools = {
      log: new InstancePool(group, logGeo, mk(), hullGeometry(logGeo, 0.05), outlineMat, 36),
      logWide: new InstancePool(group, wideGeo, mk(), hullGeometry(wideGeo, 0.05), outlineMat, 10),
      branch: new InstancePool(group, branchGeo, mk(), hullGeometry(branchGeo, 0.05), outlineMat, 36),
      rock: new InstancePool(group, rockGeo, mk(), hullGeometry(rockGeo, 0.06), outlineMat, 44),
    };
    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._e = new THREE.Euler();
    this._p = new THREE.Vector3();
    this._s = new THREE.Vector3();
    this.rowId = 0;
  }

  spawnRow(row) {
    const id = this.rowId++;
    this.rows.push({ id, d: row.d, lanes: row.lanes.slice(), wide: row.wide, template: row.template });
    if (row.wide) {
      this.add('logWide', 1, row.d, id, 0);
    } else {
      for (let l = 0; l < 3; l++) if (row.lanes[l]) this.add(row.lanes[l], l, row.d, id);
    }
  }

  add(type, lane, d, rowId, forcedRot) {
    const spec = OBSTACLE_SPECS[type];
    const r = this.rng;
    const x = type === 'logWide' ? 0 : laneX(lane);
    let rot = forcedRot ?? 0;
    let s = 1;
    let sy = 1;
    if (forcedRot === undefined) {
      if (type === 'rock') {
        rot = r.next() * Math.PI * 2;
        s = 0.9 + r.next() * 0.1;
        sy = 0.92 + r.next() * 0.08;
      } else if (type === 'log') {
        rot = (r.chance(0.5) ? 0 : Math.PI) + (r.next() - 0.5) * 0.06;
      } else if (type === 'branch') {
        rot = r.chance(0.5) ? 0 : Math.PI;
      }
    }
    this._e.set(0, rot, 0);
    this._q.setFromEuler(this._e);
    this._p.set(x, 0, -d);
    this._s.set(s, sy, s);
    this._m.compose(this._p, this._q, this._s);
    const pool = this.pools[type];
    const slot = pool.acquire(this._m);
    const ob = { type, lane, d, x, halfX: spec.halfX, minY: spec.minY, maxY: spec.maxY, halfD: spec.halfD, slot, pool, hit: false, rowId };
    // d 오름차순 유지(대부분 끝에 붙는다)
    let i = this.active.length;
    while (i > 0 && this.active[i - 1].d > d) i--;
    this.active.splice(i, 0, ob);
  }

  update(dist) {
    let n = 0;
    while (n < this.active.length && this.active[n].d < dist - CONFIG.despawnBehind) {
      const ob = this.active[n];
      ob.pool.release(ob.slot);
      n++;
    }
    if (n) this.active.splice(0, n);
    while (this.rows.length && this.rows[0].d < dist - CONFIG.despawnBehind) this.rows.shift();
  }

  reset() {
    for (const ob of this.active) ob.pool.release(ob.slot);
    this.active.length = 0;
    this.rows.length = 0;
    this.rowId = 0;
    this.rng = createRng(2024);
  }

  get count() {
    return this.active.length;
  }
}

// ---------------- 지오메트리 ----------------
function makeLogGeometry(length, stubCount) {
  const r = createRng(length * 100);
  const parts = [];
  const R = 0.38;
  const body = new THREE.CylinderGeometry(R, R * 1.04, length, 14, 3, true);
  body.rotateZ(Math.PI / 2);
  body.translate(0, R, 0);
  const dark = new THREE.Color(0x3e2a20);
  const light = new THREE.Color(0x6e4c35);
  parts.push(
    paintBy(body, (x, y, z) => {
      const a = Math.atan2(z, y - R);
      const k = 0.5 + 0.5 * Math.sin(a * 9 + x * 1.7) * Math.cos(x * 3.1 + a * 2);
      const c = dark.clone().lerp(light, k * 0.8);
      if (y > R * 1.75) c.lerp(new THREE.Color(0x4f7d43), 0.65); // 윗면 이끼
      return c;
    }),
  );
  for (const side of [-1, 1]) {
    const cap = new THREE.CircleGeometry(R * 0.98, 14);
    cap.rotateY((side * Math.PI) / 2);
    cap.translate((side * length) / 2, R, 0);
    parts.push(
      paintBy(cap, (x, y, z) => {
        const rr = Math.hypot(y - R, z) / R;
        // 나이테
        const ring = 0.5 + 0.5 * Math.sin(rr * 22);
        return new THREE.Color(0xa3835c).lerp(new THREE.Color(0xd2b48a), ring * 0.6).lerp(new THREE.Color(0x5a3e2c), rr > 0.85 ? 0.8 : 0);
      }),
    );
  }
  for (let i = 0; i < stubCount; i++) {
    const stub = new THREE.CylinderGeometry(0.05, 0.09, 0.45, 5);
    stub.translate(0, 0.22, 0);
    stub.rotateX((r.next() - 0.5) * 1.6);
    stub.rotateZ((r.next() - 0.5) * 0.8);
    stub.translate((r.next() - 0.5) * length * 0.8, R * 1.6, (r.next() - 0.5) * 0.3);
    parts.push(paint(stub, 0x4a3326));
  }
  // 이끼 덩어리
  for (let i = 0; i < Math.ceil(length / 1.2); i++) {
    const moss = new THREE.IcosahedronGeometry(0.22, 0);
    moss.scale(1.6, 0.45, 1.1);
    moss.translate((r.next() - 0.5) * length * 0.85, R * 2 - 0.02, (r.next() - 0.5) * 0.25);
    parts.push(paint(moss, r.chance(0.5) ? 0x4f8a48 : 0x3d6e3c));
  }
  return mergeGeometries(parts);
}

function makeBranchGeometry() {
  const r = createRng(55);
  const parts = [];
  // 활처럼 휘어 길을 가로지르는 가지(머리 높이). 양 끝은 차선 경계에 박혀 있어 옆 차선을 막지 않고,
  // 카메라 높이(3m)보다 낮아 시야를 가리지 않는다.
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.22, -0.05, 0.05),
    new THREE.Vector3(-1.17, 0.8, 0.02),
    new THREE.Vector3(-0.95, 1.36, 0),
    new THREE.Vector3(-0.2, 1.52, 0),
    new THREE.Vector3(0.6, 1.47, 0),
    new THREE.Vector3(1.08, 1.12, 0.02),
    new THREE.Vector3(1.22, -0.05, 0.05),
  ]);
  const bough = new THREE.TubeGeometry(curve, 28, 0.1, 6, false);
  parts.push(paintBy(bough, (x, y) => new THREE.Color(y > 1.3 ? 0x5a4030 : 0x45312a)));
  // 위로 뻗은 잔가지
  for (const [x, a] of [
    [-0.6, 0.5],
    [0.35, -0.4],
  ]) {
    const twig = new THREE.CylinderGeometry(0.025, 0.05, 0.6, 5);
    twig.translate(0, 0.3, 0);
    twig.rotateZ(a);
    twig.translate(x, 1.48, 0);
    parts.push(paint(twig, 0x4a3428));
  }
  // 늘어진 잎 뭉치: 아래 끝이 1.05m 정도 — 서 있으면 머리에 걸리는 높이
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.IcosahedronGeometry(0.3, 0);
    leaf.scale(1.25, 0.75, 1.0);
    const x = -0.85 + (i / 6) * 1.7 + (r.next() - 0.5) * 0.12;
    leaf.translate(x, 1.3 + r.next() * 0.08 - Math.abs(x) * 0.12, (r.next() - 0.5) * 0.18);
    parts.push(paintBy(leaf, (px, py) => new THREE.Color(py > 1.34 ? 0x3f7a4a : 0x214a34)));
  }
  // 늘어진 이끼 가닥
  for (let i = 0; i < 6; i++) {
    const strand = new THREE.ConeGeometry(0.05, 0.38, 4);
    strand.rotateX(Math.PI);
    strand.translate(-0.8 + i * 0.32 + (r.next() - 0.5) * 0.1, 1.2, 0.05);
    parts.push(paint(strand, 0x6a9a62));
  }
  return mergeGeometries(parts);
}

function makeRockGeometry() {
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  // 같은 위치 버텍스는 같은 변위를 받도록 위치 해시로 노이즈
  const h = (x, y, z) => {
    const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
    return s - Math.floor(s);
  };
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 0.84 + h(+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)) * 0.2;
    v.multiplyScalar(k);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.scale(0.95, 0.95, 0.78);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.translate(0, -geo.boundingBox.min.y, 0);
  const stone = new THREE.Color(0x5b6577);
  const stoneDark = new THREE.Color(0x3c4352);
  const moss = new THREE.Color(0x4f8a48);
  const painted = paintBy(geo, (x, y, z) => {
    const n = h(Math.round(x * 3), Math.round(y * 3), Math.round(z * 3));
    if (y > 1.25 + n * 0.25) return moss.clone().lerp(new THREE.Color(0x6fa35e), n * 0.5);
    return stoneDark.clone().lerp(stone, 0.35 + n * 0.65);
  });
  // 밑동 자갈
  const parts = [painted];
  for (const [x, z, s] of [
    [0.75, 0.35, 0.22],
    [-0.7, -0.3, 0.18],
    [0.2, 0.62, 0.15],
  ]) {
    const pb = new THREE.IcosahedronGeometry(s, 0);
    pb.translate(x, s * 0.5, z);
    parts.push(paint(pb, 0x4a5262));
  }
  return mergeGeometries(parts);
}
