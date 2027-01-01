// 구름: 비늘처럼 겹친 둥근 송이를 붓으로 그린 '구름 도장'을 아틀라스에 구워 두고, 장면에서는 도장만 찍는다.
import * as THREE from 'three';
import { mat, pass, blit, rt, quadGeo, mesh, rng, clamp, v3 } from './core.js';

const CELLS = 8, CW = 1024, CH = 512;      // 2열 x 4행 (마지막 두 칸은 선 없는 안개)
export const CLOUD_CELLS = 6;

export function bakeClouds(renderer) {
  const t = rt(CW * 2, CH * 4, { mip: true, aniso: 4 });
  const puffs = Array.from({ length: 48 }, () => new THREE.Vector4());
  const m = pass(/* glsl */`
  uniform vec4 uPf[48]; uniform int uN; uniform float uSeed, uMist;
  vec4 N(vec2 p){ return texture(uNoise, p); }
  void main(){
    vec2 p = vec2(vUv.x*2. - 1., vUv.y);
    vec4 n1 = N(p*.42 + uSeed*.137), n2 = N(p*1.25 + uSeed*.311);
    if (uMist > .5) {
      vec2 q = vec2(p.x*.16, p.y*.62) + (N(p*.21 + uSeed*.137).rg - .5)*.16;
      float f = textureLod(uNoise, q*.9 + uSeed, 1.5).r*.72 + textureLod(uNoise, q*2.2 + uSeed*2., 1.5).g*.28;
      float env = smoothstep(.98, .10, abs(p.x) + (n1.g - .5)*.35)*smoothstep(.02, .45, p.y)*smoothstep(.98, .48, p.y);
      float a = smoothstep(.30, .74, f)*env;
      oCol = vec4(.55 + .45*n2.r, 0., n2.b, a);
      return;
    }
    vec2 wp = p + (n1.rg - .5)*.075 + (n2.rg - .5)*.030;
    float tone = 0., line = 0., al = 0.;
    for (int i = 0; i < 48; i++) {
      if (i >= uN) break;
      vec4 f = uPf[i];
      vec2 e = (wp - f.xy)/f.z;
      float d = length(e) - 1.;
      if (d > .4) continue;
      float lost = smoothstep(.47, .62, N(f.xy*.37 + e*.07 + f.w).g);          // 물에 풀려 사라진 윤곽
      float soft = mix(.035, .34, lost);
      float in_ = smoothstep(soft, -soft*.6, d);
      float g = dot(e, vec2(.26, .965));
      // 바림: 윤곽 안쪽은 종이를 비우고, 송이 속으로 들어갈수록 옅은 먹이 번진다
      float rim = smoothstep(-.92, .0, d + (n2.r - .5)*.22);
      float t = mix(.40, 1., rim*rim)*mix(.50, 1., smoothstep(-.85, .55, g));
      t *= .88 + .24*n2.b;
      float cov = in_*smoothstep(-1.05, -.10, g + (n1.b - .5)*.5);             // 아래쪽은 뒤의 송이에 녹아든다
      tone = mix(tone, t, max(cov, in_*step(al, .02)));
      float press = smoothstep(.02, .80, g)*(1. - lost);                       // 붓을 누른 곳은 굵게
      float w = .026*press*(.30 + 1.4*n2.g);
      float ln = smoothstep(w + .020, w*.25, abs(d + .010))*smoothstep(.0, .30, press);
      line = max(line*(1. - cov), ln*.9);
      al = max(al, in_);
    }
    float base = smoothstep(.02, .50, p.y + (n1.r - .5)*.34);
    al *= base*smoothstep(1., .78, abs(p.x) + (n1.g - .5)*.22)*smoothstep(.995, .93, abs(p.x))*smoothstep(.99, .92, p.y);
    oCol = vec4(tone*mix(.62, 1., base), line, n2.b, al);
  }`, { uPf: { value: puffs }, uN: { value: 0 }, uSeed: { value: 0 }, uMist: { value: 0 } }, 'cloudBake');

  for (let c = 0; c < CELLS; c++) {
    const r = rng(900 + c * 37);
    // 뭉게구름의 뼈대: 큰 몸통 둘레에 작은 송이가 반쯤 묻혀 있다. 뒤의 높은 몸통부터 앞의 낮은 몸통 순서로 그린다.
    const L = [];
    const put = (x, y, rad) => { if (L.length < 48 && Math.abs(x) + rad < 0.96 && y + rad < 0.95) L.push([x, y, rad, r() * 9]); };
    const hill = (cx, cy, R, lobes, spread) => {
      const k = [];
      for (let i = 0; i < lobes; i++) {
        const a = Math.PI * ((i + 0.5) / lobes) + r.range(-0.10, 0.10);
        k.push([cx + Math.cos(a) * R * spread * r.range(0.92, 1.08), cy + Math.sin(a) * R * 0.80 * r.range(0.92, 1.06), R * r.range(0.30, 0.46) * (0.80 + 0.35 * Math.sin(a))]);
      }
      k.sort((p, q) => q[1] - p[1]);
      for (const p of k) put(...p);
      put(cx + R * r.range(-0.06, 0.06), cy, R * 0.86);
      put(cx - R * r.range(0.42, 0.62), cy + R * r.range(-0.06, 0.14), R * r.range(0.36, 0.46));
      put(cx + R * r.range(0.40, 0.62), cy + R * r.range(-0.10, 0.10), R * r.range(0.34, 0.46));
    };
    const lean = r.range(-0.24, 0.24);
    hill(lean, 0.20, r.range(0.30, 0.37), 8, 0.86);
    hill(lean - r.range(0.34, 0.44), 0.13, r.range(0.19, 0.26), 7, 0.9);
    hill(lean + r.range(0.34, 0.44), 0.12, r.range(0.18, 0.25), 7, 0.9);
    hill(lean + r.range(-0.16, 0.16), 0.06, r.range(0.19, 0.24), 7, 1.05);
    L.forEach((q, i) => puffs[i].set(q[0], q[1], q[2], q[3]));
    m.uniforms.uN.value = L.length;
    m.uniforms.uSeed.value = 1.7 + c * 2.31;
    m.uniforms.uMist.value = c >= CLOUD_CELLS ? 1 : 0;
    blit(renderer, m, t, [(c % 2) * CW, Math.floor(c / 2) * CH, CW, CH]);
  }
  t.scissorTest = false;
  m.dispose();
  return t.texture;
}

export const CLOUD_FS = /* glsl */`
uniform sampler2D tCloud; uniform vec3 uCloudLit, uCloudMid, uCloudDark;
in vec2 vQ; flat in vec4 vC; in float vFade;   // vC: 칸, 밝기, 선 굵기, 씨앗
void main(){
  float cell = vC.x;
  vec2 uv = vQ*.5 + .5;
  vec2 g = uv + (texture(uNoise, uv*.5 + vC.w).rg - .5)*.045*sin(uT*.3141593 + vC.w*9.);
  g = clamp(g, .004, .996);
  vec4 t = texture(tCloud, (vec2(mod(cell, 2.), floor(cell*.5)) + g)*vec2(.5, .25));
  float a = t.a*vFade; if (a < .004) discard;
  float k = t.r*vC.y;
  vec3 c = mix(uCloudDark, uCloudMid, smoothstep(.02, .48, k));
  c = mix(c, uCloudLit, smoothstep(.42, .98, k));
  c *= 1. - t.g*vC.z*.62;
  oCol = vec4(c*a, a);
  oInk = vec4(0., 0., 0., a);
}`;

// 지평선의 구름 고리. 하늘 장치에 붙어 있어 숏 1과 숏 6에서 같은 그림이 된다.
export function horizonClouds(tCloud, CU) {
  const r = rng(77), A = [], B = [], C = [];
  const mist = (n, el, w, h, speed, tone, alpha) => {
    for (let i = 0; i < n; i++) {
      A.push(((i + r.range(-0.4, 0.4)) / n) * 360 - 180, el + r.range(-0.8, 0.8), w * r.range(0.8, 1.3), h * r.range(0.8, 1.2));
      B.push(CLOUD_CELLS + (i & 1), tone, 0, r()); C.push(speed, r() < 0.5 ? -1 : 1, alpha);
    }
  };
  const layer = (n, el, eh, w, h, speed, tone, line) => {
    for (let i = 0; i < n; i++) {
      const ww = w * r.range(0.8, 1.3);
      A.push(((i + r.range(-0.35, 0.35)) / n) * 360 - 180, el + r.range(-eh, eh), ww, h * r.range(0.8, 1.25) * (ww / w));
      B.push(Math.floor(r() * CLOUD_CELLS), tone * r.range(0.86, 1.08), line, r());
      C.push(speed * r.range(0.92, 1.08), r() < 0.5 ? -1 : 1, 1);
    }
  };
  layer(42, 3.6, 1.0, 9, 3.9, 1.5, 0.48, 0.30);
  mist(18, 1.6, 20, 4.2, 1.9, 0.50, 0.75);
  layer(38, 1.6, 1.0, 12, 5.0, 2.5, 0.60, 0.45);
  mist(16, -0.6, 24, 5.0, 3.0, 0.62, 0.75);
  layer(32, -1.0, 1.1, 15.5, 6.4, 4.0, 0.74, 0.65);
  mist(14, -3.0, 28, 6.0, 4.8, 0.74, 0.7);
  layer(28, -4.6, 1.2, 20, 8.0, 6.2, 0.88, 0.8);
  mist(12, -6.0, 34, 7.0, 7.2, 0.86, 0.7);
  layer(22, -9.4, 1.2, 26, 10.5, 9.0, 0.98, 0.9);
  const n = A.length / 4;
  const g = quadGeo(n, { aA: [new Float32Array(A), 4], aB: [new Float32Array(B), 4], aC: [new Float32Array(C), 3] });
  const m = mat({
    name: 'horizonClouds', blend: 'over', depthWrite: false,
    uniforms: { tCloud: { value: tCloud }, ...CU },
    vs: /* glsl */`
    in vec4 aA, aB; in vec3 aC; out vec2 vQ; flat out vec4 vC; out float vFade;
    uniform float uCloudT, uCloudLift, uCloudAmt;
    void main(){
      float az = mod(aA.x - aC.x*uCloudT + 180., 360.) - 180.;
      float el = aA.y + uCloudLift;
      float breathe = 1. + .07*sin(uCloudT*.55*aC.x/3. + aB.w*40.);
      az = radians(az); el = radians(el);
      vec3 d = vec3(sin(az)*cos(el), sin(el), -cos(az)*cos(el));
      vec3 R = vec3(cos(az), 0., sin(az)), Up = cross(R, d);
      vec2 q = position.xy; q.y = q.y*.5 + .5;
      vec3 w = d + R*q.x*tan(radians(aA.z))*aC.y + Up*(q.y - .25)*2.*tan(radians(aA.w))*breathe;
      vec4 c = uSkyVP*vec4(w, 0.);
      gl_Position = vec4(c.xy, c.w*.99990, c.w);
      vQ = position.xy; vC = aB; vFade = uCloudAmt*aC.z;
    }`,
    fs: CLOUD_FS,
  });
  return mesh(g, m, 14);
}

// 은하수 강가와 다리 양 끝을 받치는 세계 속 구름. 카메라를 향해 서고, 매 프레임 먼 것부터 그린다.
export function bankClouds(tCloud, CU, list) {
  const n = list.length;
  const A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 4);
  const g = quadGeo(n, { aA: [A, 4], aB: [B, 4], aC: [C, 4] });
  const m = mat({
    name: 'bankClouds', blend: 'over', depthWrite: false,
    uniforms: { tCloud: { value: tCloud }, ...CU, uBankAmt: { value: 1 }, uNear: { value: 7 }, uBankTint: { value: v3(1, 1, 1) } },
    vs: /* glsl */`
    in vec4 aA, aB, aC; out vec2 vQ; flat out vec4 vC; out float vFade; out float vD;
    uniform float uBankAmt, uNear;
    void main(){
      vec3 c = aA.xyz; c.x += sin(uW*.11 + aB.w*30.)*.9; c.z += sin(uW*.09 + aB.w*50.)*.7;
      vec3 to = uCam - c; to.y = 0.; float d = length(to); to /= max(d, .01);
      vec3 R = vec3(to.z, 0., -to.x);
      vec3 w = c + R*position.x*aA.w*aC.y + vec3(0, 1, 0)*(position.y*.5 + .5 - .25)*aA.w*aC.x;
      vec4 v = viewMatrix*vec4(w, 1.);
      gl_Position = projectionMatrix*v;
      vQ = position.xy; vC = aB; vD = d;
      vFade = uBankAmt*aC.z*smoothstep(uNear*.35, uNear, d);
    }`,
    fs: /* glsl */`in float vD; uniform vec3 uBankTint;` + CLOUD_FS.replace('oCol = vec4(c*a, a);', `
      vec3 Lp = uLamp - vec3(0.); c = mix(c, uAir, 1. - exp(-vD*uAirK)); c *= uBankTint; oCol = vec4(c*a, a);`),
  });
  const o = mesh(g, m, 24);
  const order = list.map((_, i) => i), key = new Float32Array(n);
  o.userData.sort = (cam) => {
    for (let i = 0; i < n; i++) { const q = list[i]; key[i] = (q.x - cam.x) ** 2 + (q.z - cam.z) ** 2; }
    order.sort((a, b) => key[b] - key[a]);
    for (let k = 0; k < n; k++) {
      const q = list[order[k]], i = k * 4;
      A[i] = q.x; A[i + 1] = q.y; A[i + 2] = q.z; A[i + 3] = q.w;
      B[i] = q.cell; B[i + 1] = q.tone; B[i + 2] = q.line; B[i + 3] = q.seed;
      C[i] = q.h; C[i + 1] = q.flip; C[i + 2] = q.alpha; C[i + 3] = 0;
    }
    for (const a of ['aA', 'aB', 'aC']) g.attributes[a].needsUpdate = true;
  };
  return o;
}
