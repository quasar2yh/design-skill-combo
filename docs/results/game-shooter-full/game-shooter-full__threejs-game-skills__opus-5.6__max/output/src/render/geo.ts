import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export interface PartStyle {
  color: THREE.ColorRepresentation;
  /** 스스로 빛나는 정도. 1을 넘으면 블룸이 걸린다 */
  glow?: number;
  at?: [number, number, number];
  rot?: [number, number, number];
  scale?: number | [number, number, number];
  /** 회전 날개: 이 x,z를 축으로 도는 속도(rad/s) */
  spin?: { x: number; z: number; speed: number };
  /** 면마다 각을 세울지. 기본은 세운다 */
  flat?: boolean;
}

const m4 = new THREE.Matrix4();
const quat = new THREE.Quaternion();
const euler = new THREE.Euler();
const pos = new THREE.Vector3();
const scl = new THREE.Vector3();
const col = new THREE.Color();

/**
 * 부품을 하나의 지오메트리로 합친다. 색·발광·회전 정보를 정점 속성으로 구워
 * 로봇이나 드론 한 종류가 재질 하나, 드로우 콜 하나로 그려지게 한다.
 */
export class PartBuilder {
  private readonly parts: THREE.BufferGeometry[] = [];

  add(source: THREE.BufferGeometry, style: PartStyle): this {
    const g = source.index ? source.toNonIndexed() : source.clone();
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
    }
    if (style.flat !== false) g.computeVertexNormals();
    pos.set(...(style.at ?? [0, 0, 0]));
    euler.set(...(style.rot ?? [0, 0, 0]));
    quat.setFromEuler(euler);
    if (typeof style.scale === 'number') scl.setScalar(style.scale);
    else scl.set(...(style.scale ?? [1, 1, 1]));
    g.applyMatrix4(m4.compose(pos, quat, scl));

    const n = g.attributes.position.count;
    const color = new Float32Array(n * 3);
    const glow = new Float32Array(n);
    const spin = new Float32Array(n * 3);
    col.set(style.color);
    for (let i = 0; i < n; i += 1) {
      color[i * 3] = col.r;
      color[i * 3 + 1] = col.g;
      color[i * 3 + 2] = col.b;
      glow[i] = style.glow ?? 0;
      if (style.spin) {
        spin[i * 3] = style.spin.x;
        spin[i * 3 + 1] = style.spin.z;
        spin[i * 3 + 2] = style.spin.speed;
      }
    }
    g.setAttribute('color', new THREE.BufferAttribute(color, 3));
    g.setAttribute('aGlow', new THREE.BufferAttribute(glow, 1));
    g.setAttribute('aSpin', new THREE.BufferAttribute(spin, 3));
    g.morphAttributes = {};
    this.parts.push(g);
    return this;
  }

  /** 다른 빌더의 부품을 변환해서 붙인다(반쪽 선체를 거울처럼 두 번 쓸 때) */
  addBuilt(source: THREE.BufferGeometry, matrix: THREE.Matrix4): this {
    const g = source.clone();
    g.applyMatrix4(matrix);
    if (matrix.determinant() < 0) flipWinding(g);
    const spin = g.attributes.aSpin as THREE.BufferAttribute;
    for (let i = 0; i < spin.count; i += 1) {
      if (spin.getZ(i) === 0) continue;
      pos.set(spin.getX(i), 0, spin.getY(i)).applyMatrix4(matrix);
      spin.setXY(i, pos.x, pos.z);
    }
    this.parts.push(g);
    return this;
  }

  build(): THREE.BufferGeometry {
    const merged = mergeGeometries(this.parts, false);
    if (!merged) throw new Error('부품 지오메트리를 합치지 못했습니다.');
    for (const p of this.parts) p.dispose();
    this.parts.length = 0;
    merged.computeBoundingSphere();
    merged.computeBoundingBox();
    return merged;
  }
}

function flipWinding(g: THREE.BufferGeometry): void {
  for (const attr of Object.values(g.attributes) as THREE.BufferAttribute[]) {
    const size = attr.itemSize;
    const a = attr.array;
    for (let t = 0; t < attr.count; t += 3) {
      for (let k = 0; k < size; k += 1) {
        const i1 = (t + 1) * size + k;
        const i2 = (t + 2) * size + k;
        const tmp = a[i1];
        a[i1] = a[i2];
        a[i2] = tmp;
      }
    }
  }
}

/** 모서리를 깎은 상자. 깎인 면이 빛을 받아 금속 부품처럼 읽힌다. topScale로 위쪽을 좁힐 수 있다 */
export function chamferBox(w: number, h: number, d: number, c = 0.05, topScale: number | [number, number] = 1): THREE.BufferGeometry {
  const hx = w / 2;
  const hy = h / 2;
  const hz = d / 2;
  const cc = Math.min(c, hx * 0.95, hy * 0.95, hz * 0.95);
  const [tx, tz] = typeof topScale === 'number' ? [topScale, topScale] : topScale;
  const out: number[] = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const n = new THREE.Vector3();
  const mid = new THREE.Vector3();

  const taper = (v: THREE.Vector3): THREE.Vector3 => {
    const k = (v.y + hy) / (2 * hy);
    v.x *= 1 + (tx - 1) * k;
    v.z *= 1 + (tz - 1) * k;
    return v;
  };
  // axis: 어느 면에 붙은 꼭짓점인지(0=x, 1=y, 2=z)
  const corner = (sx: number, sy: number, sz: number, axis: number): THREE.Vector3 =>
    taper(
      new THREE.Vector3(
        sx * (axis === 0 ? hx : hx - cc),
        sy * (axis === 1 ? hy : hy - cc),
        sz * (axis === 2 ? hz : hz - cc),
      ),
    );
  const tri = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3): void => {
    a.subVectors(q, p);
    b.subVectors(r, p);
    n.crossVectors(a, b);
    mid.copy(p).add(q).add(r);
    const flip = n.dot(mid) < 0;
    out.push(p.x, p.y, p.z);
    if (flip) out.push(r.x, r.y, r.z, q.x, q.y, q.z);
    else out.push(q.x, q.y, q.z, r.x, r.y, r.z);
  };
  const quad = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3, s: THREE.Vector3): void => {
    tri(p, q, r);
    tri(p, r, s);
  };
  const S = [-1, 1];
  for (const s of S) {
    quad(corner(s, -1, -1, 0), corner(s, 1, -1, 0), corner(s, 1, 1, 0), corner(s, -1, 1, 0));
    quad(corner(-1, s, -1, 1), corner(1, s, -1, 1), corner(1, s, 1, 1), corner(-1, s, 1, 1));
    quad(corner(-1, -1, s, 2), corner(1, -1, s, 2), corner(1, 1, s, 2), corner(-1, 1, s, 2));
  }
  for (const s of S) {
    for (const t of S) {
      quad(corner(s, t, -1, 0), corner(s, t, 1, 0), corner(s, t, 1, 1), corner(s, t, -1, 1));
      quad(corner(s, -1, t, 0), corner(s, 1, t, 0), corner(s, 1, t, 2), corner(s, -1, t, 2));
      quad(corner(-1, s, t, 1), corner(1, s, t, 1), corner(1, s, t, 2), corner(-1, s, t, 2));
      for (const u of S) tri(corner(s, t, u, 0), corner(s, t, u, 1), corner(s, t, u, 2));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  g.computeVertexNormals();
  return g;
}

/** 위에서 본 외곽선(x, z)을 두께 h의 판으로 세운다. 모서리는 bevel만큼 깎인다 */
export function plate(outline: [number, number][], h: number, bevel = 0.04): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  outline.forEach(([x, z], i) => (i === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z)));
  shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.001, h - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
    curveSegments: 6,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel - h / 2, 0);
  return g;
}

export const cyl = (top: number, bottom: number, h: number, seg = 10, open = false): THREE.BufferGeometry =>
  new THREE.CylinderGeometry(top, bottom, h, seg, 1, open);

export const ring = (radius: number, tube: number, seg = 14, tubeSeg = 5): THREE.BufferGeometry =>
  new THREE.TorusGeometry(radius, tube, tubeSeg, seg).rotateX(Math.PI / 2);

export const ball = (r: number, detail = 1): THREE.BufferGeometry => new THREE.IcosahedronGeometry(r, detail);

export const box = (w: number, h: number, d: number): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, d);
