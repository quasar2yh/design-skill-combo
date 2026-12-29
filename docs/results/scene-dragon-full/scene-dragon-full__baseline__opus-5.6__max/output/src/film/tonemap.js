// ACES Filmic(Stephen Hill 근사)을 JS와 GLSL에 똑같이 둔다.
// JS 쪽은 "화면에서 이 색이 나오려면 장면 밝기가 얼마여야 하나"를 역으로 푸는 데 쓴다 → 컬러 스크립트 색을 그대로 맞춘다.
const IN = [[0.59719, 0.35458, 0.04823], [0.076, 0.90834, 0.01566], [0.0284, 0.13383, 0.83777]];
const OUT = [[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]];
const mul = (M, v) => M.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const fit = (v) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081);
export const aces = (c) => mul(OUT, mul(IN, c.map((x) => x / 0.6)).map(fit)).map((x) => Math.min(Math.max(x, 0), 1));

const toLin = (s) => (s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4));
export const hexLin = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((x) => toLin(x / 255)); };

// 화면색(hex) → 장면 밝기
const cache = new Map();
export function scene(hex) {
  if (cache.has(hex)) return cache.get(hex);
  const T = hexLin(hex).map((x) => Math.min(Math.max(x, 0.0008), 0.965));
  let c = T.map((x) => x * 0.8 + 0.01);
  for (let i = 0; i < 400; i++) {
    const f = aces(c);
    for (let k = 0; k < 3; k++) c[k] = Math.min(Math.max(c[k] * Math.pow((T[k] + 1e-4) / (f[k] + 1e-4), 0.35), 1e-6), 30);
  }
  cache.set(hex, c);
  return c;
}

export const TONEMAP_GLSL = /* glsl */ `
vec3 rrtOdt(vec3 v){ return (v*(v+0.0245786)-0.000090537)/(v*(0.983729*v+0.4329510)+0.238081); }
vec3 acesFilmic(vec3 c){
  const mat3 I=mat3(0.59719,0.07600,0.02840, 0.35458,0.90834,0.13383, 0.04823,0.01566,0.83777);
  const mat3 O=mat3(1.60475,-0.10208,-0.00327, -0.53108,1.10813,-0.07276, -0.07367,-0.00605,1.07602);
  return clamp(O*rrtOdt(I*(c/0.6)),0.0,1.0);
}
vec3 toSRGB(vec3 c){ return mix(c*12.92, 1.055*pow(max(c,vec3(1e-5)),vec3(1.0/2.4))-0.055, step(vec3(0.0031308),c)); }
`;
