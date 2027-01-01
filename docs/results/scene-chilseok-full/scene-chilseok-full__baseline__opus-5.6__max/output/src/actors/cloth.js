import * as THREE from 'three';
import { HEAD, HASH } from '../ink/glsl.js';
import { INK_SHADE, light } from '../ink/light.js';
import { TAU } from '../util.js';

const VERT = /* glsl */`
${HEAD}
in vec3 position, normal; in vec2 uv;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vN, vW, vL; out vec2 vUv; out float vZ;
#ifdef TINTED
in vec4 tint; out vec4 vTint;
uniform vec4 uBend; uniform float uBreath;   // 목을 굽히는 축과 각도, 숨
#endif
void main(){
  vec3 P = position, N = normal;
#ifdef TINTED
  vTint = tint;
  P.yz += N.yz * .010 * uBreath * smoothstep(.55, -.1, abs(P.x + .1)) * smoothstep(.45, .8, P.y);
  float k = smoothstep(.58, 1.02, P.x + (P.y - 1.1) * .35), cz = cos(uBend.z * k), sz = sin(uBend.z * k), cy = cos(uBend.w * k), sy = sin(uBend.w * k);
  vec2 q = P.xy - uBend.xy; q = vec2(cz * q.x - sz * q.y, sz * q.x + cz * q.y); N.xy = vec2(cz * N.x - sz * N.y, sz * N.x + cz * N.y);
  P = vec3(uBend.x + cy * q.x + sy * P.z, uBend.y + q.y, -sy * q.x + cy * P.z); N = vec3(cy * N.x + sy * N.z, N.y, -sy * N.x + cy * N.z);
#endif
  vec4 w = modelMatrix * vec4(P, 1.), mv = viewMatrix * w;
  gl_Position = projectionMatrix * mv;
  vN = mat3(modelMatrix) * N; vW = w.xyz; vL = position; vUv = uv; vZ = -mv.z;
}`;
// 옷감·살결·머리카락이 모두 쓰는 담채 셰이더
const FRAG = /* glsl */`
${HEAD}
layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gInfo;
in vec3 vN, vW, vL; in vec2 vUv; in float vZ;
#ifdef TINTED
in vec4 vTint;
#endif
uniform mat4 viewMatrix;
uniform vec3 uEye, uColA, uColB, uTrim;
uniform vec4 uGrad, uFold, uTrimAt;   // uGrad: 시작, 끝, 물맛 / uFold: 주름 수, 세기, 시작, 끝 / uTrimAt: v 시작, v 끝, u 중심, u 폭
uniform float uPale, uSoft, uId, uCrease, uRim, uGlow, uInkFade, uFaceOn, uSheen;
uniform vec4 uFaceBox;
uniform sampler2D tNoise, tFace;
${HASH}
${INK_SHADE}
void main(){
  vec3 v = normalize(uEye - vW), n = normalize(vN);
  if (dot(n, v) < 0.) n = -n;
  vec2 q = gl_FragCoord.xy / 640.;
  float g = texture(tNoise, q).g, big = texture(tNoise, vUv * vec2(1.3, .9) + uId * .137).r;
  // 떠난 자리가 먹물처럼 풀린다
  if (uInkFade > 0. && texture(tNoise, vW.xy * .42 + vW.z * .3).r * .75 + g * .25 < uInkFade) discard;
  float t = smoothstep(uGrad.x, uGrad.y, vUv.y + (big - .5) * uGrad.z);
  vec3 base = mix(uColA, uColB, t);
#ifdef TINTED
  base = vTint.rgb;
#endif
  base *= .93 + .14 * big;
  if (uTrimAt.y > uTrimAt.x) {
    float tr = step(uTrimAt.x, vUv.y) * step(vUv.y, uTrimAt.y);
    base = mix(base, uTrim, tr);
  }
  if (uTrimAt.w > 0.) { float du = abs(fract(vUv.x - uTrimAt.z + .5) - .5); base = mix(base, uTrim, step(du, uTrimAt.w)); }
  // 의습선: 끝이 가늘어지는 붓 주름
  float ink = 0.;
  if (uFold.y > 0.) {
    float x = vUv.x * uFold.x + (texture(tNoise, vec2(vUv.y * .22, uId * .31)).r - .5) * .9;
    float k = floor(x), h = hash11(k + uId * 3.1), h2 = hash11(k * 1.7 + uId);
    float v0 = mix(uFold.z, uFold.w, h * .55), v1 = mix(v0, uFold.w, .45 + .55 * h2);
    float taper = smoothstep(v0, mix(v0, v1, .35), vUv.y) * smoothstep(v1, mix(v0, v1, .55), vUv.y);
    float d = abs(fract(x) - .5) / max(fwidth(x), 1e-4);
    float w = (1.9 - .6 * step(.6, h)) * taper * clamp(3.2 / vZ, .25, 1.3);
    ink = smoothstep(w + .5, w - .5, d) * taper * uFold.y * step(.12, h2) * smoothstep(.45, .12, fwidth(x));
  }
  if (uFaceOn > 0. && vL.x > 0.) {
    vec4 f = texture(tFace, (vL.zy - uFaceBox.xy) / uFaceBox.zw);
    base = mix(base, f.rgb / max(f.a, .001), f.a);
  }
  vec3 edge, c = inkShade(base, n, v, vW, g, big, uRim, edge);
  c = mix(c, base * mix(uShade, uKeyCol, .80) + base * uLampCol * .35 * exp(-length(uLamp - vW) / uLampR), uSoft) + edge; // 얼굴은 그늘이 져도 표정이 읽히게
  if (uSheen > 0.) { vec3 h = normalize(uKeyDir + v); c += uSheen * uKeyCol * smoothstep(.90, .97, dot(n, h) + (texture(tNoise, vec2(vUv.x * 2.4, vUv.y * .2)).g - .5) * .28); }
  // 머리카락의 결은 먹 사이로 비치는 옅은 선이다
  c = mix(c, mix(vec3(.045, .048, .07), c + vec3(.085, .095, .125), uPale), ink * .82);
#ifdef LANTERN
  // 비단 안쪽의 촛불: 가운데가 밝고 가장자리로 색이 짙어진다
  float core = pow(max(dot(n, v), 0.), 1.6) * (1. - .55 * pow(abs(vUv.y - .5) * 2., 2.)) * mix(1., .40, t);
  c = base * (.62 + .25 * uGlow) + vec3(1., .74, .34) * core * uGlow * 1.05;
  c = mix(c, vec3(.12, .05, .05), ink * .5);
#endif
  gColor = vec4(c, uGlow * .55);
  vec3 vn = normalize(mat3(viewMatrix) * n);
  gInfo = vec4(vn.xy, uId + uCrease * .875, vZ);
}`;

const V3 = (a, d = [1, 1, 1]) => ({ value: new THREE.Vector3(...(a || d)) });
const V4 = (a, d = [0, 0, 0, 0]) => ({ value: new THREE.Vector4(...(a || d)) });

export class Wardrobe {
  constructor(stage) {
    this.shared = { ...light, tNoise: { value: stage.noise }, uEye: { value: new THREE.Vector3() }, uInkFade: { value: 0 } };
    this.next = 1; this.nextThin = 480; // 식별번호. 새가 300–470을 쓰고, 300번부터는 선이 가늘다
    this.blank = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.blank.needsUpdate = true;
  }
  ink(o) {
    const id = o.id ?? (o.thin ? this.nextThin++ : this.next++);
    const m = new THREE.RawShaderMaterial({
      defines: { ...(o.tinted && { TINTED: 1 }), ...(o.lantern && { LANTERN: 1 }) },
      glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: o.side ?? THREE.DoubleSide,
      uniforms: {
        ...this.shared, ...(o.tinted && { uBend: { value: new THREE.Vector4(...o.bend, 0, 0) }, uBreath: { value: 0 } }), uId: { value: id }, uColA: V3(o.color), uColB: V3(o.to || o.color), uTrim: V3(o.trim), uGrad: V4(o.grad, [0, 1, 0.3, 0]),
        uFold: V4(o.fold), uTrimAt: V4(o.trimAt), uCrease: { value: o.crease ?? 0.5 }, uRim: { value: o.rim ?? 1 }, uGlow: { value: o.glow ?? 0 }, uSheen: { value: o.sheen ?? 0 }, uSoft: { value: o.soft ?? 0 }, uPale: { value: o.pale ? 1 : 0 },
        uFaceOn: { value: o.face ? 1 : 0 }, tFace: { value: o.face || this.blank }, uFaceBox: V4(o.faceBox, [0, 0, 1, 1]),
      },
    });
    return m;
  }
}

// rows × cols 격자를 매 프레임 다시 빚는 면. 소매·바지·치마·띠가 모두 이것이다
export class Loft extends THREE.Mesh {
  constructor(rows, cols, material, closed = true) {
    super(new THREE.BufferGeometry(), material);
    this.rows = rows; this.cols = cols; this.closed = closed;
    const w = this.w = cols + 1, n = rows * w, idx = [];
    this.P = new Float32Array(n * 3); this.N = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2);
    for (let i = 0; i < rows; i++) for (let j = 0; j < w; j++) {
      uv[(i * w + j) * 2] = j / cols; uv[(i * w + j) * 2 + 1] = i / (rows - 1);
      if (i < rows - 1 && j < cols) { const a = i * w + j; idx.push(a, a + 1, a + w, a + w, a + 1, a + w + 1); }
    }
    const g = this.geometry, dyn = (a, s) => { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); return b; };
    g.setAttribute('position', dyn(this.P, 3)); g.setAttribute('normal', dyn(this.N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    this.frustumCulled = false;
  }
  // fn(v, u, out, i, j): v는 길이 방향, u는 둘레 방향
  shape(fn) {
    const { rows, cols, w, P } = this, o = [0, 0, 0];
    for (let i = 0; i < rows; i++) for (let j = 0; j <= cols; j++) {
      const k = (i * w + j) * 3;
      if (this.closed && j === cols) { const q = i * w * 3; P[k] = P[q]; P[k + 1] = P[q + 1]; P[k + 2] = P[q + 2]; continue; }
      fn(i / (rows - 1), j / cols, o, i, j);
      P[k] = o[0]; P[k + 1] = o[1]; P[k + 2] = o[2];
    }
    this.normals();
    return this;
  }
  normals() {
    const { rows, cols, w, P, N, closed } = this;
    for (let i = 0; i < rows; i++) for (let j = 0; j <= cols; j++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(rows - 1, i + 1);
      const j0 = j === 0 ? (closed ? cols - 1 : 0) : j - 1, j1 = j === cols ? (closed ? 1 : cols) : j + 1;
      const a = (i0 * w + j) * 3, b = (i1 * w + j) * 3, c = (i * w + j0) * 3, d = (i * w + j1) * 3, k = (i * w + j) * 3;
      const ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], az = P[b + 2] - P[a + 2], bx = P[d] - P[c], by = P[d + 1] - P[c + 1], bz = P[d + 2] - P[c + 2];
      let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx;
      const l = Math.hypot(x, y, z) || 1;
      N[k] = x / l; N[k + 1] = y / l; N[k + 2] = z / l;
    }
    this.geometry.attributes.position.needsUpdate = true; this.geometry.attributes.normal.needsUpdate = true;
  }
}

// ── 벡터 도우미(배열) ──
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm3 = (a) => { const l = len3(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// 두 마디 팔다리: 어깨·손목(엉덩이·발목) 사이에서 팔꿈치(무릎) 자리를 구한다
export function joint(a, b, l1, l2, pole) {
  const d = sub(b, a), L = Math.min(len3(d), (l1 + l2) * 0.999), dir = norm3(d);
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  let p = sub(pole, [dir[0] * dot3(pole, dir), dir[1] * dot3(pole, dir), dir[2] * dot3(pole, dir)]);
  p = norm3(p);
  return [a[0] + dir[0] * x + p[0] * h, a[1] + dir[1] * x + p[1] * h, a[2] + dir[2] * x + p[2] * h];
}

// a–k–b를 지나는 굽은 대롱. radius(v) → [앞뒤, 좌우, 처짐]
export function limb(loft, a, k, b, side, radius) {
  const frames = [], bend = loft.bend ?? 0.16; // 관절 둘레만 둥글게 굽힌다
  for (let i = 0; i < loft.rows; i++) {
    const t = Math.pow(i / (loft.rows - 1), loft.skew || 1);
    let p, T;
    if (t < 0.5 - bend) { p = mix3(a, k, t * 2); T = norm3(sub(k, a)); } else if (t > 0.5 + bend) { p = mix3(k, b, t * 2 - 1); T = norm3(sub(b, k)); } else {
      const e = (t - 0.5 + bend) / (2 * bend), s = 1 - e, A = mix3(a, k, 1 - 2 * bend), C = mix3(k, b, 2 * bend);
      p = [0, 1, 2].map((q) => s * s * A[q] + 2 * s * e * k[q] + e * e * C[q]);
      T = norm3([0, 1, 2].map((q) => s * (k[q] - A[q]) + e * (C[q] - k[q])));
    }
    const N = norm3(cross3(side, T)), B = cross3(T, N);
    frames.push([p, N, B, radius(t)]);
  }
  loft.shape((v, u, o, i) => {
    const [p, N, B, r] = frames[i], A = u * TAU, ca = Math.cos(A), sa = Math.sin(A);
    for (let q = 0; q < 3; q++) o[q] = p[q] + N[q] * ca * r[0] + B[q] * sa * r[1];
    if (r[2]) { // 처짐: 아래를 향한 쪽일수록 중력으로 늘어진다
      const down = Math.max(0, -(N[1] * ca + B[1] * sa));
      o[1] -= r[2] * Math.pow(down, 1.4);
      if (r[3]) o[0] += r[3] * down;
    }
  });
  return frames;
}
