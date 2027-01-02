import * as THREE from 'three';

// ---- shared uniforms: one object, every material points at the same {value} ------------------------------
export const NL = 14;
const v4s = n => Array.from({ length: n }, () => new THREE.Vector4());
export const U = {
  uT: { value: 0 }, uCam: { value: new THREE.Vector3() },
  uNoise: { value: null },
  // torches: xyz = position, w = intensity. A = corridor, B = hall
  uTA: { value: v4s(NL) }, uTB: { value: v4s(NL) }, uNA: { value: 0 }, uNB: { value: 0 },      // ... and how many of them burn
  uTCol: { value: new THREE.Color(1.0, 0.55, 0.245) },
  // jungle light
  uSun: { value: new THREE.Vector3(-0.50, 0.80, 0.33).normalize() }, uSunCol: { value: new THREE.Color(1.0, 0.86, 0.60).multiplyScalar(7.0) },
  uSunMat: { value: new THREE.Matrix4() }, uSunMap: { value: null }, uGobo: { value: null },
  uAmbHi: { value: new THREE.Color(0.40, 0.52, 0.40).multiplyScalar(0.85) }, uAmbLo: { value: new THREE.Color(0.050, 0.065, 0.035) },
  uJ: { value: 1 }, uGx: { value: new THREE.Vector3() }, uGy: { value: new THREE.Vector3() }, uG0: { value: new THREE.Vector2() },
  // the shaft in the hall: a point on its axis, direction of travel, colour, radius
  uShP: { value: new THREE.Vector3() }, uShD: { value: new THREE.Vector3(0, -1, 0) }, uShC: { value: new THREE.Color(0, 0, 0) }, uShR: { value: 1.3 }, uShMask: { value: null },
  uShX: { value: new THREE.Vector3(1, 0, 0) }, uShY: { value: new THREE.Vector3(0, 0, 1) },
  uPool: { value: new THREE.Vector4() },                 // light pool on the altar: xyz, intensity of its bounce
  // light that leaks through the opening door: z plane, half width of the gap, strength
  uDoor: { value: new THREE.Vector4(-15, 0, 0, 0) },
  uHallC: { value: new THREE.Vector3() },                 // centre of the hall on its floor
  uHush: { value: 1 },                                    // how much of the soft room light is left: the hall steps back as the lens closes in on the gold
  uGlow: { value: 0 },                                    // light the gold throws on its surroundings
  uClip: { value: -100 },                                // corridor pieces behind the door plane are cut
  // textures
  uStA: { value: null }, uStN: { value: null }, uStM: { value: null }, uMoss: { value: null },
};
{ const s = U.uSun.value; U.uGx.value.set(s.z, 0, -s.x).normalize(); U.uGy.value.crossVectors(s, U.uGx.value); const h = new THREE.Vector3(0.1, 2.95, -5.9); U.uG0.value.set(h.dot(U.uGx.value), h.dot(U.uGy.value)); }
export const pick = (...names) => Object.fromEntries(names.map(n => [n, U[n]]));

// ---- small helpers ---------------------------------------------------------------------------------------
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const P = new Uint8Array(512); { const r = rng(7); const p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
const G3 = [[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]];
export function noise3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z;
  const f = t => t * t * t * (t * (t * 6 - 15) + 10), u = f(x), v = f(y), w = f(z), i = X & 255, j = Y & 255, k = Z & 255;
  const g = (a, b, c, dx, dy, dz) => { const q = G3[P[P[P[a & 255] + (b & 255)] + (c & 255)] % 12]; return q[0] * dx + q[1] * dy + q[2] * dz; };
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(g(i, j, k, x, y, z), g(i + 1, j, k, x - 1, y, z), u), l(g(i, j + 1, k, x, y - 1, z), g(i + 1, j + 1, k, x - 1, y - 1, z), u), v),
    l(l(g(i, j, k + 1, x, y, z - 1), g(i + 1, j, k + 1, x - 1, y, z - 1), u), l(g(i, j + 1, k + 1, x, y - 1, z - 1), g(i + 1, j + 1, k + 1, x - 1, y - 1, z - 1), u), v), w);
}
export const fbm3 = (x, y, z, o = 3) => { let a = 0.5, s = 0; for (let i = 0; i < o; i++) { s += a * noise3(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; } return s; };

// ---- fullscreen passes -----------------------------------------------------------------------------------
const fsGeo = new THREE.BufferGeometry();
fsGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const fsCam = new THREE.Camera(), fsScene = new THREE.Scene(), fsMesh = new THREE.Mesh(fsGeo); fsMesh.frustumCulled = false; fsScene.add(fsMesh);
export const fsVert = /* glsl */`out vec2 vUv; void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy, 0., 1.); }`;
export function pass(frag, uniforms, defines = {}, glslOuts = 1) {
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: 'in vec3 position;' + fsVert, uniforms, defines,
    fragmentShader: `precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DShadow;\nin vec2 vUv;\nlayout(location=0) out vec4 o0;\n${glslOuts > 1 ? 'layout(location=1) out vec4 o1;\n' : ''}` + frag,
    depthTest: false, depthWrite: false, toneMapped: false,
  });
}
export function blit(renderer, mat, target) { fsMesh.material = mat; renderer.setRenderTarget(target); renderer.render(fsScene, fsCam); }
export { fsScene, fsCam, fsMesh };
export function rt(w, h, o = {}) {
  return new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), {
    type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false, ...o,
  });
}

// ---- tileable noise texture: R fbm, G fbm (other seed), B cellular, A low-frequency ----------------------
export function makeNoiseTexture(N = 256) {
  const d = new Uint8Array(N * N * 4), r = rng(11);
  const grid = (f, seed) => { const g = new Float32Array(f * f); const q = rng(seed); for (let i = 0; i < g.length; i++) g[i] = q(); return g; };
  const val = (g, f, x, y) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); const at = (i, j) => g[((j % f + f) % f) * f + ((i % f + f) % f)]; return (at(X, Y) * (1 - u) + at(X + 1, Y) * u) * (1 - v) + (at(X, Y + 1) * (1 - u) + at(X + 1, Y + 1) * u) * v; };
  const layers = (base, oct, seed) => Array.from({ length: oct }, (_, i) => [grid(base << i, seed + i), base << i, Math.pow(0.52, i)]);
  const A = layers(8, 5, 100), B = layers(8, 5, 200), C = layers(3, 4, 300);
  const cells = 14, cp = Array.from({ length: cells * cells }, () => [r(), r()]);
  const ev = (L, x, y) => { let s = 0, w = 0; for (const [g, f, a] of L) { s += a * val(g, f, x * f, y * f); w += a; } return s / w; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, i = (y * N + x) * 4;
    const ct = s => Math.max(0, Math.min(255, ((s - 0.5) * 1.9 + 0.5) * 255));
    d[i] = ct(ev(A, u, v)); d[i + 1] = ct(ev(B, u, v)); d[i + 3] = ct(ev(C, u, v));
    let m = 9; const cx = Math.floor(u * cells), cy = Math.floor(v * cells);
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = cp[((cy + b + cells) % cells) * cells + (cx + a + cells) % cells]; const dx = cx + a + p[0] - u * cells, dy = cy + b + p[1] - v * cells; m = Math.min(m, dx * dx + dy * dy); }
    d[i + 2] = Math.min(255, Math.sqrt(m) * 210);
  }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
