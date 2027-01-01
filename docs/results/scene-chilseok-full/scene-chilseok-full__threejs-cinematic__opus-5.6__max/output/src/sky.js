// 하늘: 쪽빛 평붓 워시 + 북극성을 도는 은하수(번짐 + 흩뿌린 알갱이) + 별 궤적
// 하늘 장치는 카메라 회전만 따르고 위치는 무시한다. 숏 6이 끝나는 화면과 숏 1이 시작하는 화면이 같은 식에서 나온다.
import * as THREE from 'three';
import { mat, pass, blit, rt, quadGeo, grainGeo, mesh, fsGeo, rng, DEG, TAU, clamp, v3, rgb } from './core.js';
import { POLE_EL, C0, bandToPolar } from './band.js';

const RMAX = 150 * DEG;
export const POLE = v3(0, Math.sin(POLE_EL), -Math.cos(POLE_EL));
export const E2 = v3(0, Math.cos(POLE_EL), Math.sin(POLE_EL));

const SKYG = /* glsl */`
uniform vec3 uPole, uE2; uniform float uTheta, uTrail, uSmear;
vec3 cel(float r, float ph){ return cos(r)*uPole + sin(r)*(cos(ph)*vec3(1., 0., 0.) + sin(ph)*uE2); }
`;

const cb = Math.cos(C0), sb = Math.sin(C0);

// 오방색은 점으로만: 대부분 호분(흰 물감), 드물게 황, 청, 적
export const GRAIN_TINTS = ['#f6f0e0', '#e9edf6', '#cfdcf2', '#f2d894', '#9fc0ea', '#eab0a4'].map(rgb);
export const pickTint = (r) => { const k = r(); return k < 0.46 ? 0 : k < 0.72 ? 1 : k < 0.86 ? 2 : k < 0.925 ? 3 : k < 0.97 ? 4 : 5; };

// 붓을 튕긴 자국: 한 번 튕길 때마다 큰 방울에서 작은 방울로 흩어진다
export function spatter(n, seed, place) {
  const r = rng(seed), out = [];
  while (out.length < n) {
    const o = place(r);                                // {x, y, spread, dir}
    const k = 26 + Math.floor(r() * 90);
    for (let i = 0; i < k && out.length < n; i++) {
      const t = Math.pow(r(), 1.9);
      const along = t * o.spread * (r() < 0.82 ? 1 : -0.35);
      const side = r.gauss() * o.spread * (0.035 + 0.16 * t);
      const s = Math.pow(r(), 5.5) * (1 - t * 0.55);
      out.push([o.x + Math.cos(o.dir) * along - Math.sin(o.dir) * side, o.y + Math.sin(o.dir) * along + Math.cos(o.dir) * side, s, r(), pickTint(r)]);
    }
  }
  return out;
}

// 획 하나: 화면에서 p1 -> p0 로 그은 캡슐. 움직임이 빠르면 점이 붓획이 된다.
export const STREAK_VS = /* glsl */`
out vec3 vQ; out float vK; flat out float vSeed; flat out float vR;
void streak(vec4 p0, vec4 p1, float rad, float seed, float z){
  if (p0.w <= .01 || p1.w <= .01) { gl_Position = vec4(3., 3., 3., 1.); return; }
  vec2 h = uRes*.5, s0 = p0.xy/p0.w*h, s1 = p1.xy/p1.w*h, dv = s0 - s1;
  float L = length(dv); vec2 t = L > .05 ? dv/L : vec2(1., 0.);
  L = min(L, uRes.y*.35);
  float rr = max(rad, .62);
  vK = min(1., rad*rad/(rr*rr))*mix(1., 1./(1. + L/(3.*rr)), .72);
  rr += 1.; vR = rr;
  vec2 c = s0 - t*L*(.5 - position.x*.5) + t*position.x*rr + vec2(-t.y, t.x)*position.y*rr;
  vQ = vec3(position.x*(L*.5/rr + 1.), position.y, L*.5/rr);
  vSeed = seed;
  gl_Position = vec4(c/h, z, 1.);
}`;
export const STREAK_FS = /* glsl */`
in vec3 vQ; in float vK; flat in float vSeed; flat in float vR;
float drop(out float ring){
  float x = max(abs(vQ.x) - vQ.z, 0.)*sign(vQ.x), a = atan(vQ.y, x + 1e-4), d = length(vec2(x, vQ.y));
  float body = vQ.z > .25 ? mix(1., mix(.34, 1., sat(vQ.x/(vQ.z + 1.)*.5 + .5)), sat(vQ.z - .25)) : 1.;   // 꼬리로 갈수록 가늘어지는 붓획
  float aa = 1.25/vR, e = (1. - 1./vR)*(.90 + .07*sin(a*2. + vSeed*41.) + .045*sin(a*3. + vSeed*97.))*body;
  ring = smoothstep(e - .55, e - .12, d);
  return smoothstep(e + aa*.55, e - max(aa*.55, .10), d);
}`;

export function makeSky(renderer) {
  const S = {
    uPole: { value: POLE }, uE2: { value: E2 },
    uTheta: { value: 0 }, uTrail: { value: 0 }, uSmear: { value: 0 },
    uTint: { value: GRAIN_TINTS },
    uSkyLift: { value: 1 }, uHaze: { value: new THREE.Vector4(.34, .41, .53, 0) }, uStarAmt: { value: 1 }, uHor: { value: 0.0 }, uPair: { value: 1 },
  };

  // --- 쪽빛 워시 (방위 x 고도) ---
  const tSky = rt(2048, 1024, { wrapT: THREE.ClampToEdgeWrapping, wrap: THREE.RepeatWrapping });
  blit(renderer, pass(/* glsl */`
  vec4 N(vec2 p){ return texture(uNoise, p); }
  void main(){
    float az = vUv.x, el = vUv.y*120. - 30.;
    vec2 w = N(vec2(az*3., el/120.)).rg - .5;
    float broad = N(vec2(az*3., el/110.) + w*.22).r;
    float hair = N(vec2(az*2., el/11.) + w*.35).g;                       // 평붓이 지나간 결
    float e = el + (broad - .5)*34. + (hair - .5)*7.;
    vec3 c = mix(vec3(.300, .365, .465), vec3(.168, .224, .330), smoothstep(-4., 14., e));
    c = mix(c, vec3(.092, .128, .214), smoothstep(9., 34., e));
    c = mix(c, vec3(.046, .062, .112), smoothstep(28., 76., e));
    float pool = N(vec2(az*4., el/70.) + w*.5).r;
    c *= .80 + .38*smoothstep(.28, .74, pool);
    float tide = abs(pool - .56);                                        // 물때: 마른 물감의 가장자리
    c *= 1. - .10*smoothstep(.016, .0, tide)*smoothstep(.35, .6, hair);
    c *= .93 + .15*hair;
    c = mix(c, vec3(.250, .325, .450), smoothstep(-1., -12., el));       // 지평선 아래는 구름바다의 옅은 먹
    oCol = vec4(c, 1.);
  }`, {}, 'skyBake'), tSky);

  // --- 은하수 번짐 (북극성 중심 극좌표) ---
  const tPolar = rt(2048, 2048, { mip: true, aniso: 2 });
  blit(renderer, pass(/* glsl */`
  vec4 N(vec2 p){ return texture(uNoise, p); }
  void main(){
    vec2 q = (vUv*2. - 1.); float r = length(q)*${RMAX.toFixed(5)};
    if (r > ${RMAX.toFixed(5)}) { oCol = vec4(0.); return; }
    float ph = atan(q.y, q.x);
    vec3 d = vec3(sin(r)*cos(ph), sin(r)*sin(ph), cos(r));               // e1, e2, P
    vec3 b1 = vec3(${sb.toFixed(6)}, 0., ${cb.toFixed(6)}), m = vec3(${(-cb).toFixed(6)}, 0., ${sb.toFixed(6)});
    float l = atan(d.y, dot(d, b1))/TAU, c = degrees(asin(clamp(dot(d, m), -1., 1.)));
    vec2 w = N(vec2(l*5., c/80.)).rg - .5;
    float cc = c + w.x*17. + (N(vec2(l*13., c/26.)).g - .5)*6.;
    float core = exp(-cc*cc/27.), halo = exp(-cc*cc/165.);
    float hair = N(vec2(l*6., c/7.5) + w*.16).g;                         // 마른 붓의 비백
    float blot = N(vec2(l*11., c/34.) + w*.3).b;
    float I = halo*.34*(.6 + .8*hair) + core*(.14 + .78*smoothstep(.40, .82, hair*.62 + blot*.46));
    float rift = exp(-pow((cc + 1.6 + (N(vec2(l*6., .31)).r - .5)*15.)/1.9, 2.))*smoothstep(.38, .60, N(vec2(l*5., .77)).r);
    I *= 1. - .62*rift;
    vec3 col = mix(vec3(.250, .335, .520), vec3(.700, .745, .800), smoothstep(.16, .95, I));
    float wash = N(vec2(l*7., c/60.) + .4).r;
    col = mix(col, vec3(.935, .760, .735), smoothstep(.58, .74, wash)*.42*core);      // 연분홍 한 방울
    col = mix(col, vec3(.930, .835, .610), smoothstep(.42, .28, wash)*.36*core);      // 황토 한 방울
    I = clamp(I, 0., 1.);
    oCol = vec4(col*I, I);
  }`, {}, 'polarBake'), tPolar);

  // --- 배경 ---
  const bg = mesh(fsGeo, mat({
    name: 'skyBg', uniforms: { ...S, tSky: { value: tSky.texture }, tPolar: { value: tPolar.texture } },
    depthWrite: false,
    vs: /* glsl */`out vec3 vDir; void main(){ vDir = uSkyRot*vec3(position.xy*uSkyTan, -1.); gl_Position = vec4(position.xy, .99999, 1.); }`,
    fs: SKYG + /* glsl */`
    in vec3 vDir; uniform sampler2D tSky, tPolar; uniform float uSkyLift; uniform vec4 uHaze;
    void main(){
      vec3 d = normalize(vDir);
      float el = degrees(asin(clamp(d.y, -1., 1.))), az = atan(d.x, -d.z);
      vec3 c = textureLod(tSky, vec2(az/TAU + .5, (el + 30.)/120.), 0.).rgb*uSkyLift;
      float hz = textureLod(uNoise, vec2(az*.48, el*.011), 1.).r - .5;
      c = mix(c, uHaze.rgb, uHaze.a*exp(-max(el + hz*16., 0.)/15.));       // 지평선에 번진 담묵
      float r = acos(clamp(dot(d, uPole), -1., 1.)), ph = atan(dot(d, uE2), d.x) - uTheta;
      vec4 mw = vec4(0.);
      for (int i = 0; i < 4; i++) { float a = ph + uSmear*float(i)/3.; mw += textureLod(tPolar, .5 + .5*r/${RMAX.toFixed(5)}*vec2(cos(a), sin(a)), .5); }
      mw *= .25*smoothstep(-9., 6., el);
      c = c*(1. - mw.a*.66) + mw.rgb*.66;
      oCol = vec4(c, 1.); oInk = vec4(0.);
    }`,
  }), 10);

  // --- 은하수 알갱이 + 온 하늘의 잔별 ---
  const band = spatter(58000, 11, (r) => ({ x: r() < 0.72 ? r.range(-58, 78) * DEG : r.range(-Math.PI, Math.PI), y: r.gauss() * (r() < 0.62 ? 2.7 : 6.2) * DEG, spread: r.range(3, 14) * DEG, dir: (r() < 0.5 ? 0 : Math.PI) + r.gauss() * 0.42 }));
  const G = [], GB = [];
  for (const [l, c, s, sd, ti] of band) {
    const [R, ph] = bandToPolar(l, c);
    if (R > 130 * DEG || R < 6 * DEG) continue;
    G.push(R, ph, 0.52 + s * 4.3, sd); GB.push(ti, 0.42 + 0.58 * Math.pow(sd, 0.8), 1);
  }
  const rs = rng(5);
  for (let i = 0; i < 2600; i++) {
    const R = Math.acos(1 - rs() * 1.64), s = Math.pow(rs(), 6);
    G.push(R, rs() * TAU, 0.55 + s * 1.9, rs()); GB.push(pickTint(rs), 0.35 + 0.5 * rs(), 0);
  }
  const grains = mesh(grainGeo(G.length / 4, { aA: [new Float32Array(G), 4], aB: [new Float32Array(GB), 3] }), mat({
    name: 'skyGrains', blend: 'over', depthWrite: false, uniforms: S,
    vs: SKYG + STREAK_VS + /* glsl */`
    in vec4 aA; in vec3 aB; flat out vec3 vTint; out float vA; uniform vec3 uTint[6]; uniform float uStarAmt, uHor;
    void main(){
      float ph = aA.y + uTheta, tw = .78 + .22*sin(uT*.3141593*floor(5. + aA.w*10.) + aA.w*200.);
      vec3 d = cel(aA.x, ph);
      streak(uSkyVP*vec4(d, 0.), uSkyVPp*vec4(cel(aA.x, ph - uSmear*(.5 + aA.w)), 0.), aA.z*uPix*(.86 + .14*tw), aA.w, .99995);
      vTint = uTint[int(aB.x)]; vA = aB.y*tw*uStarAmt*smoothstep(uHor, uHor + .16, d.y);
    }`,
    fs: STREAK_FS + /* glsl */`flat in vec3 vTint; in float vA;
    void main(){ float ring; float a = drop(ring)*vK*vA; oCol = vec4(vTint*mix(.93, 1.03, ring)*a, a); oInk = vec4(0., 0., 0., a); }`,
  }), 12);

  // --- 별 궤적: 북극성을 도는 붓획 ---
  const SEG = 30, tp = [], ti = [];
  for (let i = 0; i <= SEG; i++) tp.push(i / SEG, -1, 0, i / SEG, 1, 0);
  for (let i = 0; i < SEG; i++) { const k = i * 2; ti.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  const rt2 = rng(21), TA = [], TB = [];
  const star = (R, ph, size, tint, alpha) => { TA.push(R, ph, size, rt2()); TB.push(tint, alpha); };
  for (let i = 0; i < 3800; i++) {
    const R = Math.acos(1 - Math.pow(rt2(), 0.86) * 1.30) + 0.012, m = Math.pow(rt2(), 3.2);
    star(R, rt2() * TAU, 0.75 + m * 2.1, pickTint(rt2), 0.26 + 0.38 * m + 0.18 * rt2());
  }
  // 북두칠성 (적경, 적위 -> 극좌표). 은하수의 반대편에 놓인다.
  for (const [ra, dec] of [[165.93, 61.75], [165.46, 56.38], [178.46, 53.69], [183.86, 57.03], [193.51, 55.96], [200.98, 54.93], [206.89, 49.31]]) {
    star((90 - dec) * DEG, -(ra - 10) * DEG, 3.3, 1, 0.95);
  }
  // 견우성(황)과 직녀성(백·연분홍): 은하수를 사이에 두고 마주 본다
  const gyeon = bandToPolar(-13 * DEG, 13.5 * DEG), jik = bandToPolar(3 * DEG, -14.5 * DEG);
  star(gyeon[0], gyeon[1], 5.4, 3, 1.0);
  star(jik[0], jik[1], 5.4, 5, 1.0);
  const tg = new THREE.InstancedBufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tp), 3));
  tg.setIndex(ti);
  tg.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(TA), 4));
  tg.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(TB), 2));
  tg.instanceCount = TA.length / 4;
  const trails = mesh(tg, mat({
    name: 'trails', blend: 'over', depthWrite: false, side: THREE.DoubleSide, uniforms: S,
    vs: SKYG + /* glsl */`
    in vec4 aA; in vec2 aB; out vec2 vS; out float vLen; flat out vec3 vT; flat out vec2 vB; uniform vec3 uTint[6]; uniform float uStarAmt;
    void main(){
      float s = position.x, len = uTrail*(.62 + .38*aA.w), R = aA.x;
      float rad = (aA.z*mix(1., .42, s*s))*uPix;
      float ph = aA.y + uTheta - s*len;
      vec3 d = cel(R, ph);
      vec4 a = uSkyVP*vec4(d, 0.), b = uSkyVP*vec4(cel(R, ph + .004), 0.);
      if (a.w < .02 || b.w < .02) { gl_Position = vec4(3., 3., 3., 1.); vS = vec2(0.); vLen = 0.; vT = vec3(0.); vB = vec2(0.); return; }
      vec2 h = uRes*.5, pa = a.xy/a.w*h, dv = b.xy/b.w*h - pa; dv /= max(length(dv), 1e-4);
      float arc = len*sin(R)*uRes.y/(2.*uSkyTan.y);                  // 화면 길이(대략, px)
      float cap = s < .001 ? rad : 0.;                                // 획의 첫머리는 둥글게
      pa += vec2(-dv.y, dv.x)*position.y*(rad + .6) + dv*cap;
      gl_Position = vec4(pa/h, .99993, 1.);
      vS = vec2(s, position.y); vLen = arc; vT = uTint[int(aB.x)]; vB = vec2(aA.w, aB.y*uStarAmt*smoothstep(.02, .24, d.y)*smoothstep(0., 7., arc));
    }`,
    fs: /* glsl */`
    in vec2 vS; in float vLen; flat in vec3 vT; flat in vec2 vB;
    void main(){
      float n = texture(uNoise, vec2(vS.x*vLen*.0016 + vB.x*7., vB.x*13. + vS.y*.012)).g;
      float dry = smoothstep(vS.x*.62 - .02, vS.x*.62 + .22, n);      // 꼬리로 갈수록 마른 붓
      float a = (1. - smoothstep(.35, 1., abs(vS.y)))*mix(1., .16, pow(sat(vS.x), .8))*mix(1., dry, .8)*smoothstep(1., .9, vS.x)*vB.y;
      oCol = vec4(vT*a, a*.85); oInk = vec4(0., 0., 0., a);
    }`,
  }), 11);

  // --- 도드라진 별 몇 개: 북극성, 북두칠성, 견우성, 직녀성 ---
  const MA = [0.0001, 0, 7.5, 0.31], MB = [1, 1];
  const nT = TA.length / 4;
  for (let i = nT - 9; i < nT; i++) { MA.push(TA[i * 4], TA[i * 4 + 1], i >= nT - 2 ? 9.5 : 4.2, TA[i * 4 + 3]); MB.push(TB[i * 2] + (i >= nT - 2 ? 10 : 0), i >= nT - 2 ? 1 : 0.8); }
  const marks = mesh(quadGeo(MA.length / 4, { aA: [new Float32Array(MA), 4], aB: [new Float32Array(MB), 2] }), mat({
    name: 'marks', blend: 'add', depthWrite: false, uniforms: S,
    vs: SKYG + /* glsl */`
    in vec4 aA; in vec2 aB; out vec2 vQ; flat out vec3 vT; flat out float vA, vSd; uniform vec3 uTint[6]; uniform float uStarAmt, uPair;
    void main(){
      vec3 d = cel(aA.x, aA.y + uTheta); float pr = step(9.5, aB.x); vec4 p = uSkyVP*vec4(d, 0.);
      if (p.w < .02) { gl_Position = vec4(3., 3., 3., 1.); return; }
      vQ = position.xy*7.; vT = uTint[int(aB.x - pr*10. + .5)]; vA = aB.y*mix(1., uPair, pr)*uStarAmt*smoothstep(0., .1, d.y)*(.9 + .1*sin(uT*.3141593*7. + aA.w*60.)); vSd = aA.w;
      gl_Position = vec4(p.xy/p.w + position.xy*7.*aA.z*uPix/(uRes*.5), .99994, 1.);
    }`,
    fs: /* glsl */`
    in vec2 vQ; flat in vec3 vT; flat in float vA, vSd;
    void main(){
      float a = atan(vQ.y, vQ.x), d = length(vQ), e = .86 + .10*sin(a*3. + vSd*50.) + .07*sin(a*5. + vSd*20.);
      float k = smoothstep(e, e - .35, d) + exp(-d*d*.16)*.30 + exp(-d*.62)*.16*smoothstep(7., 4., d);
      oCol = vec4(mix(vT, vec3(1.), smoothstep(e, e - .6, d)*.6)*k*vA, 0.); oInk = vec4(0.);
    }`,
  }), 13);

  // --- 상현달: 종이를 비워 남긴 흰 달, 둘레로 달무리가 번진다 ---
  const MU = { uMoonDir: { value: v3(0, .1, -1).normalize() }, uMoonR: { value: 2.3 * DEG }, uMoonA: { value: 0 }, uMoonTilt: { value: -.42 } };
  const moon = mesh(new THREE.PlaneGeometry(2, 2), mat({
    name: 'moon', blend: 'over', depthWrite: false, uniforms: { ...S, ...MU },
    vs: /* glsl */`
    uniform vec3 uMoonDir; uniform float uMoonR; out vec2 vQ;
    void main(){
      vec4 p = uSkyVP*vec4(uMoonDir, 0.); vQ = position.xy*7.;
      if (p.w < .02) { gl_Position = vec4(3., 3., 3., 1.); return; }
      gl_Position = vec4(p.xy/p.w + vQ*tan(uMoonR)/uSkyTan, .99993, 1.);
    }`,
    fs: /* glsl */`
    in vec2 vQ; uniform float uMoonA, uMoonTilt;
    void main(){
      float d = length(vQ), n = texture(uNoise, vQ*.11 + .2).r, n2 = texture(uNoise, vQ*.36 + .6).g, aa = fwidth(d);
      vec2 r = vec2(cos(uMoonTilt)*vQ.x - sin(uMoonTilt)*vQ.y, sin(uMoonTilt)*vQ.x + cos(uMoonTilt)*vQ.y);
      float disc = 1. - smoothstep(1. - aa, 1. + aa, d + (n2 - .5)*.035), term = smoothstep(-.07, .10, r.x + (n - .5)*.30);
      float o = max(d - 1., 0.), g = (exp(-o*1.25)*.36 + exp(-o*.50)*.20)*smoothstep(7., 3.2, d + (n - .5)*2.)*mix(.62, 1., smoothstep(-2.5, 2., r.x));
      vec3 col = vec3(.74, .82, .95)*g; float a = g*.72;
      col = mix(col, vec3(.270, .340, .480), disc*(1. - term)*.62); a = mix(a, .8, disc*(1. - term)*.62);
      vec3 lit = vec3(.985, .968, .915)*(.89 + .13*smoothstep(.34, .58, n2));
      col = mix(col, lit, disc*term); a = mix(a, 1., disc*term);
      oCol = vec4(col, a)*uMoonA; oInk = vec4(0., 0., 0., a*uMoonA);
    }`,
  }), 13);
  const celDir = ([r, ph], out) => { const a = ph + S.uTheta.value, s = Math.sin(r); return out.copy(POLE).multiplyScalar(Math.cos(r)).addScaledVector(E2, s * Math.sin(a)).add(v3(s * Math.cos(a), 0, 0)); };
  return { S, MU, moon, pairDir: [(o) => celDir(gyeon, o), (o) => celDir(jik, o)], bg, grains, trails, marks, tSky: tSky.texture, tPolar: tPolar.texture, list: [bg, grains, trails, marks, moon] };
}
