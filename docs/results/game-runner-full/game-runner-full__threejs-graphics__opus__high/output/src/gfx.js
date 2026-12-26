// 공용 그래픽 유틸: 달빛 림 셰이더 주입, 버텍스 컬러 지오메트리, 파티클(Points)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const PALETTE = {
  night: new THREE.Color('#1b2a4a'),
  shadow: new THREE.Color('#0f1d1a'),
  moon: new THREE.Color('#cfe3ff'),
  firefly: new THREE.Color('#ffd86b'),
};

// ── 달빛 림 라이트 ───────────────────────────────────────────
// 실루엣 가장자리(프레넬)에 위쪽을 더 강조한 달빛을 emissive 로 더한다.
// 앞쪽(카메라 반대편)의 달이 역광으로 테두리를 그리는 효과 → 먼 거리에서도 모양이 읽힌다.
// 강도는 블룸 문턱값 아래로 유지해 장애물 테두리가 번지지 않게 한다.
// lift: 알베도에 비례한 약한 자체 밝기 — 장애물만 배경보다 밝게 읽히도록 (조명 전체를 올리지 않음)
export function addRim(mat, { color = PALETTE.moon, strength = 0.5, power = 2.5, top = 0.6, lift = 0 } = {}) {
  const u = {
    uRimColor: { value: new THREE.Color(color) },
    uRimStrength: { value: strength },
    uRimPower: { value: power },
    uRimTop: { value: top },
    uLift: { value: lift },
  };
  mat.userData.rim = u;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform vec3 uRimColor; uniform float uRimStrength; uniform float uRimPower; uniform float uRimTop; uniform float uLift;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{
  vec3 rimN = normalize(normal);
  vec3 rimV = normalize(vViewPosition);
  float rimF = pow(1.0 - clamp(abs(dot(rimN, rimV)), 0.0, 1.0), uRimPower);
  float rimUp = mix(1.0, smoothstep(-0.25, 0.85, rimN.y), uRimTop);
  totalEmissiveRadiance += uRimColor * (rimF * rimUp * uRimStrength) + diffuseColor.rgb * uLift;
}`);
  };
  mat.customProgramCacheKey = () => 'moonrim-v2';
  return mat;
}

// ── 버텍스 컬러 조립 ─────────────────────────────────────────
// fn(color, pos, normal) 로 각 정점 색을 정한다.
export function paint(geo, fn) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const pos = g.attributes.position, nor = g.attributes.normal;
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color(), p = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i); n.fromBufferAttribute(nor, i);
    fn(c, p, n, i);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2));
  return g;
}

export function solid(geo, color) {
  const cc = new THREE.Color(color);
  return paint(geo, (c) => c.copy(cc));
}

export function merge(list) {
  const clean = list.map((g) => {
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    return g;
  });
  return mergeGeometries(clean, false);
}

// 위치 기반 해시 → 같은 위치의 중복 정점은 같은 변위를 받아 균열이 생기지 않는다.
export function hash3(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

export function jitter(geo, amt, seed = 0) {
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const kx = Math.round(v.x * 1000) / 1000, ky = Math.round(v.y * 1000) / 1000, kz = Math.round(v.z * 1000) / 1000;
    const h = hash3(kx + seed, ky, kz) - 0.5;
    const h2 = hash3(kz, kx + seed * 2, ky) - 0.5;
    const len = v.length() || 1;
    v.multiplyScalar(1 + h * amt).add(new THREE.Vector3(h2 * amt * 0.3, 0, -h * amt * 0.3).multiplyScalar(len));
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

// ── 원형 부드러운 텍스처 (헤일로) ───────────────────────────
export function glowTexture(size = 64) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  gr.addColorStop(0.6, 'rgba(255,255,255,0.12)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ── 파티클 (한 번의 draw call, 정점 속성으로 색·크기·알파) ──
const PVERT = /* glsl */`
attribute float aSize; attribute float aAlpha; attribute vec3 aColor;
uniform float uScale;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uScale / max(0.2, -mv.z);
  vColor = aColor; vAlpha = aAlpha;
}`;
const PFRAG = /* glsl */`
varying vec3 vColor; varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  float a = 1.0 - smoothstep(0.0, 1.0, d);
  a *= a;
  a *= vAlpha;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function pointsMaterial(additive) {
  return new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 400 } },
    vertexShader: PVERT, fragmentShader: PFRAG,
    transparent: true, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

export class Particles {
  constructor(max, additive) {
    this.max = max;
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.size = new Float32Array(max);
    this.alpha = new Float32Array(max);
    this.vel = new Float32Array(max * 3);
    this.life = new Float32Array(max);
    this.maxLife = new Float32Array(max);
    this.size0 = new Float32Array(max);
    this.grav = new Float32Array(max);
    this.drag = new Float32Array(max);
    this.anchored = new Uint8Array(max);
    this.cursor = 0;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo = g;
    this.mat = pointsMaterial(additive);
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
  }

  emit(x, y, z, vx, vy, vz, life, size, r, gg, b, { gravity = 0, drag = 0, anchored = false } = {}) {
    const i = this.cursor; this.cursor = (this.cursor + 1) % this.max;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.col[i * 3] = r; this.col[i * 3 + 1] = gg; this.col[i * 3 + 2] = b;
    this.life[i] = life; this.maxLife[i] = life;
    this.size0[i] = size; this.size[i] = size; this.alpha[i] = 1;
    this.grav[i] = gravity; this.drag[i] = drag; this.anchored[i] = anchored ? 1 : 0;
  }

  // scroll: 이번 프레임 세계가 카메라 쪽(+z)으로 움직인 거리
  update(dt, scroll) {
    for (let i = 0; i < this.max; i++) {
      if (this.life[i] <= 0) { this.alpha[i] = 0; continue; }
      this.life[i] -= dt;
      const k = Math.max(0, this.life[i] / this.maxLife[i]);
      const dr = Math.exp(-this.drag[i] * dt);
      this.vel[i * 3] *= dr; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * dr - this.grav[i] * dt; this.vel[i * 3 + 2] *= dr;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] = Math.max(0.02, this.pos[i * 3 + 1] + this.vel[i * 3 + 1] * dt);
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt + (this.anchored[i] ? scroll : 0);
      this.alpha[i] = k * (2 - k);
      this.size[i] = this.size0[i] * (0.4 + 0.6 * k);
    }
    const a = this.geo.attributes;
    a.position.needsUpdate = true; a.aColor.needsUpdate = true; a.aSize.needsUpdate = true; a.aAlpha.needsUpdate = true;
  }

  clear() { this.life.fill(0); this.alpha.fill(0); this.geo.attributes.aAlpha.needsUpdate = true; }
}
