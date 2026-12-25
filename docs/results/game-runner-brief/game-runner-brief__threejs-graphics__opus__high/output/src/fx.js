import * as THREE from 'three';
import { PARAMS } from './params.js';

// 가산 발광 포인트 재질: 반딧불 후광, 정령의 잔광, 수집 불꽃에 공용으로 사용.
export function makeGlowMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uScale: { value: 600 },
      uFogDensity: { value: PARAMS.atmosphere.fogDensity },
      uFogOn: { value: 1 },
    },
    vertexShader: /* glsl */`
      attribute float size;
      attribute float alpha;
      attribute vec3 color;
      uniform float uScale;
      uniform float uFogDensity;
      uniform float uFogOn;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float dist = -mv.z;
        gl_PointSize = clamp(size * uScale / max(dist, 0.1), 0.0, 160.0);
        float fog = mix(1.0, exp(-pow(uFogDensity * dist, 2.0)), uFogOn);
        vColor = color;
        // 너무 작아진 점은 깜빡임을 막기 위해 크기 대신 밝기를 줄인다 (서브픽셀 안정화)
        float px = size * uScale / max(dist, 0.1);
        vAlpha = alpha * fog * clamp(px / 2.5, 0.0, 1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c) * 2.0;
        if (d > 1.0) discard;
        float core = exp(-d * d * 22.0);
        float halo = pow(1.0 - d, 2.2) * 0.32;
        gl_FragColor = vec4(vColor * (core * 1.15 + halo) * vAlpha, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export class GlowPoints {
  constructor(capacity, material) {
    this.capacity = capacity;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(capacity * 3);
    this.col = new Float32Array(capacity * 3);
    this.size = new Float32Array(capacity);
    this.alpha = new Float32Array(capacity);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    this.geometry = g;
    this.points = new THREE.Points(g, material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
  }
  commit() {
    const a = this.geometry.attributes;
    a.position.needsUpdate = true; a.color.needsUpdate = true;
    a.size.needsUpdate = true; a.alpha.needsUpdate = true;
  }
}

// 수명 기반 파티클 (정령 잔광, 수집 폭발, 충돌 파편)
export class ParticlePool extends GlowPoints {
  constructor(capacity, material) {
    super(capacity, material);
    this.vel = new Float32Array(capacity * 3);
    this.life = new Float32Array(capacity);
    this.maxLife = new Float32Array(capacity);
    this.baseSize = new Float32Array(capacity);
    this.baseCol = new Float32Array(capacity * 3);
    this.drag = new Float32Array(capacity);
    this.grav = new Float32Array(capacity);
    this.cursor = 0;
  }
  spawn(x, y, z, vx, vy, vz, life, size, color, drag = 1.5, grav = 0) {
    const i = this.cursor; this.cursor = (this.cursor + 1) % this.capacity;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.life[i] = life; this.maxLife[i] = life; this.baseSize[i] = size;
    this.baseCol[i * 3] = color.r; this.baseCol[i * 3 + 1] = color.g; this.baseCol[i * 3 + 2] = color.b;
    this.drag[i] = drag; this.grav[i] = grav;
  }
  update(dt) {
    for (let i = 0; i < this.capacity; i++) {
      if (this.life[i] <= 0) { this.alpha[i] = 0; continue; }
      this.life[i] -= dt;
      const k = Math.exp(-this.drag[i] * dt);
      this.vel[i * 3] *= k; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * k - this.grav[i] * dt; this.vel[i * 3 + 2] *= k;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      const t = Math.max(this.life[i] / this.maxLife[i], 0);
      this.alpha[i] = t * t;
      this.size[i] = this.baseSize[i] * (0.4 + 0.6 * t);
      this.col[i * 3] = this.baseCol[i * 3]; this.col[i * 3 + 1] = this.baseCol[i * 3 + 1]; this.col[i * 3 + 2] = this.baseCol[i * 3 + 2];
    }
    this.commit();
  }
  clear() { this.life.fill(0); this.alpha.fill(0); this.commit(); }
}
