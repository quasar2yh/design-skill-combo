// 스튜디오 조명과 재질 셰이더
import { CASE } from './shape.js';

export const LIGHTS = 6;
const f = (v) => v.toFixed(4);

export const vertex = /* glsl */ `
in float ao;
in vec2 guv;
out vec3 vP;
centroid out vec3 vN; // 윤곽 화소에서 법선이 물체 밖으로 연장되지 않도록
out vec3 vL;
centroid out vec3 vNL;
out float vAO;
out vec2 vG;
out float vZ;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = w.xyz;
  vL = position;
  vNL = normal;
  // 회전과 좌우 대칭만 쓰므로 역전치 행렬이 필요 없다
  vN = mat3(modelMatrix) * normal;
  vAO = ao;
  vG = guv;
  vec4 v = viewMatrix * w;
  vZ = -v.z;
  gl_Position = projectionMatrix * v;
}
`;

const common = /* glsl */ `
precision highp float;
in vec3 vP;
centroid in vec3 vN;
in vec3 vL;
centroid in vec3 vNL;
in float vAO;
in vec2 vG;
in float vZ;
out vec4 outColor;

#define NL ${LIGHTS}
uniform vec3 uLP[NL];   // 중심
uniform vec3 uLU[NL];   // 반너비 벡터
uniform vec3 uLV[NL];   // 반높이 벡터
uniform vec3 uLA[NL];   // uLU / |uLU|²
uniform vec3 uLB[NL];   // uLV / |uLV|²
uniform vec3 uLN[NL];   // 법선
uniform vec4 uLC[NL];   // 광휘(rgb), 가장자리 번짐(w)
uniform vec3 uDome;     // 아주 약한 천장 반사광
uniform float uTime;
uniform float uReflect; // 1이면 바닥에 비칠 거울상을 그리는 중
uniform float uPixel;   // 거리 1mm에서 화소 하나의 크기(mm)
uniform mat4 modelMatrix;

/* ── 면광원 반사 ──
   거울 반사 벡터가 광원 평면에 맺히는 점을 구하고, GGX 기울기 분포의 주변분포
   (1+x²)^(-3/2) 를 적분해 사각 소프트박스가 거칠기만큼 번진 모습을 계산한다.
   a = 접선 T, B 방향의 거칠기. 결을 따라 반사가 늘어지는 비등방성을 표현한다. */
vec2 cdf(vec2 x) { return x * inversesqrt(1.0 + x * x); }

vec3 areaSpec(vec3 P, vec3 N, vec3 V, vec3 T, vec3 B, vec2 a) {
  float nv = max(dot(N, V), 1e-3);
  vec3 R = 2.0 * nv * N - V;
  vec3 dT = 2.0 * a.x * (dot(T, V) * N + nv * T);
  vec3 dB = 2.0 * a.y * (dot(B, V) * N + nv * B);
  vec3 sum = uDome * (0.25 + 0.75 * smoothstep(-0.25, 1.0, R.y));
  for (int i = 0; i < NL; i++) {
    vec4 c = uLC[i];
    if (c.g < 1e-4) continue;
    vec3 n = uLN[i];
    float k = 1.0 / dot(R, n);
    vec3 D = P - uLP[i];
    float t = -dot(D, n) * k;
    if (t <= 0.0 || t > 1e5) continue;
    vec3 A = uLA[i];
    vec3 C = uLB[i];
    vec3 H = D + R * t;
    vec3 hT = dT - R * (dot(dT, n) * k);
    vec3 hB = dB - R * (dot(dB, n) * k);
    vec2 x = vec2(dot(H, A), dot(H, C));
    vec2 wt = vec2(dot(hT, A), dot(hT, C));
    vec2 wb = vec2(dot(hB, A), dot(hB, C));
    vec2 w = inversesqrt((wt * wt + wb * wb) * t * t + c.w * c.w);
    vec2 g = cdf((x + 1.0) * w) - cdf((x - 1.0) * w);
    sum += c.rgb * (0.25 * g.x * g.y);
  }
  return sum;
}
vec3 areaSpecIso(vec3 P, vec3 N, vec3 V, float a) {
  vec3 T = normalize(abs(N.y) < 0.95 ? vec3(N.z, 0.0, -N.x) : vec3(0.0, -N.z, N.y));
  return areaSpec(P, N, V, T, cross(N, T), vec2(a));
}

/* ── 면광원 확산광 (람베르트 폼팩터) ── */
vec3 edgeI(vec3 a, vec3 b) {
  float x = dot(a, b);
  float y = abs(x);
  float v = (0.8543985 + (0.4965155 + 0.0145206 * y) * y) / (3.4175940 + (4.1616724 + y) * y);
  return cross(a, b) * (x > 0.0 ? v : 0.5 * inversesqrt(max(1.0 - x * x, 1e-7)) - v);
}
vec3 areaDiff(vec3 P, vec3 N, float wrap) {
  vec3 sum = uDome * (0.35 + 0.3 * N.y);
  for (int i = 0; i < NL; i++) {
    vec4 c = uLC[i];
    if (c.g < 1e-4) continue;
    vec3 D = uLP[i] - P;
    vec3 a = normalize(D - uLU[i] - uLV[i]);
    vec3 b = normalize(D + uLU[i] - uLV[i]);
    vec3 e = normalize(D + uLU[i] + uLV[i]);
    vec3 g = normalize(D - uLU[i] + uLV[i]);
    vec3 F = edgeI(a, b) + edgeI(b, e) + edgeI(e, g) + edgeI(g, a);
    if (dot(F, D) < 0.0) F = -F;
    float l = length(F);
    float z = (dot(F, N) + wrap * l) / (1.0 + wrap);
    sum += c.rgb * max((l * l + z) / (l + 1.0), 0.0);
  }
  return sum;
}

float fresnel(float f0, float nv) {
  float k = 1.0 - nv;
  float k2 = k * k;
  return f0 + (1.0 - f0) * k2 * k2 * k;
}
/** 굴곡이 급한 곳에서 하이라이트가 깜빡이지 않도록 더할 거칠기(제곱) */
float curveVar(vec3 N) {
  vec3 dx = dFdx(N);
  vec3 dy = dFdy(N);
  return min(0.25 * (dot(dx, dx) + dot(dy, dy)), 0.12);
}
float rough(float a, float var) { return sqrt(a * a + var); }
/** 윤곽에서는 화소 하나가 덮는 범위만큼 법선을 시선 쪽으로 기울인다. 테두리의 반짝이는 잡티가 사라진다 */
vec3 facing(vec3 N, vec3 V) {
  float d = dot(N, V);
  return normalize(N + V * (max(d, 0.5 * fwidth(d) + 1e-3) - d));
}
float specOcc(float nv, float ao, float a) {
  return clamp(pow(nv + ao, exp2(-16.0 * a - 1.0)) - 1.0 + ao, 0.0, 1.0);
}

float hash1(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
vec3 hash3(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yxz + 33.33);
  return fract((q.xxy + q.yzz) * q.zyx);
}
float noise(vec2 x) {
  vec2 i = floor(x);
  vec2 u = fract(x);
  u = u * u * (3.0 - 2.0 * u);
  return mix(mix(hash1(i), hash1(i + vec2(1, 0)), u.x), mix(hash1(i + vec2(0, 1)), hash1(i + vec2(1, 1)), u.x), u.y);
}

/* ── 바닥의 결 ── 제품이 물길 속의 돌이 된다 */
uniform vec4 uGround;    // 간격, 폭 비율, 조각 길이, 케이스 유무
uniform vec4 uGroundLit; // 결 밝기, 사라지기 시작하는 거리, 완전히 사라지는 거리, 바닥에 비친 조명의 세기
uniform float uReveal;   // 케이스와 바닥이 어둠에서 드러나는 정도
uniform float uRevealR;  // 빛이 퍼져 나간 반경
float reveal(vec3 P) { return uReveal * smoothstep(0.0, 70.0, uRevealR - length(P.xz)); }

/** 일정한 간격으로 놓인 선을 폭 w인 상자로 평균한 값. d = 선이 차지하는 비율
 *  화소로 나타낼 수 없을 만큼 촘촘해지면 평균값으로 넘어가 물결무늬가 생기지 않는다. */
float pulseI(float x, float d) { return floor(x) * d + clamp(fract(x) - 0.5 + 0.5 * d, 0.0, d); }
float pulse(float s, float w, float d) {
  w = max(w, 1e-4);
  return mix((pulseI(s + 0.5 * w, d) - pulseI(s - 0.5 * w, d)) / w, d, smoothstep(0.45, 0.95, w));
}

/** x = 흐름 좌표, y = 유선 좌표, z = 케이스 외곽까지의 비율 */
vec3 groundField(vec2 p) {
  vec2 q = pow(abs(p) / vec2(33.0, 25.0), vec2(2.7));
  float rho = max(pow(q.x + q.y, 1.0 / 2.7), 0.2);
  float k = uGround.w / (rho * rho);
  float far = mix(1.0, smoothstep(1.0, 2.6, rho), uGround.w);
  float sway = (1.7 * sin(p.x * 0.021 + uTime * 0.5) + 0.5 * sin(p.x * 0.052 - uTime * 0.75 + 1.0)) * far;
  return vec3(p.x * (1.0 + k), p.y * (1.0 - k) + sway, rho);
}
float groundMask(vec2 p, float rho) {
  return (1.0 - smoothstep(uGroundLit.y, uGroundLit.z, length(p))) * smoothstep(1.0, 1.06, mix(2.0, rho, uGround.w));
}
/** 매끈한 표면에 비친 바닥의 결 */
vec3 groundGlow(vec3 P, vec3 R, float a) {
  if (uReflect > 0.5 || uReveal < 0.01 || R.y > -0.015 || P.y < 0.02) return vec3(0.0);
  float t = -P.y / R.y;
  if (t > 260.0) return vec3(0.0);
  vec3 H = P + R * t;
  vec2 p = vec2(H.x, -H.z);
  vec3 g = groundField(p);
  // 볼록한 면에 비친 상은 화소 하나가 넓은 바닥을 담는다
  float px = vZ * uPixel * (1.0 + t / 9.0) / -R.y;
  float cov = pulse(g.y / uGround.x, (px + 2.0 * a * t) / uGround.x, uGround.y) * groundMask(p, g.z);
  if (cov < 1e-3) return vec3(0.0);
  vec3 L = areaSpecIso(H, vec3(0.0, 1.0, 0.0), -R, 0.19);
  return vec3(0.50, 0.52, 0.545) * L * cov * uGroundLit.x * reveal(H) * smoothstep(0.9, 1.4, mix(2.0, g.z, uGround.w));
}
/** 거울면에 비치는 모든 것: 소프트박스 + 바닥 */
vec3 mirror(vec3 P, vec3 N, vec3 V, float a) {
  return areaSpecIso(P, N, V, a) + groundGlow(P, reflect(-V, N), a);
}

const vec3 METAL = vec3(0.42, 0.405, 0.39); // 살짝 어두운 은색

/* ── 결: 옻칠에 박은 자개 ── */
uniform float uPearl;     // 자개 밝기
uniform float uPearlSat;  // 색 번짐 정도

// 자개 색: 옥빛 → 은청 → 연분홍 → 미색을 천천히 오간다
vec3 nacre(float ph) {
  float x = fract(ph) * 5.0;
  const vec3 a = vec3(0.70, 0.90, 0.89);
  vec3 col = mix(a, vec3(0.77, 0.83, 0.97), smoothstep(0.0, 1.0, x));
  col = mix(col, vec3(0.95, 0.80, 0.90), smoothstep(1.0, 2.0, x));
  col = mix(col, vec3(0.99, 0.90, 0.80), smoothstep(2.0, 3.0, x));
  col = mix(col, vec3(0.84, 0.92, 0.90), smoothstep(3.0, 4.0, x));
  col = mix(col, a, smoothstep(4.0, 5.0, x));
  return max(mix(vec3(dot(col, vec3(0.3, 0.5, 0.2))), col, uPearlSat), 0.0);
}

/** 가는 자개 조각을 이어 붙인 선 하나하나의 상태 */
struct Strand { float cov; vec3 N; vec2 a; vec3 h; float nearL; };

/** s   선을 가로지르는 좌표(정수마다 한 줄)   len 선을 따라가는 좌표(mm)
 *  ws, wl  화소 하나가 덮는 폭 */
Strand strand(vec3 N, vec3 T, vec3 B, float s, float len, float ws, float wl, float duty, float segLen, float seam) {
  Strand o;
  float id = floor(s);
  float seg = len / segLen + hash1(vec2(id, 7.0)) * 17.0;
  o.h = hash3(vec2(id + 91.0, floor(seg) + 13.0));
  float nearS = 1.0 - smoothstep(0.2, 0.75, ws / duty);            // 선 한 올이 보이는 거리인가
  o.nearL = nearS * (1.0 - smoothstep(0.15, 0.6, wl / segLen));    // 조각 하나가 보이는 거리인가
  float gap = (0.5 - abs(fract(seg) - 0.5)) * segLen;
  o.cov = pulse(s, ws, duty) * mix(1.0, clamp((gap - seam) / max(wl, 1e-4) + 0.5, 0.0, 1.0), o.nearL);
  // 선은 살짝 볼록하고, 조각마다 미세하게 다른 각도로 누워 있다
  float c = clamp((fract(s) - 0.5) / (0.5 * duty), -1.0, 1.0);
  o.N = normalize(N + T * ((o.h.x - 0.5) * 0.10 * o.nearL) + B * ((o.h.y - 0.5) * 0.12 * o.nearL + 0.20 * c * nearS));
  // 멀어져 보이지 않게 된 굴곡은 거칠기로 바꾼다
  o.a = sqrt(vec2(0.030, 0.034) + vec2(0.0011, 0.0016) * (1.0 - o.nearL) + vec2(0.0, 0.0140) * (1.0 - nearS));
  return o;
}

/** 자개가 박힌 옻칠 표면. 자개층 위로 투명한 칠이 한 겹 더 덮인다. */
vec3 lacquer(vec3 P, vec3 N, vec3 V, vec3 T, vec2 st, vec2 w, vec3 cut, float mask, float ao, float var) {
  float nv = max(dot(N, V), 1e-3);
  vec3 B = normalize(cross(N, T));
  Strand q = strand(N, T, B, st.x, st.y, w.x, w.y, cut.x, cut.y, cut.z);
  float cov = q.cov * mask;
  vec3 wide = areaSpec(P, N, V, T, B, vec2(0.62, 0.75));
  vec3 under = 0.010 * wide;
  if (cov > 1e-3) {
    float drift = noise(vec2(st.y * 0.55, st.x * 0.35)) + 0.5 * noise(vec2(st.y * 2.1, st.x * 0.9) + 40.0);
    float ph = 0.18 + 0.85 * (1.0 - nv) + 0.30 * (q.h.z - 0.5) * q.nearL + 0.34 * drift;
    vec3 pearl = nacre(ph) * (0.62 * areaSpec(P, q.N, V, T, B, q.a) + 0.16 * wide) * uPearl * (0.86 + 0.28 * q.h.x * q.nearL);
    under = mix(under, pearl, cov);
  }
  float F = fresnel(0.045, nv);
  return under * ao * (1.0 - F) + mirror(P, N, V, rough(0.014, var)) * F * specOcc(nv, ao, 0.02);
}

/** 둥근 자개 한 알. m = 중심에서의 위치 */
vec3 moon(vec3 P, vec3 N, vec3 V, vec3 T, vec2 m, float scale, float ao) {
  float nv = max(dot(N, V), 1e-3);
  vec3 B = cross(N, T);
  m *= scale;
  float vein = noise(m * vec2(1.1, 3.4) + 4.0) + 0.5 * noise(m * vec2(2.7, 8.0) + 51.0);
  float fine = noise(m * vec2(6.0, 22.0) + 87.0);
  vec3 Np = normalize(N + B * (vein - 0.75) * 0.16 + T * (fine - 0.5) * 0.05);
  vec3 col = nacre(0.12 + 0.8 * (1.0 - nv) + 0.55 * vein + 0.10 * fine);
  return col * (0.60 * areaSpec(P, Np, V, T, B, vec2(0.18, 0.21)) + 0.20 * areaSpec(P, N, V, T, B, vec2(0.62, 0.7))) * uPearl * ao;
}

// 밝기를 눌러서 저장하면 아주 밝은 하이라이트의 가장자리도 계단 없이 평균 난다. 후처리에서 되돌린다.
void finish(vec3 c) {
  outColor = uReflect > 0.5 ? vec4(c, 1.0) : vec4(c / (1.0 + max(c.r, max(c.g, c.b))), vZ);
}
`;

/** 물길: 잔물결이 이는 흐름이 달을 만나 갈라졌다가 다시 만난다.
 *  원기둥 둘레를 지나는 물의 유선을 그대로 쓴다.
 *  field().x = 흐름을 따라가는 좌표, .y = 유선을 가로지르는 좌표 */
const flow = /* glsl */ `
uniform vec4 uFlow;   // 달 반지름, 간격, 폭 비율, 조각 길이
uniform vec3 uWave;   // 물결 높이, 파수, 위상
uniform vec2 uMoon;   // 달의 위치
vec2 field(vec2 p) {
  float a = uFlow.x;
  vec2 q = p - uMoon;
  float k = a * a / max(dot(q, q), a * a * 0.25);
  float w = uWave.x * sin(p.x * uWave.y + uWave.z);
  float w0 = uWave.x * sin(uMoon.x * uWave.y + uWave.z);
  // 달 가까이에서는 물결을 재워 결이 달에 딱 맞게 감기게 한다
  return vec2(p.x + q.x * k, p.y - q.y * k + mix(w0, w, smoothstep(a * 1.1, a * 4.5, length(q))));
}
/** 유선의 방향 */
vec2 stream(vec2 p, float y) {
  vec2 g = vec2(field(p + vec2(0.01, 0.0)).y, field(p + vec2(0.0, 0.01)).y) - y;
  return normalize(vec2(g.y, -g.x));
}
`;

/** 케이스 겉면(초타원체)과 그 모서리의 정확한 법선. 메시가 성겨도 반사가 흔들리지 않는다. */
const pebble = /* glsl */ `
/** xyz = 바깥 방향 기울기, w = 중심에서의 비율(1이면 겉면). inset = 안쪽으로 줄인 두께 */
vec4 pebble(vec3 o, float inset) {
  vec3 R = vec3(${f(CASE.A)}, ${f(CASE.C)}, ${f(CASE.B)}) - inset;
  vec3 q = max(abs(o) / R, 1e-4);
  float X = pow(q.x, ${f(CASE.n)});
  float Z = pow(q.z, ${f(CASE.n)});
  float Y = pow(q.y, ${f(CASE.m)});
  float e = pow(X + Z, ${f(CASE.m / CASE.n)});
  float g = pow(e + Y, ${f(1 / CASE.m)});
  float k = e / (X + Z);
  return vec4(g / (e + Y) * vec3(k * X / q.x, Y / q.y, k * Z / q.z) / R * sign(o), g);
}
/** 겉면을 높이 y0의 평면으로 자르고 k만큼 둥글린 모서리.
 *  face = 1이면 겉면, -1이면 안쪽 면. side = 평면이 바라보는 쪽(±1) */
vec3 edgeNormal(vec3 o, vec4 g, float face, float y, float y0, float side, float k) {
  float r = length(o);
  float c = 1.0 - 1.0 / g.w;
  float a = face * r * c;
  float b = side * (y - y0);
  vec3 da = face * (o / r * c + g.xyz * (r / (g.w * g.w)));
  vec3 n = da;
  for (int i = 0; i < 2; i++) {
    float h = max(k - abs(a - b), 0.0) / k;
    float wb = a > b ? 0.5 * h * h : 1.0 - 0.5 * h * h;
    n = da * (1.0 - wb) + vec3(0.0, side * wb, 0.0);
    float d = (max(a, b) + h * h * h * k / 6.0) / dot(n, n);
    a -= d * dot(da, n);
    b -= d * side * n.y;
  }
  return normalize(n);
}
`;

const parts = {
  // 이어버드 바깥판
  plate: /* glsl */ `
  ${flow}
  void main() {
    vec3 V = normalize(cameraPosition - vP);
    vec3 N = facing(normalize(vN), V);
    vec2 p = vL.xy;
    vec2 g = field(p);
    vec2 st = vec2((g.y - uMoon.y) / uFlow.y, g.x);
    vec2 w = fwidth(st) * 1.15;
    vec2 d = stream(p, g.y);
    vec3 nl = normalize(vNL);
    vec3 T = normalize(mat3(modelMatrix) * (vec3(d, 0.0) - nl * dot(nl.xy, d)));
    vec2 m = p - uMoon;
    float r = length(m);
    float rw = fwidth(r);
    float mask = smoothstep(uFlow.x + 0.16, uFlow.x + 0.2, r);
    // 가장자리에서는 선이 링 안쪽으로 스러진다
    mask *= smoothstep(0.03, 0.12, nl.z);
    vec3 c = lacquer(vP, N, V, T, st, w, vec3(uFlow.zw, 0.012), mask, vAO, curveVar(N));
    // 달을 두른 가는 금속선. 화소보다 가늘어져도 면적만큼만 섞이므로 깨지지 않는다
    float x = r - uFlow.x - 0.05;
    float cov = clamp((min(x + 0.5 * rw, 0.075) - max(x - 0.5 * rw, -0.075)) / rw, 0.0, 1.0);
    if (cov > 0.0) {
      float near = 1.0 - smoothstep(0.02, 0.09, rw);
      vec3 out3 = mat3(modelMatrix) * vec3(m / r, 0.0);
      vec3 Nr = normalize(N + (out3 - N * dot(N, out3)) * clamp(x / 0.075, -1.0, 1.0) * 1.3 * near);
      float nv = max(dot(Nr, V), 1e-3);
      vec3 F = METAL + (1.0 - METAL) * pow(1.0 - nv, 5.0);
      c = mix(c, (0.86 * areaSpecIso(vP, Nr, V, mix(0.42, 0.12, near)) + 0.14 * areaSpecIso(vP, N, V, 0.5)) * F, cov);
    }
    finish(c);
  }`,

  // 달: 물결 사이에 뜬 둥근 자개. 터치 센서 자리
  moon: /* glsl */ `
  uniform vec2 uMoon;
  void main() {
    vec3 V = normalize(cameraPosition - vP);
    vec3 N = facing(normalize(vN), V);
    float nv = max(dot(N, V), 1e-3);
    vec3 T = mat3(modelMatrix)[0];
    T = normalize(T - N * dot(N, T));
    float F = fresnel(0.05, nv);
    vec3 c = moon(vP, N, V, T, vL.xy - uMoon, 1.0, vAO) * (1.0 - F);
    finish(c + areaSpecIso(vP, N, V, rough(0.016, curveVar(N))) * F * specOcc(nv, vAO, 0.02));
  }`,

  // 금속 링
  metal: /* glsl */ `
  uniform vec3 uTint;
  uniform float uRough;
  uniform float uGate; // 1이면 케이스와 함께 드러난다
  void main() {
    vec3 V = normalize(cameraPosition - vP);
    vec3 N = facing(normalize(vN), V);
    float nv = max(dot(N, V), 1e-3);
    float a = rough(uRough, curveVar(N));
    vec3 F = uTint + (1.0 - uTint) * pow(1.0 - nv, 5.0);
    vec3 c = (0.86 * mirror(vP, N, V, a) + 0.14 * areaSpecIso(vP, N, V, 0.5)) * F * specOcc(nv, vAO, a);
    finish(c * mix(1.0, reveal(vP), uGate));
  }`,

  // 몸통: 반광 세라믹 + 착용 감지 창 + 충전 단자
  shell: /* glsl */ `
  void main() {
    vec3 V = normalize(cameraPosition - vP);
    vec3 N = facing(normalize(vN), V);
    float nv = max(dot(N, V), 1e-3);
    float ao = vAO;
    float var = curveVar(N);
    vec3 p = vL;
    float back = step(p.z, -2.5);

    vec2 sq = vec2(p.x - 3.3, p.y + 3.9 - 0.25 * (p.x - 3.3));
    float sd = length(vec2(max(abs(sq.x) - 0.95, 0.0), sq.y)) - 0.72;
    float sw = fwidth(sd);
    float glass = (1.0 - smoothstep(-sw, sw, sd)) * back;
    float seam = (1.0 - smoothstep(0.04, 0.04 + sw, abs(sd - 0.05))) * back;

    vec2 q1 = vec2(p.x - 3.3, p.y - 3.1);
    vec2 q2 = vec2(p.x - 5.2, p.y - 0.9);
    vec2 q = dot(q1, q1) < dot(q2, q2) ? q1 : q2;
    float cd = length(q) - 0.6;
    float cw = fwidth(cd);
    float pin = (1.0 - smoothstep(-cw, cw, cd)) * back;
    seam = max(seam, (1.0 - smoothstep(0.06, 0.06 + cw, abs(cd - 0.07))) * back);

    float a = rough(0.15, var);
    vec3 c = 0.007 * areaDiff(vP, N, 0.0) * ao + mirror(vP, N, V, a) * fresnel(0.078, nv) * specOcc(nv, ao, a);
    if (glass > 0.0) {
      vec3 g = 0.45 * c + areaSpecIso(vP, N, V, rough(0.02, var)) * fresnel(0.05, nv);
      c = mix(c, g, glass);
    }
    if (pin > 0.0) {
      // 살짝 오목한 금도금 단자
      vec3 r = mat3(modelMatrix) * vec3(q, 0.0);
      vec3 Np = normalize(N - (r - N * dot(N, r)) * 0.42);
      c = mix(c, areaSpecIso(vP, Np, V, rough(0.16, var)) * vec3(0.66, 0.50, 0.31), pin);
    }
    finish(c * (1.0 - 0.8 * seam));
  }`,

  // 실리콘 팁: 빛이 살짝 스며든다
  tip: /* glsl */ `
  void main() {
    vec3 V = normalize(cameraPosition - vP);
    vec3 N = facing(normalize(gl_FrontFacing ? vN : -vN), V);
    float nv = max(dot(N, V), 1e-3);
    float ao = vAO;
    const vec3 alb = vec3(0.050, 0.048, 0.047);
    vec3 c = alb * areaDiff(vP, N, 0.12) * ao;
    c += areaSpecIso(vP, N, V, 0.24) * fresnel(0.045, nv) * specOcc(nv, ao, 0.24);
    float rim = pow(1.0 - nv, 2.0);
    if (rim > 0.02) c += alb * 0.35 * areaDiff(vP, -N, 0.6) * rim * ao; // 얇은 가장자리의 투과광
    finish(c);
  }`,

  // 노즐 끝 음향 메시
  grill: /* glsl */ `
  void main() {
    vec3 V = normalize(cameraPosition - vP);
    vec3 N = facing(normalize(vN), V);
    vec2 p = vL.xy / 0.34;
    vec2 r = vec2(1.0, 1.7320508);
    vec2 a = mod(p, r) - r * 0.5;
    vec2 b = mod(p - r * 0.5, r) - r * 0.5;
    float d = sqrt(min(dot(a, a), dot(b, b)));
    float w = max(fwidth(p.x), fwidth(p.y));
    float hole = mix(1.0 - smoothstep(0.30 - w, 0.30 + w, d), 0.33, smoothstep(0.4, 1.2, w));
    vec3 c = areaSpecIso(vP, N, V, 0.3) * 0.30 + areaDiff(vP, N, 0.3) * 0.07;
    finish(c * vec3(1.0, 0.97, 0.93) * (1.0 - 0.9 * hole) * vAO);
  }`,

  // 케이스 아래쪽
  base: /* glsl */ `
  ${pebble}
  uniform vec4 uBall[2];
  uniform float uLed;
  uniform sampler2D uLogo;
  void main() {
    vec3 p = vL;
    vec3 o = p - vec3(0.0, ${f(CASE.yc)}, 0.0);
    vec4 pb = pebble(o, 0.0);
    float g = pb.w;
    vec3 en = p.y > 7.0 ? edgeNormal(o, pb, 1.0, p.y, ${f(CASE.split - 0.07)}, 1.0, 1.1) : edgeNormal(o, pb, 1.0, p.y, 0.0, -1.0, 1.0);
    vec3 nl = normalize(mix(normalize(vNL), en, smoothstep(0.945, 0.958, g)));
    vec3 V = normalize(cameraPosition - vP);
    vec3 N = facing(normalize(mat3(modelMatrix) * nl), V);
    float nv = max(dot(N, V), 1e-3);
    float var = curveVar(N);
    float gw = fwidth(g);
    float yw = fwidth(p.y);
    vec2 luv = vec2(p.x / 13.0 + 0.5, 0.5 - (p.z - 16.1) / 3.25);
    float logo = texture(uLogo, luv).r;
    float rv = reveal(vP);
    if (rv <= 0.0) { finish(vec3(0.0)); return; }

    float ao = vAO;
    // 이어버드가 드리우는 그늘
    for (int i = 0; i < 2; i++) {
      vec3 d = uBall[i].xyz - vP;
      float d2 = dot(d, d);
      ao *= 1.0 - clamp(dot(N, d) / sqrt(d2), 0.0, 1.0) * clamp(uBall[i].w * uBall[i].w / d2, 0.0, 1.0) * 0.9;
    }
    float outer = smoothstep(0.985, 0.992, g);
    vec3 c = vec3(0.0);
    if (outer < 1.0) // 안쪽: 무광 먹색
      c = 0.016 * areaDiff(vP, N, 0.0) * ao + areaSpecIso(vP, N, V, 0.34) * fresnel(0.04, nv) * 0.6 * specOcc(nv, ao, 0.34);
    if (outer > 0.0) { // 바깥: 깊은 옻칠
      vec3 lac = 0.010 * areaSpecIso(vP, N, V, 0.6) * ao + mirror(vP, N, V, rough(0.02, var)) * fresnel(0.05, nv) * specOcc(nv, ao, 0.02);
      c = mix(c, lac * smoothstep(0.4, 3.2, p.y), outer); // 바닥과 맞닿는 아래쪽은 그늘진다
    }
    // 분할선 아래의 금속 띠, 윗면 가장자리의 상감선, 이름
    float by = ${f(CASE.split - 1.55)} - p.y;
    float inlay = smoothstep(-yw, yw, by) * (1.0 - smoothstep(0.42 - yw, 0.42 + yw, by)) * outer;
    float top = step(${f(CASE.split - 0.25)}, p.y) * smoothstep(0.9, 1.0, nl.y);
    inlay = max(inlay, (1.0 - smoothstep(0.0035, 0.0035 + gw, abs(g - 0.925))) * top);
    inlay = max(inlay, logo * top * step(abs(luv.x - 0.5), 0.5) * step(abs(luv.y - 0.5), 0.5));
    if (inlay > 0.0) {
      vec3 m = (0.86 * mirror(vP, N, V, rough(0.09, var)) + 0.14 * areaSpecIso(vP, N, V, 0.5)) * specOcc(nv, ao, 0.1);
      c = mix(c, m * vec3(0.40, 0.385, 0.37), inlay);
    }
    // 상태 표시등
    float ld = length(vec2(p.x, p.y - 10.9)) - 0.42;
    float led = (1.0 - smoothstep(-yw, yw, ld)) * step(0.0, p.z) * outer;
    c = mix(c, vec3(1.0, 0.93, 0.84) * uLed, led);
    finish(c * rv);
  }`,

  // 케이스 뚜껑: 플레이트와 같은 그림을 크게 옮겨 놓았다
  lid: /* glsl */ `
  ${flow}
  ${pebble}
  void main() {
    vec3 p = vL;
    vec3 o = p - vec3(0.0, ${f(CASE.yc)}, 0.0);
    vec4 pb = pebble(o, 0.0);
    vec3 nl = pb.w > 0.952
      ? edgeNormal(o, pb, 1.0, p.y, ${f(CASE.split + 0.07)}, -1.0, 1.1)
      : edgeNormal(o, pebble(o, 1.75), -1.0, p.y, ${f(CASE.split + 0.07)}, -1.0, 0.7);
    vec3 V = normalize(cameraPosition - vP);
    vec3 N = facing(normalize(mat3(modelMatrix) * nl), V);
    float nv = max(dot(N, V), 1e-3);
    float var = curveVar(N);
    vec2 q = vec2(vG.x, -vG.y);
    vec2 g = field(q);
    vec2 st = vec2((g.y - uMoon.y) / uFlow.y, g.x);
    vec2 w = fwidth(st) * 1.15;
    vec2 m = q - uMoon;
    float r = length(m);
    float rw = fwidth(r);
    float rv = reveal(vP);
    if (rv <= 0.0) { finish(vec3(0.0)); return; }

    float ao = vAO;
    float outer = smoothstep(0.985, 0.992, pb.w);
    vec3 c = vec3(0.0);
    if (outer < 1.0) // 안쪽: 빛이 은은하게 감도는 먹색
    {
      float ai = 1.0 - 0.55 * smoothstep(-0.2, 5.0, p.y - ${f(CASE.split)}); // 깊어질수록 어둡게
      c = 0.045 * areaDiff(vP, N, 0.2) * ai + areaSpecIso(vP, N, V, 0.36) * fresnel(0.04, nv) * specOcc(nv, ai, 0.36);
    }
    if (outer > 0.0) {
      vec2 d = stream(q, g.y);
      // 로컬 접선: 윗면에서는 x-z 평면, 옆면에서는 곡면을 따라 눕힌다
      vec3 tl = vec3(d.x, 0.0, -d.y);
      vec3 T = normalize(mat3(modelMatrix) * (tl - nl * dot(nl, tl)));
      float a = uFlow.x;
      float mask = smoothstep(a + 0.12, a + 0.2, r) * smoothstep(${f(CASE.split + 0.75)}, ${f(CASE.split + 0.95)}, p.y);
      vec3 lac = lacquer(vP, N, V, T, st, w, vec3(uFlow.zw, 0.02), mask, ao, var);
      float disc = 1.0 - smoothstep(a - 0.22 - rw, a - 0.22 + rw, r);
      if (disc > 0.0) lac += moon(vP, N, V, T, m, 0.55, ao) * (1.0 - fresnel(0.045, nv)) * disc;
      c = mix(c, lac, outer);
    }
    finish(c * rv);
  }`,
};

export const fragment = (part) => common + parts[part];

/* ── 바닥과 배경 ── */

/** 스튜디오 뒷벽에 번지는 빛. uv = 화면 좌표(0~1) */
const wall = /* glsl */ `
uniform vec4 uPool;      // 중심(xy), 반지름(z), 세기(w)
uniform vec3 uPoolColor;
vec3 wall(vec2 uv) {
  vec2 d = (uv - uPool.xy) * vec2(16.0 / 9.0, 1.0) / uPool.z;
  return uPoolColor * uPool.w * exp(-dot(d, d) * 1.6) + vec3(0.00045, 0.00045, 0.0005);
}
`;

export const floorFragment = common + wall + /* glsl */ `
uniform vec2 uScreen;    // 그리는 화면의 크기(px)
uniform sampler2D uMirror;
uniform float uMirrorMix;
uniform mat4 uMirrorVP;
uniform vec4 uBall[2];

/** 반사 방향을 케이스가 얼마나 가리는가 (타원체 근사) */
float blocked(vec3 P, vec3 R) {
  const vec3 s = vec3(31.0, 13.6, 23.0);
  vec3 o = (P - vec3(0.0, 13.0, 0.0)) / s;
  vec3 d = R / s;
  float t = max(-dot(o, d) / dot(d, d), 0.0);
  return (1.0 - smoothstep(0.80, 1.12, length(o + d * t))) * uGround.w;
}

void main() {
  const vec3 N = vec3(0.0, 1.0, 0.0);
  vec3 V = normalize(cameraPosition - vP);
  float nv = max(V.y, 1e-3);
  vec2 p = vec2(vP.x, -vP.z);
  vec3 g = groundField(p);
  vec2 st = vec2(g.y / uGround.x, g.x); // 케이스에 부딪히는 유선은 선과 선 사이로 둔다

  // 유선의 접선은 유선 좌표의 기울기에 수직
  vec2 px = vec2(dFdx(p.x), dFdy(p.x));
  vec2 py = vec2(dFdx(p.y), dFdy(p.y));
  vec2 gs = vec2(dFdx(g.y), dFdy(g.y));
  vec2 w = fwidth(st) * 1.15;
  float rv = reveal(vP);
  // 멀어질수록 뒷벽과 하나가 된다 (이음매 없는 호리존)
  float far = smoothstep(240.0, 560.0, length(p));
  vec3 back = wall(gl_FragCoord.xy / uScreen);
  if (rv <= 0.0 || far >= 1.0) { finish(back * far); return; }

  float det = px.x * py.y - px.y * py.x;
  vec2 grad = vec2(gs.x * py.y - gs.y * py.x, gs.y * px.x - gs.x * px.y) * sign(det);
  vec2 t2 = normalize(vec2(grad.y, -grad.x) + vec2(1e-9, 0.0));
  vec3 T = vec3(t2.x, 0.0, -t2.y);
  vec3 B = cross(N, T);

  // 거울상
  vec4 mc = uMirrorVP * vec4(vP, 1.0);
  vec2 uv = mc.xy / mc.w * 0.5 + 0.5;
  vec4 m = vec4(0.0);
  if (uMirrorMix > 0.0)
    for (int i = 0; i < 4; i++)
      m += textureLod(uMirror, uv + (vec2(i & 1, i >> 1) - 0.5) * vec2(0.0016, 0.0028), 0.8) * 0.25 * uMirrorMix;

  float F = fresnel(0.045, nv);
  vec3 c = (areaSpecIso(vP, N, V, 0.03) * uGroundLit.w * (1.0 - m.a) + m.rgb) * F;

  Strand q = strand(N, T, B, st.x, st.y, w.x, w.y, uGround.y, uGround.z, 0.05);
  float cov = q.cov * groundMask(p, g.z);
  if (cov > 1e-3) {
    float ao = mix(1.0, smoothstep(0.25, 1.45, g.z), 0.85 * uGround.w);
    for (int i = 0; i < 2; i++) {
      vec3 d = uBall[i].xyz - vP;
      float d2 = dot(d, d);
      ao *= 1.0 - clamp(d.y / sqrt(d2), 0.0, 1.0) * clamp(uBall[i].w * uBall[i].w / d2, 0.0, 1.0) * 0.8;
    }
    float ph = 0.05 + 0.75 * (1.0 - nv) + 0.3 * (q.h.z - 0.5) * q.nearL + 0.35 * noise(vec2(st.y * 0.03, st.x * 0.12));
    vec3 pearl = nacre(ph) * (0.62 * areaSpec(vP, q.N, V, T, B, q.a) + 0.10 * areaSpec(vP, N, V, T, B, vec2(0.62, 0.75)));
    pearl *= uPearl * uGroundLit.x * (0.86 + 0.28 * q.h.x * q.nearL) * (1.0 - 0.94 * blocked(vP, reflect(-V, N))) * ao;
    c += pearl * cov * (1.0 - F);
  }
  finish(mix(c * rv, back, far));
}
`;

export const backdropVertex = /* glsl */ `
out vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }
`;

export const backdropFragment = /* glsl */ `
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform float uReflect;
${wall}
void main() {
  vec3 c = wall(vUv);
  outColor = uReflect > 0.5 ? vec4(c, 0.0) : vec4(c / (1.0 + max(c.r, max(c.g, c.b))), 4000.0);
}
`;
