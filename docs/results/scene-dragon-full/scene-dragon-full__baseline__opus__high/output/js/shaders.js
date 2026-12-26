import * as THREE from 'three';

/** 모든 셰이더가 공유하는 대기·하늘 유니폼 (매 프레임 타임라인이 갱신) */
export const G = {
  uZenith: { value: new THREE.Color() },
  uHorizon: { value: new THREE.Color() },
  uGlow: { value: new THREE.Color() },
  uSunDir: { value: new THREE.Vector3(0, 0.1, -1).normalize() },
  uSunColor: { value: new THREE.Color(1, 0.6, 0.3) },
  uSunVis: { value: 0 },
  uSunI: { value: 1 },
  uSkyGain: { value: 1 },
  uFogDensity: { value: 0.001 },
  uFogFalloff: { value: 1 / 150 },
  uFogBase: { value: -22 },
  uFogTint: { value: new THREE.Color(1, 1, 1) },
  uCloudLit: { value: new THREE.Color(1, 1, 1) },
  uCloudShade: { value: new THREE.Color(0.2, 0.2, 0.4) },
  uTime: { value: 0 },
  uTimeA: { value: 0 },
};

export const NOISE_GLSL = /* glsl */ `
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3){ p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash12(i), hash12(i+vec2(1,0)), u.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), u.x), u.y);
}
float fbm5(vec2 p){
  float s = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++){ s += a * vnoise(p); p = m * p; a *= 0.5; }
  return s;
}
float fbm4(vec2 p){
  float s = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = m * p; a *= 0.5; }
  return s / 0.9375 * 0.97;
}
float fbm2o(vec2 p){ mat2 m = mat2(1.6, 1.2, -1.2, 1.6); return (0.5 * vnoise(p) + 0.25 * vnoise(m * p)) / 0.75 * 0.875; }
float fbm3o(vec2 p){
  float s = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 3; i++){ s += a * vnoise(p); p = m * p; a *= 0.5; }
  return s;
}
`;

export const ATMO_GLSL = /* glsl */ `
uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uGlow;
uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uSunVis; uniform float uSunI; uniform float uSkyGain;
uniform float uFogDensity; uniform float uFogFalloff; uniform float uFogBase; uniform vec3 uFogTint;

vec3 skyColor(vec3 d){
  float h = d.y;
  float hp = max(h, 0.0);
  vec3 col = mix(uHorizon, uZenith, pow(hp, 0.42));
  vec3 sf = normalize(vec3(uSunDir.x, 0.0, uSunDir.z));
  vec3 df = normalize(vec3(d.x, 0.0, d.z) + 1e-6);
  float az = max(dot(df, sf), 0.0);
  float mu = max(dot(d, uSunDir), 0.0);
  float band = exp(-hp * 5.0) * pow(az, 2.5);
  col += uGlow * (band * 0.85 + pow(mu, 5.0) * 0.55 + pow(mu, 48.0) * 1.4);
  col = mix(col, uHorizon * 0.8 + uGlow * 0.15 * az, smoothstep(0.0, -0.25, h));
  return col * uSkyGain;
}
vec3 fogColorDir(vec3 d){
  vec3 hd = normalize(vec3(d.x, clamp(d.y, -0.02, 0.06) + 0.02, d.z));
  vec3 c = skyColor(hd) * uFogTint;
  float mu = max(dot(d, uSunDir), 0.0);
  c += uSunColor * uSunVis * uSunI * pow(mu, 10.0) * 0.18;
  return c;
}
float fogAmount(vec3 ro, vec3 rd, float dist){
  float b = uFogFalloff;
  float h0 = ro.y - uFogBase;
  float k = rd.y * b;
  float base = uFogDensity * exp(-h0 * b);
  float f = abs(k) < 1e-5 ? base * dist : base * (1.0 - exp(-dist * k)) / k;
  return 1.0 - exp(-max(f, 0.0));
}
`;
