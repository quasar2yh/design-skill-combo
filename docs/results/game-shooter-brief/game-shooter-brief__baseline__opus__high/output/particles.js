import * as THREE from 'three';

// GPU 포인트 기반의 가벼운 파티클 시스템 (가산 혼합, 링 버퍼)
export class Particles {
  constructor(scene, max = 3000) {
    this.max = max;
    this.cursor = 0;
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.size = new Float32Array(max);
    this.alpha = new Float32Array(max);
    this.vel = new Float32Array(max * 3);
    this.life = new Float32Array(max);
    this.maxLife = new Float32Array(max);
    this.size0 = new Float32Array(max);
    this.grav = new Float32Array(max);
    this.drag = new Float32Array(max);
    for (let i = 0; i < max; i++) this.pos[i * 3 + 1] = -9999;

    const geo = new THREE.BufferGeometry();
    this.aPos = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage);
    this.aSize = new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage);
    this.aAlpha = new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', this.aPos);
    geo.setAttribute('pcolor', this.aCol);
    geo.setAttribute('psize', this.aSize);
    geo.setAttribute('palpha', this.aAlpha);

    this.material = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 600 } },
      vertexShader: /* glsl */ `
        attribute vec3 pcolor;
        attribute float psize;
        attribute float palpha;
        uniform float uScale;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = pcolor;
          vAlpha = palpha;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = palpha > 0.0 ? psize * uScale / max(0.1, -mv.z) : 0.0;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.0, d);
          a = a * a * vAlpha;
          gl_FragColor = vec4(vColor * a, a);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
    scene.add(this.points);
  }

  setScale(v) {
    this.material.uniforms.uScale.value = v;
  }

  emit(x, y, z, o = {}) {
    const count = o.count ?? 10;
    const speed = o.speed ?? 5;
    const color = o.color ?? [3, 1.5, 0.5];
    const cv = o.colorVar ?? 0.15;
    const size = o.size ?? 0.3;
    const life = o.life ?? 0.5;
    const grav = o.gravity ?? -6;
    const drag = o.drag ?? 2;
    const up = o.up ?? 0.3;
    const dir = o.dir; // [dx, dz] 원뿔 방향
    const cone = o.cone ?? 0.6;
    for (let n = 0; n < count; n++) {
      const i = this.cursor;
      this.cursor = (this.cursor + 1) % this.max;
      let vx, vy, vz;
      if (dir) {
        const a = Math.atan2(dir[0], dir[1]) + (Math.random() - 0.5) * cone * 2;
        const s = speed * (0.4 + Math.random() * 0.8);
        vx = Math.sin(a) * s;
        vz = Math.cos(a) * s;
        vy = (Math.random() - 0.3) * speed * 0.4;
      } else {
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(Math.random() * 2 - 1);
        const s = speed * (0.3 + Math.random() * 0.9);
        vx = Math.sin(ph) * Math.cos(th) * s;
        vz = Math.sin(ph) * Math.sin(th) * s;
        vy = Math.cos(ph) * s * 0.7 + up * speed;
      }
      this.pos[i * 3] = x;
      this.pos[i * 3 + 1] = y;
      this.pos[i * 3 + 2] = z;
      this.vel[i * 3] = vx;
      this.vel[i * 3 + 1] = vy;
      this.vel[i * 3 + 2] = vz;
      const k = 1 + (Math.random() - 0.5) * cv * 2;
      this.col[i * 3] = color[0] * k;
      this.col[i * 3 + 1] = color[1] * k;
      this.col[i * 3 + 2] = color[2] * k;
      const l = life * (0.6 + Math.random() * 0.8);
      this.life[i] = l;
      this.maxLife[i] = l;
      this.size0[i] = size * (0.6 + Math.random() * 0.8);
      this.size[i] = this.size0[i];
      this.alpha[i] = 1;
      this.grav[i] = grav;
      this.drag[i] = drag;
    }
  }

  update(dt) {
    const p = this.pos, v = this.vel;
    for (let i = 0; i < this.max; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        this.alpha[i] = 0;
        p[i * 3 + 1] = -9999;
        continue;
      }
      const dr = Math.max(0, 1 - this.drag[i] * dt);
      v[i * 3] *= dr;
      v[i * 3 + 1] = v[i * 3 + 1] * dr + this.grav[i] * dt;
      v[i * 3 + 2] *= dr;
      p[i * 3] += v[i * 3] * dt;
      p[i * 3 + 1] += v[i * 3 + 1] * dt;
      p[i * 3 + 2] += v[i * 3 + 2] * dt;
      if (p[i * 3 + 1] < 0.03 && p[i * 3 + 1] > -1) {
        p[i * 3 + 1] = 0.03;
        v[i * 3 + 1] *= -0.35;
        v[i * 3] *= 0.6;
        v[i * 3 + 2] *= 0.6;
      }
      const t = this.life[i] / this.maxLife[i];
      this.alpha[i] = t;
      this.size[i] = this.size0[i] * (0.35 + 0.65 * t);
    }
    this.aPos.needsUpdate = true;
    this.aCol.needsUpdate = true;
    this.aSize.needsUpdate = true;
    this.aAlpha.needsUpdate = true;
  }

  clear() {
    for (let i = 0; i < this.max; i++) {
      this.life[i] = 0;
      this.alpha[i] = 0;
      this.pos[i * 3 + 1] = -9999;
    }
  }
}
