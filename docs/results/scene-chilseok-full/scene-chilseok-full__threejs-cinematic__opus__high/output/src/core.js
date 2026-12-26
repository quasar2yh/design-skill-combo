// Shared uniforms, GLSL chunks and the toon (ink-wash) material factory.
import * as THREE from 'three';

THREE.ColorManagement.enabled = false; // all colours are authored as display values

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// One uniform object bound into every scene material.
export const U = {
  uTime: { value: 0 },
  uRes: { value: new THREE.Vector2(1920, 1080) },
  uMoonDir: { value: v3(0.835, 0.53, 0.147).normalize() },
  uMoonCol: { value: v3(0.5, 0.58, 0.78) },
  uAmb: { value: v3(0.2, 0.24, 0.4) },
  uLanternPos: { value: v3(0, -100, 0) },
  uLanternCol: { value: v3(1.0, 0.62, 0.3) },
  uLanternI: { value: 0 },
  uRim: { value: 0.2 },
  uRimCol: { value: v3(0.75, 0.8, 0.95) },
  uHazeCol: { value: v3(0.09, 0.115, 0.21) },
  uHazeDist: { value: 380 },
  uTipGlint: { value: 1 },
  uFlap: { value: 0 },
  uSkyAng: { value: 0 },
  uPole: { value: v3(-0.5, 0.6, -0.62).normalize() },
  uTrail: { value: 0 },
  uSkyClock: { value: 0 },
  uPxScale: { value: 1 },
  uRain: { value: 0 },
  uMoonDisk: { value: v3(0.29, 0.15, -0.945).normalize() },
};

export const NOISE = /* glsl */ `
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash12(i), hash12(i+vec2(1,0)), u.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), u.x), u.y); }
float vnoise3(vec3 p){ vec3 i = floor(p), f = fract(p); vec3 u = f*f*(3.0-2.0*f);
  float a = mix(mix(hash13(i), hash13(i+vec3(1,0,0)), u.x), mix(hash13(i+vec3(0,1,0)), hash13(i+vec3(1,1,0)), u.x), u.y);
  float b = mix(mix(hash13(i+vec3(0,0,1)), hash13(i+vec3(1,0,1)), u.x), mix(hash13(i+vec3(0,1,1)), hash13(i+vec3(1,1,1)), u.x), u.y);
  return mix(a, b, u.z); }
float fbm2(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a*vnoise(p); p = p*2.03 + vec2(17.1, 9.3); a *= 0.5; } return s / 0.97; }
float fbm3(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a*vnoise3(p); p = p*2.07 + vec3(17.1, 9.3, 4.7); a *= 0.5; } return s / 0.94; }
float billow2(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a*(1.0 - abs(2.0*vnoise(p) - 1.0)); p = p*2.1 + vec2(5.3, 1.7); a *= 0.5; } return s / 0.94; }
float luma(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
vec3 rotA(vec3 v, vec3 k, float a){ float c = cos(a), s = sin(a); return v*c + cross(k, v)*s + k*dot(k, v)*(1.0 - c); }
`;

export const LIGHT = /* glsl */ `
uniform vec3 uMoonDir; uniform vec3 uMoonCol; uniform vec3 uAmb;
uniform vec3 uLanternPos; uniform vec3 uLanternCol; uniform float uLanternI;
uniform float uRim; uniform vec3 uRimCol; uniform vec3 uHazeCol; uniform float uHazeDist;
// Cel shading: two moon bands, three lantern bands (rings of light), a hard fresnel rim.
vec3 toonLight(vec3 base, vec3 N, vec3 P, vec3 V){
  float nm = dot(N, uMoonDir);
  float moon = smoothstep(-0.08, 0.02, nm)*0.55 + smoothstep(0.42, 0.50, nm)*0.45;
  vec3 Ld = uLanternPos - P; float ld = length(Ld); vec3 L = Ld / max(ld, 1e-3);
  float le = (clamp(dot(N, L), 0.0, 1.0)*0.75 + 0.25) * uLanternI / (1.0 + ld*ld*0.55);
  float lan = smoothstep(0.05, 0.08, le)*0.40 + smoothstep(0.22, 0.27, le)*0.35 + smoothstep(0.6, 0.68, le)*0.4;
  vec3 light = uAmb + uMoonCol*moon + uLanternCol*lan;
  float fr = 1.0 - clamp(dot(N, V), 0.0, 1.0);
  float rim = smoothstep(0.58, 0.66, fr) * uRim;
  return base*light + uRimCol*rim*(0.35 + 0.65*luma(base));
}
vec3 applyHaze(vec3 col, vec3 P){
  float d = length(P - cameraPosition);
  float f = 1.0 - exp(-d / uHazeDist);
  f = max(f, smoothstep(-3.0, -16.0, P.y) * 0.55);
  return mix(col, uHazeCol, clamp(f, 0.0, 0.94));
}
`;

// Fragment outputs: colour + G-info (view normal xy, view depth, object id) for the ink-line pass.
export const OUTS = /* glsl */ `
layout(location = 0) out highp vec4 outColor;
layout(location = 1) out highp vec4 outInfo;
void writeInfo(vec3 Nw, vec3 P, float id){
  vec3 nv = normalize(mat3(viewMatrix) * Nw);
  outInfo = vec4(nv.xy, -(viewMatrix * vec4(P, 1.0)).z, id);
}
`;

const TOON_VERT = /* glsl */ `
uniform float uT; uniform float uWalk; uniform vec3 uWindL; uniform float uTop; uniform float uLen;
out vec3 vWP; out vec3 vN; out vec3 vOP; out vec2 vUv;
void main(){
  vec3 p = position; vec3 n = normal; vUv = uv;
#ifdef SKIRT
  float h = clamp((uTop - p.y) / uLen, 0.0, 1.0);
  float ang = atan(p.z, p.x);
  float h2 = h*h;
  p.z += h2 * 0.07 * sin(uWalk);
  p.x += h2 * 0.02 * sin(uWalk*2.0);
  p.xz += uWindL.xz * h2 * (0.075 + 0.04*sin(ang*3.0 + uT*5.0 + p.y*3.0));
  float rip = h2*h * 0.06 * sin(ang*7.0 - uT*7.0 + uWalk);
  p.xz *= 1.0 + rip;
  p.y += abs(uWindL.x) * h2 * h * 0.03;
#endif
  vOP = p;
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWP = wp.xyz;
  vN = normalize(transpose(inverse(mat3(modelMatrix))) * n);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const TOON_FRAG = /* glsl */ `
uniform vec2 uCloudY; uniform vec3 uColor; uniform vec3 uColor2; uniform vec3 uEmis; uniform float uId; uniform float uDis; uniform vec3 uDisCol; uniform float uSeed;
in vec3 vWP; in vec3 vN; in vec3 vOP; in vec2 vUv;
${NOISE}
${LIGHT}
${OUTS}
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vWP);
  float edge = 0.0;
#ifdef DISSOLVE
  if (uDis > 0.0){
    float dn = fbm3(vOP*9.0 + uSeed);
    float th = uDis*1.15 - 0.08;
    if (dn < th) discard;
    edge = 1.0 - smoothstep(th, th + 0.07, dn);
  }
#endif
  vec3 base = uColor;
#ifdef GRAD
  base = mix(uColor, uColor2, smoothstep(0.0, 1.0, vUv.x));
#endif
  base *= 0.9 + 0.2*vnoise3(vOP*4.0 + uSeed);   // pigment unevenness
  vec3 col = toonLight(base, N, vWP, V) + uEmis;
#ifdef CLOUD
  // ink-wash cloud: pale lit crown fading into the night at the base, soft banding, no hard shading
  float hy = smoothstep(uCloudY.x, uCloudY.y, vWP.y + 0.35*(vnoise3(vWP*0.7) - 0.5));
  float lit = smoothstep(-0.2, 0.6, dot(N, normalize(uMoonDir + vec3(0.0, 1.2, 0.0))));
  float band = floor((hy*0.75 + lit*0.35) * 3.0 + 0.5) / 3.0;
  col = mix(uHazeCol*0.9, base, clamp(band, 0.0, 1.0));
#endif
  col += uDisCol * edge * 3.0;
  col = applyHaze(col, vWP);
  outColor = vec4(col, 1.0);
  writeInfo(N, vWP, uId);
}`;

let idCounter = 1;
export function nextId() { idCounter = (idCounter % 60) + 1; return idCounter / 64; }

export function toonMat(o = {}) {
  const defines = {};
  if (o.skirt) defines.SKIRT = '';
  if (o.dissolve) defines.DISSOLVE = '';
  if (o.grad) defines.GRAD = '';
  if (o.cloud) defines.CLOUD = '';
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    defines,
    uniforms: {
      ...U,
      uColor: { value: v3(...(o.color || [0.5, 0.5, 0.5])) },
      uColor2: { value: v3(...(o.color2 || o.color || [0.5, 0.5, 0.5])) },
      uEmis: { value: v3(...(o.emis || [0, 0, 0])) },
      uId: { value: o.id ?? nextId() },
      uDis: { value: 0 },
      uDisCol: { value: v3(...(o.disCol || [1.0, 0.8, 0.45])) },
      uSeed: { value: ((idCounter * 7.31) % 10) },
      uT: { value: 0 }, uWalk: { value: 0 }, uWindL: { value: v3() },
      uTop: { value: 0 }, uLen: { value: 1 }, uCloudY: { value: new THREE.Vector2(...(o.cloudY || [-3, 0.5])) },
    },
    vertexShader: TOON_VERT,
    fragmentShader: TOON_FRAG,
    side: o.side ?? THREE.FrontSide,
  });
  return m;
}

// Fullscreen pass helper.
const fsGeo = new THREE.PlaneGeometry(2, 2);
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
export class Pass {
  constructor(frag, uniforms = {}) {
    this.mat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms,
      vertexShader: `out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `in vec2 vUv; layout(location = 0) out highp vec4 outColor;\n${NOISE}\n${frag}`,
      depthTest: false, depthWrite: false,
    });
    this.mesh = new THREE.Mesh(fsGeo, this.mat);
    this.mesh.frustumCulled = false;
    this.scene = new THREE.Scene();
    this.scene.add(this.mesh);
    this.u = this.mat.uniforms;
  }
  render(renderer, target) {
    renderer.setRenderTarget(target);
    renderer.render(this.scene, fsCam);
  }
}

// Deterministic RNG.
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

// Bridge arch: deck top height along x (bridge spans x = -24..24).
export const BRIDGE_HALF = 24;
export const ARCH = 4.0;
export function deckY(x) {
  const u = x / BRIDGE_HALF;
  return Math.abs(u) < 1 ? ARCH * (1 - u * u) : 0;
}
// Cloud islands at both ends (ellipsoids): top surface height.
export const ISLAND = { cx: 26.8, cy: -0.95, rx: 4.4, ry: 1.0 };
export function islandTop(x) {
  const dx = (Math.abs(x) - ISLAND.cx) / ISLAND.rx;
  if (Math.abs(dx) >= 1) return -10;
  return ISLAND.cy + ISLAND.ry * Math.sqrt(1 - dx * dx);
}
// Height where feet stand.
export function groundY(x) {
  const d = Math.abs(x) < BRIDGE_HALF ? deckY(x) + 0.1 : -10;
  return Math.max(d, islandTop(x) + 0.02);
}
