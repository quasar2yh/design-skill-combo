// 결정론적 난수와 시간 곡선 도우미

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussFrom(rng) {
  let u = 0;
  while (u === 0) u = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
export const pulse = (x, w) => Math.exp(-(x / w) * (x / w));

// 사다리꼴 속도 곡선: t0~t1 동안 0→1, 양 끝 ramp 초 동안 가감속
export function trapezoid(t, t0, t1, ramp) {
  const T = t1 - t0;
  if (t <= t0) return { s: 0, v: 0 };
  if (t >= t1) return { s: 1, v: 0 };
  const r = ramp;
  const vmax = 1 / (T - r);
  const x = t - t0;
  if (x < r) return { s: (0.5 * vmax * x * x) / r, v: (vmax * x) / r };
  if (x > T - r) {
    const y = T - x;
    return { s: 1 - (0.5 * vmax * y * y) / r, v: (vmax * y) / r };
  }
  return { s: 0.5 * vmax * r + vmax * (x - r), v: vmax };
}

// 시간 키를 가진 3차 에르미트(카트멀-롬 접선) 보간. 양 끝 접선 0 → 부드러운 시작/정지
export function hermiteKeys(keys, t, field, out) {
  const n = keys.length;
  if (t <= keys[0].t) return out.fromArray(keys[0][field]);
  if (t >= keys[n - 1].t) return out.fromArray(keys[n - 1][field]);
  let i = 0;
  while (i < n - 2 && t > keys[i + 1].t) i++;
  const k0 = keys[i], k1 = keys[i + 1];
  const h = k1.t - k0.t;
  const s = (t - k0.t) / h;
  const s2 = s * s, s3 = s2 * s;
  const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2;
  const dim = k0[field].length;
  const res = [];
  for (let d = 0; d < dim; d++) {
    const p0 = k0[field][d], p1 = k1[field][d];
    const m0 = i > 0 ? (k1[field][d] - keys[i - 1][field][d]) / (k1.t - keys[i - 1].t) : 0;
    const m1 = i + 2 < n ? (keys[i + 2][field][d] - k0[field][d]) / (keys[i + 2].t - k0.t) : 0;
    res.push(h00 * p0 + h10 * h * m0 + h01 * p1 + h11 * h * m1);
  }
  return out.fromArray(res);
}

export const GLSL_NOISE = /* glsl */ `
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(hash12(i), hash12(i+vec2(1,0)), u.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++){ s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= .5; } return s; }
`;
