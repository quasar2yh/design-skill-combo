import * as THREE from 'three';
import { createRng } from '../sim/rng.ts';
import { Kind } from '../sim/types.ts';
import type { KindId } from '../sim/types.ts';
import { chamferBox, cyl, PartBuilder, plate, ring } from './geo.ts';
import { createHullMaterial } from './hull.ts';
import type { HullMaterial } from './hull.ts';
import { HOVER } from './drones.ts';
import { C } from './palette.ts';
import { dynamicAttr, quadInstances } from './shots.ts';

const PARTICLES = 1800;
const SHARDS = 130;
const RINGS = 36;
const DECALS = 56;

const SPARK = 0;
const SMOKE = 1;
const FLASH = 2;

const premultiplied = {
  transparent: true,
  depthWrite: false,
  toneMapped: false,
  side: THREE.DoubleSide,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
} as const;

/**
 * 불꽃·연기·섬광. 위치는 전부 정점 셰이더가 (태어난 시각, 초기 속도)로 계산하므로
 * 입자를 만들 때 한 번만 쓰고 매 프레임 CPU 비용이 없다.
 */
const PARTICLE_VERT = /* glsl */ `
attribute vec4 iPos;   // xyz, 태어난 시각
attribute vec4 iVel;   // xyz, 수명
attribute vec4 iColor; // rgb, 종류
attribute vec4 iInfo;  // 크기, 저항, 중력, 시드
uniform float uTime;
varying vec2 vQ; varying vec4 vColor4; varying float vT; varying float vSeed; varying float vY;
vec3 place(float t) {
  float k = max(iInfo.y, 0.01);
  vec3 p = iPos.xyz + iVel.xyz * (1.0 - exp(-k * t)) / k;
  p.y -= iInfo.z * t * t * 0.5;
  // 바닥에서 한 번 튀고 가라앉는다
  if (iColor.w < 0.5) p.y = p.y < 0.04 ? 0.04 + abs(p.y - 0.04) * 0.32 : p.y;
  return p;
}
void main() {
  float t = uTime - iPos.w;
  float life = iVel.w;
  vT = t / life; vQ = position.xy; vColor4 = iColor; vSeed = iInfo.w; vY = 1.0;
  if (t < 0.0 || vT >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 p = place(t);
  vec3 view = normalize(cameraPosition - p);
  float size = iInfo.x;
  vec3 world;
  if (iColor.w < 0.5) {
    vec3 q = place(max(0.0, t - 0.035));
    vec3 d = p - q;
    float l = length(d);
    vec3 dir = l > 1e-4 ? d / l : vec3(0.0, 1.0, 0.0);
    vec3 side = normalize(cross(dir, view) + vec3(1e-5));
    float shrink = 1.0 - vT * vT;
    world = p - dir * l * (0.5 - position.x * 0.5) * 1.6 + side * position.y * size * shrink + dir * position.x * size * 0.6;
  } else {
    vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), view) + vec3(1e-5));
    vec3 up = cross(view, right);
    float grow = iColor.w < 1.5 ? 0.45 + 0.9 * sqrt(max(vT, 1e-4)) : 1.0;
    float a = iColor.w < 1.5 ? iInfo.w * 6.28 + t * (iInfo.w - 0.5) * 1.6 : iInfo.w * 6.28;
    float c = cos(a), s = sin(a);
    vec2 r = vec2(position.x * c - position.y * s, position.x * s + position.y * c) * size * grow;
    world = p + right * r.x + up * r.y;
    vY = iColor.w < 1.5 ? smoothstep(-0.05, 0.55, world.y) : 1.0;
  }
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}`;

const PARTICLE_FRAG = /* glsl */ `
varying vec2 vQ; varying vec4 vColor4; varying float vT; varying float vSeed; varying float vY;
float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0)), f.x), f.y);
}
void main() {
  float k = vColor4.w;
  if (k < 0.5) {
    // 불꽃: 흰 심에서 색으로, 색에서 어둡게 식는다
    float y = 1.0 - vQ.y * vQ.y;
    float x = smoothstep(-1.0, 0.6, vQ.x) * smoothstep(1.0, 0.7, vQ.x);
    float v = y * y * x * (1.0 - vT);
    vec3 col = mix(vec3(1.0), vColor4.rgb, clamp(vT * 3.0 + 0.25, 0.0, 1.0));
    gl_FragColor = vec4(col * v * 2.6, 0.0);
  } else if (k < 1.5) {
    // 연기: 가장자리부터 노이즈로 뜯겨 사라진다
    float d = length(vQ);
    float e = n(vQ * 2.3 + vSeed * 31.0) * 0.6 + n(vQ * 5.1 + vSeed * 77.0) * 0.4;
    float a = smoothstep(1.0, 0.35, d + e * 0.55) * smoothstep(vT * 1.25 - 0.32, vT * 1.25 + 0.08, e);
    a *= vY * 0.62 * smoothstep(0.0, 0.06, vT);
    float light = 0.65 + 0.6 * smoothstep(0.7, -0.7, -vQ.y);
    vec3 ember = vec3(1.0, 0.36, 0.16) * exp(-vT * 18.0) * 0.8;
    gl_FragColor = vec4((vColor4.rgb * light + ember) * a, a);
  } else {
    // 섬광: 네 갈래 별과 부드러운 구
    float d2 = dot(vQ, vQ);
    float glow = exp(-d2 * 7.0) * smoothstep(1.0, 0.7, sqrt(d2));
    float star = exp(-abs(vQ.x) * 5.5 - abs(vQ.y) * 34.0) + exp(-abs(vQ.y) * 5.5 - abs(vQ.x) * 34.0);
    float f = 1.0 - vT; f *= f;
    vec3 col = mix(vColor4.rgb, vec3(1.0), clamp(glow * 1.2 - vT * 0.7, 0.0, 1.0));
    gl_FragColor = vec4(col * (glow * 1.7 + star * 1.2 * smoothstep(1.0, 0.6, sqrt(d2))) * f, 0.0);
  }
}`;

interface Shard {
  life: number;
  max: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  wx: number;
  wy: number;
  wz: number;
  scale: number;
}

const DRONE_COLORS: Record<KindId, [string, string, string]> = {
  [Kind.Rusher]: [C.rusher, C.rusherDark, C.droneTrim],
  [Kind.Sniper]: [C.sniper, C.sniperDark, '#cfc8e2'],
  [Kind.Splitter]: [C.splitter, C.splitterDark, C.droneTrim],
  [Kind.Mini]: [C.splitter, C.splitterDark, C.droneTrim],
};

/** 전투 이펙트 묶음. 게임 시간으로 움직이므로 히트스톱과 슬로모션에 함께 멈추고 느려진다 */
export class Fx {
  readonly group = new THREE.Group();
  time = 0;

  private readonly rng = createRng(77);
  private readonly pPos = dynamicAttr(PARTICLES, 4);
  private readonly pVel = dynamicAttr(PARTICLES, 4);
  private readonly pColor = dynamicAttr(PARTICLES, 4);
  private readonly pInfo = dynamicAttr(PARTICLES, 4);
  private readonly particleGeo: THREE.InstancedBufferGeometry;
  private readonly particleMaterial: THREE.ShaderMaterial;
  /** 한꺼번에 살아 있을 수 있는 입자 수. 느린 기기에서는 줄인다 */
  private capacity = PARTICLES;
  private pNext = 0;
  private pDirtyFrom = -1;
  private pDirtyCount = 0;

  private readonly shardMeshes: THREE.InstancedMesh[] = [];
  private readonly shardStates: THREE.InstancedBufferAttribute[] = [];
  private readonly shards: Shard[][] = [[], []];
  private readonly shardNext = [0, 0];
  private readonly shardMaterial: HullMaterial;

  private readonly rPos = dynamicAttr(RINGS, 4);
  private readonly rInfo = dynamicAttr(RINGS, 4);
  private readonly rColor = dynamicAttr(RINGS, 4);
  private readonly ringMaterial: THREE.ShaderMaterial;
  private rNext = 0;

  private readonly dPos = dynamicAttr(DECALS, 4);
  private readonly dInfo = dynamicAttr(DECALS, 4);
  private readonly decalMaterial: THREE.ShaderMaterial;
  private dNext = 0;

  private readonly lights: { light: THREE.PointLight; life: number; max: number; power: number }[] = [];
  private lightCount = 0;
  private lightNext = 0;

  private readonly color = new THREE.Color();
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();

  constructor(lightCount: number) {
    // 입자
    this.pPos.array.fill(-1000);
    this.particleGeo = quadInstances({ iPos: this.pPos, iVel: this.pVel, iColor: this.pColor, iInfo: this.pInfo });
    this.particleGeo.instanceCount = PARTICLES;
    this.particleMaterial = new THREE.ShaderMaterial({
      ...premultiplied, vertexShader: PARTICLE_VERT, fragmentShader: PARTICLE_FRAG, uniforms: { uTime: { value: 0 } },
    });
    const particles = new THREE.Mesh(this.particleGeo, this.particleMaterial);
    particles.frustumCulled = false;
    particles.renderOrder = 8;

    // 파편: 판과 마디 두 종류
    this.shardMaterial = createHullMaterial({ instanced: true, metalness: 0.4, roughness: 0.45, rim: '#ffd0c0', rimStrength: 0.15 });
    const panel = new PartBuilder()
      .add(plate([[-0.2, -0.13], [0.06, -0.2], [0.22, -0.02], [0.1, 0.17], [-0.16, 0.14]], 0.06, 0.012), { color: '#ffffff' })
      .add(chamferBox(0.16, 0.05, 0.05, 0.01), { color: '#8a8f96', at: [0, 0.045, 0] })
      .build();
    const strut = new PartBuilder()
      .add(cyl(0.035, 0.045, 0.34, 6), { color: '#ffffff', rot: [0, 0, Math.PI / 2] })
      .add(ring(0.09, 0.028, 10, 4), { color: '#c8ced6', at: [0.17, 0, 0] })
      .add(chamferBox(0.1, 0.09, 0.09, 0.02), { color: '#7b8088', at: [-0.15, 0, 0] })
      .build();
    [panel, strut].forEach((g, k) => {
      const state = dynamicAttr(SHARDS, 4);
      g.setAttribute('iState', state);
      const mesh = new THREE.InstancedMesh(g, this.shardMaterial, SHARDS);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      this.m.makeScale(0, 0, 0);
      for (let i = 0; i < SHARDS; i += 1) {
        mesh.setMatrixAt(i, this.m);
        mesh.setColorAt(i, this.color.set('#ffffff'));
        this.shards[k].push({
          life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, scale: 1,
        });
      }
      mesh.instanceColor?.setUsage(THREE.DynamicDrawUsage);
      this.shardMeshes.push(mesh);
      this.shardStates.push(state);
      this.group.add(mesh);
    });

    // 바닥 충격 고리
    this.rPos.array.fill(-1000);
    const ringGeo = quadInstances({ iPos: this.rPos, iInfo: this.rInfo, iColor: this.rColor });
    ringGeo.instanceCount = RINGS;
    this.ringMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute vec4 iPos; attribute vec4 iInfo; attribute vec4 iColor; // iPos: x,y,z,시각 / iInfo: r0, r1, 수명, 두께
        uniform float uTime; varying vec2 vQ; varying float vT; varying vec4 vC; varying float vW;
        void main() {
          float t = (uTime - iPos.w) / iInfo.z;
          vT = t; vC = iColor;
          if (t < 0.0 || t >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          float e = 1.0 - pow(max(1.0 - t, 1e-4), 3.0);
          float R = mix(iInfo.x, iInfo.y, e);
          float outer = R + iInfo.w * 1.5;
          vQ = position.xy * outer; vW = R;
          gl_Position = projectionMatrix * viewMatrix * vec4(iPos.x + vQ.x, iPos.y, iPos.z - vQ.y, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vQ; varying float vT; varying vec4 vC; varying float vW;
        void main() {
          float r = length(vQ);
          float w = vC.w * (1.0 - vT * 0.6);
          float band = (r - vW) / max(w, 1e-3);
          float v = band > 0.0 ? exp(-band * band * 6.0) : exp(-band * band * 0.9);
          float f = 1.0 - vT;
          gl_FragColor = vec4(vC.rgb * v * f * f * 1.7, 1.0);
        }`,
    });
    const rings = new THREE.Mesh(ringGeo, this.ringMaterial);
    rings.frustumCulled = false;
    rings.renderOrder = 3;

    // 그을음 자국
    this.dPos.array.fill(-1000);
    const decalGeo = quadInstances({ iPos: this.dPos, iInfo: this.dInfo });
    decalGeo.instanceCount = DECALS;
    this.decalMaterial = new THREE.ShaderMaterial({
      ...premultiplied,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      uniforms: { uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute vec4 iPos; attribute vec4 iInfo; // iPos: x,z,크기,시각 / iInfo: 회전, 시드, 열, 수명
        uniform float uTime; varying vec2 vQ; varying vec3 vI; varying float vT;
        void main() {
          float t = uTime - iPos.w;
          vT = t / iInfo.w; vI = vec3(iInfo.y, iInfo.z * exp(-t * 1.9), t);
          if (t < 0.0 || vT >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          float c = cos(iInfo.x), s = sin(iInfo.x);
          vec2 r = vec2(position.x * c - position.y * s, position.x * s + position.y * c) * iPos.z;
          vQ = position.xy;
          gl_Position = projectionMatrix * viewMatrix * vec4(iPos.x + r.x, 0.02, iPos.y + r.y, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vQ; varying vec3 vI; varying float vT;
        float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float n(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0)), f.x), f.y);
        }
        void main() {
          float d = length(vQ);
          float a = atan(vQ.y, vQ.x);
          float ray = n(vec2(a * 3.2 + vI.x * 40.0, vI.x * 9.0)) * 0.6 + n(vec2(a * 7.0, vI.x * 21.0)) * 0.4;
          float edge = smoothstep(0.42 + ray * 0.58, 0.05, d);
          float grain = 0.65 + 0.5 * n(vQ * 9.0 + vI.x * 50.0);
          float soot = edge * grain * 0.72 * (1.0 - smoothstep(0.65, 1.0, vT));
          float crack = smoothstep(0.42, 0.62, n(vQ * 6.5 + vI.x * 13.0)) * smoothstep(0.62, 0.0, d);
          vec3 heat = mix(vec3(0.9, 0.10, 0.04), vec3(1.6, 0.75, 0.32), crack) * crack * vI.y;
          gl_FragColor = vec4(vec3(0.010, 0.011, 0.013) * soot + heat, soot);
        }`,
    });
    const decals = new THREE.Mesh(decalGeo, this.decalMaterial);
    decals.frustumCulled = false;
    decals.renderOrder = 1;

    this.group.add(decals, rings, particles);
    for (let i = 0; i < lightCount; i += 1) {
      const light = new THREE.PointLight('#ffffff', 0, 11, 1.6);
      light.position.y = 1.6;
      this.lights.push({ light, life: 0, max: 1, power: 0 });
      this.group.add(light);
    }
    this.lightCount = lightCount;
  }

  /** 입자와 순간 조명의 상한을 낮춘다. 죽은 입자도 정점 셰이더를 거치므로 상한이 곧 비용이다 */
  limit(particles: number, lights: number): void {
    this.capacity = Math.min(PARTICLES, particles);
    this.particleGeo.instanceCount = this.capacity;
    this.pNext %= this.capacity;
    this.pDirtyFrom = -1;
    this.pDirtyCount = 0;
    this.lightCount = Math.min(this.lights.length, lights);
    this.lightNext = 0;
    this.lights.forEach((l, i) => {
      l.life = 0;
      l.light.visible = i < this.lightCount;
    });
  }

  // ───────────── 기본 재료 ─────────────

  private particle(
    kind: number, x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number,
    color: THREE.Color, drag: number, gravity: number,
  ): void {
    const i = this.pNext;
    this.pNext = (i + 1) % this.capacity;
    this.pPos.setXYZW(i, x, y, z, this.time);
    this.pVel.setXYZW(i, vx, vy, vz, life);
    this.pColor.setXYZW(i, color.r, color.g, color.b, kind);
    this.pInfo.setXYZW(i, size, drag, gravity, this.rng());
    if (this.pDirtyFrom < 0) this.pDirtyFrom = i;
    this.pDirtyCount += 1;
  }

  /** 방향 (dx,dz)를 중심으로 spread(rad)만큼 퍼지는 불꽃 */
  private sparks(
    n: number, x: number, y: number, z: number, dx: number, dz: number, spread: number, speed: number, up: number,
    life: number, size: number, color: string,
  ): void {
    this.color.set(color);
    const base = Math.atan2(dz, dx);
    for (let i = 0; i < n; i += 1) {
      const a = base + (this.rng() - 0.5) * spread;
      const v = speed * (0.35 + this.rng() * 0.75);
      this.particle(
        SPARK, x, y, z, Math.cos(a) * v, up * (0.2 + this.rng()), Math.sin(a) * v, life * (0.55 + this.rng() * 0.6),
        size * (0.7 + this.rng() * 0.6), this.color, 3.2, 15,
      );
    }
  }

  private smoke(n: number, x: number, y: number, z: number, spread: number, size: number, life: number, color: string, up = 0.9): void {
    this.color.set(color);
    for (let i = 0; i < n; i += 1) {
      const a = this.rng() * Math.PI * 2;
      const v = spread * (0.4 + this.rng() * 0.9);
      this.particle(
        SMOKE, x + Math.cos(a) * spread * 0.12, y, z + Math.sin(a) * spread * 0.12, Math.cos(a) * v, up * (0.5 + this.rng()),
        Math.sin(a) * v, life * (0.7 + this.rng() * 0.6), size * (0.7 + this.rng() * 0.6), this.color, 2.4, 0,
      );
    }
  }

  private flash(x: number, y: number, z: number, size: number, life: number, color: string): void {
    this.particle(FLASH, x, y, z, 0, 0, 0, life, size, this.color.set(color), 1, 0);
  }

  ring(x: number, z: number, r0: number, r1: number, life: number, width: number, color: string, y = 0.05): void {
    const i = this.rNext;
    this.rNext = (i + 1) % RINGS;
    this.color.set(color);
    this.rPos.setXYZW(i, x, y, z, this.time);
    this.rInfo.setXYZW(i, r0, r1, life, width);
    this.rColor.setXYZW(i, this.color.r, this.color.g, this.color.b, width);
    this.rPos.needsUpdate = true;
    this.rInfo.needsUpdate = true;
    this.rColor.needsUpdate = true;
  }

  private scorch(x: number, z: number, size: number, heat: number, life = 26): void {
    if (Math.abs(x) > 19.6 || Math.abs(z) > 19.6) return;
    const i = this.dNext;
    this.dNext = (i + 1) % DECALS;
    this.dPos.setXYZW(i, x, z, size, this.time);
    this.dInfo.setXYZW(i, this.rng() * 6.28, this.rng(), heat, life);
    this.dPos.needsUpdate = true;
    this.dInfo.needsUpdate = true;
  }

  private light(x: number, z: number, color: string, power: number, life: number, y = 1.6): void {
    if (this.lightCount === 0) return;
    const slot = this.lights[this.lightNext];
    this.lightNext = (this.lightNext + 1) % this.lightCount;
    slot.light.color.set(color);
    slot.light.position.set(x, y, z);
    slot.life = life;
    slot.max = life;
    slot.power = power;
  }

  private shard(kind: number, x: number, y: number, z: number, vx: number, vy: number, vz: number, scale: number, color: string, life: number): void {
    const i = this.shardNext[kind];
    this.shardNext[kind] = (i + 1) % SHARDS;
    const d = this.shards[kind][i];
    d.life = life;
    d.max = life;
    d.x = x;
    d.y = y;
    d.z = z;
    d.vx = vx;
    d.vy = vy;
    d.vz = vz;
    d.rx = this.rng() * 6;
    d.ry = this.rng() * 6;
    d.rz = this.rng() * 6;
    d.wx = (this.rng() - 0.5) * 26;
    d.wy = (this.rng() - 0.5) * 26;
    d.wz = (this.rng() - 0.5) * 26;
    d.scale = scale;
    const mesh = this.shardMeshes[kind];
    mesh.setColorAt(i, this.color.set(color));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  // ───────────── 사건별 연출 ─────────────

  hit(x: number, z: number, dx: number, dz: number, armored: boolean, boss: boolean): void {
    const y = HOVER;
    if (armored) {
      // 장갑: 노란 불똥이 되튄다
      this.sparks(5, x, y + 0.2, z, -dx, -dz, 1.9, 8, 3, 0.26, 0.035, '#ffd98a');
      this.flash(x, y + 0.2, z, 0.42, 0.07, '#ffe9bd');
      return;
    }
    this.flash(x, y, z, boss ? 0.95 : 0.72, 0.085, C.playerShot);
    this.sparks(boss ? 7 : 5, x, y, z, -dx, -dz, 2.3, 7.5, 2.6, 0.24, 0.04, '#bff4ff');
    if (boss) this.sparks(3, x, y + 0.4, z, -dx, -dz, 1.6, 9, 4, 0.4, 0.05, '#ff6a5a');
  }

  wallHit(x: number, z: number, nx: number, nz: number, hostile: boolean): void {
    this.flash(x, HOVER, z, hostile ? 0.6 : 0.42, 0.08, hostile ? C.enemyShot : C.playerShot);
    this.sparks(hostile ? 5 : 3, x, HOVER, z, nx, nz, 2.2, 5.5, 2.2, 0.24, 0.032, hostile ? '#ffb27a' : '#a5efff');
  }

  kill(x: number, z: number, dx: number, dz: number, kind: KindId): void {
    const big = kind === Kind.Splitter ? 1.3 : kind === Kind.Mini ? 0.72 : 1;
    const y = HOVER;
    const [a, b, c] = DRONE_COLORS[kind];
    this.flash(x, y + 0.1, z, 1.45 * big, 0.09, '#ffd9b0');
    // 불꽃은 탄 진행 방향으로 쏠리는 것과 사방으로 튀는 것을 섞는다
    this.sparks(Math.round(11 * big), x, y, z, dx || 0.01, dz, 1.5, 13, 4.5, 0.5, 0.055, '#ffcf9a');
    this.sparks(Math.round(9 * big), x, y, z, 1, 0, Math.PI * 2, 8, 6, 0.55, 0.045, '#ff7466');
    this.smoke(Math.round(3 * big), x, y, z, 2, 0.62 * big, 0.6, '#2b2e34');
    const n = Math.round((kind === Kind.Mini ? 4 : 8) * big);
    for (let i = 0; i < n; i += 1) {
      const ang = this.rng() * Math.PI * 2;
      const v = 2.2 + this.rng() * 4.6;
      this.shard(
        i % 3 === 2 ? 1 : 0, x + Math.cos(ang) * 0.25, y + this.rng() * 0.2, z + Math.sin(ang) * 0.25,
        Math.cos(ang) * v + dx * 5, 3.2 + this.rng() * 4.4, Math.sin(ang) * v + dz * 5,
        (0.75 + this.rng() * 0.65) * big, i % 3 === 0 ? a : i % 3 === 1 ? b : c, 1.1 + this.rng() * 0.7,
      );
    }
    this.ring(x, z, 0.3, 1.9 * big, 0.3, 0.2, '#e0503c');
    this.scorch(x, z, 1.25 * big, 1.1);
    this.light(x, z, '#ffb080', 34 * big, 0.14);
  }

  playerHit(x: number, z: number, fromX: number, fromZ: number): void {
    const l = Math.hypot(x - fromX, z - fromZ) || 1;
    this.flash(x, 1, z, 2.4, 0.16, '#ff5a66');
    this.ring(x, z, 0.5, 4.2, 0.42, 0.5, C.danger);
    this.sparks(18, x, 1, z, (x - fromX) / l, (z - fromZ) / l, 4.4, 9, 5, 0.5, 0.05, '#ffe3a8');
    this.smoke(3, x, 0.8, z, 1.6, 0.6, 0.6, '#34373d');
    this.light(x, z, C.danger, 70, 0.28);
  }

  playerDead(x: number, z: number): void {
    this.flash(x, 1, z, 4.6, 0.26, '#fff0dc');
    this.ring(x, z, 0.4, 6.5, 0.7, 0.7, '#ff7a6a');
    this.ring(x, z, 0.4, 3.6, 0.5, 0.4, C.playerShot);
    this.sparks(38, x, 1, z, 1, 0, Math.PI * 2, 13, 7, 0.9, 0.06, '#ffd19a');
    this.sparks(20, x, 1, z, 1, 0, Math.PI * 2, 7, 9, 1.1, 0.05, C.playerShot);
    this.smoke(9, x, 0.9, z, 3, 1.25, 1.5, '#24262b', 1.5);
    const colors = [C.shell, C.hazard, C.steel, '#4b5460', C.shell];
    for (let i = 0; i < 22; i += 1) {
      const a = this.rng() * Math.PI * 2;
      const v = 2 + this.rng() * 6;
      this.shard(i % 3 === 2 ? 1 : 0, x, 0.9, z, Math.cos(a) * v, 4 + this.rng() * 6, Math.sin(a) * v, 0.9 + this.rng() * 0.9, colors[i % 5], 3 + this.rng() * 2);
    }
    this.scorch(x, z, 2.4, 1.5, 60);
    this.light(x, z, '#ffc89a', 130, 0.45);
  }

  dash(x: number, z: number, dx: number, dz: number): void {
    this.ring(x, z, 0.4, 2, 0.3, 0.3, C.playerShot);
    this.sparks(10, x, 0.35, z, -dx, -dz, 1, 9, 1.4, 0.3, 0.045, C.playerShot);
    this.smoke(4, x - dx * 0.4, 0.3, z - dz * 0.4, 1.7, 0.55, 0.5, '#5a626d', 0.4);
  }

  /** 대시 중 바닥에 끌리는 자국 */
  dashTrail(x: number, z: number, dx: number, dz: number): void {
    this.sparks(1, x - dz * (this.rng() - 0.5), 0.2, z + dx * (this.rng() - 0.5), -dx, -dz, 0.5, 6, 0.8, 0.28, 0.04, C.playerShot);
  }

  sniperShot(x: number, z: number, dx: number, dz: number): void {
    this.flash(x, HOVER, z, 1.5, 0.1, C.enemyShot);
    this.sparks(8, x, HOVER, z, dx, dz, 0.9, 11, 2, 0.24, 0.045, '#ffb27a');
    this.light(x, z, C.enemyShot, 34, 0.12);
  }

  portal(x: number, z: number): void {
    this.ring(x, z, 1.4, 0.2, 0.3, 0.25, C.danger);
    this.ring(x, z, 0.3, 2.2, 0.45, 0.3, C.danger);
    this.flash(x, 1, z, 1.6, 0.18, '#ff6a78');
    this.sparks(8, x, 0.2, z, 1, 0, Math.PI * 2, 5, 5, 0.4, 0.04, '#ff8a92');
  }

  bossVolley(x: number, z: number): void {
    this.ring(x, z, 1.4, 4.6, 0.34, 0.5, C.enemyShot, 0.08);
    this.light(x, z, C.enemyShot, 90, 0.16, 2.6);
  }

  bossCharge(x: number, z: number, dx: number, dz: number): void {
    this.ring(x, z, 1.2, 4.2, 0.35, 0.5, '#ff6a5a');
    this.smoke(8, x - dx * 1.8, 0.4, z - dz * 1.8, 4, 1, 0.8, '#4a4f58', 0.5);
    this.sparks(18, x - dx * 1.8, 0.7, z - dz * 1.8, -dx, -dz, 1.1, 15, 2.4, 0.4, 0.06, '#ff9a8a');
  }

  bossTrail(x: number, z: number, dx: number, dz: number): void {
    const o = (this.rng() - 0.5) * 2.6;
    this.sparks(2, x - dx * 1.6 - dz * o, 0.16, z - dz * 1.6 + dx * o, -dx, -dz, 0.8, 8, 3.4, 0.4, 0.05, '#ffcf9a');
    if (this.rng() < 0.4) this.smoke(1, x - dx * 1.8 - dz * o, 0.3, z - dz * 1.8 + dx * o, 1, 0.8, 0.6, '#454a53', 0.4);
  }

  bossCrash(x: number, z: number, dx: number, dz: number): void {
    const px = x + dx * 1.9;
    const pz = z + dz * 1.9;
    this.flash(px, 1, pz, 3.4, 0.16, '#ffe9c9');
    this.ring(px, pz, 0.6, 6.4, 0.5, 0.7, '#ffb090');
    this.sparks(34, px, 1, pz, -dx, -dz, 2.8, 14, 6, 0.7, 0.06, '#ffdca8');
    this.smoke(10, px, 0.6, pz, 4, 1.25, 1, '#4a4f58');
    for (let i = 0; i < 8; i += 1) {
      const a = Math.atan2(-dz, -dx) + (this.rng() - 0.5) * 2.6;
      const v = 3 + this.rng() * 5;
      this.shard(i % 2, px, 1, pz, Math.cos(a) * v, 4 + this.rng() * 4, Math.sin(a) * v, 0.8 + this.rng() * 0.6, i % 2 ? '#8a95a2' : C.bossPlate, 1.5);
    }
    this.scorch(px, pz, 2.1, 0.8);
    this.light(px, pz, '#ffd0a0', 110, 0.22);
  }

  bossOpen(x: number, z: number): void {
    this.ring(x, z, 1.8, 3.4, 0.4, 0.28, '#ffd9dc');
    this.sparks(12, x, 1.7, z, 1, 0, Math.PI * 2, 6, 4, 0.45, 0.045, '#ffb6bc');
    this.smoke(5, x, 1.3, z, 3, 0.7, 0.7, '#8b929c', 0.8);
  }

  bossPhase2(x: number, z: number): void {
    this.flash(x, 1.6, z, 4.2, 0.22, '#ffd2d6');
    this.ring(x, z, 1.5, 11, 0.8, 1, C.danger);
    this.ring(x, z, 1.5, 6, 0.55, 0.6, '#ffb0a0');
    this.sparks(44, x, 1.5, z, 1, 0, Math.PI * 2, 14, 7, 0.9, 0.06, '#ff8a80');
    this.smoke(9, x, 1.4, z, 4, 1.2, 1.1, '#2b2e34', 1.4);
    this.light(x, z, C.danger, 170, 0.6, 2.6);
  }

  /** 달아오르는 동안 몸 여기저기서 터지는 작은 폭발 */
  bossPop(x: number, z: number): void {
    const a = this.rng() * Math.PI * 2;
    const r = 0.6 + this.rng() * 1.5;
    const px = x + Math.cos(a) * r;
    const pz = z + Math.sin(a) * r;
    this.flash(px, 1.4, pz, 1.7, 0.12, '#ffe0c0');
    this.sparks(10, px, 1.3, pz, Math.cos(a), Math.sin(a), 2, 11, 6, 0.5, 0.05, '#ffcf9a');
    this.smoke(2, px, 1.4, pz, 1.6, 0.9, 0.8, '#2b2e34', 1.4);
    this.light(px, pz, '#ffc090', 90, 0.12, 2.4);
  }

  bossBlast(x: number, z: number): void {
    this.flash(x, 1.6, z, 9, 0.34, '#fff4e6');
    this.flash(x, 1.6, z, 5, 0.5, '#ff9a80');
    this.ring(x, z, 1, 16, 0.95, 1.5, '#ffd2b8');
    this.ring(x, z, 0.6, 9, 0.7, 1, '#ff6a5a');
    this.sparks(110, x, 1.5, z, 1, 0, Math.PI * 2, 22, 10, 1.2, 0.075, '#ffd19a');
    this.sparks(60, x, 1.5, z, 1, 0, Math.PI * 2, 11, 13, 1.5, 0.06, '#ff7a70');
    this.smoke(22, x, 1.3, z, 7, 1.9, 1.8, '#26282d', 2);
    const colors = [C.bossPlate, C.bossRed, C.bossDark, '#6b7683'];
    for (let i = 0; i < 64; i += 1) {
      const a = this.rng() * Math.PI * 2;
      const v = 4 + this.rng() * 11;
      this.shard(i % 3 === 0 ? 1 : 0, x + Math.cos(a), 1.2 + this.rng(), z + Math.sin(a), Math.cos(a) * v, 5 + this.rng() * 9, Math.sin(a) * v, 1.3 + this.rng() * 2.3, colors[i % 4], 3 + this.rng() * 2);
    }
    this.scorch(x, z, 4.6, 2, 80);
    this.light(x, z, '#ffd9b0', 420, 0.8, 4);
  }

  /** 적 탄이 한꺼번에 사라질 때 */
  bulletGone(x: number, z: number): void {
    this.flash(x, HOVER, z, 0.6, 0.18, C.enemyShot);
  }

  clear(): void {
    for (let i = 0; i < PARTICLES; i += 1) this.pPos.setW(i, -1000);
    for (let i = 0; i < RINGS; i += 1) this.rPos.setW(i, -1000);
    for (let i = 0; i < DECALS; i += 1) this.dPos.setW(i, -1000);
    this.pPos.clearUpdateRanges();
    this.pPos.needsUpdate = true;
    this.rPos.needsUpdate = true;
    this.dPos.needsUpdate = true;
    for (const list of this.shards) for (const d of list) d.life = 0;
    for (const l of this.lights) l.life = 0;
  }

  update(dt: number): void {
    this.time += dt;
    this.particleMaterial.uniforms.uTime.value = this.time;
    this.ringMaterial.uniforms.uTime.value = this.time;
    this.decalMaterial.uniforms.uTime.value = this.time;
    this.flushParticles();
    this.updateShards(dt);
    for (const l of this.lights) {
      l.life = Math.max(0, l.life - dt);
      const t = l.life / l.max;
      l.light.intensity = l.power * t * t;
    }
  }

  private flushParticles(): void {
    if (this.pDirtyFrom < 0) return;
    const n = Math.min(this.pDirtyCount, this.capacity);
    const from = this.pDirtyCount >= this.capacity ? 0 : this.pDirtyFrom;
    for (const attr of [this.pPos, this.pVel, this.pColor, this.pInfo]) {
      attr.clearUpdateRanges();
      const first = Math.min(n, this.capacity - from);
      attr.addUpdateRange(from * 4, first * 4);
      if (n > first) attr.addUpdateRange(0, (n - first) * 4);
      attr.needsUpdate = true;
    }
    this.pDirtyFrom = -1;
    this.pDirtyCount = 0;
  }

  private updateShards(dt: number): void {
    for (let k = 0; k < 2; k += 1) {
      const mesh = this.shardMeshes[k];
      const state = this.shardStates[k];
      let any = false;
      for (let i = 0; i < SHARDS; i += 1) {
        const d = this.shards[k][i];
        if (d.life <= 0 && d.max === 0) continue;
        d.life -= dt;
        if (d.life <= 0) {
          d.max = 0;
          mesh.setMatrixAt(i, this.m.makeScale(0, 0, 0));
          any = true;
          continue;
        }
        any = true;
        d.vy -= 21 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        const floor = Math.abs(d.x) < 20.4 && Math.abs(d.z) < 20.4 ? 0.06 : -60;
        if (d.y < floor) {
          d.y = floor;
          d.vy = Math.abs(d.vy) > 1.6 ? -d.vy * 0.36 : 0;
          d.vx *= 0.62;
          d.vz *= 0.62;
          d.wx *= 0.5;
          d.wy *= 0.5;
          d.wz *= 0.5;
        }
        d.rx += d.wx * dt;
        d.ry += d.wy * dt;
        d.rz += d.wz * dt;
        const age = d.max - d.life;
        const shrink = Math.min(1, d.life / 0.35);
        this.p.set(d.x, d.y, d.z);
        this.q.setFromEuler(this.e.set(d.rx, d.ry, d.rz));
        this.s.setScalar(d.scale * shrink);
        mesh.setMatrixAt(i, this.m.compose(this.p, this.q, this.s));
        state.setXYZW(i, Math.max(0, 0.85 - age * 6), 0, 0, Math.max(0, 0.5 - age * 1.4));
      }
      mesh.visible = any;
      if (any) {
        mesh.instanceMatrix.needsUpdate = true;
        state.needsUpdate = true;
      }
    }
  }

  /** 첫 폭발 때 셰이더 컴파일로 끊기지 않게 미리 그려 둘 준비 */
  warm(on: boolean): void {
    for (const mesh of this.shardMeshes) mesh.visible = on;
  }
}

