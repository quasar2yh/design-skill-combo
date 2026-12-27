import * as THREE from 'three';
import { CLARITY_GLSL, clarityUniforms } from './clarity';

const easeOutCubic = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const easeInCubic = (t: number) => Math.pow(Math.min(1, Math.max(0, t)), 3);

// ---------------------------------------------------------------------------
// Faceted debris shards: one lit InstancedMesh; screen-door dithered by the
// clarity mask so a chunk flying past the lens never hides the fox.

export class ShardPool {
  readonly mesh: THREE.InstancedMesh;
  private readonly glow: THREE.InstancedBufferAttribute;
  private readonly material: THREE.MeshStandardMaterial;
  private readonly n: number;
  private readonly s: Record<string, Float32Array>;
  private cursor = 0;
  private live = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly p = new THREE.Vector3();
  private readonly sc = new THREE.Vector3();
  private readonly axis = new THREE.Vector3();
  private readonly color = new THREE.Color();

  constructor(capacity: number, glowColor: THREE.Color) {
    this.n = capacity;
    const keys = ['age', 'life', 'delay', 'px', 'py', 'pz', 'vx', 'vy', 'vz', 'ax', 'ay', 'az', 'ang', 'spin', 'sx', 'sy', 'sz', 'glow', 'r', 'g', 'b'];
    this.s = {};
    for (const k of keys) this.s[k] = new Float32Array(capacity);
    const geo = new THREE.OctahedronGeometry(0.5, 0); // non-indexed, flat facets
    geo.scale(1, 0.7, 1.25);
    this.glow = new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aGlow', this.glow);
    this.material = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0, flatShading: true });
    this.material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, clarityUniforms, { uGlowColor: { value: glowColor } });
      shader.vertexShader = `attribute float aGlow;\nvarying float vGlow;\n${shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;')}`;
      shader.fragmentShader = `varying float vGlow;\nuniform vec3 uGlowColor;\n${CLARITY_GLSL}\n${shader.fragmentShader
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
          {
            float keep = vfxClarity(1.0, 0.85);
            float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
            if (keep < ign) discard;
          }`,
        )
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uGlowColor * vGlow;')}`;
    };
    this.material.customProgramCacheKey = () => 'vfx-shard-clarity';
    this.mesh = new THREE.InstancedMesh(geo, this.material, capacity);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.visible = false;
    for (let i = 0; i < capacity; i += 1) this.mesh.setColorAt(i, this.color.set('#ffffff'));
  }

  get liveCount(): number {
    return this.live;
  }

  /**
   * Burst `count` chunks from (x,y,z). Chunks fly sideways and up, never
   * straight at the camera, then bounce on the road and get left behind.
   */
  burst(x: number, y: number, z: number, palette: THREE.Color[], count: number, rng: () => number, opts: { glow?: number; delay?: number; speed?: number; size?: number; ring?: boolean } = {}): void {
    const s = this.s;
    const speed = opts.speed ?? 5;
    const size = opts.size ?? 0.22;
    for (let k = 0; k < count; k += 1) {
      const i = this.cursor;
      this.cursor = (this.cursor + 1) % this.n;
      const side = k % 2 === 0 ? 1 : -1;
      const a = opts.ring ? (k / count) * Math.PI * 2 + rng() * 0.3 : 0;
      s.age[i] = 0;
      s.delay[i] = (opts.delay ?? 0) + rng() * 0.03;
      s.life[i] = 0.7 + rng() * 0.5;
      s.px[i] = x + (opts.ring ? Math.cos(a) * 0.5 : (rng() - 0.5) * 0.5);
      s.py[i] = y + (rng() - 0.5) * 0.3;
      s.pz[i] = z + (opts.ring ? Math.sin(a) * 0.4 : (rng() - 0.5) * 0.3);
      if (opts.ring) {
        s.vx[i] = Math.cos(a) * speed * (0.5 + rng() * 0.5);
        s.vz[i] = Math.sin(a) * speed * 0.5 * (0.5 + rng() * 0.5);
      } else {
        s.vx[i] = side * speed * (0.35 + rng() * 0.65);
        s.vz[i] = -speed * (0.1 + rng() * 0.45);
      }
      s.vy[i] = speed * (0.35 + rng() * 0.6);
      this.axis.set(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize();
      s.ax[i] = this.axis.x;
      s.ay[i] = this.axis.y;
      s.az[i] = this.axis.z;
      s.ang[i] = rng() * 6.28;
      s.spin[i] = (rng() - 0.5) * 22;
      const base = size * (0.55 + rng() * 0.8);
      s.sx[i] = base * (0.7 + rng() * 0.6);
      s.sy[i] = base * (0.5 + rng() * 0.5);
      s.sz[i] = base * (0.7 + rng() * 0.8);
      s.glow[i] = opts.glow ?? 0;
      const c = palette[Math.floor(rng() * palette.length) % palette.length];
      s.r[i] = c.r;
      s.g[i] = c.g;
      s.b[i] = c.b;
    }
  }

  step(dt: number, dz: number): void {
    const s = this.s;
    for (let i = 0; i < this.n; i += 1) {
      if (s.life[i] <= 0) continue;
      s.age[i] += dt;
      const t = s.age[i] - s.delay[i];
      s.pz[i] += dz;
      if (t < 0) continue;
      if (t >= s.life[i]) {
        s.life[i] = 0;
        continue;
      }
      const drag = Math.exp(-0.8 * dt);
      s.vx[i] *= drag;
      s.vz[i] *= drag;
      s.vy[i] -= 13 * dt;
      s.px[i] += s.vx[i] * dt;
      s.py[i] += s.vy[i] * dt;
      s.pz[i] += s.vz[i] * dt;
      const floor = s.sy[i] * 0.35;
      if (s.py[i] < floor && s.vy[i] < 0) {
        s.py[i] = floor;
        s.vy[i] *= -0.3;
        s.vx[i] *= 0.55;
        s.vz[i] *= 0.55;
        s.spin[i] *= 0.5;
      }
      s.ang[i] += s.spin[i] * dt;
    }
  }

  sync(): void {
    const s = this.s;
    const glow = this.glow.array as Float32Array;
    let n = 0;
    for (let i = 0; i < this.n; i += 1) {
      if (s.life[i] <= 0) continue;
      const t = s.age[i] - s.delay[i];
      if (t < 0) continue;
      const u = t / s.life[i];
      // Chunks scroll back with the road: they melt away before reaching the lens.
      const nearCam = Math.min(1, Math.max(0, (3.2 - s.pz[i]) / 1.6));
      const shrink = (u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3) * nearCam;
      this.axis.set(s.ax[i], s.ay[i], s.az[i]);
      this.q.setFromAxisAngle(this.axis, s.ang[i]);
      this.p.set(s.px[i], s.py[i], s.pz[i]);
      this.sc.set(s.sx[i], s.sy[i], s.sz[i]).multiplyScalar(Math.max(0.001, shrink));
      this.m.compose(this.p, this.q, this.sc);
      this.mesh.setMatrixAt(n, this.m);
      this.mesh.setColorAt(n, this.color.setRGB(s.r[i], s.g[i], s.b[i]));
      glow[n] = s.glow[i] * Math.pow(1 - u, 2);
      n += 1;
    }
    this.live = n;
    this.mesh.count = n;
    this.mesh.visible = n > 0;
    if (n > 0) {
      this.mesh.instanceMatrix.needsUpdate = true;
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
      this.glow.needsUpdate = true;
    }
  }

  clear(): void {
    this.s.life.fill(0);
    this.mesh.count = 0;
    this.mesh.visible = false;
    this.live = 0;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}

// ---------------------------------------------------------------------------
// Tapered crescent ribbon: a calligraphic arc whose hot head sweeps along U,
// then erodes away. Used for combo tier-ups (horizontal, around the fox) and
// the blessing cleave (vertical, in front of the fox).

function buildArcGeometry(theta0: number, theta1: number, width: number, segments: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= segments; i += 1) {
    const u = i / segments;
    const th = theta0 + (theta1 - theta0) * u;
    const w = width * Math.pow(Math.max(0.0001, Math.sin(Math.PI * u)), 0.6);
    for (const side of [-0.5, 0.5]) {
      const r = 1 + side * w;
      pos.push(Math.cos(th) * r, side * w * 0.25, Math.sin(th) * r);
      uv.push(u, side + 0.5);
    }
    if (i < segments) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
}

const RIBBON_FRAG = /* glsl */ `
  uniform float uHead;
  uniform float uLen;
  uniform float uAlpha;
  uniform float uErode;
  uniform vec3 uColor;
  uniform vec3 uHot;
  uniform float uClarity;
  varying vec2 vUv;
  ${CLARITY_GLSL}
  float h21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    float behind = uHead - vUv.x;
    if (behind < 0.0 || behind > uLen) discard;
    float across = 1.0 - abs(vUv.y * 2.0 - 1.0);
    float edge = smoothstep(0.0, 0.45, across);
    float spine = smoothstep(0.55, 1.0, across);
    float lead = exp(-behind * 16.0);
    vec2 cell = floor(vUv * vec2(70.0, 5.0));
    float n = h21(cell) * 0.75 + across * 0.25;
    float erode = smoothstep(uErode - 0.12, uErode + 0.02, n);
    float tail = pow(max(0.0001, 1.0 - behind / uLen), 0.8);
    vec3 col = uColor * (0.45 + 0.9 * spine) + uHot * lead * 2.2;
    float a = edge * tail * uAlpha * erode * vfxClarity(uClarity, uClarity);
    gl_FragColor = vec4(col * a, 1.0);
  }
`;

const RIBBON_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export class ArcRibbon {
  readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;
  private age = 99;
  private delay = 0;
  private sweep = 0.15;
  private life = 0.5;
  /** Offset from the fox (the ribbon is fox-relative). */
  readonly offset = new THREE.Vector3();
  followY = 1;

  constructor(geometry: THREE.BufferGeometry) {
    this.material = new THREE.ShaderMaterial({
      vertexShader: RIBBON_VERT,
      fragmentShader: RIBBON_FRAG,
      uniforms: {
        ...clarityUniforms,
        uHead: { value: 0 },
        uLen: { value: 0.55 },
        uAlpha: { value: 0 },
        uErode: { value: 0 },
        uColor: { value: new THREE.Color() },
        uHot: { value: new THREE.Color() },
        uClarity: { value: 0.6 },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
    this.mesh.visible = false;
  }

  play(opts: { color: THREE.Color; hot: THREE.Color; sweep: number; life: number; delay?: number; len?: number; clarity?: number }): void {
    this.age = 0;
    this.delay = opts.delay ?? 0;
    this.sweep = opts.sweep;
    this.life = opts.life;
    const u = this.material.uniforms;
    (u.uColor.value as THREE.Color).copy(opts.color);
    (u.uHot.value as THREE.Color).copy(opts.hot);
    u.uLen.value = opts.len ?? 0.6;
    u.uClarity.value = opts.clarity ?? 0.6;
  }

  get active(): boolean {
    return this.mesh.visible;
  }

  step(dt: number): void {
    this.age += dt;
  }

  sync(foxX: number, foxY: number): void {
    const t = this.age - this.delay;
    if (t < 0 || t >= this.life) {
      this.mesh.visible = false;
      return;
    }
    const u = this.material.uniforms;
    const len = u.uLen.value as number;
    u.uHead.value = easeOutCubic(t / this.sweep) * (1 + len);
    u.uErode.value = t < this.sweep ? 0 : easeInCubic((t - this.sweep) / (this.life - this.sweep)) * 1.05;
    u.uAlpha.value = t < 0.03 ? t / 0.03 : 1;
    this.mesh.position.set(foxX + this.offset.x, foxY * this.followY + this.offset.y, this.offset.z);
    this.mesh.visible = true;
  }

  clear(): void {
    this.age = 99;
    this.mesh.visible = false;
  }

  dispose(): void {
    this.material.dispose();
  }
}

export function createArcGeometry(): THREE.BufferGeometry {
  // 160° → 380°: from the fox's left, around the front, to its right.
  return buildArcGeometry((160 * Math.PI) / 180, (380 * Math.PI) / 180, 0.26, 56);
}

// ---------------------------------------------------------------------------
// Moonbeam drop: a tapered light shaft that slams down from the sky onto the
// fox when the blessing is taken.

export class MoonBeam {
  readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;
  private age = 99;
  private readonly life = 0.9;
  private readonly drop = 0.09;

  constructor(color: THREE.Color, hot: THREE.Color) {
    const geo = new THREE.CylinderGeometry(0.55, 0.8, 12, 28, 1, true).translate(0, 6, 0);
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        ...clarityUniforms,
        uBottom: { value: 12 },
        uAlpha: { value: 0 },
        uTime: { value: 0 },
        uColor: { value: color },
        uHot: { value: hot },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying float vY;
        varying float vRim;
        void main() {
          vUv = uv;
          vY = position.y;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * normal + vec3(1e-5));
          vec3 vd = normalize(-mv.xyz + vec3(1e-5));
          vRim = 1.0 - abs(dot(n, vd));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uBottom;
        uniform float uAlpha;
        uniform float uTime;
        uniform vec3 uColor;
        uniform vec3 uHot;
        varying vec2 vUv;
        varying float vY;
        varying float vRim;
        ${CLARITY_GLSL}
        void main() {
          if (vY < uBottom) discard;
          // Rim-lit shell with a clear core: the fox stays visible inside the shaft.
          float rim = pow(max(0.0001, vRim), 2.6);
          float stripes = 0.6 + 0.4 * sin(vUv.y * 46.0 + uTime * 34.0 + vUv.x * 18.85);
          float low = exp(-(vY - uBottom) * 0.45);
          float topFade = 1.0 - smoothstep(5.0, 12.0, vY);
          vec3 col = uColor * (rim * 1.2 + 0.04) * stripes + uHot * low * rim * 0.9;
          float a = uAlpha * topFade * vfxClarity(0.92, 0.35);
          gl_FragColor = vec4(col * a, 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
    this.mesh.visible = false;
  }

  play(): void {
    this.age = 0;
  }

  step(dt: number): void {
    this.age += dt;
    this.material.uniforms.uTime.value += dt;
  }

  sync(foxX: number): void {
    const t = this.age;
    if (t >= this.life) {
      this.mesh.visible = false;
      return;
    }
    const u = this.material.uniforms;
    // Anticipation: accelerating slam from the sky; climax: impact flare; then thins out.
    u.uBottom.value = t < this.drop ? 12 * (1 - easeInCubic(t / this.drop)) : 0;
    let width = 1;
    let alpha = 1;
    if (t < this.drop) alpha = 0.7;
    else if (t < 0.3) {
      const k = (t - this.drop) / (0.3 - this.drop);
      alpha = 0.8 - 0.2 * k;
      width = 1 + 0.3 * (1 - k);
    } else {
      const k = (t - 0.3) / (this.life - 0.3);
      alpha = 0.75 * Math.pow(1 - k, 1.6);
      width = 1 - 0.75 * easeOutCubic(k);
    }
    u.uAlpha.value = alpha;
    this.mesh.scale.set(width, 1, width);
    this.mesh.position.set(foxX, 0, 0);
    this.mesh.visible = true;
  }

  clear(): void {
    this.age = 99;
    this.mesh.visible = false;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}

// ---------------------------------------------------------------------------
// Ground sigil: crescent + eight rays + broken arcs stamped under the fox.

export class GroundSigil {
  readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;
  private age = 99;
  private readonly life = 1.1;

  constructor(color: THREE.Color) {
    const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.material = new THREE.ShaderMaterial({
      uniforms: { ...clarityUniforms, uGrow: { value: 0 }, uAlpha: { value: 0 }, uSpin: { value: 0 }, uColor: { value: color } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uGrow;
        uniform float uAlpha;
        uniform float uSpin;
        uniform vec3 uColor;
        varying vec2 vUv;
        ${CLARITY_GLSL}
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          if (r > uGrow) discard;
          float a = atan(p.y, p.x) + uSpin;
          float crescent = (1.0 - smoothstep(0.3, 0.33, r)) * smoothstep(0.2, 0.23, length(p - vec2(0.13, 0.07)));
          float rays = pow(max(0.0001, abs(cos(a * 4.0))), 48.0) * (1.0 - smoothstep(0.5, 0.95, r)) * smoothstep(0.36, 0.44, r);
          float dash = step(0.5, fract(a / 6.28318 * 28.0)) * (1.0 - smoothstep(0.01, 0.022, abs(r - 0.72)));
          float arcs = (1.0 - smoothstep(0.008, 0.02, abs(r - 0.88))) * step(0.3, fract(a / 6.28318 * 6.0 + 0.1));
          float front = smoothstep(uGrow - 0.12, uGrow, r) * 1.5;
          float v = crescent * 1.3 + rays * 0.9 + dash * 0.7 + arcs * 0.6 + front * (1.0 - smoothstep(0.9, 1.0, r));
          float a2 = uAlpha * v * (1.0 - smoothstep(0.92, 1.0, r)) * vfxClarity(0.0, 0.6);
          gl_FragColor = vec4(uColor * a2, 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.mesh.visible = false;
  }

  play(): void {
    this.age = 0;
  }

  step(dt: number): void {
    this.age += dt;
  }

  sync(foxX: number): void {
    const t = this.age - 0.08; // stamps down as the beam lands
    if (t < 0 || t >= this.life) {
      this.mesh.visible = false;
      return;
    }
    const u = this.material.uniforms;
    const k = t / this.life;
    u.uGrow.value = 0.15 + 0.85 * easeOutCubic(t / 0.22);
    u.uAlpha.value = t < 0.05 ? 1.1 : 0.9 * Math.pow(1 - k, 1.5);
    u.uSpin.value = t * 0.9;
    this.mesh.position.set(foxX, 0.035, 0.1);
    this.mesh.scale.setScalar(3.6 + 0.4 * k);
    this.mesh.visible = true;
  }

  clear(): void {
    this.age = 99;
    this.mesh.visible = false;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}

// ---------------------------------------------------------------------------
// Spirit trail: a camera-facing ribbon streaming from the tail tip while the
// blessing is active (sustained payload). Short on purpose: it lags behind
// the fox at a fraction of the scroll speed so it never reaches the lens.

const TRAIL_N = 18;

export class SpiritTrail {
  readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;
  private readonly samples: THREE.Vector3[] = [];
  private readonly positions: Float32Array;
  private readonly attr: THREE.BufferAttribute;
  private strength = 0;
  private target = 0;
  private readonly t = new THREE.Vector3();
  private readonly toCam = new THREE.Vector3();
  private readonly side = new THREE.Vector3();
  private readonly camPos = new THREE.Vector3();

  constructor(color: THREE.Color) {
    for (let i = 0; i < TRAIL_N; i += 1) this.samples.push(new THREE.Vector3(0, -50, 0));
    this.positions = new Float32Array(TRAIL_N * 2 * 3);
    const uv = new Float32Array(TRAIL_N * 2 * 2);
    const index: number[] = [];
    for (let i = 0; i < TRAIL_N; i += 1) {
      const u = i / (TRAIL_N - 1);
      uv.set([u, 0, u, 1], i * 4);
      if (i < TRAIL_N - 1) {
        const a = i * 2;
        index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    this.attr = new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.attr);
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(index);
    this.material = new THREE.ShaderMaterial({
      uniforms: { ...clarityUniforms, uColor: { value: color }, uStrength: { value: 0 } },
      vertexShader: RIBBON_VERT,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform float uStrength;
        varying vec2 vUv;
        ${CLARITY_GLSL}
        void main() {
          float across = 1.0 - abs(vUv.y * 2.0 - 1.0);
          float body = smoothstep(0.0, 0.6, across);
          float core = smoothstep(0.6, 1.0, across);
          float fade = pow(max(0.0001, 1.0 - vUv.x), 1.4);
          float a = uStrength * fade * body * vfxClarity(0.25, 0.6);
          gl_FragColor = vec4(uColor * (0.6 + core * 1.2) * a, 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
    this.mesh.visible = false;
  }

  setActive(on: boolean): void {
    this.target = on ? 1 : 0;
  }

  reset(head: THREE.Vector3): void {
    for (const s of this.samples) s.copy(head);
  }

  step(dt: number, dz: number, head: THREE.Vector3): void {
    if (this.strength <= 0.001 && this.target === 0) {
      this.reset(head);
      this.strength = 0;
      return;
    }
    this.strength += (this.target - this.strength) * Math.min(1, dt * (this.target > this.strength ? 9 : 4));
    for (let i = TRAIL_N - 1; i > 0; i -= 1) {
      this.samples[i].copy(this.samples[i - 1]);
      this.samples[i].z += dz * 0.3;
    }
    this.samples[0].copy(head);
  }

  sync(camera: THREE.Camera): void {
    const visible = this.strength > 0.01;
    this.mesh.visible = visible;
    if (!visible) return;
    camera.getWorldPosition(this.camPos);
    for (let i = 0; i < TRAIL_N; i += 1) {
      const a = this.samples[Math.max(0, i - 1)];
      const b = this.samples[Math.min(TRAIL_N - 1, i + 1)];
      this.t.subVectors(a, b);
      if (this.t.lengthSq() < 1e-8) this.t.set(0, 0, -1);
      this.toCam.subVectors(this.camPos, this.samples[i]);
      this.side.crossVectors(this.t, this.toCam);
      if (this.side.lengthSq() < 1e-8) this.side.set(1, 0, 0);
      this.side.normalize();
      const w = 0.15 * Math.pow(1 - i / (TRAIL_N - 1), 1.1) + 0.01;
      const s = this.samples[i];
      this.positions[i * 6] = s.x - this.side.x * w;
      this.positions[i * 6 + 1] = s.y - this.side.y * w;
      this.positions[i * 6 + 2] = s.z - this.side.z * w;
      this.positions[i * 6 + 3] = s.x + this.side.x * w;
      this.positions[i * 6 + 4] = s.y + this.side.y * w;
      this.positions[i * 6 + 5] = s.z + this.side.z * w;
    }
    this.attr.needsUpdate = true;
    this.material.uniforms.uStrength.value = this.strength;
  }

  clear(): void {
    this.strength = 0;
    this.target = 0;
    this.mesh.visible = false;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
