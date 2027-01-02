// 젖은 바닥. 거울 카메라로 그려 둔 장면을 물의 상태(웅덩이·얇은 물막·젖은 아스팔트)에 맞춰 번지게 한다.
import * as THREE from 'three';
import { REFL_H } from './common.js';

// 물이 고이는 자리 [x, z, 가로 반지름, 세로 반지름, 깊이]
const BASINS = [
  [0.15, 4.3, 1.55, 2.3, 1.15], [-1.5, 1.6, 0.9, 1.5, 0.8], [0.3, -1.5, 1.75, 1.9, 1.1], [-0.7, -5.2, 1.3, 1.6, 0.95],
  [1.3, -6.6, 0.8, 1.5, 0.8], [-0.35, -9.5, 1.7, 2.1, 1.1], [1.1, -13.2, 1.2, 1.9, 0.95], [-0.9, -15.4, 1.2, 1.9, 0.95],
  [0.35, -19.6, 1.5, 2.4, 1.05], [-1.0, -24.2, 1.2, 2.6, 1.0], [0.9, -28.5, 1.4, 3.0, 1.0], [-0.3, -35, 1.8, 4.2, 1.1],
  [0.4, -44, 1.9, 5.0, 1.1], [0.2, 10.5, 1.6, 2.2, 1.0], [-0.2, -53, 2.0, 4.5, 1.0],
];

// 물이 고이는 깊이 지도
export function basinTexture([x0, x1, z0, z1]) {
  const W = 96, H = 768;
  const d = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / W, z = z1 + ((z0 - z1) * (j + 0.5)) / H;
      let v = 0;
      for (const [bx, bz, rx, rz, k] of BASINS) {
        const q = ((x - bx) / rx) ** 2 + ((z - bz) / rz) ** 2;
        if (q < 6) v = Math.max(v, k * Math.exp(-q * q * 0.55));
      }
      // 벽을 따라 흐르는 도랑
      v = Math.max(v, 0.78 * Math.exp(-(((Math.abs(x) - 2.62) / 0.2) ** 2)));
      d[j * W + i] = Math.min(255, v * 200);
    }
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RedFormat, THREE.UnsignedByteType);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export const GROUND_VS = /* glsl */ `
out vec3 vP;
void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

export const GROUND_FS = /* glsl */ `
in vec3 vP;
uniform sampler2DArray uTexA;
uniform sampler2DArray uTexN;
uniform sampler2D uNoise;
uniform sampler2D uGround;
uniform sampler2D uBasin;
uniform sampler2D uRefl;
uniform mat4 uReflMat;
uniform vec4 uGArea;
uniform float uTime;
uniform float uTaps;
uniform float uGap;    // 표본 하나가 덮는 길이 (표본 간격에 대한 비)
uniform float uJit;    // 표본을 흔드는 폭
uniform float uAniso;  // 1보다 크면 길쭉한 영역을 한 번에 읽는다
uniform float uFocal;  // 거울상에서 1라디안이 차지하는 픽셀 수
uniform vec3 uFoot[4];
uniform float uMirK;   // 비친 상의 세기
uniform vec2 uMan;     // 사람이 선 자리
uniform vec3 uSole[2]; // 신발 바닥 한가운데와 땅에서 뜬 높이
uniform vec4 uBody[8]; // 사람의 윤곽: 왼발·왼무릎, 오른발·오른무릎, 외투 아래·어깨, 머리, 가방 (자리, 굵기)

// 빗방울 파문: 칸마다 한 방울, 고리가 퍼지며 사라진다
vec2 ripple(vec2 p, float s, float rate, float t) {
  vec2 q = p * s; vec2 i = floor(q), f = fract(q);
  vec2 r = hash22(i + s * 7.);
  float cyc = t * rate + r.x;
  float n = floor(cyc), a = fract(cyc);
  vec2 c = .5 + (hash22(i + mod(n, rate * 20.) * 1.7 + s) - .5) * .4;
  vec2 d = f - c; float l = length(d);
  float rad = a * .29, w = .028 + .03 * a;
  float x = (l - rad) / w;
  float amp = (1. - a) * (1. - a) * exp(-x * x * .7) * smoothstep(.0, .03, l);
  return d / max(l, 1e-3) * sin(x * 2.9) * amp;
}
// 정면에서 본 윤곽까지의 거리. a, b: 가로 자리, 높이, 굵기
float limb(vec2 p, vec3 a, vec3 b) {
  vec2 d = b.xy - a.xy, e = p - a.xy; float h = clamp(dot(e, d) / dot(d, d), 0., 1.);
  return length(e - d * h) - mix(a.z, b.z, h);
}
// 거울상에서 가로 a, 세로 b 픽셀만 한 영역을 읽는다
vec4 look(vec4 s, vec2 su, vec2 sd, float a, float b) {
  vec2 uv = clamp(s.xy / s.w, .002, .998); a = max(a, .7); b = max(b, .7);
  vec4 c;
  if (uAniso > 1.5) c = textureGrad(uRefl, uv, su * a, sd * b); else c = textureLod(uRefl, uv, log2(max(a, b)));
  return c;
}
float g1(float a2, float c) { return 2. * c / (c + sqrt(a2 + (1. - a2) * c * c)); }

void main() {
  vec3 P = vP;
  vec3 Vv = cameraPosition - P; float dist = length(Vv); vec3 V = Vv / dist;
  float px = dist / (uFocal * 2.) / max(V.y, .02); // 바닥에서 한 픽셀이 차지하는 길이
  vec2 gt = vec2((P.x - uGArea.x) / (uGArea.y - uGArea.x), (P.z - uGArea.w) / (uGArea.z - uGArea.w));
  vec3 g = texture(uGround, gt).rgb;
  float bas = texture(uBasin, gt).r * 1.275;
  vec4 nA = texture(uNoise, P.xz * .083 + .31), nB = texture(uNoise, P.zx * .27 + .7);

  // ── 바탕: 아스팔트와 땜질 자국
  float pt = smoothstep(.38, .62, g.g + (nB.r - .5) * .22);
  vec2 ut = P.xz / 2.4, up = P.zx / 1.5 + .37;
  vec4 a0 = texture(uTexA, vec3(ut, 7.)), a1 = texture(uTexA, vec3(up, 7.));
  vec4 n0 = texture(uTexN, vec3(ut, 7.)), n1 = texture(uTexN, vec3(up, 7.));
  vec3 alb = mix(a0.rgb * a0.rgb, a1.rgb * a1.rgb * 1.35 + .008, pt);
  float ht = mix(n0.z, n1.z, pt), ao = mix(n0.a, n1.a, pt);
  vec2 tn = (mix(n0.xy, n1.yx, pt) * 2. - 1.00392);
  float tar = smoothstep(.3, .0, abs(pt - .5)) * smoothstep(.02, .1, g.g);
  alb = mix(alb, vec3(.006), tar * .8);
  float iron = smoothstep(.25, .6, g.b);
  alb = mix(alb, vec3(.045, .04, .036), iron); ht = mix(ht, .5 - .3 * smoothstep(.5, .9, g.g), iron);
  float paint = g.r * smoothstep(.25, .6, nB.g + .22 + (ht - .4) * .5);
  alb = mix(alb, vec3(.3, .29, .26) * (.6 + .5 * nB.r), paint * .75);

  // ── 물: 낮은 곳에 고이고, 알갱이가 수면 위로 조금 나온다
  float low = bas * .92 + (nA.r - .5) * .95 + (nB.g - .5) * .5;
  float level = smoothstep(.24, .66, low);
  float pud = smoothstep(.0, .11, level * 1.05 - ht * .5 - .06);
  float film = smoothstep(-.12, .34, low);

  // ── 법선
  float fine = smoothstep(.012, .003, px), rf = smoothstep(.03, .006, px);
  vec2 rp = vec2(0.);
  if (rf > .01) {
    rp += ripple(P.xz, 2.3, 1.1, uTime) * 1.1 + ripple(P.xz + 5.3, 3.4, 1.5, uTime);
    rp += ripple(P.zx + 9.1, 5.3, 1.9, uTime).yx * .8;
    rp += ripple(P.xz + 2.7, 7.9, 2.3, uTime) * .6 * fine;
    rp *= rf;
  }
  // 발걸음이 만드는 큰 고리
  float step_ = 0.;
  for (int i = 0; i < 4; i++) {
    vec2 d = P.xz - uFoot[i].xy; float l = length(d), a = uFoot[i].z;
    if (a < 1. && a >= 0. && l < 1.4) {
      float x = (l - a * 1.1) / (.045 + .06 * a), k = exp(-x * x * .5) * (1. - a) * (1. - a);
      rp += d / max(l, .01) * sin(x * 2.4) * k * 1.5; step_ += k;
    }
  }
  vec2 wob = (texture(uNoise, P.xz * .8 + uTime * vec2(.05, -.05)).rg - .5) * .012 + (texture(uNoise, P.zx * 2.3 - uTime * .1).rg - .5) * .006;
  vec2 slope = mix(tn * mix(.05, .17, fine) * mix(1., .45, film), rp * .17 + wob, pud);
  vec3 N = normalize(vec3(slope.x, 1., slope.y));
  // 눈에 안 보이는 잔물결과 알갱이는 거칠기로 옮긴다
  float al = mix(mix(.2, .085, film), mix(.05, .0035, rf), pud);
  al = mix(al, .05, iron * (1. - pud));
  al = mix(al, .035, tar * (1. - pud) * .8);
  alb *= mix(mix(.7, .46, film), .3, pud);

  // 신발이 눌러 드리운 그늘
  float sole = 0.;
  for (int i = 0; i < 2; i++) {
    vec2 d = (P.xz - uSole[i].xy) / (vec2(.085, .16) + uSole[i].z * .6);
    sole += exp(-dot(d, d) * .9) * exp(-uSole[i].z * 14.);
  }
  ao *= 1. - .8 * min(sole, 1.);

  // ── 바닥 자체가 받는 빛
  Vol v = volAt(P + vec3(0., .12, 0.));
  vec3 c = alb / PI * volIrr(v, N) * ao;
  vec3 N0 = N;
  float nv = clamp(dot(N0, V), .025, 1.), a2 = al * al;
  float as = max(al, .03);
  vec3 sl = uSpPos - P; float d2 = dot(sl, sl); sl *= inversesqrt(d2);
  float sc = spotCone(sl);
  if (sc > .001 && uSpCol.r > .001) {
    float snl = max(dot(N0, sl), 0.);
    float sh = spotShadow(P + vec3(0., .02, 0.), .00004);
    vec3 H = normalize(sl + V);
    c += uSpCol * (sc * sh * snl / d2) * (alb / PI + min(gD(as, max(dot(N0, H), 0.)) * gV(as, nv, snl), 60.) * gF(vec3(.022), max(dot(V, H), 0.)));
  }
  for (int i = 0; i < 3; i++) {
    vec3 pl = uPLp[i].xyz - P; float q2 = dot(pl, pl); pl *= inversesqrt(q2);
    c += uPLc[i] * (max(dot(N0, pl), 0.) / (q2 + uPLp[i].w)) * alb / PI;
  }

  // ── 거울상. 거친 물막의 반사는 시선 평면 안에서만 길게 늘어진다 → 세로로만 여러 번 집고
  //    가로 번짐은 밉맵에 맡긴다 (GGX 기울기의 주변 분포를 그대로 쓴 중요도 표본)
  vec3 R0 = reflect(-V, N0); R0.y = max(abs(R0.y), .012);
  vec4 b0 = uReflMat * vec4(P + R0 * 6., 1.);
  float h0 = textureLod(uRefl, clamp(b0.xy / b0.w, .01, .99), 4.).a * ${REFL_H.toFixed(1)};
  float D = clamp(h0 / R0.y, .2, 80.);
  float reach = D / (D + dist) * uFocal;
  vec3 Tp = normalize(V - N0 * dot(N0, V));
  float taps = mix(uTaps, max(2., floor(uTaps * .3)), smoothstep(.06, .01, al));
  taps = floor(taps + .5);
  float lat = al * nv * 1.5 * reach;
  // 거울상 위에서 표본이 늘어서는 방향. 표본마다 이 방향으로 길쭉한 영역을 읽어야 점무늬가 남지 않는다
  vec2 rs = vec2(textureSize(uRefl, 0));
  vec4 k0 = uReflMat * vec4(P + R0 * D, 1.), k1 = uReflMat * vec4(P + reflect(-V, normalize(N0 + Tp * .08)) * D, 1.);
  vec2 sd = (k1.xy / k1.w - k0.xy / k0.w) * rs; sd /= max(length(sd), 1e-4);
  vec2 su = vec2(-sd.y, sd.x) / rs; sd /= rs;
  // 가까이 선 사람은 먼 간판과 따로 찾는다. 그래야 비친 모습이 발밑에서부터 또렷하게 이어진다
  vec2 hd = -V.xz / max(length(V.xz), 1e-3), md = uMan - P.xz;
  float ahead = dot(md, hd), near = max(ahead, .03);
  bool man = ahead > -.5 && ahead < 7. && abs(md.x * hd.y - md.y * hd.x) < .8;
  vec3 eye = cameraPosition * vec3(1., -1., 1.); // 물속의 눈
  float back = length(P.xz - eye.xz) + D * length(R0.xz);
  vec3 B[8];
  if (man) for (int i = 0; i < 8; i++) B[i] = vec3((uBody[i].x - uMan.x) * hd.y - (uBody[i].z - uMan.y) * hd.x, uBody[i].yw);
  float jit = (ign(gl_FragCoord.xy, uFrame) - .5) * uJit;
  vec3 acc = vec3(0.);
  for (float i = 0.; i < 20.; i++) {
    if (i >= taps) break;
    float t = ((i + .5 + jit) / taps * 2. - 1.) * .985;
    float q = 1. - t * t, p = al * t / sqrt(q);
    vec3 H = normalize(N0 + Tp * p);
    vec3 Rd = reflect(-V, H);
    float nl = Rd.y;
    if (nl < .003) { Rd.y = .003 - nl * .25; nl = .003; }
    float vh = max(dot(V, H), 0.);
    float gap = al / (taps * q * sqrt(q)) * 4. * reach * uGap; // 기울기는 반사각에 두 배로 나타난다
    vec3 e = look(uReflMat * vec4(P + Rd * D, 1.), su, sd, lat, gap).rgb;
    if (man) {
      float k = near / max(dot(Rd.xz, hd), .05), r = k / (k + dist) * uFocal / reach;
      vec3 Q = P + Rd * k, u = Q - eye;
      vec4 m = look(uReflMat * vec4(Q, 1.), su, sd, lat * r, gap * r);
      vec2 q2 = vec2((Q.x - uMan.x) * hd.y - (Q.z - uMan.y) * hd.x, Q.y);
      float d = min(min(limb(q2, B[0], B[1]), limb(q2, B[2], B[3])), min(min(limb(q2, B[4], B[5]), limb(q2, B[5], B[6])), limb(q2, B[7], B[7] + vec3(0., .2, 0.))));
      // 윤곽 안이고, 그 자리의 높이가 배경보다 사람 쪽에 가까우면 사람이 비친 것이다
      float far = min(eye.y + u.y / length(u.xz) * back, ${REFL_H.toFixed(1)});
      e = mix(e, m.rgb, smoothstep(.09, .02, d) * smoothstep(.3, .65, (far - m.a * ${REFL_H.toFixed(1)}) / max(far - Q.y, .05)));
    }
    float w = (.022 + .978 * pow(1. - vh, 5.)) * g1(a2, nl) * g1(a2, nv) * vh / (nv * dot(N0, H));
    acc += min(e, vec3(36.)) * min(w, 1.);
  }
  c += acc / taps * uMirK * mix(.8, 1., film) * mix(ao, 1. - .5 * min(sole, 1.), pud) * mix(1., .8, iron);
  c += vec3(.5, .6, .65) * step_ * pud * .012;
  finish(c, P);
  // 물에 비친 상은 수면이 아니라 그 너머에 맺힌다 → 심도 계산용 거리를 음수로 적어 둔다
  float zs = -(viewMatrix * vec4(P, 1.)).z;
  oCol.a = -1. / (zs + D * mix(.2, 1., pud));
}`;
