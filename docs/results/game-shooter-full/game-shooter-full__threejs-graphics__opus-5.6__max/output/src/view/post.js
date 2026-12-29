// 최종 화면 합성: HDR 장면(MSAA, 가장 낮은 단계에서는 FXAA) → 블룸(이중 필터) → 노출 → 톤맵 1회 → sRGB + 디더링
// 톤맵은 Khronos Neutral. 채도 높은 색을 거의 그대로 보존하므로 적 탄 #ff7a1a와 내 탄 #3ee6ff의 색이 틀어지지 않습니다.

import * as THREE from 'three';

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const DOWN = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform vec2 uThreshold; // x: 문턱, y: 무릎
// 비정상 값(NaN)이 하나라도 섞이면 블룸으로 번지므로 여기서 걸러 냅니다.
vec3 S(float x, float y) {
  vec3 c = texture2D(tSrc, vUv + vec2(x, y) * uTexel).rgb;
  return c.r + c.g + c.b < 1e5 ? min(c, vec3(24.0)) : vec3(0.0);
}
#ifdef FIRST
float K(vec3 c) { return 1.0 / (1.0 + max(c.r, max(c.g, c.b))); }
#endif
void main() {
  vec3 a = S(-2.0, 2.0), b = S(0.0, 2.0), c = S(2.0, 2.0);
  vec3 d = S(-2.0, 0.0), e = S(0.0, 0.0), f = S(2.0, 0.0);
  vec3 g = S(-2.0, -2.0), h = S(0.0, -2.0), i = S(2.0, -2.0);
  vec3 j = S(-1.0, 1.0), k = S(1.0, 1.0), l = S(-1.0, -1.0), m = S(1.0, -1.0);
  vec3 g0 = (j + k + l + m) * 0.25;
  vec3 g1 = (a + b + d + e) * 0.25;
  vec3 g2 = (b + c + e + f) * 0.25;
  vec3 g3 = (d + e + g + h) * 0.25;
  vec3 g4 = (e + f + h + i) * 0.25;
  vec3 col;
#ifdef FIRST
  // 작은 고휘도 점(불꽃)이 깜빡이지 않도록 밝기 가중 평균
  float w0 = K(g0) * 0.5, w1 = K(g1) * 0.125, w2 = K(g2) * 0.125, w3 = K(g3) * 0.125, w4 = K(g4) * 0.125;
  col = (g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3 + g4 * w4) / (w0 + w1 + w2 + w3 + w4);
  float br = max(col.r, max(col.g, col.b));
  float soft = clamp(br - uThreshold.x + uThreshold.y, 0.0, 2.0 * uThreshold.y);
  soft = soft * soft / (4.0 * uThreshold.y + 1e-4);
  col *= max(soft, br - uThreshold.x) / max(br, 1e-4);
#else
  col = g0 * 0.5 + (g1 + g2 + g3 + g4) * 0.125;
#endif
  gl_FragColor = vec4(col, 1.0);
}`;

const UP = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform float uWeight;
vec3 S(float x, float y) { return texture2D(tSrc, vUv + vec2(x, y) * uTexel).rgb; }
void main() {
  vec3 c = S(0.0, 0.0) * 4.0;
  c += (S(-1.0, 0.0) + S(1.0, 0.0) + S(0.0, -1.0) + S(0.0, 1.0)) * 2.0;
  c += S(-1.0, -1.0) + S(1.0, -1.0) + S(-1.0, 1.0) + S(1.0, 1.0);
  gl_FragColor = vec4(c / 16.0 * uWeight, 1.0);
}`;

const FINAL = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tScene;
uniform sampler2D tBloom;
uniform vec2 uRes;
uniform float uBloom;
uniform float uExposure;
uniform float uVignette;
uniform float uHurt;
uniform float uShock;
uniform float uTime;
uniform float uSmooth; // MSAA를 끈 단계에서만 1

// 계단 지우기(FXAA). 밝은 탄의 가장자리도 고르게 섞이도록 밝기를 0..1로 눌러 계산한 뒤 되돌립니다.
vec3 tapped(vec2 uv) {
  vec3 c = texture2D(tScene, uv).rgb;
  return c / (1.0 + max(c.r, max(c.g, c.b)));
}
float luma(vec3 c) { return sqrt(dot(c, vec3(0.299, 0.587, 0.114))); }
vec3 antialias(vec2 uv) {
  vec2 px = 1.0 / uRes;
  vec3 m = tapped(uv);
  float lm = luma(m);
  float nw = luma(tapped(uv + px * vec2(-1.0, 1.0)));
  float ne = luma(tapped(uv + px));
  float sw = luma(tapped(uv - px));
  float se = luma(tapped(uv + px * vec2(1.0, -1.0)));
  float lo = min(lm, min(min(nw, ne), min(sw, se)));
  float hi = max(lm, max(max(nw, ne), max(sw, se)));
  if (hi - lo > max(0.03, hi * 0.11)) {
    vec2 dir = vec2(nw + ne - sw - se, nw + sw - ne - se);
    dir /= min(abs(dir.x), abs(dir.y)) + max((nw + ne + sw + se) * 0.03125, 0.008);
    dir = clamp(dir, -8.0, 8.0) * px;
    vec3 a = 0.5 * (tapped(uv - dir / 6.0) + tapped(uv + dir / 6.0));
    vec3 b = 0.5 * a + 0.25 * (tapped(uv - dir * 0.5) + tapped(uv + dir * 0.5));
    float lb = luma(b);
    m = lb < lo || lb > hi ? a : b;
  }
  return m / max(1.0 - max(m.r, max(m.g, m.b)), 1e-3);
}

vec3 neutral(vec3 color) {
  const float start = 0.8 - 0.04;
  const float desat = 0.055; // 표준값 0.15보다 낮춰 붉은 눈과 경고등이 분홍으로 바래지 않게
  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;
  float peak = max(color.r, max(color.g, color.b));
  if (peak < start) return color;
  float d = 1.0 - start;
  float newPeak = 1.0 - d * d / (peak + d - start);
  color *= newPeak / peak;
  float g = 1.0 - 1.0 / (desat * (peak - newPeak) + 1.0);
  return mix(color, vec3(newPeak), g);
}
vec3 toSRGB(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }

void main() {
  vec2 q = vUv - 0.5;
  float rad = dot(q, q);
  vec3 col;
  if (uSmooth > 0.5) {
    col = antialias(vUv);
  } else {
    // 피격 순간에만 가장자리 색이 살짝 갈라집니다.
    vec2 off = q * rad * uShock * 0.05;
    col.r = texture2D(tScene, vUv + off).r;
    col.g = texture2D(tScene, vUv).g;
    col.b = texture2D(tScene, vUv - off).b;
  }
  col += texture2D(tBloom, vUv).rgb * uBloom;
  col *= uExposure;

  vec2 a = q * vec2(min(uRes.x / uRes.y, 1.9) / 1.6, 1.0);
  float r = length(a) * 1.35;
  col *= 1.0 - uVignette * smoothstep(0.35, 1.05, r);
  float edge = smoothstep(0.48, 1.06, r);
  col = mix(col, vec3(0.7, 0.03, 0.02), edge * uHurt * 0.72);

  col = toSRGB(clamp(neutral(col), 0.0, 1.0));
  col += (ign(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`;

const LEVELS = 6;

export class Post {
  constructor(renderer, { samples = 4, bloom = true } = {}) {
    this.renderer = renderer;
    this.samples = samples;
    this.bloomOn = bloom;
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    tri.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    this.quad = new THREE.Mesh(tri);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
    this.scene.matrixAutoUpdate = false;

    const base = { vertexShader: VERT, depthTest: false, depthWrite: false, toneMapped: false };
    const threshold = { value: new THREE.Vector2(1.05, 0.35) };
    this.first = new THREE.ShaderMaterial({
      ...base,
      fragmentShader: DOWN,
      defines: { FIRST: 1 },
      uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: threshold },
    });
    this.down = new THREE.ShaderMaterial({
      ...base,
      fragmentShader: DOWN,
      uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: threshold },
    });
    this.up = new THREE.ShaderMaterial({
      ...base,
      fragmentShader: UP,
      transparent: true,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uWeight: { value: 0.8 } },
    });
    this.final = new THREE.ShaderMaterial({
      ...base,
      fragmentShader: FINAL,
      uniforms: {
        tScene: { value: null },
        tBloom: { value: null },
        uRes: { value: new THREE.Vector2(1, 1) },
        uBloom: { value: 0.5 },
        uExposure: { value: 1 },
        uVignette: { value: 0.42 },
        uHurt: { value: 0 },
        uShock: { value: 0 },
        uTime: { value: 0 },
        uSmooth: { value: 0 },
      },
    });
    this.u = this.final.uniforms;
    this.target = null;
    this.mips = [];
  }

  setSize(w, h) {
    this.dispose();
    this.w = w;
    this.h = h;
    this.target = new THREE.WebGLRenderTarget(w, h, {
      type: THREE.HalfFloatType,
      samples: this.samples,
      depthBuffer: true,
      stencilBuffer: false,
    });
    this.target.texture.generateMipmaps = false;
    let mw = w;
    let mh = h;
    for (let i = 0; i < LEVELS; i++) {
      mw = Math.max(2, Math.round(mw / 2));
      mh = Math.max(2, Math.round(mh / 2));
      const rt = new THREE.WebGLRenderTarget(mw, mh, { type: THREE.HalfFloatType, depthBuffer: false });
      rt.texture.generateMipmaps = false;
      this.mips.push(rt);
    }
    this.u.uRes.value.set(w, h);
    this.u.uSmooth.value = this.samples ? 0 : 1;
  }

  dispose() {
    this.target?.dispose();
    this.mips.forEach((m) => m.dispose());
    this.mips = [];
  }

  pass(material, target, clear = false) {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    if (clear) this.renderer.clear(true, false, false);
    this.renderer.render(this.scene, this.camera);
  }

  render(scene, camera, time) {
    const r = this.renderer;
    r.autoClear = false;
    r.setRenderTarget(this.target);
    r.clear(true, true, false);
    r.render(scene, camera);

    if (this.bloomOn) {
      let src = this.target;
      for (let i = 0; i < LEVELS; i++) {
        const m = i === 0 ? this.first : this.down;
        m.uniforms.tSrc.value = src.texture;
        m.uniforms.uTexel.value.set(1 / src.width, 1 / src.height);
        this.pass(m, this.mips[i]);
        src = this.mips[i];
      }
      for (let i = LEVELS - 1; i > 0; i--) {
        this.up.uniforms.tSrc.value = this.mips[i].texture;
        this.up.uniforms.uTexel.value.set(1 / this.mips[i].width, 1 / this.mips[i].height);
        this.pass(this.up, this.mips[i - 1]);
      }
    }
    this.u.tScene.value = this.target.texture;
    this.u.tBloom.value = this.mips[0].texture;
    this.u.uTime.value = time;
    this.pass(this.final, null);
  }
}
