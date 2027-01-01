import * as THREE from 'three';
import { HEAD, HASH } from '../ink/glsl.js';
import { makeSplats } from '../ink/textures.js';
import { rng, gauss, clamp } from '../util.js';

// 숏 1의 시선. 숏 6의 마지막 화면도 이 시선으로 모인다.
export const EYE_PITCH = THREE.MathUtils.degToRad(31);
const EYE_AXIS = new THREE.Vector3(0, Math.sin(EYE_PITCH), -Math.cos(EYE_PITCH));

const SKY_VERT = /* glsl */`
${HEAD}
in vec3 position;
uniform vec2 uTan; uniform mat3 uCamR;
out vec3 vRay;
void main(){
  vRay = uCamR * vec3(position.xy * uTan, -1.);
  gl_Position = vec4(position.xy, 1., 1.);
}`;

const SKY_FRAG = /* glsl */`
${HEAD}
layout(location = 0) out vec4 gColor;
layout(location = 1) out vec4 gInfo;
in vec3 vRay;
uniform sampler2D tNoise;
uniform mat3 uCel;
uniform vec3 uPole, uAxis, uTop, uMid, uLow, uHaze, uCloudLit, uCloudInk, uGlowDir, uGlowCol, uMoonDir;
uniform vec3 uEye;
uniform float uPix, uFlow, uRiver, uPart;
uniform float uStretch, uMilk, uSmear, uTau, uCloud, uCloudLift, uGlowAmt, uGlowSize, uMoon, uMoonR;
${HASH}
const float PI = 3.14159265;

// 은하수의 젖은 붓자국. c: 은하 좌표
float milk(vec3 c){
  float lat = c.z, lon = atan(c.y, c.x);
  float big = texture(tNoise, vec2(lon * .31, lat * .5) + .13).r;
  float mid = texture(tNoise, vec2(lon * .80, lat * 1.5) + vec2(.4, .1)).r;
  float bristle = texture(tNoise, vec2(lon * .42, lat * 3.9) + vec2(.2, .7)).g;
  float stain = texture(tNoise, vec2(lon * .9, lat * 1.3) + vec2(.7, .3)).b;
  float off = (texture(tNoise, vec2(lon * .17, .31)).r - .5) * .20;
  float w = mix(.11, .27, big);
  float b = exp(-pow(abs(lat - off) / w, 1.8));
  b *= .34 + 1.15 * smoothstep(.34, .70, mid);
  b -= (1. - smoothstep(.0, .9, b)) * (bristle - .34) * .62;
  float lane = (big - .5) * .20 + off * .7;
  b -= .62 * exp(-pow((lat - lane) / .042, 2.)) * smoothstep(.46, .70, stain);
  return clamp(b, 0., 1.3);
}

// 다리 아래를 흐르는 은하수. 물가로 갈수록 넓어져 지평선에서 하늘의 은하수와 이어진다
vec2 river(vec3 P){
  float w = 8.2 + .27 * abs(P.z);
  float q = P.x / w, z = P.z * .0125 + uFlow * .030;
  float big = texture(tNoise, vec2(q * .30 + .2, z * .55)).r;
  float bristle = texture(tNoise, vec2(q * 1.9, z * .42)).g;
  float mid = texture(tNoise, vec2(q * .62 + .5, z * 1.15)).r;
  float edge = abs(q + (big - .5) * .55);
  float b = exp(-pow(edge * 1.12, 2.6)) * (.46 + .95 * smoothstep(.36, .68, mid));
  b -= (1. - smoothstep(.0, .9, b)) * (bristle - .36) * .70;
  // 붓으로 그은 물결 선
  float f = textureLod(tNoise, vec2(q * .40 + .1, z * .33), 3.2).r * 11., fw = fwidth(f);
  float iso = abs(fract(f) - .5);
  float ln = smoothstep(.5 * fw + .05, .05, .5 - iso) * smoothstep(.35, .12, fw) * smoothstep(.95, .35, edge);
  return vec2(clamp(b, 0., 1.3), ln * smoothstep(.42, .60, bristle));
}

// 지나온 자리에 남는 옅은 바림(milk를 줄인 것)
float trace(vec3 c){
  float lat = c.z, lon = atan(c.y, c.x);
  float mid = texture(tNoise, vec2(lon * .80, lat * 1.5) + vec2(.4, .1)).r, bristle = texture(tNoise, vec2(lon * .42, lat * 3.9) + vec2(.2, .7)).g;
  float b = exp(-pow(abs(lat) / .19, 1.8)) * (.34 + 1.15 * smoothstep(.34, .70, mid));
  return clamp(b - (1. - smoothstep(0., .9, b)) * (bristle - .34) * .62, 0., 1.3);
}

const float CH[4] = float[4](.100, .010, -.085, -.190);
const float CN[4] = float[4](33., 37., 40., 42.);       // 한 바퀴를 도는 구름 송이 수(정수라야 남쪽 하늘에서 이음새가 없다)
const float CV[4] = float[4](.34, .60, .95, 1.40);
const float CO[4] = float[4](.42, .68, .88, .97);
// 먹구름 한 겹. x: 밝기, y: 먹선, z: 덮임. 가장자리는 뭉게뭉게 겹친 부채꼴이다
vec3 cloudLayer(float az, float el, float h, float N, float sp, float seed, float lw){
  float s = 6.2831853 / N, X = az / s + uTau * sp + seed * 17.3;
  float und = (texture(tNoise, vec2(X / N, seed * .37)).r - .5) * 3.2;
  float Y = (el - h) / s - und;
  if (Y > 1.4) return vec3(0.);
  float sd = -Y + .06, rim = 0.;
  for (int j = -1; j <= 1; j++) {
    float k = floor(X) + float(j);
    vec2 r = hash22(vec2(mod(k, N), seed * 7.1));
    float rad = .56 + .30 * r.y + .05 * sin(uTau * (.8 + r.x) + r.x * 6.28);
    vec2 d = vec2(X - (k + .5 + (r.x - .5) * .5), Y - (r.y - .7) * .30);
    float th = atan(d.x, d.y);
    float lobe = abs(sin(th * (2.3 + 1.2 * r.x) + r.y * 9. + uTau * .25 * (r.x - .5)));
    float e = rad * (.84 + .17 * lobe) - length(d);
    if (e > sd) { sd = e; rim = smoothstep(.9, .1, abs(th + .25)) * step(.35, r.x); }
  }
  float n = texture(tNoise, vec2(X * 5. / N, Y * .13 + seed)).g;
  sd += (n - .5) * .09;
  float wl = lw / s * (.40 + 1.35 * smoothstep(.35, .7, texture(tNoise, vec2(X * 3. / N, seed * .7)).b));
  float cover = smoothstep(-wl * .5, wl * .5, sd);
  float line = smoothstep(wl, wl * .35, abs(sd));
  line = max(line, .6 * smoothstep(wl * .55, wl * .1, abs(sd - .13 - .05 * n)) * rim * smoothstep(.42, .55, n));
  float lit = exp(-max(sd, 0.) * 2.9) * (.58 + .84 * n);
  return vec3(lit, clamp(line, 0., 1.), cover);
}

vec3 turnBack(vec3 v, float t){ float c = cos(t), s = sin(t); return v * c + cross(uPole, v) * s + uPole * dot(uPole, v) * (1. - c); }

void main(){
  vec3 v = normalize(vRay);
  // 하늘 세트를 시선 방향으로 물린 만큼 되돌린다(숏 6의 24mm 화면이 숏 1의 20mm 화면과 같아진다)
  vec3 d = normalize(v + uAxis * dot(uAxis, v) * (1. / uStretch - 1.));
  float el = asin(clamp(d.y, -1., 1.)), az = atan(d.x, -d.z);
  vec2 st = d.xz / (1.08 + d.y);
  float n = texture(tNoise, st * .33).r, m = texture(tNoise, st * .95 + .3).r, g = texture(tNoise, st * 2.7).g;
  float brush = texture(tNoise, vec2(az * .1591549 + el * .05, el * 1.6)).b;
  float e = el + (n - .5) * .42 + (brush - .5) * .12;
  vec3 c = mix(uLow, uMid, smoothstep(-.06, .46, e));
  c = mix(c, uTop, smoothstep(.34, 1.02, e));
  c = mix(c, uHaze, smoothstep(.20, -.16, e) * .55);
  c *= .80 + .40 * mix(m, brush, .35);
  c *= 1. - .16 * smoothstep(.62, .40, texture(tNoise, st * .6 + .7).b) ;

  // 은하수 바림. 별 궤적과 같은 중심으로 쓸린다
  vec3 cc = uCel * d;
  float b = milk(cc);
  if (uSmear > 0.) { // 별이 도는 만큼 바림도 쓸린다
    for (int i = 1; i <= 3; i++) b = max(b, trace(uCel * turnBack(d, uSmear * float(i) / 3.)) * (1. - .22 * float(i)) * smoothstep(0., .16, uSmear));
  }
  b *= uMilk * (.84 + .32 * g);
  c = mix(c, vec3(.37, .44, .57), clamp(b, 0., 1.) * .60);
  c += vec3(.15, .155, .16) * pow(clamp(b, 0., 1.3), 2.4);
  float glow = b * .035;

  // 발밑의 은하수
  if (uRiver > 0. && d.y < .02) {
    float s = (-6.5 - uEye.y) / min(d.y, -.004);
    vec3 P = uEye + d * s;
    vec2 rv = river(P) * uRiver;
    float far = smoothstep(.015, -.05, d.y);
    c = mix(c, vec3(.37, .44, .57), clamp(rv.x, 0., 1.) * .66 * far);
    c += vec3(.15, .155, .16) * pow(rv.x, 2.2) * far;
    c = mix(c, vec3(.74, .78, .82), rv.y * .42 * far);
    glow = mix(glow, rv.x * .035, far);
  }

  // 등불이나 달이 물들이는 바림
  float gd = acos(clamp(dot(d, uGlowDir), -1., 1.));
  float ga = exp(-pow(gd / uGlowSize, 1.25) * (1.15 - .5 * n)) * uGlowAmt;
  c = mix(c, uGlowCol * (.80 + .4 * m), clamp(ga, 0., 1.));

  // 상현달. 칠석은 음력 이레라 반달이다
  float thin = 1.;                         // 달 앞을 지나는 구름은 달빛에 비쳐 엷어진다
  if (uMoon > 0.) {
    vec3 mx = normalize(cross(vec3(0., 1., 0.), uMoonDir)), my = cross(uMoonDir, mx);
    vec2 p = vec2(-dot(d, mx), dot(d, my)) / uMoonR;
    if (dot(d, uMoonDir) > .6) {
      float ca = .906, sa = -.423; p = vec2(ca * p.x - sa * p.y, sa * p.x + ca * p.y);
      float r = length(p); thin = 1. - .80 * uMoon * smoothstep(1.35, .95, r);
      float ng = texture(tNoise, p * .11 + .3).r, nf = texture(tNoise, p * .33).g;
      float halo = exp(-max(r - 1., 0.) * .75) * .42 + .35 * smoothstep(.16, 0., abs(r - 2.25 - (ng - .5) * .3));
      c = mix(c, vec3(.66, .74, .86), halo * uMoon * (.7 + .5 * nf) * .8);
      float disc = smoothstep(1.02, .985, r + (nf - .5) * .035);
      float term = p.x + (ng - .5) * .28 + .05;
      float lit = smoothstep(-.04, .05, term);
      vec3 mc = mix(vec3(.25, .32, .47), vec3(.87, .905, .93) - vec3(.19, .165, .12) * smoothstep(.46, .66, ng) - .10 * smoothstep(.45, .75, nf), lit);
      c = mix(c, mc, disc * uMoon);
      float ring = smoothstep(.030, .008, abs(r - 1.0 + (ng - .5) * .03)) * smoothstep(.25, .6, nf + .25);
      c = mix(c, vec3(.05, .06, .10), ring * .8 * uMoon);
      glow += disc * lit * .13 * uMoon + halo * .06 * uMoon;
    }
  }

  // 아래로 흐르는 구름. 멀리서 가까이 네 겹
  float open = 1.;
  if (uCloud > 0. && el < .44 + uCloudLift) {
    // 은하수가 흐르는 남북으로는 구름이 물가처럼 갈라진다
    float na = min(abs(az), PI - abs(az));
    for (int i = 0; i < 4; i++) {
      float f = float(i);
      float E = el - uCloudLift + uPart * exp(-pow(na / (.36 + .13 * f), 2.)) * (.16 + .17 * f + .10 * n);
      vec3 L = cloudLayer(az, E, CH[i], CN[i], CV[i], f + 1., (2.3 + .75 * f) * uPix);
      float op = CO[i] * uCloud * thin;
      vec3 body = mix(mix(c, uCloudInk, .28 + .16 * f), uCloudLit * (.70 + .10 * f), L.x);
      c = mix(c, body, L.z * op);
      c = mix(c, uCloudInk * .8, L.y * (.30 + .18 * f) * uCloud * thin);
      open *= 1. - L.z * op;
    }
    glow *= open;
  }
  c += (hash21(gl_FragCoord.xy) - .5) / 160.;
  gColor = vec4(c, glow);
  gInfo = vec4(0., 0., 0., 10000. + 10000. * open); // 구름 뒤의 별을 가리는 값
}`;

// 별 하나의 자리. 모여드는 동안(uGather)은 바깥에 흩어져 있다가 제자리로 감겨 든다
const PLACE = /* glsl */`
uniform mat4 projectionMatrix, viewMatrix;
uniform mat3 uB;
uniform vec3 uPole, uAxis;
uniform float uPhi, uTrail, uStretch, uGather, uStarAmt, uTime, uMag;
uniform vec2 uRes;
vec3 rot(vec3 v, vec3 a, float t){ float c = cos(t), s = sin(t); return v * c + cross(a, v) * s + a * dot(a, v) * (1. - c); }
float late(float seed){ return uGather * (.35 + 1.1 * fract(seed * 3.7)); }
vec3 place(vec3 c, float seed, float phi){
  float g = late(seed);
  vec3 d = rot(uB * c, -uPole, phi - g * .55);
  vec3 away = normalize(vec3(sin(seed * 91.), cos(seed * 57.), sin(seed * 23. + 1.)));
  d = normalize(d + away * g * .28);
  d += uAxis * dot(uAxis, d) * (uStretch - 1.);
  return mat3(viewMatrix) * d;
}
vec2 toPx(vec3 v){ vec4 c = projectionMatrix * vec4(v, 1.); return c.xy / c.w * uRes * .5; }
// 깜빡임의 주기를 20초의 약수로 맞춰 반복해도 끊기지 않는다
float twinkle(float seed){ return .80 + .20 * sin(uTime * .3141593 * floor(5. + 10. * fract(seed * 5.3)) + seed * 40.); }
`;
const GRAIN_VERT = /* glsl */`
${HEAD}
in vec2 position;
in vec4 iStar, iTint; in vec2 iKind;
${PLACE}
uniform vec2 uSoul[2]; uniform float uSoulW, uSoulA, uPan; uniform mat4 uPrevView;
out vec2 vP, vT; out vec3 vCol; out float vA, vW, vSoul, vRun;
void main(){
  float seed = iTint.a;
  bool soul = iKind.x > 1.5;                 // 견우성과 직녀성
  vec3 v = place(iStar.xyz, seed, uPhi);
  if (v.z > -.1) { gl_Position = vec4(0., 0., 2., 1.); return; }
  float k = uRes.y / 1080.;
  float w = iStar.w * k * uMag; if (soul) w *= 1. + 1.5 * sin(3.14159 * min(uSoulW * 1.05, 1.)) + .5 * uSoulW;
  float ww = max(w, .9);
  float a = seed * 50., c = cos(a), s = sin(a);
  if (iKind.y > 13.5) { c = 1.; s = 0.; }
  float grow = soul ? 3.2 : 1.; vSoul = soul ? 1. : 0.;
  vec2 q = position * (ww * 1.55 + .6) * grow;
  vec2 at = toPx(v);
  if (soul) { // 숏 6: 다리 위의 두 사람이 빛이 되어 은하수 양쪽 제자리로 돌아간다
    vec2 from = iKind.x > 2.5 ? uSoul[1] : uSoul[0], d = at - from;
    at = mix(at, from, uSoulW) + vec2(-d.y, d.x) * (iKind.x > 2.5 ? -.22 : .22) * sin(3.14159 * uSoulW);
  }
  vP = position * (ww * 1.55 + .6) / (ww * 1.55) * grow;
  vec2 off = mat2(c, s, -s, c) * q; vRun = 0.;
  float thin = 1.;
  if (uPan > 0.) { // 카메라가 빠르게 돌 때 별은 붓에 쓸린 짧은 획이 된다
    vec2 run = toPx(mat3(uPrevView) * transpose(mat3(viewMatrix)) * v) - at; float L = length(run);
    if (L > .5 && L < 400. * k) { vec2 e = run / L, n = vec2(-e.y, e.x); float half_ = L * .5; at += run * .5; off = e * position.x * (half_ + q.x / position.x) + n * q.y; vRun = half_ / (ww * 1.55); vP.x = position.x * (vRun + abs(vP.x)); thin = mix(1., clamp(2.2 * ww / (ww + half_), 0., 1.), .75); }
  }
  gl_Position = vec4((at + off) / (uRes * .5), 0., 1.);
  vT = vec2(mod(iKind.y, 4.), floor(iKind.y / 4.));
  vCol = iTint.rgb; vW = ww;
  vA = uStarAmt * twinkle(seed) * min(1., pow(w / .9, 1.5)) * (1. - .5 * clamp(late(seed), 0., 1.));
  if (soul) vA = uStarAmt * twinkle(seed) * uSoulA;
  vA *= thin;
}`;
const GRAIN_FRAG = /* glsl */`
${HEAD}
in vec2 vP, vT; in vec3 vCol; in float vA, vW, vSoul, vRun;
uniform sampler2D tSplat, tInfo;
out vec4 o;
void main(){
  float z = texelFetch(tInfo, ivec2(gl_FragCoord.xy), 0).a;
  if (z < 9000.) discard;
  vec2 uv = (clamp(vP, -.96, .96) * .5 + .5 + vT) / 4.;
  vec4 t = texture(tSplat, uv);
  float soft = 1. - smoothstep(.55, 1., length(vP));
  if (vRun > 0.) { float e = abs(vP.x) / (vRun + 1.); soft = (1. - smoothstep(.35, 1., abs(vP.y) * (1. + 1.4 * e * e))) * (1. - smoothstep(.45, 1., e)); } // 양 끝이 가늘어지는 짧은 획
  float a = mix(soft, t.r, smoothstep(2., 3.6, vW) * step(vRun, 0.)) * vA * (z - 10000.) / 10000.;
  vec3 c = vCol * (.86 + .28 * t.g * smoothstep(1.5, 4., vW));
  float halo = vSoul * exp(-dot(vP, vP) * 5.) * vA * .55;    // 두 사람의 빛은 둘레가 은은히 번진다
  o = vec4(c * a + vCol * halo, a * .9 + halo * .2);
}`;
const TRAIL_VERT = /* glsl */`
${HEAD}
in vec2 position;
in vec4 iStar, iTint; in vec2 iKind;
${PLACE}
uniform float uSoulHide;
out vec2 vP; out float vLen, vSeed, vA, vAA; out vec3 vCol;
void main(){
  float seed = iTint.a, u = position.x;
  float len = uTrail * mix(.45, 1., min(iKind.x, 1.)) * (iKind.x > 1.5 ? 1. - uSoulHide : 1.);
  float phi = uPhi - len * (1. - u);
  vec3 v = place(iStar.xyz, seed, phi), v2 = place(iStar.xyz, seed, phi + .004);
  if (v.z > -.12 || v2.z > -.12) { gl_Position = vec4(0., 0., 2., 1.); return; }
  float k = uRes.y / 1080.;
  vec2 a = toPx(v), t = toPx(v2) - a; float tl = max(length(t), 1e-5); t /= tl;
  // 붓이 눌렸다 들리는 굵기 변화: 꼬리는 가늘고 머리로 갈수록 도톰하다
  float w = iStar.w * k * uMag * mix(.16, .62, smoothstep(0., .9, u)) * (.85 + .3 * sin(u * 9. + seed * 30.));
  float px = len * tl / .004, ww = max(w, .7);
  gl_Position = vec4((a + vec2(-t.y, t.x) * position.y * (ww + .8)) / (uRes * .5), 0., 1.);
  vP = vec2(u, position.y * (ww + .8) / ww); vAA = 1. / ww;
  vLen = px / k; vSeed = seed; vCol = iTint.rgb;
  vA = uStarAmt * min(1., w / .7) * smoothstep(3., 26., px / k) * (.10 + .62 * min(iKind.x * iKind.x, 1.)) * (iKind.y < 0. ? .58 : 1.) * mix(.22, 1., pow(u, 1.25)) * (1. - .6 * clamp(late(seed), 0., 1.));
}`;
const TRAIL_FRAG = /* glsl */`
${HEAD}
in vec2 vP; in float vLen, vSeed, vA, vAA; in vec3 vCol;
uniform sampler2D tNoise, tInfo;
out vec4 o;
void main(){
  float z = texelFetch(tInfo, ivec2(gl_FragCoord.xy), 0).a;
  if (z < 9000.) discard;
  float a = smoothstep(1. + vAA * .6, 1. - vAA * .6, abs(vP.y));
  // 마른 붓이 지나간 결
  float dry = texture(tNoise, vec2(vP.x * vLen * .0016 + vSeed * 9., vP.y * .05 + vSeed * 5.)).g;
  float dry2 = texture(tNoise, vec2(vP.x * vLen * .0005 + vSeed * 3., vP.y * .16 + vSeed * 7.)).b;
  a *= smoothstep(.20, .58, dry * .6 + dry2 * .5 + .10 * vP.x) * vA * (z - 10000.) / 10000.;
  o = vec4(vCol * a, a * .96);
}`;

// 오방색은 아주 드물게 섞는다
const PALETTE = [
  [[0.96, 0.94, 0.87], 0.46], [[0.80, 0.86, 0.95], 0.32], [[0.96, 0.86, 0.64], 0.155],
  [[0.86, 0.42, 0.33], 0.022], [[0.42, 0.63, 0.86], 0.027], [[0.93, 0.74, 0.30], 0.016],
];
export function pickTint(r) {
  let x = r();
  for (const [c, w] of PALETTE) { if ((x -= w) <= 0) return c; }
  return PALETTE[0][0];
}
const bound = new THREE.Sphere(new THREE.Vector3(), 1e5);

export function grainGeometry(attrs, count) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2));
  g.setIndex([0, 1, 2, 2, 1, 3]);
  for (const k in attrs) g.setAttribute(k, attrs[k]);
  g.instanceCount = count; g.boundingSphere = bound;
  return g;
}
function trailGeometry(segments, attrs, count) {
  const g = new THREE.InstancedBufferGeometry(), pos = [], idx = [];
  for (let i = 0; i <= segments; i++) pos.push(i / segments, -1, i / segments, 1);
  for (let i = 0; i < segments; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 2));
  g.setIndex(idx);
  for (const k in attrs) g.setAttribute(k, attrs[k]);
  g.instanceCount = count; g.boundingSphere = bound;
  return g;
}
// 호분은 불투명한 안료라 덮어 칠하고, 알파 통로에는 번짐의 세기를 쌓는다
export const PIGMENT = {
  depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
};

function makeStars(heroes) {
  const r = rng(20270707), MW = 13500, FIELD = 3600, N = MW + FIELD + heroes.length;
  const star = new Float32Array(N * 4), tint = new Float32Array(N * 4), kind = new Float32Array(N * 2);
  const clumps = [];
  for (let i = 0; i < 110; i++) clumps.push([(r() * 2 - 1) * Math.PI, gauss(r) * 0.065, 0.015 + 0.06 * r()]);
  for (let i = 0; i < N; i++) {
    const hero = heroes[i - MW - FIELD];
    let lon, lat;
    if (i < MW) {
      if (r() < 0.5) { const c = clumps[(r() * clumps.length) | 0]; lon = c[0] + gauss(r) * c[2] * 1.9; lat = c[1] + gauss(r) * c[2]; }
      else { lon = (r() * 2 - 1) * Math.PI; lat = gauss(r) * 0.118; }
    } else { lon = (r() * 2 - 1) * Math.PI; lat = Math.asin(r() * 2 - 1); }
    const cl = Math.cos(lat);
    star[i * 4] = Math.cos(lon) * cl; star[i * 4 + 1] = Math.sin(lon) * cl; star[i * 4 + 2] = Math.sin(lat);
    // 붓으로 뿌린 물감처럼 작은 알갱이가 많고 큰 방울은 드물다
    star[i * 4 + 3] = 0.72 + Math.pow(r(), i < MW ? 7.5 : 8) * 5.2 + 0.9 * r() * r();
    const c = pickTint(r), v = 0.60 + 0.40 * r();
    tint[i * 4] = c[0] * v; tint[i * 4 + 1] = c[1] * v; tint[i * 4 + 2] = c[2] * v; tint[i * 4 + 3] = r();
    kind[i * 2] = r(); kind[i * 2 + 1] = Math.floor(r() * 14);
    if (hero) {
      star[i * 4] = hero.dir.x; star[i * 4 + 1] = hero.dir.y; star[i * 4 + 2] = hero.dir.z; star[i * 4 + 3] = hero.size;
      tint.set(hero.tint, i * 4); tint[i * 4 + 3] = 0.1 + 0.07 * (i % 11);
      kind[i * 2] = hero.soul ? 1 + hero.soul : 1; kind[i * 2 + 1] = hero.tile ?? 2;
    }
  }
  const pack = (list, trail) => {
    const s = new Float32Array(list.length * 4), t = new Float32Array(list.length * 4), k = new Float32Array(list.length * 2);
    list.forEach((i, j) => { s.set(star.subarray(i * 4, i * 4 + 4), j * 4); t.set(tint.subarray(i * 4, i * 4 + 4), j * 4); k.set(kind.subarray(i * 2, i * 2 + 2), j * 2); if (trail && i < MW) k[j * 2 + 1] = -1; });
    return { iStar: new THREE.InstancedBufferAttribute(s, 4), iTint: new THREE.InstancedBufferAttribute(t, 4), iKind: new THREE.InstancedBufferAttribute(k, 2) };
  };
  const all = [...Array(N).keys()];
  // 궤적을 길게 남기는 별은 일부만 고른다(다 남기면 화면이 희게 타 버린다)
  const long = all.filter((i) => i >= MW + FIELD || (i >= MW ? kind[i * 2] > 0.28 : kind[i * 2] > 0.80));
  return { N, grains: pack(all), nTrail: long.length, trails: pack(long, true) };
}

// 북극성(pole)에서 delta만큼 떨어져 beta 방향을 지나는 은하수의 좌표축
function bandBasis(pole, beta, delta, up) {
  const right = new THREE.Vector3().crossVectors(pole, up).normalize();
  const upT = new THREE.Vector3().crossVectors(right, pole);
  const u = right.multiplyScalar(Math.cos(beta)).addScaledVector(upT, Math.sin(beta));
  const ex = pole.clone().multiplyScalar(Math.cos(delta)).addScaledVector(u, Math.sin(delta));
  const ez = pole.clone().multiplyScalar(-Math.sin(delta)).addScaledVector(u, Math.cos(delta));
  const ey = new THREE.Vector3().crossVectors(ez, ex);
  return new THREE.Matrix4().makeBasis(ex, ey, ez);
}

export class Sky {
  constructor(stage, triangle) {
    const c = stage.common;
    const camQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), EYE_PITCH);
    // 숏 1 화면 속 북극성 자리(가운데 기준 비율)
    this.pole = new THREE.Vector3(-0.20 * 0.9, 0.40 * 0.50625, -1).normalize().applyQuaternion(camQ);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camQ);
    this.turning = bandBasis(this.pole, THREE.MathUtils.degToRad(-52), THREE.MathUtils.degToRad(25), up);
    // 숏 2–5: 은하수가 다리 아래를 지나 북쪽 하늘로 흘러 올라간다
    const tilt = THREE.MathUtils.degToRad(17);
    const ex = new THREE.Vector3(Math.sin(tilt), Math.cos(tilt), 0), ey = new THREE.Vector3(0, 0, -1);
    this.river = new THREE.Matrix4().makeBasis(ex, ey, new THREE.Vector3().crossVectors(ex, ey));

    const col = (r, g, b) => ({ value: new THREE.Vector3(r, g, b) });
    this.u = {
      tNoise: c.tNoise,
      uTan: { value: new THREE.Vector2() }, uCamR: { value: new THREE.Matrix3() }, uCel: { value: new THREE.Matrix3() },
      uPole: { value: this.pole }, uAxis: { value: EYE_AXIS }, uStretch: { value: 1 }, uMilk: { value: 1 }, uSmear: { value: 0 }, uTau: { value: 0 },
      uTop: col(0.050, 0.070, 0.155), uMid: col(0.085, 0.125, 0.262), uLow: col(0.165, 0.225, 0.395), uHaze: col(0.40, 0.48, 0.62),
      uEye: { value: new THREE.Vector3() }, uPix: { value: 0.001 }, uFlow: c.uTime, uRiver: { value: 0 }, uPart: { value: 0 },
      uCloud: { value: 1 }, uCloudLift: { value: 0 }, uCloudLit: col(0.66, 0.73, 0.82), uCloudInk: col(0.060, 0.080, 0.150),
      uGlowDir: col(0, 0, -1), uGlowCol: col(0, 0, 0), uGlowAmt: { value: 0 }, uGlowSize: { value: 0.5 },
      uMoonDir: col(0, 0.4, -1), uMoon: { value: 0 }, uMoonR: { value: 0.05 },
    };
    this.dome = new THREE.Mesh(triangle, new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: this.u,
      depthTest: true, depthWrite: false, depthFunc: THREE.LessEqualDepth,
    }));
    this.dome.frustumCulled = false; this.dome.renderOrder = 100;
    this.dome.onBeforeRender = (r, s, cam) => {
      const e = cam.projectionMatrix.elements;
      this.u.uTan.value.set(1 / e[0], 1 / e[5]);
      this.u.uCamR.value.setFromMatrix4(cam.matrixWorld);
      this.u.uEye.value.setFromMatrixPosition(cam.matrixWorld);
      this.u.uPix.value = 1080 / (c.uRes.value.y * c.uPxM.value) * (c.uRes.value.y / 1080);
    };

    // 이름 있는 별: 북극성과 북두칠성, 은하수 양쪽의 견우성과 직녀성
    const inv = this.turning.clone().transpose(), up1 = up.clone();
    const right = new THREE.Vector3().crossVectors(this.pole, up1).normalize(), upT = new THREE.Vector3().crossVectors(right, this.pole);
    const at = (deg, ang) => { // 북극성에서 deg만큼, 화면 방향 ang으로
      const a = THREE.MathUtils.degToRad(ang), d = THREE.MathUtils.degToRad(deg);
      return this.pole.clone().multiplyScalar(Math.cos(d)).addScaledVector(right, Math.sin(d) * Math.cos(a)).addScaledVector(upT, Math.sin(d) * Math.sin(a)).applyMatrix4(inv).normalize();
    };
    const white = [0.97, 0.95, 0.88], heroes = [{ dir: at(0, 0), size: 17, tint: white, tile: 14 }];
    // 북두칠성: [북극성과의 각거리, 적경 차이]. 천추·천선을 이으면 북극성을 가리킨다
    const dipper = [[28.2, 0], [33.6, -0.5], [36.3, 12.5], [33.0, 17.9], [34.0, 27.6], [35.1, 35.1], [40.7, 41.0]];
    for (const [d, ra] of dipper) heroes.push({ dir: at(d * 0.74, 196 - ra), size: 5.4, tint: white, tile: 1 });
    this.heroes = { altair: at(41, -33), vega: at(13, -20) };
    heroes.push({ dir: this.heroes.altair, size: 9.5, tint: [0.98, 0.80, 0.42], tile: 3, soul: 1 }, { dir: this.heroes.vega, size: 9.5, tint: [0.99, 0.84, 0.83], tile: 3, soul: 2 });

    const stars = makeStars(heroes);
    this.su = {
      tNoise: c.tNoise, tInfo: c.tInfo, tSplat: { value: (stage.splats ||= makeSplats()) }, uRes: c.uRes, uTime: c.uTime,
      uB: { value: new THREE.Matrix3() }, uPole: { value: this.pole }, uAxis: this.u.uAxis, uStretch: this.u.uStretch,
      uPhi: { value: 0 }, uTrail: { value: 0 }, uGather: { value: 0 }, uStarAmt: { value: 1 }, uMag: { value: 1 },
      uSoul: { value: [new THREE.Vector2(), new THREE.Vector2()] }, uSoulW: { value: 0 }, uSoulA: { value: 1 }, uSoulHide: { value: 0 }, uPan: { value: 0 }, uPrevView: { value: new THREE.Matrix4() },
    };
    const mat = (v, f) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: v, fragmentShader: f, uniforms: this.su, ...PIGMENT });
    this.grains = new THREE.Mesh(grainGeometry(stars.grains, stars.N), mat(GRAIN_VERT, GRAIN_FRAG));
    this.trails = new THREE.Mesh(trailGeometry(22, stars.trails, stars.nTrail), mat(TRAIL_VERT, TRAIL_FRAG));
    this.trails.renderOrder = -11; this.grains.renderOrder = -10;
    for (const m of [this.trails, this.grains]) m.frustumCulled = false;
  }

  // tau: 숏 1의 시간. 숏 6은 음수 시간으로 들어와 0에서 숏 1과 만난다.
  turn(tau) {
    const w0 = 3.2, w1 = 13.5, ramp = 1.7;
    const t = Math.max(tau, 0), a = clamp(t / ramp);
    // 각속도를 w0에서 w1까지 부드럽게 올린 값의 적분
    const inc = (w1 - w0) * (ramp * (a * a * a - 0.5 * a * a * a * a) + Math.max(0, t - ramp));
    return THREE.MathUtils.degToRad(w0 * tau + inc);
  }

  setTurning(tau) {
    const phi = this.turn(tau), rest = 0.004;
    this.trails.visible = true;
    const R = new THREE.Matrix4().makeRotationAxis(this.pole.clone().negate(), phi).multiply(this.turning);
    this.u.uCel.value.setFromMatrix4(R.clone().transpose());
    this.su.uB.value.setFromMatrix4(this.turning);
    this.su.uPhi.value = phi;
    const g = tau < 0 ? Math.pow(-tau / 2, 1.6) : 0;
    this.su.uGather.value = g;
    this.su.uTrail.value = rest + (tau > 0 ? phi : g * 0.34);
    this.u.uTau.value = tau;
    this.u.uSmear.value = Math.max(0, phi);
    this.su.uMag.value = 1;
    this.su.uStarAmt.value = 1;
    this.u.uRiver.value = 0; this.u.uPart.value = 0; this.u.uCloudLift.value = 0; this.u.uStretch.value = 1;
    this.su.uSoulW.value = 0; this.su.uSoulA.value = 1; this.su.uSoulHide.value = 0;
  }

  setRiver(tau) { // 타임랩스가 아닌 숏에서는 구름이 천천히 흐른다
    tau *= 0.22;
    this.trails.visible = false;
    this.u.uCel.value.setFromMatrix4(this.river.clone().transpose());
    this.su.uB.value.setFromMatrix4(this.river);
    this.su.uPhi.value = 0; this.su.uTrail.value = 0; this.su.uGather.value = 0;
    this.u.uTau.value = tau;
    this.su.uSoulW.value = 0; this.su.uSoulA.value = 0;
    this.u.uSmear.value = 0;
    this.u.uStretch.value = 1;
    this.u.uRiver.value = 1; this.u.uPart.value = 1; this.u.uCloudLift.value = -0.10;
  }
}
