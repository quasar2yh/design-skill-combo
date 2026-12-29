import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { PALETTE } from '../config';

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const BRIGHT = /* glsl */ `
uniform sampler2D tInput;
uniform vec2 uTexel;
uniform float uThreshold;
varying vec2 vUv;
vec3 tap(vec2 o) {
  // 폭주한 값 하나가 화면 전체로 번지지 않게 상한을 둔다.
  vec3 c = min(texture2D(tInput, vUv + o * uTexel).rgb, vec3(12.0));
  float peak = max(c.r, max(c.g, c.b));
  float keep = max(0.0, peak - uThreshold) / max(peak, 0.0001);
  return c * keep / (1.0 + peak * 0.15);
}
void main() {
  vec3 c = tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0));
  gl_FragColor = vec4(c * 0.25, 1.0);
}`;

const DOWN = /* glsl */ `
uniform sampler2D tInput;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tInput, vUv).rgb * 4.0;
  c += texture2D(tInput, vUv + uTexel * vec2(-1.0, -1.0)).rgb;
  c += texture2D(tInput, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  c += texture2D(tInput, vUv + uTexel * vec2(-1.0, 1.0)).rgb;
  c += texture2D(tInput, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(c / 8.0, 1.0);
}`;

const UP = /* glsl */ `
uniform sampler2D tInput;
uniform sampler2D tBase;
uniform vec2 uTexel;
uniform float uSpread;
varying vec2 vUv;
void main() {
  vec3 c = vec3(0.0);
  c += texture2D(tInput, vUv + uTexel * vec2(-2.0, 0.0)).rgb;
  c += texture2D(tInput, vUv + uTexel * vec2(2.0, 0.0)).rgb;
  c += texture2D(tInput, vUv + uTexel * vec2(0.0, -2.0)).rgb;
  c += texture2D(tInput, vUv + uTexel * vec2(0.0, 2.0)).rgb;
  c += texture2D(tInput, vUv + uTexel * vec2(-1.0, -1.0)).rgb * 2.0;
  c += texture2D(tInput, vUv + uTexel * vec2(1.0, -1.0)).rgb * 2.0;
  c += texture2D(tInput, vUv + uTexel * vec2(-1.0, 1.0)).rgb * 2.0;
  c += texture2D(tInput, vUv + uTexel * vec2(1.0, 1.0)).rgb * 2.0;
  gl_FragColor = vec4(texture2D(tBase, vUv).rgb + c / 12.0 * uSpread, 1.0);
}`;

const FINAL = /* glsl */ `
uniform sampler2D tScene;
uniform sampler2D tBloom;
uniform float uBloom;
uniform float uTime;
uniform float uHurt;
uniform float uMoon;
uniform float uDim;
uniform vec3 uHurtColor;
uniform vec3 uMoonColor;
varying vec2 vUv;

// 밝은 곳만 부드럽게 눌러 준다. 어두운 색은 건드리지 않아 기획서 팔레트가 그대로 나온다.
vec3 shoulder(vec3 c) {
  float peak = max(c.r, max(c.g, c.b));
  const float start = 0.6;
  if (peak <= start) return c;
  float d = 1.0 - start;
  float squeezed = 1.0 - d * d / (peak + d - start);
  c *= squeezed / peak;
  float fade = 1.0 - 1.0 / (0.12 * (peak - squeezed) + 1.0);
  return mix(c, vec3(squeezed), fade);
}
vec3 toSrgb(vec3 c) {
  c = max(c, vec3(0.0));
  return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0001)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
void main() {
  vec3 color = texture2D(tScene, vUv).rgb + texture2D(tBloom, vUv).rgb * uBloom;
  vec2 centered = vUv - vec2(0.5, 0.46);
  float edge = smoothstep(0.28, 0.86, length(centered * vec2(1.05, 1.0)));
  color *= 1.0 - 0.42 * edge;
  color += uMoonColor * uMoon * edge * edge * 0.075;
  color = mix(color, uHurtColor * 0.3, uHurt * edge * edge * 0.5);
  color *= 1.0 - uDim;
  color = toSrgb(shoulder(color));
  // 어두운 하늘에 띠가 보이지 않게 아주 약한 디더링
  color += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0;
  gl_FragColor = vec4(color, 1.0);
}`;

const LEVELS = 6;

export function createRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // sRGB 변환은 마지막 패스가 한다
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.info.autoReset = false;
  return renderer;
}

/** 장면 → HDR 버퍼(MSAA) → 블룸 → 톤 정리. 블룸은 밝기가 1을 넘는 것(반딧불·꼬리·달)에만 걸린다. */
export class Pipeline {
  readonly renderer: THREE.WebGLRenderer;
  bloomStrength = 0.62;

  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private target: THREE.WebGLRenderTarget;
  private readonly down: THREE.WebGLRenderTarget[] = [];
  private readonly up: THREE.WebGLRenderTarget[] = [];
  private readonly quad = new FullScreenQuad();
  private readonly bright: THREE.ShaderMaterial;
  private readonly downsample: THREE.ShaderMaterial;
  private readonly upsample: THREE.ShaderMaterial;
  private readonly final: THREE.ShaderMaterial;
  private width = 1;
  private height = 1;

  constructor(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, samples: number) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;

    this.target = this.createTarget(samples);
    for (let i = 0; i < LEVELS; i += 1) {
      this.down.push(this.createTarget(0, false));
      if (i < LEVELS - 1) this.up.push(this.createTarget(0, false));
    }

    const pass = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>): THREE.ShaderMaterial =>
      new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    this.bright = pass(BRIGHT, { tInput: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: 1 } });
    this.downsample = pass(DOWN, { tInput: { value: null }, uTexel: { value: new THREE.Vector2() } });
    this.upsample = pass(UP, {
      tInput: { value: null },
      tBase: { value: null },
      uTexel: { value: new THREE.Vector2() },
      uSpread: { value: 0.92 },
    });
    this.final = pass(FINAL, {
      tScene: { value: null },
      tBloom: { value: null },
      uBloom: { value: this.bloomStrength },
      uTime: { value: 0 },
      uHurt: { value: 0 },
      uMoon: { value: 0 },
      uDim: { value: 0 },
      uHurtColor: { value: new THREE.Color(PALETTE.hurt) },
      uMoonColor: { value: new THREE.Color(PALETTE.moon) },
    });
  }

  /** 화면 가장자리 효과. 각각 0~1 */
  setMood(time: number, hurt: number, moon: number, dim: number): void {
    const uniforms = this.final.uniforms;
    uniforms.uTime.value = time;
    uniforms.uHurt.value = hurt;
    uniforms.uMoon.value = moon;
    uniforms.uDim.value = dim;
  }

  setSize(cssWidth: number, cssHeight: number, pixelRatio: number): void {
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(cssWidth, cssHeight, false);
    this.width = Math.max(2, Math.floor(cssWidth * pixelRatio));
    this.height = Math.max(2, Math.floor(cssHeight * pixelRatio));
    this.target.setSize(this.width, this.height);
    let w = this.width;
    let h = this.height;
    for (let i = 0; i < LEVELS; i += 1) {
      w = Math.max(2, Math.floor(w / 2));
      h = Math.max(2, Math.floor(h / 2));
      this.down[i].setSize(w, h);
      this.up[i]?.setSize(w, h);
    }
  }

  setSamples(samples: number): void {
    if (this.target.samples === samples) return;
    this.target.dispose();
    this.target = this.createTarget(samples);
    this.target.setSize(this.width, this.height);
  }

  render(): void {
    const { renderer } = this;
    renderer.info.reset();
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(this.scene, this.camera);

    this.draw(this.bright, this.target.texture, this.target, this.down[0]);
    for (let i = 1; i < LEVELS; i += 1) this.draw(this.downsample, this.down[i - 1].texture, this.down[i - 1], this.down[i]);
    let source = this.down[LEVELS - 1];
    for (let i = LEVELS - 2; i >= 0; i -= 1) {
      this.upsample.uniforms.tBase.value = this.down[i].texture;
      this.draw(this.upsample, source.texture, source, this.up[i]);
      source = this.up[i];
    }

    this.final.uniforms.tScene.value = this.target.texture;
    this.final.uniforms.tBloom.value = source.texture;
    this.final.uniforms.uBloom.value = this.bloomStrength;
    this.quad.material = this.final;
    renderer.setRenderTarget(null);
    this.quad.render(renderer);
  }

  /** GPU에 올린 것을 놓아준다. 다시 그리면 three.js가 새로 올린다. */
  release(): void {
    for (const part of [this.target, ...this.down, ...this.up, this.bright, this.downsample, this.upsample, this.final, this.quad]) part.dispose();
  }

  private draw(material: THREE.ShaderMaterial, input: THREE.Texture, from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget): void {
    material.uniforms.tInput.value = input;
    (material.uniforms.uTexel.value as THREE.Vector2).set(1 / from.width, 1 / from.height);
    this.quad.material = material;
    this.renderer.setRenderTarget(to);
    this.quad.render(this.renderer);
  }

  private createTarget(samples: number, depthBuffer = true): THREE.WebGLRenderTarget {
    return new THREE.WebGLRenderTarget(2, 2, {
      type: THREE.HalfFloatType,
      samples,
      depthBuffer,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
  }
}
