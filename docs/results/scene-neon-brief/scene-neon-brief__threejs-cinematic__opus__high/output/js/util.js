// Shared uniforms, noise, the atmosphere (fog + in-scattering from the light pool) and patch().
import * as THREE from 'three';

export const NL = 16; // size of the moving point-light pool (constant -> no shader recompiles)

export function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash1(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// One shared uniform object bound into every material.
export const U = {
  uT: { value: 0 },
  uLP: { value: Array.from({ length: NL }, () => new THREE.Vector3(0, -500, 0)) },
  uLC: { value: Array.from({ length: NL }, () => new THREE.Vector3()) },
  uScat: { value: 0.0042 },
  uFogCol: { value: new THREE.Color(0.007, 0.010, 0.017) },
  uFogLin: { value: 0.0036 },
  uFogSq: { value: 0.0020 },
  uSpotP: { value: new THREE.Vector3(0, -500, 0) },
  uSpotD: { value: new THREE.Vector3(0, -1, 0) },
  uSpotC: { value: new THREE.Vector3() },
  uSpotCos: { value: new THREE.Vector2(0.95, 0.98) },
};

export const GLSL_NOISE = /* glsl */`
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yzx+33.33); return fract((p3.xx+p3.yz)*p3.zy); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),u.x), mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float a=0.5, s=0.; for(int i=0;i<5;i++){ s+=a*vnoise(p); p=p*2.03+vec2(17.1,9.2); a*=0.5; } return s; }
float fbm3(vec2 p){ float a=0.5, s=0.; for(int i=0;i<3;i++){ s+=a*vnoise(p); p=p*2.03+vec2(17.1,9.2); a*=0.5; } return s/0.875; }
`;

// Atmosphere: rain haze (linear + quadratic extinction) and single scattering from every pool light,
// integrated analytically along the view ray (inverse-square falloff), plus a ray-marched spotlight cone.
export const ATMO_U = /* glsl */`
#define NL ${NL}
uniform vec3 uLP[NL]; uniform vec3 uLC[NL]; uniform float uScat;
uniform vec3 uFogCol; uniform float uFogLin; uniform float uFogSq;
uniform vec3 uSpotP; uniform vec3 uSpotD; uniform vec3 uSpotC; uniform vec2 uSpotCos;
`;
export const ATMO = ATMO_U + /* glsl */`
vec3 inScatter(vec3 ro, vec3 rd, float L){
  vec3 s = vec3(0.);
  for(int i=0;i<NL;i++){
    vec3 lp = uLP[i]-ro; float tc = dot(lp, rd);
    float h2 = max(dot(lp,lp)-tc*tc, 0.0) + 0.16; float h = sqrt(h2);
    s += uLC[i] * ((atan((L-tc)/h) - atan(-tc/h))/h) * exp(-max(tc,0.0)*0.02 - h*0.55);
  }
  s *= uScat;
  if (uSpotC.x > 0.0) {
    float Lm = min(L, 110.0);
    float j = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    vec3 acc = vec3(0.); float dt = Lm/40.0;
    for (int i=0;i<40;i++){
      vec3 p = ro + rd*((float(i)+j)*dt); vec3 v = p - uSpotP; float d2 = dot(v,v);
      float ca = dot(v, uSpotD)*inversesqrt(d2+1e-4);
      acc += vec3(smoothstep(uSpotCos.x, uSpotCos.y, ca) / (d2 + 1.0));
    }
    s += uSpotC * acc * dt * 0.0016 * 0.5;
  }
  return s;
}
vec3 atmo(vec3 col, vec3 wp, float sky){
  vec3 ro = cameraPosition; vec3 rd = wp - ro; float L = max(length(rd), 1e-3); rd /= L;
  float od = uFogLin*L + (uFogSq*L)*(uFogSq*L);
  float f = sky > 0.5 ? 0.0 : 1.0 - exp(-od);
  col = mix(col, uFogCol, f);
  col += inScatter(ro, rd, min(L, 400.0));
  return min(col, vec3(24.0));
}
`;

let pid = 0;
// Every scene material goes through patch(): world-position varyings + the atmosphere replaces three's fog chunk.
export function patch(mat, o = {}) {
  const key = o.key || ('p' + (pid++));
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, o.uniforms || {});
    let vs = sh.vertexShader, fs = sh.fragmentShader;
    vs = vs.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWN;\n' + (o.vpars || ''));
    vs = vs.replace('#include <project_vertex>', `#include <project_vertex>
    {
    #ifdef USE_INSTANCING
      mat4 _m = modelMatrix * instanceMatrix;
    #else
      mat4 _m = modelMatrix;
    #endif
      vWPos = (_m * vec4(transformed, 1.0)).xyz;
      vWN = normalize(mat3(_m) * ${o.basic ? 'vec3(0.0,1.0,0.0)' : 'objectNormal'});
    }
    ${o.vmain || ''}`);
    fs = fs.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWN;\nuniform float uT;\n' + GLSL_NOISE + ATMO + (o.pars || ''));
    if (o.color) fs = fs.replace('#include <color_fragment>', '#include <color_fragment>\n' + o.color);
    if (o.rough) fs = fs.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + o.rough);
    if (o.normal) fs = fs.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n' + o.normal);
    if (o.emissive) fs = fs.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + o.emissive);
    if (o.out) fs = fs.replace('#include <opaque_fragment>', o.out + '\n#include <opaque_fragment>');
    fs = fs.replace('#include <fog_fragment>', 'gl_FragColor.rgb = atmo(gl_FragColor.rgb, vWPos, 0.0);');
    sh.vertexShader = vs; sh.fragmentShader = fs;
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}

export function std(params, key = 'std') { return patch(new THREE.MeshStandardMaterial(params), { key }); }
export function basic(params, key = 'basic') { return patch(new THREE.MeshBasicMaterial(params), { key, basic: true }); }

// sRGB string for canvas from a linear colour
export function cssColor(c, mul = 1) {
  const f = (x) => { x = clamp(x * mul, 0, 1); return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)); };
  return `rgb(${f(c[0])},${f(c[1])},${f(c[2])})`;
}
