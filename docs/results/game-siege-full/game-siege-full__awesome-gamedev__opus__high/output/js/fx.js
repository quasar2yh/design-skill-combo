// 파티클: 파편(인스턴스 상자), 유리 조각, 먼지/불꽃(포인트). 물리 엔진과 무관한 장식용.
import * as THREE from 'three';
import { softDotTexture } from './textures.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
const _c = new THREE.Color();

class ChunkPool {
  constructor(scene, geo, mat, max) {
    this.mesh = new THREE.InstancedMesh(geo, mat, max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.max = max;
    this.items = [];
    for (let i = 0; i < max; i++) this.mesh.setColorAt(i, _c.set(1, 1, 1));
    scene.add(this.mesh);
  }
  spawn(pos, vel, size, color, life) {
    if (this.items.length >= this.max) this.items.shift();
    this.items.push({
      p: pos.clone(), v: vel.clone(), s: size, c: new THREE.Color(color), life, t: 0,
      rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      av: new THREE.Vector3((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14),
      sx: 0.6 + Math.random() * 0.8, sz: 0.5 + Math.random() * 0.9,
    });
  }
  update(dt, groundAt) {
    const it = this.items;
    for (let i = it.length - 1; i >= 0; i--) {
      const o = it[i];
      o.t += dt;
      if (o.t > o.life) { it.splice(i, 1); continue; }
      o.v.y -= 9.8 * dt;
      o.p.addScaledVector(o.v, dt);
      const gy = groundAt(o.p.x, o.p.z);
      if (o.p.y < gy + o.s * 0.3) {
        o.p.y = gy + o.s * 0.3;
        if (o.v.y < 0) o.v.y *= -0.3;
        o.v.x *= 0.6; o.v.z *= 0.6; o.av.multiplyScalar(0.6);
      }
      o.rot.x += o.av.x * dt; o.rot.y += o.av.y * dt; o.rot.z += o.av.z * dt;
    }
    for (let i = 0; i < it.length; i++) {
      const o = it[i];
      const fade = Math.min(1, (o.life - o.t) / 0.5);
      const sc = o.s * fade;
      _q.setFromEuler(o.rot);
      _s.set(sc * o.sx, sc * 0.6, sc * o.sz);
      _m.compose(o.p, _q, _s);
      this.mesh.setMatrixAt(i, _m);
      this.mesh.setColorAt(i, o.c);
    }
    this.mesh.count = it.length;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
  clear() { this.items.length = 0; this.mesh.count = 0; }
}

class PointPool {
  constructor(scene, max, additive) {
    this.max = max;
    this.items = [];
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 4);
    this.size = new Float32Array(max);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('acolor', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('asize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setDrawRange(0, 0);
    this.geo = g;
    const mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: softDotTexture() }, scale: { value: 600 } },
      vertexShader: `
        attribute vec4 acolor; attribute float asize; varying vec4 vC; uniform float scale;
        void main(){ vC = acolor; vec4 mv = modelViewMatrix * vec4(position,1.0);
          gl_PointSize = asize * scale / max(0.1, -mv.z); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `
        uniform sampler2D map; varying vec4 vC;
        void main(){ float a = texture2D(map, gl_PointCoord).a * vC.a; if (a < 0.01) discard; gl_FragColor = vec4(vC.rgb, a); }`,
      transparent: true,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(g, mat);
    this.points.frustumCulled = false;
    this.mat = mat;
    scene.add(this.points);
  }
  spawn(pos, vel, size, color, alpha, life, opts = {}) {
    if (this.items.length >= this.max) this.items.shift();
    this.items.push({
      p: pos.clone(), v: vel.clone(), s0: size, grow: opts.grow ?? 1.8, c: new THREE.Color(color), a: alpha, life, t: 0,
      drag: opts.drag ?? 2.2, grav: opts.grav ?? -0.4,
    });
  }
  update(dt) {
    const it = this.items;
    for (let i = it.length - 1; i >= 0; i--) {
      const o = it[i];
      o.t += dt;
      if (o.t > o.life) { it.splice(i, 1); continue; }
      o.v.multiplyScalar(Math.exp(-o.drag * dt));
      o.v.y += o.grav * dt;
      o.p.addScaledVector(o.v, dt);
    }
    for (let i = 0; i < it.length; i++) {
      const o = it[i];
      const k = o.t / o.life;
      this.pos[i * 3] = o.p.x; this.pos[i * 3 + 1] = o.p.y; this.pos[i * 3 + 2] = o.p.z;
      this.col[i * 4] = o.c.r; this.col[i * 4 + 1] = o.c.g; this.col[i * 4 + 2] = o.c.b;
      this.col[i * 4 + 3] = o.a * (1 - k) * Math.min(1, o.t * 12);
      this.size[i] = o.s0 * (1 + k * o.grow);
    }
    this.geo.setDrawRange(0, it.length);
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.acolor.needsUpdate = true;
    this.geo.attributes.asize.needsUpdate = true;
  }
  clear() { this.items.length = 0; this.geo.setDrawRange(0, 0); }
}

export class FX {
  constructor(scene, envMap) {
    this.scene = scene;
    this.groundAt = () => 0;
    const chunkMat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 });
    this.chunks = new ChunkPool(scene, new THREE.BoxGeometry(1, 1, 1), chunkMat, 500);
    const shardGeo = new THREE.TetrahedronGeometry(0.5);
    shardGeo.scale(1, 0.25, 1.2);
    const shardMat = new THREE.MeshStandardMaterial({ color: 0xd8f4ff, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.85, envMap, envMapIntensity: 2.0, emissive: 0x335566, emissiveIntensity: 0.4 });
    this.shards = new ChunkPool(scene, shardGeo, shardMat, 500);
    this.dust = new PointPool(scene, 900, false);
    this.sparks = new PointPool(scene, 500, true);
    this.flashes = [];
    this.lights = [];
    const fl = new THREE.PointLight(0xffa040, 0, 18, 1.6);
    fl.castShadow = false;
    scene.add(fl);
    this.flashLight = fl;
    this.flashT = 0;
  }
  setPixelScale(h) {
    this.dust.mat.uniforms.scale.value = h * 0.9;
    this.sparks.mat.uniforms.scale.value = h * 0.9;
  }

  dustPuff(pos, n, color = 0xc8a882, size = 0.5, speed = 1.5) {
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3((Math.random() - 0.5) * 2, Math.random() * 0.8 + 0.1, (Math.random() - 0.5) * 2).multiplyScalar(speed);
      const p = pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.2) * 0.3, (Math.random() - 0.5) * 0.4));
      this.dust.spawn(p, v, size * (0.6 + Math.random() * 0.8), color, 0.55, 1.2 + Math.random() * 1.0);
    }
  }

  breakBurst(mat, pos, vel, size) {
    const vol = Math.max(0.2, Math.min(1.6, size));
    if (mat === 'glass') {
      for (let i = 0; i < 26; i++) {
        const v = new THREE.Vector3((Math.random() - 0.5) * 6, Math.random() * 4 + 1, (Math.random() - 0.5) * 6).add(vel.clone().multiplyScalar(0.4));
        const p = pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * vol, (Math.random() - 0.5) * vol, (Math.random() - 0.5) * vol));
        this.shards.spawn(p, v, 0.12 + Math.random() * 0.22, 0xffffff, 1.6 + Math.random() * 1.2);
      }
      for (let i = 0; i < 14; i++) {
        const v = new THREE.Vector3((Math.random() - 0.5) * 5, Math.random() * 3, (Math.random() - 0.5) * 5);
        this.sparks.spawn(pos.clone(), v, 0.18, 0xbfefff, 0.9, 0.5 + Math.random() * 0.4, { drag: 3, grav: -2 });
      }
      this.dustPuff(pos, 4, 0xdfeff8, 0.4, 1.2);
    } else if (mat === 'wood') {
      for (let i = 0; i < 14; i++) {
        const v = new THREE.Vector3((Math.random() - 0.5) * 5, Math.random() * 4 + 0.5, (Math.random() - 0.5) * 5).add(vel.clone().multiplyScalar(0.3));
        const p = pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * vol, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * vol));
        const col = [0x8a5a2e, 0xb07a44, 0x6b4220, 0xd09a5c][i % 4];
        this.chunks.spawn(p, v, 0.06 + Math.random() * 0.12, col, 2.0 + Math.random());
      }
      this.dustPuff(pos, 10, 0xc9a27a, 0.6, 1.6);
    } else {
      for (let i = 0; i < 12; i++) {
        const v = new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 3 + 0.5, (Math.random() - 0.5) * 4).add(vel.clone().multiplyScalar(0.3));
        const p = pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * vol, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * vol));
        this.chunks.spawn(p, v, 0.1 + Math.random() * 0.16, [0x8d8a90, 0x6f6b74, 0xa8a3a8][i % 3], 2.4 + Math.random());
      }
      this.dustPuff(pos, 16, 0xb5aaa6, 0.8, 2.0);
    }
  }

  explosion(pos) {
    for (let i = 0; i < 70; i++) {
      const d = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5).normalize();
      this.sparks.spawn(pos.clone(), d.multiplyScalar(6 + Math.random() * 10), 0.3 + Math.random() * 0.4, i % 3 ? 0xffa53a : 0xfff0b0, 1, 0.35 + Math.random() * 0.5, { drag: 3.5, grav: -3 });
    }
    for (let i = 0; i < 40; i++) {
      const d = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.8, Math.random() - 0.5).normalize();
      this.dust.spawn(pos.clone().addScaledVector(d, Math.random()), d.multiplyScalar(2 + Math.random() * 4), 1.2 + Math.random(), i % 2 ? 0x5a4a5e : 0x8a6a5a, 0.6, 2 + Math.random() * 1.5, { drag: 1.6, grav: 0.4, grow: 2.5 });
    }
    // 섬광 구
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffd080, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.copy(pos);
    this.scene.add(m);
    this.flashes.push({ m, t: 0, life: 0.35, r0: 0.6, r1: 3.2 });
    // 충격파 고리
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.position.copy(pos); ring.rotation.x = -Math.PI / 2;
    this.scene.add(ring);
    this.flashes.push({ m: ring, t: 0, life: 0.5, r0: 0.5, r1: 4.0 });
    this.flashLight.position.copy(pos);
    this.flashT = 0.45;
  }

  splitPuff(pos) {
    for (let i = 0; i < 18; i++) {
      const d = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
      this.sparks.spawn(pos.clone(), d.multiplyScalar(3 + Math.random() * 3), 0.2, 0xcfe6ff, 0.9, 0.35, { drag: 3, grav: 0 });
    }
    this.dustPuff(pos, 6, 0xd8d0c8, 0.5, 1.5);
  }

  // 시작할 때 한 번 모든 효과를 만들어 셰이더를 미리 컴파일한다
  warmup() {
    const p = new THREE.Vector3(0, -50, 0);
    this.breakBurst('glass', p, new THREE.Vector3(), 1);
    this.breakBurst('wood', p, new THREE.Vector3(), 1);
    this.explosion(p);
    this.update(0.016);
  }

  update(dt) {
    this.chunks.update(dt, this.groundAt);
    this.shards.update(dt, this.groundAt);
    this.dust.update(dt);
    this.sparks.update(dt);
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.t += dt;
      const k = f.t / f.life;
      if (k >= 1) { this.scene.remove(f.m); f.m.geometry.dispose(); f.m.material.dispose(); this.flashes.splice(i, 1); continue; }
      const r = f.r0 + (f.r1 - f.r0) * (1 - Math.pow(1 - k, 3));
      f.m.scale.setScalar(r);
      f.m.material.opacity = 0.9 * (1 - k);
    }
    if (this.flashT > 0) {
      this.flashT -= dt;
      this.flashLight.intensity = Math.max(0, this.flashT / 0.45) * 60;
    } else this.flashLight.intensity = 0;
  }

  clear() {
    this.chunks.clear(); this.shards.clear(); this.dust.clear(); this.sparks.clear();
    for (const f of this.flashes) { this.scene.remove(f.m); f.m.geometry.dispose(); f.m.material.dispose(); }
    this.flashes.length = 0;
    this.flashT = 0; this.flashLight.intensity = 0;
  }
}
