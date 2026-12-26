// 장애물: 같은 모양은 InstancedMesh 하나로 그리고, 엔티티 객체는 풀에서 재사용한다.
import * as THREE from 'three';
import { addRim, paint, merge, jitter } from './gfx.js';
import { OB, WIDE_HX, laneX } from './config.js';
import { PATH_HALF } from './world.js';

const BARK = new THREE.Color('#7a5638'), BARK_DK = new THREE.Color('#3a271b');
const MOSS = new THREE.Color('#4f7d45'), RING = new THREE.Color('#d9b98a'), RING_DK = new THREE.Color('#8a6845');
const LEAF = new THREE.Color('#24502f'), LEAF_LT = new THREE.Color('#86c27a');

function logGeometry(len) {
  const parts = [];
  const r = 0.42;
  const body = new THREE.CylinderGeometry(r, r * 1.05, len, 16, Math.max(2, Math.round(len * 2)), false);
  body.rotateZ(Math.PI / 2); body.translate(0, r, 0);
  parts.push(paint(body, (c, p, n) => {
    if (Math.abs(n.x) > 0.9) { // 잘린 면: 나이테 동심원 (밝게 → 정면에서도 모양이 읽힘)
      const d = Math.hypot(p.y - r, p.z) / r;
      c.copy(RING).lerp(RING_DK, Math.min(1, d * d * 1.1));
      return;
    }
    const stripe = 0.75 + 0.25 * Math.sin(Math.atan2(p.z, p.y - r) * 9 + p.x * 1.3);
    c.copy(BARK_DK).lerp(BARK, stripe);
    if (n.y > 0.55) c.lerp(MOSS, (n.y - 0.55) * 1.6);   // 윗면 이끼
  }));
  // 짧은 가지 그루터기
  const stubs = len > 4 ? [[-2.8, 0.7], [1.6, -0.6], [3.6, 0.5]] : [[-0.6, 0.65], [0.7, -0.7]];
  for (const [x, a] of stubs) {
    const st = new THREE.CylinderGeometry(0.06, 0.1, 0.45, 6); st.translate(0, 0.22, 0);
    st.rotateX(a); st.translate(x, r + 0.25, 0);
    parts.push(paint(st, (c) => c.copy(BARK)));
  }
  return merge(parts);
}

function rockGeometry() {
  let g = new THREE.IcosahedronGeometry(1, 1);
  g = jitter(g, 0.28, 3.1);
  g.scale(0.98, 1.05, 0.82); g.translate(0, 1.0, 0);
  return paint(g, (c, p, n) => {
    const t = Math.sin(p.x * 3.1 + p.y * 2.3) * 0.5 + 0.5;
    c.set('#5f6b7a').lerp(new THREE.Color('#8592a3'), t * 0.5);
    if (n.y > 0.35) c.lerp(MOSS, Math.min(1, (n.y - 0.35) * 1.8));
    if (p.y < 0.3) c.multiplyScalar(0.6);
  });
}

// 납작한 잎 덩어리 (여러 장이 겹친 잎사귀처럼)
function leafCluster(x, y, z, s, k) {
  const b = new THREE.IcosahedronGeometry(s, 1);
  b.scale(1.25, 0.55, 0.95); b.rotateZ((hashK(k) - 0.5) * 0.6); b.translate(x, y, z);
  const tone = 0.15 + hashK(k + 7) * 0.25;
  return paint(b, (c, p, n) => c.copy(LEAF).lerp(LEAF_LT, Math.max(0, n.y) * 0.6 + tone));
}
const hashK = (k) => { const s = Math.sin(k * 91.7 + 13.1) * 43758.5; return s - Math.floor(s); };

// 낮게 드리운 가지: 살짝 처진 큰 가지 + 잎 덩어리 + 아래로 늘어진 이끼 (머리 높이를 또렷하게)
function branchGeometry(wide) {
  const parts = [];
  const span = wide ? (PATH_HALF + 1.6) * 2 : 2.8;
  const y = 1.36;
  const segs = wide ? 6 : 2;
  const sag = (x) => y + 0.12 * (1 - Math.pow((2 * x) / span, 2)) * (wide ? -1 : 1) + (wide ? 0.12 : 0);
  for (let i = 0; i < segs; i++) {
    const x0 = -span / 2 + (span * i) / segs, x1 = -span / 2 + (span * (i + 1)) / segs;
    const a = new THREE.Vector3(x0, sag(x0), 0), b = new THREE.Vector3(x1, sag(x1), 0);
    const len = a.distanceTo(b);
    const g = new THREE.CylinderGeometry(0.17, 0.2, len + 0.05, 9, 1);
    g.rotateZ(Math.PI / 2);
    g.rotateZ(Math.atan2(b.y - a.y, b.x - a.x));
    g.translate((x0 + x1) / 2, (a.y + b.y) / 2, 0);
    parts.push(paint(g, (c, p, n) => { c.copy(BARK_DK).lerp(BARK, 0.35 + 0.65 * Math.max(0, n.y)); }));
  }
  const n = wide ? 16 : 5;
  for (let i = 0; i < n; i++) {
    const x = -span / 2 + 0.25 + ((span - 0.5) * (i + 0.5)) / n;
    const yy = sag(x);
    parts.push(leafCluster(x, yy - 0.05, (i % 2 ? 0.14 : -0.12), 0.36 + hashK(i) * 0.1, i));
    parts.push(leafCluster(x + 0.2, yy + 0.24, -0.05, 0.34, i + 30));
    parts.push(leafCluster(x - 0.1, yy + 0.5, 0.08, 0.26, i + 60));
    // 늘어진 연녹색 지의류 가닥 — 달빛을 받아 밝게, 머리 높이 밑선을 또렷하게
    for (let j = 0; j < 2; j++) {
      const L = 0.26 + hashK(i * 3 + j) * 0.12;
      const m = new THREE.ConeGeometry(0.05, L, 4); m.rotateX(Math.PI);
      m.translate(x - 0.15 + j * 0.3, yy - 0.2 - L / 2 + 0.08, 0.16 - j * 0.3);
      parts.push(paint(m, (c) => c.set('#c4e6c0')));
    }
  }
  if (wide) {
    // 양쪽 길가의 나무 줄기에 걸침
    for (const sx of [-1, 1]) {
      const tr = new THREE.CylinderGeometry(0.38, 0.5, 12, 8); tr.translate(sx * (PATH_HALF + 1.6), 6, 0);
      parts.push(paint(tr, (c, p, nn) => c.copy(BARK_DK).lerp(BARK, 0.3 + 0.3 * Math.max(0, -nn.z))));
    }
  }
  return merge(parts);
}

// 한 차선 가지를 위쪽 나무에 매다는 덩굴 (림 라이트 없이 어둡게 — 장애물 실루엣과 구분)
function vineGeometry() {
  const parts = [];
  const span = 2.8, y = 1.36;
  for (const sx of [-1, 1]) {
    const x = sx * (span / 2 - 0.3);
    const v = new THREE.CylinderGeometry(0.03, 0.045, 9, 4); v.translate(x, y + 4.5, 0);
    parts.push(paint(v, (c) => c.set('#16241b')));
    for (let k = 0; k < 3; k++) {
      const l = new THREE.IcosahedronGeometry(0.14, 0); l.scale(1.2, 0.6, 1); l.translate(x + (k % 2 ? 0.08 : -0.08), y + 1.0 + k * 0.9, 0);
      parts.push(paint(l, (c) => c.set('#1d3a28')));
    }
  }
  return merge(parts);
}

const KINDS = ['log1', 'log3', 'rock', 'branch1', 'branch3'];

export class Obstacles {
  constructor(scene) {
    const mk = (geo, cap, rim) => {
      const mat = addRim(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0 }), rim);
      const m = new THREE.InstancedMesh(geo, mat, cap);
      m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      m.setColorAt(0, new THREE.Color(1, 1, 1));   // instanceColor 를 미리 만들어 셰이더 재컴파일 방지
      m.count = 0;
      scene.add(m);
      return m;
    };
    this.mesh = {
      log1: mk(logGeometry(2.3), 24, { strength: 0.7, power: 2.0, top: 0.5, lift: 0.2 }),
      log3: mk(logGeometry((PATH_HALF + 0.9) * 2), 8, { strength: 0.7, power: 2.0, top: 0.5, lift: 0.2 }),
      rock: mk(rockGeometry(), 40, { strength: 0.6, power: 2.4, top: 0.55, lift: 0.14 }),
      branch1: mk(branchGeometry(false), 20, { strength: 0.55, power: 2.3, top: 0.4, lift: 0.22 }),
      branch3: mk(branchGeometry(true), 8, { strength: 0.55, power: 2.3, top: 0.4, lift: 0.22 }),
    };
    this.vines = new THREE.InstancedMesh(vineGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true }), 20);
    this.vines.frustumCulled = false; this.vines.count = 0;
    scene.add(this.vines);
    this.active = [];
    this.pool = [];
    this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler();
    this.p = new THREE.Vector3(); this.sc = new THREE.Vector3(); this.col = new THREE.Color();
  }

  _get() { return this.pool.pop() || {}; }

  // 배치기 줄 → 장애물 엔티티
  addRow(row, rng) {
    const add = (type, kind, x, hx) => {
      const o = this._get();
      const sp = OB[type];
      o.type = type; o.kind = kind; o.s = row.s; o.x = x; o.hx = hx; o.hd = sp.hd; o.y0 = sp.y0; o.y1 = sp.y1;
      o.hit = false; o.smash = 0; o.rowId = row.id;
      o.ry = kind === 'rock' ? rng() * 6.28 : (rng() - 0.5) * (kind === 'log1' ? 0.12 : 0.04);
      o.scale = kind === 'rock' ? 0.92 + rng() * 0.16 : 1;
      o.tint = 0.85 + rng() * 0.25;
      this.active.push(o);
    };
    if (row.wide === 'log') add('log', 'log3', 0, WIDE_HX);
    else if (row.wide === 'branch') add('branch', 'branch3', 0, WIDE_HX);
    else row.cells.forEach((c, i) => {
      if (!c) return;
      add(c, c === 'log' ? 'log1' : c === 'branch' ? 'branch1' : 'rock', laneX(i), OB[c].hx);
    });
  }

  despawn(dist, behind) {
    for (let i = this.active.length - 1; i >= 0; i--) {
      const o = this.active[i];
      if (o.s < dist - behind || o.smash >= 1) { this.pool.push(o); this.active.splice(i, 1); }
    }
  }

  clear() { while (this.active.length) this.pool.push(this.active.pop()); this.sync(0); }

  sync(dist) {
    const counts = {};
    for (const k of KINDS) counts[k] = 0;
    const { m4, q, e, p, sc, col } = this;
    for (const o of this.active) {
      const mesh = this.mesh[o.kind];
      const i = counts[o.kind]++;
      if (i >= mesh.instanceMatrix.count) continue;
      const shrink = 1 - o.smash;
      p.set(o.x, 0, -(o.s - dist));
      e.set(0, o.ry, o.smash * 0.6); q.setFromEuler(e);
      sc.setScalar(o.scale * Math.max(0.001, shrink));
      m4.compose(p, q, sc);
      mesh.setMatrixAt(i, m4);
      col.setScalar(o.tint);
      mesh.setColorAt(i, col);
      if (o.kind === 'branch1' && i < this.vines.instanceMatrix.count) this.vines.setMatrixAt(i, m4);
    }
    this.vines.count = Math.min(counts.branch1, this.vines.instanceMatrix.count);
    this.vines.instanceMatrix.needsUpdate = true;
    for (const k of KINDS) {
      const mesh = this.mesh[k];
      mesh.count = Math.min(counts[k], mesh.instanceMatrix.count);
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
}
