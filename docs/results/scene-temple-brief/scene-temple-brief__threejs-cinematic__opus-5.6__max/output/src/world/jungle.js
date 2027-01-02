// 밀림: 잎 하나하나가 실제로 휘어진 면이다. 몇 가지 그루를 만들어 두고 인스턴스로 심는다.
import * as THREE from 'three';
import { make } from '../materials.js';
import { STONE_FN } from '../glsl/common.js';
import { rng, fbm, clamp, mix, sstep } from '../lib/rng.js';
import { TubeBuilder, resample } from '../lib/geo.js';
import { groundH } from './ground.js';
import { barkMat } from './roots.js';
import { CFG } from '../quality.js';
import { lighten } from '../lib/lod.js';

export const groundMat = () => make({ vs: /* glsl */`attribute vec4 aBake; varying vec3 vP,vN; varying vec4 vBake; void main(){ vP=position; vN=normal; vBake=aBake; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
  fs: STONE_FN + /* glsl */`varying vec3 vP,vN; varying vec4 vBake; void main(){ vec3 N=normalize(vN); vec2 u=vP.xz; vec4 s=texture2D(tStone,u*.55), s2=texture2D(tStone,u*2.1+.3), ms=texture2D(tMoss,u*1.3), m=texture2D(tNoise,u*.13), m2=texture2D(tNoise,u*.9);
  vec3 a=mix(vec3(.030,.023,.014),vec3(.085,.064,.038),s2.a*.6+m2.g*.5); float mo=smoothstep(.42,.70,m.r+.35*(m2.g-.5)+.25*(ms.r-.5)); a=mix(a,mix(vec3(.014,.022,.005),vec3(.070,.092,.020),ms.r*ms.a*1.6),mo); float we=smoothstep(.02,-.14,vP.y); a*=mix(1.,.45,we); vec2 sl=mix((s.gb*2.-1.)*1.3+(s2.gb*2.-1.),(ms.gb*2.-1.)*1.8,mo);
  Surf f; f.P=vP; f.N=normalize(N-vec3(sl.x,0.,sl.y)*.8); f.V=normalize(uCam-vP); f.N=normalize(f.N+f.V*max(0.,.02-dot(f.N,f.V))); f.alb=a; f.rough=mix(.92,.38,we); f.metal=0.; f.thin=0.; vec4 bk=clamp(vBake,0.,1.); f.bake=bk*bk*.55; f.bake.w=bk.w; f.ao=bk.w*(.5+.5*s.r); gl_FragColor=vec4(applyFog(shade(f),vP),1.); }`, zone: 0 });

// ---------------------------------------------------------------- 잎 재질
const VS = /* glsl */`
attribute vec4 aLf, aLs, iPs, iQ, iCo; varying vec3 vP, vN; varying vec4 vLf, vLs, vCo;
vec3 qr(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void main(){ vec3 p=iPs.xyz+qr(iQ,position*iPs.w); vN=qr(iQ,normal); float f=aLf.z*iCo.z*iPs.w; float a=uT*1.15+p.x*.55+p.z*.35, b=uT*2.9+aLs.x*17.+p.y*1.3;
  p+=vec3(sin(a)*.045+sin(a*2.3+1.)*.018,-.012*sin(a*1.3+.6),cos(a*.8+.7)*.030)*f+vec3(.35,1.,.3)*sin(b)*.010*f*aLf.z;
  vP=p; vLf=aLf; vLs=aLs; vCo=iCo; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const FS = /* glsl */`
varying vec3 vP, vN; varying vec4 vLf, vLs, vCo;
void main(){ vec3 N=normalize(vN); float bk=gl_FrontFacing?0.:1.; if(bk>.5) N=-N; float sd=fract(vLs.x*7.13+vCo.x*3.71), s2=fract(sd*17.3+vCo.x*5.1); vec4 n=texture2D(tNoise,vLf.xy*.9+sd*3.), n2=texture2D(tNoise,vP.xz*.9+vP.yy*.7);
  float blade=step(vLf.w,.5), dead=step(1.5,vLf.w); float ay=abs(vLf.y);
  vec3 a=mix(vec3(.011,.040,.009),vec3(.048,.112,.018),clamp(vCo.x*.75+sd*.45-.1,0.,1.))*(.72+.56*n.g); float ro=.34+.22*n.r, th=.85;
  // 잎맥: 주맥과 비스듬한 측맥, 그 사이는 살짝 부푼다
  float vk=vLs.y, sv=(vLf.x-ay*.85)*vk, fw=fwidth(sv); float ph=fract(sv)-.5; float det=smoothstep(.55,.12,fw)*blade; float side=smoothstep(.075,.02,abs(ph))*smoothstep(.0,.03,ay); float mid=smoothstep(.014,.005,ay);
  vec3 T=dFdx(vP)*dFdy(vLf.x)-dFdy(vP)*dFdx(vLf.x); float tl=length(T); T=tl>1e-9?T/tl:vec3(1.,0.,0.); vec3 B=cross(N,T);
  N=normalize(N+B*(sin(ph*6.283)*.20*det)+T*(mid*sign(vLf.y+1e-5)*.25*det*0.)+(n2.rgb-.5)*.10);
  a=mix(a,a*1.5+vec3(.020,.030,.006),max(side*.55,mid*.9)*det);
  // 벌레 먹은 자리, 누렇게 마른 가장자리
  float old=smoothstep(.86,1.,s2)*(1.-step(.95,vCo.w)); a=mix(a,mix(vec3(.16,.13,.022),vec3(.085,.048,.018),n.b),blade*old*smoothstep(.35,.75,n.r+ay*.6)); a=mix(a,vec3(.035,.026,.010),smoothstep(.62,.78,n.b)*.5*blade*(1.-step(.95,vCo.w)));
  a=mix(a,a*vec3(1.25,1.18,1.30)+.006,bk*blade*.7); ro=mix(ro,.62,bk*.8);
  if(vLf.w>.5&&dead<.5){ a=mix(vec3(.035,.055,.016),vec3(.060,.048,.022),sd)*(.7+.5*n.g); th=.1; ro=.55; }
  if(dead>.5){ a=mix(mix(vec3(.070,.036,.013),vec3(.135,.082,.026),sd),vec3(.085,.100,.020),step(.80,s2))*(.55+.8*n.g); th=.35; ro=.6; }
  Surf f; f.P=vP; f.N=N; f.V=normalize(uCam-vP); f.N=normalize(f.N+f.V*max(0.,.04-dot(f.N,f.V))); f.alb=a; f.rough=clamp(ro-.10*vCo.w,.16,.95); f.metal=0.; f.thin=th; float oc=vLs.z*vCo.y; f.bake=vec4(oc*(.42+.34*N.y+.20*N.z),0.,0.,.9); f.ao=.35+.65*vLs.z;
  gl_FragColor=vec4(applyFog(shade(f),vP),1.); }`;
let LEAF = null; const leafMat = () => (LEAF ||= make({ vs: VS, fs: FS, zone: 0, side: THREE.DoubleSide }));

// ---------------------------------------------------------------- 잎 지오메트리
const V3 = THREE.Vector3; const tab = (T) => (v) => { let i = 0; while (i < T.length - 2 && v > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], f = clamp((v - a[0]) / (b[0] - a[0]), 0, 1), e = f * f * (3 - 2 * f) * 0.5 + f * 0.5; return [mix(a[1], b[1], e), mix(a[2], b[2], e)]; };
const OUT = { // [v, 안쪽, 바깥쪽] (길이 1 기준)
  taro: tab([[-0.34, 0.10, 0.115], [-0.30, 0.045, 0.19], [-0.20, 0.022, 0.30], [-0.06, 0.008, 0.385], [0, 0, 0.405], [0.12, 0, 0.415], [0.3, 0, 0.375], [0.5, 0, 0.285], [0.7, 0, 0.175], [0.87, 0, 0.07], [1, 0, 0.0]]),
  paddle: tab([[0, 0, 0.015], [0.05, 0, 0.07], [0.16, 0, 0.125], [0.45, 0, 0.15], [0.75, 0, 0.13], [0.92, 0, 0.07], [1, 0, 0]]),
  heart: tab([[-0.18, 0.06, 0.07], [-0.14, 0.02, 0.24], [0, 0, 0.40], [0.2, 0, 0.42], [0.5, 0, 0.28], [0.8, 0, 0.10], [1, 0, 0]]),
  lance: tab([[0, 0, 0.02], [0.2, 0, 0.13], [0.45, 0, 0.17], [0.75, 0, 0.10], [1, 0, 0]]),
};
class Leaves {
  constructor() { this.p = []; this.f = []; this.s = []; this.i = []; }
  vert(P, lx, ly, flex, part, seed, vein, ao) { this.p.push(P.x, P.y, P.z); this.f.push(lx, ly, flex, part); this.s.push(seed, vein, ao, 0); return this.p.length / 3 - 1; }
  /** 잎몸. o 붙는 점, d 뻗는 방향, n 윗면 법선, 길이 len. 끝으로 갈수록 bend(rad)만큼 처진다 */
  blade(o, d, n, len, out, { N = 9, M = 3, v0 = 0, bend = 0.9, cup = 0.2, ruf = 0.03, seed = 0, vein = 7, fx = 0.6, ao = 1, tear = 0, part = 0 } = {}) {
    d = d.clone().normalize(); n = n.clone().addScaledVector(d, -n.dot(d)).normalize(); const S = new V3().crossVectors(n, d); const C = [], D = [], U = []; const c = o.clone(); const P = new V3();
    for (let i = 0; i <= N; i++) { const v = v0 + (1 - v0) * (i / N); const a = bend * Math.pow(Math.max(0, v), 1.25); const di = d.clone().multiplyScalar(Math.cos(a)).addScaledVector(n, -Math.sin(a)), ni = n.clone().multiplyScalar(Math.cos(a)).addScaledVector(d, Math.sin(a)); if (v <= 0) c.copy(o).addScaledVector(d, v * len); else if (i > 0) c.addScaledVector(di, Math.min(v, (1 - v0) / N) * len); C.push(c.clone()); D.push(di); U.push(ni); }
    for (const s of [-1, 1]) { let prev = -1;
      for (let i = 0; i <= N; i++) { const v = v0 + (1 - v0) * (i / N); const [a, b] = out(v); const row = this.p.length / 3; const tr = tear ? Math.sin(i * 12.9 + seed * 31 + s * 4) : 0;
        for (let j = 0; j <= M; j++) { const q = j / M, y = mix(a, b, q); const z = cup * y * (1 - 0.35 * q) + ruf * Math.sin(v * 15 + seed * 9 + s * 2) * q * q + (tear ? -Math.abs(tr) * tear * q * q : 0); P.copy(C[i]).addScaledVector(S, s * y * len).addScaledVector(U[i], z * len); this.vert(P, v, s * y, fx + 0.5 * Math.max(0, v) + 0.25 * q, part, seed, vein, ao * (0.82 + 0.18 * q)); }
        if (prev >= 0) for (let j = 0; j < M; j++) { const k = prev + j, l = row + j; if (tear && tr > 0.55 && j > 0) continue; if (s > 0) this.i.push(k, l, k + 1, k + 1, l, l + 1); else this.i.push(k, k + 1, l, k + 1, l + 1, l); }
        prev = row; } }
  }
  stem(pts, r0, r1, { seed = 0, f0 = 0, f1 = 0.6, ao0 = 0.35, ao1 = 1, sides = 5 } = {}) {
    const c = new THREE.CatmullRomCurve3(pts), n = Math.max(4, pts.length * 3); let prev = -1; const A = new V3(0.3, 0.1, 1);
    for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPoint(t), T = c.getTangent(t); const X = new V3().crossVectors(T, A).normalize(), Y = new V3().crossVectors(T, X); const r = mix(r0, r1, t), row = this.p.length / 3; for (let k = 0; k <= sides; k++) { const a = (k / sides) * Math.PI * 2; this.vert(p.clone().addScaledVector(X, Math.cos(a) * r).addScaledVector(Y, Math.sin(a) * r), t, 0.3, mix(f0, f1, t * t), 1, seed, 1, mix(ao0, ao1, t)); } if (prev >= 0) for (let k = 0; k < sides; k++) this.i.push(prev + k, prev + k + 1, row + k, prev + k + 1, row + k + 1, row + k); prev = row; }
    return c;
  }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('aLf', new THREE.Float32BufferAttribute(this.f, 4)); g.setAttribute('aLs', new THREE.Float32BufferAttribute(this.s, 4)); g.setIndex(this.i); g.computeVertexNormals(); return g; }
}
const dirOf = (az, el) => new V3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
// 큰 토란(코끼리귀)
function taro(seed, K = 7, H = 1.0) { const R = rng(seed), G = new Leaves(); for (let i = 0; i < K; i++) { const az = i * 2.4 + R.range(-0.3, 0.3), h = H * R.range(0.55, 1.1) * (0.6 + 0.4 * i / K), r = H * R.range(0.28, 0.62); const o = new V3(Math.cos(az) * r, h, Math.sin(az) * r); G.stem([new V3(Math.cos(az) * 0.04, 0, Math.sin(az) * 0.04), new V3(Math.cos(az) * r * 0.32, h * 0.55, Math.sin(az) * r * 0.32), o], 0.020 * H, 0.009 * H, { seed: R(), f1: 0.7 }); const el = R.range(-1.05, -0.45); G.blade(o, dirOf(az + R.range(-0.3, 0.3), el), dirOf(az, el + 1.57), H * R.range(0.50, 0.82), OUT.taro, { N: 11, M: 4, v0: -0.34, bend: R.range(0.35, 0.8), cup: R.range(0.05, 0.25), ruf: 0.018, seed: R(), vein: 6.5, fx: 0.7, ao: mix(0.62, 1, i / K) }); } return G.geometry(); }
// 바나나/헬리코니아: 바람에 찢긴 긴 잎
function paddle(seed, K = 6, H = 2.1) { const R = rng(seed), G = new Leaves(); for (let i = 0; i < K; i++) { const az = i * 2.4 + R.range(-0.25, 0.25), h = H * R.range(0.42, 0.62), r = H * 0.10; const o = new V3(Math.cos(az) * r, h, Math.sin(az) * r); G.stem([new V3(0, 0, 0), new V3(Math.cos(az) * r * 0.4, h * 0.5, Math.sin(az) * r * 0.4), o], 0.035, 0.014, { seed: R(), f1: 0.35 }); const el = R.range(0.75, 1.25); G.blade(o, dirOf(az, el), dirOf(az + Math.PI, 1.57 - el), H * R.range(0.55, 0.78), OUT.paddle, { N: 18, M: 3, bend: R.range(1.0, 1.9), cup: 0.28, ruf: 0.016, seed: R(), vein: 26, fx: 0.4, ao: mix(0.7, 1, i / K), tear: 0.10 }); } return G.geometry(); }
// 깃꼴잎(고사리/야자)
function frond(G, R, o, az, el, len, { n = 20, wid = 0.26, bend = 1.5, lw = 0.075, ang = 1.15, droop = 0.35, ao = 1, seed = R() }) { const d = dirOf(az, el), u = dirOf(az + Math.PI, 1.57 - el); const S = new V3().crossVectors(u, d); const c = o.clone(), pts = [o.clone()]; for (let i = 1; i <= n; i++) { const v = i / n, a = bend * Math.pow(v, 1.3); const di = d.clone().multiplyScalar(Math.cos(a)).addScaledVector(u, -Math.sin(a)), ui = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(d, Math.sin(a)); c.addScaledVector(di, len / n); pts.push(c.clone()); const w = len * wid * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.93 + 0.07)), 0.75) * (v > 0.06 ? 1 : 0); if (w > 0.01) for (const s of [-1, 1]) { const ld = di.clone().multiplyScalar(Math.cos(ang)).addScaledVector(S, s * Math.sin(ang)).addScaledVector(ui, -droop + R.range(-0.08, 0.08)); G.blade(c, ld, ui, w, (q) => [0, lw / wid * 0.5 * Math.pow(Math.max(0, 1 - q), 0.55) * (0.35 + 0.65 * Math.min(1, q * 6))], { N: 3, M: 1, bend: 0.35, cup: 0.3, ruf: 0, seed: seed + i * 0.01, vein: 1, fx: 0.25 + 0.7 * v, ao: ao * mix(0.6, 1, v) }); } } G.stem(pts.filter((_, i) => i % 4 === 0 || i === n), len * 0.0075, len * 0.002, { seed, f0: 0, f1: 0.9, sides: 4 }); }
function fern(seed, K = 11, H = 0.8) { const R = rng(seed), G = new Leaves(); for (let i = 0; i < K; i++) frond(G, R, new V3(0, 0.03, 0), i * 2.4 + R.range(-0.2, 0.2), R.range(0.75, 1.25), H * R.range(0.75, 1.15), { n: 17, wid: 0.24, lw: 0.060, bend: R.range(1.2, 1.9), ao: mix(0.65, 1, i / K) }); return G.geometry(); }
function palm(seed, K = 8, H = 1.8) { const R = rng(seed), G = new Leaves(); for (let i = 0; i < K; i++) { const az = i * 2.4 + R.range(-0.2, 0.2), h = H * R.range(0.25, 0.5); const o = new V3(Math.cos(az) * 0.08, h, Math.sin(az) * 0.08); G.stem([new V3(), new V3(Math.cos(az) * 0.03, h * 0.5, Math.sin(az) * 0.03), o], 0.02, 0.012, { seed: R(), f1: 0.2 }); frond(G, R, o, az, R.range(0.7, 1.2), H * R.range(0.7, 1.0), { n: 22, wid: 0.34, lw: 0.040, bend: R.range(1.1, 1.7), ang: 0.85, droop: 0.45, ao: mix(0.7, 1, i / K) }); } return G.geometry(); }
// 잔가지: 나무 수관과 덤불
function sprig(seed, K = 9, lf = OUT.lance, L = 0.26) { const R = rng(seed), G = new Leaves(); const pts = [new V3(), new V3(0.16, 0.03, 0.02), new V3(0.34, 0.0, -0.02), new V3(0.52, -0.08, 0.02)]; const c = G.stem(pts, 0.007, 0.002, { seed: R(), f1: 0.5, sides: 3, ao0: 0.6 }); for (let i = 0; i < K; i++) { const t = 0.15 + 0.85 * (i / (K - 1)), p = c.getPoint(t); const az = (i % 2 ? 1 : -1) * R.range(0.5, 1.2) * (i === K - 1 ? 0.1 : 1), el = R.range(-0.5, 0.25); G.blade(p, dirOf(az, el), new V3(R.range(-0.3, 0.3), 1, R.range(-0.3, 0.3)), L * R.range(0.7, 1.15), lf, { N: 4, M: 1, v0: lf === OUT.heart ? -0.18 : 0, bend: R.range(0.2, 0.9), cup: 0.25, ruf: 0, seed: R(), vein: 8, fx: 0.4, ao: R.range(0.7, 1) }); } return G.geometry(); }
function ivy(seed) { const R = rng(seed), G = new Leaves(); G.blade(new V3(0, 0, 0.1), new V3(0, -0.9, 0.35), new V3(0, 0.35, 0.9), 1, OUT.heart, { N: 5, M: 2, v0: -0.18, bend: 0.5, cup: 0.22, ruf: 0.02, seed: R(), vein: 6, fx: 0.35 }); G.stem([new V3(0, 0.25, -0.05), new V3(0, 0, 0.1)], 0.018, 0.012, { sides: 3, f1: 0.1 }); return G.geometry(); }
function grass(seed) { const R = rng(seed), G = new Leaves(); for (let i = 0; i < 16; i++) { const az = R() * 6.28, el = R.range(0.9, 1.45); G.blade(new V3(R.range(-0.05, 0.05), 0, R.range(-0.05, 0.05)), dirOf(az, el), dirOf(az + 3.14, 1.57 - el), R.range(0.25, 0.6), (v) => [0, 0.018 * Math.pow(1 - v, 0.6)], { N: 5, M: 1, bend: R.range(0.6, 1.8), cup: 0.4, ruf: 0, seed: R(), vein: 1, fx: 0.3, ao: 0.8 }); } return G.geometry(); }
function litter(seed) { const R = rng(seed), G = new Leaves(); G.blade(new V3(-0.5, 0, 0), new V3(1, 0.05, 0), new V3(0, 1, 0), 1, OUT.lance, { N: 5, M: 1, bend: R.range(-0.5, 0.5), cup: R.range(-0.5, 0.7), ruf: 0.05, seed: R(), vein: 7, fx: 0, part: 2 }); return G.geometry(); }

// ---------------------------------------------------------------- 심기
const qe = new THREE.Quaternion(), ee = new THREE.Euler();
const Qe = (x, y, z) => { qe.setFromEuler(ee.set(x, y, z, 'YXZ')); return [qe.x, qe.y, qe.z, qe.w]; };
const THIN = /sprig|ivy|litter|grass/; // 낮은 화질에서는 잔잎을 고르게 솎고 남은 잎을 조금 키운다
function plant(grp, geos, list, name, o = {}) { // list: {p:[x,y,z], s, q, c(색), sky, sw(흔들림), wet}
  const d = CFG.leaves; if (d < 1 && THIN.test(name)) { const k = Math.pow(d, -0.38); list = list.filter((_, i) => (i * 0.6180339887) % 1 < d).map((e) => ({ ...e, s: e.s * k })); }
  geos.forEach((g) => lighten(g, Math.min(1, CFG.lod * 1.5), 0.03));
  geos.forEach((base, k) => { const L = list.filter((_, i) => i % geos.length === k); if (!L.length) return; const n = L.length, A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 4); L.forEach((e, i) => { A.set([...e.p, e.s], i * 4); B.set(e.q, i * 4); C.set([e.c ?? 0.5, e.sky ?? 0.6, e.sw ?? 1, e.wet ?? 0], i * 4); });
    const g = new THREE.InstancedBufferGeometry(); g.index = base.index; for (const a of ['position', 'normal', 'aLf', 'aLs']) g.setAttribute(a, base.attributes[a]); g.setAttribute('iPs', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iQ', new THREE.InstancedBufferAttribute(B, 4)); g.setAttribute('iCo', new THREE.InstancedBufferAttribute(C, 4)); g.instanceCount = n; const m = new THREE.Mesh(g, leafMat()); m.frustumCulled = false; m.name = name + k; m.userData.noTorch = true; if (o.noShadow) m.userData.noShadow = true; if (o.noRefl) m.userData.noRefl = true; grp.add(m); }); }

/** 카메라 위치표 P(t) → [x,y,z]. 렌즈를 스치는 잎을 길 옆에 놓는 데 쓴다 */
export function addJungle(grp, roots, camAt) {
  const R = rng(777), { hz, pts } = roots; const clear = (x, z) => z < hz(x, 0.25) + 0.35; const gy = (x, z) => groundH(x, z) - 0.02;
  // --- 길섶: 고사리, 풀, 작은 토란
  const F = [], Gr = [], Ta = [], Tb = [], Pa = [], Pm = [];
  const trySpot = (x0, x1, z0, z1) => { for (let k = 0; k < 20; k++) { const x = R.sign() * R.range(x0, x1), z = R.range(z0, z1); if (!clear(x, z)) return [x, z]; } return null; };
  for (let i = 0; i < 52; i++) { const q = trySpot(1.95, 4.2, 3.6, 15.5); if (q) F.push({ p: [q[0], gy(...q), q[1]], s: R.range(0.55, 1.25), q: Qe(R.range(-0.12, 0.12), R() * 6.28, R.range(-0.12, 0.12)), c: R.range(0.2, 0.9), sky: R.range(0.5, 0.8) }); }
  for (let i = 0; i < 130; i++) { const q = trySpot(1.55, 3.6, 3.2, 15.5); if (q) Gr.push({ p: [q[0], gy(...q), q[1]], s: R.range(0.5, 1.2), q: Qe(0, R() * 6.28, 0), c: R.range(0.4, 1), sky: R.range(0.5, 0.75) }); }
  for (let i = 0; i < 26; i++) { const q = trySpot(2.1, 3.9, 4.2, 14.5); if (q) Ta.push({ p: [q[0], gy(...q), q[1]], s: R.range(0.45, 0.85), q: Qe(R.range(-0.1, 0.1), R() * 6.28, R.range(-0.1, 0.1)), c: R.range(0.1, 0.8), sky: R.range(0.5, 0.8), wet: R() }); }
  // --- 그 뒤: 큰 토란, 바나나, 야자
  for (let i = 0; i < 24; i++) { const q = trySpot(3.6, 7.6, 3.0, 14); if (q) Tb.push({ p: [q[0], gy(...q), q[1]], s: R.range(1.1, 1.9), q: Qe(R.range(-0.1, 0.1), R() * 6.28, R.range(-0.1, 0.1)), c: R.range(0.1, 0.7), sky: R.range(0.55, 0.9), wet: R() }); }
  for (let i = 0; i < 17; i++) { const q = trySpot(4.3, 9.5, 2.6, 13); if (q) Pa.push({ p: [q[0], gy(...q), q[1]], s: R.range(0.8, 1.5), q: Qe(R.range(-0.08, 0.08), R() * 6.28, R.range(-0.08, 0.08)), c: R.range(0.3, 0.9), sky: R.range(0.6, 0.95), sw: 0.8 }); }
  for (let i = 0; i < 20; i++) { const q = trySpot(3.3, 9.0, 2.6, 14.5); if (q) Pm.push({ p: [q[0], gy(...q), q[1]], s: R.range(0.7, 1.45), q: Qe(R.range(-0.1, 0.1), R() * 6.28, R.range(-0.1, 0.1)), c: R.range(0.2, 0.8), sky: R.range(0.55, 0.9), sw: 0.8 }); }
  // --- 신전 얼굴 위에 뿌리내린 식물: 눈썹, 왕관 턱
  for (let i = 0; i < 46; i++) { const x = R.range(-7.5, 7.5), y = R.range(1.2, 11.6); if (Math.abs(x) < 4.0 && y > 2.2 && y < 9.6) continue; const z = hz(x, y), up = hz(x, y + 0.45); if (z - up < 0.22) continue; const k = R(); (k < 0.55 ? F : k < 0.8 ? Ta : Gr).push({ p: [x, y + 0.12, z - 0.12], s: R.range(0.5, 0.95), q: Qe(R.range(0.1, 0.5), R() * 6.28, 0), c: R.range(0.3, 0.9), sky: R.range(0.55, 0.85) }); }
  plant(grp, [fern(11), fern(12, 9, 0.9)], F, 'fern'); plant(grp, [grass(21), grass(22)], Gr, 'grass', { noShadow: true }); plant(grp, [taro(31), taro(32, 6)], Ta, 'taroS'); plant(grp, [taro(33, 8), taro(34, 6), taro(35, 7)], Tb, 'taroL'); plant(grp, [paddle(41), paddle(42, 5)], Pa, 'banana'); plant(grp, [palm(51), palm(52, 7)], Pm, 'palm');
  // --- 렌즈를 스치는 잎: 카메라 길 바로 옆, 크게 흐려진다
  const near = []; const NL = [[0.50, -1.45, -0.35, 1.0], [0.62, 1.02, -0.62, 0.9], [0.45, 1.30, 0.35, 1.1], [1.15, -1.50, -0.55, 1.0], [1.30, 1.18, -0.25, 1.0], [1.75, -1.45, -0.20, 1.1], [2.2, 1.25, -0.55, 1.0], [2.6, -1.45, -0.50, 1.0]];
  NL.forEach(([t, dx, dy, s], i) => { const [x, y, z] = camAt(t); near.push({ p: [x + dx, y + dy - 0.75 * s, z - 0.1], s, q: Qe(R.range(-0.15, 0.25), R() * 6.28, dx > 0 ? 0.35 : -0.35), c: R.range(0.1, 0.5), sky: 0.55, sw: 1.3, wet: 1 }); });
  plant(grp, [taro(61, 5), palm(62, 5, 1.2), taro(63, 4)], near, 'near', { noShadow: true, noRefl: true });
  // --- 얼굴을 덮은 덩굴잎: 뿌리를 따라 자란다
  const Iv = []; for (let i = 0; i < 3300; i++) { const q = pts[Math.floor(R() * pts.length)]; const cl = fbm(q[0] * 0.8, q[1] * 0.8, 3.7, 2); if (cl < -0.04 || (Math.abs(q[0]) < 3.5 && q[1] > 2.4 && q[1] < 8.6)) continue; const x = q[0] + R.range(-0.28, 0.28), y = q[1] + R.range(-0.2, 0.2); const z = Math.max(hz(x, y) + 0.03, q[2] + q[3] * 0.6 - 0.06); Iv.push({ p: [x, y, z + 0.02], s: R.range(0.07, 0.17) * (0.8 + cl), q: Qe(R.range(-0.5, 0.3), R.range(-0.9, 0.9), R.range(-0.9, 0.9)), c: R.range(0.2, 1), sky: R.range(0.45, 0.8), sw: 1.5 }); }
  plant(grp, [ivy(71), ivy(72), ivy(73)], Iv, 'ivy', { noShadow: true });
  // --- 나무: 여러 줄기가 꼬인 교살무화과와 판근
  const B = new TubeBuilder(); const tree = (x, z, r, h, lean, n, seed) => { const Q = rng(seed), y0 = groundH(x, z) - 0.3; for (let i = 0; i < n; i++) { const a0 = (i / n) * 6.283 + Q.range(-0.2, 0.2), tw = Q.range(-0.5, 0.5), rr = r * Q.range(0.18, 0.36); const p = []; for (let k = 0; k <= 22; k++) { const t = k / 22, y = h * t; const fl = 1 + 1.9 * Math.exp(-y / 0.7) + 0.35 * Math.exp(-y / 2.5); const a = a0 + tw * t * 3 + 0.25 * fbm(y * 0.6, seed + i, 0, 2); const rad = r * 0.72 * fl * (1 - 0.25 * t); p.push([x + lean[0] * t * t * h + Math.cos(a) * rad, y0 + y, z + lean[1] * t * t * h + Math.sin(a) * rad, rr * (1 - 0.35 * t) * (0.55 + 0.45 * Math.min(1, y / 0.8))]); } B.tube(p, r > 0.3 ? 10 : 7, { lump: 0.22, seed: seed + i, flutes: rr > 0.12 ? 3 : 0 }); } B.tube(Array.from({ length: 12 }, (_, k) => { const t = k / 11; return [x + lean[0] * t * t * h, y0 + h * t, z + lean[1] * t * t * h, r * 0.72 * (1 - 0.25 * t)]; }), 12, { lump: 0.15, seed }); };
  const TR = [[-5.3, 8.4, 0.62, 13, [0.05, -0.02], 13, 1], [6.3, 9.8, 0.55, 13, [-0.06, 0.0], 12, 2], [-8.2, 4.6, 0.5, 14, [0.02, 0], 10, 3], [9.4, 4.0, 0.6, 15, [-0.02, 0], 10, 4], [-4.2, 13.2, 0.30, 12, [0.06, 0], 8, 5], [-11.5, 9.5, 0.7, 15, [0, 0], 9, 6], [12.5, 9.0, 0.7, 15, [0, 0], 9, 7]]; TR.forEach((t) => tree(...t));
  // 안개 속 원경 나무
  const FT = [[-9.5, -7, 0.45, 17], [-5.5, -11, 0.5, 21], [1.5, -13, 0.5, 23], [7.5, -9, 0.45, 19], [12.5, -5, 0.5, 18], [-14, -3, 0.5, 18], [-17, 3, 0.55, 18], [16.5, 1.5, 0.55, 18], [4.5, -17, 0.5, 25], [-11, -16, 0.6, 24], [13, -15, 0.6, 24], [-21, -6, 0.6, 22], [21, -6, 0.6, 22]]; FT.forEach(([x, z, r, h], i) => { const Q = rng(900 + i); B.tube(Array.from({ length: 10 }, (_, k) => { const t = k / 9; return [x + 0.6 * Math.sin(t * 3 + i), -1 + h * t, z, r * (1.5 - 0.9 * t) * (1 + 0.8 * Math.exp(-t * 14))]; }), 9, { lump: 0.1, seed: i }); for (let b = 0; b < 4; b++) { const a = Q() * 6.28, t = Q.range(0.55, 0.8), L = Q.range(2.5, 4.5); B.tube(Array.from({ length: 6 }, (_, k) => { const s = k / 5; return [x + 0.6 * Math.sin(t * 3 + i) + Math.cos(a) * L * s, -1 + h * t + L * 0.75 * s * (1 - 0.3 * s), z + Math.sin(a) * L * s * 0.7, r * 0.42 * (1 - 0.75 * s)]; }), 5, { lump: 0.1, seed: i + b }); } });
  // 머리 위를 가로지르는 가지와 리아나
  const br = (pp, r0, r1, s) => B.tube(resample(pp.map((p, i) => [...p, mix(r0, r1, i / (pp.length - 1))]), 26), 8, { lump: 0.2, seed: s }); const BR = [[[-5.0, 8.6, 8.3], [-3.2, 7.6, 7.9], [-1.0, 7.5, 7.6], [1.2, 6.9, 7.9], [2.6, 7.2, 8.3]], [[6.0, 8.8, 9.8], [4.2, 7.9, 9.2], [2.4, 7.9, 8.6], [0.4, 8.5, 8.0]], [[-4.1, 7.2, 13.0], [-2.9, 5.5, 12.1], [-1.6, 5.0, 11.2], [-0.6, 5.2, 10.4]], [[6.2, 7.0, 10.0], [4.6, 5.4, 10.6], [3.6, 5.0, 11.0]]]; BR.forEach((b, i) => br(b, 0.15 - 0.02 * i, 0.03, 40 + i));
  const LI = [[[-5.2, 9.5, 8.0], [-3.9, 5.2, 7.4], [-2.9, 4.3, 7.0], [-1.9, 6.8, 7.2]], [[5.9, 10, 9.4], [4.4, 5.0, 8.2], [3.4, 3.9, 7.4], [2.9, 7.0, 7.0]], [[-2.6, 7.8, 7.9], [-2.7, 4.5, 7.8], [-2.55, 1.2, 7.9], [-2.7, 0.0, 7.7]], [[3.3, 8.0, 8.8], [3.25, 4.2, 8.9], [3.45, 0.6, 8.7], [3.3, 0.0, 8.8]], [[-6.2, 10, 6.0], [-4.9, 6.0, 5.6], [-4.3, 2.0, 5.5], [-4.4, 0.0, 5.5]], [[4.9, 10, 6.5], [4.7, 5.5, 6.2], [4.95, 1.5, 6.1], [4.8, 0.0, 6.1]]]; LI.forEach((b, i) => br(b, 0.035 + 0.012 * (i % 3), 0.022, 60 + i));
  const bm = new THREE.Mesh(lighten(B.geometry()), barkMat(0, [1.0, 0.95, 0.85])); bm.name = 'trees'; bm.userData.noTorch = true; bm.userData.noShadow = true; // 나무 그늘은 canopy()의 빛 구멍이 대신한다
  grp.add(bm);
  // --- 수관: 잔가지 뭉치
  const Sp = []; const clump = (x, y, z, rx, ry, rz, n, s, sky, c0 = 0.4) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, b = Math.acos(R.range(-1, 1)), q = Math.cbrt(R.range(0.15, 1)); const d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; Sp.push({ p: [x + d[0] * rx * q, y + d[1] * ry * q, z + d[2] * rz * q], s: s * R.range(0.7, 1.4), q: Qe(R.range(-0.5, 0.5), -a + R.range(-0.6, 0.6), R.range(-0.7, 0.3)), c: c0 + R.range(-0.25, 0.45), sky: sky * mix(0.55, 1, q) * (0.8 + 0.3 * d[1]), sw: 0.8 }); } };
  BR.forEach((b, i) => resample(b.map((p) => [...p, 0]), 7).slice(1).forEach((p) => clump(p[0], p[1] + 0.1, p[2], 0.95, 0.5, 0.8, 26, 0.95, 0.55)));
  clump(-3.4, 6.6, 12.0, 1.4, 0.7, 1.2, 60, 1.0, 0.5); clump(4.9, 6.3, 11.0, 1.5, 0.9, 1.2, 70, 1.1, 0.5); clump(-5.4, 10.0, 7.0, 2.6, 1.4, 2.4, 110, 1.6, 0.7); clump(6.4, 10.4, 8.0, 2.8, 1.5, 2.6, 120, 1.6, 0.7);
  FT.forEach(([x, z, r, h], i) => { const n = 5; for (let k = 0; k < n; k++) { const a = k * 2.4 + i, q = 2.6 + (k % 2) * 1.2; clump(x + Math.cos(a) * q, -1 + h * R.range(0.72, 1.02), z + Math.sin(a) * q * 0.7, 2.4, 1.3, 2.0, 30, 4.2, 0.9, 0.3); } });
  // 옆 덤불 벽: 화면 가장자리를 짙게 채운다
  for (let i = 0; i < 18; i++) { const sx = i % 2 ? 1 : -1; const x = sx * R.range(6.2, 11), z = R.range(3.0, 12.5); clump(x, groundH(x, z) + R.range(0.6, 2.6), z, 1.3, 1.1, 1.3, 34, 1.7, 0.6); }
  plant(grp, [sprig(81), sprig(82, 8), sprig(83, 7, OUT.heart, 0.22)], Sp, 'sprig', { noShadow: true }); // 수관 그림자는 canopy()가 대신한다
  // --- 낙엽
  const Li = []; for (let i = 0; i < 620; i++) { const x = R.range(-3.4, 3.4) * (0.55 + 0.45 * R()), z = R.range(3.9, 15.5); const on = Math.abs(x) < 1.75; Li.push({ p: [x, (on ? 0.012 : groundH(x, z)) + 0.012, z], s: R.range(0.05, 0.13), q: Qe(R.range(-0.3, 0.3), R() * 6.28, R.range(-0.3, 0.3)), c: R(), sky: R.range(0.5, 0.75), sw: 0 }); } for (let i = 0; i < 90; i++) { const z = R.range(-3.0, 3.6), x = R.range(-1.3, 1.3); Li.push({ p: [x, 0.02 + (z > 1 ? 0.03 : 0), z], s: R.range(0.05, 0.11), q: Qe(R.range(-0.3, 0.3), R() * 6.28, R.range(-0.3, 0.3)), c: R(), sky: 0.5 * sstep(-3.5, 3, z) + 0.08, sw: 0 }); }
  plant(grp, [litter(91), litter(92), litter(93)], Li, 'litter', { noShadow: true });
}
