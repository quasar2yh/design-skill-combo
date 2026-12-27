import * as THREE from 'three';
import { CLARITY_GLSL, clarityUniforms } from './clarity';

/** Billboard shapes drawn by one shared SDF shader. */
export const SHAPE = { star: 0, mote: 1, impact: 2, puff: 3, splinter: 4, crescent: 5 } as const;
/** Motion modes. */
export const MODE = { ballistic: 0, homing: 1, suction: 2, suctionFox: 3 } as const;
/** Alpha / size envelopes over normalised age. */
export const ENV = { burst: 0, impact: 1, smoke: 2, suction: 3, homing: 4 } as const;

export interface BillboardSpec {
  shape: number;
  mode?: number;
  env?: number;
  x: number;
  y: number;
  z: number;
  vx?: number;
  vy?: number;
  vz?: number;
  gravity?: number;
  drag?: number;
  life: number;
  delay?: number;
  size: number;
  sizeEnd?: number;
  stretch?: number;
  rot?: number;
  spin?: number;
  color: THREE.Color;
  alpha?: number;
  /** How strongly this layer yields to the fox / read band (0..1). */
  clarity?: number;
  /** Scroll with the world (true) or stay fox-relative. */
  scroll?: boolean;
  /** Suction: radius, start angle, turns. Homing: control point offset. */
  ax?: number;
  ay?: number;
  az?: number;
  radius?: number;
  angle?: number;
  turns?: number;
  seed?: number;
  /** Spawn a glint at the target when a homing mote arrives. */
  arriveGlint?: boolean;
}

const VERT = /* glsl */ `
  attribute vec3 aOffset;
  attribute vec4 aShape;   // size, stretch, rotation, shape + seed
  attribute vec4 aColorA;  // HDR rgb, alpha
  attribute float aClarity;
  varying vec2 vUv;
  varying vec4 vColor;
  varying float vShape;
  varying float vWorldY;
  varying float vClar;
  void main() {
    vUv = position.xy * 2.0;
    vColor = aColorA;
    vShape = aShape.w;
    vClar = aClarity;
    vec4 mv = viewMatrix * vec4(aOffset, 1.0);
    float c = cos(aShape.z);
    float s = sin(aShape.z);
    vec2 q = position.xy * vec2(aShape.x * aShape.y, aShape.x);
    q = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
    mv.xy += q;
    // Never let a billboard balloon across the lens.
    vColor.a *= smoothstep(1.4, 3.0, -mv.z);
    vWorldY = aOffset.y + q.y;
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = (additive: boolean) => /* glsl */ `
  varying vec2 vUv;
  varying vec4 vColor;
  varying float vShape;
  varying float vWorldY;
  varying float vClar;
  ${CLARITY_GLSL}
  float h21(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float vn(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  void main() {
    float shape = floor(vShape + 0.001);
    float seed = fract(vShape);
    vec2 uv = vUv;
    float d = length(uv);
    float v = 0.0;
    vec3 col = vColor.rgb;
    float alpha = vColor.a;
    if (shape < 0.5) {
      // Four-point star glint with faint diagonals.
      float rays = exp(-abs(uv.x) * 22.0) * exp(-abs(uv.y) * 1.7) + exp(-abs(uv.y) * 22.0) * exp(-abs(uv.x) * 1.7);
      vec2 r2 = vec2(uv.x + uv.y, uv.x - uv.y) * 0.7071;
      rays += 0.4 * (exp(-abs(r2.x) * 26.0) * exp(-abs(r2.y) * 3.4) + exp(-abs(r2.y) * 26.0) * exp(-abs(r2.x) * 3.4));
      v = exp(-d * d * 20.0) * 1.6 + rays;
      v *= 1.0 - smoothstep(0.8, 1.0, d);
    } else if (shape < 1.5) {
      // Mote: soft body + hot pinpoint.
      v = exp(-d * d * 7.0) * 0.8 + exp(-d * d * 45.0);
      v *= 1.0 - smoothstep(0.85, 1.0, d);
    } else if (shape < 2.5) {
      // Jagged impact star: uneven spikes, crisp edge, white-hot core.
      float a = atan(uv.y, uv.x);
      float sector = floor((a + 3.14159) / 6.28318 * 9.0);
      float len = 0.45 + 0.55 * h21(vec2(sector, seed * 31.0));
      float spike = pow(max(0.0001, abs(cos(a * 4.5 + seed * 6.0))), 5.0);
      float edge = mix(0.22, len, spike);
      float body = 1.0 - smoothstep(edge * 0.8, edge, d);
      float core = 1.0 - smoothstep(0.08, 0.3, d);
      v = body * 0.7 + core * 1.6;
      col = mix(col, vec3(1.0, 0.95, 0.88) * max(1.0, max(col.r, max(col.g, col.b))), core);
    } else if (shape < 3.5) {
      // Dust puff: eroded noise blob, moonlit top, soft contact with the ground plane.
      float n = vn(uv * 2.3 + seed * 17.0) * 0.65 + vn(uv * 5.1 - seed * 9.0) * 0.35;
      v = 1.0 - smoothstep(0.3, 1.0, d + (n - 0.5) * 0.6);
      col *= 0.78 + 0.38 * (uv.y * 0.5 + 0.5);
      alpha *= smoothstep(0.0, 0.3, vWorldY);
    } else if (shape < 4.5) {
      // Splinter streak: stretched diamond, hot spine.
      float k = abs(uv.x) + abs(uv.y) * 2.2;
      v = 1.0 - smoothstep(0.5, 1.0, k);
      v = v * v * 1.3;
    } else {
      // Crescent moon flake.
      float outer = 1.0 - smoothstep(0.6, 0.7, d);
      float inner = 1.0 - smoothstep(0.46, 0.56, length(uv - vec2(0.28, 0.16)));
      v = outer * (1.0 - inner) * 1.5 + exp(-d * d * 6.0) * 0.2;
    }
    float clar = vfxClarity(vClar, vClar * 0.85);
    ${
      additive
        ? 'gl_FragColor = vec4(col * v * alpha * clar, 1.0);'
        : 'float a = clamp(v * alpha * clar, 0.0, 1.0); if (a < 0.004) discard; gl_FragColor = vec4(col, a);'
    }
  }
`;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, t)));

/**
 * Pooled camera-facing billboards (one draw call per pool). Every slot is
 * evaluated from its own age, so pause / hitstop / slow-mo stay deterministic.
 */
export class BillboardPool {
  readonly mesh: THREE.Mesh;
  private readonly geometry: THREE.InstancedBufferGeometry;
  private readonly material: THREE.ShaderMaterial;
  private readonly aOffset: THREE.InstancedBufferAttribute;
  private readonly aShape: THREE.InstancedBufferAttribute;
  private readonly aColor: THREE.InstancedBufferAttribute;
  private readonly aClarity: THREE.InstancedBufferAttribute;
  private cursor = 0;
  private live = 0;
  // Struct-of-arrays slot state.
  private readonly f: Record<string, Float32Array>;
  private readonly arriveFlag: Uint8Array;
  /** Called with the arrival point when a homing mote reaches its target. */
  onArrive: ((x: number, y: number, z: number) => void) | null = null;

  constructor(private readonly capacity: number, additive: boolean) {
    const n = capacity;
    const keys = ['age', 'life', 'delay', 'mode', 'env', 'shape', 'seed', 'px', 'py', 'pz', 'vx', 'vy', 'vz', 'g', 'drag', 'size', 'sizeEnd', 'stretch', 'rot', 'spin', 'r', 'gr', 'b', 'alpha', 'clar', 'scroll', 'sx', 'sy', 'sz', 'ax', 'ay', 'az', 'radius', 'angle', 'turns'];
    this.f = {};
    for (const k of keys) this.f[k] = new Float32Array(n);
    this.f.life.fill(0);
    this.arriveFlag = new Uint8Array(n);

    const base = new THREE.PlaneGeometry(1, 1);
    this.geometry = new THREE.InstancedBufferGeometry();
    this.geometry.index = base.index;
    this.geometry.setAttribute('position', base.getAttribute('position'));
    this.aOffset = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aShape = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aClarity = new THREE.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('aOffset', this.aOffset);
    this.geometry.setAttribute('aShape', this.aShape);
    this.geometry.setAttribute('aColorA', this.aColor);
    this.geometry.setAttribute('aClarity', this.aClarity);
    this.geometry.instanceCount = 0;
    base.dispose();

    this.material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG(additive),
      uniforms: { ...clarityUniforms },
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = additive ? 3 : 2;
    this.mesh.visible = false;
  }

  get liveCount(): number {
    return this.live;
  }

  spawn(s: BillboardSpec): void {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % this.capacity;
    const f = this.f;
    f.age[i] = 0;
    f.life[i] = s.life;
    f.delay[i] = s.delay ?? 0;
    f.mode[i] = s.mode ?? MODE.ballistic;
    f.env[i] = s.env ?? ENV.burst;
    f.shape[i] = s.shape;
    f.seed[i] = s.seed ?? 0;
    f.px[i] = f.sx[i] = s.x;
    f.py[i] = f.sy[i] = s.y;
    f.pz[i] = f.sz[i] = s.z;
    f.vx[i] = s.vx ?? 0;
    f.vy[i] = s.vy ?? 0;
    f.vz[i] = s.vz ?? 0;
    f.g[i] = s.gravity ?? 0;
    f.drag[i] = s.drag ?? 0;
    f.size[i] = s.size;
    f.sizeEnd[i] = s.sizeEnd ?? s.size;
    f.stretch[i] = s.stretch ?? 1;
    f.rot[i] = s.rot ?? 0;
    f.spin[i] = s.spin ?? 0;
    f.r[i] = s.color.r;
    f.gr[i] = s.color.g;
    f.b[i] = s.color.b;
    f.alpha[i] = s.alpha ?? 1;
    f.clar[i] = s.clarity ?? 0.8;
    f.scroll[i] = s.scroll === false ? 0 : 1;
    f.ax[i] = s.ax ?? 0;
    f.ay[i] = s.ay ?? 0;
    f.az[i] = s.az ?? 0;
    f.radius[i] = s.radius ?? 1;
    f.angle[i] = s.angle ?? 0;
    f.turns[i] = s.turns ?? 0;
    this.arriveFlag[i] = s.arriveGlint ? 1 : 0;
  }

  /**
   * Advance every live slot. `fox` is the suction anchor for fox-bound motes,
   * `target` the homing destination (the glowing tail tip).
   */
  step(dt: number, dz: number, fox: THREE.Vector3, target: THREE.Vector3): void {
    const f = this.f;
    for (let i = 0; i < this.capacity; i += 1) {
      if (f.life[i] <= 0) continue;
      f.age[i] += dt;
      const t = f.age[i] - f.delay[i];
      if (t >= f.life[i]) {
        f.life[i] = 0;
        if (this.arriveFlag[i] && this.onArrive) this.onArrive(f.px[i], f.py[i], f.pz[i]);
        continue;
      }
      if (f.scroll[i] > 0) {
        f.sz[i] += dz;
        f.az[i] += dz;
      }
      if (t < 0) {
        f.pz[i] = f.sz[i];
        continue;
      }
      const u = t / f.life[i];
      switch (f.mode[i]) {
        case MODE.ballistic: {
          if (f.scroll[i] > 0) f.pz[i] += dz;
          const k = Math.exp(-f.drag[i] * dt);
          f.vx[i] *= k;
          f.vy[i] = f.vy[i] * k - f.g[i] * dt;
          f.vz[i] *= k;
          f.px[i] += f.vx[i] * dt;
          f.py[i] += f.vy[i] * dt;
          f.pz[i] += f.vz[i] * dt;
          if (f.shape[i] === SHAPE.splinter) {
            f.rot[i] = Math.atan2(f.vy[i], f.vx[i]);
            f.stretch[i] = 1 + Math.min(4, Math.hypot(f.vx[i], f.vy[i]) * 0.45);
          } else f.rot[i] += f.spin[i] * dt;
          break;
        }
        case MODE.homing: {
          // Quadratic Bezier start → control → live target, accelerating in.
          const e = Math.pow(u, 1.5);
          const a = (1 - e) * (1 - e);
          const b = 2 * (1 - e) * e;
          const c = e * e;
          f.px[i] = a * f.sx[i] + b * (f.sx[i] + f.ax[i]) + c * target.x;
          f.py[i] = a * f.sy[i] + b * (f.sy[i] + f.ay[i]) + c * target.y;
          f.pz[i] = a * f.sz[i] + b * (f.sz[i] + f.az[i]) + c * target.z;
          break;
        }
        case MODE.suction:
        case MODE.suctionFox: {
          const ax = f.mode[i] === MODE.suctionFox ? fox.x : f.ax[i];
          const ay = f.mode[i] === MODE.suctionFox ? fox.y : f.ay[i];
          const az = f.mode[i] === MODE.suctionFox ? fox.z : f.az[i];
          const r = f.radius[i] * Math.pow(1 - u, 1.6);
          const ang = f.angle[i] + u * f.turns[i] * Math.PI * 2;
          f.px[i] = ax + Math.cos(ang) * r;
          f.py[i] = ay + Math.sin(ang) * r * 0.8;
          f.pz[i] = az + Math.sin(ang * 0.7) * r * 0.3;
          if (f.shape[i] === SHAPE.splinter) {
            f.rot[i] = ang;
            f.stretch[i] = 1 + 2.5 * (1 - u);
          }
          break;
        }
      }
    }
  }

  /** Write live slots to the GPU (once per rendered frame). */
  sync(): void {
    const f = this.f;
    const off = this.aOffset.array as Float32Array;
    const shp = this.aShape.array as Float32Array;
    const col = this.aColor.array as Float32Array;
    const clr = this.aClarity.array as Float32Array;
    let n = 0;
    for (let i = 0; i < this.capacity; i += 1) {
      if (f.life[i] <= 0) continue;
      const t = f.age[i] - f.delay[i];
      if (t < 0) continue;
      const u = Math.min(1, t / f.life[i]);
      let a = f.alpha[i];
      let size = f.size[i];
      let gain = 1;
      switch (f.env[i]) {
        case ENV.burst:
          a *= u < 0.08 ? u / 0.08 : Math.pow(1 - (u - 0.08) / 0.92, 1.5);
          size += (f.sizeEnd[i] - f.size[i]) * easeOutCubic(u);
          break;
        case ENV.impact: {
          // Hold beat: contract and dim while the game is frozen, then pop.
          const hold = 0.08;
          if (t < hold) {
            size *= 1 - 0.42 * (t / hold);
            a *= 0.5;
          } else {
            const k = (t - hold) / Math.max(0.001, f.life[i] - hold);
            size *= 0.58 + (f.sizeEnd[i] / Math.max(0.001, f.size[i]) - 0.58) * easeOutExpo(k * 2.6);
            a *= Math.pow(1 - k, 2);
            gain = k < 0.06 ? 2.2 : 1 + 0.6 * (1 - k);
          }
          break;
        }
        case ENV.smoke:
          a *= Math.min(1, u / 0.15) * Math.pow(1 - u, 1.3);
          size += (f.sizeEnd[i] - f.size[i]) * easeOutCubic(u);
          break;
        case ENV.suction:
          a *= Math.min(1, u / 0.2) * (1 - Math.max(0, (u - 0.85) / 0.15));
          size += (f.sizeEnd[i] - f.size[i]) * u;
          break;
        case ENV.homing:
          a *= Math.min(1, u * 8);
          size *= 1 - 0.35 * u;
          break;
      }
      off[n * 3] = f.px[i];
      off[n * 3 + 1] = f.py[i];
      off[n * 3 + 2] = f.pz[i];
      shp[n * 4] = size;
      shp[n * 4 + 1] = f.stretch[i];
      shp[n * 4 + 2] = f.rot[i];
      shp[n * 4 + 3] = f.shape[i] + Math.min(0.95, Math.max(0, f.seed[i]) * 0.95);
      col[n * 4] = f.r[i] * gain;
      col[n * 4 + 1] = f.gr[i] * gain;
      col[n * 4 + 2] = f.b[i] * gain;
      col[n * 4 + 3] = Math.max(0, a);
      clr[n] = f.clar[i];
      n += 1;
    }
    this.live = n;
    this.geometry.instanceCount = n;
    this.mesh.visible = n > 0;
    if (n > 0) {
      this.aOffset.needsUpdate = true;
      this.aShape.needsUpdate = true;
      this.aColor.needsUpdate = true;
      this.aClarity.needsUpdate = true;
    }
  }

  clear(): void {
    this.f.life.fill(0);
    this.live = 0;
    this.geometry.instanceCount = 0;
    this.mesh.visible = false;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
