import * as THREE from 'three';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOutSine = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t));
export const easeInOutCubic = (t) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInQuad = (t) => clamp(t) * clamp(t);

/** 감쇠 스프링: 0→1, 끝에서 살짝 넘쳤다 돌아옴(오버슈트). 시작 속도 0. */
export function springOvershoot(t, zeta = 0.58, cycles = 1.35) {
  t = clamp(t);
  const w = cycles * 2 * Math.PI;
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const v = 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + (zeta * w / wd) * Math.sin(wd * t));
  // 마지막에 정확히 1로 수렴하도록 살짝 보정
  return lerp(v, 1, smoothstep(0.85, 1.0, t));
}

/** 숫자 키프레임 보간 (구간마다 smoothstep 대신 단조 Hermite) */
export function keyNum(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  const n = keys.length;
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0;
  while (i < n - 2 && t > keys[i + 1][0]) i++;
  const [t0, v0] = keys[i];
  const [t1, v1] = keys[i + 1];
  const u = (t - t0) / (t1 - t0);
  // 이웃 기울기 (Catmull-Rom 스타일, 단조성 유지 위해 클램프)
  const m0 = i > 0 ? (v1 - keys[i - 1][1]) / (t1 - keys[i - 1][0]) : (v1 - v0) / (t1 - t0);
  const m1 = i < n - 2 ? (keys[i + 2][1] - v0) / (keys[i + 2][0] - t0) : (v1 - v0) / (t1 - t0);
  const h = t1 - t0;
  const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * h * m0 + (-2 * u3 + 3 * u2) * v1 + (u3 - u2) * h * m1;
}

/** 색 키프레임: [[t, '#hex', gain]] → 선형 공간에서 부드럽게 보간 */
export function makeColorKeys(list) {
  return list.map(([t, hex, gain = 1]) => {
    const c = new THREE.Color(hex);
    return [t, c.r * gain, c.g * gain, c.b * gain];
  });
}
export function keyColor(keys, t, out) {
  if (t <= keys[0][0]) return out.setRGB(keys[0][1], keys[0][2], keys[0][3]);
  const n = keys.length;
  if (t >= keys[n - 1][0]) return out.setRGB(keys[n - 1][1], keys[n - 1][2], keys[n - 1][3]);
  let i = 0;
  while (i < n - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1];
  const u = smoothstep(a[0], b[0], t);
  return out.setRGB(lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u));
}

/** 색온도(K) → 선형 RGB (Tanner Helland 근사) */
export function kelvinToColor(k, out = new THREE.Color()) {
  const t = k / 100;
  let r, g, b;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
    b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    b = 255;
  }
  return out.setRGB(clamp(r, 0, 255) / 255, clamp(g, 0, 255) / 255, clamp(b, 0, 255) / 255, THREE.SRGBColorSpace);
}

// ---------- 값 노이즈 (결정적) ----------
function hashi(x, y, z, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}
export const hash1 = (i, s = 0) => hashi(i, 0, 0, s + 7);

export function vnoise2(x, y, s = 0, period = 0) {
  let ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  let ix1 = ix + 1, iy1 = iy + 1;
  if (period > 0) {
    ix = ((ix % period) + period) % period; iy = ((iy % period) + period) % period;
    ix1 = ((ix1 % period) + period) % period; iy1 = ((iy1 % period) + period) % period;
  }
  const a = hashi(ix, iy, 0, s), b = hashi(ix1, iy, 0, s), c = hashi(ix, iy1, 0, s), d = hashi(ix1, iy1, 0, s);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}
export function fbm2(x, y, oct = 4, s = 0, period = 0) {
  let sum = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * vnoise2(x * f, y * f, s + i * 17, period ? period * f : 0);
    norm += amp; amp *= 0.5; f *= 2;
  }
  return sum / norm;
}
export function vnoise3(x, y, z, s = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
  const n = (i, j, k) => hashi(ix + i, iy + j, iz + k, s);
  return lerp(
    lerp(lerp(n(0, 0, 0), n(1, 0, 0), ux), lerp(n(0, 1, 0), n(1, 1, 0), ux), uy),
    lerp(lerp(n(0, 0, 1), n(1, 0, 1), ux), lerp(n(0, 1, 1), n(1, 1, 1), ux), uy),
    uz
  );
}
export function fbm3(x, y, z, oct = 4, s = 0) {
  let sum = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * vnoise3(x * f, y * f, z * f, s + i * 31);
    norm += amp; amp *= 0.5; f *= 2.03;
  }
  return sum / norm;
}

/** 재현 가능한 난수 */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
