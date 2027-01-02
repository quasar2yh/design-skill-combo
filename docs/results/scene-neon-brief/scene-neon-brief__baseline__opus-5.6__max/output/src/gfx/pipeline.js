// 한 프레임의 그리기 순서를 맡는다.
// 그림자 → 바닥 거울상 → 본 장면 → 피사계 심도 → 빛줄기 → 비/김 → 블룸 → 색보정
import * as THREE from 'three';
import { PRECISION, NOISE, LAMPS } from './glsl.js';

export const LAYER = { ALL: 0, MAIN: 1, AIR: 2, CAST: 3, SKIN: 4, MIRROR: 5 };

const VS = /* glsl */ `out vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;

const DEPTH = /* glsl */ `
uniform sampler2D uDepth;
uniform vec2 uNF;
uniform mat4 uInvVP;
uniform vec3 uEye;
float viewZ(float d) { float n = uNF.x, f = uNF.y; return n * f / (f - d * (f - n)); }
// 바닥은 알파에 비친 상까지의 거리를 음수로 들고 있다
float focusZ(float a, float d) { return a < -1e-4 ? -1. / a : viewZ(d); }
vec3 worldAt(vec2 uv, float d) { vec4 p = uInvVP * vec4(vec3(uv, d) * 2. - 1., 1.); return p.xyz / p.w; }
`;

// 차량 탐조등의 빛줄기: 시선과 원뿔이 겹치는 구간만 걸으며 그림자를 확인한다
const BEAM = /* glsl */ `
${PRECISION}${NOISE}${LAMPS}${DEPTH}
in vec2 vUv;
out vec4 o;
uniform float uFrame;
uniform float uSteps;
uniform float uBeamK;
uniform float uTime;
uniform sampler2D uNoise;
void main() {
  o = vec4(0.);
  float d = texture(uDepth, vUv).r;
  vec3 P = worldAt(vUv, d);
  vec3 rd = P - uEye; float tmax = length(rd); rd /= tmax; tmax = min(tmax, 70.);
  // 원뿔 교차
  vec3 co = uEye - uSpPos; float c2 = uSpCos.x * uSpCos.x;
  float dv = dot(rd, uSpDir), cv = dot(co, uSpDir);
  float a = dv * dv - c2, b = 2. * (dv * cv - dot(rd, co) * c2), c = cv * cv - dot(co, co) * c2;
  float h = b * b - 4. * a * c;
  if (h < 0.) return;
  h = sqrt(h);
  float t0 = (-b - h) / (2. * a), t1 = (-b + h) / (2. * a);
  if (t0 > t1) { float s = t0; t0 = t1; t1 = s; }
  bool i0 = cv + t0 * dv > 0., i1 = cv + t1 * dv > 0.;
  bool inside = cv > 0. && cv * cv > dot(co, co) * c2;
  if (inside) { if (a > 0.) { t1 = t0 > 0. ? t0 : (t1 > 0. ? t1 : tmax); if (!(t1 > 0.)) t1 = tmax; t0 = 0.; } else { t0 = 0.; } }
  else { if (i0 && !i1) { t1 = tmax; } else if (!i0 && i1) { t0 = t1; t1 = tmax; } else if (!i0 && !i1) return; }
  t0 = max(t0, 0.); t1 = min(t1, tmax);
  if (t1 <= t0) return;
  float j = ign(gl_FragCoord.xy, uFrame);
  float ds = (t1 - t0) / uSteps;
  float acc = 0.;
  for (float i = 0.; i < 40.; i++) {
    if (i >= uSteps) break;
    vec3 q = uEye + rd * (t0 + (i + j) * ds);
    vec3 l = uSpPos - q; float d2 = dot(l, l); l *= inversesqrt(d2);
    float sc = spotCone(l);
    if (sc < .002) continue;
    float sh = spotShadow(q, .00012);
    // 빗줄기와 김이 섞인 공기의 얼룩
    float n = texture(uNoise, vec2(q.x * .11 + q.z * .07, q.y * .045 + uTime * .22)).r * .8 + texture(uNoise, vec2(q.x * .31 - q.z * .23, q.y * .1 + uTime * .5)).b * .7;
    float ph = .35 + 1.1 * pow(max(0., dot(-l, rd) * .5 + .5), 3.) + .9 * pow(max(0., dot(l, rd)), 6.);
    acc += sc * sh * n * ph / (d2 * .12 + 1.) * ds;
  }
  o = vec4(uSpCol * acc * uBeamK, 1.);
}`;

const COC = /* glsl */ `
${PRECISION}${DEPTH}
in vec2 vUv;
out vec4 o;
uniform sampler2D uSrc;
uniform vec2 uPx;
uniform vec2 uLens; // 초점 거리, 세기(px)
uniform sampler2D uBeam;
uniform float uMaxC;
void main() {
  vec3 s = vec3(0.); float w = 0., z = 1e9;
  for (int i = 0; i < 4; i++) {
    vec2 u = vUv + (vec2(i & 1, i >> 1) - .5) * uPx;
    vec4 q = texture(uSrc, u); vec3 c = min(q.rgb, vec3(36.));
    float k = 1. / (1. + max(c.r, max(c.g, c.b)) * .08);
    s += c * k; w += k; z = min(z, focusZ(q.a, texture(uDepth, u).r));
  }
  float coc = clamp((1. / uLens.x - 1. / z) * uLens.y, -uMaxC, uMaxC);
  o = vec4(s / w + texture(uBeam, vUv).rgb, coc);
}`;

// 조리개 모양으로 모으는 보케 (황금각 나선)
const BOKEH = /* glsl */ `
${PRECISION}${NOISE}
in vec2 vUv;
out vec4 o;
uniform sampler2D uSrc;
uniform vec2 uPx;
uniform float uMaxC;
uniform float uStep;
uniform float uFrame;
void main() {
  vec4 c = texture(uSrc, vUv);
  float cc = abs(c.a), tot = 1., rad = uStep, mx = cc;
  vec3 acc = c.rgb;
  float a = ign(gl_FragCoord.xy, uFrame) * 6.2831;
  for (int i = 0; i < 220; i++) {
    if (rad > uMaxC) break;
    vec4 s = texture(uSrc, vUv + vec2(cos(a), sin(a)) * uPx * rad);
    float sc = abs(s.a);
    if (s.a > c.a) sc = clamp(sc, 0., cc * 2.);
    float m = smoothstep(rad - .6, rad + .6, sc);
    acc += mix(acc / tot, s.rgb, m);
    mx = max(mx, sc * m);
    tot += 1.; rad += uStep / rad; a += 2.39996323;
  }
  o = vec4(acc / tot, mx);
}`;

const JOIN = /* glsl */ `
${PRECISION}${DEPTH}
in vec2 vUv;
out vec4 o;
uniform sampler2D uSrc;
uniform sampler2D uBlur;
uniform sampler2D uBeam;
uniform vec2 uLens;
uniform vec2 uPx;
uniform float uDof;
void main() {
  vec4 q = texture(uSrc, vUv); vec3 c = q.rgb + texture(uBeam, vUv).rgb;
  if (uDof > .5) {
    float z = focusZ(q.a, texture(uDepth, vUv).r);
    float coc = abs((1. / uLens.x - 1. / z) * uLens.y);
    vec4 b = texture(uBlur, vUv) * 4.;
    vec2 e = uPx;
    b += (texture(uBlur, vUv + vec2(e.x, 0.)) + texture(uBlur, vUv - vec2(e.x, 0.)) + texture(uBlur, vUv + vec2(0., e.y)) + texture(uBlur, vUv - vec2(0., e.y))) * 2.;
    b += texture(uBlur, vUv + e) + texture(uBlur, vUv - e) + texture(uBlur, vUv + vec2(e.x, -e.y)) + texture(uBlur, vUv + vec2(-e.x, e.y));
    b /= 16.;
    c = mix(c, b.rgb, smoothstep(.7, 2., max(coc, b.a * .85)));
  }
  o = vec4(c, 1.);
}`;

const COPY = /* glsl */ `
${PRECISION}
in vec2 vUv;
out vec4 o;
uniform sampler2D uSrc;
void main() { o = vec4(min(texture(uSrc, vUv).rgb, vec3(24.)), 1.); }`;

const DOWN = /* glsl */ `
${PRECISION}
in vec2 vUv;
out vec4 o;
uniform sampler2D uSrc;
uniform vec2 uPx;
uniform float uFirst;
vec3 T(float x, float y) { return texture(uSrc, vUv + vec2(x, y) * uPx).rgb; }
vec3 kar(vec3 a, vec3 b, vec3 c, vec3 d) {
  if (uFirst < .5) return (a + b + c + d) * .25;
  vec4 w = 1. / (1. + vec4(max(a.r, max(a.g, a.b)), max(b.r, max(b.g, b.b)), max(c.r, max(c.g, c.b)), max(d.r, max(d.g, d.b))) * .2);
  return (a * w.x + b * w.y + c * w.z + d * w.w) / dot(w, vec4(1.));
}
void main() {
  vec3 a = T(-2., 2.), b = T(0., 2.), c = T(2., 2.), d = T(-2., 0.), e = T(0., 0.), f = T(2., 0.), g = T(-2., -2.), h = T(0., -2.), i = T(2., -2.);
  vec3 j = T(-1., 1.), k = T(1., 1.), l = T(-1., -1.), m = T(1., -1.);
  o = vec4(kar(j, k, l, m) * .5 + (kar(a, b, d, e) + kar(b, c, e, f) + kar(d, e, g, h) + kar(e, f, h, i)) * .125, 1.);
}`;

const UP = /* glsl */ `
${PRECISION}
in vec2 vUv;
out vec4 o;
uniform sampler2D uSrc;
uniform sampler2D uAdd;
uniform vec2 uPx;
uniform float uR;
uniform float uW;
void main() {
  vec2 p = uPx * uR; vec3 s = texture(uSrc, vUv).rgb * 4.;
  s += (texture(uSrc, vUv + vec2(p.x, 0.)).rgb + texture(uSrc, vUv - vec2(p.x, 0.)).rgb + texture(uSrc, vUv + vec2(0., p.y)).rgb + texture(uSrc, vUv - vec2(0., p.y)).rgb) * 2.;
  s += texture(uSrc, vUv + p).rgb + texture(uSrc, vUv - p).rgb + texture(uSrc, vUv + vec2(p.x, -p.y)).rgb + texture(uSrc, vUv + vec2(-p.x, p.y)).rgb;
  o = vec4(texture(uAdd, vUv).rgb + s / 16. * uW, 1.);
}`;

const GRADE = /* glsl */ `
${PRECISION}${NOISE}
in vec2 vUv;
out vec4 o;
uniform sampler2D uSrc;
uniform sampler2D uBloom;
uniform sampler2D uHalo;
uniform float uExp;
uniform float uBloomK;
uniform float uSeed;
uniform vec2 uPx;     // 내부 해상도의 한 픽셀
uniform float uSharp; // 낮은 해상도로 그려 확대할 때만 윤곽을 세운다

// AgX (Troy Sobotka) 근사. 네온처럼 진한 빛이 깨지지 않고 희게 타오른다.
vec3 agx(vec3 v) {
  const mat3 A = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104);
  v = A * v;
  v = clamp((log2(max(v, 1e-10)) + 12.47393) / 16.5, 0., 1.);
  vec3 x2 = v * v, x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + .4298 * x2 + .1191 * v - .00232;
}
vec3 agxOut(vec3 v) {
  const mat3 B = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116);
  return B * v;
}
void main() {
  vec2 q = vUv - .5;
  float r2 = dot(q * vec2(1.25, 1.), q * vec2(1.25, 1.));
  // 아주 약한 색수차 (가장자리만)
  vec2 ca = q * r2 * .0022;
  vec3 c = vec3(texture(uSrc, vUv + ca).r, texture(uSrc, vUv).g, texture(uSrc, vUv - ca).b);
  if (uSharp > 0.) {
    vec3 n = texture(uSrc, vUv + vec2(0., uPx.y)).rgb, s = texture(uSrc, vUv - vec2(0., uPx.y)).rgb, e = texture(uSrc, vUv + vec2(uPx.x, 0.)).rgb, w = texture(uSrc, vUv - vec2(uPx.x, 0.)).rgb;
    vec3 lo = min(c, min(min(n, s), min(e, w))), hi = max(c, max(max(n, s), max(e, w)));
    c = clamp(c + (c * 4. - n - s - e - w) * uSharp, lo, hi);
  }
  vec3 b = texture(uBloom, vUv).rgb, h = texture(uHalo, vUv).rgb;
  c = mix(c, b, uBloomK);
  // 필름 할레이션: 밝은 곳 둘레에 붉은 기운
  c += h * vec3(.030, .008, .004);
  c *= uExp;
  c *= 1. - smoothstep(.12, .78, r2) * .62;
  vec3 v = agx(c);
  // 느와르 쪽으로: 대비를 세우고 채도는 밝은 곳에만 남긴다
  float l = dot(v, vec3(.2126, .7152, .0722));
  v = pow(max(v, 0.), vec3(1.26, 1.22, 1.2));
  l = dot(v, vec3(.2126, .7152, .0722));
  v = l + (v - l) * mix(1.12, 1.42, smoothstep(.04, .4, l));
  v = agxOut(v);
  v = pow(clamp(v, 0., 1.), vec3(2.2));
  // 그림자에 청록, 하이라이트에 미세한 온기
  l = dot(v, vec3(.2126, .7152, .0722));
  v += vec3(-.0015, .0012, .0026) * (1. - smoothstep(0., .12, l));
  v *= mix(vec3(.94, 1.0, 1.05), vec3(1.02, 1., .98), smoothstep(.0, .35, l));
  // sRGB + 필름 입자 + 디더
  v = mix(v * 12.92, 1.055 * pow(max(v, 0.), vec3(1. / 2.4)) - .055, step(.0031308, v));
  float g = hash12(gl_FragCoord.xy + uSeed * 61.7) + hash12(gl_FragCoord.xy * 1.37 + uSeed * 23.1) - 1.;
  float gl = dot(v, vec3(.333));
  v += g * (.011 + .03 * sqrt(max(gl, 0.)) * (1. - gl));
  o = vec4(v, 1.);
}`;

export class Pipeline {
  // slice(z0, z1): 골목 메시에서 그 z 범위만 그리게 한다
  constructor(renderer, scene, U, M, tex, quality, slice) {
    this.slice = slice;
    this.r = renderer;
    this.scene = scene;
    this.U = U;
    this.M = M;
    this.q = quality;
    this.frame = 0;
    const quadG = new THREE.BufferGeometry();
    quadG.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.quad = new THREE.Mesh(quadG);
    this.quad.frustumCulled = false;
    this.qs = new THREE.Scene();
    this.qs.add(this.quad);
    this.qc = new THREE.Camera();

    // 씬의 깊이를 여러 패스가 함께 본다
    this.D = {
      uDepth: { value: null }, uNF: { value: new THREE.Vector2() }, uInvVP: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() },
    };
    const fx = (fs, u) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: PRECISION + VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    const v = (x) => ({ value: x });
    const lens = { uLens: v(new THREE.Vector2(8, 0)), uMaxC: v(14) };
    this.lens = lens;
    this.beam = fx(BEAM, { ...this.D, uFrame: U.uFrame, uSteps: v(20), uBeamK: v(0), uTime: U.uTime, uNoise: v(tex.noise), uSpPos: U.uSpPos, uSpDir: U.uSpDir, uSpCol: U.uSpCol, uSpCos: U.uSpCos, uSpMat: U.uSpMat, uSpMap: U.uSpMap, uPLp: U.uPLp, uPLc: U.uPLc });
    this.coc = fx(COC, { ...this.D, ...lens, uSrc: v(null), uBeam: v(null), uPx: v(new THREE.Vector2()) });
    this.bokeh = fx(BOKEH, { uSrc: v(null), uPx: v(new THREE.Vector2()), uMaxC: lens.uMaxC, uStep: v(1.1), uFrame: U.uFrame });
    this.join = fx(JOIN, { ...this.D, uLens: lens.uLens, uSrc: v(null), uBlur: v(null), uBeam: v(null), uPx: v(new THREE.Vector2()), uDof: v(0) });
    this.copy = fx(COPY, { uSrc: v(null) });
    this.down = fx(DOWN, { uSrc: v(null), uPx: v(new THREE.Vector2()), uFirst: v(0) });
    this.up = fx(UP, { uSrc: v(null), uAdd: v(null), uPx: v(new THREE.Vector2()), uR: v(1), uW: v(1) });
    this.grade = fx(GRADE, { uSrc: v(null), uBloom: v(null), uHalo: v(null), uExp: v(1), uBloomK: v(0.1), uSeed: v(0), uPx: v(new THREE.Vector2()), uSharp: v(0) });
    this.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    this.black.needsUpdate = true;

    // 탐조등 그림자
    this.shadowMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, colorWrite: false, side: THREE.DoubleSide,
      vertexShader: `void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `precision mediump float; out vec4 o; void main() { o = vec4(1.); }`,
      polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2,
    });
    this.shadowCam = new THREE.PerspectiveCamera(60, 1, 0.5, 90);
    this.shadowCam.layers.set(LAYER.CAST);

    this.mirror = new THREE.PerspectiveCamera();
    this.mirror.layers.set(LAYER.ALL);
    this.mirror.layers.enable(LAYER.MIRROR);
    this.airCam = new THREE.PerspectiveCamera();
    this.w = this.h = 0;
  }

  setShadow(size) {
    if (this.shadowRT && this.shadowRT.width === size) return;
    if (this.shadowRT) { this.shadowRT.depthTexture.dispose(); this.shadowRT.dispose(); }
    const st = new THREE.DepthTexture(size, size, THREE.UnsignedIntType);
    st.compareFunction = THREE.LessEqualCompare;
    st.minFilter = st.magFilter = THREE.LinearFilter;
    this.shadowRT = new THREE.WebGLRenderTarget(size, size, { depthTexture: st, format: THREE.RedFormat, type: THREE.UnsignedByteType });
    this.U.uSpMap.value = st;
    // 비교 샘플러는 한 번은 그려진 깊이 텍스처라야 읽을 수 있다
    this.r.setRenderTarget(this.shadowRT);
    this.r.clear(true, true, false);
  }

  // w, h: 내부 해상도, q: 화질 단계
  resize(w, h, q = this.q) {
    if (w === this.w && h === this.h && q === this.q && this.targets) return;
    this.w = w;
    this.h = h;
    this.q = q;
    this.disposeTargets();
    this.setShadow(q.shadow);
    this.U.uFogN.value = q.fog;
    const G = this.M.ground.uniforms;
    G.uTaps.value = q.taps;
    G.uGap.value = q.gap;
    G.uJit.value = q.jit;
    G.uAniso.value = q.aniso;
    this.grade.uniforms.uPx.value.set(1 / w, 1 / h);
    this.grade.uniforms.uSharp.value = q.sharp;
    const hdr = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false };
    const depth = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.main = new THREE.WebGLRenderTarget(w, h, { ...hdr, depthBuffer: true, depthTexture: depth, samples: q.msaa });
    const rw = Math.round(w * q.refl), rh = Math.round(h * q.refl);
    // 가는 네온관이 낮은 해상도에서 끊기면 물에 비친 글씨가 지글거리므로 여기에도 다중 표본을 쓴다
    this.refl = new THREE.WebGLRenderTarget(rw, rh, { ...hdr, depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: q.aniso, samples: 4 });
    const hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1);
    this.half = new THREE.WebGLRenderTarget(hw, hh, hdr);
    this.blur = new THREE.WebGLRenderTarget(hw, hh, hdr);
    const bw = Math.max(1, Math.round(w * q.beam)), bh = Math.max(1, Math.round(h * q.beam));
    this.beamRT = new THREE.WebGLRenderTarget(bw, bh, hdr);
    this.hdr = new THREE.WebGLRenderTarget(w, h, hdr);
    this.back = new THREE.WebGLRenderTarget(hw, hh, hdr);
    this.dn = [];
    this.us = [];
    let a = hw, b = hh;
    for (let i = 0; i < 7 && a > 7 && b > 5; i++) {
      this.dn.push(new THREE.WebGLRenderTarget(a, b, hdr));
      this.us.push(new THREE.WebGLRenderTarget(a, b, hdr));
      a = Math.max(1, a >> 1);
      b = Math.max(1, b >> 1);
    }
    this.targets = [this.main, this.refl, this.half, this.blur, this.beamRT, this.hdr, this.back, ...this.dn, ...this.us];
    this.D.uDepth.value = depth;
    this.M.ground.uniforms.uRefl.value = this.refl.texture;
  }

  disposeTargets() {
    if (!this.targets) return;
    this.main.depthTexture.dispose();
    this.targets.forEach((t) => t.dispose());
    this.targets = null;
  }

  pass(mat, target) {
    this.quad.material = mat;
    this.r.setRenderTarget(target);
    this.r.render(this.qs, this.qc);
  }

  // y=0 평면에 대한 거울 카메라
  setMirror(cam) {
    const m = this.mirror;
    const p = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld);
    const rot = new THREE.Matrix4().extractRotation(cam.matrixWorld);
    const look = new THREE.Vector3(0, 0, -1).applyMatrix4(rot).add(p);
    m.position.set(p.x, -p.y, p.z);
    m.up.set(0, 1, 0).applyMatrix4(rot);
    m.up.y *= -1;
    m.lookAt(look.x, -look.y, look.z);
    m.near = cam.near;
    m.far = cam.far;
    m.projectionMatrix.copy(cam.projectionMatrix);
    m.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    m.updateMatrixWorld(true);
    const t = this.M.ground.uniforms.uReflMat.value;
    t.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    t.multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
  }

  renderShadow(s) {
    const r = this.r, c = this.shadowCam;
    c.fov = s.fov;
    c.position.copy(s.pos);
    c.up.set(0, 0, -1);
    c.lookAt(s.pos.x + s.dir.x, s.pos.y + s.dir.y, s.pos.z + s.dir.z);
    c.updateProjectionMatrix();
    c.updateMatrixWorld(true);
    const t = this.U.uSpMat.value;
    t.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    t.multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    if (!s.on) return;
    // 원뿔이 닿는 앞뒤 범위만 그린다
    const a = Math.atan2(-s.dir.z, -s.dir.y), reach = (v) => s.pos.z - s.pos.y * Math.tan(Math.min(1.4, v));
    this.slice(Math.max(s.pos.z, reach(a - 0.3)) + 0.5, Math.min(s.pos.z, reach(a + 0.3)) - 0.5);
    const prev = this.scene.overrideMaterial;
    this.scene.overrideMaterial = this.shadowMat;
    r.setRenderTarget(this.shadowRT);
    r.clear(true, true, false);
    r.render(this.scene, c);
    this.scene.overrideMaterial = prev;
    // 뼈대가 있는 인물은 자기 재질로 따로 그린다
    c.layers.set(LAYER.SKIN);
    r.render(this.scene, c);
    c.layers.set(LAYER.CAST);
  }

  // 후처리 셰이더도 미리 컴파일해 둔다 (장면 재질은 scene 으로 따로 맡긴다)
  compile() {
    const all = [this.beam, this.coc, this.bokeh, this.join, this.copy, this.down, this.up, this.grade, this.shadowMat];
    return Promise.all(all.map((m) => {
      const o = this.quad.clone();
      o.material = m;
      return this.r.compileAsync(o, this.qc);
    }));
  }

  // 주변 반사용 큐브맵 (시작할 때 한 번)
  captureEnv(pos, size = 128) {
    const rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const cc = new THREE.CubeCamera(0.2, 400, rt);
    cc.position.copy(pos);
    cc.layers.set(LAYER.ALL);
    cc.children.forEach((c) => c.layers.set(LAYER.ALL));
    cc.updateMatrixWorld(true);
    this.slice(1e9, -1e9);
    cc.update(this.r, this.scene);
    return rt.texture;
  }

  render(cam, s) {
    const r = this.r, U = this.U, D = this.D, q = this.q;
    this.frame++;
    U.uFrame.value = s.still ? 7 : this.frame % 64;
    cam.updateMatrixWorld(true);
    D.uNF.value.set(cam.near, cam.far);
    D.uInvVP.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert();
    D.uEye.value.setFromMatrixPosition(cam.matrixWorld);
    U.uCam.value.copy(D.uEye.value);

    this.renderShadow(s.spot);
    this.slice(D.uEye.value.z, -1e9);

    // 바닥 거울상
    this.setMirror(cam);
    this.M.ground.uniforms.uFocal.value = this.refl.height * 0.5 * cam.projectionMatrix.elements[5];
    r.setRenderTarget(this.refl);
    r.clear(true, true, false);
    r.render(this.scene, this.mirror);

    // 본 장면
    cam.layers.set(LAYER.ALL);
    cam.layers.enable(LAYER.MAIN);
    r.setRenderTarget(this.main);
    r.clear(true, true, false);
    r.render(this.scene, cam);

    // 빛줄기
    const beam = s.spot.on && s.beam > 0.001;
    if (beam) {
      this.beam.uniforms.uBeamK.value = s.beam;
      this.beam.uniforms.uSteps.value = q.steps;
      this.pass(this.beam, this.beamRT);
    }
    const beamT = beam ? this.beamRT.texture : this.black;

    // 피사계 심도
    const dof = s.aperture > 0.01;
    const k = this.h / 1080;
    this.lens.uLens.value.set(s.focus, dof ? s.aperture * k : 0);
    if (dof) {
      this.lens.uMaxC.value = Math.max(2, q.maxCoc * k);
      this.bokeh.uniforms.uStep.value = q.step * Math.max(0.6, k);
      this.coc.uniforms.uSrc.value = this.main.texture;
      this.coc.uniforms.uBeam.value = beamT;
      this.coc.uniforms.uPx.value.set(1 / this.w, 1 / this.h);
      this.pass(this.coc, this.half);
      this.bokeh.uniforms.uSrc.value = this.half.texture;
      this.bokeh.uniforms.uPx.value.set(1 / this.half.width, 1 / this.half.height);
      this.pass(this.bokeh, this.blur);
    }
    const J = this.join.uniforms;
    J.uSrc.value = this.main.texture;
    J.uBlur.value = dof ? this.blur.texture : this.black;
    J.uBeam.value = beamT;
    J.uPx.value.set(1 / this.blur.width, 1 / this.blur.height);
    J.uDof.value = dof ? 1 : 0;
    this.pass(this.join, this.hdr);

    // 우산의 물방울은 뒤 풍경을 굴절시켜 보여 준다
    if (s.canopy) {
      this.copy.uniforms.uSrc.value = this.hdr.texture;
      this.pass(this.copy, this.back);
      s.canopy.uBack.value = this.back.texture;
      s.canopy.uInvRes.value.set(1 / this.w, 1 / this.h);
    }

    // 비, 물튀김, 김, 빛무리
    const a = this.airCam;
    a.copy(cam, false);
    a.layers.set(LAYER.AIR);
    a.updateMatrixWorld(true);
    r.setRenderTarget(this.hdr);
    r.render(this.scene, a);

    // 블룸
    let src = this.hdr;
    this.dn.forEach((t, i) => {
      this.down.uniforms.uSrc.value = src.texture;
      this.down.uniforms.uPx.value.set(1 / src.width, 1 / src.height);
      this.down.uniforms.uFirst.value = i === 0 ? 1 : 0;
      this.pass(this.down, t);
      src = t;
    });
    let acc = this.dn[this.dn.length - 1];
    let halo = null;
    for (let i = this.dn.length - 2; i >= 0; i--) {
      const u = this.up.uniforms;
      u.uSrc.value = acc.texture;
      u.uAdd.value = this.dn[i].texture;
      u.uPx.value.set(1 / acc.width, 1 / acc.height);
      u.uR.value = 1.0;
      u.uW.value = s.bloomSpread;
      this.pass(this.up, this.us[i]);
      acc = this.us[i];
      if (i === Math.min(3, this.dn.length - 2)) halo = acc;
    }
    const G = this.grade.uniforms;
    // 층을 더한 만큼 나눠 에너지를 맞춘다
    let norm = 0;
    for (let i = 0, k = 1; i < this.dn.length; i++, k *= s.bloomSpread) norm += k;
    G.uSrc.value = this.hdr.texture;
    G.uBloom.value = acc.texture;
    G.uHalo.value = (halo || acc).texture;
    G.uBloomK.value = s.bloom / norm;
    G.uExp.value = s.exposure;
    G.uSeed.value = s.still ? 3.1 : (this.frame * 0.618) % 17;
    this.pass(this.grade, null);
  }
}
