import * as THREE from 'three';
import { ATMOSPHERE_GLSL, BEND_GLSL, shared } from './shading';

export interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  size: number;
  /** 수명이 다했을 때의 크기 배율 */
  grow?: number;
  color: THREE.Color;
  alpha?: number;
  gravity?: number;
  /** 초당 속도가 줄어드는 정도 */
  drag?: number;
  spin?: number;
  /** 빛: 0 둥근 빛 1 별빛 / 먼지: 0 먼지 1 부스러기 */
  shape?: number;
}

/** 입자마다: 속도 xyz, 나이, 수명, 크기, 성장, 중력, 저항, 회전 속도, 불투명도 */
const STRIDE = 11;

/** 미리 잡아 둔 배열만 돌려 쓰는 파티클 묶음. 하나는 빛(더하기), 하나는 먼지(섞기)로 쓴다. */
export class ParticleField {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private readonly place: THREE.InstancedBufferAttribute;
  private readonly tint: THREE.InstancedBufferAttribute;
  private readonly look: THREE.InstancedBufferAttribute;
  private readonly state: Float32Array;
  private readonly alive: Uint8Array;
  private next = 0;
  private active = 0;

  constructor(private readonly capacity: number, light: boolean) {
    const plane = new THREE.PlaneGeometry(2, 2);
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setIndex(plane.getIndex());
    geometry.setAttribute('position', plane.getAttribute('position'));
    this.place = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
    this.tint = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
    this.look = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 2), 2);
    geometry.setAttribute('aPlace', this.place.setUsage(THREE.DynamicDrawUsage));
    geometry.setAttribute('aTint', this.tint.setUsage(THREE.DynamicDrawUsage));
    geometry.setAttribute('aLook', this.look.setUsage(THREE.DynamicDrawUsage));
    geometry.instanceCount = capacity;
    this.state = new Float32Array(capacity * STRIDE);
    this.alive = new Uint8Array(capacity);
    const material = new THREE.ShaderMaterial({
      uniforms: { ...shared },
      vertexShader: VERTEX,
      fragmentShader: light ? LIGHT_FRAGMENT : DUST_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: light ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = light ? 11 : 10;
    this.mesh.visible = false;
  }

  get count(): number {
    return this.active;
  }

  emit(p: Particle): void {
    const i = this.next;
    this.next = (this.next + 1) % this.capacity;
    if (!this.alive[i]) this.active += 1;
    this.alive[i] = 1;
    const { state } = this;
    const s = i * STRIDE;
    state[s] = p.vx;
    state[s + 1] = p.vy;
    state[s + 2] = p.vz;
    state[s + 3] = 0;
    state[s + 4] = p.life;
    state[s + 5] = p.size;
    state[s + 6] = p.grow ?? 0.2;
    state[s + 7] = p.gravity ?? 0;
    state[s + 8] = p.drag ?? 0;
    state[s + 9] = p.spin ?? 0;
    state[s + 10] = p.alpha ?? 1;
    this.place.setXYZW(i, p.x, p.y, p.z, p.size);
    this.tint.setXYZW(i, p.color.r, p.color.g, p.color.b, p.alpha ?? 1);
    this.look.setXY(i, (i * 2.399) % 6.283, p.shape ?? 0);
  }

  update(dt: number): void {
    this.mesh.visible = this.active > 0;
    if (this.active === 0) return;
    const { state, alive } = this;
    const place = this.place.array as Float32Array;
    const tint = this.tint.array as Float32Array;
    const look = this.look.array as Float32Array;
    for (let i = 0; i < this.capacity; i += 1) {
      if (!alive[i]) continue;
      const s = i * STRIDE;
      const p = i * 4;
      const age = (state[s + 3] += dt);
      const t = age / state[s + 4];
      if (t >= 1) {
        alive[i] = 0;
        this.active -= 1;
        place[p + 3] = 0;
        tint[p + 3] = 0;
        continue;
      }
      const slow = Math.exp(-state[s + 8] * dt);
      state[s] *= slow;
      state[s + 1] = state[s + 1] * slow - state[s + 7] * dt;
      state[s + 2] *= slow;
      place[p] += state[s] * dt;
      place[p + 1] += state[s + 1] * dt;
      place[p + 2] += state[s + 2] * dt;
      if (state[s + 7] > 0 && place[p + 1] < 0.03) {
        place[p + 1] = 0.03;
        state[s + 1] *= -0.35;
      }
      place[p + 3] = state[s + 5] * (1 + (state[s + 6] - 1) * t);
      tint[p + 3] = state[s + 10] * Math.min(1, t * 12) * (1 - t) * (1 + t);
      look[i * 2] += state[s + 9] * dt;
    }
    this.place.needsUpdate = true;
    this.tint.needsUpdate = true;
    this.look.needsUpdate = true;
  }

  clear(): void {
    this.alive.fill(0);
    this.active = 0;
    this.next = 0;
    (this.place.array as Float32Array).fill(0);
    (this.tint.array as Float32Array).fill(0);
    this.place.needsUpdate = true;
    this.tint.needsUpdate = true;
    this.mesh.visible = false;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

const VERTEX = /* glsl */ `
attribute vec4 aPlace;
attribute vec4 aTint;
attribute vec2 aLook;
varying vec2 vQuad;
varying vec4 vTint;
varying vec2 vLook;
varying float vClear;
${BEND_GLSL}
${ATMOSPHERE_GLSL}
void main() {
  vQuad = position.xy;
  vTint = aTint;
  vLook = aLook;
  vClear = 0.0;
  if (aPlace.w <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec4 mv = viewMatrix * vec4(aPlace.xyz, 1.0);
  bendView(mv);
  float c = cos(aLook.x);
  float s = sin(aLook.x);
  mv.xy += mat2(c, s, -s, c) * position.xy * aPlace.w;
  gl_Position = projectionMatrix * mv;
  // 카메라에 바짝 붙은 입자는 화면을 덮지 않게 지운다
  vClear = (1.0 - fogAmount(length(mv.xyz))) * smoothstep(1.2, 3.0, -mv.z);
}`;

const LIGHT_FRAGMENT = /* glsl */ `
varying vec2 vQuad;
varying vec4 vTint;
varying vec2 vLook;
varying float vClear;
void main() {
  float r = length(vQuad);
  if (r > 1.0) discard;
  float round_ = exp(-r * r * 14.0) * 2.2 + exp(-r * r * 3.5) * 0.25 * (1.0 - r);
  vec2 a = abs(vQuad);
  float star = max(0.0, 1.0 - (sqrt(a.x + 0.0001) + sqrt(a.y + 0.0001)) * 1.02) * 2.6 + exp(-r * r * 30.0) * 1.8;
  float light = mix(round_, star, step(0.5, vLook.y));
  gl_FragColor = vec4(vTint.rgb * light * vTint.a * vClear, 1.0);
}`;

const DUST_FRAGMENT = /* glsl */ `
uniform sampler2D uNoise;
varying vec2 vQuad;
varying vec4 vTint;
varying vec2 vLook;
varying float vClear;
void main() {
  float r = length(vQuad);
  float alpha;
  vec3 color = vTint.rgb;
  if (vLook.y > 0.5) {
    // 부스러기: 각진 조각
    vec2 q = abs(vQuad * vec2(1.0, 1.7));
    if (max(q.x, q.y) + 0.35 * min(q.x, q.y) > 0.8) discard;
    alpha = min(1.0, vTint.a * 2.5);
    color *= 0.75 + 0.5 * step(vQuad.y, vQuad.x * 0.6);
  } else {
    if (r > 1.0) discard;
    float puff = texture2D(uNoise, vQuad * 0.21 + vLook.x * 0.37).r;
    // 옅어질수록 가장자리부터 갉아 없앤다
    alpha = smoothstep(0.0, 0.5, (1.0 - r) * (0.55 + puff * 1.1) - (1.0 - vTint.a) * 0.28) * vTint.a;
    color *= 0.75 + 0.5 * smoothstep(-0.6, 0.7, vQuad.y * cos(vLook.x) + vQuad.x * sin(vLook.x));
  }
  alpha *= vClear;
  gl_FragColor = vec4(color * alpha, alpha);
}`;
