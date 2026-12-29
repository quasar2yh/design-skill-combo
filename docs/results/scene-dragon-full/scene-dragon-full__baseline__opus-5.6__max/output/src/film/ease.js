export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, t) => a + (b - a) * t;
export const remap = (x, a, b) => clamp((x - a) / (b - a));
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const smoother = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const sstep = (a, b, x) => smooth((x - a) / (b - a));
export const easeInOutSine = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));
export const easeOutCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInCubic = (x) => Math.pow(clamp(x), 3);
export const easeInOutCubic = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
// 잠든 숨(-1~1): 들이쉬기 2초, 내쉬기 2.4초, 쉬기 0.6초. 5초 주기라 20초에 딱 떨어져 반복 이음새에서 튀지 않는다
export const breathing = (t) => { const p = (((t - 0.1) % 5) + 5) % 5; return p < 2 ? 2 * easeInOutSine(p / 2) - 1 : 1 - 2 * easeInOutSine((p - 2) / 2.4); };
// 끝에서 살짝 넘쳤다 돌아오는 감쇠 스프링(0→1). over: 넘침 정도
export const overshoot = (x, over = 0.09, freq = 1.0) => {
  if (x <= 0) return 0;
  const z = -Math.log(over) / Math.hypot(Math.PI, Math.log(over)); // 감쇠비
  const w = (Math.PI * freq * 1.6) / Math.sqrt(1 - z * z);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + ((z * w) / wd) * Math.sin(wd * x));
};

// 단조 3차 키프레임 곡선: [[t, v], ...]
export function curve(keys) {
  const n = keys.length, t = keys.map((k) => k[0]), y = keys.map((k) => k[1]), d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (t[i + 1] - t[i]));
  m[0] = d[0] || 0; m[n - 1] = d[n - 2] || 0;
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return (x) => {
    if (x <= t[0]) return y[0]; if (x >= t[n - 1]) return y[n - 1];
    let i = 0; while (x > t[i + 1]) i++;
    const h = t[i + 1] - t[i], u = (x - t[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * y[i + 1] + (u3 - u2) * h * m[i + 1];
  };
}

// 2차 미분까지 이어지는 자연 3차 스플라인: 비행 경로처럼 속도와 기울기가 끊기면 안 되는 값에 쓴다
export function spline(keys) {
  const n = keys.length, t = keys.map((k) => k[0]), y = keys.map((k) => k[1]), h = [], M = new Array(n).fill(0), a = new Array(n).fill(0), b = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) h.push(t[i + 1] - t[i]);
  for (let i = 1; i < n - 1; i++) { const d = 6 * ((y[i + 1] - y[i]) / h[i] - (y[i] - y[i - 1]) / h[i - 1]), w = 2 * (h[i - 1] + h[i]) - h[i - 1] * a[i - 1]; a[i] = h[i] / w; b[i] = (d - h[i - 1] * b[i - 1]) / w; }
  for (let i = n - 2; i > 0; i--) M[i] = b[i] - a[i] * M[i + 1];
  return (x) => { x = clamp(x, t[0], t[n - 1]); let i = 0; while (i < n - 2 && x > t[i + 1]) i++; const p = (t[i + 1] - x) / h[i], q = 1 - p; return p * y[i] + q * y[i + 1] + ((p * p * p - p) * M[i] + (q * q * q - q) * M[i + 1]) * h[i] * h[i] / 6; };
}

// 부드러운 1D 노이즈(핸드헬드 흔들림용)
const h1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise1 = (x) => { const i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10); return (h1(i) * (1 - u) + h1(i + 1) * u) * 2 - 1; };
