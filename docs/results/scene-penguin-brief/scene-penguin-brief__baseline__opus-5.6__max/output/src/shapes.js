// 모델을 전부 코드로 빚는다. 외부 3D 에셋은 쓰지 않는다.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { lerp } from './anim.js';

// ── 거리 함수(SDF) ──────────────────────────────────────────
export const sdEllipsoid = (x, y, z, c, r) => {
  const px = x - c[0], py = y - c[1], pz = z - c[2];
  const k0 = Math.hypot(px / r[0], py / r[1], pz / r[2]);
  const k1 = Math.hypot(px / r[0] ** 2, py / r[1] ** 2, pz / r[2] ** 2);
  return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
export const sdSphere = (x, y, z, c, r) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r;
/** 두 덩어리를 찰흙처럼 부드럽게 이어 붙인다 */
export const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * k) / 4;
};

/** origin 에서 dir 방향으로 나가며 표면과 만나는 거리 */
export function rayToSurface(sdf, o, d, reach = 1.6) {
  let lo = 0, hi = reach;
  for (let i = 0; i < 26; i++) {
    const m = (lo + hi) / 2;
    if (sdf(o[0] + d[0] * m, o[1] + d[1] * m, o[2] + d[2] * m) < 0) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

export function sdfNormal(sdf, x, y, z) {
  const h = 1e-3;
  const n = new THREE.Vector3(
    sdf(x + h, y, z) - sdf(x - h, y, z),
    sdf(x, y + h, z) - sdf(x, y - h, z),
    sdf(x, y, z + h) - sdf(x, y, z - h),
  );
  return n.normalize();
}

/**
 * 거리 함수로 정의한 덩어리를 매끈한 메시로 만든다.
 * bottom→top 축에서 바깥으로 광선을 쏘아 표면을 찾는다.
 */
export function sdfSurface({ sdf, bottom, top, segs = 72, rows = [18, 14, 24] }) {
  const pos = [], nor = [], idx = [];
  const put = (o, d) => {
    const t = rayToSurface(sdf, o, d);
    const p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
    const n = sdfNormal(sdf, ...p);
    pos.push(...p);
    nor.push(n.x, n.y, n.z);
  };
  const lines = [];
  for (let i = 1; i < rows[0]; i++) lines.push([bottom, -Math.PI / 2 + (Math.PI / 2) * (i / rows[0])]);
  for (let i = 0; i <= rows[1]; i++) lines.push([bottom.map((v, k) => lerp(v, top[k], i / rows[1])), 0]);
  for (let i = 1; i < rows[2]; i++) lines.push([top, (Math.PI / 2) * (i / rows[2])]);

  put(bottom, [0, -1, 0]);
  for (const [o, e] of lines) {
    for (let j = 0; j < segs; j++) {
      const u = (j / segs) * Math.PI * 2;
      put(o, [Math.sin(u) * Math.cos(e), Math.sin(e), Math.cos(u) * Math.cos(e)]);
    }
  }
  put(top, [0, 1, 0]);

  const at = (r, j) => 1 + r * segs + (j % segs);
  const last = 1 + lines.length * segs;
  for (let j = 0; j < segs; j++) {
    idx.push(0, at(0, j + 1), at(0, j));
    for (let r = 0; r < lines.length - 1; r++) {
      idx.push(at(r, j), at(r, j + 1), at(r + 1, j + 1), at(r, j), at(r + 1, j + 1), at(r + 1, j));
    }
    idx.push(at(lines.length - 1, j), at(lines.length - 1, j + 1), last);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/**
 * 거리 함수를 격자로 훑어 메시로 만든다 (surface nets).
 * 물보라처럼 가운데가 뚫리고 가지가 많은 모양은 축에서 광선을 쏘는 방식으로 만들 수 없어서 이걸 쓴다.
 */
export function sdfVolume(sdf, lo, hi, cell) {
  const [nx, ny, nz] = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / cell) + 1);
  const id = (i, j, k) => i + nx * (j + ny * k);
  const f = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++) {
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) f[id(i, j, k)] = sdf(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
    }
  }
  const step = [1, nx, nx * ny]; // x, y, z 로 한 칸 옮길 때의 번호 차이
  const corners = Array.from({ length: 8 }, (_, c) => [c & 1, (c >> 1) & 1, c >> 2]);
  const edges = corners.flatMap((a, i) => corners.map((b, j) => [i, j]).filter(([, j]) => j > i && a.reduce((n, v, k) => n + Math.abs(v - corners[j][k]), 0) === 1));
  const offset = corners.map(([x, y, z]) => x + y * step[1] + z * step[2]);
  const vertex = new Int32Array(f.length).fill(-1);
  const pos = [], nor = [], idx = [];
  for (let k = 0; k < nz - 1; k++) {
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const o = id(i, j, k);
        let inside = 0;
        for (const c of offset) inside += f[o + c] < 0 ? 1 : 0;
        if (inside === 0 || inside === 8) continue;
        // 칸 안에서 표면이 지나는 점들의 평균
        const at = [0, 0, 0];
        let n = 0;
        for (const [a, b] of edges) {
          const fa = f[o + offset[a]], fb = f[o + offset[b]];
          if (fa < 0 === fb < 0) continue;
          const t = fa / (fa - fb);
          for (let d = 0; d < 3; d++) at[d] += lerp(corners[a][d], corners[b][d], t);
          n++;
        }
        const q = [i, j, k].map((v, d) => lo[d] + (v + at[d] / n) * cell);
        const g = sdfNormal(sdf, ...q);
        vertex[o] = pos.length / 3;
        pos.push(...q);
        nor.push(g.x, g.y, g.z);
      }
    }
  }
  // 부호가 바뀌는 격자 변마다 둘레의 네 칸을 사각형으로 잇는다
  for (let k = 1; k < nz - 1; k++) {
    for (let j = 1; j < ny - 1; j++) {
      for (let i = 1; i < nx - 1; i++) {
        const o = id(i, j, k);
        for (let d = 0; d < 3; d++) {
          const inA = f[o] < 0;
          if (inA === f[o + step[d]] < 0) continue;
          const u = step[(d + 1) % 3], v = step[(d + 2) % 3];
          const a = vertex[o - u - v], b = vertex[o - v], c = vertex[o], e = vertex[o - u];
          if (inA) idx.push(a, b, c, a, c, e);
          else idx.push(a, c, b, a, e, c);
        }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

function signedVolume(g) {
  const p = g.attributes.position, ix = g.index.array;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  let v = 0;
  for (let i = 0; i < ix.length; i += 3) {
    a.fromBufferAttribute(p, ix[i]);
    b.fromBufferAttribute(p, ix[i + 1]);
    c.fromBufferAttribute(p, ix[i + 2]);
    v += a.dot(b.cross(c));
  }
  return v;
}

function faceOutward(g) {
  if (signedVolume(g) < 0) {
    const ix = g.index.array;
    for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]];
  }
  g.computeVertexNormals();
  return g;
}

/** f(s, θ) → [x, y, z]. s=0 과 s=1 에서 한 점으로 모이는 매끈한 덩어리 (날개, 부리, 깃털 등) */
export function blob(f, rings = 18, segs = 20) {
  const pos = [...f(0, 0)], idx = [];
  for (let i = 1; i < rings; i++) {
    for (let j = 0; j < segs; j++) pos.push(...f(i / rings, (j / segs) * Math.PI * 2));
  }
  pos.push(...f(1, 0));
  const at = (r, j) => 1 + (r - 1) * segs + (j % segs);
  const last = 1 + (rings - 1) * segs;
  for (let j = 0; j < segs; j++) {
    idx.push(0, at(1, j), at(1, j + 1));
    for (let r = 1; r < rings - 1; r++) {
      idx.push(at(r, j), at(r + 1, j + 1), at(r, j + 1), at(r, j), at(r + 1, j), at(r + 1, j + 1));
    }
    idx.push(at(rings - 1, j), last, at(rings - 1, j + 1));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return faceOutward(g);
}

/** 동그란 공. three 의 이십면체는 면마다 점을 따로 두므로, 같은 자리의 점을 합쳐 계산을 6분의 1로 줄인다 */
export const ball = () => mergeVertices(new THREE.IcosahedronGeometry(1, 3).deleteAttribute('uv'));

/** 고리 모양 (목끈, 물고기 입술). f(u, v) → [x, y, z], u 와 v 모두 한 바퀴 */
export function ring(f, nu = 48, nv = 12) {
  const pos = [], idx = [];
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) pos.push(...f((i / nu) * Math.PI * 2, (j / nv) * Math.PI * 2));
  }
  const at = (i, j) => (i % nu) * nv + (j % nv);
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      idx.push(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return faceOutward(g);
}

/** 납작한 그림을 도톰하게 부풀린다 (지느러미). 외곽선이 끊기지 않게 법선을 부드럽게 만든다 */
export function puffy(shape, { depth = 0.02, bevel = 0.02, steps = 3, curve = 10 } = {}) {
  let g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel * 0.5,
    bevelSegments: steps,
    curveSegments: curve,
  });
  g.translate(0, 0, -depth / 2);
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  g.clearGroups();
  g = mergeVertices(g, 1e-4);
  g.computeVertexNormals();
  return g;
}

/** 꼭짓점마다 어느 뼈를 얼마나 따라갈지 정한다. weigh(x,y,z) → [[뼈 번호, 비율], ...] */
export function skinBy(g, weigh) {
  const p = g.attributes.position;
  const si = new Uint16Array(p.count * 4), sw = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) {
    weigh(p.getX(i), p.getY(i), p.getZ(i)).forEach(([b, w], k) => {
      si[i * 4 + k] = b;
      sw[i * 4 + k] = w;
    });
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  return g;
}

/** 여러 점을 잇는 부드러운 닫힌 윤곽 */
export function smoothShape(points) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal');
  return new THREE.Shape(curve.getPoints(points.length * 8).map((p) => new THREE.Vector2(p.x, p.y)));
}
