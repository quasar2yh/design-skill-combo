import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

/** 밝은 부분만 남기며 절반으로 줄인다. 13탭이라 작은 탄이 움직여도 블룸이 깜빡이지 않는다 */
const DOWN = /* glsl */ `
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThreshold; uniform float uFirst;
varying vec2 vUv;
vec3 safe(vec3 c) { return min(max(c, vec3(0.0)), vec3(24.0)); }
vec3 pick(vec2 o) { return safe(texture2D(tSrc, vUv + o * uTexel).rgb); }
void main() {
  vec3 a = pick(vec2(-2.0, 2.0)), b = pick(vec2(0.0, 2.0)), c = pick(vec2(2.0, 2.0));
  vec3 d = pick(vec2(-2.0, 0.0)), e = pick(vec2(0.0)), f = pick(vec2(2.0, 0.0));
  vec3 g = pick(vec2(-2.0, -2.0)), h = pick(vec2(0.0, -2.0)), i = pick(vec2(2.0, -2.0));
  vec3 j = pick(vec2(-1.0, 1.0)), k = pick(vec2(1.0, 1.0)), l = pick(vec2(-1.0, -1.0)), m = pick(vec2(1.0, -1.0));
  vec3 col = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
  if (uFirst > 0.5) {
    float br = max(col.r, max(col.g, col.b));
    float knee = 0.35;
    float soft = clamp(br - uThreshold + knee, 0.0, 2.0 * knee);
    soft = soft * soft / (4.0 * knee + 1e-4);
    col *= max(soft, br - uThreshold) / max(br, 1e-4);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

const UP = /* glsl */ `
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uGain;
varying vec2 vUv;
vec3 pick(vec2 o) { return texture2D(tSrc, vUv + o * uTexel).rgb; }
void main() {
  vec3 c = pick(vec2(0.0)) * 4.0;
  c += (pick(vec2(-1.0, 0.0)) + pick(vec2(1.0, 0.0)) + pick(vec2(0.0, -1.0)) + pick(vec2(0.0, 1.0))) * 2.0;
  c += pick(vec2(-1.0, -1.0)) + pick(vec2(1.0, -1.0)) + pick(vec2(-1.0, 1.0)) + pick(vec2(1.0, 1.0));
  gl_FragColor = vec4(c * (uGain / 16.0), 1.0);
}`;

/**
 * MSAA를 쓰지 않는 단계에서 윤곽의 계단을 편다(FXAA). 늘려 그리기 전에 내부 해상도에서 처리해야 선이 끊기지 않는다.
 * 아주 밝은 색이 섞여도 고르게 펴지도록 눌러서 평균한 뒤 되돌린다.
 */
const EDGE = /* glsl */ `
uniform sampler2D tSrc; uniform vec2 uTexel;
varying vec2 vUv;
float top(vec3 c) { return max(c.r, max(c.g, c.b)); }
vec3 pick(vec2 o) { vec3 c = max(texture2D(tSrc, vUv + o * uTexel).rgb, vec3(0.0)); return c / (1.0 + top(c)); }
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
void main() {
  vec3 c = pick(vec2(0.0));
  float m = luma(c);
  float nw = luma(pick(vec2(-1.0, 1.0))), ne = luma(pick(vec2(1.0)));
  float sw = luma(pick(vec2(-1.0))), se = luma(pick(vec2(1.0, -1.0)));
  float lo = min(m, min(min(nw, ne), min(sw, se)));
  float hi = max(m, max(max(nw, ne), max(sw, se)));
  if (hi - lo > max(0.03, hi * 0.16)) {
    vec2 dir = vec2(sw + se - nw - ne, nw + sw - ne - se);
    float k = 1.0 / (min(abs(dir.x), abs(dir.y)) + max((nw + ne + sw + se) * 0.03125, 0.0078));
    // 작은 글자와 드론이 뭉개지지 않도록 짧게만 편다
    dir = clamp(dir * k, -4.0, 4.0);
    vec3 a = 0.5 * (pick(-dir / 6.0) + pick(dir / 6.0));
    vec3 b = a * 0.5 + 0.25 * (pick(-dir * 0.5) + pick(dir * 0.5));
    float lb = luma(b);
    c = lb < lo || lb > hi ? a : b;
  }
  gl_FragColor = vec4(c / max(1.0 - top(c), 0.02), 1.0);
}`;

const FINAL = /* glsl */ `
uniform sampler2D tScene; uniform sampler2D tBloom;
uniform vec2 uAspect; uniform float uTime;
uniform float uBloom, uExposure, uVignette, uHurt, uLow, uChroma, uFade, uDim, uCold;
uniform vec4 uWave; // xy: 화면 위치, z: 진행 0–1, w: 세기
varying vec2 vUv;

// Khronos PBR Neutral: 밝은 색을 눌러도 색상이 돌아가지 않아 탄 색(#3ee6ff, #ff7a1a)이 유지된다
vec3 neutral(vec3 c) {
  float x = min(c.r, min(c.g, c.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  c -= offset;
  float peak = max(c.r, max(c.g, c.b));
  if (peak < 0.76) return c;
  float d = 0.24;
  float np = 1.0 - d * d / (peak + d - 0.76);
  c *= np / peak;
  float g = 1.0 - 1.0 / (0.15 * (peak - np) + 1.0);
  return mix(c, vec3(np), g);
}
vec3 toSRGB(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(1.055 * pow(max(c, vec3(1e-5)), vec3(1.0 / 2.4)) - 0.055, c * 12.92, step(c, vec3(0.0031308)));
}
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
void main() {
  vec2 uv = vUv;
  vec2 c = (vUv - 0.5) * uAspect;
  float r = length(c);

  float ca = uChroma;
  if (uWave.w > 0.001) {
    vec2 q = (vUv - uWave.xy) * uAspect;
    float d = length(q);
    float band = (d - uWave.z * 1.25) / 0.09;
    float w = exp(-band * band) * uWave.w * (1.0 - uWave.z);
    uv -= (q / max(d, 1e-3)) / uAspect * w * 0.045;
    ca += w * 0.006;
  }

  vec3 col;
  if (ca > 0.0002) {
    vec2 o = (vUv - 0.5) * ca;
    col = vec3(texture2D(tScene, uv + o).r, texture2D(tScene, uv).g, texture2D(tScene, uv - o).b);
  } else {
    col = texture2D(tScene, uv).rgb;
  }
  col = max(col, vec3(0.0)) + texture2D(tBloom, uv).rgb * uBloom;
  col *= uExposure;
  col = neutral(col);

  // 대비를 살짝 올리고 어두운 쪽에 푸른 기를 준다
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col, col * vec3(0.92, 0.98, 1.1), (1.0 - smoothstep(0.0, 0.25, lum)) * 0.55);
  col = mix(vec3(lum), col, 1.0 + 0.08 - uCold * 0.85);

  float vig = smoothstep(0.42, 1.08, r);
  col *= 1.0 - vig * uVignette;

  // 피격: 가장자리가 붉게 조여 온다. 체력 1이면 약하게 맥박친다
  float edge = smoothstep(0.34, 0.98, r);
  float low = uLow * (0.22 + 0.12 * sin(uTime * 5.2));
  float red = clamp(edge * (uHurt * 0.95 + low), 0.0, 0.9);
  col = mix(col, vec3(0.62, 0.02, 0.045), red);

  col *= 1.0 - uDim;
  col = toSRGB(col);
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) / 255.0;
  gl_FragColor = vec4(mix(col, vec3(0.0), uFade), 1.0);
}`;

const LEVELS = 5;

/**
 * 장면 → HDR 버퍼(MSAA, 없으면 FXAA) → 5단 블룸 → 톤매핑·비네트·피격 효과를 한 번에 합성.
 * 후처리는 전부 이 클래스가 맡고, 게임은 아래 필드만 바꾼다.
 */
export class Pipeline {
  bloom = 0.62;
  exposure = 1.12;
  vignette = 0.42;
  hurt = 0;
  lowHealth = 0;
  chroma = 0;
  dim = 0;
  fade = 0;
  /** 1이면 색이 빠진다(게임 오버) */
  cold = 0;
  readonly wave = new THREE.Vector4(0.5, 0.5, 0, 0);

  private readonly renderer: THREE.WebGLRenderer;
  private readonly sceneTarget: THREE.WebGLRenderTarget;
  private readonly edgeTarget: THREE.WebGLRenderTarget;
  private readonly mips: THREE.WebGLRenderTarget[] = [];
  private readonly down: THREE.ShaderMaterial;
  private readonly up: THREE.ShaderMaterial;
  private readonly edge: THREE.ShaderMaterial;
  private readonly final: THREE.ShaderMaterial;
  private readonly quad = new FullScreenQuad();
  private time = 0;

  constructor(renderer: THREE.WebGLRenderer, samples: number) {
    this.renderer = renderer;
    this.sceneTarget = new THREE.WebGLRenderTarget(4, 4, {
      type: THREE.HalfFloatType,
      samples: Math.min(samples, renderer.capabilities.maxSamples),
      depthBuffer: true,
    });
    this.edgeTarget = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    for (let i = 0; i < LEVELS; i += 1) {
      this.mips.push(
        new THREE.WebGLRenderTarget(4, 4, {
          type: THREE.HalfFloatType,
          depthBuffer: false,
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
        }),
      );
    }
    const base = { vertexShader: VERT, depthTest: false, depthWrite: false, toneMapped: false };
    this.down = new THREE.ShaderMaterial({
      ...base,
      fragmentShader: DOWN,
      uniforms: {
        tSrc: { value: null },
        uTexel: { value: new THREE.Vector2() },
        uThreshold: { value: 0.95 },
        uFirst: { value: 1 },
      },
    });
    this.up = new THREE.ShaderMaterial({
      ...base,
      fragmentShader: UP,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      transparent: true,
      uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uGain: { value: 1 } },
    });
    this.edge = new THREE.ShaderMaterial({
      ...base,
      fragmentShader: EDGE,
      uniforms: { tSrc: { value: this.sceneTarget.texture }, uTexel: { value: new THREE.Vector2() } },
    });
    this.final = new THREE.ShaderMaterial({
      ...base,
      fragmentShader: FINAL,
      uniforms: {
        tScene: { value: this.sceneTarget.texture },
        tBloom: { value: this.mips[0].texture },
        uAspect: { value: new THREE.Vector2(1, 1) },
        uTime: { value: 0 },
        uBloom: { value: 0 },
        uExposure: { value: 1 },
        uVignette: { value: 0 },
        uHurt: { value: 0 },
        uLow: { value: 0 },
        uChroma: { value: 0 },
        uFade: { value: 0 },
        uDim: { value: 0 },
        uCold: { value: 0 },
        uWave: { value: this.wave },
      },
    });
  }

  /** 계단 현상을 줄이는 표본 수. 바꾸면 다음 프레임에 버퍼를 다시 만든다 */
  setSamples(samples: number): void {
    const n = Math.min(samples, this.renderer.capabilities.maxSamples);
    if (this.sceneTarget.samples === n) return;
    this.sceneTarget.samples = n;
    this.sceneTarget.dispose();
  }

  /** 장면을 그리는 내부 버퍼 크기. 캔버스보다 작으면 마지막 합성에서 늘려 그린다 */
  resize(width: number, height: number): void {
    this.sceneTarget.setSize(width, height);
    this.edgeTarget.setSize(width, height);
    let w = width;
    let h = height;
    for (const mip of this.mips) {
      w = Math.max(2, Math.round(w / 2));
      h = Math.max(2, Math.round(h / 2));
      mip.setSize(w, h);
    }
    const s = Math.max(width, height);
    // 짧은 쪽이 1이 되도록 맞춰 세로 화면에서도 비네트가 원형을 유지한다
    this.final.uniforms.uAspect.value.set(width / Math.min(width, height), height / Math.min(width, height));
    if (s / Math.min(width, height) > 1.5) this.final.uniforms.uAspect.value.multiplyScalar(0.72);
  }

  render(scene: THREE.Scene, camera: THREE.Camera, dt: number): void {
    const r = this.renderer;
    this.time += dt;
    r.setRenderTarget(this.sceneTarget);
    r.render(scene, camera);

    const d = this.down.uniforms;
    this.quad.material = this.down;
    let src = this.sceneTarget;
    for (let i = 0; i < LEVELS; i += 1) {
      d.tSrc.value = src.texture;
      d.uTexel.value.set(1 / src.width, 1 / src.height);
      d.uFirst.value = i === 0 ? 1 : 0;
      r.setRenderTarget(this.mips[i]);
      this.quad.render(r);
      src = this.mips[i];
    }

    const u = this.up.uniforms;
    this.quad.material = this.up;
    const autoClear = r.autoClear;
    r.autoClear = false;
    for (let i = LEVELS - 1; i > 0; i -= 1) {
      u.tSrc.value = this.mips[i].texture;
      u.uTexel.value.set(1 / this.mips[i].width, 1 / this.mips[i].height);
      // 넓은 단계일수록 약하게 섞어 화면이 뿌옇게 뜨지 않게 한다
      u.uGain.value = i >= 4 ? 0.55 : i === 3 ? 0.7 : 0.85;
      r.setRenderTarget(this.mips[i - 1]);
      this.quad.render(r);
    }
    r.autoClear = autoClear;

    const smooth = this.sceneTarget.samples === 0;
    if (smooth) {
      this.edge.uniforms.uTexel.value.set(1 / this.sceneTarget.width, 1 / this.sceneTarget.height);
      this.quad.material = this.edge;
      r.setRenderTarget(this.edgeTarget);
      this.quad.render(r);
    }

    const f = this.final.uniforms;
    f.tScene.value = smooth ? this.edgeTarget.texture : this.sceneTarget.texture;
    f.uTime.value = this.time;
    f.uBloom.value = this.bloom;
    f.uExposure.value = this.exposure;
    f.uVignette.value = this.vignette;
    f.uHurt.value = this.hurt;
    f.uLow.value = this.lowHealth;
    f.uChroma.value = this.chroma;
    f.uFade.value = this.fade;
    f.uDim.value = this.dim;
    f.uCold.value = this.cold;
    this.quad.material = this.final;
    r.setRenderTarget(null);
    this.quad.render(r);
  }

  dispose(): void {
    this.sceneTarget.dispose();
    this.edgeTarget.dispose();
    for (const mip of this.mips) mip.dispose();
    this.down.dispose();
    this.up.dispose();
    this.edge.dispose();
    this.final.dispose();
    this.quad.dispose();
  }
}
