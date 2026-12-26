// 이미지 파이프라인
// scene(HDR, MSAA, depth) → 구름 레이마치 → 갓레이(마스크+방사 블러) → 합성(하늘/별/안개/구름/CoC)
// → DOF(반해상도 gather) → 블룸(다운/업 체인) → 최종(플레어, 노출, ACES, 비네팅, 그레인, 디졸브)
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

export const SKY_GLSL = /* glsl */`
uniform vec3 uSunDir; uniform vec3 uZenith; uniform vec3 uHorSun; uniform vec3 uHorAnti; uniform vec3 uGlow; uniform vec3 uSunDisc;
vec3 skyColor(vec3 d, float disc){
  float y = d.y;
  vec2 hz = normalize(d.xz + vec2(1e-5)); vec2 sz = normalize(uSunDir.xz + vec2(1e-5));
  float az = dot(hz, sz) * 0.5 + 0.5;
  vec3 hor = mix(uHorAnti, uHorSun, az * az * az);
  float h = max(y, 0.0);
  vec3 col = mix(hor, uZenith, 1.0 - exp(-h * 3.2));
  col = mix(col, hor * 0.75, smoothstep(0.0, -0.25, y));
  float cs = dot(d, uSunDir);
  col += uGlow * (0.22 * pow(max(cs, 0.0), 5.0) + 0.55 * pow(max(cs, 0.0), 40.0) + 0.8 * pow(max(cs, 0.0), 600.0));
  col += uGlow * 0.35 * exp(-abs(y) * 9.0) * pow(az, 5.0);
  if (disc > 0.0) {
    float ang = acos(clamp(cs, -1.0, 1.0));
    col += uSunDisc * (1.0 - smoothstep(0.0062, 0.0075, ang)) * disc;
  }
  return col;
}
`;

const VERT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const RECON_GLSL = /* glsl */`
uniform mat4 uInvProj; uniform mat4 uCamWorld; uniform vec3 uCamPos;
vec3 viewRay(vec2 uv){ vec4 v = uInvProj * vec4(uv * 2.0 - 1.0, 1.0, 1.0); v.xyz /= v.w; return normalize((uCamWorld * vec4(normalize(v.xyz), 0.0)).xyz); }
float depthToDist(vec2 uv, float d){ vec4 v = uInvProj * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); v.xyz /= v.w; return length(v.xyz); }
// 지수 높이 안개 (적분형)
uniform float uFogDen; uniform float uFogH; uniform float uFogY0;
float fogAmount(vec3 ro, vec3 rd, float dist){
  float a = uFogDen * exp(-(ro.y - uFogY0) / uFogH);
  float k = rd.y / uFogH;
  float f = abs(k) < 1e-4 ? a * dist : a * (1.0 - exp(-dist * k)) / k;
  return 1.0 - exp(-max(f, 0.0));
}
`;

const NOISE_GLSL = /* glsl */`
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec3 h33(vec3 p3){ p3 = fract(p3*vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yxz+33.33); return fract((p3.xxy+p3.yxx)*p3.zyx); }
float ign(vec2 px){ return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715)))); }
`;

// ---------------- 구름 레이마치 ----------------
const CLOUD_FRAG = /* glsl */`
precision highp float; precision highp sampler3D;
varying vec2 vUv;
uniform sampler2D tDepth; uniform sampler3D tNoise;
uniform vec2 uRes; uniform float uFrame; uniform float uTau;
uniform vec3 uSunRad; uniform vec3 uAmbTop; uniform vec3 uAmbBot; uniform vec3 uGlowRad;
uniform float uSunEl; uniform float uRidgeH; uniform float uRidgeZ;
uniform vec4 uPush;   // xz 중심, z=링 반경, w=세기
uniform vec4 uVortex; // x,z 중심, z=회전 세기, w=상승
uniform vec4 uShock;  // x,z 중심, z=링 반경, w=진폭
uniform float uMist; uniform float uDensity; uniform int uSteps;
uniform float uDebug;
${RECON_GLSL}
${SKY_GLSL}
${NOISE_GLSL}
const float YB = -42.0; const float YT = 5.0;

vec3 warp(vec3 p, out float topOff){
  topOff = 0.0;
  // 소용돌이 (숏 5)
  vec2 d = p.xz - uVortex.xy; float r2 = dot(d, d);
  float fall = exp(-r2 / 260.0);
  float a = uVortex.z * fall * (1.0 + 0.4 * smoothstep(-20.0, 5.0, p.y));
  float ca = cos(a), sa = sin(a);
  p.xz = uVortex.xy + vec2(ca * d.x - sa * d.y, sa * d.x + ca * d.y);
  topOff += uVortex.w * exp(-r2 / 90.0);
  // 날개 바람 — 구름을 바깥으로 밀어냄 (숏 4)
  vec2 e = p.xz - uPush.xy; float re = length(e) + 1e-3;
  float ring = exp(-pow((re - uPush.z) / (3.0 + uPush.z * 0.25), 2.0));
  float inside = 1.0 - smoothstep(uPush.z * 0.6, uPush.z + 0.01, re);
  p.xz -= e / re * uPush.w * (ring * 2.5 + inside * uPush.z * 0.4);
  topOff += uPush.w * (ring * 1.6 - inside * 2.2);
  // 충격파 링 (18.5초)
  vec2 f = p.xz - uShock.xy; float rf = length(f);
  topOff += uShock.w * (exp(-pow((rf - uShock.z) / 5.0, 2.0)) * 1.6 - exp(-pow((rf - uShock.z + 7.0) / 5.0, 2.0)) * 0.9);
  return p;
}

float gGap; // 구름 상단 위 수직 여유 (빈 공간 건너뛰기용)
float density(vec3 p, bool detail){
  float topOff;
  vec3 q = warp(p, topOff);
  vec3 w = q + vec3(uTau * 0.9, 0.0, uTau * 0.3);
  float n1 = texture(tNoise, w * vec3(1.0/210.0, 1.0/120.0, 1.0/210.0)).r;
  float n2 = texture(tNoise, w * (1.0/70.0) + 0.37).r;
  float top = -5.5 + (n1 - 0.45) * 11.0 + (n2 - 0.5) * 5.0 + topOff;
  float dd = top - p.y;
  gGap = -dd - 0.6;
  float dens = smoothstep(-0.6, 4.0, dd);
  // 봉우리를 감싼 옅은 안개띠
  float rp = length(q.xz);
  float mist = exp(-pow((rp - 9.0) / 4.0, 2.0)) * exp(-pow((p.y + 3.2) / 1.1, 2.0)) * uMist * smoothstep(0.45, 0.8, n2 + 0.12);
  dens = max(dens, mist * 0.55);
  if (detail && dens > 0.0) {
    float dn = texture(tNoise, w * (1.0/16.0) + vec3(0.0, uTau * 0.015, 0.0)).g;
    float er = dn * 0.62 * (1.0 - 0.55 * smoothstep(0.0, 1.0, dens));
    dens = clamp((dens - er) / (1.0 - er + 1e-3), 0.0, 1.0);
  }
  return dens * uDensity;
}

float hg(float c, float g){ float g2 = g*g; return (1.0 - g2) / pow(1.0 + g2 - 2.0*g*c, 1.5); }

float sunVis(vec3 p){
  float el = degrees(atan(uRidgeH - p.y, max(4.0, p.z - uRidgeZ)));
  return smoothstep(-0.8, 1.2, uSunEl - el);
}

void main(){
  vec3 rd = viewRay(vUv);
  vec3 ro = uCamPos;
  float dRaw = texture(tDepth, vUv).x;
  float sceneDist = dRaw >= 0.999999 ? 1e5 : depthToDist(vUv, dRaw);
  // 슬랩 교차
  float t0, t1;
  if (abs(rd.y) < 1e-5) { t0 = 0.0; t1 = 1e5; }
  else { float ta = (YB - ro.y) / rd.y, tb = (YT - ro.y) / rd.y; t0 = max(0.0, min(ta, tb)); t1 = max(ta, tb); }
  t1 = min(t1, min(sceneDist, 1400.0));
  vec3 S = vec3(0.0); float T = 1.0; float dAcc = 0.0;
  if (t1 > t0) {
    float cs = dot(rd, uSunDir);
    float phase = mix(hg(cs, 0.6), hg(cs, -0.2), 0.35) ;
    float jit = ign(gl_FragCoord.xy + mod(uFrame, 16.0) * vec2(5.588238, 3.1));
    float t = t0;
    float dt = 0.25 + t * 0.016;
    t += dt * jit;
    for (int i = 0; i < 160; i++) {
      if (i >= uSteps || t >= t1 || T < 0.015) break;
      dt = 0.25 + t * 0.016;
      vec3 p = ro + rd * t;
      float den = density(p, true);
      float stepLen = dt;
      if (den <= 0.002) {
        // 빈 공간: 구름 상단까지의 수직 여유로 크게 건너뜀 (봉우리 안개띠 근처 제외)
        float rp = length(p.xz);
        bool mistZone = rp > 2.0 && rp < 17.0 && p.y > -6.5 && p.y < -0.5 && uMist > 0.01;
        if (gGap > 0.0 && !mistZone) stepLen = max(dt, min(gGap * 0.7 / max(-rd.y, 0.05), max(30.0, t * 0.12))) * (0.7 + 0.6 * fract(jit + float(i) * 0.618034));
      }
      stepLen = min(stepLen, t1 - t + 0.001);
      if (den > 0.002) {
        // 해 방향 3탭 광학 깊이
        float od = 0.0;
        od += density(p + uSunDir * 0.8, false) * 0.8;
        od += density(p + uSunDir * 2.4, false) * 1.6;
        od += density(p + uSunDir * 6.0, false) * 3.6;
        float beer = exp(-od * 0.9);
        float powder = 1.0 - exp(-den * 4.0);
        vec3 Ls = (uSunRad * sunVis(p) + uGlowRad) * phase * beer * mix(0.55, 1.0, powder);
        float hf = clamp((p.y + 12.0) / 14.0, 0.0, 1.0);
        vec3 La = mix(uAmbBot, uAmbTop, hf);
        float sig = den * 1.1;
        float tr = exp(-sig * stepLen);
        vec3 Sc = (Ls + La);
        S += T * Sc * (1.0 - tr);
        dAcc += T * (1.0 - tr) * t;
        T *= tr;
      }
      t += stepLen;
    }
  }
  float a = 1.0 - T;
  float dMean = a > 1e-3 ? dAcc / a : 0.0;
  // 대기 원근: 구름 앞 안개
  float fa = fogAmount(ro, rd, dMean);
  vec3 fogCol = skyColor(normalize(vec3(rd.x, max(rd.y, 0.02), rd.z)), 0.0);
  S = S * (1.0 - fa) + fogCol * a * fa;
  gl_FragColor = vec4(S, T);
}
`;

// ---------------- 갓레이 마스크 / 방사 블러 ----------------
const RAYMASK_FRAG = /* glsl */`
varying vec2 vUv; uniform sampler2D tDepth; uniform sampler2D tCloud;
${RECON_GLSL}
uniform vec3 uSunDir; uniform vec3 uSunCol;
void main(){
  float d = texture(tDepth, vUv).x;
  float sky = step(0.999999, d);
  float T = texture(tCloud, vUv).a;
  vec3 rd = viewRay(vUv);
  float cs = max(dot(rd, uSunDir), 0.0);
  float m = sky * T * (pow(cs, 300.0) * 6.0 + pow(cs, 30.0) * 0.6);
  gl_FragColor = vec4(uSunCol * m, m);
}`;
const RAYBLUR_FRAG = /* glsl */`
varying vec2 vUv; uniform sampler2D tMask; uniform vec2 uSunUv; uniform float uDecay; uniform float uLen;
${NOISE_GLSL}
void main(){
  vec2 delta = (vUv - uSunUv) * uLen / 64.0;
  vec2 uv = vUv;
  float j = ign(gl_FragCoord.xy);
  uv -= delta * j;
  vec3 acc = vec3(0.0); float w = 1.0, tw = 0.0;
  for (int i = 0; i < 64; i++) { acc += texture(tMask, uv).rgb * w; tw += w; w *= uDecay; uv -= delta; }
  gl_FragColor = vec4(acc / tw * 6.0, 1.0);
}`;

// ---------------- 합성 ----------------
const COMPOSITE_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene; uniform sampler2D tDepth; uniform sampler2D tCloud; uniform sampler2D tRays;
uniform float uRays; uniform float uStarT; uniform float uStarK; uniform float uPixAng;
uniform float uFocal; uniform float uFNum; uniform float uFocus; uniform float uMaxCoC; uniform float uResX; uniform float uCocScale;
uniform float uDebug; uniform float uTime; uniform vec2 uRes;
${RECON_GLSL}
${SKY_GLSL}
${NOISE_GLSL}
vec3 stars(vec3 d){
  vec3 p = d * 150.0; vec3 c = floor(p); vec3 f = fract(p);
  vec3 h = h33(c);
  if (h.x < 0.82) return vec3(0.0);
  vec3 o = 0.25 + 0.5 * h33(c + 11.3);
  float dist = length(f - o) / 150.0;          // 라디안
  float sig = max(uPixAng * 0.9, 0.00035);
  float core = exp(-dist * dist / (sig * sig));
  float mag = pow(h.y, 7.0) * 9.0 + 0.25;
  float vanish = 0.4 + h.z * 7.4;              // 별마다 사라지는 시각 (0.4~7.8초)
  float vis = 1.0 - smoothstep(vanish - 0.5, vanish + 0.5, uStarT);
  float tw = 0.85 + 0.15 * sin(uTime * (3.0 + h.z * 5.0) + h.y * 40.0);
  vec3 tint = mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.88, 0.75), h33(c + 5.0).x);
  return tint * core * mag * vis * tw * smoothstep(0.0, 0.12, d.y);
}
void main(){
  vec3 rd = viewRay(vUv);
  float dRaw = texture(tDepth, vUv).x;
  // 구름 디노이즈: 깊이 인지 5탭 (지터 점묘 노이즈 완화, 실루엣 경계 누출 방지)
  vec4 cl = texture(tCloud, vUv);
  {
    vec2 px = 1.0 / uRes;
    float dc = dRaw;
    vec4 acc = cl; float wsum = 1.0;
    for (int k = 0; k < 4; k++) {
      vec2 o = vec2((k == 0 || k == 2) ? -1.0 : 1.0, (k < 2) ? -1.0 : 1.0) * px * 1.25;
      float dk = texture(tDepth, vUv + o).x;
      float w = abs(dk - dc) < 0.00002 + 0.002 * (1.0 - dc) ? 1.0 : 0.0;
      if (dc >= 0.999999 || dk >= 0.999999) w = (dc >= 0.999999 && dk >= 0.999999) ? 1.0 : 0.0;
      acc += texture(tCloud, vUv + o) * w; wsum += w;
    }
    cl = acc / wsum;
  }
  vec3 col; float dist;
  if (dRaw < 0.999999) {
    dist = depthToDist(vUv, dRaw);
    col = texture(tScene, vUv).rgb;
    float fa = fogAmount(uCamPos, rd, dist);
    vec3 fogCol = skyColor(normalize(vec3(rd.x, max(rd.y, 0.03), rd.z)), 0.0);
    col = mix(col, fogCol, fa);
  } else {
    dist = 1e4;
    col = skyColor(rd, 1.0) + stars(rd) * uStarK;
  }
  col = col * cl.a + cl.rgb;
  col += texture(tRays, vUv).rgb * uRays;
  // 구름 깊이 근사 (CoC 용): 구름 상단 평면 교차
  if (cl.a < 0.6 && uCamPos.y > -4.0 && rd.y < -0.001) { float tc = (-4.0 - uCamPos.y) / rd.y; dist = min(dist, tc); }
  // 얇은 렌즈 CoC (픽셀, 부호: 음수 = 초점 앞)
  float f = uFocal * 0.001; float A = f / uFNum;
  float coc = A * f * (dist - uFocus) / (dist * max(uFocus - f, 1e-3));
  float cocPx = clamp(coc / 0.036 * uResX * uCocScale, -uMaxCoC, uMaxCoC);
  if (uDebug == 2.0) col = vec3(cl.rgb + (1.0 - cl.a) * 0.0);
  if (uDebug == 3.0) col = vec3(1.0 - exp(-dist * 0.01));
  if (uDebug == 4.0) col = vec3(max(cocPx, 0.0), max(-cocPx, 0.0), 0.0) / 8.0;
  if (uDebug == 5.0) col = texture(tRays, vUv).rgb * 4.0;
  gl_FragColor = vec4(col, cocPx);
}`;

// ---------------- DOF (반해상도, 골든앵글 gather) ----------------
const DOF_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv; uniform sampler2D tHDR; uniform vec2 uTexel; uniform float uMaxBlur;
const float GOLDEN = 2.39996323;
void main(){
  vec4 c0 = texture(tHDR, vUv);
  float cs = abs(c0.a) * 0.5;               // 반해상도 픽셀 단위
  vec3 col = c0.rgb; float tot = 1.0; float cov = cs;
  float radScale = max(0.6, uMaxBlur / 9.0);
  float radius = radScale;
  float ang = 0.0;
  for (int i = 0; i < 160; i++) {
    if (radius >= uMaxBlur) break;
    vec2 tc = vUv + vec2(cos(ang), sin(ang)) * uTexel * radius;
    vec4 s = texture(tHDR, tc);
    float ss = abs(s.a) * 0.5;
    if (s.a > c0.a) ss = min(ss, cs * 2.0);   // 뒤쪽 샘플은 중심 크기로 제한 (전경 번짐만 허용)
    float m = smoothstep(radius - 0.5, radius + 0.5, ss);
    col += mix(col / tot, s.rgb, m);
    cov += m * ss;
    tot += 1.0;
    radius += radScale / radius;
    ang += GOLDEN;
  }
  gl_FragColor = vec4(col / tot, max(cs, cov / tot * 1.6) * 2.0);
}`;

// ---------------- 블룸 ----------------
const BLOOM_PRE = /* glsl */`
varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThresh; uniform float uExposure;
void main(){
  vec3 c = vec3(0.0);
  c += texture(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb; c += texture(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  c += texture(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb; c += texture(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  c *= 0.25 * uExposure;
  c = min(c, vec3(40.0));
  float l = max(c.r, max(c.g, c.b));
  float knee = uThresh * 0.5;
  float soft = clamp(l - uThresh + knee, 0.0, 2.0 * knee); soft = soft * soft / (4.0 * knee + 1e-4);
  float w = max(soft, l - uThresh) / max(l, 1e-4);
  gl_FragColor = vec4(c * w, 1.0);
}`;
const BLOOM_DOWN = /* glsl */`
varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel;
void main(){
  vec3 c = texture(tSrc, vUv).rgb * 4.0;
  c += texture(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb; c += texture(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  c += texture(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb; c += texture(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(c / 8.0, 1.0);
}`;
const BLOOM_UP = /* glsl */`
varying vec2 vUv; uniform sampler2D tSrc; uniform sampler2D tBase; uniform vec2 uTexel;
void main(){
  vec3 c = vec3(0.0);
  c += texture(tSrc, vUv + uTexel * vec2(-1.0, 0.0)).rgb * 2.0; c += texture(tSrc, vUv + uTexel * vec2(1.0, 0.0)).rgb * 2.0;
  c += texture(tSrc, vUv + uTexel * vec2(0.0, -1.0)).rgb * 2.0; c += texture(tSrc, vUv + uTexel * vec2(0.0, 1.0)).rgb * 2.0;
  c += texture(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb; c += texture(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  c += texture(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb; c += texture(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(c / 12.0 + texture(tBase, vUv).rgb, 1.0);
}`;

// ---------------- 최종 ----------------
const FINAL_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D tHDR; uniform sampler2D tDOF; uniform sampler2D tBloom; uniform sampler2D tMask; uniform sampler2D tMix;
uniform float uExposure; uniform float uBloom; uniform float uVig; uniform float uGrain; uniform float uFrame; uniform float uMix;
uniform vec2 uSunUv; uniform float uSunFacing; uniform float uFlare; uniform vec3 uFlareCol; uniform float uAspect; uniform float uNoPost; uniform float uDebug;
${NOISE_GLSL}
vec3 RRTAndODTFit(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
vec3 ACESFilmic(vec3 color){
  const mat3 ACESInputMat = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
  const mat3 ACESOutputMat = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
  color = ACESInputMat * (color / 0.6);
  color = RRTAndODTFit(color);
  color = ACESOutputMat * color;
  return clamp(color, 0.0, 1.0);
}
vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
float disc(vec2 p, vec2 c, float r, float soft){ return 1.0 - smoothstep(r * (1.0 - soft), r, length((p - c) * vec2(uAspect, 1.0))); }
void main(){
  vec4 h = texture(tHDR, vUv);
  vec3 col = h.rgb;
  if (uNoPost < 0.5) {
    vec4 b = texture(tDOF, vUv);
    float w = smoothstep(0.6, 2.0, max(abs(h.a), b.a));
    col = mix(col, b.rgb, w);
    col += texture(tBloom, vUv).rgb * uBloom / max(uExposure, 1e-3);
    // 약한 렌즈 플레어: 해 → 화면 중심 축 위 고스트
    if (uFlare > 0.0 && uSunFacing > 0.0) {
      float vis = 0.0;
      for (int i = 0; i < 5; i++) { vec2 o = vec2(float(i % 3) - 1.0, float(i / 3) - 0.5) * 0.004; vis += texture(tMask, uSunUv + o).a; }
      vis = clamp(vis * 0.6, 0.0, 1.0) * uSunFacing;
      vec2 axis = vec2(0.5) - uSunUv;
      vec3 fl = vec3(0.0);
      fl += vec3(1.0, 0.7, 0.4) * disc(vUv, uSunUv + axis * 0.55, 0.035, 0.7) * 0.5;
      fl += vec3(0.5, 0.8, 1.0) * disc(vUv, uSunUv + axis * 1.25, 0.07, 0.5) * 0.25;
      fl += vec3(1.0, 0.5, 0.25) * disc(vUv, uSunUv + axis * 1.6, 0.12, 0.85) * 0.18;
      fl += vec3(0.6, 1.0, 0.7) * disc(vUv, uSunUv + axis * 2.1, 0.03, 0.4) * 0.3;
      float ringR = length((vUv - (uSunUv + axis * 1.9)) * vec2(uAspect, 1.0));
      fl += vec3(1.0, 0.75, 0.5) * exp(-pow((ringR - 0.22) / 0.012, 2.0)) * 0.12;
      // 수평 스트릭 (아주 약하게)
      vec2 dp = (vUv - uSunUv) * vec2(uAspect, 1.0);
      fl += vec3(1.0, 0.8, 0.6) * exp(-abs(dp.y) * 220.0) * exp(-abs(dp.x) * 3.0) * 0.35;
      col += fl * uFlareCol * vis * uFlare;
    }
  }
  col *= uExposure;
  if (uNoPost < 0.5) {
    vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0);
    float v = 1.0 - smoothstep(0.35, 1.15, length(q));
    col *= mix(1.0, v, uVig);
  }
  col = ACESFilmic(col);
  col = toSRGB(col);
  if (uNoPost < 0.5) {
    float g = h12(gl_FragCoord.xy + fract(uFrame * 0.6180339) * 913.0) + h12(gl_FragCoord.xy * 1.37 + fract(uFrame * 0.381966) * 571.0) - 1.0;
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col += g * uGrain * (1.0 - 0.6 * lum);
  }
  col += (ign(gl_FragCoord.xy) - 0.5) / 255.0;
  if (uMix > 0.0) col = mix(col, texture(tMix, vUv).rgb, uMix);
  gl_FragColor = vec4(col, 1.0);
}`;

function mat(frag, uniforms, glsl3 = false) {
  return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, glslVersion: glsl3 ? THREE.GLSL3 : null });
}
const rt = (w, h, opts = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...opts });

export class Pipeline {
  constructor(renderer, noiseTex, { cloudScale = 1.0, msaa = 4 } = {}) {
    this.r = renderer;
    this.cloudScale = cloudScale;
    this.msaa = msaa;
    this.sky = {
      uSunDir: { value: new THREE.Vector3(0, 0.1, -1).normalize() },
      uZenith: { value: new THREE.Color() }, uHorSun: { value: new THREE.Color() }, uHorAnti: { value: new THREE.Color() },
      uGlow: { value: new THREE.Color() }, uSunDisc: { value: new THREE.Color() },
    };
    this.recon = {
      uInvProj: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() }, uCamPos: { value: new THREE.Vector3() },
      uFogDen: { value: 0.01 }, uFogH: { value: 18 }, uFogY0: { value: -5 },
    };
    const S = this.sky, R = this.recon;
    this.cloudMat = mat(CLOUD_FRAG, {
      ...S, ...R, tDepth: { value: null }, tNoise: { value: noiseTex }, uRes: { value: new THREE.Vector2() }, uFrame: { value: 0 }, uTau: { value: 0 },
      uSunRad: { value: new THREE.Color() }, uAmbTop: { value: new THREE.Color() }, uAmbBot: { value: new THREE.Color() }, uGlowRad: { value: new THREE.Color() },
      uSunEl: { value: 0 }, uRidgeH: { value: 50 }, uRidgeZ: { value: -165 },
      uPush: { value: new THREE.Vector4() }, uVortex: { value: new THREE.Vector4() }, uShock: { value: new THREE.Vector4() },
      uMist: { value: 1 }, uDensity: { value: 1.0 }, uSteps: { value: 64 }, uDebug: { value: 0 },
    });
    this.maskMat = mat(RAYMASK_FRAG, { ...R, tDepth: { value: null }, tCloud: { value: null }, uSunDir: S.uSunDir, uSunCol: { value: new THREE.Color() } });
    this.blurMat = mat(RAYBLUR_FRAG, { tMask: { value: null }, uSunUv: { value: new THREE.Vector2() }, uDecay: { value: 0.965 }, uLen: { value: 0.9 } });
    this.compMat = mat(COMPOSITE_FRAG, {
      ...S, ...R, tScene: { value: null }, tDepth: { value: null }, tCloud: { value: null }, tRays: { value: null },
      uRays: { value: 0 }, uStarT: { value: 0 }, uStarK: { value: 1 }, uPixAng: { value: 0.0007 },
      uFocal: { value: 24 }, uFNum: { value: 8 }, uCocScale: { value: 1 }, uFocus: { value: 50 }, uMaxCoC: { value: 20 }, uResX: { value: 1920 }, uDebug: { value: 0 }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1920, 1080) },
    });
    this.dofMat = mat(DOF_FRAG, { tHDR: { value: null }, uTexel: { value: new THREE.Vector2() }, uMaxBlur: { value: 8 } });
    this.preMat = mat(BLOOM_PRE, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThresh: { value: 1.6 }, uExposure: { value: 1 } });
    this.downMat = mat(BLOOM_DOWN, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });
    this.upMat = mat(BLOOM_UP, { tSrc: { value: null }, tBase: { value: null }, uTexel: { value: new THREE.Vector2() } });
    this.finalMat = mat(FINAL_FRAG, {
      tHDR: { value: null }, tDOF: { value: null }, tBloom: { value: null }, tMask: { value: null }, tMix: { value: null },
      uExposure: { value: 1 }, uBloom: { value: 0.05 }, uVig: { value: 0.35 }, uGrain: { value: 0.012 }, uFrame: { value: 0 }, uMix: { value: 0 },
      uSunUv: { value: new THREE.Vector2() }, uSunFacing: { value: 0 }, uFlare: { value: 0 }, uFlareCol: { value: new THREE.Color(1, 0.8, 0.6) }, uAspect: { value: 16 / 9 },
      uNoPost: { value: 0 }, uDebug: { value: 0 },
    });
    this.quad = new FullScreenQuad(null);
    this.frame = 0;
  }

  setSize(w, h) {
    this.w = w; this.h = h;
    const dispose = (x) => x && x.dispose();
    [this.rtScene, this.rtCloud, this.rtMask, this.rtRays, this.rtHDR, this.rtDOF, this.rtOutB, ...(this.bloomRTs || []), ...(this.bloomUp || [])].forEach(dispose);
    this.rtScene = rt(w, h, { depthBuffer: true, samples: this.msaa, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    this.rtScene.depthTexture.minFilter = THREE.NearestFilter; this.rtScene.depthTexture.magFilter = THREE.NearestFilter;
    const cw = Math.max(2, Math.round(w * this.cloudScale)), ch = Math.max(2, Math.round(h * this.cloudScale));
    this.rtCloud = rt(cw, ch);
    this.rtMask = rt(w >> 1, h >> 1);
    this.rtRays = rt(w >> 1, h >> 1);
    this.rtHDR = rt(w, h);
    this.rtDOF = rt(w >> 1, h >> 1);
    this.rtOutB = new THREE.WebGLRenderTarget(w, h, { type: THREE.UnsignedByteType, depthBuffer: false });
    this.bloomRTs = []; this.bloomUp = [];
    let bw = w >> 1, bh = h >> 1;
    for (let i = 0; i < 6; i++) { this.bloomRTs.push(rt(Math.max(2, bw), Math.max(2, bh))); this.bloomUp.push(rt(Math.max(2, bw), Math.max(2, bh))); bw >>= 1; bh >>= 1; }
  }

  pass(material, target) { this.quad.material = material; this.r.setRenderTarget(target); this.quad.render(this.r); }

  // st: 상태 객체 (timeline) — 카메라는 이미 갱신되어 있어야 함
  render(scene, camera, st, outTarget, mixTex = null, mixW = 0) {
    const r = this.r, R = this.recon;
    this.frame++;
    camera.updateMatrixWorld();
    R.uInvProj.value.copy(camera.projectionMatrixInverse);
    R.uCamWorld.value.copy(camera.matrixWorld);
    R.uCamPos.value.copy(camera.position);
    R.uFogDen.value = st.fog.den; R.uFogH.value = st.fog.h; R.uFogY0.value = st.fog.y0;

    // 1) 씬
    r.setRenderTarget(this.rtScene);
    r.setClearColor(0x000000, 0);
    r.clear();
    r.render(scene, camera);
    const depth = this.rtScene.depthTexture;

    // 2) 구름
    const C = this.cloudMat.uniforms;
    C.tDepth.value = depth; C.uFrame.value = this.frame; C.uTau.value = st.tau;
    C.uSunRad.value.copy(st.cloud.sunRad); C.uGlowRad.value.copy(st.cloud.glowRad); C.uAmbTop.value.copy(st.cloud.ambTop); C.uAmbBot.value.copy(st.cloud.ambBot);
    C.uSunEl.value = st.sun.elev; C.uRidgeH.value = st.ridgeH; C.uRidgeZ.value = st.ridgeZ;
    C.uPush.value.copy(st.cloud.push); C.uVortex.value.copy(st.cloud.vortex); C.uShock.value.copy(st.cloud.shock);
    C.uMist.value = st.cloud.mist; C.uSteps.value = st.quality.steps;
    this.pass(this.cloudMat, this.rtCloud);

    // 3) 갓레이
    const sunW = _sv.copy(camera.position).addScaledVector(this.sky.uSunDir.value, 1000).project(camera);
    const camFwd = _sv2.set(0, 0, -1).applyQuaternion(camera.quaternion);
    const facing = Math.max(0, camFwd.dot(this.sky.uSunDir.value));
    const sunUv = _sv3.set(sunW.x * 0.5 + 0.5, sunW.y * 0.5 + 0.5);
    this.maskMat.uniforms.tDepth.value = depth; this.maskMat.uniforms.tCloud.value = this.rtCloud.texture;
    this.maskMat.uniforms.uSunCol.value.copy(st.rays.color);
    this.pass(this.maskMat, this.rtMask);
    const rayK = st.rays.k * smoothFacing(facing);
    if (rayK > 0.001) {
      this.blurMat.uniforms.tMask.value = this.rtMask.texture; this.blurMat.uniforms.uSunUv.value.copy(sunUv);
      this.pass(this.blurMat, this.rtRays);
    } else { r.setRenderTarget(this.rtRays); r.setClearColor(0x000000, 1); r.clear(); }

    // 4) 합성
    const P = this.compMat.uniforms;
    P.tScene.value = this.rtScene.texture; P.tDepth.value = depth; P.tCloud.value = this.rtCloud.texture; P.tRays.value = this.rtRays.texture;
    P.uRays.value = rayK; P.uStarT.value = st.stars.t; P.uStarK.value = st.stars.k;
    P.uPixAng.value = THREE.MathUtils.degToRad(camera.fov) / this.h;
    P.uFocal.value = st.cam.focal; P.uFNum.value = st.cam.fnum; P.uCocScale.value = st.cam.cocScale; P.uFocus.value = st.cam.focus; P.uMaxCoC.value = st.cam.maxCoC * this.h / 1080; P.uResX.value = this.w;
    P.uDebug.value = st.debug; P.uTime.value = st.t; P.uRes.value.set(this.w, this.h);
    this.pass(this.compMat, this.rtHDR);

    // 5) DOF
    const D = this.dofMat.uniforms;
    D.tHDR.value = this.rtHDR.texture; D.uTexel.value.set(1 / (this.w >> 1), 1 / (this.h >> 1));
    D.uMaxBlur.value = Math.max(1.0, Math.min(st.cam.maxCoC * this.h / 1080, maxAbsCoC(st)) * 0.5 + 1);
    this.pass(this.dofMat, this.rtDOF);

    // 6) 블룸
    this.preMat.uniforms.tSrc.value = this.rtHDR.texture; this.preMat.uniforms.uTexel.value.set(0.5 / this.w, 0.5 / this.h);
    this.preMat.uniforms.uExposure.value = st.post.exposure; this.preMat.uniforms.uThresh.value = st.post.bloomThresh;
    this.pass(this.preMat, this.bloomRTs[0]);
    for (let i = 1; i < this.bloomRTs.length; i++) {
      const src = this.bloomRTs[i - 1];
      this.downMat.uniforms.tSrc.value = src.texture; this.downMat.uniforms.uTexel.value.set(1 / src.width, 1 / src.height);
      this.pass(this.downMat, this.bloomRTs[i]);
    }
    let up = this.bloomRTs[this.bloomRTs.length - 1];
    for (let i = this.bloomRTs.length - 2; i >= 0; i--) {
      this.upMat.uniforms.tSrc.value = up.texture; this.upMat.uniforms.tBase.value = this.bloomRTs[i].texture;
      this.upMat.uniforms.uTexel.value.set(1 / up.width, 1 / up.height);
      this.pass(this.upMat, this.bloomUp[i]);
      up = this.bloomUp[i];
    }

    // 7) 최종
    const F = this.finalMat.uniforms;
    F.tHDR.value = this.rtHDR.texture; F.tDOF.value = this.rtDOF.texture; F.tBloom.value = up.texture; F.tMask.value = this.rtMask.texture;
    F.tMix.value = mixTex; F.uMix.value = mixTex ? mixW : 0;
    F.uExposure.value = st.post.exposure; F.uBloom.value = st.post.bloom; F.uVig.value = st.post.vignette; F.uGrain.value = st.post.grain;
    F.uFrame.value = this.frame; F.uSunUv.value.copy(sunUv); F.uSunFacing.value = sunW.z < 1 ? smoothFacing(facing) : 0;
    F.uFlare.value = st.post.flare; F.uAspect.value = this.w / this.h; F.uNoPost.value = st.noPost ? 1 : 0;
    F.uFlareCol.value.copy(st.rays.color).multiplyScalar(1 / Math.max(0.2, Math.max(st.rays.color.r, st.rays.color.g, st.rays.color.b)));
    this.pass(this.finalMat, outTarget);
  }
}
const _sv = new THREE.Vector3(), _sv2 = new THREE.Vector3(), _sv3 = new THREE.Vector2();
function smoothFacing(f) { return Math.min(1, Math.max(0, (f - 0.2) / 0.5)); }
function maxAbsCoC(st) {
  // 현재 숏에서 예상되는 최대 CoC — 와이드 숏에서 DOF 샘플 수를 줄이기 위함
  return st.cam.maxCoC;
}
