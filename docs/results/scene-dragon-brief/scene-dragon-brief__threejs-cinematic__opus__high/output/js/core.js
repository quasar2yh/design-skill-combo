// Shared uniforms, deterministic noise, atmosphere chunk, material patching.
import * as THREE from 'three';

export const DEG = Math.PI / 180;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const smoother = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };

// ---------- seeded RNG + 2D gradient noise (CPU) ----------
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const PERM = new Uint8Array(512);
{ const r = rng(1234); const p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]; }
const G2 = []; for (let i = 0; i < 256; i++) { const a = i / 256 * Math.PI * 2; G2.push([Math.cos(a), Math.sin(a)]); }
export function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  const X = xi & 255, Y = yi & 255;
  const g = (ix, iy, dx, dy) => { const h = G2[PERM[PERM[ix] + iy]]; return h[0] * dx + h[1] * dy; };
  const a = g(X, Y, xf, yf), b = g(X + 1, Y, xf - 1, yf), c = g(X, Y + 1, xf, yf - 1), d = g(X + 1, Y + 1, xf - 1, yf - 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 1.4142;
}
export function fbm2(x, y, oct = 5) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += a * noise2(x * f + i * 17.3, y * f - i * 9.1); f *= 2.03; a *= 0.5; } return s; }
export function ridged2(x, y, oct = 5) {
  let s = 0, a = 0.5, f = 1, w = 1;
  for (let i = 0; i < oct; i++) { let n = 1 - Math.abs(noise2(x * f + i * 31.7, y * f + i * 11.3)); n *= n; s += n * a * w; w = clamp(n * 1.6, 0, 1); f *= 2.07; a *= 0.5; }
  return s;
}

// ---------- shared uniforms ----------
export const U = {
  uTime: { value: 0 },
  uSunDir: { value: new THREE.Vector3(0, 0.05, -1).normalize() },
  uSunCol: { value: new THREE.Color(1, 0.6, 0.3) },
  uSunI: { value: 1 },
  uSunVis: { value: 1 },
  uSkyI: { value: 1 },
  uDawn: { value: 0 },          // 0 pre-dawn .. 1 morning
  uCamPos: { value: new THREE.Vector3() },
  uHazeK: { value: 1 },
  uNoise3: { value: null },
  uHeight: { value: null },
  uHeightRange: { value: new THREE.Vector4(-12000, -12000, 24000, 24000) },
  uCloudTop: { value: -300 },
};

// ---------- GLSL: noise + sky + atmosphere ----------
export const GLSL_COMMON = /* glsl */`
uniform float uTime; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform float uSunI; uniform float uSunVis;
uniform float uSkyI; uniform float uDawn; uniform vec3 uCamPos; uniform float uHazeK;
float hash13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float vnoise3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash13(i), hash13(i+vec3(1,0,0)), f.x), mix(hash13(i+vec3(0,1,0)), hash13(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i+vec3(0,0,1)), hash13(i+vec3(1,0,1)), f.x), mix(hash13(i+vec3(0,1,1)), hash13(i+vec3(1,1,1)), f.x), f.y), f.z); }
float hgPhase(float c, float g){ float g2 = g*g; return (1.0-g2)/(4.0*3.14159*pow(max(1.0+g2-2.0*g*c, 1e-4), 1.5)); }
// distant cumulus bank on the horizon: top elevation (radians-ish, as dir.y) per azimuth
float bankTop(vec3 d){ float az = atan(d.x, -d.z);
  return 0.0105 + 0.0060*sin(az*5.0+1.3) + 0.0035*sin(az*13.0+0.4) + 0.0018*sin(az*31.0+2.0); }
// sky radiance for a direction (no sun disk, no clouds)
vec3 skyBase(vec3 d){
  float mu = dot(d, uSunDir);
  float el = max(d.y, 0.0);
  float sa = max(dot(normalize(vec3(d.x,0.0,d.z)+1e-5), normalize(vec3(uSunDir.x,0.0,uSunDir.z)+1e-5)), 0.0);
  vec3 zen = mix(vec3(0.030,0.050,0.115), vec3(0.11,0.22,0.46), uDawn);
  vec3 horAway = mix(vec3(0.22,0.20,0.30), vec3(0.62,0.62,0.70), uDawn);
  vec3 horSun = mix(vec3(1.05,0.42,0.16), vec3(1.30,0.82,0.52), uDawn);
  vec3 hor = mix(horAway, horSun, pow(sa, 3.0));
  // belt of venus: pink band away from sun above the earth shadow
  float away = pow(max(-dot(normalize(vec3(d.x,0.0,d.z)), normalize(vec3(uSunDir.x,0.0,uSunDir.z))), 0.0), 2.0);
  hor += vec3(0.30,0.14,0.16)*away*smoothstep(0.0,0.06,el)*(1.0-smoothstep(0.06,0.20,el))*(1.0-uDawn*0.6);
  float g = pow(1.0-el, 5.0);
  vec3 c = mix(zen, hor, g);
  // mie glow around the sun, broad warm lobe
  c += uSunCol*(hgPhase(mu, 0.80)*0.10 + hgPhase(mu, 0.35)*0.30)*(0.35+0.65*uSunVis);
  c += vec3(1.0,0.55,0.25)*pow(max(mu,0.0), 6.0)*0.35*(1.0-el);
  return c*uSkyI;
}
vec3 hazeCol(vec3 d){ vec3 dd = normalize(vec3(d.x, 0.015, d.z)); return skyBase(dd)*0.92; }
vec3 atmo(vec3 col, vec3 wp){
  vec3 v = wp - uCamPos; float dist = length(v); vec3 d = v/max(dist,1e-3);
  // uniform haze + height fog that thickens toward the cloud sea
  float H = 260.0, y0 = -300.0;
  float dens0 = 0.11e-4*uHazeK;
  float fy = 0.9e-4*uHazeK;
  float dy = v.y; float a = (uCamPos.y - y0)/H;
  float hi = abs(dy) > 0.5 ? (exp(-a) - exp(-(a + dy/H)))*H/dy : exp(-a);
  float od = dist*(dens0 + fy*hi);
  float f = 1.0 - exp(-od);
  vec3 sun = uSunCol*uSunI*uSunVis*hgPhase(dot(d,uSunDir), 0.6)*0.6;
  col = mix(col, hazeCol(d) + sun*0.25, f);
  float l = dot(col, vec3(0.2126,0.7152,0.0722));
  col *= min(1.0, 14.0/max(l, 1e-4));
  return col;
}
`;

// ---------- patch(): bind U + atmosphere into a three material ----------
let patchId = 0;
export function patch(mat, { vert = '', frag = '', fragHead = '', vertHead = '', key = '' } = {}) {
  const id = ++patchId;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, mat.userData.uniforms || {});
    sh.vertexShader = sh.vertexShader
      .replace('#include <fog_pars_vertex>', 'varying vec3 vWP; varying vec3 vWN; varying vec3 vRest;\n' + vertHead)
      .replace('#include <fog_vertex>', `
        { vec4 wp4 = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            wp4 = instanceMatrix * wp4;
          #endif
          vWP = (modelMatrix * wp4).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal); vRest = position; }
        ${vert}`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <fog_pars_fragment>', 'varying vec3 vWP; varying vec3 vWN; varying vec3 vRest;\n' + GLSL_COMMON + fragHead)
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb = atmo(gl_FragColor.rgb, vWP);');
    if (frag) sh.fragmentShader = frag(sh.fragmentShader);
    if (mat.userData.vfold) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = mix(position, aFold, uFold);').replace('varying vec3 vWP;', 'attribute vec3 aFold; uniform float uFold; varying vec3 vWP;');
    mat.userData.shader = sh;
  };
  mat.customProgramCacheKey = () => 'p' + id + key;
  return mat;
}

// ---------- 3D tileable noise volume (RG: perlin-worley, worley fbm) ----------
export function makeNoise3D(N = 64) {
  const data = new Uint8Array(N * N * N * 2);
  const r = rng(77);
  const grad = (P) => { const g = new Float32Array(P * P * P * 3); for (let i = 0; i < P * P * P; i++) { let x = r() * 2 - 1, y = r() * 2 - 1, z = r() * 2 - 1; const l = Math.hypot(x, y, z) || 1; g[i * 3] = x / l; g[i * 3 + 1] = y / l; g[i * 3 + 2] = z / l; } return g; };
  const perl = (P) => { const g = grad(P); return (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
    const f = t => t * t * t * (t * (t * 6 - 15) + 10); const u = f(xf), v = f(yf), w = f(zf);
    let s = 0;
    for (let c = 0; c < 8; c++) { const dx = c & 1, dy = (c >> 1) & 1, dz = (c >> 2) & 1;
      const ix = ((xi + dx) % P + P) % P, iy = ((yi + dy) % P + P) % P, iz = ((zi + dz) % P + P) % P; const gi = (ix + iy * P + iz * P * P) * 3;
      const dot = g[gi] * (xf - dx) + g[gi + 1] * (yf - dy) + g[gi + 2] * (zf - dz);
      s += dot * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w); }
    return s; }; };
  const worl = (P) => { const pts = new Float32Array(P * P * P * 3); for (let i = 0; i < pts.length; i++) pts[i] = r(); return (x, y, z) => {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let md = 9;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const cx = xi + a, cy = yi + b, cz = zi + c; const ix = ((cx % P) + P) % P, iy = ((cy % P) + P) % P, iz = ((cz % P) + P) % P; const pi = (ix + iy * P + iz * P * P) * 3;
      const dx = cx + pts[pi] - x, dy = cy + pts[pi + 1] - y, dz = cz + pts[pi + 2] - z; const d = dx * dx + dy * dy + dz * dz; if (d < md) md = d; }
    return Math.sqrt(md); }; };
  const p4 = perl(4), p8 = perl(8), p16 = perl(16), w4 = worl(4), w8 = worl(8), w16 = worl(16), w32 = worl(32);
  let k = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, w = z / N;
    let pf = p4(u * 4, v * 4, w * 4) * 0.6 + p8(u * 8, v * 8, w * 8) * 0.3 + p16(u * 16, v * 16, w * 16) * 0.15;
    pf = pf * 0.9 + 0.5;
    const wf4 = 1 - w4(u * 4, v * 4, w * 4);
    const pw = clamp(pf + (wf4 - 1) * 0.55 + 0.25, 0, 1) * 0.75 + wf4 * 0.25;
    const wf = (1 - w8(u * 8, v * 8, w * 8)) * 0.55 + (1 - w16(u * 16, v * 16, w * 16)) * 0.3 + (1 - w32(u * 32, v * 32, w * 32)) * 0.15;
    data[k++] = clamp(pw, 0, 1) * 255; data[k++] = clamp(wf, 0, 1) * 255;
  }
  const tex = new THREE.Data3DTexture(data, N, N, N);
  tex.format = THREE.RGFormat; tex.type = THREE.UnsignedByteType;
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping; tex.unpackAlignment = 1; tex.needsUpdate = true;
  return tex;
}

// fullscreen pass helper
const fsGeo = new THREE.BufferGeometry();
fsGeo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
export class Pass {
  constructor(frag, uniforms = {}) {
    this.mat = new THREE.ShaderMaterial({
      uniforms, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy*0.5+0.5; gl_Position = vec4(position.xy,0.0,1.0); }',
      fragmentShader: frag, glslVersion: THREE.GLSL3,
    });
    this.mesh = new THREE.Mesh(fsGeo, this.mat); this.mesh.frustumCulled = false;
    this.scene = new THREE.Scene(); this.scene.add(this.mesh);
    this.u = this.mat.uniforms;
  }
  render(renderer, target) { renderer.setRenderTarget(target); renderer.render(this.scene, fsCam); }
}
