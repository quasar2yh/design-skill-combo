// 모든 셰이더가 함께 쓰는 유니폼과 GLSL 조각 (하늘 그러데이션, 주변광, 대기, 그림자)
import { Vector3, Vector2, Vector4, Color, Matrix4 } from 'three';

const c = () => ({ value: new Color(0, 0, 0) });
export const U = {
  uTime: { value: 0 },
  uCam: { value: new Vector3() },
  uSunDir: { value: new Vector3(0, 0, -1) },
  uSunCol: c(), uZen: c(), uMidS: c(), uMidA: c(), uHorS: c(), uHorA: c(), uGlow: c(), uBelt: c(), uBounce: c(), uCirrus: c(),
  uStars: { value: 0 },
  uSunDisc: { value: 0 },
  uSunR: { value: 0.0165 }, // 해 원반의 각반지름(라디안)
  uShadowMat: { value: new Matrix4() },
  uShadowMap: { value: null },
  uShadowPar: { value: new Vector4(1 / 2048, 0.0015, 1, 0) }, // 텍셀, 바이어스, 세기, 화소당 월드 크기
  uSunLine: { value: new Vector2(-1e4, 0.3) }, // 햇빛이 닿는 높이, 경계 폭
  uNoise: { value: null },
  uRes: { value: new Vector2(1, 1) },
  uRayF: { value: new Vector3() }, uRayR: { value: new Vector3() }, uRayU: { value: new Vector3() }, // 화면 → 광선
  uHaze: { value: 1 / 9500 },
  uOcc: { value: Array.from({ length: 18 }, () => new Vector4(0, -999, 0, 0)) }, // 용이 바닥에 드리우는 접촉 그늘
};

export const GLSL_BASE = /* glsl */`
#define PI 3.14159265359
#define sat(x) clamp(x, 0.0, 1.0)
uniform float uTime;
uniform vec3 uCam, uSunDir, uSunCol, uZen, uMidS, uMidA, uHorS, uHorA, uGlow, uBelt, uBounce;
uniform float uHaze;
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float hash12(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hash13(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }

// 하늘 색: 지평선 띠 / 중간 / 천정, 태양 쪽(S)과 반대쪽(A)
vec3 skyGrad(vec3 d) {
  float h = max(d.y + 0.015, 0.0);
  float az = dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz)), s = clamp(0.5 + 0.5 * az, 1e-4, 1.0);
  vec3 H = mix(uHorA, uHorS, pow(s, 2.6)) + uGlow * 0.10 * pow(s, 30.0);
  vec3 M = mix(uMidA, uMidS, pow(s, 1.5));
  vec3 col = mix(uZen, M, exp(-h * 3.0));
  col = mix(col, H, exp(-h * (6.5 + 5.0 * (1.0 - s))));
  // 태양 반대편의 지구 그림자와 비너스 벨트
  float a = (1.0 - s) * (1.0 - s);
  col += uBelt * a * exp(-pow((h - 0.15) / 0.075, 2.0));
  col *= 1.0 - 0.35 * a * exp(-h * 14.0);
  float m = max(dot(d, uSunDir), 0.0);
  col += uGlow * (0.045 * pow(m, 5.0) + 0.13 * pow(m, 28.0) + 0.34 * pow(m, 190.0) + 0.9 * pow(m, 1500.0));
  return col;
}
// 주변광: 위는 하늘, 아래는 구름 반사, 옆은 노을
vec3 ambientAt(vec3 n) {
  vec3 up = uZen * 0.55 + (uMidS + uMidA) * 0.30;
  float s = 0.5 + 0.5 * dot(n, normalize(vec3(uSunDir.x, 0.12, uSunDir.z)));
  vec3 side = uHorS * 0.42 * s * s * s + uHorA * 0.30 * (1.0 - s) * (1.0 - s);
  return mix(uBounce, up, 0.5 + 0.5 * n.y) + side;
}
// 공기 원근
vec3 aerial(vec3 col, vec3 pos) {
  vec3 v = pos - uCam; float d = length(v); v /= max(d, 1e-3);
  float f = 1.0 - exp(-d * uHaze * (1.0 + 1.6 * exp(-max(pos.y + 40.0, 0.0) / 30.0)));
  vec3 fc = skyGrad(normalize(vec3(v.x, max(v.y, 0.0) * 0.35 + 0.02, v.z)));
  return mix(col, fc, f);
}
float p5(float x) { x = sat(x); float y = x * x; return y * y * x; }
float ggx(float nh, float a) { float a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (PI * d * d); }
float vis(float nl, float nv, float a) { float k = a * 0.5; return 0.25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k)); }
`;

export const GLSL_SHADOW = /* glsl */`
uniform highp sampler2DShadow uShadowMap; uniform mat4 uShadowMat; uniform vec4 uShadowPar; uniform vec2 uSunLine;
float shadowAt(vec3 wp, vec3 n, vec2 frag) {
  float lit = smoothstep(uSunLine.x - uSunLine.y, uSunLine.x + uSunLine.y, wp.y + 0.05 * sin(wp.x * 2.3) + 0.04 * sin(wp.z * 5.1 + wp.x * 3.0)); if (lit <= 0.0) return 0.0;
  float slope = 1.0 - sat(dot(n, uSunDir));
  vec4 q = uShadowMat * vec4(wp + n * uShadowPar.w * (1.4 + 3.0 * slope), 1.0);
  vec3 s = q.xyz * 0.5 + 0.5;
  vec2 e = abs(s.xy - 0.5); float edge = 1.0 - smoothstep(0.46, 0.5, max(e.x, e.y));
  if (edge <= 0.0 || s.z >= 1.0) return lit;
  float a = ign(frag) * 6.2831853, sum = 0.0; vec2 r = vec2(cos(a), sin(a));
  for (int i = 0; i < SHADOW_TAPS; i++) {
    float t = (float(i) + 0.5) / float(SHADOW_TAPS), rad = sqrt(t) * 2.6 * uShadowPar.x, an = float(i) * 2.39996323;
    vec2 o = vec2(cos(an), sin(an)) * rad; o = vec2(o.x * r.x - o.y * r.y, o.x * r.y + o.y * r.x);
    sum += textureLod(uShadowMap, vec3(s.xy + o, s.z - uShadowPar.y), 0.0);
  }
  return lit * mix(1.0, sum / float(SHADOW_TAPS), edge * uShadowPar.z);
}
`;

// 용 몸이 바닥에 주는 접촉 그늘 (구 근사)
export const GLSL_OCC = /* glsl */`
uniform vec4 uOcc[18];
float bodyOcc(vec3 p, vec3 n) {
  float o = 1.0;
  for (int i = 0; i < 18; i++) {
    vec3 d = uOcc[i].xyz - p; float l2 = dot(d, d), r = uOcc[i].w;
    if (l2 > r * r * 26.0) continue;
    float l = sqrt(l2), k = sat(0.35 + 0.65 * dot(n, d) / l) * r * r / max(l2, r * r * 0.6);
    o *= 1.0 - 0.62 * min(k, 1.0);
  }
  return o;
}
`;
