/**
 * 입자와 땅의 빛무늬. 태어난 순간의 값만 기록하고 움직임은 정점 셰이더가 해석식으로 계산한다.
 * 한 버퍼를 돌려 쓰므로 터질 때마다 메모리를 새로 잡지 않는다.
 */
import * as THREE from 'three';
import { TAU } from '../core/math.js';
import { AIR_GLSL, BEND_GLSL, env } from './env.js';

const CAPACITY = 1400;
export const KIND = { spark: 0, wisp: 1, ring: 2, thorn: 3 };

const VERT = /* glsl */ `
attribute vec4 iBirth; // xyz: 태어난 자리, w: 태어난 시각
attribute vec4 iMove;  // xyz: 처음 속도, w: 수명
attribute vec4 iLook;  // rgb: 색(HDR), w: 크기
attribute vec2 iKind;  // x: 종류, y: 난수
uniform float uTime;
varying vec2 vUv;
varying vec3 vColor;
varying float vLife;
varying float vKind;
varying float vSeed;
${BEND_GLSL}
void main() {
  float age = uTime - iBirth.w;
  float t = age / iMove.w;
  vUv = position.xy;
  vKind = iKind.x;
  vSeed = iKind.y;
  vLife = t;
  vColor = iLook.rgb;
  if (t < 0.0 || t >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  bool ring = iKind.x > 1.5 && iKind.x < 2.5;
  float drag = iKind.x < 0.5 ? 3.2 : 1.7;
  vec3 p = iBirth.xyz + iMove.xyz * (1.0 - exp(-drag * age)) / drag;
  float a = iKind.y * 6.2832;
  if (iKind.x < 0.5) p.y += 0.25 * age - 0.9 * age * age;
  if (iKind.x > 0.5 && iKind.x < 1.5) {
    // 여우불은 흔들리며 떠오른다.
    p.y += 0.55 * age + 0.35 * age * age;
    p.x += sin(age * 5.0 + a) * 0.13 * age * 2.0;
    p.z += cos(age * 4.1 + a) * 0.13 * age * 2.0;
  }
  if (iKind.x > 2.5) p.y -= 4.2 * age * age;
  float size = iLook.w;
  if (ring) {
    float grow = size * (0.25 + 1.0 - exp(-4.5 * t));
    p = bendWorld(vec3(p.x + position.x * grow, max(p.y, 0.06), p.z + position.y * grow));
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    return;
  }
  vec3 b = bendWorld(p);
  vec4 view = viewMatrix * vec4(b, 1.0);
  vColor *= smoothstep(0.6, 3.0, -view.z); // 눈앞을 스치는 입자가 화면을 덮지 않게
  size *= iKind.x < 1.5 && iKind.x > 0.5 ? (0.55 + 0.7 * sin(3.1416 * min(t * 1.25, 1.0))) : 1.0 - 0.7 * t;
  vec2 q = position.xy;
  if (iKind.x < 0.5 || iKind.x > 2.5) {
    // 불티와 가시 조각은 날아가는 쪽으로 길쭉하다.
    vec3 v = iMove.xyz * exp(-drag * age);
    v.y += iKind.x < 0.5 ? 0.25 - 1.8 * age : -8.4 * age;
    vec2 dir = (viewMatrix * vec4(v, 0.0)).xy;
    float l = length(dir);
    dir = l > 1e-3 ? dir / l : vec2(0.0, 1.0);
    float stretch = 1.0 + min(l * 0.32, 3.0);
    q = dir * position.y * stretch + vec2(-dir.y, dir.x) * position.x;
  }
  view.xy += q * size;
  gl_Position = projectionMatrix * view;
}
`;

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
varying vec3 vColor;
varying float vLife;
varying float vKind;
varying float vSeed;
uniform sampler2D uNoise;
uniform float uTime;
void main() {
  float r2 = dot(vUv, vUv);
  if (r2 > 1.0) discard;
  float fade = 1.0 - vLife;
  float a;
  if (vKind < 0.5) a = exp(-r2 * 6.0) * fade * fade * 1.5;
  else if (vKind < 1.5) {
    // 물방울 모양의 불꽃을 노이즈로 갉아 낸다.
    vec2 q = vUv;
    float up = smoothstep(-0.5, 1.0, q.y);
    q.x += (texture2D(uNoise, vec2(vSeed * 7.0 + uTime * 0.3, q.y * 0.22 - uTime * 0.8)).r - 0.5) * 1.5 * up;
    q.x *= 1.25 + up * up * 3.2;
    float n = texture2D(uNoise, q * 0.2 + vec2(vSeed * 3.0, -uTime * 0.6)).r;
    float body = max(0.0, 1.0 - length(q * vec2(1.0, 1.05 - 0.25 * up)) - (n - 0.4) * 0.9);
    a = body * body * 1.9 * min(1.0, vLife * 7.0) * fade;
  } else if (vKind < 2.5) {
    float r = sqrt(r2);
    a = (exp(-pow((r - 0.78) * 9.0, 2.0)) + 0.22 * (1.0 - r)) * fade * fade;
  } else a = smoothstep(1.0, 0.4, r2 * 1.4) * fade;
  gl_FragColor = vec4(vColor * a, 1.0);
}
`;

// 떠다니는 달빛 먼지. 카메라를 둘러싼 상자 안에서 되풀이되고, 빨라지면 길게 늘어난다.
const MOTE_VERT = /* glsl */ `
attribute vec4 iMote;
uniform float uTime;
uniform float uStreak;
varying vec2 vUv;
varying float vPower;
${BEND_GLSL}
void main() {
  const vec3 box = vec3(22.0, 7.0, 46.0);
  vec3 p = iMote.xyz * box;
  p.x += sin(uTime * 0.31 + iMote.w * 40.0) * 0.6 + uTime * 0.12;
  p.y += sin(uTime * 0.43 + iMote.w * 70.0) * 0.4;
  vec3 origin = vec3(cameraPosition.x - box.x * 0.5, 0.0, cameraPosition.z - box.z + 3.0);
  p = origin + mod(p - origin, box);
  p.y += 0.25;
  vec3 b = bendWorld(p);
  vec4 view = viewMatrix * vec4(b, 1.0);
  vec4 tail = viewMatrix * vec4(bendWorld(p + vec3(0.0, 0.0, -uStreak)), 1.0);
  float size = (0.012 + 0.016 * iMote.w) * (1.0 + -view.z * 0.03);
  vec2 dir = view.xy / -view.z - tail.xy / -tail.z;
  float l = length(dir);
  dir = l > 1e-4 ? dir / l : vec2(0.0, 1.0);
  vec4 at = position.y > 0.0 ? view : tail;
  at.xy += (dir * position.y + vec2(-dir.y, dir.x) * position.x) * size;
  vUv = position.xy;
  float near = smoothstep(0.6, 3.0, -view.z) * smoothstep(43.0, 26.0, -view.z);
  vPower = near * (0.4 + 0.6 * iMote.w) / (1.0 + uStreak * 1.6);
  gl_Position = projectionMatrix * at;
}
`;

const MOTE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
varying float vPower;
uniform vec3 uMoonColor;
void main() {
  float a = exp(-vUv.x * vUv.x * 4.0) * smoothstep(1.0, 0.2, abs(vUv.y));
  gl_FragColor = vec4(uMoonColor * a * vPower * 0.34, 1.0);
}
`;

const additive = (options) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    side: THREE.DoubleSide,
    toneMapped: false,
    ...options,
  });

function quads(attributes, count) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [name, attribute] of Object.entries(attributes)) g.setAttribute(name, attribute);
  g.instanceCount = count;
  return g;
}

export class Effects {
  constructor() {
    this.group = new THREE.Group();
    const make = (size) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(CAPACITY * size), size);
      a.setUsage(THREE.DynamicDrawUsage);
      return a;
    };
    this.birth = make(4);
    this.move = make(4);
    this.look = make(4);
    this.kind = make(2);
    this.birth.array.fill(-99);
    this.next = 0;
    this.dirty = [CAPACITY, 0];
    this.particles = new THREE.Mesh(
      quads({ iBirth: this.birth, iMove: this.move, iLook: this.look, iKind: this.kind }, CAPACITY),
      additive({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...env } }),
    );
    this.particles.frustumCulled = false;
    this.particles.renderOrder = 70;
    this.group.add(this.particles);

    const motes = new Float32Array(420 * 4).map(() => Math.random());
    this.streak = { value: 0 };
    this.motes = new THREE.Mesh(
      quads({ iMote: new THREE.InstancedBufferAttribute(motes, 4) }, 420),
      additive({ vertexShader: MOTE_VERT, fragmentShader: MOTE_FRAG, uniforms: { ...env, uStreak: this.streak } }),
    );
    this.motes.frustumCulled = false;
    this.motes.renderOrder = 65;
    this.group.add(this.motes);
  }

  setDensity(ratio) {
    this.motes.geometry.instanceCount = Math.round(420 * ratio);
  }

  /** z는 월드 좌표(-s) */
  emit(kind, x, y, z, vx, vy, vz, life, size, r, g, b, delay = 0) {
    const i = this.next;
    this.next = (this.next + 1) % CAPACITY;
    this.birth.array.set([x, y, z, env.uTime.value + delay], i * 4);
    this.move.array.set([vx, vy, vz, life], i * 4);
    this.look.array.set([r, g, b, size], i * 4);
    this.kind.array.set([kind, Math.random()], i * 2);
    this.dirty[0] = Math.min(this.dirty[0], i);
    this.dirty[1] = Math.max(this.dirty[1], i + 1);
  }

  /** 바뀐 구간만 GPU로 보낸다. */
  flush() {
    const [from, to] = this.dirty;
    if (to <= from) return;
    for (const a of [this.birth, this.move, this.look, this.kind]) {
      a.clearUpdateRanges();
      a.addUpdateRange(from * a.itemSize, (to - from) * a.itemSize);
      a.needsUpdate = true;
    }
    this.dirty = [CAPACITY, 0];
  }

  // ── 장면별 묶음 ─────────────────────────────────────────

  /** 반딧불을 모았을 때: 금빛 불티와 잔물결 */
  collect(x, y, z, speed, big) {
    const n = big ? 9 : 5;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU;
      const v = 0.8 + Math.random() * 2.2;
      this.emit(KIND.spark, x, y, z, Math.cos(a) * v, Math.sin(a) * v + 0.8, -speed * (0.72 + Math.random() * 0.25) * 1.1, 0.32 + Math.random() * 0.3, 0.05 + Math.random() * 0.035, 2.6, 1.5, 0.42);
    }
  }

  /** 발자국마다 땅에 번지는 여우불 */
  step(x, z, power) {
    this.emit(KIND.ring, x, 0.06, z, 0, 0, 0, 0.55, 0.5, 0.10 * power, 0.34 * power, 0.50 * power);
  }

  wisp(x, y, z, vx, vy, vz, size, power = 1) {
    this.emit(KIND.wisp, x, y, z, vx, vy, vz, 0.55 + Math.random() * 0.45, size, 0.18 * power, 0.62 * power, 0.95 * power);
  }

  land(x, z, speed, hard) {
    this.emit(KIND.ring, x, 0.06, z - 0.3, 0, 0, 0, 0.7, hard ? 1.7 : 1.2, 0.22, 0.66, 0.95);
    const n = hard ? 14 : 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      this.emit(KIND.spark, x, 0.12, z, Math.cos(a) * 2.6, 0.8 + Math.random(), -speed * 0.7 + Math.sin(a) * 2, 0.4, 0.045, 0.4, 1.1, 1.5);
    }
  }

  /** 부딪힘: 붉은 가시 조각과 흩어지는 여우불 */
  hit(x, y, z, speed, thorny) {
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * TAU;
      const v = 2 + Math.random() * 4;
      const red = thorny || i % 3 === 0;
      this.emit(KIND.thorn, x + Math.cos(a) * 0.3, y + 0.5 + Math.random() * 0.4, z - 0.5, Math.cos(a) * v, 1.4 + Math.random() * 3.2, -speed * 0.35 + Math.sin(a) * v, 0.6 + Math.random() * 0.4, 0.045 + Math.random() * 0.03, red ? 1.9 : 0.5, red ? 0.2 : 0.42, red ? 0.22 : 0.36);
    }
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * TAU;
      this.wisp(x + Math.cos(a) * 0.3, y + 0.4 + Math.random() * 0.5, z, Math.cos(a) * 2.4, Math.random() * 2, -speed * 0.5 + Math.sin(a) * 2.4, 0.2 + Math.random() * 0.16, 1.3);
    }
  }

  /** 새 꼬리: 여우를 감아 오르는 빛의 고리 */
  bloom(x, y, z, speed) {
    this.emit(KIND.ring, x, 0.07, z, 0, 0, -speed * 1.3, 0.9, 2.6, 1.5, 0.95, 0.35);
    for (let i = 0; i < 46; i++) {
      const u = i / 46;
      const a = u * TAU * 2.5;
      const gold = i % 2 === 0;
      this.emit(gold ? KIND.spark : KIND.wisp, x + Math.cos(a) * 0.6, y + 0.2 + u * 1.2, z + Math.sin(a) * 0.6, Math.cos(a + 1.2) * 2.2, 1.2 + u, -speed * 1.25 + Math.sin(a + 1.2) * 2.2, 0.6 + u * 0.4, gold ? 0.06 : 0.2, gold ? 2.6 : 0.3, gold ? 1.6 : 0.8, gold ? 0.5 : 1.2, u * 0.12);
    }
  }
}
