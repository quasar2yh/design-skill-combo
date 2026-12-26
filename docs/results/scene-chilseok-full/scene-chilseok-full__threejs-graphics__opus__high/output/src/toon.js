// 공용 수묵 담채 툰 셰이딩: 모든 숏의 모든 표면이 같은 규칙으로 칠해지도록 한 곳에 모은다.
import * as THREE from 'three';

// ── 미리 구운 이음새 없는 잡음 텍스처(픽셀마다 fbm을 계산하던 비용을 텍스처 조회로 대체) ──
// R: fbm(기본 4격자/타일, 4옥타브)  G: fbm(8격자)  B: 값 잡음(16격자)  A: fbm(2격자)
function bakeNoise(size = 256) {
  const rnd = mulberry32(31337);
  const lattices = {};
  const lat = (n) => lattices[n] || (lattices[n] = Float32Array.from({ length: n * n }, () => rnd()));
  const vn = (x, y, n) => {
    const L = lat(n);
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const i0 = ((xi % n) + n) % n, j0 = ((yi % n) + n) % n, i1 = (i0 + 1) % n, j1 = (j0 + 1) % n;
    const a = L[j0 * n + i0], b = L[j0 * n + i1], c = L[j1 * n + i0], d = L[j1 * n + i1];
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  const fbmP = (u, v, base, oct) => { let s = 0, a = 0.5, n = base; for (let o = 0; o < oct; o++) { s += a * vn(u * n, v * n, n); a *= 0.5; n *= 2; } return s / (1 - Math.pow(0.5, oct)) ; };
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size, o = (y * size + x) * 4;
    data[o] = Math.round(255 * fbmP(u, v, 4, 4));
    data[o + 1] = Math.round(255 * fbmP(u, v, 8, 4));
    data[o + 2] = Math.round(255 * vn(u * 16, v * 16, 16));
    data[o + 3] = Math.round(255 * fbmP(u, v, 2, 5));
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true; tex.needsUpdate = true;
  return tex;
}

// 숏마다 바뀌는 조명 값은 이 uniform 묶음 하나만 바꾼다(모든 재질이 참조로 공유).
export const shared = {
  uNoise: { value: null },
  uTime: { value: 0 },
  uMoonDir: { value: new THREE.Vector3(0.8, 0.53, 0.28).normalize() },
  uMoonCol: { value: new THREE.Color(0xc4d2f5) },
  uMoonI: { value: 1.0 },
  uLanternPos: { value: new THREE.Vector3(-18.1, 1.95, -0.9) },
  uLanternCol: { value: new THREE.Color(0xffa348) },
  uLanternI: { value: 1.0 },
  uRimCol: { value: new THREE.Color(0xe6edff) },
  uRimI: { value: 0.35 },
  uFogCol: { value: new THREE.Color(0x1a2346) },
  uFogNear: { value: 40 },
  uFogFar: { value: 600 },
  uClay: { value: 0 }, // 디버그: 1이면 무채색 점토 렌더
};
// 결정적 난수(시드 고정) — bakeNoise보다 먼저 정의되어야 한다
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
shared.uNoise.value = bakeNoise();
export const NOISE_TEX_GLSL = /* glsl */ `
uniform sampler2D uNoise;
float tfbm(vec2 p){ return texture2D(uNoise, p*0.25).r; }      // ≈ fbm(p)
float tfbm2(vec2 p){ return texture2D(uNoise, p*0.125).g; }    // ≈ fbm(p), 다른 결
float tvn(vec2 p){ return texture2D(uNoise, p*0.0625).b; }     // ≈ vnoise(p)
float tlow(vec2 p){ return texture2D(uNoise, p*0.5).a; }       // ≈ fbm(p), 5옥타브
`;

export const NOISE_GLSL = /* glsl */ `
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),u.x), mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*vnoise(p); p=p*2.03+vec2(1.7,9.2); a*=.5;} return s; }
float vnoise3(vec3 p){ vec3 i=floor(p), f=fract(p); vec3 u=f*f*(3.-2.*f);
  float a=hash13(i), b=hash13(i+vec3(1,0,0)), c=hash13(i+vec3(0,1,0)), d=hash13(i+vec3(1,1,0));
  float e=hash13(i+vec3(0,0,1)), g=hash13(i+vec3(1,0,1)), h=hash13(i+vec3(0,1,1)), k=hash13(i+vec3(1,1,1));
  return mix(mix(mix(a,b,u.x),mix(c,d,u.x),u.y), mix(mix(e,g,u.x),mix(h,k,u.x),u.y), u.z); }
`;

export const LIGHT_UNIFORMS_GLSL = /* glsl */ `
uniform float uTime;
uniform vec3 uMoonDir; uniform vec3 uMoonCol; uniform float uMoonI;
uniform vec3 uLanternPos; uniform vec3 uLanternCol; uniform float uLanternI;
uniform vec3 uRimCol; uniform float uRimI;
uniform vec3 uFogCol; uniform float uFogNear; uniform float uFogFar;
uniform float uClay;
uniform float uSoft;
uniform float uRimK;
uniform float uLanternK;
`;

// 3단 톤(먹 그늘 / 담채 바탕 / 달빛 하이라이트) + 등불 2단 + 윤곽 빛 + 먹 안개.
export const INK_LIGHT_GLSL = /* glsl */ `
vec3 inkShade(vec3 base, vec3 N, vec3 P, vec3 V){
  if (uClay > 0.5) { float l = 0.35 + 0.6*max(dot(N, normalize(vec3(0.4,0.8,0.3))),0.); return vec3(l); }
  // 담채의 고르지 않은 안료 농도
  base *= 0.9 + 0.2*vnoise3(P*2.7);
  vec3 ink = vec3(0.065, 0.07, 0.115);
  vec3 dark = mix(base*mix(0.38, 0.66, uSoft), ink, mix(0.35, 0.18, uSoft));
  float nl = dot(N, uMoonDir);
  float m1 = smoothstep(-0.04 - uSoft*0.7, 0.05 + uSoft*0.5, nl) * uMoonI;
  float m2 = smoothstep(0.62, 0.68, nl) * uMoonI;
  vec3 col = mix(dark, base*mix(vec3(1.0), uMoonCol, 0.45)*0.86, clamp(m1, 0., 1.));
  col += base*uMoonCol*0.16*m2;
  vec3 Ld = uLanternPos - P; float d = length(Ld); Ld /= max(d, 1e-3);
  float att = uLanternI*uLanternK / (1.0 + d*d*0.6);
  float ll = max(dot(N, Ld), 0.0)*att;
  float lb = smoothstep(0.05, 0.10, ll)*0.6 + smoothstep(0.45, 0.52, ll)*0.4;
  col += base*uLanternCol*lb*0.55 + uLanternCol*0.025*smoothstep(0.02,0.06,att);
  float fr = 1.0 - max(dot(N, V), 0.0);
  float rim = smoothstep(0.60, 0.70, fr)*uRimI*uRimK;
  col = mix(col, uRimCol*(0.75+0.25*base), clamp(rim*0.7, 0., 1.));
  return col;
}
vec3 inkFog(vec3 col, float dist){
  if (uClay > 0.5) return col;
  float f = smoothstep(uFogNear, uFogFar, dist);
  return mix(col, uFogCol, f*0.92);
}
`;

// 변형 함수(deform)는 vec3 deformP(vec3 p) 형태로 주입. 법선은 수치 미분으로 다시 구한다(옷자락·띠).
// fragHook: 조각 셰이더 앞부분에 끼워 넣는 GLSL(vWP, vUv0, baseCol 사용 가능, discard 가능)
export function inkMaterial({ color = 0xffffff, deform = null, extraUniforms = {}, side = THREE.FrontSide, dissolve = null, emissive = 0, soft = 0, fragHook = '', rimK = 1, lanternK = 1 }) {
  const uniforms = {
    ...shared,
    uSoft: { value: soft },
    uRimK: { value: rimK },
    uLanternK: { value: lanternK },
    uColor: { value: new THREE.Color(color) },
    uEmissive: { value: emissive },
    uDissolve: dissolve || { value: 0 },
    ...extraUniforms,
  };
  const deformBlock = deform
    ? `
${deform}
`
    : `vec3 deformP(vec3 p){ return p; }`;
  const vertexShader = /* glsl */ `
${LIGHT_UNIFORMS_GLSL}
${NOISE_GLSL}
${Object.keys(extraUniforms).map((k) => extraUniformDecl(k, extraUniforms[k].value)).join('\n')}
varying vec3 vN; varying vec3 vWP; varying vec2 vUv0;
${deformBlock}
void main(){
  vUv0 = uv;
  vec3 p = position;
  vec3 n = normal;
  ${deform ? `
  vec3 t1 = normalize(abs(n.y) < 0.95 ? cross(n, vec3(0.,1.,0.)) : cross(n, vec3(1.,0.,0.)));
  vec3 t2 = cross(n, t1);
  float e = 0.01;
  vec3 c0 = deformP(p);
  vec3 a1 = deformP(p + t1*e) - c0;
  vec3 a2 = deformP(p + t2*e) - c0;
  vec3 nn = cross(a1, a2);
  n = length(nn) > 1e-8 ? normalize(nn) : n;
  p = c0;` : ''}
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWP = wp.xyz;
  vN = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
  const fragmentShader = /* glsl */ `
${LIGHT_UNIFORMS_GLSL}
${NOISE_GLSL}
uniform vec3 uColor; uniform float uEmissive; uniform float uDissolve;
${Object.keys(extraUniforms).map((k) => extraUniformDecl(k, extraUniforms[k].value)).join('\n')}
varying vec3 vN; varying vec3 vWP; varying vec2 vUv0;
${INK_LIGHT_GLSL}
void main(){
  vec3 baseCol = uColor;
  ${fragHook}
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vWP);
  float edgeGlow = 0.0;
  if (uDissolve > 0.0) {
    float n = vnoise3(vWP*7.0)*0.6 + vnoise3(vWP*23.0)*0.4;
    float th = uDissolve*1.12 - 0.06;
    if (n < th) discard;
    edgeGlow = 1.0 - smoothstep(th, th + 0.07, n);
  }
  vec3 col = inkShade(baseCol, N, vWP, V);
  col = mix(col, baseCol, uEmissive);
  col = inkFog(col, length(cameraPosition - vWP));
  col = mix(col, vec3(1.0, 0.93, 0.74), edgeGlow);
  gl_FragColor = vec4(col, 1.0);
}`;
  return new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, side });
}

function extraUniformDecl(name, v) {
  if (typeof v === 'number') return `uniform float ${name};`;
  if (v && v.isVector3) return `uniform vec3 ${name};`;
  if (v && v.isVector2) return `uniform vec2 ${name};`;
  if (v && v.isVector4) return `uniform vec4 ${name};`;
  if (v && v.isColor) return `uniform vec3 ${name};`;
  return '';
}

