import * as THREE from 'three';
import { createGlowTexture } from '../world/textures';

const MAX = 900;

/**
 * Pooled additive spark/ember particles (one draw call). World-space; callers
 * pass a scroll velocity so particles stay anchored to the moving forest.
 */
export class Particles {
  readonly points: THREE.Points;
  private readonly pos = new Float32Array(MAX * 3);
  private readonly vel = new Float32Array(MAX * 3);
  private readonly col = new Float32Array(MAX * 3);
  private readonly size = new Float32Array(MAX);
  private readonly alpha = new Float32Array(MAX);
  private readonly life = new Float32Array(MAX);
  private readonly maxLife = new Float32Array(MAX);
  private readonly drag = new Float32Array(MAX);
  private readonly gravity = new Float32Array(MAX);
  private readonly baseSize = new Float32Array(MAX);
  private readonly scrollK = new Float32Array(MAX);
  private cursor = 0;
  private readonly material: THREE.ShaderMaterial;

  constructor() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1));
    this.material = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: createGlowTexture() }, uScale: { value: 500 } },
      vertexShader: /* glsl */ `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aAlpha;
        uniform float uScale;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = min(aSize * uScale / max(0.5, -mv.z), 90.0);
          vColor = aColor;
          // Fade anything that drifts close to the lens so additive sprites never blow out the frame.
          vAlpha = aAlpha * smoothstep(1.5, 5.0, -mv.z);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          if (vAlpha <= 0.001) discard;
          float a = texture2D(uMap, gl_PointCoord).r * vAlpha;
          gl_FragColor = vec4(vColor * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
  }

  setScale(heightPx: number): void {
    this.material.uniforms.uScale.value = heightPx * 0.78;
  }

  emit(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    color: THREE.Color,
    size: number,
    life: number,
    opts: { drag?: number; gravity?: number; scroll?: number } = {},
  ): void {
    const i = this.cursor;
    this.cursor = (this.cursor + 1) % MAX;
    this.pos[i * 3] = x;
    this.pos[i * 3 + 1] = y;
    this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx;
    this.vel[i * 3 + 1] = vy;
    this.vel[i * 3 + 2] = vz;
    this.col[i * 3] = color.r;
    this.col[i * 3 + 1] = color.g;
    this.col[i * 3 + 2] = color.b;
    this.baseSize[i] = size;
    this.size[i] = size;
    this.alpha[i] = 1;
    this.life[i] = life;
    this.maxLife[i] = life;
    this.drag[i] = opts.drag ?? 2.5;
    this.gravity[i] = opts.gravity ?? 0;
    this.scrollK[i] = opts.scroll ?? 1;
  }

  burst(
    x: number,
    y: number,
    z: number,
    count: number,
    color: THREE.Color,
    speed: number,
    size: number,
    life: number,
    rng: () => number,
    gravity = 0,
  ): void {
    for (let k = 0; k < count; k++) {
      const a = rng() * Math.PI * 2;
      const b = Math.acos(2 * rng() - 1);
      const s = speed * (0.35 + rng() * 0.65);
      this.emit(
        x,
        y,
        z,
        Math.sin(b) * Math.cos(a) * s,
        Math.abs(Math.cos(b)) * s * 0.8 + speed * 0.2,
        Math.sin(b) * Math.sin(a) * s,
        color,
        size * (0.6 + rng() * 0.6),
        life * (0.6 + rng() * 0.6),
        { gravity, drag: 3 },
      );
    }
  }

  /** `scroll` is the world's forward speed (m/s) applied to anchored particles. */
  update(delta: number, scroll: number): void {
    for (let i = 0; i < MAX; i++) {
      if (this.life[i] <= 0) {
        this.alpha[i] = 0;
        continue;
      }
      this.life[i] -= delta;
      const k = Math.exp(-this.drag[i] * delta);
      this.vel[i * 3] *= k;
      this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * k - this.gravity[i] * delta;
      this.vel[i * 3 + 2] *= k;
      this.pos[i * 3] += this.vel[i * 3] * delta;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * delta;
      this.pos[i * 3 + 2] += (this.vel[i * 3 + 2] + this.scrollK[i] * scroll) * delta;
      const t = Math.max(0, this.life[i] / this.maxLife[i]);
      this.alpha[i] = t * t * (3 - 2 * t);
      this.size[i] = this.baseSize[i] * (0.4 + 0.6 * t);
    }
    const geo = this.points.geometry;
    geo.getAttribute('position').needsUpdate = true;
    geo.getAttribute('aSize').needsUpdate = true;
    geo.getAttribute('aAlpha').needsUpdate = true;
    geo.getAttribute('aColor').needsUpdate = true;
  }

  clear(): void {
    this.life.fill(0);
    this.alpha.fill(0);
  }
}
