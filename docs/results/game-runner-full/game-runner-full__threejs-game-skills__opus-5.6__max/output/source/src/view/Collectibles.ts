import * as THREE from 'three';
import type { Firefly, MoonCharm } from '../sim/types';
import { ATMOSPHERE_GLSL, BEND_GLSL, shade, shared } from './shading';

const MAX_FIREFLIES = 96;
const MAX_MOONS = 3;

/** 빛을 더하기만 하는 재질의 공통 설정 */
export const ADDITIVE = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendEquation: THREE.AddEquation,
} as const;

type SpriteMesh = THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;

/** 반딧불과 달의 가호. 자리만 바꿔 가며 다시 쓰는 인스턴스 묶음이다. */
export class Collectibles {
  readonly group = new THREE.Group();
  private readonly spots = new THREE.InstancedBufferAttribute(new Float32Array(MAX_FIREFLIES * 4), 4);
  private readonly glow = { value: 1 };
  private readonly lights: SpriteMesh;
  private readonly pools: SpriteMesh;
  private readonly moons: Array<{ root: THREE.Group; crescent: THREE.Mesh }> = [];
  private readonly moonParts: Array<{ dispose(): void }> = [];

  constructor() {
    this.spots.setUsage(THREE.DynamicDrawUsage);
    this.lights = this.sprites(FIREFLY_VERTEX, FIREFLY_FRAGMENT);
    this.pools = this.sprites(POOL_VERTEX, POOL_FRAGMENT);
    this.pools.renderOrder = 6;
    this.lights.renderOrder = 9;
    this.group.add(this.pools, this.lights);
    this.createMoons();
  }

  update(fireflies: readonly Firefly[], moons: readonly MoonCharm[], time: number, glow = 1): void {
    this.glow.value = glow;
    const data = this.spots.array as Float32Array;
    let count = 0;
    for (const firefly of fireflies) {
      if (firefly.taken || count >= MAX_FIREFLIES) continue;
      const i = count * 4;
      data[i] = firefly.x;
      data[i + 1] = firefly.y;
      data[i + 2] = -firefly.z;
      data[i + 3] = (firefly.id * 0.6180339) % 1;
      count += 1;
    }
    this.lights.geometry.instanceCount = count;
    this.pools.geometry.instanceCount = count;
    this.lights.visible = this.pools.visible = count > 0 && glow > 0;
    this.spots.needsUpdate = true;

    let used = 0;
    for (const moon of moons) {
      if (moon.taken || used >= MAX_MOONS) continue;
      const item = this.moons[used];
      item.root.visible = true;
      item.root.position.set(moon.x, 0, -moon.z);
      item.crescent.position.y = moon.y + 0.08 + Math.sin(time * 2.4) * 0.09;
      item.crescent.rotation.y = Math.sin(time * 1.7) * 0.75;
      used += 1;
    }
    for (let i = used; i < MAX_MOONS; i += 1) this.moons[i].root.visible = false;
  }

  dispose(): void {
    for (const mesh of [this.lights, this.pools]) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    for (const part of this.moonParts) part.dispose();
  }

  private sprites(vertexShader: string, fragmentShader: string): SpriteMesh {
    const plane = new THREE.PlaneGeometry(2, 2);
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setIndex(plane.getIndex());
    geometry.setAttribute('position', plane.getAttribute('position'));
    geometry.setAttribute('aSpot', this.spots);
    geometry.instanceCount = 0;
    const material = new THREE.ShaderMaterial({ ...ADDITIVE, uniforms: { ...shared, uGlow: this.glow }, vertexShader, fragmentShader });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    return mesh;
  }

  private createMoons(): void {
    const geometry = new THREE.ExtrudeGeometry(crescentShape(0.46, 0.27), {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.03,
      bevelSegments: 3,
      curveSegments: 28,
    });
    geometry.center();
    const material = shade(new THREE.MeshLambertMaterial({ color: '#cfe3ff' }), {
      key: 'moon-charm',
      rim: 1.1,
      fog: 0.7,
      fragmentLight: 'outgoingLight += uMoonColor * (0.95 + 0.25 * sin(uTime * 3.0));',
    });
    const glow = new THREE.ShaderMaterial({ ...ADDITIVE, uniforms: { ...shared }, vertexShader: MOON_GLOW_VERTEX, fragmentShader: MOON_GLOW_FRAGMENT });
    const beam = new THREE.ShaderMaterial({ ...ADDITIVE, side: THREE.DoubleSide, uniforms: { ...shared }, vertexShader: BEAM_VERTEX, fragmentShader: BEAM_FRAGMENT });
    const ring = new THREE.ShaderMaterial({ ...ADDITIVE, uniforms: { ...shared }, vertexShader: BEAM_VERTEX, fragmentShader: RING_FRAGMENT });
    const quad = new THREE.PlaneGeometry(2, 2);
    const column = new THREE.PlaneGeometry(1.5, 7).translate(0, 3.5, 0);
    const floor = new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2).translate(0, 0.03, 0);
    this.moonParts.push(geometry, material, glow, beam, ring, quad, column, floor);
    for (let i = 0; i < MAX_MOONS; i += 1) {
      const root = new THREE.Group();
      const crescent = new THREE.Mesh(geometry, material);
      crescent.rotation.z = 0.5;
      const halo = new THREE.Mesh(quad, glow);
      halo.position.y = 1.12;
      halo.renderOrder = 8;
      const light = new THREE.Mesh(column, beam);
      light.renderOrder = 7;
      const rings = new THREE.Mesh(floor, ring);
      rings.renderOrder = 6;
      for (const mesh of [crescent, halo, light, rings]) mesh.frustumCulled = false;
      root.add(crescent, halo, light, rings);
      root.visible = false;
      this.moons.push({ root, crescent });
      this.group.add(root);
    }
  }
}

/** 바깥 원과 안쪽 원이 만나는 두 점을 뾰족한 끝으로 갖는 초승달(오른쪽이 볼록하다) */
function crescentShape(radius: number, offset: number): THREE.Shape {
  const inner = radius * 0.86;
  // 안쪽 원의 중심은 왼쪽으로 offset만큼. 두 원의 교점 각도를 구한다.
  const cx = -offset;
  const x = (radius * radius - inner * inner + cx * cx) / (2 * cx);
  const y = Math.sqrt(Math.max(0.0001, radius * radius - x * x));
  const outerAngle = Math.atan2(y, x);
  const innerAngle = Math.atan2(y, x - cx);
  const points: THREE.Vector2[] = [];
  const steps = 26;
  for (let i = 0; i <= steps; i += 1) {
    const a = -outerAngle + (i / steps) * outerAngle * 2;
    points.push(new THREE.Vector2(Math.cos(a) * radius, Math.sin(a) * radius));
  }
  for (let i = 1; i < steps; i += 1) {
    const a = innerAngle - (i / steps) * innerAngle * 2;
    points.push(new THREE.Vector2(cx + Math.cos(a) * inner, Math.sin(a) * inner));
  }
  return new THREE.Shape(points);
}

const FIREFLY_VERTEX = /* glsl */ `
attribute vec4 aSpot;
uniform float uTime;
varying vec2 vQuad;
varying float vSeed;
varying float vClear;
${BEND_GLSL}
${ATMOSPHERE_GLSL}
void main() {
  vQuad = position.xy;
  vSeed = aSpot.w;
  float phase = aSpot.w * 40.0;
  vec3 center = aSpot.xyz + vec3(sin(uTime * 1.9 + phase) * 0.05, sin(uTime * 2.6 + phase * 1.3) * 0.07, 0.0);
  vec4 mv = viewMatrix * vec4(center, 1.0);
  bendView(mv);
  float dist = length(mv.xyz);
  // 멀리서도 최소한의 크기를 지켜 다음 반딧불 줄이 보이게 한다
  float size = max(0.5, -mv.z * 0.0125);
  mv.xy += position.xy * size;
  gl_Position = projectionMatrix * mv;
  vClear = 1.0 - max(fogAmount(dist * 0.72), smoothstep(92.0, 110.0, dist));
}`;

const FIREFLY_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uGlow;
varying vec2 vQuad;
varying float vSeed;
varying float vClear;
void main() {
  float r2 = dot(vQuad, vQuad);
  if (r2 > 1.0) discard;
  // 꺼져 가는 불빛: 저마다 다른 박자로 희미해졌다 살아난다
  float pulse = 0.74 + 0.26 * sin(uTime * (2.2 + vSeed * 1.6) + vSeed * 40.0);
  float body = smoothstep(0.036, 0.006, r2);
  float halo = exp(-r2 * 9.0) * 0.34 * (1.0 - r2);
  // 파르르 떠는 날개 두 장
  float beat = 0.55 + 0.45 * sin(uTime * 46.0 + vSeed * 90.0);
  vec2 w = vec2(abs(vQuad.x), vQuad.y - 0.05);
  vec2 wing = (mat2(0.82, -0.57, 0.57, 0.82) * w - vec2(0.17, 0.05)) / vec2(0.15, 0.062 * beat + 0.02);
  float wings = smoothstep(1.0, 0.2, dot(wing, wing));
  vec3 gold = vec3(1.0, 0.68, 0.147);
  vec3 color = gold * (halo * pulse + body * (1.6 + 1.2 * pulse)) + vec3(1.0, 0.86, 0.5) * body * 0.7;
  color += vec3(0.75, 0.72, 0.6) * wings * 0.32;
  gl_FragColor = vec4(color * vClear * uGlow, 1.0);
}`;

const POOL_VERTEX = /* glsl */ `
attribute vec4 aSpot;
uniform float uTime;
varying vec2 vQuad;
varying float vLight;
${BEND_GLSL}
${ATMOSPHERE_GLSL}
void main() {
  vQuad = position.xy;
  float reach = 0.85 + aSpot.y * 0.25;
  // 바닥에 눕힌 사각형. 앞면이 위를 보도록 z를 뒤집는다.
  vec4 mv = viewMatrix * vec4(aSpot.x + position.x * reach, 0.025, aSpot.z - position.y * reach, 1.0);
  bendView(mv);
  gl_Position = projectionMatrix * mv;
  float dist = length(mv.xyz);
  float pulse = 0.74 + 0.26 * sin(uTime * (2.2 + aSpot.w * 1.6) + aSpot.w * 40.0);
  vLight = pulse * (1.0 - max(fogAmount(dist), smoothstep(80.0, 105.0, dist))) / (0.7 + aSpot.y * aSpot.y);
}`;

const POOL_FRAGMENT = /* glsl */ `
uniform float uGlow;
varying vec2 vQuad;
varying float vLight;
void main() {
  float k = max(0.0, 1.0 - length(vQuad));
  gl_FragColor = vec4(vec3(1.0, 0.68, 0.147) * k * k * 0.17 * vLight * uGlow, 1.0);
}`;

const MOON_GLOW_VERTEX = /* glsl */ `
varying vec2 vQuad;
varying float vClear;
${BEND_GLSL}
${ATMOSPHERE_GLSL}
void main() {
  vQuad = position.xy;
  vec4 mv = viewMatrix * modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  bendView(mv);
  float dist = length(mv.xyz);
  mv.xy += position.xy * max(1.5, -mv.z * 0.05);
  gl_Position = projectionMatrix * mv;
  vClear = 1.0 - max(fogAmount(dist * 0.62), smoothstep(94.0, 110.0, dist));
}`;

const MOON_GLOW_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform vec3 uMoonColor;
varying vec2 vQuad;
varying float vClear;
void main() {
  float r = length(vQuad);
  if (r > 1.0) discard;
  float angle = atan(vQuad.y, vQuad.x);
  float rays = 0.5 + 0.5 * sin(angle * 8.0 + uTime * 0.7) * sin(angle * 5.0 - uTime * 0.5);
  float glow = exp(-r * r * 6.0) * 0.42 + pow(max(1.0 - r, 0.0001), 2.0) * rays * 0.24;
  gl_FragColor = vec4(uMoonColor * glow * (1.0 - r) * vClear, 1.0);
}`;

const BEAM_VERTEX = /* glsl */ `
varying vec2 vUv;
varying float vClear;
${BEND_GLSL}
${ATMOSPHERE_GLSL}
void main() {
  vUv = uv;
  vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.0);
  bendView(mv);
  gl_Position = projectionMatrix * mv;
  float dist = length(mv.xyz);
  vClear = (1.0 - max(fogAmount(dist * 0.62), smoothstep(94.0, 110.0, dist))) * smoothstep(3.0, 8.0, dist);
}`;

const BEAM_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform sampler2D uNoise;
uniform vec3 uMoonColor;
varying vec2 vUv;
varying float vClear;
void main() {
  float across = 1.0 - abs(vUv.x * 2.0 - 1.0);
  float drift = texture2D(uNoise, vec2(vUv.x * 0.5, vUv.y * 0.6 - uTime * 0.12)).r;
  float fall = pow(max(1.0 - vUv.y, 0.0001), 1.6);
  gl_FragColor = vec4(uMoonColor * across * across * fall * (0.16 + 0.3 * drift) * vClear, 1.0);
}`;

const RING_FRAGMENT = /* glsl */ `
uniform float uTime;
uniform vec3 uMoonColor;
varying vec2 vUv;
varying float vClear;
void main() {
  float r = length(vUv * 2.0 - 1.0);
  float wave = fract(uTime * 0.55);
  float ripple = smoothstep(0.09, 0.0, abs(r - wave)) * (1.0 - wave);
  float base = smoothstep(1.0, 0.0, r) * 0.22;
  gl_FragColor = vec4(uMoonColor * (ripple * 0.5 + base) * step(r, 1.0) * vClear, 1.0);
}`;
