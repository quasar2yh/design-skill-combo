// 시간에 따라 값을 잇는 도구

export const clamp = (x, a, b) => Math.min(Math.max(x, a), b);
export const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
export const mix = (a, b, t) => a + (b - a) * t;

/** a초에서 b초 사이를 0→1로, 양 끝에서 부드럽게 */
export const ramp = (t, a, b) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

/** a초에서 b초 사이를 0→1로, 시작은 빠르고 끝은 길게 */
export const settle = (t, a, b) => 1 - (1 - clamp01((t - a) / (b - a))) ** 4;

/**
 * 단조 3차 보간(PCHIP). 키 사이에서 튀지 않고, 속도가 이어진다.
 * track([0, 1], [2, 5], ...) 또는 벡터 값 track([0, [x, y, z]], ...)
 */
export function track(...keys) {
  const n = keys.length;
  const T = keys.map((k) => k[0]);
  const dims = Array.isArray(keys[0][1]) ? keys[0][1].length : 0;
  const Y = dims
    ? Array.from({ length: dims }, (_, d) => keys.map((k) => k[1][d]))
    : [keys.map((k) => k[1])];
  const M = Y.map((y) => {
    const s = [];
    for (let i = 0; i < n - 1; i++) s.push((y[i + 1] - y[i]) / (T[i + 1] - T[i]));
    const m = new Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) {
      if (s[i - 1] * s[i] <= 0) continue;
      const h0 = T[i] - T[i - 1];
      const h1 = T[i + 1] - T[i];
      const w1 = 2 * h1 + h0;
      const w2 = h1 + 2 * h0;
      m[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]);
    }
    // 첫 키와 끝 키에 { in, out } 속도를 줄 수 있다
    m[0] = keys[0][2] ? s[0] * keys[0][2] : 0;
    m[n - 1] = keys[n - 1][2] ? s[n - 2] * keys[n - 1][2] : 0;
    return m;
  });
  const at = (y, m, t) => {
    if (t <= T[0]) return y[0];
    if (t >= T[n - 1]) return y[n - 1];
    let i = 0;
    while (t > T[i + 1]) i++;
    const h = T[i + 1] - T[i];
    const x = (t - T[i]) / h;
    const x2 = x * x;
    const x3 = x2 * x;
    return (
      y[i] * (2 * x3 - 3 * x2 + 1) + m[i] * h * (x3 - 2 * x2 + x) + y[i + 1] * (3 * x2 - 2 * x3) + m[i + 1] * h * (x3 - x2)
    );
  };
  return dims ? (t) => Y.map((y, d) => at(y, M[d], t)) : (t) => at(Y[0], M[0], t);
}
