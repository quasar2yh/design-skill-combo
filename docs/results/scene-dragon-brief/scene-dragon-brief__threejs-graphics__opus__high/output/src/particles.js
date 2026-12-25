// Deterministic particle FX: snow shaken off the dragon, breath vapour, launch
// downdraft dust and rock chips (fixed-step sim, re-simulated on scrub), plus
// analytic diamond-dust glints. Rendered as depth-tested soft sprites into an
// effect buffer that is composited after the cloud sea.
import * as THREE from 'three';
import { makeRng } from './noise.js';
import { TL } from './dragon.js';

const DT = 1 / 60;
const CAP = 5000;

const VERT = /* glsl */ `
attribute float aSize; attribute float aAlpha; attribute float aKind;
uniform float uScale;
varying float vAlpha; varying float vKind; varying float vViewZ; varying vec3 vWP;
void main(){
  vec4 mv = viewMatrix * vec4(position, 1.0);
  vViewZ = -mv.z; vAlpha = aAlpha; vKind = aKind; vWP = position;
  gl_Position = projectionMatrix * mv;
  float px = aKind > 3.5 ? aSize : aSize * uScale / max(0.05, -mv.z);
  gl_PointSize = clamp(px, 1.0, 512.0);
}`;
const FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tDepth; uniform vec2 uRes; uniform float uNear, uFar;
uniform vec3 uSunDir, uSunE, uAmb;
varying float vAlpha; varying float vKind; varying float vViewZ; varying vec3 vWP;
float hg(float c, float g){ float g2 = g*g; return (1.0-g2)/(12.566*pow(1.0+g2-2.0*g*c,1.5)); }
void main(){
  vec2 pc = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(pc, pc);
  if (r2 > 1.0) discard;
  float d = texture2D(tDepth, gl_FragCoord.xy / uRes).r;
  float sceneZ = -perspectiveDepthToViewZ(d, uNear, uFar);
  float soft = clamp((sceneZ - vViewZ) / (vKind > 2.5 && vKind < 3.5 ? 0.05 : 0.8), 0.0, 1.0);
  if (soft <= 0.0) discard;
  vec3 V = normalize(vWP - cameraPosition);
  float mu = dot(V, uSunDir);
  vec3 col; float a;
  if (vKind < 0.5) {            // snow powder
    a = (1.0 - r2) * (1.0 - r2) * vAlpha;
    col = 0.9 * (uSunE * (0.25 * hg(mu, 0.0) + 0.8 * hg(mu, 0.6)) + uAmb * 2.0);
  } else if (vKind < 1.5) {     // breath vapour
    a = pow(1.0 - r2, 1.5) * vAlpha;
    col = 0.85 * (uSunE * (0.3 * hg(mu, 0.0) + 0.4 * hg(mu, 0.5)) + uAmb);
  } else if (vKind < 2.5) {     // downdraft dust
    a = pow(1.0 - r2, 1.8) * vAlpha;
    col = 0.75 * (uSunE * (0.3 * hg(mu, 0.0) + 0.3 * hg(mu, 0.5)) + uAmb);
  } else if (vKind < 3.5) {     // rock chips
    a = step(r2, 0.6) * vAlpha;
    col = vec3(0.05, 0.045, 0.04) * (uSunE * 0.25 + uAmb);
  } else {                       // diamond dust glints
    a = (1.0 - r2) * vAlpha;
    col = (uSunE * 0.8 * (0.2 + hg(mu, 0.6) * 2.0) + uAmb * 0.3);
  }
  a *= soft;
  col = min(col, vec3(14.0));
  gl_FragColor = vec4(col * a, a);
}`;

export class Particles {
  constructor(shared, seed) {
    this.seed = seed;
    this.pos = new Float32Array(CAP * 3);
    this.vel = new Float32Array(CAP * 3);
    this.age = new Float32Array(CAP);
    this.life = new Float32Array(CAP);
    this.s0 = new Float32Array(CAP);
    this.s1 = new Float32Array(CAP);
    this.kind = new Float32Array(CAP);
    this.drag = new Float32Array(CAP);
    this.grav = new Float32Array(CAP);
    this.a0 = new Float32Array(CAP);
    this.n = 0;
    const g = new THREE.BufferGeometry();
    this.gPos = new THREE.BufferAttribute(new Float32Array(CAP * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.gSize = new THREE.BufferAttribute(new Float32Array(CAP), 1).setUsage(THREE.DynamicDrawUsage);
    this.gAlpha = new THREE.BufferAttribute(new Float32Array(CAP), 1).setUsage(THREE.DynamicDrawUsage);
    this.gKind = new THREE.BufferAttribute(new Float32Array(CAP), 1).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.gPos); g.setAttribute('aSize', this.gSize); g.setAttribute('aAlpha', this.gAlpha); g.setAttribute('aKind', this.gKind);
    this.uniforms = {
      tDepth: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uNear: { value: 0.5 }, uFar: { value: 60000 },
      uSunDir: shared.uSunDir, uSunE: shared.uSunE, uAmb: shared.uAmb, uScale: { value: 500 },
    };
    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    this.points = new THREE.Points(g, this.material);
    this.points.frustumCulled = false;
    this.geometry = g;
    // diamond dust (analytic)
    const ND = 300, rng = makeRng(seed + 999);
    this.dust = [];
    for (let i = 0; i < ND; i++) this.dust.push([(rng() - 0.5) * 160, rng() * 70 - 8, (rng() - 0.5) * 160, rng() * 6.28, 0.5 + rng() * 2.5, 1.2 + rng() * 2.2]);
    this.simT = -1;
    this.rng = makeRng(seed);
  }

  reset() { this.n = 0; this.simT = 0; this.rng = makeRng(this.seed); }

  emit(p, v, life, s0, s1, kind, drag, grav, a0) {
    if (this.n >= CAP) return;
    const i = this.n++;
    this.pos.set([p.x, p.y, p.z], i * 3); this.vel.set([v.x, v.y, v.z], i * 3);
    this.age[i] = 0; this.life[i] = life; this.s0[i] = s0; this.s1[i] = s1; this.kind[i] = kind; this.drag[i] = drag; this.grav[i] = grav; this.a0[i] = a0;
  }

  _emitters(t, dragon) {
    const R = this.rng;
    const inSnow = t >= TL.snow[0] - 0.1 && t <= TL.snow[1] + 0.3;
    const breathOn = t > 0.5 && t < 10.2;
    const breathPh = (t / 4.2) % 1; // exhale when breath sin falls
    const exhale = breathOn && breathPh > 0.3 && breathPh < 0.55;
    const launch = t >= 15.4 && t <= 16.3;
    if (!inSnow && !exhale && !launch) return;
    const sk = dragon.evalSkeleton(t);
    const M = dragon.root.matrixWorld;
    const tmp = new THREE.Vector3(), v = new THREE.Vector3(), up = new THREE.Vector3();
    if (inSnow) {
      const sk2 = dragon.evalSkeleton(t + DT);
      const k = Math.round(4 * Math.sin(Math.PI * Math.min(1, (t - TL.snow[0] + 0.1) / (TL.snow[1] - TL.snow[0] + 0.4))));
      for (let e = 0; e < k; e++) {
        const j = 3 + Math.floor(R() * 25);
        up.set(0, 1, 0).applyQuaternion(sk.Q[j]);
        const rt = new THREE.Vector3(1, 0, 0).applyQuaternion(sk.Q[j]);
        tmp.copy(sk.P[j]).addScaledVector(up, sk.R[j] * (0.75 + 0.25 * R())).addScaledVector(rt, (R() - 0.5) * sk.R[j] * 1.4);
        v.copy(sk2.P[j]).sub(sk.P[j]).multiplyScalar(1 / DT);
        tmp.applyMatrix4(M);
        v.transformDirection(M).multiplyScalar(sk2.P[j].distanceTo(sk.P[j]) / DT * 1.2);
        v.x += (R() - 0.5) * 2.4; v.y += 0.6 + R() * 2.2; v.z += (R() - 0.5) * 2.4;
        this.emit(tmp, v, 1.6 + R() * 1.4, 0.14 + R() * 0.2, 0.6 + R() * 0.8, 0, 1.4, -2.2, 0.11);
      }
    }
    if (exhale) {
      const head = dragon.head;
      const nos = new THREE.Vector3(0, -0.02, 2.95 - 0.35);
      const q = sk.headQ;
      for (let s = -1; s <= 1; s += 2) {
        if (R() > 0.8) continue;
        tmp.set(s * 0.22, 0.0, 3.4).applyQuaternion(q).add(sk.headP).applyMatrix4(M);
        v.set(s * 0.25, -0.15, 1.0).applyQuaternion(q).transformDirection(M).multiplyScalar(1.6 + R() * 0.8);
        v.x += (R() - 0.5) * 0.3; v.y += (R() - 0.5) * 0.3 + 0.15; v.z += (R() - 0.5) * 0.3;
        this.emit(tmp, v, 1.3 + R() * 0.7, 0.06, 0.55 + R() * 0.35, 1, 1.8, 0.25, 0.1);
      }
      void head; void nos;
    }
    if (launch) {
      const f = 1 - (t - 15.4) / 0.9;
      const center = new THREE.Vector3(sk.P[19].x, 0, sk.P[19].z).applyMatrix4(M);
      const k = Math.round(18 * f);
      for (let e = 0; e < k; e++) {
        const a = R() * Math.PI * 2, r = 3 + R() * 6;
        tmp.set(center.x + Math.cos(a) * r, center.y + 0.3 + R() * 0.8, center.z + Math.sin(a) * r);
        const sp = 7 + R() * 10;
        v.set(Math.cos(a) * sp, 0.6 + R() * 1.8, Math.sin(a) * sp);
        this.emit(tmp, v, 2.0 + R() * 1.2, 0.8 + R() * 0.6, 3.0 + R() * 2.0, 2, 1.3, -0.4, 0.16);
      }
      if (t < 15.7) {
        for (let e = 0; e < 6; e++) {
          const a = R() * Math.PI * 2, r = 1 + R() * 3;
          tmp.set(center.x + Math.cos(a) * r, center.y + 0.3, center.z + Math.sin(a) * r);
          v.set(Math.cos(a) * (2 + R() * 5), 3 + R() * 6, Math.sin(a) * (2 + R() * 5));
          this.emit(tmp, v, 2.5, 0.12 + R() * 0.12, 0.12, 3, 0.15, -9.8, 1);
        }
      }
    }
  }

  simulateTo(t, dragon) {
    if (t < this.simT - 1e-6 || this.simT < 0) this.reset();
    while (this.simT + DT <= t + 1e-9) {
      this.simT += DT;
      this._emitters(this.simT, dragon);
      let w = 0;
      for (let i = 0; i < this.n; i++) {
        this.age[i] += DT;
        if (this.age[i] >= this.life[i]) continue;
        const d = Math.exp(-this.drag[i] * DT);
        const o = i * 3;
        this.vel[o] = this.vel[o] * d + 0.9 * DT * (1 - d) / DT * 0.0 + 1.2 * DT * 0.6;
        this.vel[o + 1] = this.vel[o + 1] * d + this.grav[i] * DT;
        this.vel[o + 2] = this.vel[o + 2] * d + 0.4 * DT * 0.6;
        this.pos[o] += this.vel[o] * DT; this.pos[o + 1] += this.vel[o + 1] * DT; this.pos[o + 2] += this.vel[o + 2] * DT;
        if (w !== i) {
          this.pos.copyWithin(w * 3, o, o + 3); this.vel.copyWithin(w * 3, o, o + 3);
          this.age[w] = this.age[i]; this.life[w] = this.life[i]; this.s0[w] = this.s0[i]; this.s1[w] = this.s1[i];
          this.kind[w] = this.kind[i]; this.drag[w] = this.drag[i]; this.grav[w] = this.grav[i]; this.a0[w] = this.a0[i];
        }
        w++;
      }
      this.n = w;
    }
  }

  updateBuffers(t, sunUp) {
    const P = this.gPos.array, S = this.gSize.array, A = this.gAlpha.array, K = this.gKind.array;
    let c = 0;
    for (let i = 0; i < this.n; i++) {
      const x = this.age[i] / this.life[i];
      P[c * 3] = this.pos[i * 3]; P[c * 3 + 1] = this.pos[i * 3 + 1]; P[c * 3 + 2] = this.pos[i * 3 + 2];
      S[c] = this.s0[i] + (this.s1[i] - this.s0[i]) * Math.sqrt(x);
      A[c] = this.a0[i] * Math.min(1, x * 8) * (1 - x) * (1 - x);
      K[c] = this.kind[i];
      c++;
    }
    for (const d of this.dust) {
      if (c >= CAP) break;
      const ph = d[3] + t * d[4];
      P[c * 3] = d[0] + Math.sin(ph * 0.3) * 2 + t * 0.6; P[c * 3 + 1] = 222 + d[1] + Math.sin(ph * 0.21) * 1.5; P[c * 3 + 2] = d[2] + Math.cos(ph * 0.27) * 2;
      S[c] = d[5];
      A[c] = Math.pow(0.5 + 0.5 * Math.sin(ph * 2.0), 14) * sunUp;
      K[c] = 4;
      c++;
    }
    this.geometry.setDrawRange(0, c);
    this.gPos.needsUpdate = this.gSize.needsUpdate = this.gAlpha.needsUpdate = this.gKind.needsUpdate = true;
  }
}
