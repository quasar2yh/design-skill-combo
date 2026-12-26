// 파티클: 파편 조각(인스턴스 상자), 유리 조각, 먼지/연기(포인트), 불꽃(가산), 충격파 고리, 섬광
import * as THREE from 'three';
import { mulberry32 } from './sim.js';

const POINT_VS = /* glsl */`
attribute float aSize; attribute float aAlpha; attribute vec3 aColor;
uniform float uScale;
varying float vA; varying vec3 vC;
void main() {
  vA = aAlpha; vC = aColor;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uScale / max(0.1, -mv.z);
}`;
const POINT_FS = /* glsl */`
uniform sampler2D uTex;
varying float vA; varying vec3 vC;
void main() {
  float a = texture2D(uTex, gl_PointCoord).a * vA;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vC, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

class PointPool {
  constructor(n, tex, additive) {
    this.n = n;
    this.pos = new Float32Array(n * 3);
    this.vel = new Float32Array(n * 3);
    this.col = new Float32Array(n * 3);
    this.size = new Float32Array(n);
    this.alpha = new Float32Array(n);
    this.life = new Float32Array(n);
    this.max = new Float32Array(n);
    this.grow = new Float32Array(n);
    this.a0 = new Float32Array(n);
    this.drag = new Float32Array(n);
    this.grav = new Float32Array(n);
    this.i = 0;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.geo = g;
    this.mat = new THREE.ShaderMaterial({
      vertexShader: POINT_VS, fragmentShader: POINT_FS, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { uTex: { value: tex }, uScale: { value: 600 } },
    });
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = additive ? 6 : 5;
  }
  spawn(x, y, z, vx, vy, vz, size, grow, life, color, alpha, drag = 1.5, grav = 0) {
    const i = this.i;
    this.i = (this.i + 1) % this.n;
    this.pos.set([x, y, z], i * 3);
    this.vel.set([vx, vy, vz], i * 3);
    this.col.set([color.r, color.g, color.b], i * 3);
    this.size[i] = size; this.grow[i] = grow; this.life[i] = life; this.max[i] = life;
    this.a0[i] = alpha; this.alpha[i] = alpha; this.drag[i] = drag; this.grav[i] = grav;
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) { this.alpha[i] = 0; continue; }
      this.life[i] -= dt;
      const k = Math.exp(-this.drag[i] * dt);
      const j = i * 3;
      this.vel[j] *= k; this.vel[j + 1] = this.vel[j + 1] * k - this.grav[i] * dt; this.vel[j + 2] *= k;
      this.pos[j] += this.vel[j] * dt; this.pos[j + 1] += this.vel[j + 1] * dt; this.pos[j + 2] += this.vel[j + 2] * dt;
      this.size[i] += this.grow[i] * dt;
      const t = Math.max(0, this.life[i] / this.max[i]);
      this.alpha[i] = this.a0[i] * Math.min(1, t * 1.6) * Math.min(1, (1 - t) * 8 + 0.2);
    }
    const a = this.geo.attributes;
    a.position.needsUpdate = a.aColor.needsUpdate = a.aSize.needsUpdate = a.aAlpha.needsUpdate = true;
  }
  clear() { this.life.fill(0); this.alpha.fill(0); }
}

class ChipPool {
  constructor(n, geo, mat) {
    this.n = n;
    this.mesh = new THREE.InstancedMesh(geo, mat, n);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.setColorAt(0, new THREE.Color());
    this.items = [];
    for (let i = 0; i < n; i++) this.items.push({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), q: new THREE.Quaternion(), w: new THREE.Vector3(), s: new THREE.Vector3(), rest: false });
    this.i = 0;
    this._m = new THREE.Matrix4();
    this._dq = new THREE.Quaternion();
    this._e = new THREE.Euler();
    this._sc = new THREE.Vector3();
    this.zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < n; i++) this.mesh.setMatrixAt(i, this.zero);
  }
  spawn(p, v, s, color, life, rng) {
    const it = this.items[this.i];
    this.mesh.setColorAt(this.i, color);
    this.mesh.instanceColor.needsUpdate = true;
    this.i = (this.i + 1) % this.n;
    it.life = life; it.max = life; it.rest = false;
    it.p.copy(p); it.v.copy(v); it.s.copy(s);
    it.q.setFromEuler(this._e.set(rng() * 6, rng() * 6, rng() * 6));
    it.w.set((rng() - 0.5) * 18, (rng() - 0.5) * 18, (rng() - 0.5) * 18);
  }
  update(dt, heightAt) {
    for (let i = 0; i < this.n; i++) {
      const it = this.items[i];
      if (it.life <= 0) continue;
      it.life -= dt;
      if (it.life <= 0) { this.mesh.setMatrixAt(i, this.zero); continue; }
      if (!it.rest) {
        it.v.y -= 9.8 * dt;
        it.p.addScaledVector(it.v, dt);
        const gy = heightAt(it.p.x, it.p.z) + it.s.y * 0.5;
        if (it.p.y < gy) {
          it.p.y = gy;
          it.v.y = -it.v.y * 0.3;
          it.v.x *= 0.6; it.v.z *= 0.6;
          it.w.multiplyScalar(0.5);
          if (Math.abs(it.v.y) < 0.6) { it.rest = true; }
        }
        this._dq.setFromEuler(this._e.set(it.w.x * dt, it.w.y * dt, it.w.z * dt));
        it.q.multiply(this._dq);
      }
      const t = it.life / it.max;
      const sc = t < 0.25 ? t / 0.25 : 1;
      this._sc.set(it.s.x * sc, it.s.y * sc, it.s.z * sc);
      this._m.compose(it.p, it.q, this._sc);
      this.mesh.setMatrixAt(i, this._m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  clear() { for (let i = 0; i < this.n; i++) { this.items[i].life = 0; this.mesh.setMatrixAt(i, this.zero); } this.mesh.instanceMatrix.needsUpdate = true; }
}

const C = (hex) => new THREE.Color(hex);
const COLORS = {
  wood: { chip: [C('#8a5a30'), C('#a8743e'), C('#6b4424')], dust: C('#b89466') },
  stone: { chip: [C('#9a948c'), C('#7d7670'), C('#b5aca0')], dust: C('#a49a90') },
  glass: { chip: [C('#dff2ff'), C('#cfd8ff'), C('#f4e6ff')], dust: C('#e8f0ff') },
};

export class FX {
  constructor(scene, dotTex) {
    this.rng = mulberry32(99);
    this.heightAt = () => 0;
    this.dust = new PointPool(1600, dotTex, false);
    this.fire = new PointPool(600, dotTex, true);
    scene.add(this.dust.points, this.fire.points);
    const chipMat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
    this.chips = new ChipPool(700, new THREE.BoxGeometry(1, 1, 1), chipMat);
    const shardGeo = new THREE.TetrahedronGeometry(0.7, 0);
    shardGeo.scale(1, 1, 0.25);
    const shardMat = new THREE.MeshStandardMaterial({ roughness: 0.05, metalness: 0.6, emissive: '#6e7fa8', emissiveIntensity: 0.6, transparent: true, opacity: 0.85 });
    this.shards = new ChipPool(500, shardGeo, shardMat);
    this.shards.mesh.castShadow = false;
    scene.add(this.chips.mesh, this.shards.mesh);
    // 충격파 고리
    this.rings = [];
    const ringGeo = new THREE.RingGeometry(0.85, 1, 48);
    ringGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#ffd29a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      m.visible = false;
      scene.add(m);
      this.rings.push({ m, t: 0, max: 0.5 });
    }
    this.flash = new THREE.PointLight('#ffb070', 0, 22, 1.6);
    scene.add(this.flash);
    this.flashT = 0;
    this._v = new THREE.Vector3();
    this._p = new THREE.Vector3();
  }

  clear() {
    this.dust.clear(); this.fire.clear(); this.chips.clear(); this.shards.clear();
    for (const r of this.rings) { r.t = 0; r.m.visible = false; }
    this.flash.intensity = 0;
  }

  /** 블록이 부서질 때: 먼지 + 재질별 파편 */
  breakBurst(mat, pos, size, vel) {
    const r = this.rng;
    const vol = size[0] * size[1] * size[2];
    const col = COLORS[mat];
    const nDust = Math.min(40, 10 + vol * 30);
    for (let i = 0; i < nDust; i++) {
      const ox = (r() - 0.5) * size[0], oy = (r() - 0.5) * size[1], oz = (r() - 0.5) * size[2];
      this.dust.spawn(pos.x + ox, pos.y + oy, pos.z + oz,
        (r() - 0.5) * 2.4 + vel.x * 0.2, r() * 1.4 + 0.2, (r() - 0.5) * 2.4 + vel.z * 0.2,
        mat === 'glass' ? 0.5 : 1.0 + r() * 0.8, 1.6 + r(), 1.2 + r() * 1.4, col.dust, mat === 'glass' ? 0.35 : 0.55, 1.6, -0.15);
    }
    if (mat === 'glass') {
      const n = Math.min(70, 26 + vol * 50);
      for (let i = 0; i < n; i++) {
        this._p.set(pos.x + (r() - 0.5) * size[0], pos.y + (r() - 0.5) * size[1], pos.z + (r() - 0.5) * size[2]);
        this._v.set((r() - 0.5) * 7 + vel.x * 0.5, r() * 5 + 1, (r() - 0.5) * 7 + vel.z * 0.5);
        const s = 0.05 + r() * 0.16;
        this.shards.spawn(this._p, this._v, new THREE.Vector3(s, s * 1.6, s), col.chip[i % 3], 2.5 + r() * 2.5, r);
      }
      // 반짝임
      for (let i = 0; i < 14; i++) {
        this.fire.spawn(pos.x + (r() - 0.5) * size[0], pos.y + (r() - 0.5) * size[1], pos.z + (r() - 0.5) * size[2],
          (r() - 0.5) * 3, r() * 3, (r() - 0.5) * 3, 0.35, -0.2, 0.4 + r() * 0.5, C('#d8e8ff'), 0.9, 2, 3);
      }
    } else {
      const n = Math.min(26, 8 + vol * 14) * (mat === 'stone' ? 0.8 : 1);
      for (let i = 0; i < n; i++) {
        this._p.set(pos.x + (r() - 0.5) * size[0], pos.y + (r() - 0.5) * size[1], pos.z + (r() - 0.5) * size[2]);
        this._v.set((r() - 0.5) * 5 + vel.x * 0.4, r() * 4 + 0.5, (r() - 0.5) * 5 + vel.z * 0.4);
        const s = 0.06 + r() * 0.14;
        const sc = mat === 'wood' ? new THREE.Vector3(s * 2.6, s * 0.5, s * 0.7) : new THREE.Vector3(s, s * 0.8, s * 0.9);
        this.chips.spawn(this._p, this._v, sc, col.chip[i % 3], 3 + r() * 3, r);
      }
    }
  }

  /** 충돌 먼지 */
  impactPuff(mat, p, strength) {
    const r = this.rng;
    const n = Math.min(14, 2 + strength * 1.2);
    const col = COLORS[mat]?.dust || COLORS.stone.dust;
    for (let i = 0; i < n; i++) {
      this.dust.spawn(p.x, p.y, p.z, (r() - 0.5) * 2, r() * 1.2, (r() - 0.5) * 2, 0.6 + r() * 0.6, 1.4, 0.8 + r() * 0.8, col, 0.45, 2, -0.1);
    }
  }

  groundPuff(p, strength) {
    const r = this.rng;
    const n = Math.min(24, 6 + strength * 2);
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2;
      const sp = 1 + r() * 2.5;
      this.dust.spawn(p.x, p.y + 0.1, p.z, Math.cos(a) * sp, r() * 1.2, Math.sin(a) * sp, 0.8 + r() * 0.8, 1.8, 1.2 + r(), C('#a88b66'), 0.5, 2.2, -0.05);
    }
  }

  explosion(p) {
    const r = this.rng;
    for (let i = 0; i < 90; i++) {
      const d = new THREE.Vector3(r() - 0.5, r() - 0.3, r() - 0.5).normalize();
      const sp = 3 + r() * 9;
      this.fire.spawn(p.x, p.y, p.z, d.x * sp, d.y * sp, d.z * sp, 1.4 + r() * 1.6, 2.5, 0.35 + r() * 0.45,
        r() < 0.5 ? C('#ffb35c') : C('#ff6a2a'), 1, 3.5, -1);
    }
    for (let i = 0; i < 60; i++) {
      const d = new THREE.Vector3(r() - 0.5, r() * 0.8, r() - 0.5).normalize();
      const sp = 1.5 + r() * 4;
      this.dust.spawn(p.x, p.y, p.z, d.x * sp, d.y * sp, d.z * sp, 1.6 + r() * 1.5, 2.4, 1.8 + r() * 1.6, C('#4f4050'), 0.6, 1.6, -0.25);
    }
    for (let i = 0; i < 30; i++) {
      const d = new THREE.Vector3(r() - 0.5, r() * 0.9, r() - 0.5).normalize();
      this._v.copy(d).multiplyScalar(6 + r() * 8);
      this.chips.spawn(this._p.copy(p), this._v, new THREE.Vector3(0.08, 0.08, 0.08), C('#2a2224'), 2 + r() * 2, r);
    }
    const ring = this.rings.find((x) => x.t <= 0) || this.rings[0];
    ring.t = ring.max = 0.55;
    ring.m.position.set(p.x, Math.max(this.heightAt(p.x, p.z) + 0.1, p.y - 0.5), p.z);
    ring.m.visible = true;
    this.flash.position.set(p.x, p.y + 0.5, p.z);
    this.flashT = 0.35;
  }

  splitPuff(p) {
    const r = this.rng;
    for (let i = 0; i < 26; i++) {
      if (i % 2) this.fire.spawn(p.x, p.y, p.z, (r() - 0.5) * 7, (r() - 0.5) * 7, (r() - 0.5) * 7, 0.28, 0.2, 0.3 + r() * 0.25, C('#3fb8d0'), 0.45, 3, 0);
      if (i % 3 === 0) this.dust.spawn(p.x, p.y, p.z, (r() - 0.5) * 3, (r() - 0.5) * 3, (r() - 0.5) * 3, 0.5, 1.2, 0.7, C('#a8a4b4'), 0.3, 2, 0);
    }
  }

  trail(p, kind) {
    const r = this.rng;
    if (kind === 'bomb') {
      this.fire.spawn(p.x, p.y, p.z, (r() - 0.5) * 0.5, r() * 0.5, (r() - 0.5) * 0.5, 0.6 + r() * 0.4, -0.5, 0.25, C('#ff8a30'), 0.9, 1, 0);
    }
    this.dust.spawn(p.x, p.y, p.z, 0, 0, 0, 0.35, 0.9, 0.5, C('#d8c8c0'), 0.18, 1, 0);
  }

  update(dt) {
    this.dust.update(dt);
    this.fire.update(dt);
    this.chips.update(dt, this.heightAt);
    this.shards.update(dt, this.heightAt);
    for (const ring of this.rings) {
      if (ring.t <= 0) continue;
      ring.t -= dt;
      const k = 1 - Math.max(0, ring.t) / ring.max;
      ring.m.scale.setScalar(0.5 + k * 3.4);
      ring.m.material.opacity = (1 - k) * 0.9;
      if (ring.t <= 0) ring.m.visible = false;
    }
    if (this.flashT > 0) {
      this.flashT -= dt;
      this.flash.intensity = Math.max(0, this.flashT / 0.35) * 160;
    } else this.flash.intensity = 0;
  }
}
