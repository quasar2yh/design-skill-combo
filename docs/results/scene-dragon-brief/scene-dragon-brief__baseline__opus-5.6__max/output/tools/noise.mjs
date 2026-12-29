// 재현 가능한 그래디언트 노이즈 (오프라인 도구용)
const P = new Uint8Array(512);
{ let s = 1337; const r = () => ((s = Math.imul(s, 1103515245) + 12345 >>> 0) / 4294967296); const a = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; }
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const G3 = [[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]];
export function noise3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const fx = x - X, fy = y - Y, fz = z - Z, u = fade(fx), v = fade(fy), w = fade(fz);
  const h = (i, j, k) => { const g = G3[P[P[P[(X + i) & 255] + ((Y + j) & 255)] + ((Z + k) & 255)] % 12]; return g[0] * (fx - i) + g[1] * (fy - j) + g[2] * (fz - k); };
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
export const noise2 = (x, y, s = 0) => noise3(x, y, s * 7.31 + 0.5);
export function fbm(x, y, z, oct = 5, gain = 0.5, lac = 2.03) { let a = 1, s = 0, n = 0; for (let i = 0; i < oct; i++) { s += a * noise3(x, y, z); n += a; a *= gain; x = x * lac + 13.7; y = y * lac + 7.1; z = z * lac + 3.3; } return s / n; }
// 능선이 선 다중 프랙털
export function ridged(x, y, z, oct = 6, gain = 0.52, lac = 2.07) { let a = 1, s = 0, n = 0, prev = 1; for (let i = 0; i < oct; i++) { let r = 1 - Math.abs(noise3(x, y, z)) * 1.65; r = r * r; s += a * r * prev; n += a; prev = Math.min(Math.max(r, 0), 1); a *= gain; x = x * lac + 5.2; y = y * lac + 1.3; z = z * lac + 9.1; } return s / n; }

// 깨진 바위 면: 가장 가까운 셀의 기울어진 평면 값. 셀 경계에서 단이 지며 갈라진 면이 생긴다
const h1 = (i, j, k, s) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 2147483647) + Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function facet(x, y, z, seed = 0, tilt = 0.9) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let b1 = 1e9, val = 0, b2 = 1e9, val2 = 0;
  for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const a = X + i, b = Y + j, c = Z + k;
    const px = a + 0.15 + 0.7 * h1(a, b, c, seed), py = b + 0.15 + 0.7 * h1(a, b, c, seed + 1), pz = c + 0.15 + 0.7 * h1(a, b, c, seed + 2);
    const dx = x - px, dy = y - py, dz = z - pz, d = dx * dx + dy * dy + dz * dz;
    if (d < b2) {
      const v = (h1(a, b, c, seed + 3) - 0.5) + tilt * ((h1(a, b, c, seed + 4) - 0.5) * dx + (h1(a, b, c, seed + 5) - 0.5) * dy + (h1(a, b, c, seed + 6) - 0.5) * dz) * 2;
      if (d < b1) { b2 = b1; val2 = val; b1 = d; val = v; } else { b2 = d; val2 = v; }
    }
  }
  // 경계를 아주 좁게만 이어 계단 톱니를 막는다
  const e = Math.sqrt(b2) - Math.sqrt(b1), t = Math.min(e / 0.10, 1);
  return val2 * (0.5 - 0.5 * t) + val * (0.5 + 0.5 * t);
}
