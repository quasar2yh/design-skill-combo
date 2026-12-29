// Small helpers around three.js: shared uniforms, fullscreen passes, render targets.
import * as THREE from 'three';

export const U = {};                                  // uniforms shared by every material and pass
export const uni = (name, value) => (U[name] ??= { value });
export const v2 = (x = 0, y = 0) => new THREE.Vector2(x, y);
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const v4 = (x = 0, y = 0, z = 0, w = 0) => new THREE.Vector4(x, y, z, w);

const FS_VERT = /* glsl */`in vec3 position; out vec2 vUv; void main(){ vUv = position.xy*0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const PRE = /* glsl */`precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D; precision highp sampler2DShadow;
vec3 nrm(vec3 v){ return v*inversesqrt(max(dot(v, v), 1e-12)); }
bool bad(vec3 c){ uvec3 b = floatBitsToUint(c) & 0x7f800000u; return any(equal(b, uvec3(0x7f800000u))); }     // NaN or infinity, tested on the bits (comparisons get optimised away)
`;

// a material is given its own uniforms plus every shared uniform whose name appears in its source
export function mat(vert, frag, uniforms = {}, opt = {}) {
  const src = vert + frag, u = { ...uniforms };
  for (const k of Object.keys(U)) if (!(k in u) && new RegExp(`\\b${k}\\b`).test(src)) u[k] = U[k];
  return new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: PRE + vert, fragmentShader: PRE + frag, uniforms: u, ...opt });
}
export const pass = (frag, uniforms = {}, opt = {}) => mat(FS_VERT, 'in vec2 vUv;\n' + frag, uniforms, { depthTest: false, depthWrite: false, ...opt });

export class Quad {
  constructor(renderer) {
    this.r = renderer; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.mesh = new THREE.Mesh(g); this.mesh.frustumCulled = false; this.scene.add(this.mesh);
  }
  draw(material, target = null, layer = 0) { this.mesh.material = material; this.r.setRenderTarget(target, layer); this.r.render(this.scene, this.cam); }
}

export function target(w, h, opt = {}) {
  const { type = THREE.HalfFloatType, format = THREE.RGBAFormat, filter = THREE.LinearFilter, ...rest } = opt;
  const t = new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type, format, minFilter: filter, magFilter: filter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, ...rest });
  for (const x of t.textures) x.colorSpace = THREE.NoColorSpace;
  return t;
}

export const HASH = /* glsl */`
float h11(float p){ p = fract(p*0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz)*q.zy); }
vec3 h33(vec3 p){ p = fract(p*vec3(0.1031,0.1030,0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx)*p.zyx); }
float h31(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y)*p.z); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`;

// ---------- small maths kit used by the timeline ----------
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smoother = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const ease = (t) => { t = clamp(t); return .5 - .5 * Math.cos(Math.PI * t); };                // sine ease-in-out
export const easeSpan = (a, b, x) => ease((x - a) / (b - a));
// spring-like settle: rises to 1, overshoots by `o`, comes back (used by the wings)
export const overshoot = (t, o = .12, f = 1.15) => { if (t <= 0) return 0; const k = 3.4 / f; return 1 - Math.exp(-k * t) * (Math.cos(f * Math.PI * t) + (k / (f * Math.PI)) * Math.sin(f * Math.PI * t)) * (1 + o * 0); };
// piecewise curve through [t, value] keys, monotone-safe smooth interpolation; value may be a number or array
export function keys(K, t) {
  if (t <= K[0][0]) return K[0][1]; const n = K.length; if (t >= K[n - 1][0]) return K[n - 1][1];
  let i = 0; while (t > K[i + 1][0]) i++; const [a, va, ea] = K[i], [b, vb] = K[i + 1]; let u = (t - a) / (b - a); u = ea === 'lin' ? u : ea === 'in' ? u * u : ea === 'out' ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u);
  return Array.isArray(va) ? va.map((v, k) => lerp(v, vb[k], u)) : lerp(va, vb, u);
}
// C1 curve through keys (Catmull-Rom in time) for positions that must not stop at every key
export function curve(K, t) {
  const n = K.length; if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1];
  let i = 0; while (t > K[i + 1][0]) i++; const p0 = K[Math.max(i - 1, 0)], p1 = K[i], p2 = K[i + 1], p3 = K[Math.min(i + 2, n - 1)], h = p2[0] - p1[0], u = (t - p1[0]) / h, u2 = u * u, u3 = u2 * u;
  const f = (a, b, c, d) => { const m1 = p2[0] === p0[0] ? 0 : (c - a) / (p2[0] - p0[0]) * h, m2 = p3[0] === p1[0] ? 0 : (d - b) / (p3[0] - p1[0]) * h; return (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c + (u3 - u2) * m2; };
  return Array.isArray(p1[1]) ? p1[1].map((_, k) => f(p0[1][k], p1[1][k], p2[1][k], p3[1][k])) : f(p0[1], p1[1], p2[1], p3[1]);
}
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
