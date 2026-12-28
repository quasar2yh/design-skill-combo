/**
 * 화면이 만들어지는 순서
 *   장면(HDR, MSAA) → 볼류메트릭 달빛(저해상도) → 블룸 → 합성(톤매핑·색보정 1회) → 화면
 * 톤매핑은 마지막 합성 셰이더 한 곳에서만 한다.
 */
import * as THREE from 'three';
import { QUALITY, LOOK } from '../config.js';
import { AIR_GLSL, env } from './env.js';

const TRI_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const VOLUME_FRAG = /* glsl */ `
precision highp float;
precision highp sampler2DShadow;
varying vec2 vUv;
uniform sampler2D uDepth;
uniform sampler2DShadow uShadow;
uniform sampler2D uNoise;
uniform mat4 uShadowMatrix;
uniform mat4 uInvProjection;
uniform mat4 uCameraWorld;
uniform vec3 uCamera;
uniform vec4 uFoxGlow;
uniform vec3 uFoxPos;
uniform float uTime;
uniform float uBendZ;
uniform vec2 uBendFit[3];
${AIR_GLSL}
float bayer4(vec2 p) {
  ivec2 i = ivec2(mod(p, 4.0));
  int m = i.x + i.y * 4;
  const int t[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(t[m]) + 0.5) / 16.0;
}
void main() {
  float z = texture2D(uDepth, vUv).r;
  vec4 h = uInvProjection * vec4(vUv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
  vec3 view = h.xyz / h.w;
  vec3 rd = (uCameraWorld * vec4(view, 0.0)).xyz;
  float dist = length(rd);
  rd /= dist;
  float range = min(dist, uAirShape.w);
  float jitter = bayer4(gl_FragCoord.xy);
  float light = 0.0;
  float tau = 0.0;
  float prev = 0.0;
  for (int i = 0; i < STEPS; i++) {
    float u = (float(i) + 1.0) / float(STEPS);
    float next = range * u * (0.3 + 0.7 * u);
    float dt = next - prev;
    vec3 p = uCamera + rd * (prev + dt * jitter);
    prev = next;
    vec4 n = texture2D(uNoise, p.xz * 0.024 + vec2(uTime * 0.011, uTime * 0.017) + p.y * 0.03);
    float density = uAirShape.x * exp(-uAirShape.y * (p.y - uAirShape.z));
    density *= 0.35 + 1.3 * smoothstep(0.55, 1.35, n.r + n.g);
    float bd = max(uBendZ - p.z, 0.0);
    p.xy -= bd * bd * (uBendFit[0] + bd * (uBendFit[1] + bd * uBendFit[2]));
    vec3 s = (uShadowMatrix * vec4(p, 1.0)).xyz;
    float inside = step(0.0, s.x) * step(s.x, 1.0) * step(0.0, s.y) * step(s.y, 1.0) * step(s.z, 1.0);
    float lit = mix(1.0, texture(uShadow, vec3(s.xy, s.z - 0.0008)), inside);
    tau += density * dt;
    light += lit * density * dt * exp(-tau);
  }
  vec3 color = uAirMoon * airPhase(dot(rd, uMoonDir)) * light;

  // 여우가 안개를 밝히는 몫: 점광원의 산란은 닫힌 식으로 적분한다.
  vec3 q = uCamera - uFoxPos;
  float b = dot(rd, q);
  float c = max(sqrt(max(dot(q, q) - b * b, 0.0)), 0.16);
  float glow = (atan((range + b) / c) - atan(b / c)) / c;
  color += uFoxGlow.rgb * uFoxGlow.a * glow * 0.012;

  gl_FragColor = vec4(color, dist);
}
`;

const VOLUME_BLUR_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uSrc;
uniform vec2 uTexel;
void main() {
  vec4 center = texture2D(uSrc, vUv);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) {
    vec4 s = texture2D(uSrc, vUv + (vec2(float(x), float(y)) - 1.5) * uTexel);
    float w = 1.0 / (0.02 + abs(s.a - center.a) / max(center.a, 1.0));
    sum += s.rgb * w;
    total += w;
  }
  gl_FragColor = vec4(sum / total, center.a);
}
`;

const BLOOM_DOWN_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uSrc;
uniform vec2 uTexel;
#ifdef FIRST
uniform sampler2D uVolume;
vec3 tap(vec2 o) {
  vec2 uv = vUv + o * uTexel;
  vec3 c = min(texture2D(uSrc, uv).rgb + texture2D(uVolume, uv).rgb, vec3(24.0));
  float l = max(c.r, max(c.g, c.b));
  // 문턱값은 발광체가 아닌 표면 중 가장 밝은 곳보다 위에 둔다.
  float k = clamp(l - 0.62, 0.0, 0.9);
  c *= max(k * k / 1.8, l - 1.07) / max(l, 1e-4);
  return c / (1.0 + max(c.r, max(c.g, c.b)) * 0.4);
}
#else
vec3 tap(vec2 o) { return texture2D(uSrc, vUv + o * uTexel).rgb; }
#endif
void main() {
  vec3 c = tap(vec2(0.0)) * 4.0;
  c += tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0));
  c /= 8.0;
  #ifdef FIRST
  c = c / max(1.0 - max(c.r, max(c.g, c.b)) * 0.4, 0.08);
  #endif
  gl_FragColor = vec4(c, 1.0);
}
`;

const BLOOM_UP_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uSrc;
uniform sampler2D uBase;
uniform vec2 uTexel;
uniform float uSpread;
void main() {
  vec3 c = texture2D(uSrc, vUv + vec2(-2.0, 0.0) * uTexel).rgb;
  c += texture2D(uSrc, vUv + vec2(2.0, 0.0) * uTexel).rgb;
  c += texture2D(uSrc, vUv + vec2(0.0, -2.0) * uTexel).rgb;
  c += texture2D(uSrc, vUv + vec2(0.0, 2.0) * uTexel).rgb;
  c += 2.0 * texture2D(uSrc, vUv + vec2(-1.0, 1.0) * uTexel).rgb;
  c += 2.0 * texture2D(uSrc, vUv + vec2(1.0, 1.0) * uTexel).rgb;
  c += 2.0 * texture2D(uSrc, vUv + vec2(1.0, -1.0) * uTexel).rgb;
  c += 2.0 * texture2D(uSrc, vUv + vec2(-1.0, -1.0) * uTexel).rgb;
  gl_FragColor = vec4(texture2D(uBase, vUv).rgb + c / 12.0 * uSpread, 1.0);
}
`;

const FINAL_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uScene;
uniform sampler2D uDepth;
uniform sampler2D uVolume;
uniform sampler2D uBloom;
uniform vec4 uVolumeSize;
uniform vec2 uClip;
uniform vec2 uResolution;
uniform float uBloomStrength;
uniform float uExposure;
uniform float uSpeed;
uniform float uHurt;
uniform float uFade;
uniform float uTime;
uniform vec3 uShadowTint;
uniform int uDebug;

vec3 volumeAt(vec2 uv) {
  float z = texture2D(uDepth, uv).r;
  float d = uClip.x * uClip.y / (uClip.y - z * (uClip.y - uClip.x));
  vec2 p = uv * uVolumeSize.xy - 0.5;
  vec2 f = fract(p);
  vec2 base = (floor(p) + 0.5) * uVolumeSize.zw;
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 o = vec2(float(i & 1), float(i >> 1));
    vec4 s = texture2D(uVolume, base + o * uVolumeSize.zw);
    vec2 b = mix(1.0 - f, f, o);
    float w = b.x * b.y / (0.03 + abs(s.a - d) / max(d, 1.0)) + 1e-4;
    sum += s.rgb * w;
    total += w;
  }
  return sum / total;
}

// AgX (Troy Sobotka) 근사. 밝은 금빛과 하늘빛이 색을 유지한 채 희어진다.
vec3 agxCurve(vec3 x) {
  vec3 x2 = x * x;
  vec3 x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
vec3 agx(vec3 color) {
  const mat3 inset = mat3(0.856627153315983, 0.137318972929847, 0.11189821299995,
    0.0951212405381588, 0.761241990602591, 0.0767994186031903,
    0.0482516061458583, 0.101439036467562, 0.811302368396859);
  const mat3 outset = mat3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826,
    -0.11060664309660323, 1.157823702216272, -0.11060664309660294,
    -0.016493938717834573, -0.016493938717834257, 1.2519364065950405);
  color = inset * max(color, 1e-10);
  color = clamp((log2(color) + 12.47393) / 16.5, 0.0, 1.0);
  color = agxCurve(color);
  // 대비와 채도를 살짝 올린 "펀치" 룩
  float l = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = pow(max(color, 0.0), vec3(1.36));
  l = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = l + (color - l) * 1.32;
  color = outset * color;
  return pow(clamp(color, 0.0, 1.0), vec3(2.2));
}

void main() {
  vec2 centered = vUv - 0.5;
  float r2 = dot(centered, centered);

  // 속도감: 화면 가장자리만 바깥으로 번진다. 가운데 길과 장애물은 늘 또렷하다.
  vec2 push = centered * smoothstep(0.1, 0.5, r2) * (uSpeed * 0.055 + uHurt * 0.05);
  vec3 color = vec3(0.0);
  if (uSpeed + uHurt > 0.01) {
    for (int i = 0; i < 6; i++) {
      float k = (float(i) + fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) / 6.0;
      color += texture2D(uScene, vUv - push * k).rgb;
    }
    color /= 6.0;
  } else color = texture2D(uScene, vUv).rgb;

  #ifdef VOLUME
  vec3 volume = volumeAt(vUv);
  color += volume;
  #else
  vec3 volume = vec3(0.0);
  #endif
  vec3 bloom = texture2D(uBloom, vUv).rgb;
  if (uDebug == 1) { gl_FragColor = vec4(pow(color, vec3(1.0 / 2.2)), 1.0); return; }
  if (uDebug == 2) { gl_FragColor = vec4(pow(volume * 3.0, vec3(1.0 / 2.2)), 1.0); return; }
  if (uDebug == 3) { gl_FragColor = vec4(pow(bloom * uBloomStrength, vec3(1.0 / 2.2)), 1.0); return; }
  if (uDebug != 4) color += bloom * uBloomStrength;

  color *= 1.0 - smoothstep(0.18, 0.72, r2) * 0.55;
  color = mix(color, color * vec3(1.35, 0.4, 0.4) + vec3(0.07, 0.0, 0.01), uHurt * (0.22 + 0.62 * smoothstep(0.04, 0.42, r2)));
  color = agx(color * uExposure);

  // 어두운 쪽만 남색으로 살짝 밀어 준다.
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color += uShadowTint * (1.0 - smoothstep(0.0, 0.22, luma));

  color = mix(color, vec3(0.0042, 0.0075, 0.0145), uFade);
  color = mix(color * 12.92, 1.055 * pow(max(color, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, color));
  float dither = fract(52.9829189 * fract(dot(gl_FragCoord.xy + fract(uTime) * 61.0, vec2(0.06711056, 0.00583715)))) - 0.5;
  gl_FragColor = vec4(color + dither / 255.0, 1.0);
}
`;

export class Pipeline {
  constructor(canvas) {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      stencil: false,
      depth: false,
      powerPreference: 'high-performance',
    });
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setClearColor(0x04070d, 1);
    renderer.info.autoReset = false;
    this.renderer = renderer;

    this.camera = new THREE.Camera();
    this.quadScene = new THREE.Scene();
    const triangle = new THREE.BufferGeometry();
    triangle.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
    );
    this.quad = new THREE.Mesh(triangle);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);

    this.debug = 0;
    this.fx = { speed: 0, hurt: 0, fade: 1 };
    this.foxGlow = new THREE.Vector4(0.45, 0.85, 1, 0);
    this.black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    this.black.needsUpdate = true;
    this.targets = [];
    this.size = { width: 1, height: 1 };
  }

  setQuality(name) {
    this.tier = name;
    this.quality = QUALITY[name];
    this.resize(true);
  }

  resize(force = false) {
    const cssWidth = Math.max(1, window.innerWidth);
    const cssHeight = Math.max(1, window.innerHeight);
    const q = this.quality;
    const budget = Math.sqrt(q.maxPixels / (cssWidth * cssHeight));
    const ratio = Math.min(window.devicePixelRatio || 1, q.dpr, budget);
    const width = Math.max(2, Math.round(cssWidth * ratio));
    const height = Math.max(2, Math.round(cssHeight * ratio));
    if (!force && width === this.size.width && height === this.size.height) return;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height, false);
    this.size = { width, height };
    this.build();
  }

  makeTarget(width, height, options = {}) {
    const target = new THREE.WebGLRenderTarget(Math.max(1, width | 0), Math.max(1, height | 0), {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      ...options,
    });
    this.targets.push(target);
    return target;
  }

  makePass(fragmentShader, uniforms, defines = {}) {
    const material = new THREE.ShaderMaterial({
      vertexShader: TRI_VERT,
      fragmentShader,
      uniforms,
      defines,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
      toneMapped: false,
    });
    this.passes.push(material);
    return material;
  }

  build() {
    for (const target of this.targets) {
      target.depthTexture?.dispose();
      target.dispose();
    }
    for (const pass of this.passes ?? []) pass.dispose();
    this.targets = [];
    this.passes = [];
    const { width, height } = this.size;
    const q = this.quality;
    // 알파가 필요 없는 버퍼는 R11G11B10F로 두어 대역폭을 절반으로 줄인다.
    const packed = { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat };

    this.scene = this.makeTarget(width, height, {
      ...packed,
      samples: q.samples,
      depthBuffer: true,
      depthTexture: new THREE.DepthTexture(width, height, THREE.UnsignedIntType),
    });

    this.volume = null;
    if (q.volumetric > 0) {
      const w = Math.round(width * q.volumetric);
      const h = Math.round(height * q.volumetric);
      const nearest = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
      this.volumeRaw = this.makeTarget(w, h, nearest);
      this.volume = this.makeTarget(w, h, nearest);
      this.volumePass = this.makePass(
        VOLUME_FRAG,
        {
          uDepth: { value: this.scene.depthTexture },
          uShadow: { value: null },
          uShadowMatrix: { value: new THREE.Matrix4() },
          uInvProjection: { value: new THREE.Matrix4() },
          uCameraWorld: { value: new THREE.Matrix4() },
          uCamera: { value: new THREE.Vector3() },
          uFoxGlow: { value: this.foxGlow },
          ...env,
        },
        { STEPS: q.volumeSteps },
      );
      this.volumeBlur = this.makePass(VOLUME_BLUR_FRAG, {
        uSrc: { value: this.volumeRaw.texture },
        uTexel: { value: new THREE.Vector2(1 / w, 1 / h) },
      });
    }
    const volumeTexture = this.volume?.texture ?? this.black;

    this.bloom = [];
    let w = width;
    let h = height;
    for (let i = 0; i < q.bloomLevels; i++) {
      w = Math.max(2, w >> 1);
      h = Math.max(2, h >> 1);
      this.bloom.push({
        down: this.makeTarget(w, h, packed),
        up: i < q.bloomLevels - 1 ? this.makeTarget(w, h, packed) : null,
        texel: new THREE.Vector2(1 / w, 1 / h),
      });
    }
    this.bloomFirst = this.makePass(
      BLOOM_DOWN_FRAG,
      {
        uSrc: { value: this.scene.texture },
        uVolume: { value: volumeTexture },
        uTexel: { value: new THREE.Vector2(1 / width, 1 / height) },
      },
      { FIRST: 1 },
    );
    this.bloomDown = this.makePass(BLOOM_DOWN_FRAG, {
      uSrc: { value: null },
      uTexel: { value: new THREE.Vector2() },
    });
    this.bloomUp = this.makePass(BLOOM_UP_FRAG, {
      uSrc: { value: null },
      uBase: { value: null },
      uTexel: { value: new THREE.Vector2() },
      uSpread: { value: 0.86 },
    });

    const vw = this.volume?.width ?? 1;
    const vh = this.volume?.height ?? 1;
    this.final = this.makePass(
      FINAL_FRAG,
      {
        uScene: { value: this.scene.texture },
        uDepth: { value: this.scene.depthTexture },
        uVolume: { value: volumeTexture },
        uBloom: { value: this.bloom[0].up.texture },
        uVolumeSize: { value: new THREE.Vector4(vw, vh, 1 / vw, 1 / vh) },
        uClip: { value: new THREE.Vector2(0.1, 400) },
        uResolution: { value: new THREE.Vector2(width, height) },
        uBloomStrength: { value: LOOK.bloom },
        uExposure: { value: LOOK.exposure },
        uSpeed: { value: 0 },
        uHurt: { value: 0 },
        uFade: { value: 0 },
        uTime: env.uTime,
        uShadowTint: { value: new THREE.Color(0.0012, 0.0024, 0.0056) },
        uDebug: { value: 0 },
      },
      this.volume ? { VOLUME: 1 } : {},
    );
  }

  blit(material, target) {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quadScene, this.camera);
  }

  render(scene, camera, moon) {
    const { renderer } = this;
    renderer.info.reset();
    env.uAirShape.value.w = this.volume ? 78 : 0;

    renderer.setRenderTarget(this.scene);
    renderer.render(scene, camera);

    // 이후 패스는 전체 화면 삼각형뿐이라 그림자를 다시 그릴 필요가 없다.
    renderer.shadowMap.autoUpdate = false;
    if (this.volume && moon.shadow.map) {
      const u = this.volumePass.uniforms;
      u.uShadow.value = moon.shadow.map.depthTexture;
      u.uShadowMatrix.value.copy(moon.shadow.matrix);
      u.uInvProjection.value.copy(camera.projectionMatrixInverse);
      u.uCameraWorld.value.copy(camera.matrixWorld);
      u.uCamera.value.setFromMatrixPosition(camera.matrixWorld);
      this.blit(this.volumePass, this.volumeRaw);
      this.blit(this.volumeBlur, this.volume);
    }

    this.blit(this.bloomFirst, this.bloom[0].down);
    for (let i = 1; i < this.bloom.length; i++) {
      this.bloomDown.uniforms.uSrc.value = this.bloom[i - 1].down.texture;
      this.bloomDown.uniforms.uTexel.value.copy(this.bloom[i - 1].texel);
      this.blit(this.bloomDown, this.bloom[i].down);
    }
    let source = this.bloom.at(-1).down;
    for (let i = this.bloom.length - 2; i >= 0; i--) {
      this.bloomUp.uniforms.uSrc.value = source.texture;
      this.bloomUp.uniforms.uBase.value = this.bloom[i].down.texture;
      this.bloomUp.uniforms.uTexel.value.copy(this.bloom[i + 1].texel).multiplyScalar(0.5);
      this.blit(this.bloomUp, this.bloom[i].up);
      source = this.bloom[i].up;
    }

    const f = this.final.uniforms;
    f.uClip.value.set(camera.near, camera.far);
    f.uSpeed.value = this.fx.speed;
    f.uHurt.value = this.fx.hurt;
    f.uFade.value = this.fx.fade;
    f.uDebug.value = this.debug;
    this.blit(this.final, null);
    renderer.shadowMap.autoUpdate = true;
  }
}
