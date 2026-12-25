// 지오메트리 헬퍼: 병합 빌더, 기둥, 잔해, 부조 판, 잎
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { fbm3, noise3, rng } from "./noise.js";
import { sampleHeight } from "./textures.js";

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();

export function mat4(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, order = "XYZ") {
  _e.set(rx, ry, rz, order);
  _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
}

function strip(geo) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
  return g;
}

/** 같은 재질·청크끼리 지오메트리를 합쳐 드로우콜을 줄인다. */
export class Builder {
  constructor() {
    this.lists = new Map();
  }
  add(geo, mat, matrix, { cast = true, receive = true, chunk = 0 } = {}) {
    const key = `${mat.uuid}|${cast}|${receive}|${chunk}`;
    if (!this.lists.has(key)) this.lists.set(key, { mat, cast, receive, geos: [] });
    const g = strip(geo);
    if (matrix) g.applyMatrix4(matrix);
    this.lists.get(key).geos.push(g);
  }
  box(mat, x0, x1, y0, y1, z0, z1, opts) {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    this.add(g, mat, mat4((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), opts);
  }
  build(parent) {
    const meshes = [];
    for (const { mat, cast, receive, geos } of this.lists.values()) {
      const merged = mergeGeometries(geos, false);
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      mesh.matrixAutoUpdate = false;
      parent.add(mesh);
      meshes.push(mesh);
    }
    this.lists.clear();
    return meshes;
  }
}

/** 깎이고 이 빠진 돌덩이 (상자 기반) */
export function chippedBlock(w, h, d, seed, amt = 0.05) {
  let g = new THREE.BoxGeometry(w, h, d, 4, 3, 3);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = fbm3(x * 2.1 + seed, y * 2.1, z * 2.1, 3, seed) - 0.5;
    const k = 1 + n * amt * 4 / Math.max(0.3, Math.min(w, h, d));
    const ex = Math.abs(x) / (w / 2), ey = Math.abs(y) / (h / 2), ez = Math.abs(z) / (d / 2);
    const corner = Math.max(0, ex + ey + ez - 2.2) * 0.25; // 모서리 마모
    p.setXYZ(i, x * (k - corner), y * (k - corner), z * (k - corner));
  }
  g.computeVertexNormals();
  return g;
}

/** 둥근 잔해 */
export function rubble(seed, detail = 1) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = fbm3(x * 1.5 + seed * 3.1, y * 1.5, z * 1.5, 3, seed);
    const k = 0.7 + n * 0.6;
    p.setXYZ(i, x * k, y * k * 0.75, z * k);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * 원기둥 드럼 하나: 세로 홈 + 침식 + (부러졌으면) 들쭉날쭉한 윗면
 */
export function drumGeo(h, r, seed, { flutes = 12, broken = false, breakDepth = 0.4 } = {}) {
  const hs = Math.max(4, Math.round(h * 6));
  let g = new THREE.CylinderGeometry(r, r, h, 36, hs, false);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const ox = p.getX(i), oy = p.getY(i), oz = p.getZ(i);
    let x = ox, y = oy, z = oz;
    const yy = oy + h / 2;
    const rr = Math.hypot(ox, oz);
    if (rr > r * 0.98) {
      const a = Math.atan2(ox, oz);
      const flute = 1 - 0.045 * Math.pow(Math.abs(Math.sin(a * flutes * 0.5)), 0.5);
      const ero = 1 + (fbm3(ox * 4 + seed, oy * 4, oz * 4, 3, seed) - 0.5) * 0.16;
      const endD = Math.min(yy, h - yy);
      const chamfer = 1 - 0.07 * Math.max(0, 1 - endD / 0.06);
      const k = flute * ero * chamfer;
      x *= k; z *= k;
    }
    if (broken) {
      const n = fbm3(ox * 2.3 + seed, 0, oz * 2.3, 3, seed + 7);
      const top = h / 2 - breakDepth * (0.2 + n * 1.2);
      if (yy > h - 0.001) y = top;
      else if (y > top) y = top - 0.01;
    }
    p.setXYZ(i, x, y, z);
  }
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g, 1e-4);
  g.computeVertexNormals();
  g.translate(0, h / 2, 0);
  return g;
}

/**
 * 부조 판: 높이맵을 실제 지오메트리 돌출로 바꾼다. XY 평면, +Z 방향으로 튀어나옴.
 */
export function reliefPanel(hm, w, h, depth, segX, segY, seed = 1) {
  const g = new THREE.PlaneGeometry(w, h, segX, segY);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    const edge = u <= 0.0001 || u >= 0.9999 || v <= 0.0001 || v >= 0.9999;
    let z = edge ? 0 : sampleHeight(hm, u, v) * depth;
    const x = p.getX(i), y = p.getY(i);
    z += (noise3(x * 9 + seed, y * 9, seed, seed) - 0.5) * 0.008;
    if (edge) z = 0;
    p.setZ(i, z);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * 잎 지오메트리: 줄기(원점)에서 +Y로 뻗고, 길이 방향으로 -Z로 처지며, 폭 방향으로 오목.
 * uv.x = 폭(0..1), uv.y = 길이(0 줄기 → 1 끝)
 */
export function leafGeometry(len, wid, segL, segW, droop, cup) {
  const pos = [], uvs = [], idx = [];
  for (let i = 0; i <= segL; i++) {
    const a = i / segL;
    const w = wid * 0.5 * Math.pow(Math.sin(Math.PI * Math.pow(a, 0.72)), 0.85) + 0.006;
    for (let j = 0; j <= segW; j++) {
      const b = (j / segW) * 2 - 1;
      const x = b * w;
      const y = a * len * (1 - 0.12 * a * droop);
      const z = -droop * a * a * len + cup * b * b * w * 0.7;
      pos.push(x, y, z);
      uvs.push(j / segW, a);
    }
  }
  const row = segW + 1;
  for (let i = 0; i < segL; i++)
    for (let j = 0; j < segW; j++) {
      const a = i * row + j, b = a + 1, c = a + row, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** 수평 방향(dx,dz)으로 뻗는 잎의 행렬. pitch: 수평에서 위로 올라간 각(라디안) */
export function leafMatrix(x, y, z, dirAngle, pitch, roll, scale) {
  // 잎의 +Y를 앞으로 눕히기: X축 -(π/2 - pitch) 회전, 이후 Y축으로 방향 회전
  _e.set(-(Math.PI / 2 - pitch), dirAngle, roll, "YXZ");
  _q.setFromEuler(_e);
  return new THREE.Matrix4().compose(_p.set(x, y, z), _q, _s.set(scale, scale, scale));
}

export function randomIn(r, a, b) {
  return a + (b - a) * r();
}
export { rng };
