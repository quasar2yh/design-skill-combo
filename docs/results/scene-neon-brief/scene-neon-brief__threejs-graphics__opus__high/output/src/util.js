// 공용 유틸: 결정적 난수, GLSL 노이즈, 머티리얼 버킷 병합
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const LOOP = 20; // 장면 전체 길이(초). 모든 주기 운동은 LOOP의 정수 배로 맞춘다.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const lerp = (a, b, t) => a + (b - a) * t;

// 결정적 1D 해시 (JS 측 깜빡임용)
export function hash1(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// Dave Hoskins 스타일 해시 + 값 노이즈 (MIT 호환, 직접 작성)
export const NOISE_GLSL = /* glsl */ `
float hash11(float p){ p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float vnoise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i), b = hash12(i + vec2(1.0, 0.0)), c = hash12(i + vec2(0.0, 1.0)), d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p){
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
  return s / 0.9375;
}
`;

// 같은 머티리얼을 쓰는 지오메트리를 한 번에 병합해 드로우콜을 줄인다.
export class Kit {
  constructor() { this.buckets = new Map(); this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); }
  add(key, geo, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
    const g = geo.index ? geo.clone() : geo.clone();
    this._e.set(rot[0], rot[1], rot[2]);
    this._q.setFromEuler(this._e);
    this._m.compose(new THREE.Vector3(...pos), this._q, new THREE.Vector3(...scl));
    g.applyMatrix4(this._m);
    if (!this.buckets.has(key)) this.buckets.set(key, []);
    this.buckets.get(key).push(g);
    return g;
  }
  box(key, w, h, d, x, y, z, ry = 0) {
    return this.add(key, new THREE.BoxGeometry(w, h, d), [x, y, z], [0, ry, 0]);
  }
  build(materials, { castShadow = new Set(), receiveShadow = true } = {}) {
    const group = new THREE.Group();
    for (const [key, list] of this.buckets) {
      const geo = mergeGeometries(list, false);
      list.forEach((g) => g.dispose());
      const mesh = new THREE.Mesh(geo, materials[key]);
      mesh.name = 'kit:' + key;
      mesh.castShadow = castShadow.has(key);
      mesh.receiveShadow = receiveShadow;
      group.add(mesh);
    }
    return group;
  }
}

// 현수선(전선 처짐) 커브
export class Catenary extends THREE.Curve {
  constructor(a, b, sag) { super(); this.a = a; this.b = b; this.sag = sag; }
  getPoint(t, target = new THREE.Vector3()) {
    target.lerpVectors(this.a, this.b, t);
    target.y -= this.sag * 4 * t * (1 - t);
    return target;
  }
}
