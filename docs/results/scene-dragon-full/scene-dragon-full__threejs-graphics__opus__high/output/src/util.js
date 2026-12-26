// 공용 수학 유틸리티 — 모든 애니메이션은 시간 t의 순수 함수로 계산한다(재현 가능, 루프 이음새 보장).
import * as THREE from 'three';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const saturate = (x) => clamp(x, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, x) => saturate((x - a) / (b - a));
export const smoothstep = (a, b, x) => { const t = invLerp(a, b, x); return t * t * (3 - 2 * t); };
export const smootherstep = (a, b, x) => { const t = invLerp(a, b, x); return t * t * t * (t * (t * 6 - 15) + 10); };
// ease-in-out (sine) — 모든 카메라 움직임은 이 곡선 혹은 smootherstep을 사용
export const easeInOut = (t) => 0.5 - 0.5 * Math.cos(Math.PI * saturate(t));
// 오버슈트 이징 (날개 펴기)
export const easeOutBack = (t, s = 1.9) => { t = saturate(t) - 1; return 1 + (s + 1) * t * t * t + s * t * t; };
export const deg = (d) => d * Math.PI / 180;

// 시드 고정 난수 (mulberry32)
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 간단한 3D value noise (CPU, 지형 변위용)
function hash3(x, y, z, seed) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 144665) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}
export function vnoise3(x, y, z, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const c = (i, j, k) => hash3(xi + i, yi + j, zi + k, seed);
  const x00 = lerp(c(0, 0, 0), c(1, 0, 0), u), x10 = lerp(c(0, 1, 0), c(1, 1, 0), u);
  const x01 = lerp(c(0, 0, 1), c(1, 0, 1), u), x11 = lerp(c(0, 1, 1), c(1, 1, 1), u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w) * 2 - 1;
}
export function fbm3(x, y, z, oct = 4, seed = 0) {
  let a = 0.5, s = 0, f = 1;
  for (let i = 0; i < oct; i++) { s += a * vnoise3(x * f, y * f, z * f, seed + i * 17); f *= 2.03; a *= 0.5; }
  return s;
}
export function ridged3(x, y, z, oct = 4, seed = 0) {
  let a = 0.5, s = 0, f = 1;
  for (let i = 0; i < oct; i++) { const n = 1 - Math.abs(vnoise3(x * f, y * f, z * f, seed + i * 31)); s += a * n * n; f *= 2.1; a *= 0.5; }
  return s;
}

// 색온도(K) → 선형 RGB (Tanner Helland 근사, 1000K~12000K)
export function kelvinToRGB(k, target = new THREE.Color()) {
  const t = k / 100;
  let r, g, b;
  if (t <= 66) { r = 255; g = 99.4708025861 * Math.log(t) - 161.1195681661; }
  else { r = 329.698727446 * Math.pow(t - 60, -0.1332047592); g = 288.1221695283 * Math.pow(t - 60, -0.0755148492); }
  if (t >= 66) b = 255; else if (t <= 19) b = 0; else b = 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  target.setRGB(clamp(r, 0, 255) / 255, clamp(g, 0, 255) / 255, clamp(b, 0, 255) / 255, THREE.SRGBColorSpace);
  return target;
}

// 키프레임 트랙: [[t, value], ...] 사이를 smoothstep으로 보간 (숫자/Color/Vector3)
export function trackNum(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      return lerp(v0, v1, smoothstep(t0, t1, t));
    }
  }
  return keys[keys.length - 1][1];
}
const _ca = new THREE.Color(), _cb = new THREE.Color();
export function trackColor(keys, t, out = new THREE.Color()) {
  if (t <= keys[0][0]) return out.copy(keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      _ca.copy(v0); _cb.copy(v1);
      return out.copy(_ca).lerp(_cb, smoothstep(t0, t1, t));
    }
  }
  return out.copy(keys[keys.length - 1][1]);
}
// sRGB 헥스 → 선형 Color 에 밝기 배율
export const hexLin = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);

// Catmull-Rom 스칼라 보간 (균등 간격 아님: 스테이션 배열 기준)
export function sampleStations(stations, values, s) {
  const n = stations.length;
  if (s <= stations[0]) return values[0];
  if (s >= stations[n - 1]) return values[n - 1];
  let i = 0;
  while (i < n - 2 && s > stations[i + 1]) i++;
  const t = (s - stations[i]) / (stations[i + 1] - stations[i]);
  const p0 = values[Math.max(0, i - 1)], p1 = values[i], p2 = values[i + 1], p3 = values[Math.min(n - 1, i + 2)];
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

// 부드러운 의사난수 흔들림 (사인 합) — 프레임레이트와 무관
export function wobble(t, seed, freq = 1) {
  return (Math.sin(t * freq * 1.13 + seed * 1.7) * 0.5 + Math.sin(t * freq * 2.31 + seed * 3.1) * 0.3 + Math.sin(t * freq * 4.07 + seed * 5.3) * 0.2);
}
