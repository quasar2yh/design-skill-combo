// 텍스처를 시작할 때 GPU로 한 번 굽는다. 내려받는 이미지 파일은 없다.
import { FloatType, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, NearestFilter, RGBAFormat, RepeatWrapping, UnsignedByteType, Vector2, Vector3, WebGL3DRenderTarget, WebGLRenderTarget } from 'three';
import { Pass } from './pass.js';

const TILE = /* glsl */`
float h21(vec2 p, float per) { p = mod(p, per); vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p, float per) { p = mod(p, per); vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float grad2(vec2 p, float per) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  #define G(o) dot(normalize(h22(i + o, per) - 0.5 + 1e-4), f - o)
  return mix(mix(G(vec2(0,0)), G(vec2(1,0)), u.x), mix(G(vec2(0,1)), G(vec2(1,1)), u.x), u.y);
}
float fbm2(vec2 uv, float per, int oct) { float a = 0.5, s = 0.0; for (int i = 0; i < oct; i++) { s += a * grad2(uv * per, per); per *= 2.0; a *= 0.5; } return s; }
// 최근접 두 거리와 셀 번호
vec4 worley2(vec2 p, float per, float jit) {
  vec2 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0; vec2 id = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(x, y), c = o + 0.5 + (h22(i + o, per) - 0.5) * jit; float d = length(c - f);
    if (d < d1) { d2 = d1; d1 = d; id = mod(i + o, per); } else if (d < d2) d2 = d;
  }
  return vec4(d1, d2, id);
}`;

const NOISE = TILE + /* glsl */`
in vec2 vUv; out vec4 o;
void main() {
  float n = fbm2(vUv, 4.0, 7) * 1.25 + 0.5;
  // 뭉게구름용 둥근 봉오리: 뒤집은 워리 잡음을 겹친다
  vec2 q = vUv + 0.018 * vec2(grad2(vUv * 8.0, 8.0), grad2(vUv * 8.0 + 31.7, 8.0));
  float b = 0.0, a = 0.56, per = 5.0;
  for (int i = 0; i < 5; i++) { float d = worley2(q * per, per, 0.92).x; b += a * (1.0 - min(d * d * 1.25, 1.0)); per *= 2.0; a *= 0.46; }
  float r = 0.0, am = 0.55, pr = 5.0, pv = 1.0;
  for (int i = 0; i < 6; i++) { float g = 1.0 - abs(grad2(vUv * pr, pr)) * 2.4; g = max(g, 0.0); g *= g; r += am * g * pv; pv = g; pr *= 2.0; am *= 0.5; }
  o = vec4(clamp(n, 0.0, 1.0), clamp(b, 0.0, 1.0), clamp(r, 0.0, 1.0), h21(floor(vUv * 512.0), 512.0));
}`;

// 굽기는 두 단계다. 1) 높이, 난수, 홈의 밝기  2) 높이에서 기울기(rg), 그늘(b), 난수(a)를 뽑는다
const FINISH = /* glsl */`
uniform sampler2D tH; uniform vec2 uK; uniform vec3 uOccK; in vec2 vUv; out vec4 o;
void main() {
  int n = textureSize(tH, 0).x; ivec2 p = ivec2(gl_FragCoord.xy); vec4 c = texelFetch(tH, p, 0);
  #define AT(d) texelFetch(tH, (p + (d) + n * 4) % n, 0).x
  vec2 g = -vec2(AT(ivec2(1, 0)) - AT(ivec2(-1, 0)), AT(ivec2(0, 1)) - AT(ivec2(0, -1))) * 0.5 * float(n) * uK; g /= max(1.0, length(g));
  float occ = 0.0; for (int i = 0; i < 12; i++) { float a = float(i) * 2.399963, r = uOccK.x * (0.45 + 0.55 * float(i) / 11.0) * float(n); occ += clamp(AT(ivec2(vec2(cos(a), sin(a)) * r)) - c.x - uOccK.y, 0.0, 0.6); }
  o = vec4(g * 0.5 + 0.5, clamp(c.z * exp(-occ / 12.0 * uOccK.z), 0.0, 1.0), c.y);
}`;

// 겹쳐진 비늘
const SCALE = TILE + /* glsl */`
in vec2 vUv; out vec4 o;
// u: 꼬리 방향. 앞쪽 줄이 뒤쪽 줄을 덮는다
vec3 scaleAt(vec2 uv) {
  const float NX = 12.0, NY = 14.0;
  uv += 0.005 * vec2(grad2(uv * 9.0, 9.0), grad2(uv * 9.0 + 7.7, 9.0));
  vec2 p = uv * vec2(NX, NY); vec3 best = vec3(-0.6, 0.0, 0.0); float top = -1e3, row0 = floor(p.x);
  for (int i = -2; i <= 1; i++) {
    float row = row0 + float(i), sh = mod(row, 2.0) * 0.5, c0 = floor(p.y - sh);
    for (int j = -1; j <= 1; j++) {
      vec2 id = vec2(mod(row, NX), mod(c0 + float(j), NY)), r = h22(id + 17.0, 97.0); float r2 = h21(id + 5.0, 89.0);
      vec2 q = vec2(p.x - row, p.y - (c0 + float(j) + 0.5 + sh)) - (r - 0.5) * vec2(0.24, 0.16); q.y += (r2 - 0.5) * 0.16 * q.x;
      float len = 1.58 + 0.30 * r2, t = q.x / len; if (t < -0.12 || t > 1.0) continue;
      float w = (0.62 + 0.05 * r.x) * pow(max(1.0 - pow(max(t, 0.0), 2.2), 0.0), 0.62), x = abs(q.y) / max(w, 1e-3); if (x > 1.0) continue;
      float pr = -float(i); if (pr <= top) continue; top = pr;
      float edge = min((1.0 - x) * w * 2.0, (1.0 - t) * 1.5), y = q.y / 0.62;
      float h = 0.40 * t + 0.26 * (1.0 - x * x) * (1.0 - 0.35 * t);                                   // 들린 끝과 볼록한 등
      h += 0.15 * exp(-sqrt(q.y * q.y + 0.0005) * 13.0) * smoothstep(0.10, 0.45, t) * (1.0 - smoothstep(0.80, 1.0, t)); // 가운데 용골
      h -= 0.10 * exp(-edge * 11.0);                                                                  // 얇아지는 가장자리
      h += 0.010 * sin(edge * 46.0 + r2 * 6.0) * exp(-edge * 2.4);                                     // 성장선
      h += 0.020 * grad2(vec2(y * 7.0 + id.x * 3.0, q.x * 1.3 + id.y * 5.0), 256.0) + 0.010 * grad2(q * 9.0 + id * 3.1, 256.0) + (r2 - 0.5) * 0.14;
      best = vec3(h, r.x, edge);
    }
  }
  return best;
}
void main() { vec3 c = scaleAt(vUv); o = vec4(c.x, c.y, 0.62 + 0.38 * smoothstep(0.0, 0.10, c.z), 0.0); }`;

// 머리의 크고 작은 각질판: 보로노이 경계까지의 거리로 홈의 폭을 고르게 잡는다
const PLATE = TILE + /* glsl */`
in vec2 vUv; out vec4 o;
vec2 hv(vec2 p, vec2 per) { p = mod(p, per); vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float cell(vec2 p, vec2 per, float jit, out vec2 id, out vec2 rel) {
  vec2 i = floor(p), f = fract(p), mg = vec2(0.0), mr = vec2(9.0); float md = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), r = g + 0.5 + (hv(i + g, per) - 0.5) * jit - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
  float e = 9.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 g = mg + vec2(x, y), r = g + 0.5 + (hv(i + g, per) - 0.5) * jit - f, dv = r - mr; if (dot(dv, dv) < 1e-5) continue;
    float k = dot(0.5 * (mr + r), normalize(dv)), h = max(0.24 - abs(e - k), 0.0) / 0.24; e = min(e, k) - h * h * 0.060;
  }
  id = mod(i + mg, per); rel = -mr; return max(e, 0.0);
}
vec3 plate(vec2 uv) {
  uv += 0.007 * vec2(grad2(uv * 7.0, 7.0), grad2(uv * 7.0 + 9.3, 7.0));
  const vec2 A = vec2(7.0, 12.0), B = vec2(21.0, 36.0); vec2 ia, ra, ib, rb; float ea = cell(uv * A, A, 0.86, ia, ra), eb = cell(uv * B, B, 0.80, ib, rb);
  float r = h21(ia + 3.0, 97.0), r2 = h21(ib + 11.0, 89.0), split = step(r, 0.40); vec2 tl = hv(ia + 41.0, vec2(101.0)) - 0.5;
  float big = 1.0 - exp(-ea * 9.0), sm = (1.0 - exp(-eb * 5.5)) * 0.42;
  float dome = 1.0 - dot(ra, ra) * 1.5, body = 0.52 * big + 0.50 * dome + dot(tl, ra) * 0.34 + 0.20 * ra.x + 0.15 * exp(-sqrt((ra.y + tl.x * 0.2) * (ra.y + tl.x * 0.2) + 0.0012) * 8.0) * smoothstep(0.03, 0.25, ea) + (r - 0.5) * 0.18;
  float h = mix(body, 0.30 * min(big, 0.55) / 0.55 + 0.36 * dome + sm - dot(rb, rb) * 0.22 + (r2 - 0.5) * 0.10, split);
  h += 0.016 * sin(ea * 58.0 + r * 9.0) * exp(-ea * 5.0) * (1.0 - split);
  h += 0.030 * grad2(uv * vec2(48.0, 128.0), 1024.0) + 0.022 * grad2(uv * 170.0, 170.0);
  float pit = worley2(uv * 90.0, 90.0, 1.0).x; h -= 0.045 * (1.0 - smoothstep(0.05, 0.28, pit)) * step(0.72, h21(floor(uv * 90.0), 90.0));
  return vec3(h, mix(r, r2, split), min(ea, mix(9.0, eb / 3.0 + 0.02, split)));
}
void main() { vec3 c = plate(vUv); o = vec4(c.x, c.y, 0.16 + 0.84 * smoothstep(0.0, 0.13, c.z), 0.0); }`;

// 바위: 비스듬한 지층을 따라 쪼개진 면 + 성긴 균열 + 거친 입자
const ROCK = TILE + /* glsl */`
in vec2 vUv; out vec4 o;
vec2 hv(vec2 p, vec2 per) { p = mod(p, per); vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float shard(vec2 p, vec2 per, float seed, out float edge) {
  vec2 i = floor(p), f = fract(p), id = vec2(0.0), dv = vec2(0.0); float d1 = 9.0, d2 = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), r = f - (g + 0.5 + (hv(i + g, per) - 0.5) * 0.95); float d = length(r); if (d < d1) { d2 = d1; d1 = d; id = mod(i + g, per); dv = r; } else if (d < d2) d2 = d; }
  edge = d2 - d1; vec2 a = hv(id + seed, vec2(211.0)) - 0.5; return hv(id + seed + 7.0, vec2(223.0)).x - 0.5 + dot(a, dv) * 1.9;
}
vec2 H(vec2 uv) {
  vec2 q = uv + vec2(0.030, 0.022) * vec2(fbm2(uv, 5.0, 5), fbm2(uv + 0.37, 5.0, 5)); float e1, e2, e3, e4;
  float a = shard(q * vec2(3.0, 6.0), vec2(3.0, 6.0), 11.0, e1), b = shard(q * vec2(8.0, 15.0), vec2(8.0, 15.0), 23.0, e2), c = shard(q * vec2(19.0, 37.0), vec2(19.0, 37.0), 37.0, e3), d = shard(q * vec2(47.0, 83.0), vec2(47.0, 83.0), 53.0, e4);
  float where = smoothstep(0.02, 0.30, fbm2(uv + 0.13, 3.0, 4) + 0.10), crack = 1.0 - (1.0 - smoothstep(0.0, 0.045, e1)) * where - 0.6 * (1.0 - smoothstep(0.0, 0.07, e2)) * (1.0 - where);
  float strata = grad2(vec2(q.x * 2.0, q.y * 34.0), 34.0) * 0.5 + grad2(vec2(q.x * 4.0, q.y * 78.0), 78.0) * 0.25;
  float h = a * 0.66 + b * 0.36 + c * 0.085 + d * 0.018 + strata * 0.24 + 0.52 * fbm2(uv, 7.0, 7) + 0.16 * crack; return vec2(h, crack);
}
void main() { vec2 c = H(vUv); o = vec4(c.x, clamp(fbm2(vUv + 0.71, 5.0, 6) + 0.5, 0.0, 1.0), clamp(0.5 + 0.55 * c.x, 0.0, 1.0), 0.0); }`;

const VOL = /* glsl */`
uniform float uZ; in vec2 vUv; out vec4 o;
vec3 h33(vec3 p, float per) { p = mod(p, per); p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float w3(vec3 p, float per) { vec3 i = floor(p), f = fract(p); float d = 9.0; for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 o = vec3(x, y, z); vec3 c = o + h33(i + o, per) - f; d = min(d, dot(c, c)); } return 1.0 - min(d, 1.0); }
void main() { vec3 p = vec3(vUv, uZ); float v = w3(p * 4.0, 4.0) * 0.55 + w3(p * 8.0, 8.0) * 0.28 + w3(p * 16.0, 16.0) * 0.17; o = vec4(v); }`;

export function bakeTextures(renderer, hi = true) {
  const target = (size, type, mip, aniso) => new WebGLRenderTarget(size, size, { format: RGBAFormat, type, minFilter: mip ? LinearMipmapLinearFilter : NearestFilter, magFilter: mip ? LinearFilter : NearestFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping, generateMipmaps: mip, depthBuffer: false, anisotropy: aniso });
  const fine = renderer.extensions.has('EXT_color_buffer_float') ? FloatType : HalfFloatType, an = Math.min(renderer.capabilities.getMaxAnisotropy(), hi ? 8 : 2);
  const fin = new Pass(FINISH, { tH: { value: null }, uK: { value: new Vector2() }, uOccK: { value: new Vector3() } });
  const make = (size, frag, aniso, k, occ) => {
    const rt = target(size, UnsignedByteType, true, aniso), p = new Pass(frag, {});
    if (!k) p.render(renderer, rt);
    else { const h = target(size, fine, false, 1); p.render(renderer, h); fin.uniforms.tH.value = h.texture; fin.uniforms.uK.value.set(...k); fin.uniforms.uOccK.value.set(...occ); fin.render(renderer, rt); h.dispose(); }
    p.dispose(); return rt.texture;
  };
  const noise = make(512, NOISE, 1);
  const scales = make(hi ? 1024 : 512, SCALE, an, [12 / 90, 14 / 90], [0.018, 0.03, 7.6]), plates = make(hi ? 2048 : 512, PLATE, an, [1 / 62, 1 / 62], [0.010, 0.02, 1.5]), rock = make(hi ? 1024 : 512, ROCK, an, [1 / 34, 1 / 34], [0.012, 0, 5.4]);
  fin.dispose();
  const S = 48, v = new WebGL3DRenderTarget(S, S, S, { format: RGBAFormat, type: UnsignedByteType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, generateMipmaps: false });
  v.texture.wrapS = v.texture.wrapT = v.texture.wrapR = RepeatWrapping;
  const p = new Pass(VOL, { uZ: { value: 0 } });
  for (let z = 0; z < S; z++) { p.uniforms.uZ.value = (z + 0.5) / S; p.render(renderer, v, z); }
  p.dispose();
  renderer.setRenderTarget(null);
  return { noise, scales, plates, rock, vol: v.texture };
}
