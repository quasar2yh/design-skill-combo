// 입자: 몸에서 떨어지는 눈, 입김, 도약의 눈보라, 능선의 날린 눈, 공중의 얼음 가루.
// 모든 입자는 태어난 시각과 초기 상태만 갖고, 위치는 셰이더가 시간 t 로 바로 계산한다.
import { BufferAttribute, CustomBlending, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, Scene, ShaderMaterial, Vector3 } from 'three';
import { U, GLSL_BASE } from './common.js';
import { LAUNCH, SHED, ground } from '../dragon/acting.js';
import { BONE } from '../dragon/skeleton.js';
import { clamp, mix, rng, smooth } from '../util.js';

const GLITTER = 0, CHUNK = 1, POWDER = 2, BREATH = 3, BLAST = 4, DRIFT = 5;

const VERT = GLSL_BASE + /* glsl */`
attribute vec4 iA, iB, iC; attribute float iG;
uniform vec3 uRayR, uRayU, uRayF; uniform vec2 uSunLine; uniform float uNearZ, uFocus, uAperture, uPxH, uGlitter; uniform mat4 uShadowMat;
varying vec2 vQ; varying vec4 vCol; varying vec3 vSun, vS; varying float vZ, vKind, vSeed;
float hg(float c, float g) { float g2 = g * g; return (1.0 - g2) / pow(1.0 + g2 - 2.0 * g * c, 1.5); }
void main() {
  float kind = iC.w, seed = iC.z, life = iB.w, age = uTime - iA.w, size = iC.x, alpha = 1.0; vec3 p = iA.xyz;
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vQ = position.xy; vKind = kind; vSeed = seed; vZ = 0.0; vCol = vec4(0.0); vSun = vS = vec3(0.0);
  if (kind < 0.5) { // 얼음 가루: 카메라를 따라다니는 상자 안에서 바람에 흐른다
    vec3 L = vec3(26.0, 15.0, 26.0), w = vec3(1.7, -0.35, 1.0) * uTime + 0.5 * vec3(sin(uTime * 0.7 + seed * 40.0), sin(uTime * 0.9 + seed * 70.0), cos(uTime * 0.6 + seed * 55.0));
    vec3 c = uCam + normalize(uRayF) * 12.0; p = c + (fract((iA.xyz * L + w - c) / L) - 0.5) * L; float d = distance(p, uCam); alpha = smoothstep(0.8, 3.0, d) * (1.0 - smoothstep(12.0, 19.0, d));
    alpha *= pow(abs(sin(uTime * (1.3 + 2.4 * fract(seed * 7.0)) + seed * 90.0)), 10.0) * uGlitter;
  } else {
    if (kind > 4.5) age = mod(uTime + seed * life, life); // 능선의 날린 눈은 끊임없이 이어진다
    if (age < 0.0 || age > life) return;
    float k = kind < 1.5 ? 0.35 : kind < 2.5 ? 2.0 : kind < 3.5 ? 1.7 : kind < 4.5 ? 1.5 : 0.6;
    vec3 inf = kind < 1.5 ? vec3(0.6, -27.0, 0.3) : kind < 2.5 ? vec3(1.9, -1.25, 1.0) : kind < 3.5 ? vec3(1.1, 0.45, 0.6) : kind < 4.5 ? vec3(1.8, -0.9, 1.2) : vec3(7.5, 0.1, 2.6);
    float ex = (1.0 - exp(-k * age)) / k, f = age / life; p += (iB.xyz - inf) * ex + inf * age;
    if (kind > 1.5) { float tb = min(age, 1.6) * (kind > 4.5 ? 0.35 : 0.22); p += tb * vec3(sin(p.z * 0.9 + uTime * 1.1 + seed * 50.0), 0.7 * sin(p.x * 0.8 + uTime * 0.9 + seed * 31.0), cos(p.x * 0.7 + uTime * 0.8 + seed * 77.0)); }
    float gy = iG + size * 0.25; if (p.y < gy && kind < 4.5) { if (kind < 1.5) alpha *= 1.0 - smoothstep(0.0, 1.2, gy - p.y); p.y = gy; }
    size = mix(iC.x, iC.y, kind < 1.5 ? f : 1.0 - exp(-3.0 * f)); alpha *= kind < 1.5 ? 1.0 - smoothstep(0.75, 1.0, f) : smoothstep(0.0, 0.07, f) * pow(1.0 - f, 1.5);
  }
  vec3 V = p - uCam; float dist = length(V), z = dot(V, normalize(uRayF)); if (z < uNearZ * 1.5 || alpha < 0.002) return; V /= dist;
  // 너무 작으면 화소 크기로 키우고 그만큼 옅게, 초점이 나가면 번지게
  float th = length(uRayU), px = size / (z * th) * uPxH * 0.5, coc = abs(z - uFocus) / z * uAperture, want = max(px, 0.8) + coc; if (kind > 0.5 && kind < 1.5) alpha *= min(px * px / 0.6, 1.0); else if (kind < 0.5) alpha *= min(px * px * 1.6, 1.0);
  size *= want / max(px, 1e-4); alpha *= kind < 0.5 ? max(px, 0.8) / want : pow(max(px, 0.8) / want, 1.4);
  if (kind > 0.5) alpha *= smoothstep(size * 0.25, size * 1.1, z);
  float a = seed * 40.0 + (kind > 0.5 && kind < 1.5 ? age * (seed - 0.5) * 14.0 : age * (seed - 0.5) * 0.6), ca = cos(a), sa = sin(a); vec2 q = vec2(position.x * ca - position.y * sa, position.x * sa + position.y * ca);
  vec3 R = normalize(uRayR), Up = normalize(uRayU), w = p + (R * position.x + Up * position.y) * size; vQ = q;
  // 그림자 비교는 정점 단계에서 못 하는 GPU 가 있어 좌표만 넘긴다
  vS = (uShadowMat * vec4(p, 1.0)).xyz * 0.5 + 0.5; float c = dot(V, uSunDir), sh = smoothstep(uSunLine.x - uSunLine.y, uSunLine.x + uSunLine.y, p.y), ph = kind < 1.5 ? 0.0 : 0.20 * hg(c, 0.55) + 0.16; vec3 am = ambientAt(vec3(0.0, 0.6, 0.0)) * 0.85;
  vSun = uSunCol * sh * (kind < 0.5 ? (0.25 + 3.0 * pow(max(c, 0.0), 4.0)) * 1.6 : kind < 1.5 ? 0.42 : ph);
  float op = kind < 0.5 ? 0.0 : kind < 1.5 ? 0.95 : kind < 2.5 ? 0.30 : kind < 3.5 ? 0.15 : kind < 4.5 ? 0.46 : 0.085;
  vCol = vec4(am, kind < 0.5 ? alpha : alpha * op); vZ = z; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;

const FRAG = GLSL_BASE + /* glsl */`
uniform sampler2D uDepth, uNoiseT; uniform float uNearZ, uFarZ; uniform vec2 uRes; uniform highp sampler2DShadow uShadowMap; varying vec2 vQ; varying vec4 vCol; varying vec3 vSun, vS; varying float vZ, vKind, vSeed;
void main() {
  float zd = texture(uDepth, gl_FragCoord.xy / uRes).r, zs = zd >= 1.0 ? 1e6 : uNearZ * uFarZ / (uFarZ - zd * (uFarZ - uNearZ)), d = length(vQ); if (d > 1.0) discard;
  vec2 e = abs(vS.xy - 0.5); vec3 lit = vCol.rgb + vSun * (max(e.x, e.y) > 0.49 || vS.z > 1.0 ? 1.0 : textureLod(uShadowMap, vec3(vS.xy, vS.z - 0.002), 0.0));
  if (vKind < 0.5) { float g = exp(-d * d * 5.0) * step(vZ, zs); gl_FragColor = vec4(lit * g * vCol.a, 0.0); return; }
  float n = texture(uNoiseT, vQ * (vKind < 1.5 ? 0.30 : 0.13) + vSeed * 7.0).r, a, soft = vKind < 1.5 ? 0.15 : 1.6;
  if (vKind < 1.5) a = 1.0 - smoothstep(0.50, 0.80, d + (n - 0.5) * 1.7); else { float n2 = texture(uNoiseT, vQ * 0.31 + vSeed * 13.0).b; a = 1.0 - smoothstep(0.05, 0.95, d + (n - 0.5) * 0.95); a *= (0.55 + 0.9 * n2) * (1.0 - smoothstep(0.50, 1.0, d)); }
  a = sat(a * vCol.a * sat((zs - vZ) / soft)); vec3 c = lit * (vKind < 1.5 ? 0.62 + 0.55 * (vQ.y * 0.5 + 0.5) : 1.0); gl_FragColor = vec4(c * a, a);
}`;

export class Particles {
  constructor(dragon, tex, q) {
    this.uniforms = { ...U, uNoiseT: { value: tex.noise }, uDepth: { value: null }, uNearZ: { value: 1 }, uFarZ: { value: 1 }, uFocus: { value: 10 }, uAperture: { value: 0 }, uPxH: { value: 720 }, uGlitter: { value: 1 } };
    this.material = new ShaderMaterial({ uniforms: this.uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor });
    this.scene = new Scene(); this.sets = []; const R = rng(20260), K = q.particles, n = (x) => Math.round(x * K);
    this.add([0, 14.3], this.glitter(R, n(1500)));
    this.add([SHED[0], 13.2], this.shed(R, dragon, n(2000), n(1500)));
    this.add([4.6, 9.4], this.sleepBreath(R, dragon, n(110)));
    this.add([13.0, 16.4], this.roar(R, dragon, n(130)));
    this.add([LAUNCH - 0.1, 18.4], this.blast(R, n(1500)));
    this.add([0, 18.5], this.drift(R, n(300)));
  }

  add(range, list) {
    const n = list.length, A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 4), G = new Float32Array(n);
    list.forEach((o, i) => { A.set([o.p[0], o.p[1], o.p[2], o.t], i * 4); B.set([o.v[0], o.v[1], o.v[2], o.life], i * 4); C.set([o.s0, o.s1, o.seed, o.kind], i * 4); G[i] = o.g ?? -999; });
    const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('iA', new InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new InstancedBufferAttribute(B, 4)); g.setAttribute('iC', new InstancedBufferAttribute(C, 4)); g.setAttribute('iG', new InstancedBufferAttribute(G, 1)); g.instanceCount = n;
    const m = new Mesh(g, this.material); m.frustumCulled = false; this.scene.add(m); this.sets.push({ m, range });
  }

  glitter(R, n) { return Array.from({ length: n }, () => ({ p: [R(), R(), R()], v: [0, 0, 0], t: 0, life: 1, s0: mix(0.006, 0.020, R() ** 3), s1: 0, seed: R(), kind: GLITTER })); }

  // 눈이 사라지는 순서(셰이더의 uShed 와 같은 규칙)에 맞춰, 그 순간의 피부 위치와 속도에서 떨어뜨린다
  shed(R, dragon, chunks, powder) {
    const P = dragon.geometry.attributes.position, S = dragon.sleepAmount, ix = dragon.geometry.index.array, cdf = new Float32Array(ix.length / 3), a3 = new Vector3(), b3 = new Vector3(), c3 = new Vector3(); let sum = 0;
    // 눈 쌓인 면의 넓이에 비례해 고른다 (메시가 촘촘한 머리에만 몰리지 않게)
    for (let k = 0; k < cdf.length; k++) { const i = ix[k * 3], w = S[i]; if (w > 0.40) { a3.fromBufferAttribute(P, i); b3.fromBufferAttribute(P, ix[k * 3 + 1]).sub(a3); c3.fromBufferAttribute(P, ix[k * 3 + 2]).sub(a3); sum += b3.cross(c3).length() * w; } cdf[k] = sum; }
    const choose = () => { const v = R() * sum; let lo = 0, hi = cdf.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < v) lo = m + 1; else hi = m; } return ix[lo * 3]; };
    const list = [], when = (s) => { let a = SHED[0], b = SHED[1]; for (let k = 0; k < 20; k++) { const m = (a + b) / 2; if (smooth(SHED[0], SHED[1], m) < s) a = m; else b = m; } return a; };
    for (let k = 0; k < chunks + powder; k++) { const i = choose(), order = clamp((15 - P.getZ(i)) / 38); list.push({ i, t: when(clamp(order * 0.62 + 0.06 + 0.26 * R(), 0.002, 0.998)), kind: k < chunks ? CHUNK : POWDER }); }
    list.sort((a, b) => a.t - b.t);
    const v0 = new Vector3(), v1 = new Vector3(), STEP = 1 / 24; let bin = -1, D0 = null, D1 = null;
    for (const o of list) {
      const b = Math.floor(o.t / STEP); if (b !== bin) { bin = b; D0 = dragon.probe(b * STEP).map((m) => m.clone()); D1 = dragon.probe((b + 1) * STEP).map((m) => m.clone()); }
      dragon.skinPoint(o.i, D0, v0); dragon.skinPoint(o.i, D1, v1); const f = o.t / STEP - b, vel = v1.clone().sub(v0).divideScalar(STEP).clampLength(0, 9); v0.lerp(v1, f);
      const c = o.kind === CHUNK, j = c ? 0.8 : 1.3; o.p = [v0.x, v0.y + 0.1, v0.z]; o.v = [vel.x * 0.75 + (R() - 0.5) * j, vel.y * 0.6 + R() * 0.6, vel.z * 0.75 + (R() - 0.5) * j]; o.g = ground(v0.x, v0.z);
      o.seed = R(); o.life = c ? mix(0.9, 1.7, R()) : Math.min(mix(1.1, 2.6, R()), Math.max(0.6, SHED[1] + 0.3 - o.t)); o.s0 = c ? mix(0.02, 0.17, R() ** 4) : mix(0.18, 0.45, R()); o.s1 = c ? o.s0 * 0.7 : mix(1.0, 2.7, R());
    }
    return list;
  }

  sleepBreath(R, dragon, n) {
    const list = [], v = new Vector3(), d = new Vector3();
    for (let k = 0; k < n; k++) {
      const c = Math.floor(R() * 2), t = 4.84 - 0.2 + c * 3.6 + 1.7 * Math.sqrt(R()); if (t > 8.2) continue;
      const D = dragon.probe(t), s = R() < 0.5 ? 1 : -1; v.set(0.40 * s, 7.28, 17.95).applyMatrix4(D[BONE.head]); d.set(0.45 * s, 0.10, 1).transformDirection(D[BONE.head]); const sp = mix(1.2, 2.6, R());
      list.push({ p: v.toArray(), v: [d.x * sp + (R() - 0.5) * 0.4, d.y * sp + (R() - 0.5) * 0.4, d.z * sp + (R() - 0.5) * 0.4], t, life: mix(1.2, 2.2, R()), s0: 0.06, s1: mix(0.45, 1.0, R()), seed: R(), kind: BREATH, g: ground(v.x, v.z) - 0.1 });
    }
    return list;
  }

  roar(R, dragon, n) {
    const list = [], v = new Vector3(), d = new Vector3();
    for (let k = 0; k < n; k++) {
      const t = 13.12 + 0.95 * R(), D = dragon.probe(t); v.set((R() - 0.5) * 0.4, 6.75, 17.4 + R() * 0.5).applyMatrix4(D[BONE.head]); d.set((R() - 0.5) * 0.5, -0.08 + (R() - 0.5) * 0.4, 1).transformDirection(D[BONE.head]); const sp = mix(9, 17, R());
      list.push({ p: v.toArray(), v: [d.x * sp, d.y * sp, d.z * sp], t, life: mix(0.8, 1.7, R()), s0: 0.16, s1: mix(1.1, 2.6, R()), seed: R(), kind: BREATH });
    }
    return list;
  }

  // 첫 날갯짓이 내리꽂히며 평지의 눈을 사방으로 밀어낸다
  blast(R, n) {
    return Array.from({ length: n }, () => {
      const a = R() * Math.PI * 2, r = mix(1.5, 12, Math.sqrt(R())), x = Math.cos(a) * r, z = Math.sin(a) * r * 0.85 - 1, t = LAUNCH + 0.05 + 0.34 * R() + r * 0.012, sp = mix(7, 24, R()) * mix(1, 0.6, r / 12), big = R() < 0.66;
      return { p: [x, ground(x, z) + 0.15, z], v: [Math.cos(a) * sp, mix(1.0, 9.5, R() ** 2) + 0.8, Math.sin(a) * sp], t, life: big ? mix(1.2, 2.8, R()) : mix(0.8, 1.5, R()), s0: big ? mix(0.4, 1.0, R()) : mix(0.03, 0.16, R() ** 2), s1: big ? mix(2.4, 5.6, R()) : 0.04, seed: R(), kind: big ? BLAST : CHUNK, g: Math.min(ground(x, z), ground(x * 1.4, z * 1.4)) - 0.3 };
    });
  }

  drift(R, n) {
    const list = []; let guard = 0;
    while (list.length < n && guard++ < n * 30) {
      const spire = R() < 0.22, a = R() * Math.PI * 2, r = mix(10.5, 21, R()), x = spire ? 17.4 + (R() - 0.5) * 5 : Math.cos(a) * r, z = spire ? 17.2 + (R() - 0.5) * 5 : Math.sin(a) * r, y = ground(x, z);
      if (y < -7 || Math.max(Math.abs(x), Math.abs(z)) > 23) continue; // 능선 위에서만
      list.push({ p: [x, y + 0.15, z], v: [mix(2, 6, R()), mix(0.2, 1.4, R()), mix(0.5, 2.2, R())], t: 0, life: mix(1.4, 3.4, R()), s0: mix(0.3, 0.7, R()), s1: mix(1.6, 3.8, R()), seed: R(), kind: DRIFT });
    }
    return list;
  }

  render(renderer, cam, t, target, depthTex, look) {
    const u = this.uniforms; u.uDepth.value = depthTex; u.uNearZ.value = cam.near; u.uFarZ.value = cam.far; u.uPxH.value = target.height; const k = target.height / 1080; u.uGlitter.value = look.glitter; u.uFocus.value = look.focus; u.uAperture.value = Math.min(look.aperture, 60) * k * 0.5;
    for (const s of this.sets) s.m.visible = t >= s.range[0] && t <= s.range[1];
    renderer.setRenderTarget(target); renderer.render(this.scene, cam);
  }
}
