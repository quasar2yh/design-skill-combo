// Film response: ACES Filmic (Stephen Hill's RRT+ODT fit) followed by a small print grade.
// The same maths exists in GLSL (for the picture) and in JS (to invert it), so a colour written in the
// shot list as a hex code can be turned into the scene-linear light that prints as exactly that colour.

export const FILM_GLSL = /* glsl */`
vec3 rrtOdt(vec3 v){ vec3 a = v*(v + 0.0245786) - 0.000090537; vec3 b = v*(0.983729*v + 0.4329510) + 0.238081; return a/b; }
vec3 acesFilmic(vec3 c){
  c *= 1.0/0.6;
  c = mat3(0.59719,0.07600,0.02840, 0.35458,0.90834,0.13383, 0.04823,0.01566,0.83777)*c;
  c = rrtOdt(c);
  c = mat3(1.60475,-0.10208,-0.00327, -0.53108,1.10813,-0.07276, -0.07367,-0.00605,1.07602)*c;
  return clamp(c, 0.0, 1.0);
}
vec3 toSRGB(vec3 c){ return mix(c*12.92, 1.055*pow(max(c, vec3(0.0031308)), vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
// print grade in display space: cool shadows, warm lights, a breath of lift, gentle S-curve
vec3 printGrade(vec3 c){
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(c, c*vec3(0.95, 0.99, 1.07), (1.0 - smoothstep(0.0, 0.42, l))*0.55);
  c *= mix(vec3(1.0), vec3(1.022, 1.0, 0.962), smoothstep(0.35, 0.95, l));
  c = c*0.988 + vec3(0.0085, 0.0080, 0.0125);
  c = mix(c, c*c*(3.0 - 2.0*c), 0.22);
  return clamp(c, 0.0, 1.0);
}
vec3 film(vec3 lin){ return printGrade(toSRGB(acesFilmic(lin))); }
`;

const m3 = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const cl = (x) => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mx = (a, b, t) => a + (b - a) * t;
export function film(lin) {
  let c = lin.map((v) => v / .6);
  c = m3([.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777], c).map((v) => (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .4329510) + .238081));
  c = m3([1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602], c).map(cl).map((v) => v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055);
  const l = .2126 * c[0] + .7152 * c[1] + .0722 * c[2], s = (1 - ss(0, .42, l)) * .55, h = ss(.35, .95, l);
  c = c.map((v, i) => { v *= mx(1, [.95, .99, 1.07][i], s); v *= mx(1, [1.022, 1, .962][i], h); v = v * .988 + [.0085, .0080, .0125][i]; return cl(mx(v, v * v * (3 - 2 * v), .22)); });
  return c;
}
export const hexToRgb = (h) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

// scene-linear colour whose film print is the given hex (Newton with a numeric Jacobian, solved in log space)
const memo = new Map();
export function light(hex) {
  if (memo.has(hex)) return memo.get(hex).slice();
  const want = hexToRgb(hex); let x = want.map((v) => Math.log(Math.max(Math.pow(v, 2.2) * .8, 1e-4)));
  const F = (y) => film(y.map(Math.exp)).map((v, i) => v - want[i]), err = (r) => r.reduce((s, v) => s + v * v, 0);
  let r = F(x), e = err(r);
  for (let it = 0; it < 60 && e > 1e-9; it++) {
    const J = [0, 1, 2].map((k) => { const y = x.slice(); y[k] += .01; return F(y).map((v, i) => (v - r[i]) / .01); });  // J[k][i] = d r_i / d x_k
    const A = [0, 1, 2].map((i) => [0, 1, 2].map((j) => J[i].reduce((s, v, k) => s + v * J[j][k], 0) + (i === j ? 1e-5 : 0))), b = [0, 1, 2].map((i) => -J[i].reduce((s, v, k) => s + v * r[k], 0));
    const D = det(A), dx = [0, 1, 2].map((c) => det(A.map((row, i) => row.map((v, j) => j === c ? b[i] : v))) / D);
    let s = 1, ok = false; for (let t = 0; t < 8; t++, s *= .5) { const y = x.map((v, i) => Math.max(-9.5, Math.min(3, v + s * Math.max(-1.2, Math.min(1.2, dx[i]))))), r2 = F(y), e2 = err(r2); if (e2 < e) { x = y; r = r2; e = e2; ok = true; break; } }
    if (!ok) break;
  }
  const o = x.map(Math.exp); memo.set(hex, o); return o.slice();
}
const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

// black-body colour (scene-linear Rec.709, max channel = 1), Planck locus via Kang et al. chromaticity fit
export function kelvin(T) {
  const x = T < 4000 ? -0.2661239e9 / T ** 3 - 0.2343589e6 / T ** 2 + 0.8776956e3 / T + 0.179910 : -3.0258469e9 / T ** 3 + 2.1070379e6 / T ** 2 + 0.2226347e3 / T + 0.240390;
  const y = T < 2222 ? -1.1063814 * x ** 3 - 1.34811020 * x ** 2 + 2.18555832 * x - 0.20219683 : T < 4000 ? -0.9549476 * x ** 3 - 1.37418593 * x ** 2 + 2.09137015 * x - 0.16748867 : 3.0817580 * x ** 3 - 5.87338670 * x ** 2 + 3.75112997 * x - 0.37001483;
  const X = x / y, Z = (1 - x - y) / y, c = [3.2404542 * X - 1.5371385 - .4985314 * Z, -.9692660 * X + 1.8760108 + .0415560 * Z, .0556434 * X - .2040259 + 1.0572252 * Z].map((v) => Math.max(v, 0)), m = Math.max(...c);
  return c.map((v) => v / m);
}
