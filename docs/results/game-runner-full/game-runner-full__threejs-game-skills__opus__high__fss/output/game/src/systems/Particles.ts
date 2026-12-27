import * as THREE from 'three';
import { CLARITY_GLSL, clarityUniforms } from '../vfx/clarity';

export interface EmitOptions {
  count: number;
  color: THREE.Color;
  speed: number;
  spread: number; // 0 = straight up, 1 = full sphere
  up: number; // extra upward velocity
  life: number;
  size: number;
  gravity: number;
  drag: number;
  jitter?: number; // spawn position jitter radius
  vz?: number; // inherited world velocity along z
}

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uScale;
  uniform float uMaxSize;
  void main() {
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    // Particles drift with the world toward the lens: fade them out near the
    // camera and clamp their size so none can balloon across the screen.
    float depth = -mvPosition.z;
    vAlpha = aAlpha * smoothstep(1.6, 3.2, depth);
    gl_PointSize = min(uMaxSize, aSize * uScale / max(0.5, depth));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uClarity;
  ${CLARITY_GLSL}
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, vAlpha * soft * soft * vfxClarity(uClarity, uClarity * 0.8));
  }
`;

/** CPU-simulated pooled point particles (sparkles additive, dust normal blend). */
export class ParticleSystem {
  readonly points: THREE.Points;
  private readonly positions: Float32Array;
  private readonly colors: Float32Array;
  private readonly sizes: Float32Array;
  private readonly alphas: Float32Array;
  private readonly velocities: Float32Array;
  private readonly life: Float32Array;
  private readonly maxLife: Float32Array;
  private readonly baseSize: Float32Array;
  private readonly gravity: Float32Array;
  private readonly drag: Float32Array;
  private readonly baseColor: Float32Array;
  private cursor = 0;
  private readonly material: THREE.ShaderMaterial;
  private readonly geometry: THREE.BufferGeometry;

  constructor(
    private readonly capacity: number,
    additive: boolean,
    private readonly rng: () => number,
    private readonly fadeIn = false,
  ) {
    this.positions = new Float32Array(capacity * 3);
    this.colors = new Float32Array(capacity * 3);
    this.baseColor = new Float32Array(capacity * 3);
    this.sizes = new Float32Array(capacity);
    this.alphas = new Float32Array(capacity);
    this.velocities = new Float32Array(capacity * 3);
    this.life = new Float32Array(capacity);
    this.maxLife = new Float32Array(capacity).fill(1);
    this.baseSize = new Float32Array(capacity);
    this.gravity = new Float32Array(capacity);
    this.drag = new Float32Array(capacity);
    this.positions.fill(0);
    for (let i = 0; i < capacity; i += 1) this.positions[i * 3 + 1] = -100;

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute('aColor', new THREE.BufferAttribute(this.colors, 3).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(this.sizes, 1).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute('aAlpha', new THREE.BufferAttribute(this.alphas, 1).setUsage(THREE.DynamicDrawUsage));
    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { ...clarityUniforms, uScale: { value: 300 }, uMaxSize: { value: 64 }, uClarity: { value: additive ? 0.5 : 0.85 } },
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
  }

  setViewportHeight(pixels: number): void {
    // Size is in world metres; convert using the viewport height (≈ fov 60).
    this.material.uniforms.uScale.value = pixels * 0.85;
    this.material.uniforms.uMaxSize.value = Math.max(24, pixels * 0.08);
  }

  emit(origin: THREE.Vector3, options: EmitOptions): void {
    const r = this.rng;
    for (let n = 0; n < options.count; n += 1) {
      const i = this.cursor;
      this.cursor = (this.cursor + 1) % this.capacity;
      const jitter = options.jitter ?? 0;
      this.positions[i * 3] = origin.x + (r() - 0.5) * jitter * 2;
      this.positions[i * 3 + 1] = origin.y + (r() - 0.5) * jitter;
      this.positions[i * 3 + 2] = origin.z + (r() - 0.5) * jitter * 2;
      // Random direction on a cone/sphere controlled by spread.
      const theta = r() * Math.PI * 2;
      const cosPhi = 1 - r() * (1 + options.spread) ;
      const phi = Math.acos(Math.max(-1, Math.min(1, cosPhi)));
      const s = options.speed * (0.4 + r() * 0.6);
      this.velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * s;
      this.velocities[i * 3 + 1] = Math.cos(phi) * s + options.up;
      this.velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * s + (options.vz ?? 0);
      this.life[i] = options.life * (0.6 + r() * 0.4);
      this.maxLife[i] = this.life[i];
      this.baseSize[i] = options.size * (0.6 + r() * 0.6);
      this.gravity[i] = options.gravity;
      this.drag[i] = options.drag;
      this.baseColor[i * 3] = options.color.r;
      this.baseColor[i * 3 + 1] = options.color.g;
      this.baseColor[i * 3 + 2] = options.color.b;
    }
  }

  /** Even ring expanding in the camera-facing plane (combo tier-up, impact). */
  emitRing(origin: THREE.Vector3, count: number, color: THREE.Color, speed: number, life: number, size: number, drag = 3): void {
    for (let n = 0; n < count; n += 1) {
      const i = this.cursor;
      this.cursor = (this.cursor + 1) % this.capacity;
      const a = (n / count) * Math.PI * 2 + this.rng() * 0.05;
      this.positions[i * 3] = origin.x;
      this.positions[i * 3 + 1] = origin.y;
      this.positions[i * 3 + 2] = origin.z;
      this.velocities[i * 3] = Math.cos(a) * speed;
      this.velocities[i * 3 + 1] = Math.sin(a) * speed * 0.8;
      this.velocities[i * 3 + 2] = 0;
      this.life[i] = life;
      this.maxLife[i] = life;
      this.baseSize[i] = size;
      this.gravity[i] = 0;
      this.drag[i] = drag;
      this.baseColor[i * 3] = color.r;
      this.baseColor[i * 3 + 1] = color.g;
      this.baseColor[i * 3 + 2] = color.b;
    }
  }

  /** dz: how far the world scrolled toward the camera this frame. */
  update(dt: number, dz: number): void {
    for (let i = 0; i < this.capacity; i += 1) {
      if (this.life[i] <= 0) {
        this.alphas[i] = 0;
        continue;
      }
      this.life[i] -= dt;
      const k = Math.max(0, this.life[i] / this.maxLife[i]);
      const drag = Math.exp(-this.drag[i] * dt);
      this.velocities[i * 3] *= drag;
      this.velocities[i * 3 + 1] = this.velocities[i * 3 + 1] * drag - this.gravity[i] * dt;
      this.velocities[i * 3 + 2] *= drag;
      this.positions[i * 3] += this.velocities[i * 3] * dt;
      this.positions[i * 3 + 1] += this.velocities[i * 3 + 1] * dt;
      this.positions[i * 3 + 2] += this.velocities[i * 3 + 2] * dt + dz;
      const fade = this.fadeIn ? Math.min(1, (1 - k) * 6) * k : k;
      this.alphas[i] = fade;
      this.sizes[i] = this.baseSize[i] * (0.5 + 0.5 * k);
      this.colors[i * 3] = this.baseColor[i * 3];
      this.colors[i * 3 + 1] = this.baseColor[i * 3 + 1];
      this.colors[i * 3 + 2] = this.baseColor[i * 3 + 2];
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.aColor.needsUpdate = true;
    this.geometry.attributes.aSize.needsUpdate = true;
    this.geometry.attributes.aAlpha.needsUpdate = true;
  }

  clear(): void {
    this.life.fill(0);
    this.alphas.fill(0);
    this.geometry.attributes.aAlpha.needsUpdate = true;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
