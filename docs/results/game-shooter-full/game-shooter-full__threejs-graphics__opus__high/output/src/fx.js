// 풀링된 인스턴스 기반 VFX 레이어.
// 모든 레이어는 고정 용량 버퍼를 미리 할당하고, 매 프레임 살아 있는 항목만 앞쪽에 촘촘히 채워 그린다(dense pack).
import * as THREE from 'three';

// ─────────────────────────────────────────────────────────────
// StreakLayer: 탄, 불꽃, 총구 섬광 공용. 머리(head)는 점, 꼬리는 화면 공간으로 늘린 캡슐.
// iPos = 머리 위치, iTrail = 머리→꼬리 벡터(월드 m), iCol = HDR rgb + 반폭(m)
// ─────────────────────────────────────────────────────────────
const streakVS = /* glsl */`
attribute vec3 iPos;
attribute vec3 iTrail;
attribute vec4 iCol;
varying vec3 vCol;
varying vec2 vQ;
varying float vL;
void main() {
  vec4 head = modelViewMatrix * vec4(iPos, 1.0);
  vec2 t = (modelViewMatrix * vec4(iTrail, 0.0)).xy;
  float w = max(iCol.a, 1e-4);
  float L = length(t);
  vec2 dir = L > 1e-5 ? -t / L : vec2(1.0, 0.0);
  vec2 perp = vec2(-dir.y, dir.x);
  float u = position.x + 0.5;
  float a = mix(-(L + w), w, u);
  float b = position.y * 2.0 * w;
  head.xy += dir * a + perp * b;
  gl_Position = projectionMatrix * head;
  vCol = iCol.rgb;
  vQ = vec2(a, b) / w;
  vL = L / w;
}`;

const streakFS = /* glsl */`
uniform float uGain;
varying vec3 vCol;
varying vec2 vQ;
varying float vL;
void main() {
  float a = vQ.x;
  float dx = a > 0.0 ? a : (a < -vL ? a + vL : 0.0);
  float d = length(vec2(dx, vQ.y));
  if (d >= 1.0) discard;
  float core = 1.0 - d; core *= core;
  float tail = vL > 0.001 ? clamp(1.0 + a / vL, 0.0, 1.0) : 1.0;
  float fade = mix(0.05, 1.0, tail * tail);
  float hot = (1.0 - smoothstep(0.0, 0.3, d)) * (0.35 + 0.65 * tail);
  float peak = max(max(vCol.r, vCol.g), vCol.b);
  vec3 c = (vCol * core + vec3(hot) * 0.3 * peak) * fade * uGain;
  gl_FragColor = vec4(c, 1.0);
}`;

function instancedQuad() {
  const base = new THREE.PlaneGeometry(1, 1);
  const g = new THREE.InstancedBufferGeometry();
  g.setIndex(base.index);
  g.setAttribute('position', base.getAttribute('position'));
  return g;
}

function dyn(arr, size) {
  const a = new THREE.InstancedBufferAttribute(arr, size);
  a.setUsage(THREE.DynamicDrawUsage);
  return a;
}

class PackedLayer {
  constructor(capacity, specs, material, renderOrder) {
    this.capacity = capacity;
    this.n = 0;
    this.geo = instancedQuad();
    this.attrs = {};
    for (const [name, size] of specs) {
      const a = dyn(new Float32Array(capacity * size), size);
      this.attrs[name] = a;
      this.geo.setAttribute(name, a);
    }
    this.geo.instanceCount = 0;
    this.material = material;
    this.mesh = new THREE.Mesh(this.geo, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = renderOrder;
    this.mesh.visible = false;
  }
  begin() { this.n = 0; }
  end() {
    this.geo.instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.n > 0) {
      for (const k in this.attrs) {
        const a = this.attrs[k];
        a.clearUpdateRanges();
        a.addUpdateRange(0, this.n * a.itemSize);
        a.needsUpdate = true;
      }
    }
  }
}

export class StreakLayer extends PackedLayer {
  constructor(capacity, renderOrder = 20) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uGain: { value: 1 } },
      vertexShader: streakVS, fragmentShader: streakFS,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    super(capacity, [['iPos', 3], ['iTrail', 3], ['iCol', 4]], mat, renderOrder);
    this.p = this.attrs.iPos.array; this.t = this.attrs.iTrail.array; this.c = this.attrs.iCol.array;
  }
  push(x, y, z, tx, ty, tz, r, g, b, w) {
    if (this.n >= this.capacity) return;
    const i = this.n++;
    const i3 = i * 3, i4 = i * 4;
    this.p[i3] = x; this.p[i3 + 1] = y; this.p[i3 + 2] = z;
    this.t[i3] = tx; this.t[i3 + 1] = ty; this.t[i3 + 2] = tz;
    this.c[i4] = r; this.c[i4 + 1] = g; this.c[i4 + 2] = b; this.c[i4 + 3] = w;
  }
}

// ─────────────────────────────────────────────────────────────
// LaneLayer: 수평 예고선(저격 조준선, 보스 돌진 경로).
// iA = 시작점 xyz + 길이, iB = 방향 xz + 폭 + 충전 진행도(0..1), iC = rgb + 세기
// ─────────────────────────────────────────────────────────────
const laneVS = /* glsl */`
attribute vec4 iA;
attribute vec4 iB;
attribute vec4 iC;
varying vec2 vUv;
varying vec4 vB;
varying vec4 vC;
varying float vLen;
void main() {
  vec2 d = iB.xy;
  vec2 r = vec2(d.y, -d.x);
  float u = position.x + 0.5;
  float v = position.y * 2.0;
  vec3 p = iA.xyz + vec3(d.x, 0.0, d.y) * (u * iA.w) + vec3(r.x, 0.0, r.y) * (v * iB.z * 0.5);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  vUv = vec2(u, v); vB = iB; vC = iC; vLen = iA.w;
}`;
const laneFS = /* glsl */`
uniform float uTime;
varying vec2 vUv;
varying vec4 vB;
varying vec4 vC;
varying float vLen;
void main() {
  float av = abs(vUv.y);
  float thin = step(vB.z, 1.0);
  float core = exp(-av * av * mix(9.0, 40.0, thin));
  float edge = smoothstep(0.80, 0.94, av) * (1.0 - smoothstep(0.94, 1.0, av));
  float prog = vB.w;
  float charged = step(vUv.x, prog);
  float lock = smoothstep(0.70, 0.71, prog);
  float flick = 0.7 + 0.3 * sin(uTime * 55.0);
  float chev = (1.0 - thin) * step(0.55, fract(vUv.x * vLen / 1.4 - uTime * 2.6)) * 0.3 * (1.0 - smoothstep(0.55, 0.95, av));
  float base = 0.10 + core * mix(0.25, 1.0, thin) + edge * (1.0 - thin) * 0.9 + chev;
  float I = base * mix(0.3, 1.0, charged) * (1.0 + lock * 1.6 * flick);
  float ends = (1.0 - smoothstep(0.97, 1.0, vUv.x)) * smoothstep(0.0, 0.015, vUv.x);
  gl_FragColor = vec4(vC.rgb * vC.a * I * ends, 1.0);
}`;

export class LaneLayer extends PackedLayer {
  constructor(capacity = 48) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: laneVS, fragmentShader: laneFS,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    super(capacity, [['iA', 4], ['iB', 4], ['iC', 4]], mat, 15);
    this.a = this.attrs.iA.array; this.b = this.attrs.iB.array; this.c = this.attrs.iC.array;
  }
  push(x, y, z, dx, dz, len, width, progress, r, g, b, intensity) {
    if (this.n >= this.capacity) return;
    const i4 = (this.n++) * 4;
    this.a[i4] = x; this.a[i4 + 1] = y; this.a[i4 + 2] = z; this.a[i4 + 3] = len;
    this.b[i4] = dx; this.b[i4 + 1] = dz; this.b[i4 + 2] = width; this.b[i4 + 3] = progress;
    this.c[i4] = r; this.c[i4 + 1] = g; this.c[i4 + 2] = b; this.c[i4 + 3] = intensity;
  }
}

// ─────────────────────────────────────────────────────────────
// RingLayer: 바닥 충격파·대시 링·보스 예고 링·디버그 반경.
// iP = 중심 xyz + 반지름, iC = rgb + 세기, iK = 링 두께 비율 + 내부 채움
// ─────────────────────────────────────────────────────────────
const ringVS = /* glsl */`
attribute vec4 iP;
attribute vec4 iC;
attribute vec2 iK;
varying vec2 vUv;
varying vec4 vC;
varying vec2 vK;
void main() {
  vec3 p = iP.xyz + vec3(position.x, 0.0, position.y) * 2.0 * iP.w;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  vUv = position.xy * 2.0; vC = iC; vK = iK;
}`;
const ringFS = /* glsl */`
varying vec2 vUv;
varying vec4 vC;
varying vec2 vK;
void main() {
  float d = length(vUv);
  if (d > 1.0) discard;
  float th = max(vK.x, 0.01);
  float e = abs(d - (1.0 - th)) / th;
  float ring = clamp(1.0 - e, 0.0, 1.0); ring *= ring;
  float fill = vK.y * (1.0 - d) * (1.0 - d);
  gl_FragColor = vec4(vC.rgb * vC.a * (ring + fill), 1.0);
}`;

export class RingLayer extends PackedLayer {
  constructor(capacity = 160) {
    const mat = new THREE.ShaderMaterial({
      vertexShader: ringVS, fragmentShader: ringFS,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    super(capacity, [['iP', 4], ['iC', 4], ['iK', 2]], mat, 12);
    this.pp = this.attrs.iP.array; this.cc = this.attrs.iC.array; this.kk = this.attrs.iK.array;
    this.live = []; this.free = [];
  }
  push(x, y, z, radius, r, g, b, intensity, thickness = 0.12, fill = 0) {
    if (this.n >= this.capacity) return;
    const i = this.n++;
    const i4 = i * 4, i2 = i * 2;
    this.pp[i4] = x; this.pp[i4 + 1] = y; this.pp[i4 + 2] = z; this.pp[i4 + 3] = radius;
    this.cc[i4] = r; this.cc[i4 + 1] = g; this.cc[i4 + 2] = b; this.cc[i4 + 3] = intensity;
    this.kk[i2] = thickness; this.kk[i2 + 1] = fill;
  }
  // 수명이 있는 확산 링
  spawn(x, y, z, r0, r1, life, color, intensity, thickness = 0.14, fill = 0) {
    if (this.live.length >= this.capacity - 40) return;
    const o = this.free.pop() || {};
    o.x = x; o.y = y; o.z = z; o.r0 = r0; o.r1 = r1; o.life = life; o.age = 0;
    o.cr = color.r; o.cg = color.g; o.cb = color.b; o.I = intensity; o.th = thickness; o.fill = fill;
    this.live.push(o);
  }
  update(dt) {
    const L = this.live;
    for (let i = L.length - 1; i >= 0; i--) {
      const o = L[i];
      o.age += dt;
      if (o.age >= o.life) { this.free.push(o); L[i] = L[L.length - 1]; L.pop(); }
    }
  }
  pushLive() {
    for (const o of this.live) {
      const t = o.age / o.life;
      const e = 1 - Math.pow(1 - t, 3);
      const k = (1 - t) * (1 - t);
      this.push(o.x, o.y, o.z, o.r0 + (o.r1 - o.r0) * e, o.cr, o.cg, o.cb, o.I * k, o.th, o.fill);
    }
  }
  clear() { while (this.live.length) this.free.push(this.live.pop()); }
}

// ─────────────────────────────────────────────────────────────
// SparkSystem: 분석적이 아닌 CPU 적분 불꽃(감쇠 + 중력 + 바닥 반사). 정규화 수명 곡선 사용.
// ─────────────────────────────────────────────────────────────
export class SparkSystem {
  constructor(capacity = 1400) {
    this.layer = new StreakLayer(capacity, 22);
    this.capacity = capacity;
    this.live = []; this.free = [];
  }
  emit(x, y, z, vx, vy, vz, life, w, color, intensity, drag = 3, grav = 9, stretch = 0.035) {
    if (this.live.length >= this.capacity) return;
    const p = this.free.pop() || {};
    p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz;
    p.life = life; p.age = 0; p.w = w; p.r = color.r; p.g = color.g; p.b = color.b; p.I = intensity;
    p.drag = drag; p.grav = grav; p.stretch = stretch;
    this.live.push(p);
  }
  update(dt) {
    const L = this.live;
    for (let i = L.length - 1; i >= 0; i--) {
      const p = L[i];
      p.age += dt;
      if (p.age >= p.life) { this.free.push(p); L[i] = L[L.length - 1]; L.pop(); continue; }
      const k = Math.exp(-p.drag * dt);
      p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < 0.04 && p.vy < 0) { p.y = 0.04; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; }
    }
  }
  render() {
    const Ly = this.layer;
    Ly.begin();
    for (const p of this.live) {
      const t = p.age / p.life;
      const fade = (1 - t) * (1 - t);
      const heat = Math.max(0, 1 - t * 3.5); // 초반에는 흰색 쪽으로
      const I = p.I * fade;
      const r = (p.r + heat * 0.8) * I, g = (p.g + heat * 0.7) * I, b = (p.b + heat * 0.6) * I;
      Ly.push(p.x, p.y, p.z, -p.vx * p.stretch, -p.vy * p.stretch, -p.vz * p.stretch, r, g, b, p.w * (1 - t * 0.6));
    }
    Ly.end();
  }
  clear() { while (this.live.length) this.free.push(this.live.pop()); }
}

// ─────────────────────────────────────────────────────────────
// 피격 섬광 머티리얼: 인스턴스 속성(aFlash) 또는 유니폼(uFlash)으로 확산색을 흰색으로 밀고 방출을 더한다.
// ─────────────────────────────────────────────────────────────
export function makeFlashMaterial(params, { mode = 'attr', flashColor = new THREE.Color(1, 1, 1), mix = 1, gain = 2.5 } = {}) {
  const mat = new THREE.MeshStandardMaterial(params);
  const uFlash = { value: 0 };
  mat.userData.flash = uFlash;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFlashColor = { value: flashColor };
    shader.uniforms.uFlashMix = { value: mix };
    shader.uniforms.uFlashGain = { value: gain };
    if (mode === 'uniform') shader.uniforms.uFlash = uFlash;
    const decl = mode === 'attr' ? 'attribute float aFlash;' : 'uniform float uFlash;';
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${decl}\nvarying float vFlash;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvFlash = ${mode === 'attr' ? 'aFlash' : 'uFlash'};`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFlash;\nuniform vec3 uFlashColor;\nuniform float uFlashMix;\nuniform float uFlashGain;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        diffuseColor.rgb = mix(diffuseColor.rgb, uFlashColor, clamp(vFlash, 0.0, 1.0) * uFlashMix);
        totalEmissiveRadiance += uFlashColor * vFlash * uFlashGain;`);
  };
  mat.customProgramCacheKey = () => 'flash-' + mode;
  return mat;
}

// ─────────────────────────────────────────────────────────────
// DebrisSystem: 조명을 받는 금속 파편. 달궈진 열(aFlash)이 식으며 회색으로 돌아온다.
// ─────────────────────────────────────────────────────────────
export class DebrisSystem {
  constructor(capacity = 420) {
    const geo = new THREE.TetrahedronGeometry(0.5, 0);
    const g2 = new THREE.BoxGeometry(0.7, 0.3, 0.5);
    this.capacity = capacity;
    this.heat = new Float32Array(capacity);
    const mat = makeFlashMaterial({ color: 0x5a6068, metalness: 0.6, roughness: 0.45, flatShading: true },
      { mode: 'attr', flashColor: new THREE.Color(1.0, 0.42, 0.12), mix: 0.5, gain: 3.5 });
    this.meshes = [geo, g2].map((gg) => {
      const geom = gg.index ? gg.toNonIndexed() : gg;
      const h = new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1);
      h.setUsage(THREE.DynamicDrawUsage);
      geom.setAttribute('aFlash', h);
      const m = new THREE.InstancedMesh(geom, mat, capacity);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.count = 0; m.frustumCulled = false; m.castShadow = true;
      return m;
    });
    this.live = []; this.free = [];
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler();
    this._p = new THREE.Vector3(); this._s = new THREE.Vector3();
  }
  emit(x, y, z, vx, vy, vz, size, life, rnd) {
    if (this.live.length >= this.capacity * 2 - 2) return;
    const d = this.free.pop() || {};
    d.x = x; d.y = y; d.z = z; d.vx = vx; d.vy = vy; d.vz = vz; d.size = size; d.life = life; d.age = 0;
    d.rx = rnd() * 6.28; d.ry = rnd() * 6.28; d.rz = rnd() * 6.28;
    d.wx = (rnd() - 0.5) * 20; d.wy = (rnd() - 0.5) * 20; d.wz = (rnd() - 0.5) * 20;
    d.kind = rnd() < 0.5 ? 0 : 1; d.rest = false;
    this.live.push(d);
  }
  update(dt) {
    const L = this.live;
    for (let i = L.length - 1; i >= 0; i--) {
      const d = L[i];
      d.age += dt;
      if (d.age >= d.life) { this.free.push(d); L[i] = L[L.length - 1]; L.pop(); continue; }
      if (d.rest) continue;
      d.vy -= 18 * dt;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      d.rx += d.wx * dt; d.ry += d.wy * dt; d.rz += d.wz * dt;
      const floor = d.size * 0.2;
      if (d.y < floor) {
        d.y = floor;
        if (Math.abs(d.vy) < 1.2) { d.rest = true; d.vy = 0; }
        d.vy = -d.vy * 0.4; d.vx *= 0.55; d.vz *= 0.55; d.wx *= 0.5; d.wy *= 0.5; d.wz *= 0.5;
      }
    }
  }
  render() {
    const [m0, m1] = this.meshes;
    let n0 = 0, n1 = 0;
    const h0 = m0.geometry.attributes.aFlash.array, h1 = m1.geometry.attributes.aFlash.array;
    for (const d of this.live) {
      const t = d.age / d.life;
      const s = d.size * (t > 0.75 ? (1 - t) / 0.25 : 1);
      this._p.set(d.x, d.y, d.z);
      this._e.set(d.rx, d.ry, d.rz);
      this._q.setFromEuler(this._e);
      this._s.setScalar(Math.max(s, 0.001));
      this._m.compose(this._p, this._q, this._s);
      const heat = Math.max(0, 1 - t * 2.2);
      if (d.kind === 0 && n0 < this.capacity) { m0.setMatrixAt(n0, this._m); h0[n0++] = heat; }
      else if (n1 < this.capacity) { m1.setMatrixAt(n1, this._m); h1[n1++] = heat; }
    }
    m0.count = n0; m1.count = n1;
    for (const m of this.meshes) {
      m.instanceMatrix.needsUpdate = true;
      m.geometry.attributes.aFlash.needsUpdate = true;
    }
  }
  clear() { while (this.live.length) this.free.push(this.live.pop()); }
}
