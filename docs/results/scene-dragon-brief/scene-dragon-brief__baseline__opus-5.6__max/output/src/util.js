export const D2R = Math.PI / 180;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const pulse = (a, b, c, d, x) => smooth(a, b, x) * (1 - smooth(c, d, x));

// 재현 가능한 난수
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// 키프레임 트랙. 키: [시간, 값] 또는 [시간, 값배열]. 단조 3차 보간이라 튀지 않고 부드럽게 멈춘다.
export function track(keys) {
  const n = keys.length, vec = Array.isArray(keys[0][1]);
  const T = keys.map((k) => k[0]);
  const dim = vec ? keys[0][1].length : 1;
  const Y = [], M = [];
  for (let d = 0; d < dim; d++) {
    const y = keys.map((k) => (vec ? k[1][d] : k[1])), s = [], m = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) s.push((y[i + 1] - y[i]) / (T[i + 1] - T[i]));
    for (let i = 1; i < n - 1; i++) {
      if (s[i - 1] * s[i] <= 0) continue;
      const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
      m[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]);
    }
    Y.push(y); M.push(m);
  }
  const at = (t, d) => {
    if (t <= T[0]) return Y[d][0];
    if (t >= T[n - 1]) return Y[d][n - 1];
    let i = 0; while (t > T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * Y[d][i] + (u3 - 2 * u2 + u) * h * M[d][i] + (-2 * u3 + 3 * u2) * Y[d][i + 1] + (u3 - u2) * h * M[d][i + 1];
  };
  return vec ? (t, out = []) => { for (let d = 0; d < dim; d++) out[d] = at(t, d); return out; } : (t) => at(t, 0);
}
