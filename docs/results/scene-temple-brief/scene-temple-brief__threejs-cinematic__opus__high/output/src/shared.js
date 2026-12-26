// Shared uniforms, GLSL helpers and the material patch that binds them into every scene material.
import * as THREE from 'three';

// ---- world layout (metres). Entrance faces +z, the take travels toward -z. ----
export const LAYOUT = {
  floorC: 3.6,              // corridor floor height
  floorR: 0.6,              // treasure room floor height
  corrHalf: 1.5,            // corridor half width
  capY: 8.0,                // corridor capstone underside
  roomZ: [-39, -21],
  roomHalf: 8,
  roomRoof: 9.0,
  idol: new THREE.Vector3(0, 3.0, -31.5),
  gaps: [-3.6, -6.9, -9.9, -14.3],   // capstone gaps (centre z)
};

// direction TOWARD the sun (elevation ~56 deg, behind the temple)
const SUN = new THREE.Vector3(-0.12, 0.83, -0.545).normalize();

export const U = {
  uT: { value: 0 },
  uSunDir: { value: SUN },
  uSunCol: { value: new THREE.Vector3(1.0, 0.83, 0.62) },
  uSunI: { value: 6.0 },
  uHazeA: { value: new THREE.Vector3(0.10, 0.135, 0.12) },   // humid green-grey away from the sun
  uHazeS: { value: new THREE.Vector3(0.62, 0.56, 0.42) },   // warm toward the sun
  uFogDens: { value: 0.0065 },
  uInHaze: { value: new THREE.Vector3(0.004, 0.0035, 0.003) },
  uInDens: { value: 0.035 },
  uCMin: { value: new THREE.Vector3(-1.5, 0.5, -21.0) },
  uCMax: { value: new THREE.Vector3(1.5, 8.0, 0.5) },
  uRMin: { value: new THREE.Vector3(-8.0, 0.5, -39.0) },
  uRMax: { value: new THREE.Vector3(8.0, 9.0, -21.0) },
  uSunShadow: { value: null },
  uSunMat: { value: new THREE.Matrix4() },
  uBP: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -100, 0, 1)) },
  uBC: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) },
  // per-material defaults (overridden through patch(..., {uniforms}))
  uMoss: { value: 0.0 },
  uEnvKeep: { value: 0.0 },
  uWind: { value: 0.0 },
  uTrans: { value: 0.0 },
  uTint: { value: new THREE.Vector3(1, 1, 1) },
  uGlyphY: { value: new THREE.Vector2(-100, -100) },
};

export const GLSL_COMMON = /* glsl */`
uniform float uT;
uniform vec3 uSunDir, uSunCol, uHazeA, uHazeS, uInHaze, uTint;
uniform float uSunI, uFogDens, uInDens, uMoss, uEnvKeep, uWind, uTrans;
uniform vec3 uCMin, uCMax, uRMin, uRMax;
uniform vec2 uGlyphY;
uniform vec4 uBP[8];
uniform vec3 uBC[8];
uniform mat4 uSunMat;
uniform sampler2DShadow uSunShadow;
varying vec3 vWPos;
varying vec3 vWNrm;

float hash11(float p){ p = fract(p*0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y)*p3.z); }
float hash13(vec3 p3){ p3 = fract(p3*0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y)*p3.z); }
float vnoise(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  float a = hash13(i), b = hash13(i + vec3(1,0,0)), c = hash13(i + vec3(0,1,0)), d = hash13(i + vec3(1,1,0));
  float e = hash13(i + vec3(0,0,1)), g = hash13(i + vec3(1,0,1)), h = hash13(i + vec3(0,1,1)), k = hash13(i + vec3(1,1,1));
  return mix(mix(mix(a,b,f.x), mix(c,d,f.x), f.y), mix(mix(e,g,f.x), mix(h,k,f.x), f.y), f.z);
}
float fbm3(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a*vnoise(p); p = p*2.03 + 17.1; a *= 0.5; } return s; }
bool inBox(vec3 p, vec3 a, vec3 b, float m){ return all(greaterThan(p, a - m)) && all(lessThan(p, b + m)); }
bool inInterior(vec3 p){ return inBox(p, uCMin, uCMax, 0.0) || inBox(p, uRMin, uRMax, 0.0); }
float segBox(vec3 ro, vec3 rd, float L, vec3 bmin, vec3 bmax){
  vec3 inv = 1.0/(rd + vec3(1e-6));
  vec3 t0 = (bmin - ro)*inv, t1 = (bmax - ro)*inv;
  vec3 tn = min(t0, t1), tf = max(t0, t1);
  float a = max(max(tn.x, tn.y), max(tn.z, 0.0));
  float b = min(min(tf.x, tf.y), min(tf.z, L));
  return max(b - a, 0.0);
}
float sunVis(vec3 p){
  vec4 sc = uSunMat*vec4(p, 1.0);
  if (sc.x < 0.0 || sc.x > 1.0 || sc.y < 0.0 || sc.y > 1.0 || sc.z > 1.0) return 1.0;
  return texture(uSunShadow, vec3(sc.xy, sc.z - 0.0003));
}
`;

const GLSL_FRAG_FUNCS = /* glsl */`
float fillMask(vec3 P){
  if (inBox(P, uCMin, uCMax, 0.3)) return 0.008 + 0.992*exp(-max(uCMax.z - P.z, 0.0)/1.3);
  if (inBox(P, uRMin, uRMax, 0.5)) return 0.010;
  return 1.0;
}
vec3 bounce(vec3 P, vec3 N){
  vec3 b = vec3(0.0);
  for (int i = 0; i < 8; i++){
    vec3 d = uBP[i].xyz - P; float r2 = dot(d, d);
    float ndl = 0.3 + 0.7*max(dot(N, d*inversesqrt(r2 + 1e-4)), 0.0);
    b += uBC[i]*ndl/(1.0 + r2/(uBP[i].w*uBP[i].w));
  }
  return b;
}
vec3 atmo(vec3 c, vec3 P, vec3 ro){
  vec3 rd = P - ro; float L = length(rd); rd /= max(L, 1e-4);
  float dIn = segBox(ro, rd, L, uCMin - 0.3, uCMax + vec3(0.3, 0.3, 0.0)) + segBox(ro, rd, L, uRMin - 0.5, uRMax + 0.5);
  float dOut = max(L - dIn, 0.0);
  float hAvg = max(0.5*(ro.y + P.y), 0.0);
  float dens = uFogDens*exp(-hAvg*0.03);
  float fo = 1.0 - exp(-dOut*dens);
  float s = max(dot(rd, uSunDir), 0.0);
  vec3 haze = mix(uHazeA, uHazeS, s*s*s);
  c = mix(c, haze, fo);
  c = mix(c, uInHaze, 1.0 - exp(-dIn*uInDens));
  return c;
}
#ifdef STONE
void stoneSurf(vec3 P, vec3 N, out vec3 alb, out float h, out float rough, out float moss){
  vec3 an = abs(N);
  float flatF = step(0.72, an.y);
  vec2 uv; float ch;
  if (flatF > 0.5) { uv = P.xz; ch = 0.82; }
  else if (an.x > an.z) { uv = vec2(P.z, P.y); ch = 0.46; }
  else { uv = vec2(P.x, P.y); ch = 0.46; }
  float row = floor(uv.y/ch);
  float len = flatF > 0.5 ? 0.9 + 0.5*hash11(row*1.7 + 0.3) : 0.75 + 0.75*hash11(row*3.1 + 1.0);
  float off = hash11(row*7.3 + 2.0)*len;
  float cx = (uv.x + off)/len; float col = floor(cx);
  vec2 cell = vec2(row, col);
  vec2 f = vec2(fract(cx)*len, fract(uv.y/ch)*ch);
  vec2 de = min(f, vec2(len, ch) - f);
  float e = min(de.x, de.y);
  float fw = length(fwidth(uv)) + 1e-4;
  float fade = 1.0 - smoothstep(0.02, 0.09, fw);          // joints vanish with distance (no shimmer)
  float groove = mix(1.0, smoothstep(0.004, 0.03, e), fade);
  float bevel = mix(1.0, smoothstep(0.0, 0.08, e), fade);
  float bh = hash12(cell + vec2(3.7, 1.3));
  float n1 = fbm3(P*1.4);
  float n2 = vnoise(P*6.0);
  float n3 = vnoise(P*21.0);
  float chip = smoothstep(0.62, 0.8, vnoise(P*3.1 + bh*9.0));
  h = 0.016*groove + 0.010*bevel + 0.010*(n2 - 0.5) + 0.0035*n3 + 0.006*bh - 0.012*chip;
  vec3 base = vec3(0.25, 0.24, 0.21)*(0.62 + 0.7*bh);
  base *= mix(vec3(1.0), vec3(0.92, 1.0, 0.9), hash12(cell + 9.1));
  base *= 0.78 + 0.42*n1;
  base *= mix(0.42, 1.0, groove);
  float streak = vnoise(vec3((P.x + P.z)*2.1, P.y*0.22, 3.0));
  base *= mix(1.0, 0.42, smoothstep(0.45, 0.85, streak)*(1.0 - flatF));
  base *= mix(1.0, 0.8, chip);
  alb = base;
  rough = 0.86 - 0.12*n2;
  float m = smoothstep(0.35, 0.95, N.y)*0.9 + (1.0 - groove)*0.5 + smoothstep(2.5, 0.0, P.y)*0.6 + 0.4*streak + 0.2;
  m *= smoothstep(0.40, 0.56, fbm3(P*0.7 + 4.0));
  moss = clamp(m*uMoss, 0.0, 1.0);
}
#endif
#ifdef GLYPH
float glyph(vec3 P, vec3 N){
  vec3 an = abs(N);
  vec2 uv = an.x > an.z ? vec2(P.z, P.y) : vec2(P.x, P.y);
  float fw = length(fwidth(uv)) + 1e-4;
  if (an.y > 0.6 || P.y < uGlyphY.x || P.y > uGlyphY.y) return 0.0;
  vec2 cs = vec2(0.62, 0.62);
  vec2 cell = floor(uv/cs); vec2 q = fract(uv/cs) - 0.5;
  float t = hash12(cell + 5.5);
  float d;
  if (t < 0.3) d = abs(max(abs(q.x), abs(q.y)) - 0.30);
  else if (t < 0.55) d = min(abs(length(q) - 0.26), length(q - vec2(0.0, 0.02)) - 0.07);
  else if (t < 0.8) d = min(abs(q.y - 0.18), abs(q.y + 0.12)) + max(abs(q.x) - 0.32, 0.0);
  else d = min(abs(q.x - q.y*0.6), abs(max(abs(q.x), abs(q.y)) - 0.36));
  float frame = max(abs(q.x), abs(q.y));
  float r = 1.0 - smoothstep(0.035, 0.06, d);
  r = max(r, smoothstep(0.43, 0.46, frame));
  return r*(1.0 - smoothstep(0.03, 0.1, fw));
}
#endif
`;

// ---- material patch -------------------------------------------------------------------------
export function patch(mat, { defines = {}, uniforms = {} } = {}) {
  mat.defines = Object.assign(mat.defines || {}, defines);
  const key = 'pt|' + Object.keys(defines).sort().join(',') + '|' + Object.keys(uniforms).sort().join(',');
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, uniforms);
    let vs = sh.vertexShader;
    vs = GLSL_COMMON + vs;
    vs = vs.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef FOLIAGE
{
  vec3 ip = vec3(0.0);
  #ifdef USE_INSTANCING
  ip = instanceMatrix[3].xyz;
  #endif
  float w = uv.y*uv.y;
  float ph = dot(ip, vec3(0.31, 0.0, 0.27));
  float g = 0.6 + 0.4*sin(uT*0.7 + ip.x*0.05 - ip.z*0.04);
  transformed.x += w*uWind*g*(sin(uT*1.7 + ph)*0.6 + sin(uT*3.3 + ph*1.7)*0.22);
  transformed.z += w*uWind*g*sin(uT*1.3 + ph*0.8)*0.5;
}
#endif`);
    vs = vs.replace('#include <project_vertex>', `#include <project_vertex>
{
  vec4 wp4 = vec4(transformed, 1.0);
  vec3 wn = objectNormal;
  #ifdef USE_INSTANCING
  wp4 = instanceMatrix*wp4; wn = mat3(instanceMatrix)*wn;
  #endif
  wp4 = modelMatrix*wp4; vWPos = wp4.xyz;
  vWNrm = normalize(mat3(modelMatrix)*wn);
}`);
    sh.vertexShader = vs;

    let fs = sh.fragmentShader;
    fs = GLSL_COMMON + fs;
    fs = fs.replace('#include <common>', '#include <common>\n' + GLSL_FRAG_FUNCS);
    fs = fs.replace('void main() {', `void main() {
#ifdef OUTER
  if (inInterior(vWPos)) discard;
#endif
  float sH = 0.0; float sRough = -1.0;`);
    fs = fs.replace('#include <color_fragment>', `#include <color_fragment>
  diffuseColor.rgb *= uTint;
#ifdef STONE
  {
    vec3 alb; float rgh, mossM;
    stoneSurf(vWPos, normalize(vWNrm), alb, sH, rgh, mossM);
    float nm = vnoise(vWPos*17.0);
    vec3 mossC = mix(vec3(0.05, 0.085, 0.022), vec3(0.11, 0.15, 0.04), nm);
    diffuseColor.rgb *= mix(alb, mossC, mossM);
    sRough = mix(rgh, 0.97, mossM);
    sH += mossM*0.012*nm;
  #ifdef GLYPH
    float gl = glyph(vWPos, normalize(vWNrm));
    sH += 0.014*gl;
    diffuseColor.rgb *= mix(1.0, 1.12, gl);
  #endif
  }
#endif
#ifdef GROUND
  {
    vec3 P = vWPos;
    float n1 = fbm3(P*0.35), n2 = fbm3(P*2.2 + 3.0), n3 = vnoise(P*14.0);
    vec3 mud = vec3(0.05, 0.04, 0.028), litter = vec3(0.13, 0.085, 0.045), moss = vec3(0.05, 0.08, 0.022);
    vec3 c = mix(mud, litter, smoothstep(0.35, 0.65, n2));
    c = mix(c, moss, smoothstep(0.5, 0.72, n1)*0.8);
    c *= 0.75 + 0.5*n3;
    diffuseColor.rgb *= c;
    sH = 0.02*n2 + 0.006*n3;
    sRough = mix(0.62, 0.95, smoothstep(0.3, 0.7, n1 + 0.2*n3));
  }
#endif
#ifdef BARK
  {
    vec3 P = vWPos;
    float r = vnoise(vec3(P.x*7.0, P.y*0.45, P.z*7.0));
    float n = fbm3(P*1.3);
    vec3 c = mix(vec3(0.11, 0.095, 0.075), vec3(0.27, 0.24, 0.19), r*0.7 + 0.3*n);
    float lich = smoothstep(0.62, 0.75, fbm3(P*2.5 + 7.0));
    c = mix(c, vec3(0.42, 0.44, 0.36), lich*0.6);
    float mossM = smoothstep(0.45, 0.7, fbm3(P*0.9) + smoothstep(4.0, 0.0, P.y)*0.3 + max(-vWNrm.x, 0.0)*0.2);
    c = mix(c, vec3(0.06, 0.10, 0.03), mossM*uMoss);
    diffuseColor.rgb *= c;
    sH = 0.02*r + 0.006*vnoise(P*20.0);
    sRough = 0.9;
  }
#endif
#ifdef GOLD
  {
    vec3 P = vWPos;
    float n = fbm3(P*9.0), r = vnoise(P*45.0);
    float bands = smoothstep(0.25, 0.75, sin(P.y*58.0 + n*2.0)*0.5 + 0.5);
    float tarn = smoothstep(0.52, 0.78, fbm3(P*3.2 + 2.0));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.5, 0.36, 0.2), tarn*0.75)*(0.88 + 0.24*n);
    sRough = mix(0.14, 0.5, tarn) + r*0.05;
    sH = 0.0016*bands + 0.0006*r;
  }
#endif
#ifdef WOOD
  {
    vec3 P = vWPos;
    float g = vnoise(vec3(P.x*1.5, P.y*40.0, P.z*40.0));
    vec3 c = mix(vec3(0.07, 0.045, 0.025), vec3(0.16, 0.10, 0.055), g);
    diffuseColor.rgb *= c;
    sH = 0.003*g;
    sRough = 0.8;
  }
#endif`);
    fs = fs.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  if (sRough >= 0.0) roughnessFactor = sRough;`);
    fs = fs.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#if defined(STONE) || defined(GROUND) || defined(BARK) || defined(WOOD) || defined(GOLD)
  {
    vec3 vp = -vViewPosition;
    vec3 dpdx = dFdx(vp), dpdy = dFdy(vp);
    float hx = dFdx(sH), hy = dFdy(sH);
    vec3 r1 = cross(dpdy, normal), r2 = cross(normal, dpdx);
    float det = dot(dpdx, r1);
    vec3 grad = sign(det)*(hx*r1 + hy*r2);
    normal = normalize(abs(det)*normal - grad);
  }
#endif`);
    fs = fs.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  {
    float fm = fillMask(vWPos);
    reflectedLight.indirectDiffuse *= fm;
    reflectedLight.indirectSpecular *= mix(fm, 1.0, uEnvKeep);
    vec3 nW = inverseTransformDirection(normal, viewMatrix);
    reflectedLight.indirectDiffuse += diffuseColor.rgb*bounce(vWPos, nW);
#ifdef FOLIAGE
    reflectedLight.directSpecular *= 0.22;     // waxy sheen only, no grey mirror discs
    float tr = max(dot(-nW, uSunDir), 0.0);
    reflectedLight.directDiffuse += diffuseColor.rgb*vec3(1.0, 1.08, 0.5)*uSunCol*uSunI*uTrans*tr*sunVis(vWPos + uSunDir*0.08);
#endif
  }`);
    fs = fs.replace('#include <fog_fragment>', `{
    vec3 c = gl_FragColor.rgb;
    float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
    if (lum > 14.0) c *= 14.0/lum;
    c = atmo(c, vWPos, cameraPosition);
    gl_FragColor.rgb = max(c, vec3(0.0));
  }`);
    sh.fragmentShader = fs;
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}

// ---- small deterministic RNG ----
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 2D value noise for CPU-side placement
export function noise2(x, y) {
  const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = h(ix, iy), b = h(ix + 1, iy), c = h(ix, iy + 1), d = h(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
