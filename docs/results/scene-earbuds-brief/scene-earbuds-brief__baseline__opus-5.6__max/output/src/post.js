// 후처리: 피사계 심도 → 빛 번짐 → 색 보정
import {
  BufferAttribute, BufferGeometry, Camera, GLSL3, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending,
  Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget,
} from 'three';

const vs = /* glsl */ `
out vec2 uv0;
void main() { uv0 = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
const head = /* glsl */ `
precision highp float;
in vec2 uv0;
out vec4 o;
`;

// 재질 셰이더가 눌러서 저장한 밝기를 되돌린다 (glsl.js 의 finish 와 짝)
const expand = /* glsl */ `
vec3 expand(vec3 c) { return c / max(1.0 - max(c.r, max(c.g, c.b)), 0.004); }
`;

const cocChunk = /* glsl */ `
uniform vec3 uLens; // 초점 거리(mm), 조리개 세기(px), 최대 흐림(px)
float coc(float z) { return clamp(uLens.y * (z - uLens.x) / z, -uLens.z, uLens.z); }
`;

const PREFILTER = head + cocChunk + expand + /* glsl */ `
uniform sampler2D tex;
uniform vec2 px;
void main() {
  // 가는 줄무늬가 절반 해상도에서 물결무늬로 바뀌지 않도록 넓게 평균 낸다
  vec3 s = vec3(0.0);
  float w = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 c = expand(texture(tex, uv0 + vec2(x, y) * px).rgb);
    float l = (2.0 - abs(float(x))) * (2.0 - abs(float(y))) / (1.0 + 0.15 * max(c.r, max(c.g, c.b)));
    s += c * l;
    w += l;
  }
  // 흐림 정도는 네 화소 가운데 가장 또렷한 값을 따른다
  float c0 = 1e3;
  for (int i = 0; i < 4; i++) {
    float k = coc(texture(tex, uv0 + (vec2(i & 1, i >> 1) - 0.5) * px).a);
    if (abs(k) < abs(c0)) c0 = k;
  }
  o = vec4(s / w, c0);
}`;

const GATHER = (taps) => head + /* glsl */ `
#define TAPS ${taps}
uniform sampler2D tex;
uniform vec2 px;      // 절반 해상도 픽셀
uniform float maxR;   // 절반 해상도 기준 최대 반지름
void main() {
  vec4 c0 = textureLod(tex, uv0, 0.0);
  float a0 = abs(c0.a) * 0.5;
  vec3 sum = c0.rgb;
  float tot = 1.0;
  float amount = a0;
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.28318;
  float lod = clamp(log2(maxR * 1.77 / sqrt(float(TAPS))) - 0.6, 0.0, 3.0);
  for (int i = 0; i < TAPS; i++) {
    float r = sqrt((float(i) + 0.5) / float(TAPS)) * maxR;
    float th = float(i) * 2.39996323 + j;
    vec4 s = textureLod(tex, uv0 + vec2(cos(th), sin(th)) * r * px, lod);
    float a = abs(s.a) * 0.5;
    if (s.a > c0.a) a = min(a, a0 * 2.0);
    float m = smoothstep(r - 0.9, r + 0.9, a);
    sum += mix(sum / tot, s.rgb, m);
    tot += 1.0;
    // 앞쪽 흐림은 또렷한 배경 위로도 번져야 한다
    if (s.a < 0.0) amount = max(amount, a * m * 0.9);
  }
  o = vec4(sum / tot, amount);
}`;

const SOFTEN = head + /* glsl */ `
uniform sampler2D tex;
uniform vec2 px;
void main() {
  vec4 s = vec4(0.0);
  float w = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    float k = (2.0 - abs(float(x))) * (2.0 - abs(float(y)));
    s += texture(tex, uv0 + vec2(x, y) * px) * k;
    w += k;
  }
  o = s / w;
}`;

const DOWN = head + /* glsl */ `
uniform sampler2D tex;
uniform vec2 px;
uniform float first;
vec3 t(float x, float y) {
  vec3 c = textureLod(tex, uv0 + vec2(x, y) * px, 0.0).rgb;
  return first > 0.5 ? c / (1.0 + 0.08 * max(c.r, max(c.g, c.b))) : c;
}
void main() {
  vec3 e = t(0., 0.);
  vec3 c = e * 0.125;
  c += (t(-2., 2.) + t(2., 2.) + t(-2., -2.) + t(2., -2.)) * 0.03125;
  c += (t(0., 2.) + t(-2., 0.) + t(2., 0.) + t(0., -2.)) * 0.0625;
  c += (t(-1., 1.) + t(1., 1.) + t(-1., -1.) + t(1., -1.)) * 0.125;
  o = vec4(min(c, vec3(60.0)), 1.0);
}`;

const UP = head + /* glsl */ `
uniform sampler2D tex;
uniform sampler2D base;
uniform vec2 px;
uniform float k;
void main() {
  vec3 s = vec3(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++)
    s += texture(tex, uv0 + vec2(x, y) * px).rgb * (2.0 - abs(float(x))) * (2.0 - abs(float(y)));
  o = vec4(mix(texture(base, uv0).rgb, s / 16.0, k), 1.0);
}`;

// 다중 표본을 쓰지 못할 때, 윤곽을 따라 섞어 계단을 누그러뜨린다 (FXAA 방식)
const SMOOTH = /* glsl */ `
float luma(vec3 c) { return sqrt(dot(c, vec3(0.3, 0.5, 0.2))); }
vec3 sharp(vec3 m) {
  vec2 r = 1.0 / uRes;
  float a = luma(textureLod(tex, uv0 + vec2(-r.x, r.y), 0.0).rgb);
  float b = luma(textureLod(tex, uv0 + r, 0.0).rgb);
  float c = luma(textureLod(tex, uv0 - r, 0.0).rgb);
  float d = luma(textureLod(tex, uv0 + vec2(r.x, -r.y), 0.0).rgb);
  float l = luma(m);
  float lo = min(l, min(min(a, b), min(c, d)));
  float hi = max(l, max(max(a, b), max(c, d)));
  if (hi - lo < 0.04) return m;
  vec2 g = vec2(c + d - a - b, a + c - b - d);
  g = clamp(g / (min(abs(g.x), abs(g.y)) + max((a + b + c + d) * 0.03, 0.008)), -6.0, 6.0) * r;
  vec3 near = 0.5 * (textureLod(tex, uv0 - g / 6.0, 0.0).rgb + textureLod(tex, uv0 + g / 6.0, 0.0).rgb);
  vec3 wide = 0.5 * near + 0.25 * (textureLod(tex, uv0 - g * 0.5, 0.0).rgb + textureLod(tex, uv0 + g * 0.5, 0.0).rgb);
  float w = luma(wide);
  return w < lo || w > hi ? near : wide;
}`;

const GRADE = (fxaa) => head + cocChunk + expand + /* glsl */ `
uniform sampler2D tex;
uniform sampler2D blur;
uniform sampler2D glow;
uniform float uBloom;
uniform float uExposure;
uniform float uVignette;
uniform float uGrain;
uniform float uTime;
uniform vec2 uRes;
${fxaa ? SMOOTH : 'vec3 sharp(vec3 m) { return m; }'}
float h(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
// 필름 곡선: 어두운 쪽은 단단하게 누르고 밝은 쪽은 천천히 꺾는다
vec3 film(vec3 x) {
  const mat3 A = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
  const mat3 B = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
  x = A * x;
  x = (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081);
  return clamp(B * x, 0.0, 1.0);
}
void main() {
  vec4 a = texture(tex, uv0);
  vec4 b = texture(blur, uv0);
  float k = max(abs(coc(a.a)), b.a * 2.0);
  vec3 c = mix(expand(sharp(a.rgb)), b.rgb, smoothstep(0.7, 2.6, k));
  c = mix(c, texture(glow, uv0).rgb, uBloom);
  vec2 d = (uv0 - 0.5) * vec2(1.0, 0.72);
  c *= mix(1.0, smoothstep(0.85, 0.15, length(d)), uVignette);
  c = film(c * uExposure);
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  vec2 p = floor(uv0 * uRes);
  float f = floor(uTime * 24.0);
  float n = h(p + f * 17.13) + h(p + f * 31.7 + 91.0) - 1.0;
  float l = dot(c, vec3(0.3, 0.5, 0.2));
  c += n * (uGrain * (0.35 + 0.65 * smoothstep(0.0, 0.35, l)) * (1.0 - 0.6 * l) + 0.9 / 255.0);
  o = vec4(c, 1.0);
}`;

/** taps = 심도 표본 수, samples = 계단 현상 제거 표본 수 */
export function createPipeline(renderer, { taps = 40, samples = 4 } = {}) {
  const tri = new BufferGeometry();
  tri.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new Mesh(tri);
  quad.frustumCulled = false;
  const scene = new Scene();
  scene.add(quad);
  const cam = new Camera();

  const mat = (fragmentShader, uniforms) =>
    new ShaderMaterial({
      glslVersion: GLSL3, vertexShader: vs, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: NoBlending,
    });
  const rt = (opts = {}) =>
    new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, ...opts });

  const full = rt({ samples, depthBuffer: true });
  const halfA = rt({ generateMipmaps: true, minFilter: LinearMipmapLinearFilter });
  const halfB = rt();
  const halfC = rt();
  const LEVELS = 5; // 1/4 ~ 1/64
  const down = Array.from({ length: LEVELS }, () => rt());
  const up = Array.from({ length: LEVELS - 1 }, () => rt());

  const uLens = { value: new Vector3(100, 0, 20) };
  const P = {
    pre: mat(PREFILTER, { tex: { value: null }, px: { value: new Vector2() }, uLens }),
    gather: mat(GATHER(taps), { tex: { value: null }, px: { value: new Vector2() }, maxR: { value: 8 } }),
    soften: mat(SOFTEN, { tex: { value: null }, px: { value: new Vector2() } }),
    down: mat(DOWN, { tex: { value: null }, px: { value: new Vector2() }, first: { value: 0 } }),
    up: mat(UP, { tex: { value: null }, base: { value: null }, px: { value: new Vector2() }, k: { value: 0.62 } }),
    grade: mat(GRADE(samples === 0), {
      tex: { value: null }, blur: { value: null }, glow: { value: null }, uLens, uBloom: { value: 0.04 }, uExposure: { value: 1 },
      uVignette: { value: 0.5 }, uGrain: { value: 0.03 }, uTime: { value: 0 }, uRes: { value: new Vector2(1920, 1080) },
    }),
  };

  const draw = (material, target, set) => {
    for (const k in set) {
      const u = material.uniforms[k];
      const v = set[k];
      if (Array.isArray(v)) u.value.set(...v);
      else u.value = v;
    }
    quad.material = material;
    renderer.setRenderTarget(target);
    renderer.render(scene, cam);
  };

  let W = 4;
  let H = 4;
  return {
    grade: P.grade.uniforms,
    materials: Object.values(P),
    setSize(w, h) {
      W = w;
      H = h;
      full.setSize(w, h);
      let x = Math.ceil(w / 2);
      let y = Math.ceil(h / 2);
      for (const t of [halfA, halfB, halfC]) t.setSize(x, y);
      for (let i = 0; i < LEVELS; i++) {
        x = Math.max(2, Math.round(x / 2));
        y = Math.max(2, Math.round(y / 2));
        down[i].setSize(x, y);
        if (i < LEVELS - 1) up[i].setSize(x, y);
      }
    },
    /** lens: 초점 거리(mm), 조리개 세기, 최대 흐림(1080p 기준 px) */
    render(stage, camera, lens) {
      renderer.setRenderTarget(full);
      renderer.clear();
      renderer.render(stage, camera);

      const k = H / 1080;
      uLens.value.set(lens.focus, lens.aperture * k, lens.max * k);
      const half = [1 / halfA.width, 1 / halfA.height];
      draw(P.pre, halfA, { tex: full.texture, px: [1 / W, 1 / H] });
      draw(P.gather, halfB, { tex: halfA.texture, px: half, maxR: Math.max(lens.max * k * 0.5, 1) });
      draw(P.soften, halfC, { tex: halfB.texture, px: half });

      let t = halfA;
      for (let i = 0; i < LEVELS; i++) {
        draw(P.down, down[i], { tex: t.texture, px: [1 / t.width, 1 / t.height], first: i === 0 ? 1 : 0 });
        t = down[i];
      }
      for (let i = LEVELS - 2; i >= 0; i--) {
        draw(P.up, up[i], { tex: t.texture, base: down[i].texture, px: [1 / t.width, 1 / t.height] });
        t = up[i];
      }
      draw(P.grade, null, { tex: full.texture, blur: halfC.texture, glow: t.texture, uRes: [W, H] });
    },
  };
}
