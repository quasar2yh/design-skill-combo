/** 식생과 장애물이 함께 쓰는 메시 조립 도구. 관(가지, 줄기)과 카드(잎)를 한 버퍼에 쌓는다. */
import * as THREE from 'three';
import { TAU } from '../core/math.js';

const tangent = new THREE.Vector3();
const side = new THREE.Vector3();
const binormal = new THREE.Vector3();
const previous = new THREE.Vector3();
const normal = new THREE.Vector3();
const point = new THREE.Vector3();
const spin = new THREE.Quaternion();

export class MeshSink {
  constructor() {
    this.position = [];
    this.normal = [];
    this.uv = [];
    this.shade = [];
    this.index = [];
  }

  get vertexCount() {
    return this.position.length / 3;
  }

  vertex(p, n, u, v, shade = 0) {
    this.position.push(p.x, p.y, p.z);
    this.normal.push(n.x, n.y, n.z);
    this.uv.push(u, v);
    this.shade.push(shade);
    return this.vertexCount - 1;
  }

  /**
   * 중심선을 따라 고리를 이어 붙인다(평행 이동 프레임이라 비틀리지 않는다).
   * wobble(angle, i)는 반지름 배율, shade(t)는 재질이 쓰는 값.
   */
  tube(points, radii, segments, { uRepeat = 1, vScale = 1, vStart = 0, wobble, shade, cap = false } = {}) {
    const base = this.vertexCount;
    const count = points.length;
    let length = vStart;
    side.set(0, 0, 0);
    for (let i = 0; i < count; i++) {
      const a = points[Math.max(0, i - 1)];
      const b = points[Math.min(count - 1, i + 1)];
      tangent.subVectors(b, a).normalize();
      if (i === 0) {
        side.set(1, 0, 0);
        if (Math.abs(tangent.x) > 0.9) side.set(0, 0, 1);
      } else {
        spin.setFromUnitVectors(previous, tangent);
        side.applyQuaternion(spin);
        length += points[i].distanceTo(points[i - 1]);
      }
      side.addScaledVector(tangent, -side.dot(tangent)).normalize();
      binormal.crossVectors(tangent, side);
      previous.copy(tangent);
      const j0 = Math.max(0, i - 1);
      const j1 = Math.min(count - 1, i + 1);
      const run = points[j0].distanceTo(points[j1]) || 1;
      const slope = (radii[j0] - radii[j1]) / run;
      const t = i / (count - 1);
      for (let k = 0; k <= segments; k++) {
        const angle = (k / segments) * TAU;
        const r = radii[i] * (wobble ? wobble(k === segments ? 0 : angle, i, t) : 1);
        normal.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(binormal, Math.sin(angle));
        point.copy(points[i]).addScaledVector(normal, r);
        normal.addScaledVector(tangent, slope).normalize();
        this.vertex(point, normal, (k / segments) * uRepeat, length * vScale, shade ? shade(t) : 0);
      }
    }
    const ring = segments + 1;
    for (let i = 0; i < count - 1; i++) {
      for (let k = 0; k < segments; k++) {
        const a = base + i * ring + k;
        this.index.push(a, a + 1, a + ring, a + 1, a + ring + 1, a + ring);
      }
    }
    if (cap) {
      const last = base + (count - 1) * ring;
      const center = this.vertex(points[count - 1], tangent, 0.5, 0.5, shade ? shade(1) : 0);
      for (let k = 0; k < segments; k++) this.index.push(last + k, last + k + 1, center);
    }
    return base;
  }

  /** 밑변이 origin에 붙은 사각 카드. cell은 아틀라스 칸(2x2). */
  card(origin, up, right, width, height, n, cell, shade, columns = 2, rows = 2) {
    const u0 = (cell % columns) / columns;
    const v0 = Math.floor(cell / columns) / rows;
    const du = 1 / columns;
    const dv = 1 / rows;
    const base = this.vertexCount;
    for (const [sx, sy] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]) {
      point.copy(origin).addScaledVector(right, sx * width).addScaledVector(up, sy * height);
      this.vertex(point, n, u0 + (sx + 0.5) * du, v0 + sy * dv, shade);
    }
    this.index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  build(name = 'aShade') {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.normal, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute(name, new THREE.Float32BufferAttribute(this.shade, 1));
    g.setIndex(this.index);
    return g;
  }
}

/** uv 미분으로 접선 공간을 세워 (nx, ny) 법선 맵을 적용한다. */
export const PERTURB_GLSL = /* glsl */ `
vec3 perturbNormal(vec3 N, vec3 p, vec2 uv, vec2 nxy) {
  vec3 dp1 = dFdx(p), dp2 = dFdy(p);
  vec2 du1 = dFdx(uv), du2 = dFdy(uv);
  vec3 a = cross(dp2, N), b = cross(N, dp1);
  vec3 T = a * du1.x + b * du2.x;
  vec3 B = a * du1.y + b * du2.y;
  float s = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-16));
  return normalize(T * s * nxy.x + B * s * nxy.y + N * sqrt(max(1.0 - dot(nxy, nxy), 0.05)));
}
`;
