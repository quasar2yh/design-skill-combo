import * as THREE from 'three';
import { fbm3 } from './noise';

export type Vec3 = [number, number, number];

/** sRGB 16진수 색을 선형 RGB로 */
export function rgb(hex: string): Vec3 {
  const color = new THREE.Color(hex);
  return [color.r, color.g, color.b];
}

export const mixRgb = (a: Vec3, b: Vec3, t: number): Vec3 => {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};

export const ramp = (from: number, to: number, value: number): number => {
  const k = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return k * k * (3 - 2 * k);
};

export interface Ring {
  p: Vec3;
  /** 좌우 반지름 */
  rx: number;
  /** 위아래(또는 앞뒤) 반지름 */
  ry: number;
  /** 뼈 번호와 가중치. 스킨 메시에서만 쓴다. */
  bones?: Array<[bone: number, weight: number]>;
}

export interface LoftOptions {
  segments: number;
  /** 단면의 "오른쪽" 기준 축. 기본은 X */
  right?: Vec3;
  capStart?: boolean;
  capEnd?: boolean;
  /** 각도와 고리에 따라 반지름을 바꾼다 */
  radius?: (angle: number, ring: number, t: number) => number;
  color: (angle: number, ring: number, t: number, position: Vec3) => Vec3;
  /** 정점별 추가 값(빛나는 정도 등) */
  extra?: (angle: number, ring: number, t: number) => number;
}

/**
 * 코드로 모델을 깎는 도구. 정점 색을 함께 구워 텍스처와 재질 수를 줄이고,
 * 한 모델을 하나의 지오메트리로 합쳐 인스턴싱하기 좋게 만든다.
 */
export class MeshBuilder {
  readonly positions: number[] = [];
  readonly colors: number[] = [];
  readonly uvs: number[] = [];
  readonly extras: number[] = [];
  readonly skinIndices: number[] = [];
  readonly skinWeights: number[] = [];
  readonly indices: number[] = [];

  get vertexCount(): number {
    return this.positions.length / 3;
  }

  vertex(position: Vec3, color: Vec3, uv: [number, number] = [0, 0], extra = 0, bones?: Ring['bones']): number {
    const index = this.vertexCount;
    this.positions.push(...position);
    this.colors.push(...color);
    this.uvs.push(...uv);
    this.extras.push(extra);
    const a = bones?.[0] ?? [0, 1];
    const b = bones?.[1] ?? [0, 0];
    this.skinIndices.push(a[0], b[0], 0, 0);
    this.skinWeights.push(a[1], b[1], 0, 0);
    return index;
  }

  triangle(a: number, b: number, c: number): void {
    this.indices.push(a, b, c);
  }

  /** 고리들을 이어 붙인 관. 몸통·나무줄기·통나무·꼬리가 모두 이 함수로 나온다. */
  loft(rings: Ring[], options: LoftOptions): this {
    const { segments } = options;
    const reference = new THREE.Vector3(...(options.right ?? [1, 0, 0]));
    const tangent = new THREE.Vector3();
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    const start = this.indices.length;
    const base = this.vertexCount;
    const stride = segments + 1;
    let length = 0;

    rings.forEach((ring, i) => {
      const before = rings[Math.max(0, i - 1)].p;
      const after = rings[Math.min(rings.length - 1, i + 1)].p;
      tangent.set(after[0] - before[0], after[1] - before[1], after[2] - before[2]).normalize();
      right.copy(reference).addScaledVector(tangent, -reference.dot(tangent)).normalize();
      up.crossVectors(right, tangent).normalize();
      if (i > 0) {
        const q = rings[i - 1].p;
        length += Math.hypot(ring.p[0] - q[0], ring.p[1] - q[1], ring.p[2] - q[2]);
      }
      const t = rings.length > 1 ? i / (rings.length - 1) : 0;
      for (let s = 0; s <= segments; s += 1) {
        const angle = ((s % segments) / segments) * Math.PI * 2;
        const k = options.radius?.(angle, i, t) ?? 1;
        const cos = Math.cos(angle) * ring.rx * k;
        const sin = Math.sin(angle) * ring.ry * k;
        const position: Vec3 = [
          ring.p[0] + right.x * cos + up.x * sin,
          ring.p[1] + right.y * cos + up.y * sin,
          ring.p[2] + right.z * cos + up.z * sin,
        ];
        this.vertex(position, options.color(angle, i, t, position), [s / segments, length], options.extra?.(angle, i, t) ?? 0, ring.bones);
      }
    });

    for (let i = 0; i < rings.length - 1; i += 1) {
      for (let s = 0; s < segments; s += 1) {
        const a = base + i * stride + s;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        this.indices.push(a, c, b, b, c, d);
      }
    }
    const cap = (i: number, flip: boolean): void => {
      const ring = rings[i];
      const t = rings.length > 1 ? i / (rings.length - 1) : 0;
      const center = this.vertex(ring.p, options.color(0, i, t, ring.p), [0.5, 0], options.extra?.(0, i, t) ?? 0, ring.bones);
      for (let s = 0; s < segments; s += 1) {
        const a = base + i * stride + s;
        if (flip) this.indices.push(center, a, a + 1);
        else this.indices.push(center, a + 1, a);
      }
    };
    if (options.capStart) cap(0, true);
    if (options.capEnd) cap(rings.length - 1, false);
    this.orient(start, rings[Math.floor(rings.length / 2)].p);
    return this;
  }

  /** 노이즈로 일그러뜨린 구. 바위·이끼·나뭇잎 뭉치 */
  blob(options: {
    center: Vec3;
    size: Vec3;
    detail: number;
    noise: number;
    frequency?: number;
    seed?: number;
    /** 바닥을 평평하게 자를 높이(중심 기준, 크기 1 단위) */
    floor?: number;
    color: (normal: Vec3, position: Vec3) => Vec3;
    extra?: number;
    bones?: Ring['bones'];
  }): this {
    const { vertices, faces } = icosphere(options.detail);
    const base = this.vertexCount;
    const start = this.indices.length;
    const frequency = options.frequency ?? 1.4;
    const seed = options.seed ?? 0;
    for (const v of vertices) {
      const k = 1 + fbm3(v[0] * frequency + seed, v[1] * frequency + seed * 1.7, v[2] * frequency - seed) * options.noise;
      let y = v[1] * k;
      if (options.floor !== undefined && y < options.floor) y = options.floor + (y - options.floor) * 0.12;
      const position: Vec3 = [
        options.center[0] + v[0] * k * options.size[0],
        options.center[1] + y * options.size[1],
        options.center[2] + v[2] * k * options.size[2],
      ];
      this.vertex(position, options.color(v, position), [0, 0], options.extra ?? 0, options.bones);
    }
    for (const [a, b, c] of faces) this.indices.push(base + a, base + b, base + c);
    this.orient(start, options.center);
    return this;
  }

  /** 양면으로 보이는 뾰족한 잎·풀잎. 밑동에서 끝으로 휘어진다. */
  blade(options: {
    base: Vec3;
    /** 뻗는 방향(길이 포함) */
    reach: Vec3;
    width: number;
    droop: number;
    segments: number;
    baseColor: Vec3;
    tipColor: Vec3;
    /** 톱니 모양 잎(고사리) */
    serrate?: number;
  }): this {
    const { base, reach, segments } = options;
    const flat = Math.hypot(reach[0], reach[2]) || 1;
    const side: Vec3 = [-reach[2] / flat, 0, reach[0] / flat];
    let previous: [number, number] | null = null;
    for (let i = 0; i <= segments; i += 1) {
      const t = i / segments;
      const profile = Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.82)) ** 0.8;
      const tooth = options.serrate && i % 2 === 1 ? 1 - options.serrate : 1;
      const half = i === segments ? 0 : options.width * 0.5 * profile * tooth;
      const center: Vec3 = [
        base[0] + reach[0] * t,
        base[1] + reach[1] * t - options.droop * t * t,
        base[2] + reach[2] * t,
      ];
      const color = mixRgb(options.baseColor, options.tipColor, t);
      const a = this.vertex([center[0] - side[0] * half, center[1], center[2] - side[2] * half], color, [0, t]);
      const b = this.vertex([center[0] + side[0] * half, center[1], center[2] + side[2] * half], color, [1, t]);
      if (previous) this.indices.push(previous[0], previous[1], a, previous[1], b, a);
      previous = [a, b];
    }
    return this;
  }

  /** 이미 만든 three 지오메트리를 색을 입혀 합친다. */
  merge(geometry: THREE.BufferGeometry, matrix: THREE.Matrix4, color: Vec3 | ((position: Vec3) => Vec3), extra = 0, bones?: Ring['bones']): this {
    const source = geometry.getAttribute('position');
    const base = this.vertexCount;
    const v = new THREE.Vector3();
    for (let i = 0; i < source.count; i += 1) {
      v.fromBufferAttribute(source, i).applyMatrix4(matrix);
      const position: Vec3 = [v.x, v.y, v.z];
      this.vertex(position, typeof color === 'function' ? color(position) : color, [0, 0], extra, bones);
    }
    const flip = matrix.determinant() < 0;
    const index = geometry.getIndex();
    const count = index ? index.count : source.count;
    for (let i = 0; i < count; i += 3) {
      const a = base + (index ? index.getX(i) : i);
      const b = base + (index ? index.getX(i + 1) : i + 1);
      const c = base + (index ? index.getX(i + 2) : i + 2);
      if (flip) this.indices.push(a, c, b);
      else this.indices.push(a, b, c);
    }
    geometry.dispose();
    return this;
  }

  build(options: { extraName?: string; skinned?: boolean; uv?: boolean } = {}): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    if (options.uv) geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    if (options.extraName) geometry.setAttribute(options.extraName, new THREE.Float32BufferAttribute(this.extras, 1));
    if (options.skinned) {
      geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.skinIndices, 4));
      geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.skinWeights, 4));
    }
    geometry.setIndex(this.indices);
    geometry.computeVertexNormals();
    weldNormals(geometry);
    geometry.computeBoundingSphere();
    return geometry;
  }

  /** 닫힌 덩어리의 면이 바깥을 보도록 뒤집는다. */
  private orient(start: number, inside: Vec3): void {
    let sum = 0;
    const p = (i: number): Vec3 => [this.positions[i * 3], this.positions[i * 3 + 1], this.positions[i * 3 + 2]];
    for (let i = start; i < this.indices.length; i += 3) {
      const a = p(this.indices[i]);
      const b = p(this.indices[i + 1]);
      const c = p(this.indices[i + 2]);
      const ab: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const ac: Vec3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const n: Vec3 = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
      sum += n[0] * (a[0] - inside[0]) + n[1] * (a[1] - inside[1]) + n[2] * (a[2] - inside[2]);
    }
    if (sum >= 0) return;
    for (let i = start; i < this.indices.length; i += 3) {
      const swap = this.indices[i + 1];
      this.indices[i + 1] = this.indices[i + 2];
      this.indices[i + 2] = swap;
    }
  }
}

/** 같은 자리에 겹친 정점들의 노멀을 합쳐 이음매를 없앤다. 테두리 껍질을 부풀릴 때도 틈이 벌어지지 않는다. */
function weldNormals(geometry: THREE.BufferGeometry): void {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const groups = new Map<string, number[]>();
  for (let i = 0; i < position.count; i += 1) {
    const key = `${position.getX(i).toFixed(4)},${position.getY(i).toFixed(4)},${position.getZ(i).toFixed(4)}`;
    const group = groups.get(key);
    if (group) group.push(i);
    else groups.set(key, [i]);
  }
  const sum = new THREE.Vector3();
  const one = new THREE.Vector3();
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    sum.set(0, 0, 0);
    for (const i of group) sum.add(one.fromBufferAttribute(normal, i));
    if (sum.lengthSq() < 1e-8) continue;
    sum.normalize();
    for (const i of group) normal.setXYZ(i, sum.x, sum.y, sum.z);
  }
}

const sphereCache = new Map<number, { vertices: Vec3[]; faces: Vec3[] }>();

function icosphere(detail: number): { vertices: Vec3[]; faces: Vec3[] } {
  const cached = sphereCache.get(detail);
  if (cached) return cached;
  const t = (1 + Math.sqrt(5)) / 2;
  const unit = (v: Vec3): Vec3 => {
    const l = Math.hypot(...v);
    return [v[0] / l, v[1] / l, v[2] / l];
  };
  const vertices: Vec3[] = (
    [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
    ] as Vec3[]
  ).map(unit);
  let faces: Vec3[] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];
  for (let d = 0; d < detail; d += 1) {
    const middle = new Map<string, number>();
    const mid = (a: number, b: number): number => {
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      const found = middle.get(key);
      if (found !== undefined) return found;
      const va = vertices[a];
      const vb = vertices[b];
      vertices.push(unit([(va[0] + vb[0]) / 2, (va[1] + vb[1]) / 2, (va[2] + vb[2]) / 2]));
      middle.set(key, vertices.length - 1);
      return vertices.length - 1;
    };
    faces = faces.flatMap(([a, b, c]) => {
      const ab = mid(a, b);
      const bc = mid(b, c);
      const ca = mid(c, a);
      return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]] as Vec3[];
    });
  }
  const result = { vertices, faces };
  sphereCache.set(detail, result);
  return result;
}
