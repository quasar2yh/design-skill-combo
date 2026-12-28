/**
 * 여우의 몸. 뼈대와 살을 숫자로 적고, 부드럽게 이어 붙인 거리장(SDF)에서 메시를 뽑는다.
 * 좌표: 앞은 -Z, 위는 +Y, 단위는 미터. 네 발로 선 자세가 기본이다.
 */
import * as THREE from 'three';
import { clamp, lerp, smoothstep } from '../../core/math.js';

/** 관절. 좌우 대칭이라 다리와 귀는 오른쪽(+X)만 적는다. */
export const JOINT = {
  hip: [0, 0.76, 0.33],
  belly: [0, 0.75, 0.0],
  chest: [0, 0.74, -0.36],
  neck: [0, 0.84, -0.5],
  head: [0, 1.04, -0.7],
  nose: [0, 1.01, -1.082],
  ear: [0.09, 1.16, -0.775],
  earTip: [0.176, 1.425, -0.745],
  shoulder: [0.09, 0.69, -0.38],
  elbow: [0.102, 0.46, -0.3],
  wrist: [0.1, 0.225, -0.36],
  toeF: [0.1, 0.03, -0.405],
  thigh: [0.09, 0.75, 0.33],
  knee: [0.125, 0.475, 0.17],
  hock: [0.11, 0.26, 0.44],
  toeH: [0.108, 0.03, 0.36],
  tail: [0, 0.86, 0.52],
};

/** 뼈: [이름, 시작 관절, 끝 관절(방향), 좌우] */
export const BONES = [
  ['hip', 'hip', 'belly', 0],
  ['belly', 'belly', 'chest', 0],
  ['chest', 'chest', 'neck', 0],
  ['neck', 'neck', 'head', 0],
  ['head', 'head', 'nose', 0],
  ['earL', 'ear', 'earTip', -1],
  ['earR', 'ear', 'earTip', 1],
  ...[-1, 1].flatMap((side) => {
    const n = side < 0 ? 'L' : 'R';
    return [
      [`armF${n}`, 'shoulder', 'elbow', side],
      [`foreF${n}`, 'elbow', 'wrist', side],
      [`pawF${n}`, 'wrist', 'toeF', side],
      [`armH${n}`, 'thigh', 'knee', side],
      [`foreH${n}`, 'knee', 'hock', side],
      [`pawH${n}`, 'hock', 'toeH', side],
    ];
  }),
].map(([name, from, to, side]) => ({ name, from, to, side }));

export const BONE_INDEX = Object.fromEntries(BONES.map((b, i) => [b.name, i]));

export function jointAt(name, side, out = new THREE.Vector3()) {
  const [x, y, z] = JOINT[name];
  return out.set(side < 0 ? -x : x, y, z);
}

// ── 거리 함수 ────────────────────────────────────────────────

/** 양 끝 반지름이 다른 캡슐 */
function cone(p, a, b, r1, r2) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  const px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2];
  const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
  return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - lerp(r1, r2, t);
}

function ellipsoid(p, c, r) {
  const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
  const k0 = Math.hypot(x / r[0], y / r[1], z / r[2]);
  const k1 = Math.hypot(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
  return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
}

const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * h * k * (1 / 6);
};

const J = JOINT;

/** 살덩이: [거리 함수, 앞쪽과 이어지는 부드러움 k, 따라가는 뼈] */
const FLESH = [
  [(p) => ellipsoid(p, [0, 0.735, -0.32], [0.158, 0.205, 0.27]), 0.1, 'chest'],
  [(p) => ellipsoid(p, [0, 0.72, -0.5], [0.12, 0.17, 0.125]), 0.12, 'chest'],
  [(p) => ellipsoid(p, [0, 0.765, 0.0], [0.135, 0.152, 0.36]), 0.14, 'belly'],
  [(p) => ellipsoid(p, [0, 0.77, 0.33], [0.142, 0.165, 0.23]), 0.12, 'hip'],
  [(p) => cone(p, [0, 0.84, -0.46], [0, 1.03, -0.68], 0.142, 0.088), 0.12, 'neck'],
  [(p) => ellipsoid(p, [0, 0.8, -0.54], [0.106, 0.15, 0.105]), 0.1, 'chest'], // 가슴털
  [(p) => ellipsoid(p, [0, 1.1, -0.795], [0.148, 0.122, 0.132]), 0.055, 'head'],
  [(p) => ellipsoid(p, [0.108, 1.03, -0.765], [0.09, 0.08, 0.09]), 0.07, 'head'], // 볼털
  [(p) => cone(p, [0, 1.045, -0.87], J.nose, 0.07, 0.024), 0.06, 'head'],
  [(p) => cone(p, [0, 0.996, -0.86], [0, 0.981, -0.985], 0.044, 0.016), 0.04, 'head'],
  [(p) => cone(p, J.shoulder, J.elbow, 0.1, 0.055), 0.08, 'armF'],
  [(p) => cone(p, J.elbow, J.wrist, 0.052, 0.034), 0.04, 'foreF'],
  [(p) => cone(p, J.wrist, [0.1, 0.06, -0.375], 0.034, 0.03), 0.02, 'pawF'],
  [(p) => ellipsoid(p, [0.1, 0.033, -0.402], [0.038, 0.031, 0.064]), 0.03, 'pawF'],
  [(p) => cone(p, J.thigh, J.knee, 0.138, 0.074), 0.09, 'armH'],
  [(p) => cone(p, J.knee, J.hock, 0.066, 0.034), 0.045, 'foreH'],
  [(p) => cone(p, J.hock, [0.108, 0.06, 0.39], 0.033, 0.028), 0.02, 'pawH'],
  [(p) => ellipsoid(p, [0.108, 0.032, 0.36], [0.037, 0.03, 0.066]), 0.03, 'pawH'],
  [(p) => cone(p, [0, 0.8, 0.4], J.tail, 0.115, 0.06), 0.1, 'hip'],
];

/** 오른쪽 절반(x>=0)의 거리장 */
function field(p) {
  let d = FLESH[0][0](p);
  for (let i = 1; i < FLESH.length; i++) d = smin(d, FLESH[i][0](p), FLESH[i][1]);
  return d;
}

// ── 표면 추출(surface nets) ───────────────────────────────────

const CELL = 0.017;
const MIN = [-0.31, -0.03, -1.19];
const SIZE = [0.62, 1.32, 1.85];
const BLOCK = 5;

function sampleField() {
  const n = SIZE.map((v) => Math.ceil(v / CELL) + 1);
  const [nx, ny, nz] = n;
  const values = new Float32Array(nx * ny * nz);
  const mid = (nx - 1) / 2;
  const p = [0, 0, 0];
  const reach = (BLOCK * CELL * Math.sqrt(3)) / 2;
  // 덩어리 단위로 먼저 재서 표면에서 먼 곳은 건너뛴다.
  for (let bz = 0; bz < nz; bz += BLOCK) {
    for (let by = 0; by < ny; by += BLOCK) {
      for (let bx = Math.floor(mid); bx < nx; bx += BLOCK) {
        p[0] = Math.max(0, (bx + BLOCK / 2 - mid) * CELL);
        p[1] = MIN[1] + (by + BLOCK / 2) * CELL;
        p[2] = MIN[2] + (bz + BLOCK / 2) * CELL;
        const rough = field(p);
        const skip = Math.abs(rough) > reach * 1.7 + 0.02;
        for (let z = bz; z < Math.min(nz, bz + BLOCK); z++) {
          for (let y = by; y < Math.min(ny, by + BLOCK); y++) {
            for (let x = bx; x < Math.min(nx, bx + BLOCK); x++) {
              let d = rough;
              if (!skip) {
                p[0] = Math.abs(x - mid) * CELL;
                p[1] = MIN[1] + y * CELL;
                p[2] = MIN[2] + z * CELL;
                d = field(p);
              }
              values[x + nx * (y + ny * z)] = d;
              const m = Math.round(2 * mid - x);
              if (m >= 0 && m < nx) values[m + nx * (y + ny * z)] = d;
            }
          }
        }
      }
    }
  }
  return { values, n, mid };
}

function extract({ values, n: [nx, ny, nz], mid }) {
  const index = new Int32Array(nx * ny * nz).fill(-1);
  const position = [];
  const triangles = [];
  const at = (x, y, z) => x + nx * (y + ny * z);
  const EDGES = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  const corner = new Float32Array(8);
  for (let z = 0; z < nz - 1; z++) {
    for (let y = 0; y < ny - 1; y++) {
      for (let x = 0; x < nx - 1; x++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          corner[c] = values[at(x + (c & 1), y + ((c >> 1) & 1), z + (c >> 2))];
          if (corner[c] < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let sx = 0, sy = 0, sz = 0, count = 0;
        for (const [a, b] of EDGES) {
          if (((mask >> a) & 1) === ((mask >> b) & 1)) continue;
          const t = corner[a] / (corner[a] - corner[b]);
          sx += lerp(a & 1, b & 1, t);
          sy += lerp((a >> 1) & 1, (b >> 1) & 1, t);
          sz += lerp(a >> 2, b >> 2, t);
          count++;
        }
        index[at(x, y, z)] = position.length / 3;
        position.push((x + sx / count - mid) * CELL, MIN[1] + (y + sy / count) * CELL, MIN[2] + (z + sz / count) * CELL);
      }
    }
  }
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) triangles.push(a, c, b, a, d, c);
    else triangles.push(a, b, c, a, c, d);
  };
  for (let z = 1; z < nz - 1; z++) {
    for (let y = 1; y < ny - 1; y++) {
      for (let x = 1; x < nx - 1; x++) {
        const inside = values[at(x, y, z)] < 0;
        if (inside !== values[at(x + 1, y, z)] < 0)
          quad(index[at(x, y - 1, z - 1)], index[at(x, y, z - 1)], index[at(x, y, z)], index[at(x, y - 1, z)], !inside);
        if (inside !== values[at(x, y + 1, z)] < 0)
          quad(index[at(x - 1, y, z - 1)], index[at(x - 1, y, z)], index[at(x, y, z)], index[at(x, y, z - 1)], !inside);
        if (inside !== values[at(x, y, z + 1)] < 0)
          quad(index[at(x - 1, y - 1, z)], index[at(x, y - 1, z)], index[at(x, y, z)], index[at(x - 1, y, z)], !inside);
      }
    }
  }
  return { position: new Float32Array(position), triangles };
}

// ── 정점 속성 ────────────────────────────────────────────────

/** 오른쪽 눈과 이마 초승달의 자리 */
export const EYE = [0.084, 1.1, -0.908];
export const MARK = [0, 1.178, -0.888];

/** 털 길이(m)와 눕는 방향. 볼과 가슴은 풍성하고 얼굴과 다리는 짧다. */
function furAt(x, y, z, out) {
  const legF = smoothstep(0.54, 0.33, y) * (z < 0 ? 1 : 0);
  const legH = smoothstep(0.56, 0.36, y) * (z >= 0 ? 1 : 0);
  const leg = Math.max(legF, legH);
  const ax = Math.abs(x);
  const face = smoothstep(-0.8, -0.92, z) * smoothstep(0.93, 0.98, y);
  const cheek = smoothstep(0.07, 0.13, ax) * smoothstep(-0.68, -0.74, z) * smoothstep(-0.9, -0.84, z) * smoothstep(1.1, 1.04, y);
  const throat = smoothstep(-0.36, -0.52, z) * smoothstep(0.98, 0.84, y) * smoothstep(-0.84, -0.7, z);
  let len = 0.027;
  len += 0.012 * smoothstep(-0.72, -0.55, z) * smoothstep(-0.1, -0.35, z); // 목덜미와 어깨
  len += 0.036 * throat * smoothstep(0.13, 0.03, ax); // 가슴털
  len += 0.016 * smoothstep(0.2, 0.44, z); // 엉덩이
  len += 0.046 * cheek; // 볼털
  len *= 1 - 0.86 * face;
  // 눈가와 이마 무늬에는 털을 덮지 않는다.
  len *= smoothstep(0.034, 0.062, Math.hypot(ax - EYE[0], y - EYE[1], z - EYE[2]));
  len *= smoothstep(0.03, 0.05, Math.hypot(ax - MARK[0], y - MARK[1], z - MARK[2]));
  len = lerp(len, 0.011, leg);
  len *= smoothstep(0.05, 0.2, y);
  out.len = len;
  out.flow = [x * (0.6 + 7 * cheek), lerp(-0.35, -1, leg) - 0.9 * cheek - 1.3 * throat, lerp(1, 0.25, leg) - 0.35 * throat];
  const l = Math.hypot(...out.flow);
  out.flow = out.flow.map((v) => v / l);
  return out;
}

/** 거리장 밖에서 따로 빚어 붙이는 조각 */
const KIND = { earOutside: 0, earInside: 1, toe: 2 };

/** 귀 한 쪽. 앞으로 오목하게 말린 두께 있는 삼각형이다. */
function buildEar(side, sink) {
  const base = jointAt('ear', side);
  const tip = jointAt('earTip', side);
  const up = tip.clone().sub(base);
  const height = up.length();
  up.normalize();
  // 귓바퀴는 앞에서 바깥쪽으로 조금 돌아서 있다.
  const front = new THREE.Vector3(side * 0.95, 0, -1).addScaledVector(up, 0.12).normalize();
  const across = new THREE.Vector3().crossVectors(up, front).normalize();
  front.crossVectors(across, up).normalize();
  const rows = 12;
  const columns = 12;
  const v = new THREE.Vector3();
  const first = sink.position.length / 3;
  for (let r = 0; r <= rows; r++) {
    const t = r / rows;
    const w = 0.114 * (1 - t ** 1.45) + 0.003;
    for (let c = 0; c < columns * 2; c++) {
      // 앞면(안쪽)을 갔다가 뒷면(바깥쪽)으로 돌아오는 닫힌 고리
      const inner = c < columns;
      const u = inner ? (c / (columns - 1)) * 2 - 1 : 1 - ((c - columns) / (columns - 1)) * 2;
      const bend = 1.15;
      const thick = inner ? 0 : -0.016 * (1 - t * 0.8) * (1 - u * u * 0.75);
      v.copy(base)
        .addScaledVector(up, height * t - 0.045 * (1 - t))
        .addScaledVector(across, (w * Math.sin(u * bend)) / Math.sin(bend))
        .addScaledVector(front, -w * (Math.cos(u * bend) - Math.cos(bend)) * 0.95 + thick);
      sink.position.push(v.x, v.y, v.z);
      sink.kind.push(inner ? KIND.earInside : KIND.earOutside);
    }
  }
  const ring = columns * 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < ring; c++) {
      const a = first + r * ring + c;
      const b = first + r * ring + ((c + 1) % ring);
      sink.index.push(a, b, a + ring, b, b + ring, a + ring);
    }
  }
  sink.bone.push([first, sink.position.length / 3, BONE_INDEX[side < 0 ? 'earL' : 'earR']]);
}

/** 발가락: [발 가운데에서 옆으로, 앞으로, 반지름 xyz, 벌어진 각]. 거리장 격자보다 잘아서 따로 빚는다. */
const TOES = [
  [0.0118, 0.05, [0.0128, 0.0195, 0.031], 0.05],
  [0.0345, 0.032, [0.0124, 0.0175, 0.028], 0.26],
];

function buildToes(side, front, sink) {
  const [x, , z] = JOINT[front ? 'toeF' : 'toeH'];
  const bone = BONE_INDEX[`${front ? 'pawF' : 'pawH'}${side < 0 ? 'L' : 'R'}`];
  const rows = 8;
  const columns = 10;
  const start = sink.position.length / 3;
  for (const mirror of [-1, 1]) {
    for (const [across, ahead, [rx, ry, rz], splay] of TOES) {
      const first = sink.position.length / 3;
      const cos = Math.cos(splay * mirror);
      const sin = Math.sin(splay * mirror);
      for (let r = 0; r <= rows; r++) {
        const a = (r / rows) * Math.PI;
        for (let c = 0; c < columns; c++) {
          const b = (c / columns) * Math.PI * 2;
          const px = Math.cos(b) * Math.sin(a) * rx;
          const py = Math.sin(b) * Math.sin(a) * ry;
          const pz = -Math.cos(a) * rz;
          // 끝마디는 땅을 움켜쥐듯 아래로 숙는다.
          const curl = 0.22 * Math.min(0, pz + rz * 0.2);
          sink.position.push(side * x + mirror * across + px * cos - pz * sin, ry + 0.002 + py + curl * (0.5 + py / ry / 2), z - ahead + pz * cos + px * sin);
          sink.kind.push(KIND.toe);
        }
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {
          const a = first + r * columns + c;
          const b = first + r * columns + ((c + 1) % columns);
          sink.index.push(a, a + columns, b, b, a + columns, b + columns);
        }
      }
    }
  }
  sink.bone.push([start, sink.position.length / 3, bone]);
}

function skinWeights(x, y, z, bone, weight, at) {
  const p = [Math.abs(x), y, z];
  const side = x < 0 ? 'L' : 'R';
  const distance = new Float32Array(BONES.length).fill(9);
  for (const [sdf, , name] of FLESH) {
    const paired = !(name in BONE_INDEX);
    const i = BONE_INDEX[paired ? name + side : name];
    distance[i] = Math.min(distance[i], sdf(p));
    // 몸통 가까이에서는 반대쪽 다리에도 조금 따라가게 해 가운데가 찢어지지 않는다.
    if (paired && Math.abs(x) < 0.05 && name.startsWith('arm')) {
      const j = BONE_INDEX[name + (side === 'L' ? 'R' : 'L')];
      distance[j] = Math.min(distance[j], sdf(p) + Math.abs(x) * 1.6);
    }
  }
  let best = 9;
  for (const d of distance) best = Math.min(best, d);
  const list = [];
  for (let i = 0; i < distance.length; i++) {
    const soft = BONES[i].name === 'belly' || BONES[i].name === 'hip' || BONES[i].name === 'chest' ? 0.045 : 0.026;
    const w = Math.exp(-(distance[i] - best) / soft);
    if (w > 0.01) list.push([i, w]);
  }
  list.sort((a, b) => b[1] - a[1]);
  list.length = Math.min(4, list.length);
  const total = list.reduce((sum, [, w]) => sum + w, 0);
  for (let k = 0; k < 4; k++) {
    bone[at + k] = list[k]?.[0] ?? 0;
    weight[at + k] = (list[k]?.[1] ?? 0) / total;
  }
}

/** 몸 메시. position, normal, skinIndex, skinWeight와 털 정보(aFur: 방향 xyz, 길이 w). 귀 안쪽은 길이가 -1. */
export function buildBody() {
  const body = extract(sampleField());
  const count = body.position.length / 3;

  const extra = { position: [], index: [], kind: [], bone: [] };
  for (const side of [-1, 1]) {
    buildEar(side, extra);
    buildToes(side, true, extra);
    buildToes(side, false, extra);
  }
  const extraGeometry = new THREE.BufferGeometry();
  extraGeometry.setAttribute('position', new THREE.Float32BufferAttribute(extra.position, 3));
  extraGeometry.setIndex(extra.index);
  extraGeometry.computeVertexNormals();
  const extraCount = extra.position.length / 3;

  const total = count + extraCount;
  const position = new Float32Array(total * 3);
  position.set(body.position);
  position.set(extra.position, count * 3);
  const normal = new Float32Array(total * 3);
  normal.set(extraGeometry.attributes.normal.array, count * 3);
  const skinIndex = new Uint16Array(total * 4);
  const skinWeight = new Float32Array(total * 4);
  const fur = new Float32Array(total * 4);

  const info = {};
  const e = 0.004;
  const p = [0, 0, 0];
  const d = (x, y, z) => {
    p[0] = Math.abs(x);
    p[1] = y;
    p[2] = z;
    return field(p);
  };
  for (let i = 0; i < count; i++) {
    const [x, y, z] = position.subarray(i * 3, i * 3 + 3);
    const gx = d(x + e, y, z) - d(x - e, y, z);
    const gy = d(x, y + e, z) - d(x, y - e, z);
    const gz = d(x, y, z + e) - d(x, y, z - e);
    const l = Math.hypot(gx, gy, gz) || 1;
    normal.set([gx / l, gy / l, gz / l], i * 3);
    skinWeights(x, y, z, skinIndex, skinWeight, i * 4);
    furAt(x, y, z, info);
    fur.set([...info.flow, info.len], i * 4);
  }
  for (const [from, to, bone] of extra.bone) {
    for (let k = from; k < to; k++) {
      const i = count + k;
      if (extra.kind[k] === KIND.toe) {
        skinIndex.set([bone, 0, 0, 0], i * 4);
        skinWeight.set([1, 0, 0, 0], i * 4);
        fur.set([0, 0, 1, 0], i * 4);
        continue;
      }
      // 귀뿌리는 머리에 붙어 있고 위로 갈수록 귀 뼈를 따른다.
      const t = smoothstep(1.13, 1.2, position[i * 3 + 1]);
      skinIndex.set([bone, BONE_INDEX.head, 0, 0], i * 4);
      skinWeight.set([t, 1 - t, 0, 0], i * 4);
      fur.set([0, -0.3, 0.95, extra.kind[k] === KIND.earInside ? -1 : 0.012], i * 4);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(skinIndex, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(skinWeight, 4));
  g.setAttribute('aFur', new THREE.BufferAttribute(fur, 4));
  g.setIndex([...body.triangles, ...extra.index.map((i) => i + count)]);
  return g;
}

/** 털 껍질: 몸을 layers겹 복제하고 층 번호(0..1)를 단다. 털이 없는 곳은 뺀다. */
export function buildFur(body, layers) {
  const src = body.attributes;
  const count = src.position.count;
  const keep = [];
  const index = body.index.array;
  for (let t = 0; t < index.length; t += 3) {
    const shortest = Math.min(src.aFur.getW(index[t]), src.aFur.getW(index[t + 1]), src.aFur.getW(index[t + 2]));
    if (shortest > 0.004) keep.push(index[t], index[t + 1], index[t + 2]);
  }
  const g = new THREE.BufferGeometry();
  for (const key of ['position', 'normal', 'skinIndex', 'skinWeight', 'aFur']) {
    const a = src[key];
    const array = new a.array.constructor(a.array.length * layers);
    for (let l = 0; l < layers; l++) array.set(a.array, l * a.array.length);
    g.setAttribute(key, new THREE.BufferAttribute(array, a.itemSize));
  }
  const shell = new Float32Array(count * layers);
  const triangles = new Uint32Array(keep.length * layers);
  for (let l = 0; l < layers; l++) {
    shell.fill((l + 1) / layers, l * count, (l + 1) * count);
    for (let i = 0; i < keep.length; i++) triangles[l * keep.length + i] = keep[i] + l * count;
  }
  g.setAttribute('aShell', new THREE.BufferAttribute(shell, 1));
  g.setIndex(new THREE.BufferAttribute(triangles, 1));
  return g;
}
