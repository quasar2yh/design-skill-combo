/**
 * 반딧불. 배 끝의 금빛, 떨리는 날개, 땅에 떨어지는 빛 웅덩이까지 한 마리의 벌레로 그린다.
 * 금빛은 이 게임에서 오직 '모을 것'에만 쓴다.
 */
import * as THREE from 'three';
import { BEND_GLSL, AIR_GLSL, env } from './env.js';

const CAPACITY = 220;
const GATHER = 0.34; // 여우에게 빨려드는 시간(초)

const QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);

const COMMON_VERT = /* glsl */ `
attribute vec4 iFly;   // xyz: 자리, w: 난수
attribute float iGone; // 0: 떠 있음, 0..1: 빨려드는 중
uniform float uTime;
uniform vec3 uFoxPos;
varying vec2 vUv;
varying float vSeed;
varying float vPower;
varying vec3 vBent;
${BEND_GLSL}
vec3 flyAt() {
  vec3 p = iFly.xyz;
  float a = iFly.w * 6.2832;
  // 제자리에서 느리게 맴돈다.
  p += vec3(sin(uTime * 1.3 + a * 3.0) * 0.09, sin(uTime * 1.9 + a * 5.0) * 0.07, cos(uTime * 1.1 + a * 2.0) * 0.09);
  if (iGone > 0.0) {
    float k = iGone * iGone * (3.0 - 2.0 * iGone);
    vec3 to = uFoxPos + vec3(0.0, 0.05, 0.75);
    float swirl = sin(iGone * 3.1416);
    p = mix(p, to, k) + swirl * vec3(cos(a + iGone * 7.0) * 0.5, 0.25 + sin(a + iGone * 7.0) * 0.4, 0.0);
  }
  return p;
}
float pulse() {
  float a = iFly.w * 6.2832;
  return 0.78 + 0.22 * sin(uTime * 2.7 + a * 4.0) + 0.7 * iGone;
}
`;

const BODY_VERT = /* glsl */ `
${COMMON_VERT}
void main() {
  vec3 p = flyAt();
  vBent = bendWorld(p);
  vec4 view = viewMatrix * vec4(vBent, 1.0);
  // 멀어져도 점 하나보다 작아지지 않게 하되, 커진 만큼 밝기를 나눈다.
  float size = 0.46;
  float d = -view.z;
  float grow = max(1.0, d * 0.022);
  vPower = pulse() / (grow * 0.75 + 0.25) * smoothstep(1.02, 0.7, iGone);
  view.xy += position.xy * size * grow * (1.0 - 0.45 * iGone);
  vUv = position.xy;
  vSeed = iFly.w;
  gl_Position = projectionMatrix * view;
}
`;

const BODY_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
varying float vSeed;
varying float vPower;
varying vec3 vBent;
uniform float uTime;
${AIR_GLSL}
void main() {
  float r2 = dot(vUv, vUv);
  if (r2 > 1.0) discard;
  float tilt = (vSeed - 0.5) * 1.6;
  mat2 m = mat2(cos(tilt), sin(tilt), -sin(tilt), cos(tilt));
  vec2 q = m * vUv * 4.6;
  // 빛나는 배(아래)와 어두운 머리·가슴(위)
  vec2 b = (q - vec2(0.0, -0.16)) / vec2(0.21, 0.36);
  float belly = exp(-dot(b, b) * 1.15);
  vec2 h = (q - vec2(0.0, 0.34)) / vec2(0.15, 0.2);
  float head = smoothstep(1.0, 0.7, dot(h, h));
  // 날개는 빛을 받아 부채처럼 번진다.
  float flap = 0.75 + 0.25 * sin(uTime * 71.0 + vSeed * 40.0);
  vec2 w = vec2(abs(q.x), q.y);
  vec2 wing = (w - vec2(0.42 * flap, 0.3)) / vec2(0.40, 0.15);
  wing = mat2(0.88, -0.47, 0.47, 0.88) * wing;
  float veil = exp(-dot(wing, wing) * 1.7);
  float halo = pow(1.0 - r2, 3.0);
  vec3 gold = vec3(1.0, 0.66, 0.20);
  vec3 color = gold * (halo * halo * 0.42 + halo * 0.05) + vec3(1.0, 0.86, 0.46) * belly * 4.6 + gold * veil * 0.34;
  color *= 1.0 - head * 0.94;
  float dist = length(vBent - cameraPosition);
  float T = exp(-uAirShape.x * 0.7 * dist);
  gl_FragColor = vec4(color * vPower * T, 1.0);
}
`;

// 땅에 번지는 빛. 길 바닥을 실제로 비추는 역할을 한다.
const POOL_VERT = /* glsl */ `
${COMMON_VERT}
void main() {
  vec3 p = flyAt();
  float h = max(p.y, 0.05);
  float radius = 0.7 + h * 0.75;
  vPower = pulse() * (1.0 - iGone) / (0.55 + h * h);
  vUv = position.xy;
  vSeed = iFly.w;
  vBent = bendWorld(vec3(p.x + position.x * radius, 0.05, p.z + position.y * radius));
  gl_Position = projectionMatrix * viewMatrix * vec4(vBent, 1.0);
}
`;

const POOL_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
varying float vSeed;
varying float vPower;
varying vec3 vBent;
uniform sampler2D uNoise;
${AIR_GLSL}
void main() {
  float r2 = dot(vUv, vUv);
  if (r2 > 1.0) discard;
  float fall = (1.0 - r2);
  float grain = 0.55 + 0.9 * texture2D(uNoise, vBent.xz * 0.9).a;
  float dist = length(vBent - cameraPosition);
  gl_FragColor = vec4(vec3(1.0, 0.60, 0.19) * fall * fall * vPower * grain * 0.105 * exp(-uAirShape.x * dist), 1.0);
}
`;

function geometry(attributes) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(QUAD, 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [name, attribute] of Object.entries(attributes)) g.setAttribute(name, attribute);
  g.instanceCount = 0;
  return g;
}

export class Fireflies {
  constructor() {
    this.group = new THREE.Group();
    this.fly = new THREE.InstancedBufferAttribute(new Float32Array(CAPACITY * 4), 4);
    this.gone = new THREE.InstancedBufferAttribute(new Float32Array(CAPACITY), 1);
    this.fly.setUsage(THREE.DynamicDrawUsage);
    this.gone.setUsage(THREE.DynamicDrawUsage);
    this.geometry = geometry({ iFly: this.fly, iGone: this.gone });
    const material = (vertexShader, fragmentShader) =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { ...env },
        transparent: true,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        toneMapped: false,
      });
    this.pool = new THREE.Mesh(this.geometry, material(POOL_VERT, POOL_FRAG));
    this.pool.material.side = THREE.DoubleSide;
    this.pool.material.polygonOffset = true;
    this.pool.material.polygonOffsetFactor = -4;
    this.pool.material.polygonOffsetUnits = -4;
    this.body = new THREE.Mesh(this.geometry, material(BODY_VERT, BODY_FRAG));
    this.pool.renderOrder = 60;
    this.body.renderOrder = 61;
    for (const mesh of [this.pool, this.body]) {
      mesh.frustumCulled = false;
      this.group.add(mesh);
    }
    this.taken = new Map();
  }

  reset() {
    this.taken.clear();
  }

  update(dt, flies) {
    const a = this.fly.array;
    const g = this.gone.array;
    let n = 0;
    for (const f of flies) {
      if (n >= CAPACITY) break;
      let gone = 0;
      if (f.taken) {
        gone = Math.min(1, (this.taken.get(f.id) ?? 0) + dt / GATHER);
        this.taken.set(f.id, gone);
        if (gone >= 1) continue;
      }
      a[n * 4] = f.x;
      a[n * 4 + 1] = f.y;
      a[n * 4 + 2] = -f.s;
      a[n * 4 + 3] = f.seed;
      g[n] = gone;
      n++;
    }
    if (this.taken.size > 400) this.taken.clear();
    this.geometry.instanceCount = n;
    this.group.visible = n > 0;
    this.fly.needsUpdate = true;
    this.gone.needsUpdate = true;
  }
}
