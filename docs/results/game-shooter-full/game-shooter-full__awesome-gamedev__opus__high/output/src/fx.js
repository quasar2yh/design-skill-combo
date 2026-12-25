// 인스턴싱 렌더 헬퍼와 파티클 풀
import * as THREE from 'three';

const _m = new THREE.Matrix4();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _e = new THREE.Euler();
const _c = new THREE.Color();
const _v = new THREE.Vector3();
const Z = new THREE.Vector3(0, 0, 1);

// 피격 시 하얗게 번쩍이는 인스턴스 속성(instanceFlash)을 지원하는 표준 재질
export function flashMaterial(params) {
  const m = new THREE.MeshStandardMaterial(params);
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float instanceFlash;\nvarying float vFlash;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlash = instanceFlash;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFlash;')
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(3.0), vFlash);');
  };
  m.customProgramCacheKey = () => 'flashMat';
  return m;
}

export class InstGroup {
  constructor(scene, geo, mat, max, { flash = false, color = false, shadow = false, receive = false } = {}) {
    this.max = max;
    this.mesh = new THREE.InstancedMesh(geo, mat, max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = shadow;
    this.mesh.receiveShadow = receive;
    if (flash) {
      this.flash = new THREE.InstancedBufferAttribute(new Float32Array(max), 1);
      this.flash.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('instanceFlash', this.flash);
    }
    if (color) {
      for (let i = 0; i < max; i++) this.mesh.setColorAt(i, _c.setRGB(1, 1, 1));
      this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    }
    this.n = 0;
    this.mesh.count = 0;
    scene.add(this.mesh);
  }
  begin() { this.n = 0; }
  // yaw: Y축 회전, pitch: X축 기울기, roll: Z축
  push(x, y, z, yaw, pitch, roll, sx, sy, sz, flash, color) {
    if (this.n >= this.max) return;
    _p.set(x, y, z);
    _q.setFromEuler(_e.set(pitch, yaw, roll, 'YXZ'));
    _s.set(sx, sy, sz);
    _m.compose(_p, _q, _s);
    this.mesh.setMatrixAt(this.n, _m);
    if (this.flash) this.flash.array[this.n] = flash || 0;
    if (color) this.mesh.setColorAt(this.n, color);
    this.n++;
  }
  pushQ(x, y, z, q, sx, sy, sz, color) {
    if (this.n >= this.max) return;
    _p.set(x, y, z); _s.set(sx, sy, sz);
    _m.compose(_p, q, _s);
    this.mesh.setMatrixAt(this.n, _m);
    if (color) this.mesh.setColorAt(this.n, color);
    this.n++;
  }
  end() {
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.flash) this.flash.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

// 단순 파티클 풀. kind: 'spark'(가산, 속도 방향으로 늘어남) | 'debris'(조명, 회전·중력) | 'ring'(바닥 충격파)
export class Particles {
  constructor(scene, max, kind) {
    this.kind = kind;
    this.max = max;
    this.pool = [];
    for (let i = 0; i < max; i++) {
      this.pool.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, size: 1, r: 1, g: 1, b: 1, g2: 0, drag: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, grow: 0 });
    }
    this.cursor = 0;
    let geo, mat;
    if (kind === 'spark') {
      geo = new THREE.BoxGeometry(0.07, 0.07, 0.45);
      mat = new THREE.MeshBasicMaterial({ color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
    } else if (kind === 'debris') {
      geo = new THREE.BoxGeometry(0.16, 0.1, 0.2);
      mat = new THREE.MeshStandardMaterial({ color: 0x8a939e, roughness: 0.6, metalness: 0.4 });
    } else {
      geo = new THREE.RingGeometry(0.82, 1.0, 40, 1);
      geo.rotateX(-Math.PI / 2);
      mat = new THREE.MeshBasicMaterial({ color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, side: THREE.DoubleSide });
    }
    this.inst = new InstGroup(scene, geo, mat, max, { color: kind !== 'debris', shadow: kind === 'debris' });
    this.inst.mesh.renderOrder = kind === 'ring' ? 1 : 2;
  }
  spawn(x, y, z, vx, vy, vz, life, size, color, gravity = 0, drag = 2, grow = 0) {
    // 빈 칸을 찾고, 없으면 가장 오래된 것을 덮어씀
    let p = null;
    for (let k = 0; k < this.max; k++) {
      const c = this.pool[(this.cursor + k) % this.max];
      if (!c.on) { p = c; this.cursor = (this.cursor + k + 1) % this.max; break; }
    }
    if (!p) { p = this.pool[this.cursor]; this.cursor = (this.cursor + 1) % this.max; }
    p.on = true; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz;
    p.life = life; p.max = life; p.size = size; p.g2 = gravity; p.drag = drag; p.grow = grow;
    if (color) { p.r = color.r; p.g = color.g; p.b = color.b; }
    p.rx = Math.random() * 6; p.ry = Math.random() * 6; p.rz = Math.random() * 6;
    p.wx = (Math.random() - 0.5) * 18; p.wy = (Math.random() - 0.5) * 18; p.wz = (Math.random() - 0.5) * 18;
    return p;
  }
  clear() { for (const p of this.pool) p.on = false; }
  update(dt) {
    if (dt <= 0) return;
    for (const p of this.pool) {
      if (!p.on) continue;
      p.life -= dt;
      if (p.life <= 0) { p.on = false; continue; }
      const d = Math.exp(-p.drag * dt);
      p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.g2 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (this.kind === 'debris') {
        p.rx += p.wx * dt; p.ry += p.wy * dt; p.rz += p.wz * dt;
        if (p.y < 0.06) { p.y = 0.06; p.vy = Math.abs(p.vy) * 0.35; p.vx *= 0.6; p.vz *= 0.6; p.wx *= 0.5; p.wy *= 0.5; p.wz *= 0.5; }
      }
      if (this.kind === 'spark' && p.y < 0.03) { p.y = 0.03; p.vy = Math.abs(p.vy) * 0.3; }
      if (this.kind === 'ring') p.size += p.grow * dt;
    }
  }
  render() {
    const inst = this.inst;
    inst.begin();
    for (const p of this.pool) {
      if (!p.on) continue;
      const t = p.life / p.max;
      if (this.kind === 'spark') {
        const sp = Math.hypot(p.vx, p.vy, p.vz);
        if (sp > 0.001) _v.set(p.vx / sp, p.vy / sp, p.vz / sp); else _v.set(0, 1, 0);
        _q.setFromUnitVectors(Z, _v);
        const len = Math.min(3, 0.3 + sp * 0.06);
        const k = t * t;
        _c.setRGB(p.r * k, p.g * k, p.b * k);
        inst.pushQ(p.x, p.y, p.z, _q, p.size * (0.5 + t * 0.5), p.size * (0.5 + t * 0.5), p.size * len, _c);
      } else if (this.kind === 'debris') {
        const s = p.size * Math.min(1, t * 3);
        inst.push(p.x, p.y, p.z, p.ry, p.rx, p.rz, s, s, s, 0, null);
      } else {
        const k = t * t;
        _c.setRGB(p.r * k, p.g * k, p.b * k);
        inst.push(p.x, p.y, p.z, 0, 0, 0, p.size, 1, p.size, 0, _c);
      }
    }
    inst.end();
  }
}
