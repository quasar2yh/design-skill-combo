// 까치와 까마귀. 워커가 계산한 키프레임을 정점 셰이더에서 캣멀롬으로 이어 그린다 (인스턴싱 수천 마리).
import * as THREE from 'three';
import { mat, mesh, quadGeo, v3, clamp, lerp, smooth } from './core.js';
import { STREAK_VS, STREAK_FS } from './sky.js';
import { N_BIRDS, BIRD } from './bridge.js';
import workerSrc from './flock.worker.js';

// ---- 새 한 마리 (앞이 +z, 단위 m, 날개를 편 자세) ----
function birdGeo(hi) {
  const P = [], A = [], I = [];
  const put = (x, y, z, part, s = 0, c = 0) => { P.push(x, y, z); A.push(part, s, c); return P.length / 3 - 1; };
  // 몸통: 꼬리 밑동에서 부리 끝까지 고리를 이어 만든다 [z, y, rx, ry]
  const R = hi
    ? [[-.108, .004, .010, .007], [-.085, .002, .022, .017], [-.050, -.003, .037, .034], [-.010, -.007, .046, .045], [.030, -.006, .046, .046], [.062, .002, .037, .039], [.088, .015, .027, .029], [.108, .026, .0265, .0265], [.128, .031, .0255, .0255], [.146, .030, .018, .018], [.155, .027, .009, .010], [.196, .019, .0015, .002]]
    : [[-.100, .004, .012, .009], [-.030, -.005, .043, .041], [.040, -.004, .044, .045], [.095, .020, .026, .027], [.140, .030, .022, .022], [.190, .020, .002, .002]];
  const seg = hi ? 10 : 5, base = [];
  R.forEach(([z, y, rx, ry], i) => { for (let k = 0; k < seg; k++) { const a = (k / seg) * Math.PI * 2; const q = put(Math.cos(a) * rx, y + Math.sin(a) * ry, z, i >= R.length - (hi ? 2 : 1) ? 3 : 0, i / (R.length - 1), k / seg); if (!k) base.push(q); } });
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < seg; k++) { const a = base[i] + k, b = base[i] + (k + 1) % seg, c = base[i + 1] + k, d = base[i + 1] + (k + 1) % seg; I.push(a, b, c, b, d, c); }
  // 꼬리: 가운데 깃이 가장 긴 까치 꼬리
  const T = hi ? 5 : 1, tl = -.085;
  for (let f = 0; f < T; f++) {
    const u = T > 1 ? f / (T - 1) * 2 - 1 : 0, len = .235 * (1 - .42 * Math.abs(u)), w0 = .010, w1 = hi ? .015 : .034, dx = u * .034, yy = .004 - Math.abs(u) * .004;
    const a = put(u * .012 - w0, yy, tl, 2, 0, u), b = put(u * .012 + w0, yy, tl, 2, 0, u), c = put(dx * .9 - w1, yy, tl - len * .62, 2, .62, u), d = put(dx * .9 + w1, yy, tl - len * .62, 2, .62, u), e = put(dx, yy, tl - len, 2, 1, u);
    I.push(a, c, b, b, c, d, c, e, d);
  }
  // 날개: s 는 어깨에서 끝, c 는 앞전에서 뒷전. 바깥쪽은 손가락처럼 갈라진 첫째날개깃
  const wing = (side) => {
    const ns = hi ? 20 : 4, nc = hi ? 2 : 1, g = [];
    const lead = (s) => .052 + .032 * Math.sin(Math.min(s / .42, 1) * Math.PI / 2) - .135 * Math.pow(Math.max(0, (s - .42) / .58), 1.7);
    const chord = (s) => lerp(.118, .030, smooth(.50, 1, s)) + (hi ? .016 * Math.abs(Math.sin(s * Math.PI * 10)) * (.5 + s) : 0);
    for (let i = 0; i <= ns; i++) { const s = i / ns; for (let j = 0; j <= nc; j++) { const c = j / nc; g.push(put(side * (.026 + .375 * s), .020 + .010 * Math.sin(c * Math.PI) * (1 - s * .6), lead(s) - chord(s) * c, 1, s * side, c)); } }
    for (let i = 0; i < ns; i++) for (let j = 0; j < nc; j++) { const a = g[i * (nc + 1) + j], b = a + 1, c = a + nc + 1, d = c + 1; side > 0 ? I.push(a, b, c, b, d, c) : I.push(a, c, b, b, c, d); }
  };
  wing(1); wing(-1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
  geo.setAttribute('aP', new THREE.BufferAttribute(new Float32Array(A), 3));
  geo.setIndex(I);
  geo.computeVertexNormals();
  return geo;
}

const VS = /* glsl */`
in float aI; in vec3 aP;
uniform highp sampler2D tAnim, tSlot; uniform vec4 uAnim; uniform vec4 uFeet[4]; uniform float uHover, uPerch;
out vec3 vN, vW, vL; flat out vec4 vB; out vec3 vP; flat out float vPx, vGlow, vPart; out float vFlash;
vec4 key(int f, int i){ int l = f*${N_BIRDS} + i; return texelFetch(tAnim, ivec2(l & 2047, l >> 11), 0); }
void main(){
  int i = int(aI + .5);
#ifndef FREE
  vec4 s0 = texelFetch(tSlot, ivec2((i*2) & 2047, (i*2) >> 11), 0), s1 = texelFetch(tSlot, ivec2((i*2 + 1) & 2047, (i*2 + 1) >> 11), 0);
#else
  vec4 s1;
#endif
  float seed = s1.y, F = uAnim.z;
#ifdef FREE
  seed = h11(aI*.37 + 3.1); s1 = vec4(step(.6, h11(aI*1.7)), seed, 0., 0.);
  float r0 = mix(7., 30., h11(aI*2.3)), w0 = mix(.9, 1.5, h11(aI*3.1))*mix(9., 12., seed)/r0*(h11(aI*5.3) < .5 ? -1. : 1.), a0 = aI*2.39 + uW*w0;
  vec3 cc = vec3((h11(aI*7.7) - .5)*52., mix(3., 15., pow(h11(aI*9.1), 1.6)), (h11(aI*11.3) - .5)*26. - 7.);
  vec3 P = cc + vec3(cos(a0)*r0, 1.6*sin(a0*1.7 + aI), sin(a0)*r0*.62);
  vec3 V = vec3(-sin(a0)*r0, 2.7*cos(a0*1.7 + aI), cos(a0)*r0*.62)*w0, G = vec3(-cos(a0)*r0, 0., -sin(a0)*r0*.62)*w0*w0;
  float st = 0., sp = length(V); vec4 s0 = vec4(P, 0.);
#else
  float u = clamp((uT - uAnim.x)/uAnim.y, 0., F - 1.001); int f = int(u); float k = u - float(f);
  vec4 a = key(max(f - 1, 0), i), b = key(f, i), c = key(f + 1, i), d = key(min(f + 2, int(F) - 1), i);
  vec3 q2 = 2.*a.xyz - 5.*b.xyz + 4.*c.xyz - d.xyz, q3 = 3.*b.xyz - a.xyz - 3.*c.xyz + d.xyz;
  vec3 P = .5*(2.*b.xyz + (c.xyz - a.xyz)*k + q2*k*k + q3*k*k*k);
  vec3 V = .5*((c.xyz - a.xyz) + 2.*q2*k + 3.*q3*k*k)/uAnim.y;
  vec3 G = (c.xyz - 2.*b.xyz + a.xyz)/(uAnim.y*uAnim.y);
  float st = mix(b.w, c.w, k), sp = length(V);
#endif

  // 앉은 새: 숨 쉬듯 오르내리고, 발이 닿으면 살짝 눌린다
  float w = uW, ph = seed*61.;
  vec3 dock = vec3(sin(1.5708 - s0.w + .10*sin(w*.9 + ph))*1., 0., 0.);
  float yaw = s0.w + .09*sin(w*1.1 + ph);
  dock = vec3(cos(yaw), .05*sin(w*1.3 + ph*1.7), -sin(yaw));
  P.y += st*.022*sin(w*(1.6 + seed) + ph);
  for (int j = 0; j < 4; j++) { vec2 e = P.xz - uFeet[j].xy; P.y -= st*uFeet[j].z*.055*exp(-dot(e, e)*9.); }

  vec3 fw = normalize(mix(V/max(sp, .01) + vec3(0., .0, 1e-3), dock, smoothstep(.15, .9, st)));
  vec3 lat = G - fw*dot(G, fw);
  vec3 up = normalize(mix(vec3(0., 14., 0.) + clamp(lat*.55, -16., 16.), vec3(0., 1., 0.), st));
  vec3 rt = normalize(cross(up, fw)); up = cross(fw, rt);

  // 날갯짓
  float hz = mix(4.6, 5.8, seed)*6.2832, t = uT*hz + ph;
  float glide = smoothstep(.35, .75, sin(uT*1.7 + ph)*.5 + .5)*(1. - st);
  float climb = clamp(V.y*.05 + length(G)*.006, 0., 1.);
  float amp = mix(mix(.95, .16, glide) + climb*.35, 0., st);
  float top = s1.z, hov = (w*hz*.42 + ph);
  float sA = mix(.52, .13 + .20*smoothstep(.80, 1., sin(w*.8 + ph*3.)), top)*uHover;
  float a1 = mix(.16 + amp*sin(t), mix(.10, -.02, top) + sA*sin(hov), st);
  float a2 = mix(-.12 + amp*.75*sin(t - 1.15), mix(-.05, -.16, top) + sA*.8*sin(hov - 1.1), st);
  vec3 p = position, n = normal;
  float fold = st*mix(.12, .52, top), near = 0.;
#ifndef FREE
  for (int j = 0; j < 4; j++) { vec2 e = P.xz - uFeet[j].xy; near = max(near, step(.01, uFeet[j].x*uFeet[j].x)*smoothstep(1.5, .9, length(e))); }
#endif
  float stir = smoothstep(.955, .995, sin(w*(.55 + .3*seed) + ph*7.))*(1. - near)*smoothstep(5.6, 6.8, distance(uCam, P)), perch = st*top*uPerch*(1. - stir);      // 이따금 한두 마리가 날개를 편다
  a1 = mix(a1, .55 + .45*sin(w*19. + ph), stir*uPerch*top*st); a2 = mix(a2, .12 + .30*sin(w*19. + ph - 1.1), stir*uPerch*top*st);
  if (aP.x > .5 && aP.x < 1.5) {
    float sd = sign(p.x), x = abs(p.x), l1 = min(x, .160) - .026, l2 = max(x - .160, 0.)*(1. - fold*.55);
    float c1 = cos(a1), s1_ = sin(a1), c2 = cos(a1 + a2), s2 = sin(a1 + a2);
    float ang = x < .160 ? a1 : a1 + a2;
    p = vec3(sd*(.026 + l1*c1 + l2*c2), p.y*cos(ang) + .020*(1. - cos(ang)) + l1*s1_ + l2*s2, p.z - l2*fold*1.1 - l1*fold*.25);
    n = vec3(-sd*sin(ang), cos(ang), 0.) + vec3(0., 0., n.z*.3);
    n = normalize(n);
    float s = abs(aP.y), c = aP.z;                                     // 접은 날개: 어깨에서 꼬리 밑까지 몸 옆에 붙는다
    vec3 q = vec3(sd*(.043*(1. - .62*s*s) + .006*c*(1. - s)), .030 - .046*c*(1. - .55*s) + .004*s, .062 - .262*s - .050*c*(1. - s*.6));
    p = mix(p, q, perch); n = normalize(mix(n, vec3(sd*1., .55 - .5*c, .05), perch));
  }
  if (aP.x > 1.5 && aP.x < 2.5) { p.y += aP.y*(.030*sin(t*.5)*(1. - st) + .012*sin(w*2. + ph)*st); p.x *= mix(1.25, .9, st); }
  float pc = st*uPerch; P.y += pc*top*.022;
  if (aP.x < .5 || aP.x > 2.5) { float hd = smoothstep(.055, .12, p.z); p.y += hd*pc*top*(.013 + .007*sin(w*.9 + ph*2.)); p.z -= hd*pc*top*.034; p.x += hd*pc*top*.018*sin(w*.63 + ph*3.); }   // 고개를 들고 두리번거린다
  float lg = uAnim.w*smoothstep(18.72 + seed*.34, 19.05 + seed*.34, uT), sz = 1. - .96*lg; vGlow = smoothstep(.0, .7, lg);   // 숏 6: 새가 빛 알갱이가 되어 은하수에 섞인다
  vec3 W = P + sz*(rt*p.x + up*p.y + fw*p.z)*mix(${BIRD.toFixed(2)}, 1.10, uPerch)*(.90 + .2*seed)*mix(1., .86, s1.x < .5 ? 1. : 0.);
  vN = rt*n.x + up*n.y + fw*n.z;
  vW = W; vL = position; vP = aP; vPart = aP.x; vB = vec4(s1.x, seed, st, s1.w);
  vec4 mv = viewMatrix*vec4(W, 1.);
  vPx = .55*${BIRD.toFixed(2)}*projectionMatrix[1][1]*uRes.y*.5/max(-mv.z, .1);
  vFlash = sin(t - 1.6);
  gl_Position = projectionMatrix*mv;
}`;

const FS = /* glsl */`
in vec3 vN, vW, vL, vP; flat in vec4 vB; flat in float vPx, vGlow, vPart; in float vFlash;
uniform vec3 uUnder; uniform float uBirdLit;
void main(){
  vec3 V = normalize(uCam - vW), N = normalize(vN); if (dot(N, V) < 0.) N = -N;
  float crow = step(.5, vB.x), px = vPx, part = vPart;
  vec3 blk = mix(vec3(.070, .082, .128), vec3(.056, .062, .094), crow), wht = vec3(.925, .915, .885);
  vec3 alb = blk; float rim = .55;
  float detail = smoothstep(26., 90., px);
  if (part < .5) {                                          // 몸통: 까치는 배와 어깨가 희다
    float belly = smoothstep(.006, -.006, vL.y + .004 + (vL.z - .01)*.10)*smoothstep(.052, .034, vL.z)*smoothstep(-.090, -.074, vL.z);
    alb = mix(alb, wht, belly*(1. - crow));
    float eye = smoothstep(.0052, .0036, length(vec2(vL.z - .134, vL.y - .036)))*step(.012, abs(vL.x));
    alb = mix(alb, vec3(.9, .86, .74), eye*detail*.9);
  } else if (part < 1.5) {
    float s = abs(vP.y), c = vP.z, fe = abs(fract(s*10.) - .5)*2.;
    vec3 blu = mix(vec3(.105, .190, .330), blk, .25);
    alb = mix(blu, alb, smoothstep(.25, .0, c)*.6);
    alb = mix(alb, wht, (1. - crow)*smoothstep(.30, .22, s)*smoothstep(.86, .62, c)*smoothstep(.02, .10, s + c*.2));   // 어깨의 흰 무늬
    float tip = smoothstep(.50, .60, s)*mix(1., smoothstep(.98, .86, s)*.85 + .15, .6);
    alb = mix(alb, wht, (1. - crow)*tip*mix(1., smoothstep(.95, .80, c), detail));                                     // 첫째날개깃의 흰 면
    alb *= 1. - detail*.45*smoothstep(.80, .97, fe)*smoothstep(.10, .5, c);
    // 날개 끝의 흰 반사: 날개가 빛을 스치는 순간만
    float fl = smoothstep(.55, 1., s)*smoothstep(.35, .95, vFlash)*(1. - vB.z*.75);
    alb = mix(alb, vec3(1., .985, .95), fl*mix(.75, .62, crow));
    rim = .35;
  } else if (part < 2.5) { alb = mix(vec3(.080, .165, .215), vec3(.070, .125, .250), vP.y); alb = mix(alb, blk, crow); }
  else alb = vec3(.055, .060, .085);
  vec3 C = paint(alb, N, V, vW, vL*9. + vB.y*7., rim);
  C += uUnder*max(0., -N.y*.75 + .25)*(.25 + alb);          // 아래 은하수에서 올라오는 빛
  C += vec3(.16, .20, .30)*pow(1. - sat(dot(N, V)), 3.)*.8;
  // 멀리서 본 다리: 윗줄은 달빛을 받고 아래로 갈수록 먹이 짙어진다. 흰 무늬는 군데군데만 남긴다.
  float far = vB.z*smoothstep(70., 26., px);
  C = mix(C, mix(vec3(.30, .36, .47), vec3(.060, .072, .112), smoothstep(.0, .55, vB.w))*(.72 + .55*luma(C)) + luma(C)*.10*step(.72, vB.y), far*.82);
  float dist = length(uCam - vW);
  C = mix(alb*uBirdLit + uUnder*.25, C, smoothstep(5., 18., px));   // 아주 작은 새는 먹점 하나
  C = air(C, dist);
  C = mix(C, mix(vec3(.96, .93, .85), vec3(.84, .90, .98), step(.6, vB.y)), vGlow);
  oCol = vec4(C, 1.);
  float id = 17. + floor(vB.y*14.99);
  vec3 nv = mat3(viewMatrix)*N;
  oInk = inkTag(nv, id, smoothstep(34., 120., px)*.85*(1. - vGlow));
}`;

export function makeFlock() {
  const Fk = {
    tAnim: { value: null }, tSlot: { value: null }, uAnim: { value: new THREE.Vector4(0, 1, 2, 0) },
    uFeet: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uHover: { value: 1 }, uPerch: { value: 0 },
    uUnder: { value: v3(0.16, 0.19, 0.24) }, uBirdLit: { value: 1.25 },
  };
  const o = { U: Fk, ready: false, slots: null, group: new THREE.Group() };
  const make = (hi) => {
    const g = birdGeo(hi), idx = new Float32Array(N_BIRDS);
    const at = new THREE.InstancedBufferAttribute(idx, 1); at.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aI', at); g.instanceCount = 0;
    const m = mesh(g, mat({ name: hi ? 'birdHi' : 'birdLo', vs: VS, fs: FS, uniforms: Fk, side: THREE.DoubleSide, paint: true }), 0);
    o.group.add(m);
    return m;
  };
  o.hi = make(true); o.lo = make(false);
  // 다리에 앉지 않고 둘레를 도는 새들
  const NF = 150, fg = birdGeo(false); fg.setAttribute('aI', new THREE.InstancedBufferAttribute(Float32Array.from({ length: NF }, (_, i) => i + 1), 1)); fg.instanceCount = NF;
  o.free = mesh(fg, mat({ name: 'birdFree', vs: VS, fs: FS, uniforms: Fk, side: THREE.DoubleSide, paint: true, defines: { FREE: 1 } }), 0);
  o.group.add(o.free);
  o.group.matrixAutoUpdate = false;

  // 숏 6: 새가 빛 알갱이로 바뀌어 붓획을 그으며 은하수로 모여든다
  const all = Float32Array.from({ length: N_BIRDS }, (_, i) => i);
  o.glint = mesh(quadGeo(N_BIRDS, { aI: [all, 1] }), mat({
    name: 'glint', blend: 'over', depthWrite: false, uniforms: Fk,
    vs: /* glsl */`uniform highp sampler2D tAnim; uniform vec4 uAnim;` + STREAK_VS + /* glsl */`
    in float aI; flat out vec3 vT; out float vA;
    vec3 key(int f, int i){ int l = f*${N_BIRDS} + i; return texelFetch(tAnim, ivec2(l & 2047, l >> 11), 0).xyz; }
    vec3 at(float T, int i){ float F = uAnim.z, u = clamp((T - uAnim.x)/uAnim.y, 0., F - 1.001); int f = int(u); float k = u - float(f);
      vec3 a = key(max(f - 1, 0), i), b = key(f, i), c = key(f + 1, i), d = key(min(f + 2, int(F) - 1), i);
      return .5*(2.*b + (c - a)*k + (2.*a - 5.*b + 4.*c - d)*k*k + (3.*b - a - 3.*c + d)*k*k*k); }
    void main(){
      int i = int(aI + .5); float seed = h11(aI*.37 + 1.3), s2 = h11(aI*1.91 + 4.), on = smoothstep(18.70 + s2*.34, 18.98 + s2*.34, uT)*(1. - smoothstep(19.62 + seed*.18, 19.80 + seed*.17, uT));
      if (on < .01) { gl_Position = vec4(3., 3., 3., 1.); return; }
      vec3 p = at(uT, i), q = at(uT - .030, i); vec4 v = viewMatrix*vec4(p, 1.); float z = max(-v.z, 1.);
      if (v.z > -1.) { gl_Position = vec4(3., 3., 3., 1.); return; }
      streak(projectionMatrix*v, uVPp*vec4(q, 1.), mix(1.1, 3.1, pow(seed, 3.))*uPix*mix(1.25, .9, smoothstep(40., 120., z)), seed, 0.); vec4 c = projectionMatrix*v; gl_Position.z = c.z/c.w;
      vT = seed < .5 ? vec3(.965, .942, .880) : seed < .74 ? vec3(.914, .930, .965) : seed < .88 ? vec3(.812, .863, .950) : seed < .94 ? vec3(.949, .847, .580) : vec3(.918, .690, .643);
      vA = on*(.55 + .45*s2);
    }`,
    fs: STREAK_FS + /* glsl */`flat in vec3 vT; in float vA; void main(){ float ring; float a = drop(ring)*max(vK, .5)*vA; if (a < .004) discard; oCol = vec4(vT*a, a); oInk = vec4(0., 0., 0., a); }`,
  }), 27);
  o.group.add(o.glint);

  const tex = (d, w, h) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
  const worker = new Worker(URL.createObjectURL(new Blob([workerSrc], { type: 'text/javascript' })));
  o.done = new Promise((res, rej) => {
    worker.onerror = (e) => rej(new Error(e.message));
    worker.onmessage = ({ data }) => {
      const sl = new Float32Array(2048 * Math.ceil((N_BIRDS * 2) / 2048) * 4); sl.set(data.slots);
      o.slots = data.slots; o.ms = data.ms;
      Fk.tSlot.value = tex(sl, 2048, sl.length / 8192);
      o.A = { t: tex(data.gather.data, data.gather.w, data.gather.h), v: [data.gather.t0, data.gather.dt, data.gather.frames] };
      o.B = { t: tex(data.scatter.data, data.scatter.w, data.scatter.h), v: [data.scatter.t0, data.scatter.dt, data.scatter.frames] };
      o.ready = true; worker.terminate(); res(o);
    };
  });
  o.posAt = (i, T) => { const [t0, dt, n] = o.A.v, f = Math.min(n - 1, Math.max(0, Math.round((T - t0) / dt))), k = (f * N_BIRDS + i) * 4, d = o.A.t.image.data; return [d[k], d[k + 1], d[k + 2]]; };
  // 어느 새를 자세한 모형으로 그릴지: 숏마다 한 번만 고른다
  let last = '';
  o.select = (key, near) => {
    if (!o.ready || key === last) return; last = key;
    const H = o.hi.geometry.attributes.aI, Lo = o.lo.geometry.attributes.aI; let a = 0, b = 0;
    for (let i = 0; i < N_BIRDS; i++) { const k = i * 8; if (near && near(o.slots[k], o.slots[k + 1], o.slots[k + 2], i)) H.array[a++] = i; else Lo.array[b++] = i; }
    H.needsUpdate = Lo.needsUpdate = true;
    o.hi.geometry.instanceCount = a; o.lo.geometry.instanceCount = b;
    o.hi.visible = a > 0; o.lo.visible = b > 0;
  };
  o.clip = (c) => { if (!o.ready) return; const k = c === 'B' ? o.B : o.A; Fk.tAnim.value = k.t; Fk.uAnim.value.set(k.v[0], k.v[1], k.v[2], c === 'B' ? 1 : 0); o.glint.visible = c === 'B'; };
  return o;
}
