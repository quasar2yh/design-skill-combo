/** 하늘: 별, 구름, 달, 먼 산. 땅과 같은 산란식을 써서 지평선이 끊기지 않는다. */
import * as THREE from 'three';
import { LOOK } from '../config.js';
import { AIR_GLSL, env } from './env.js';

const VERT = /* glsl */ `
varying vec3 vRay;
uniform mat4 uInvProjection;
uniform mat4 uCameraWorld;
void main() {
  gl_Position = vec4(position.xy, 1.0, 1.0);
  vec4 v = uInvProjection * vec4(position.xy, 1.0, 1.0);
  vRay = (uCameraWorld * vec4(v.xyz / v.w, 0.0)).xyz;
}
`;

const FRAG = /* glsl */ `
precision highp float;
varying vec3 vRay;
uniform sampler2D uMoonMap;
uniform sampler2D uNoise;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uDawn;
uniform float uDawnAmount;
uniform float uYaw;
uniform float uPitch;
uniform float uMoonRadius;
uniform float uTime;
${AIR_GLSL}
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float ridge(float az, float freq, float seed) {
  float a = az * freq + seed;
  float r = texture2D(uNoise, vec2(a * 0.09, seed * 0.37)).r;
  r += 0.42 * texture2D(uNoise, vec2(a * 0.31, seed * 0.71)).g;
  r += 0.10 * texture2D(uNoise, vec2(a * 1.6, seed * 0.13)).a;
  return r;
}
void main() {
  vec3 d = normalize(vRay);
  float az = atan(d.x, -d.z) + uYaw;
  float el = asin(clamp(d.y, -1.0, 1.0)) + uPitch;
  float mu = dot(d, uMoonDir);

  float up = clamp(el / 1.2, 0.0, 1.0);
  vec3 sky = mix(uHorizon, uZenith, pow(up, 0.55));
  sky = mix(sky, uDawn, uDawnAmount * exp(-max(el, 0.0) * 5.5));

  // 별: 칸마다 하나씩, 화소보다 작아지면 밝기를 줄여 깜박임을 막는다.
  vec2 sc = vec2(az * cos(el * 0.92), el) * 62.0;
  vec2 cell = floor(sc);
  float px = fwidth(sc.y) + 1e-4;
  float seed = hash(cell);
  if (seed > 0.72 && el > 0.02) {
    vec2 at = cell + 0.2 + 0.6 * vec2(hash(cell + 7.1), hash(cell + 3.7));
    float mag = pow(hash(cell + 1.9), 7.0);
    float size = max(0.035 + mag * 0.05, px * 0.8);
    float s = exp(-dot(sc - at, sc - at) / (size * size));
    float twinkle = 0.75 + 0.25 * sin(uTime * (1.5 + seed * 4.0) + seed * 80.0);
    s *= min(1.0, 0.0022 / (size * size)) * (0.35 + mag * 5.0) * twinkle;
    sky += mix(vec3(1.0, 0.86, 0.7), vec3(0.75, 0.87, 1.0), hash(cell + 5.3)) * s
      * smoothstep(0.02, 0.25, el) * (1.0 - smoothstep(0.86, 0.985, mu)) * (1.0 - uDawnAmount * 0.8);
  }

  // 달무리와 원반
  float halo = 0.55 * pow(max(mu, 0.0), 420.0) + 0.16 * pow(max(mu, 0.0), 60.0) + 0.05 * pow(max(mu, 0.0), 12.0);
  sky += uAirMoon * halo;
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), -uMoonDir));
  vec3 upm = cross(-uMoonDir, right);
  vec2 md = vec2(dot(d, right), dot(d, upm)) / uMoonRadius;
  float moonIn = 0.0;
  if (mu > 0.9 && dot(md, md) < 1.02) {
    vec4 m = texture2D(uMoonMap, vec2(-md.x, md.y) * 0.5 + 0.5);
    moonIn = m.a;
    sky = mix(sky, m.rgb * m.rgb * vec3(3.5, 3.45, 3.2), m.a);
  }

  // 달을 스치는 얇은 구름
  vec2 cu = vec2(az * 1.15 + uTime * 0.0035, el * 4.4);
  float c = texture2D(uNoise, cu * vec2(0.21, 0.32)).r * 0.62 + texture2D(uNoise, cu * vec2(0.55, 0.85) + 0.31).g * 0.38;
  float cover = smoothstep(0.50, 0.74, c) * smoothstep(0.05, 0.22, el) * (1.0 - smoothstep(0.55, 1.1, el));
  float back = 0.05 + 0.9 * pow(max(mu, 0.0), 26.0) + 0.16 * pow(max(mu, 0.0), 5.0);
  vec3 cloud = uZenith * 1.2 + uAirMoon * back * (1.0 - cover * 0.55);
  sky = mix(sky, cloud, cover * mix(0.62, 0.42, moonIn));

  // 먼 산 세 겹: 멀수록 하늘빛에 가까워진다.
  vec3 haze = uAirAmbient * 1.25 + uAirMoon * airPhase(mu) * 0.82;
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    float top = -0.022 + (0.092 - f * 0.028) * ridge(az, 2.1 + f * 1.3, 3.0 + f * 11.0) + 0.014 * (2.0 - f);
    float edge = fwidth(el) * 0.75 + 1e-4;
    float inside = smoothstep(edge, -edge, el - top);
    vec3 tone = mix(haze, uZenith * 0.35, 0.26 + f * 0.2);
    sky = mix(sky, tone, inside);
  }

  sky = applyAir(sky, cameraPosition, cameraPosition + d * 900.0);
  gl_FragColor = vec4(max(sky, 0.0), 1.0);
}
`;

export class Sky {
  constructor(textures) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3),
    );
    this.uniforms = {
      ...env,
      uMoonMap: { value: textures.moon },
      uZenith: { value: new THREE.Color(0.006, 0.013, 0.034) },
      uHorizon: { value: new THREE.Color(0.03, 0.062, 0.115) },
      uDawn: { value: new THREE.Color(0.34, 0.16, 0.17) },
      uDawnAmount: { value: 0 },
      uYaw: { value: 0 },
      uPitch: { value: 0 },
      uMoonRadius: { value: LOOK.moon.discRadius },
      uInvProjection: { value: new THREE.Matrix4() },
      uCameraWorld: { value: new THREE.Matrix4() },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: this.uniforms,
      depthWrite: false,
      depthFunc: THREE.LessEqualDepth,
      toneMapped: false,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 50; // 불투명 물체를 다 그린 뒤 빈 화소만 채운다.
    this.mesh.onBeforeRender = (_r, _s, camera) => {
      this.uniforms.uInvProjection.value.copy(camera.projectionMatrixInverse);
      this.uniforms.uCameraWorld.value.copy(camera.matrixWorld);
    };
  }
}
