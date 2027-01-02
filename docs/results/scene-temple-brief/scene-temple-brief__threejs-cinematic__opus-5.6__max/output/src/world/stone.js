// 돌로 된 모든 것: 블록 건축 + 조각 메시 배치
import * as THREE from 'three';
import { buildPath, buildCorridor, buildChamber, STATUES, PANELS, COLOSSI } from './temple.js';
import { sculptGeometry, decodeBake } from '../assets.js';
import { block, sculpt } from '../materials.js';
import { L } from '../layout.js';
import { CFG } from '../quality.js';
import { heapGeometry } from './heap.js';
import { groundGeometry } from './ground.js';
import { goldMat } from './treasure.js';
import { groundMat } from './jungle.js';
import { lighten, splitMesh } from '../lib/lod.js';

/** 정적 석재 목록. 이름 순서가 곧 베이크 데이터의 순서다(브라우저와 오프라인 베이크가 같은 코드를 쓴다). */
export function staticList(sc) {
  STATUES.length = 0; PANELS.length = 0; const out = []; const M = (o) => { const e = new THREE.Euler(0, o.ry, 0); return new THREE.Matrix4().compose(new THREE.Vector3(o.x, o.y, o.z), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3((o.s || 1) * (o.flip || 1), o.s || 1, o.s || 1)); };
  out.push({ name: 'path', zone: 0, builder: buildPath() }); out.push({ name: 'facade', zone: 0, sculpt: 'facade', m: new THREE.Matrix4(), seed: 0.0 });
  out.push({ name: 'corridor', zone: 1, builder: buildCorridor() });
  STATUES.forEach((o, i) => out.push({ name: 'guard' + i, zone: 1, sculpt: 'guardian', m: M(o), seed: 1.3 + i * 2.1 })); PANELS.forEach((o, i) => out.push({ name: 'panel' + i, zone: 1, sculpt: 'panel', m: M(o), seed: 3.7 + i * 1.7 }));
  const c = buildChamber(); out.push({ name: 'chamber', zone: 2, builder: c.B, topY: c.topY, altarTop: c.altarTop });
  COLOSSI.forEach((o, i) => out.push({ name: 'giant' + i, zone: 2, sculpt: 'guardian', m: M(o), seed: 6.1 + i * 1.9 }));
  // 금으로 된 것들도 AO와 반사광을 굽는다
  const k = L.mask; out.push({ name: 'mask', zone: 2, gold: 1, sculpt: 'mask', m: new THREE.Matrix4().compose(new THREE.Vector3(k.x, k.y, k.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(k.tilt, 0, 0)), new THREE.Vector3(k.s, k.s, k.s)) });
  for (const sx of [-1, 1]) out.push({ name: 'idol' + (sx < 0 ? 'L' : 'R'), zone: 2, gold: 2, sculpt: 'guardian', m: M({ x: sx * 1.52, y: L.isl.top + 0.30, z: k.z - 0.10, ry: -sx * 0.30, s: 0.50, flip: sx }) });
  out.push({ name: 'heap', zone: 2, gold: 3, geom: heapGeometry() }); out.push({ name: 'ground', zone: 0, ground: 1, geom: groundGeometry() });
  return out;
}
/** 항목의 삼각형 번호와 정점 수 */
export const indexOf = (it, sc) => it.builder ? [it.builder.idx.subarray(0, it.builder.ni), it.builder.nv] : it.geom ? [it.geom.index.array, it.geom.attributes.position.count] : [sc[it.sculpt].idx, sc[it.sculpt].nv];
const ORDER = { facade: 1, ground: 1, corridor: 1, chamber: 3 };
export function addStone(groups, sc, bake) {
  const list = staticList(sc); const mats = { b0: block(0), b1: block(1), b2: block(2) }; const info = {}; let off = 0;
  for (const it of list) {
    let g, mat; const nv = it.builder ? it.builder.nv : it.geom ? it.geom.attributes.position.count : sc[it.sculpt].nv;
    if (it.builder) { g = it.builder.geometry(); mat = mats['b' + it.zone]; } else if (it.geom) { g = it.geom; if (it.gold) { g.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(nv), 1)); mat = goldMat(0.6, 'HEAP'); } else mat = groundMat(); } else if (it.gold) { g = sculptGeometry(sc[it.sculpt]); if (it.gold === 2) g.setAttribute('aMat', new THREE.BufferAttribute(sc[it.sculpt].a.m.array.map((v) => (v > 0.6 && v < 1.3 ? 2 : 0)), 1)); mat = goldMat(it.gold === 1 ? 0.12 : 0.4, it.gold === 1 ? 'EYE_GLOW' : ''); } else { g = sculptGeometry(sc[it.sculpt]); mat = sculpt(it.zone, it.seed, it.sculpt === 'facade' ? { FACADE: 1 } : it.sculpt === 'guardian' ? { EYES: 1 } : {}); }
    const b = bake ? decodeBake(bake, off, indexOf(it, sc)[0], nv) : new Uint8Array(nv * 4).fill(150); off += nv; g.setAttribute('aBake', new THREE.BufferAttribute(b, 4, true));
    if (it.sculpt) { const c = sc[it.sculpt]; if (c.lod) g.setIndex(c.lod); else { lighten(g, Math.min(1, CFG.lod * ({ mask: 1.9, guardian: 1.6 }[it.sculpt] || 1))); c.lod = g.index; } } else lighten(g);
    const m = new THREE.Mesh(g, mat); m.renderOrder = ORDER[it.name] ?? [0, 0, 2][it.zone]; // 가까운 것부터 그려 가려질 벽을 덜 칠한다
    if (it.m) { m.matrixAutoUpdate = false; m.matrix.copy(it.m); } m.name = it.name; groups[['ext', 'cor', 'cha'][it.zone]].add(...(it.name === 'corridor' ? splitMesh(m, (x, y, z) => L.ribs.filter((r) => z < r + 0.3).length) : it.name === 'chamber' ? splitMesh(m, (x, y, z) => (Math.hypot(x - L.isl.x, z - L.isl.z) < L.isl.R + 0.3 && y < 1.2 ? 9 : Math.floor((Math.atan2(z - L.cha.z, x - L.cha.x) / Math.PI + 1) * 3.999))) : [m])); info[it.name] = m; if (it.topY) { info.topY = it.topY; info.altarTop = it.altarTop; }
  }
  // 내려닫히는 석문
  const dg = sculptGeometry(sc.door); dg.setAttribute('aBake', new THREE.BufferAttribute(new Uint8Array(sc.door.nv * 4).map((_, i) => (i % 4 === 3 ? 235 : 0)), 4, true)); lighten(dg); const door = new THREE.Mesh(dg, sculpt(1, 9.1, { DOOR_K: '.16' })); door.position.set(0, 1, L.slabZ); door.frustumCulled = false; groups.cor.add(door); info.door = door;
  return info;
}
