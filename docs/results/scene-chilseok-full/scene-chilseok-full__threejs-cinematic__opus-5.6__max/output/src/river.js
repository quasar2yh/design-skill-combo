// 은하수 강: 다리 아래를 흘러 북쪽 하늘의 은하수로 일어선다. 번짐 한 겹 + 붓으로 튕긴 알갱이.
import * as THREE from 'three';
import { mat, mesh, grainGeo, rng, lerp, smooth } from './core.js';
import { spatter, GRAIN_TINTS, STREAK_VS, STREAK_FS } from './sky.js';
import { RIVER_Y, L, deckY, deckHalf } from './bridge.js';

// 강줄기 (JS 와 GLSL 이 같은 식)
export const riverX = (z) => { const k = Math.max(0, -z - 24); return 0.265 * k - 9 * Math.sin(k * 0.021) * Math.exp(-k * 0.004) - 7 * Math.sin(Math.max(0, z) * 0.030); };
export const riverW = (z) => 20 + 12 * smooth(-60, -420, z) + 3 * Math.sin(z * 0.05);
const GL = /* glsl */`
vec3 river(float u, float z){
  float k = max(0., -z - 24.);
  float x = .265*k - 9.*sin(k*.021)*exp(-k*.004) - 7.*sin(max(0., z)*.030);
  float w = 20. + 12.*smoothstep(-60., -420., z) + 3.*sin(z*.05);
  float r = max(0., -z - 170.)/250.;
  return vec3(x + u*w, ${RIVER_Y.toFixed(1)} + r*r*50., z);
}`;

export function makeRiver() {
  const R = { uRiverAmt: { value: 1 }, uTint: { value: GRAIN_TINTS }, uGrainAmt: { value: 1 }, uMaxPx: { value: 6.5 } };
  // --- 번짐 ---
  const nu = 20, nz = 130, P = [], I = [];
  for (let j = 0; j <= nz; j++) { const t = j / nz, z = lerp(95, -430, Math.pow(t, 1.5)); for (let i = 0; i <= nu; i++) P.push(i / nu * 2 - 1, 0, z); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; I.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I);
  const bed = mesh(g, mat({
    name: 'riverBed', blend: 'over', depthWrite: false, side: THREE.DoubleSide, uniforms: R,
    vs: GL + /* glsl */`out vec2 vU; out vec3 vW; void main(){ vU = vec2(position.x*1.25, position.z); vW = river(vU.x, position.z); gl_Position = projectionMatrix*viewMatrix*vec4(vW, 1.); }`,
    fs: /* glsl */`in vec2 vU; in vec3 vW; uniform float uRiverAmt;
    vec4 N(vec2 p){ return texture(uNoise, p); }
    void main(){
      float u = vU.x, v = vU.y*.0055 - uW*.010, d = length(uCam - vW), nr = smoothstep(24., 84., d);   // 발밑 가까운 물결은 옅게 풀린다
      vec2 w = N(vec2(u*.22 + .1, v*1.1)).rg - .5;
      float uu = u + w.x*mix(.16, .34, nr);
      float hair = N(vec2(uu*1.15, v*.55) + w.y*.12).g, hair2 = N(vec2(uu*3.1 + .4, v*.9 + .2)).g, blot = N(vec2(uu*.55 + .7, v*1.6)).b;
      float core = exp(-uu*uu*5.2), halo = exp(-uu*uu*1.7);
      float soft = N(vec2(uu*.42 + .3, v*.8)).r;
      float I = halo*(.16 + .38*mix(.30, smoothstep(.35, .75, hair), nr)) + core*(.10 + .66*mix(.08 + .22*smoothstep(.34, .70, soft), smoothstep(.46, .84, hair*.55 + blot*.30 + hair2*.22), .06 + .94*nr));
      vec3 c = mix(vec3(.100, .142, .250), vec3(.560, .625, .715), smoothstep(.12, .90, I));
      float wash = N(vec2(u*.5, v*.8) + .4).r;
      c = mix(c, vec3(.900, .760, .740), smoothstep(.60, .74, wash)*.35*core);
      c = mix(c, vec3(.900, .815, .610), smoothstep(.42, .28, wash)*.30*core*(.35 + .65*nr));
      float a = clamp(halo*.95 + I*.35, 0., .96)*smoothstep(1.24, .70, abs(u) + (hair - .5)*.35)*uRiverAmt;
      a *= smoothstep(-430., -330., vW.z)*smoothstep(95., 70., vW.z);
      c = mix(c, vec3(.27, .34, .47), (1. - exp(-d*.0022))*.6);
      oCol = vec4(c*a, a); oInk = vec4(0., 0., 0., a);
    }`,
  }), 20);

  // --- 알갱이 ---
  const A = [], B = [];
  const add = (n, seed, z0, z1, k, cap) => {
    for (const [x, y, s, sd, ti] of spatter(n, seed, (r) => ({ x: r.gauss() * (r() < 0.6 ? 0.26 : 0.52), y: r.range(0, 1), spread: r.range(0.03, 0.12), dir: Math.PI / 2 + r.gauss() * 0.9 }))) {
      A.push(x, y, (0.028 + s * 0.20) * k, sd); B.push(z0, z1, ti, cap);
    }
  };
  add(20000, 31, -150, 85, 1, 1);
  add(11000, 32, -430, -110, 1.9, 1);
  const grains = mesh(grainGeo(A.length / 4, { aA: [new Float32Array(A), 4], aB: [new Float32Array(B), 4] }), mat({
    name: 'riverGrains', blend: 'over', depthWrite: false, uniforms: R,
    vs: GL + STREAK_VS + /* glsl */`
    in vec4 aA, aB; flat out vec3 vTint; out float vA; uniform vec3 uTint[6]; uniform float uGrainAmt, uMaxPx;
    void main(){
      float len = aB.y - aB.x, f = fract(aA.y + uW*.016*(.6 + .8*aA.w)*(235./len)), z = aB.x + f*len;
      vec3 p = river(aA.x*1.35, z);
      p.y += .25 + 2.1*fract(aA.w*7.3)*fract(aA.w*7.3) + .18*sin(uW*.7 + aA.w*50.);
      p.x += .5*sin(uW*.35 + aA.w*90.);
      vec4 v = viewMatrix*vec4(p, 1.), c0 = projectionMatrix*v, c1 = uVPp*vec4(p, 1.);
      float rpx = aA.z*projectionMatrix[1][1]*uRes.y*.5/max(-v.z, .2), tw = .72 + .28*sin(uW*(1.2 + aA.w*3.) + aA.w*200.);
      float al = (.46 + .54*aA.w)*tw*min(1., rpx/(.55*uPix));
      streak(c0, c1, clamp(rpx, .55*uPix, uMaxPx*uPix), aA.w, c0.z/c0.w);
      vTint = uTint[int(aB.z)];
      vA = al*uGrainAmt*smoothstep(0., .08, f)*smoothstep(1., .92, f)*smoothstep(1.6, 4., -v.z);
    }`,
    fs: STREAK_FS + /* glsl */`flat in vec3 vTint; in float vA;
    void main(){ float ring; float a = drop(ring)*vK*vA; if (a < .003) discard; oCol = vec4(vTint*mix(.93, 1.03, ring)*a, a); oInk = vec4(0., 0., 0., a); }`,
  }), 21);

  // --- 다리 둘레에 떠오르는 빛 먼지 ---
  const r = rng(63), D = [], E = [];
  for (let i = 0; i < 1500; i++) { D.push(r.range(-46, 46), r(), r.range(-34, 30), r()); E.push(0.012 + Math.pow(r(), 5) * 0.050, r() < 0.5 ? 0 : 1 + Math.floor(r() * 5)); }
  const motes = mesh(grainGeo(1500, { aA: [new Float32Array(D), 4], aB: [new Float32Array(E), 2] }), mat({
    name: 'motes', blend: 'over', depthWrite: false, uniforms: R,
    vs: STREAK_VS + /* glsl */`
    in vec4 aA; in vec2 aB; flat out vec3 vTint; out float vA; uniform vec3 uTint[6]; uniform float uGrainAmt, uMaxPx;
    void main(){
      float f = fract(aA.y + uW*.022*(.5 + aA.w));
      vec3 p = vec3(aA.x + .8*sin(uW*.4 + aA.w*70.), mix(-6., 11., f), aA.z + .6*cos(uW*.33 + aA.w*40.));
      vec4 v = viewMatrix*vec4(p, 1.), c0 = projectionMatrix*v, c1 = uVPp*vec4(p, 1.);
      float rpx = aB.x*projectionMatrix[1][1]*uRes.y*.5/max(-v.z, .2);
      streak(c0, c1, clamp(rpx, .5*uPix, uMaxPx*uPix), aA.w, c0.z/c0.w);
      vTint = uTint[int(aB.y)]; vA = (.35 + .5*aA.w)*(.6 + .4*sin(uW*2.1 + aA.w*90.))*uGrainAmt*smoothstep(0., .1, f)*smoothstep(1., .75, f)*min(1., rpx/(.5*uPix))*smoothstep(1.2, 3.5, -v.z);
    }`,
    fs: STREAK_FS + /* glsl */`flat in vec3 vTint; in float vA;
    void main(){ float ring; float a = drop(ring)*vK*vA; if (a < .003) discard; oCol = vec4(vTint*a, a); oInk = vec4(0., 0., 0., a); }`,
  }), 26);

  // --- 다리 밑칠: 새들 사이로 비치는 쪽빛 먹 바탕 (가까운 숏에서만) ---
  const dp = [], di = [], ND = 160;
  for (let i = 0; i <= ND; i++) { const x = lerp(-L - .6, L + .6, i / ND); for (const k of [-1, 1]) dp.push(x, deckY(x) - .17, k * (deckHalf(x) - .05)); if (i < ND) { const a = i * 2; di.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(dp), 3)); dg.setIndex(di);
  const under = mesh(dg, mat({
    name: 'underDeck', side: THREE.DoubleSide, paint: true,
    vs: /* glsl */`out vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }`,
    fs: /* glsl */`in vec3 vW; void main(){ vec4 n = texture(uNoise, vW.xz*vec2(.13, .31)), m = texture(uNoise, vW.xz*vec2(.5, 1.3));
      if (abs(vW.x) > ${(L - .2).toFixed(1)} + (n.r - .5)*4.) discard;
      vec3 c = mix(vec3(.105, .135, .215), vec3(.235, .300, .425), smoothstep(.34, .68, n.r*.6 + m.g*.4)); c = air(c, length(uCam - vW)); oCol = vec4(c, 1.); oInk = vec4(0.); }`,
  }), 0);
  return { R, bed, grains, motes, under, list: [bed, grains, motes, under] };
}

// 강둑의 구름과 다리 양 끝을 받치는 구름 덩이
export function bankList() {
  const r = rng(404), out = [];
  const put = (x, y, z, w, tone, line = 0.8, alpha = 1, h = 1) => out.push({ x, y, z, w, h, cell: Math.floor(r() * 6), tone, line, seed: r(), flip: r() < 0.5 ? -1 : 1, alpha });
  const mist = (x, y, z, w, tone, alpha) => out.push({ x, y, z, w, h: 0.55, cell: 6 + (r() < 0.5 ? 0 : 1), tone, line: 0, seed: r(), flip: 1, alpha });
  for (const s of [-1, 1]) {
    for (let z = 46; z > -250; z -= lerp(9, 24, Math.min(1, Math.max(0, -z / 220)))) {
      const e = riverX(z) + s * (riverW(z) + 4), far = Math.min(1, Math.max(0, -z / 250));
      put(e + s * r.range(0, 5), RIVER_Y - 1.6, z + r.range(-3, 3), r.range(6, 9) * (1 + far), 0.72);
      put(e + s * r.range(11, 18), RIVER_Y - 1.8, z + r.range(-4, 4), r.range(10, 14) * (1 + far), 0.84);
      if (r() < 0.8) put(e + s * r.range(27, 42), RIVER_Y - 2.2, z + r.range(-5, 5), r.range(15, 22) * (1 + far * 0.6), 0.92);
      if (r() < 0.6) put(e + s * r.range(56, 92), RIVER_Y - 2.6, z + r.range(-6, 6), r.range(22, 32), 0.90);
      if (r() < 0.7) mist(e + s * r.range(0, 14), RIVER_Y - 1, z + r.range(-4, 4), r.range(14, 22), 0.7, 0.55);
    }
    // 다리 끝
    for (let i = 0; i < 7; i++) put(s * (L + r.range(-1, 9)), r.range(-4.4, -2.8), r.range(-9, 2), r.range(6, 9), 0.86, 0.8);
    for (let i = 0; i < 5; i++) put(s * (L + [-3.5, 0, 3.5, 6.5, 10][i]), [-5.0, -3.6, -2.9, -3.2, -3.8][i], r.range(2.6, 6), r.range(5.5, 7.5), 0.94, 0.9);
    for (let i = 0; i < 4; i++) mist(s * (L + r.range(-5, 5)), -2.6, r.range(-5, 5), r.range(6, 9), 0.9, 0.6);
  }
  return out;
}
