import * as THREE from 'three';
import { mulberry32 } from './rng.js';

// ---------------------------------------------------------------------------
// 효과 그래프: 이벤트(폭발/피격/스폰) → 고정 용량 풀의 인스턴스 속성 → 해석적 나이(age) 기반
// 셰이딩 → HDR 방출(블룸은 반응일 뿐, 모양은 기하/셰이더가 결정) → 링 버퍼 수명 관리.
// 버스트마다 메모리를 새로 할당하지 않는다.
// ---------------------------------------------------------------------------

const sparkVert = /* glsl */ `
attribute vec3 aStart;
attribute vec3 aVel;
attribute vec4 aMisc;   // x: 생성 시각, y: 수명, z: 굵기, w: 속도 감쇠율
attribute vec3 aColor;
uniform float uTime;
uniform vec3 uGravity;
varying vec3 vColor;
varying vec2 vUv;
varying float vFade;
void main() {
  float age = uTime - aMisc.x;
  float life = aMisc.y;
  if (age < 0.0 || age >= life) {
    gl_Position = vec4(0.0, 0.0, -2.0, 1.0);
    vFade = 0.0; vColor = vec3(0.0); vUv = vec2(0.0);
    return;
  }
  float k = max(aMisc.w, 0.001);
  float e = exp(-k * age);
  // 감쇠 속도를 해석적으로 적분한 위치 (프레임 간격과 무관)
  vec3 p = aStart + aVel * (1.0 - e) / k + 0.5 * uGravity * age * age;
  vec3 v = aVel * e + uGravity * age;
  if (p.y < 0.04) { p.y = 0.04; v.y = 0.0; v.xz *= 0.4; }
  float n = age / life;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec2 vv = (modelViewMatrix * vec4(v, 0.0)).xy;
  float sp = length(vv);
  vec2 dir = sp > 1e-3 ? vv / sp : vec2(1.0, 0.0);
  vec2 perp = vec2(-dir.y, dir.x);
  float w = aMisc.z * (1.0 - 0.75 * n);
  float len = w + min(sp * 0.04, 1.1);       // 속도 방향으로 늘어나는 불똥
  mv.xy += dir * position.x * len * 2.0 + perp * position.y * w * 2.0;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy * 2.0;
  float hot = 1.0 - smoothstep(0.0, 0.22, n); // 초반엔 백열, 이후 고유색으로 식는다
  vColor = mix(aColor, vec3(6.0, 5.2, 4.0), hot * 0.55);
  vFade = (1.0 - n) * (1.0 - n);
}`;

const sparkFrag = /* glsl */ `
uniform float uDebug;
varying vec3 vColor;
varying vec2 vUv;
varying float vFade;
void main() {
  float r = length(vUv);
  float a = (1.0 - smoothstep(0.15, 1.0, r)) * vFade;
  if (a <= 0.002) discard;
  vec3 c = vColor * a;
  if (uDebug > 0.5) c = vec3(0.05, 0.02, 0.0); // 오버드로 확인 모드: 겹칠수록 밝아짐
  gl_FragColor = vec4(c, 1.0);
}`;

export class SparkPool {
  constructor(scene, capacity, seed = 99) {
    this.cap = capacity;
    this.rand = mulberry32(seed);
    const base = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = base.index;
    geo.setAttribute('position', base.attributes.position);
    this.start = new Float32Array(capacity * 3);
    this.vel = new Float32Array(capacity * 3);
    this.misc = new Float32Array(capacity * 4);
    this.col = new Float32Array(capacity * 3);
    for (let i = 0; i < capacity; i++) { this.misc[i * 4] = -1e4; this.misc[i * 4 + 1] = 0.001; this.misc[i * 4 + 3] = 1; }
    const mk = (arr, n) => new THREE.InstancedBufferAttribute(arr, n).setUsage(THREE.DynamicDrawUsage);
    this.attrs = [mk(this.start, 3), mk(this.vel, 3), mk(this.misc, 4), mk(this.col, 3)];
    geo.setAttribute('aStart', this.attrs[0]);
    geo.setAttribute('aVel', this.attrs[1]);
    geo.setAttribute('aMisc', this.attrs[2]);
    geo.setAttribute('aColor', this.attrs[3]);
    geo.instanceCount = capacity;
    this.uniforms = { uTime: { value: 0 }, uGravity: { value: new THREE.Vector3(0, -16, 0) }, uDebug: { value: 0 } };
    this.material = new THREE.ShaderMaterial({
      vertexShader: sparkVert, fragmentShader: sparkFrag, uniforms: this.uniforms,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(geo, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 10;
    scene.add(this.mesh);
    this.head = 0;
    this.time = 0;
    this.lo = Infinity; this.hi = -1; this.wrapped = false;
    this.emittedTotal = 0;
  }

  emit(x, y, z, vx, vy, vz, life, size, drag, r, g, b) {
    const i = this.head;
    this.head = (i + 1) % this.cap;
    if (this.head === 0) this.wrapped = true;
    const i3 = i * 3, i4 = i * 4;
    this.start[i3] = x; this.start[i3 + 1] = y; this.start[i3 + 2] = z;
    this.vel[i3] = vx; this.vel[i3 + 1] = vy; this.vel[i3 + 2] = vz;
    this.misc[i4] = this.time; this.misc[i4 + 1] = life; this.misc[i4 + 2] = size; this.misc[i4 + 3] = drag;
    this.col[i3] = r; this.col[i3 + 1] = g; this.col[i3 + 2] = b;
    if (i < this.lo) this.lo = i;
    if (i > this.hi) this.hi = i;
    this.emittedTotal++;
  }

  // 방향(dir)이 있으면 그 방향을 축으로 퍼지는 원뿔, 없으면 위로 치우친 반구.
  burst(x, y, z, n, o = {}) {
    const R = this.rand;
    const sp = o.speed || [4, 10], lf = o.life || [0.3, 0.8], sz = o.size || [0.06, 0.12];
    const col = o.color || [4, 1.5, 0.35], jit = o.jitter ?? 0.25, drag = o.drag ?? 3, up = o.up ?? 0.5;
    const spread = o.spread ?? 0.6;
    for (let k = 0; k < n; k++) {
      let dx = R() * 2 - 1, dy = R() * 2 - 1, dz = R() * 2 - 1;
      const l = Math.hypot(dx, dy, dz) || 1;
      dx /= l; dy /= l; dz /= l;
      if (o.dir) {
        dx = o.dir[0] + dx * spread; dy = o.dir[1] + dy * spread; dz = o.dir[2] + dz * spread;
        const m = Math.hypot(dx, dy, dz) || 1; dx /= m; dy /= m; dz /= m;
      } else {
        dy = Math.abs(dy) * up + (1 - up) * dy;
      }
      const s = sp[0] + (sp[1] - sp[0]) * R();
      const j = 1 - jit + R() * jit * 2;
      this.emit(x, y, z, dx * s, dy * s, dz * s,
        lf[0] + (lf[1] - lf[0]) * R(), sz[0] + (sz[1] - sz[0]) * R(), drag,
        col[0] * j, col[1] * j, col[2] * j);
    }
  }

  liveEstimate() {
    let n = 0;
    for (let i = 0; i < this.cap; i++) if (this.time - this.misc[i * 4] < this.misc[i * 4 + 1]) n++;
    return n;
  }

  update(time) {
    this.time = time;
    this.uniforms.uTime.value = time;
    if (this.hi >= 0) {
      for (const a of this.attrs) {
        a.clearUpdateRanges();
        if (this.wrapped) a.addUpdateRange(0, this.cap * a.itemSize);
        else a.addUpdateRange(this.lo * a.itemSize, (this.hi - this.lo + 1) * a.itemSize);
        a.needsUpdate = true;
      }
      this.lo = Infinity; this.hi = -1; this.wrapped = false;
    }
  }
}

// --- 바닥 충격파 링 ------------------------------------------------------------
const ringVert = /* glsl */ `
attribute vec3 aCenter;
attribute vec4 aMisc;  // x: 시각, y: 수명, z: 최대 반경, w: 링 두께(정규화)
attribute vec3 aColor;
uniform float uTime;
varying vec2 vLocal;
varying vec3 vColor;
varying float vN;
varying float vW;
void main() {
  float age = uTime - aMisc.x;
  float n = age / aMisc.y;
  if (n < 0.0 || n >= 1.0) { gl_Position = vec4(0.0, 0.0, -2.0, 1.0); vN = 1.0; return; }
  float r = aMisc.z * (1.0 - pow(1.0 - n, 3.0)) + 0.05;
  vec3 p = aCenter + vec3(position.x, 0.0, position.y) * r * 2.3;
  vLocal = position.xy * 2.3;
  vColor = aColor; vN = n; vW = aMisc.w;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const ringFrag = /* glsl */ `
varying vec2 vLocal;
varying vec3 vColor;
varying float vN;
varying float vW;
void main() {
  if (vN >= 1.0) discard;
  float d = length(vLocal);
  float band = exp(-pow((d - 1.0) / vW, 2.0));
  float fill = (1.0 - smoothstep(0.0, 1.0, d)) * 0.22 * (1.0 - vN);
  float a = (band + fill) * pow(1.0 - vN, 1.6);
  if (a < 0.003) discard;
  gl_FragColor = vec4(vColor * a, 1.0);
}`;

export class RingPool {
  constructor(scene, capacity) {
    this.cap = capacity;
    const base = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = base.index;
    geo.setAttribute('position', base.attributes.position);
    this.center = new Float32Array(capacity * 3);
    this.misc = new Float32Array(capacity * 4);
    this.col = new Float32Array(capacity * 3);
    for (let i = 0; i < capacity; i++) { this.misc[i * 4] = -1e4; this.misc[i * 4 + 1] = 0.01; this.misc[i * 4 + 3] = 0.1; }
    const mk = (arr, n) => new THREE.InstancedBufferAttribute(arr, n).setUsage(THREE.DynamicDrawUsage);
    this.attrs = [mk(this.center, 3), mk(this.misc, 4), mk(this.col, 3)];
    geo.setAttribute('aCenter', this.attrs[0]);
    geo.setAttribute('aMisc', this.attrs[1]);
    geo.setAttribute('aColor', this.attrs[2]);
    geo.instanceCount = capacity;
    this.uniforms = { uTime: { value: 0 } };
    const mat = new THREE.ShaderMaterial({
      vertexShader: ringVert, fragmentShader: ringFrag, uniforms: this.uniforms,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 9;
    scene.add(this.mesh);
    this.head = 0; this.time = 0; this.dirty = false;
  }
  ring(x, y, z, maxR, life, width, color) {
    const i = this.head;
    this.head = (i + 1) % this.cap;
    this.center.set([x, y, z], i * 3);
    this.misc.set([this.time, life, maxR, width], i * 4);
    this.col.set(color, i * 3);
    this.dirty = true;
  }
  update(time) {
    this.time = time;
    this.uniforms.uTime.value = time;
    if (this.dirty) { for (const a of this.attrs) a.needsUpdate = true; this.dirty = false; }
  }
}

// --- 파편 (CPU 물리, 고정 풀) -----------------------------------------------------
export class DebrisPool {
  constructor(scene, capacity, isHole, sparks) {
    this.cap = capacity;
    this.isHole = isHole;
    this.sparks = sparks;
    this.items = [];
    for (let i = 0; i < capacity; i++) this.items.push({ alive: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ax: 1, ay: 0, az: 0, ang: 0, w: 0, s: 1, sy: 1, life: 0, age: 0, fell: false });
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.7, roughness: 0.45 });
    this.mesh = new THREE.InstancedMesh(geo, mat, capacity);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    const c = new THREE.Color(1, 1, 1);
    for (let i = 0; i < capacity; i++) this.mesh.setColorAt(i, c);
    this.mesh.count = 0;
    scene.add(this.mesh);
    this.head = 0;
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(); this._a = new THREE.Vector3(); this._c = new THREE.Color();
    this.rand = mulberry32(77);
  }
  spawn(x, y, z, vx, vy, vz, size, color) {
    const it = this.items[this.head];
    const idx = this.head;
    this.head = (this.head + 1) % this.cap;
    const R = this.rand;
    Object.assign(it, { alive: true, x, y, z, vx, vy, vz, ang: R() * 6, w: 6 + R() * 14, s: size, sy: size * (0.3 + R() * 0.5), life: 2.2 + R() * 1.8, age: 0, fell: false });
    const a = this._a.set(R() - 0.5, R() - 0.5, R() - 0.5).normalize();
    it.ax = a.x; it.ay = a.y; it.az = a.z;
    this.mesh.setColorAt(idx, this._c.setRGB(color[0], color[1], color[2]));
    this.mesh.instanceColor.needsUpdate = true;
  }
  clear() { for (const it of this.items) it.alive = false; }
  update(dt) {
    let maxIdx = -1;
    const m = this._m;
    for (let i = 0; i < this.cap; i++) {
      const it = this.items[i];
      if (!it.alive) { m.makeScale(0, 0, 0); this.mesh.setMatrixAt(i, m); continue; }
      it.age += dt;
      if (it.age > it.life || it.y < -40) { it.alive = false; m.makeScale(0, 0, 0); this.mesh.setMatrixAt(i, m); continue; }
      maxIdx = i;
      it.vy -= 20 * dt;
      it.x += it.vx * dt; it.y += it.vy * dt; it.z += it.vz * dt;
      const floor = it.sy * 0.5;
      if (!it.fell && it.y < floor) {
        if (this.isHole(it.x, it.z)) { it.fell = true; }  // 갑판 구멍 위라면 우주로 떨어진다
        else {
          it.y = floor;
          if (it.vy < -1.5) { it.vy = -it.vy * 0.35; it.w *= 0.6; } else { it.vy = 0; it.w *= 0.9; }
          it.vx *= 0.8; it.vz *= 0.8;
        }
      }
      it.ang += it.w * dt;
      if (it.age < 0.6 && this.rand() < 0.35) {
        this.sparks.emit(it.x, it.y, it.z, it.vx * 0.1, 0.6, it.vz * 0.1, 0.35, 0.05, 2, 3.5, 1.0, 0.25);
      }
      const shrink = Math.min(1, (it.life - it.age) / 0.6);
      this._q.setFromAxisAngle(this._a.set(it.ax, it.ay, it.az), it.ang);
      m.compose(this._p.set(it.x, it.y, it.z), this._q, this._s.set(it.s * shrink, it.sy * shrink, it.s * 0.8 * shrink));
      this.mesh.setMatrixAt(i, m);
    }
    this.mesh.count = maxIdx + 1;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

// --- 그을음 자국 (잔류물). 곱셈 블렌딩, 가장 오래된 자국부터 덮어쓴다 ------------------
export class ScorchPool {
  constructor(scene, capacity) {
    const S = 128;
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, S, S);
    const R = mulberry32(5);
    for (let i = 0; i < 14; i++) {
      const x = S / 2 + (R() - 0.5) * S * 0.35, y = S / 2 + (R() - 0.5) * S * 0.35, rad = S * (0.12 + R() * 0.22);
      const grd = g.createRadialGradient(x, y, 0, x, y, rad);
      grd.addColorStop(0, 'rgba(24,18,14,0.16)');
      grd.addColorStop(1, 'rgba(20,16,14,0)');
      g.fillStyle = grd;
      g.fillRect(0, 0, S, S);
    }
    // 가장자리는 반드시 흰색(=곱셈 시 영향 없음)
    const edge = g.createRadialGradient(S / 2, S / 2, S * 0.36, S / 2, S / 2, S * 0.5);
    edge.addColorStop(0, 'rgba(255,255,255,0)');
    edge.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = edge;
    g.fillRect(0, 0, S, S);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({
      map: tex, transparent: true, premultipliedAlpha: true, blending: THREE.MultiplyBlending,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);
    this.mesh = new THREE.InstancedMesh(geo, mat, capacity);
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    scene.add(this.mesh);
    this.cap = capacity;
    this.head = 0;
    this.n = 0;
    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._v = new THREE.Vector3();
    this._s = new THREE.Vector3();
    this._up = new THREE.Vector3(0, 1, 0);
  }
  add(x, z, size, rot) {
    this._q.setFromAxisAngle(this._up, rot);
    this._m.compose(this._v.set(x, 0.012, z), this._q, this._s.set(size, 1, size));
    this.mesh.setMatrixAt(this.head, this._m);
    this.head = (this.head + 1) % this.cap;
    this.n = Math.min(this.cap, this.n + 1);
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  clear() { this.n = 0; this.head = 0; this.mesh.count = 0; }
}

// --- 폭발 섬광 조명 (고정 개수; 조명 수가 바뀌면 셰이더가 재컴파일되므로 개수는 고정) --------
export class FlashLights {
  constructor(scene, n) {
    this.lights = [];
    for (let i = 0; i < n; i++) {
      const l = new THREE.PointLight(0xff8a3a, 0, 14, 2);
      l.position.set(0, -50, 0);
      scene.add(l);
      this.lights.push({ l, t0: -1e4, peak: 0 });
    }
    this.time = 0;
  }
  flash(x, y, z, peak, color = 0xff8a3a) {
    let best = this.lights[0];
    for (const it of this.lights) if (it.t0 < best.t0) best = it;
    best.t0 = this.time; best.peak = peak;
    best.l.color.set(color);
    best.l.position.set(x, y, z);
  }
  update(time) {
    this.time = time;
    for (const it of this.lights) {
      const age = time - it.t0;
      it.l.intensity = age < 0 ? 0 : it.peak * Math.exp(-age * 9);
    }
  }
}
