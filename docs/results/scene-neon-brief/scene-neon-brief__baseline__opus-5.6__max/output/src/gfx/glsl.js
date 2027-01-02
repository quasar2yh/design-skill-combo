// 모든 재질이 함께 쓰는 셰이더 조각: 조명 볼륨, 안개, 탐조등, 반사, 잡음.

export const PRECISION = /* glsl */ `
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler3D;
precision highp sampler2DArray;
precision highp sampler2DShadow;
precision highp samplerCube;
`;

export const NOISE = /* glsl */ `
float hash11(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
vec3 hash32(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yzz) * p3.zyx); }
vec3 hash31(float p) { vec3 p3 = fract(vec3(p) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xxy + p3.yzz) * p3.zyx); }
// 나눗셈에 쓸 방향 성분이 0 근처에서 부호가 뒤집히며 튀지 않게 한다
vec3 notZero(vec3 d) { return mix(d, vec3(1e-4), lessThan(abs(d), vec3(1e-4))); }
// 화면 공간 저불일치 잡음. 프레임마다 밀어서 눈에 고정 무늬가 남지 않게 한다.
float ign(vec2 p, float f) { p += 5.588238 * f; return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
`;

// 공간 조명 (빌드 때 구운 볼륨 + 구간별 전력)
export const VOLUME = /* glsl */ `
#define PI 3.14159265
uniform sampler3D uV0;
uniform sampler3D uV1;
uniform sampler3D uV2;
uniform sampler3D uV3;
uniform sampler2D uPow;
uniform vec3 uVMin;
uniform vec3 uVInv;
uniform vec3 uSky;
uniform vec3 uAdDir;
uniform vec3 uAdCol;

struct Vol { vec3 L0; vec3 X; vec3 Y; vec3 Z; float sky; };

float power(float z) { return textureLod(uPow, vec2((z - uVMin.z) * uVInv.z, .5), 0.).r; }

Vol volAt(vec3 p) {
  vec3 u = (p - uVMin) * uVInv;
  vec4 a = texture(uV0, u);
  Vol v;
  v.L0 = a.rgb * power(p.z);
  v.sky = a.a;
  v.X = texture(uV1, u).rgb * 2. - 1.00392;
  v.Y = texture(uV2, u).rgb * 2. - 1.00392;
  v.Z = texture(uV3, u).rgb * 2. - 1.00392;
  return v;
}
// 법선 n 이 받는 조도 (색마다 빛의 방향이 다르다)
vec3 volIrr(Vol v, vec3 n) {
  vec3 dn = v.X * n.x + v.Y * n.y + v.Z * n.z;
  vec3 k = clamp(sqrt(v.X * v.X + v.Y * v.Y + v.Z * v.Z), .04, 1.);
  vec3 f = clamp(.5 + .5 * dn / k, 0., 1.);
  vec3 e = v.L0 * mix(vec3(.25), f * f, k);
  e += uSky * v.sky * (.6 + .4 * n.y);
  e += uAdCol * max(0., dot(n, uAdDir)) * (.25 + .75 * v.sky);
  return e;
}
vec3 volDir(Vol v, out float focus) {
  vec3 w = v.L0 * vec3(.3, .5, .2);
  vec3 d = vec3(dot(v.X, w), dot(v.Y, w), dot(v.Z, w)) / max(dot(w, vec3(1.)), 1e-5);
  focus = length(d);
  return d / max(focus, 1e-4);
}
`;

// 비행 차량의 탐조등과 붉은 표시등 (움직이는 빛)
export const LAMPS = /* glsl */ `
uniform vec3 uSpPos;
uniform vec3 uSpDir;
uniform vec3 uSpCol;
uniform vec2 uSpCos;
uniform mat4 uSpMat;
uniform sampler2DShadow uSpMap;
uniform vec4 uPLp[3];
uniform vec3 uPLc[3];

float spotCone(vec3 l) {
  float c = dot(-l, uSpDir);
  float a = smoothstep(uSpCos.x, uSpCos.y, c);
  // 렌즈 무늬: 가운데가 밝고 테두리에 옅은 고리
  return a * (.55 + .45 * smoothstep(uSpCos.x, 1., c));
}
float spotShadow(vec3 p, float bias) {
  vec4 s = uSpMat * vec4(p, 1.);
  if (s.w <= 0.) return 0.;
  vec3 q = s.xyz / s.w;
  q.z -= bias;
  float a = 0.;
  const vec2 t = vec2(.0009, .0009);
  a += texture(uSpMap, vec3(q.xy + t * vec2(-.6, -1.2), q.z));
  a += texture(uSpMap, vec3(q.xy + t * vec2(1.2, -.5), q.z));
  a += texture(uSpMap, vec3(q.xy + t * vec2(.6, 1.1), q.z));
  a += texture(uSpMap, vec3(q.xy + t * vec2(-1.1, .6), q.z));
  return a * .25;
}
`;

export const BRDF = /* glsl */ `
float gD(float a, float nh) { float a2 = a * a; float d = nh * nh * (a2 - 1.) + 1.; return a2 / (PI * d * d); }
float gV(float a, float nv, float nl) { return .5 / max(mix(2. * nl * nv, nl + nv, a), 1e-3); }
vec3 gF(vec3 f0, float u) { float f = pow(1. - u, 5.); return f0 + (1. - f0) * f; }
// 환경 반사용 근사 (Karis)
vec3 envF(vec3 f0, float r, float nv) {
  vec4 c0 = vec4(-1., -.0275, -.572, .022);
  vec4 c1 = vec4(1., .0425, 1.04, -.04);
  vec4 q = r * c0 + c1;
  float a = min(q.x * q.x, exp2(-9.28 * nv)) * q.x + q.y;
  vec2 ab = vec2(-1.04, 1.04) * a + q.zw;
  return f0 * ab.x + ab.y;
}
mat3 cotan(vec3 N, vec3 p, vec2 uv) {
  vec3 a = dFdx(p), b = dFdy(p);
  vec2 c = dFdx(uv), d = dFdy(uv);
  vec3 bp = cross(b, N), ap = cross(N, a);
  vec3 T = bp * c.x + ap * d.x, B = bp * c.y + ap * d.y;
  float m = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12));
  return mat3(T * m, B * m, N);
}
`;

// 안개: 시선이 지나는 길목의 조명을 모아 색을 입힌다. 네온 옆 공기는 네온 색으로 뜬다.
export const FOG = /* glsl */ `
uniform float uFog;
uniform vec3 uFogSky;
uniform float uFrame;
uniform float uGlow;
uniform float uFogN;
vec3 fogIn(vec3 ro, vec3 p, float j, out float tr) {
  vec3 d = p - ro;
  float len = length(d);
  tr = exp(-len * uFog);
  float far = min(len, 90.);
  vec3 acc = vec3(0.);
  float w = 0.;
  j = .5 + (j - .5) * .35; // 층이 지지 않을 만큼만 흔든다
  for (float i = 0.; i < 8.; i++) {
    if (i >= uFogN) break;
    float s = (i + j) / uFogN;
    s *= s; // 가까운 쪽을 촘촘히
    vec3 q = ro + d * (far / len) * s;
    q.y = abs(q.y);
    float ds = (2. * sqrt(max(s, 1e-4))) / uFogN;
    vec3 u = (q - uVMin) * uVInv;
    vec3 m = clamp(u, 0., 1.);
    float fade = exp(-3. * (abs(u.x - m.x) + abs(u.y - m.y) * .7 + abs(u.z - m.z)));
    acc += textureLod(uV0, m, 0.).rgb * power(q.z) * fade * exp(-far * s * uFog) * ds;
  }
  vec3 sky = uFogSky * (1. - tr);
  return acc * far * uFog * uGlow + sky;
}
`;

// 표면 하나를 밝히는 공통 함수
export const SHADE = /* glsl */ `
uniform samplerCube uEnv;
uniform float uEnvK;
// 골목 상자에 맞춰 반사 방향을 고쳐 준다 (한 지점에서 찍은 큐브맵을 여러 자리에서 쓰기 위해)
vec3 envDir(vec3 P, vec3 R) {
  R = notZero(R);
  vec3 t = (mix(vec3(-2.9, 0., -48.), vec3(2.9, 15., 17.), step(0., R)) - P) / R;
  float k = min(min(t.x, t.y), t.z);
  return P + R * max(k, .1) - vec3(0., 2.6, -3.5);
}
vec3 envAt(vec3 P, vec3 R, float lod) { return textureLod(uEnv, envDir(P, R), lod).rgb; }
vec3 shade(vec3 P, vec3 N, vec3 V, vec3 alb, float rough, float metal, float ao, float soft) {
  Vol v = volAt(P + N * .16);
  vec3 f0 = mix(vec3(.04), alb, metal);
  vec3 dif = alb * (1. - metal) / PI;
  float nv = max(dot(N, V), 1e-3);
  float a = max(rough * rough, .012);
  vec3 col = dif * volIrr(v, N) * ao;
  // 볼륨의 주된 빛 방향으로 번들거림
  float foc; vec3 L = volDir(v, foc);
  float nl = max(dot(N, L), 0.);
  vec3 H = normalize(L + V);
  float as = clamp(a + .22, 0., 1.);
  col += v.L0 * foc * nl * gD(as, max(dot(N, H), 0.)) * gV(as, nv, nl) * gF(f0, max(dot(V, H), 0.)) * ao;
  // 주변 반사
  vec3 R = reflect(-V, N);
  float lum = dot(v.L0, vec3(.33));
  vec3 env = envAt(P, R, rough * 5.5 + soft);
  col += env * envF(f0, rough, nv) * uEnvK * ao * (lum / (lum + .55)) * (.25 + .75 * power(P.z));
  // 골목 끝 광고탑의 빛이 젖은 면을 스친다
  float anl = max(dot(N, uAdDir) + .06, 0.); vec3 aH = normalize(uAdDir + V);
  float ag = clamp(a + .16, 0., 1.);
  col += uAdCol * (.1 + .9 * v.sky) * anl * gD(ag, max(dot(N, aH), 0.)) * gV(ag, nv, anl) * gF(f0, max(dot(V, aH), 0.)) * ao * (3. - 1.9 * max(N.y, 0.));
  // 탐조등
  vec3 sl = uSpPos - P; float d2 = dot(sl, sl); sl *= inversesqrt(d2);
  float sc = spotCone(sl);
  if (sc > .001 && uSpCol.r > .001) {
    float snl = max(dot(N, sl), 0.);
    float sh = snl > 0. ? spotShadow(P + N * .03, .00004) : 0.;
    vec3 sH = normalize(sl + V);
    col += uSpCol * (sc * sh * snl / d2) * (dif + gD(a, max(dot(N, sH), 0.)) * gV(a, nv, snl) * gF(f0, max(dot(V, sH), 0.)));
  }
  for (int i = 0; i < 3; i++) {
    vec3 pl = uPLp[i].xyz - P; float q2 = dot(pl, pl); pl *= inversesqrt(q2);
    float pnl = max(dot(N, pl) * .8 + .2, 0.);
    vec3 pH = normalize(pl + V);
    col += uPLc[i] * (pnl / (q2 + uPLp[i].w)) * (dif + gD(as, max(dot(N, pH), 0.)) * gV(as, nv, pnl) * f0);
  }
  return col;
}
`;
