// 보물: 금 재질(가면/그릇/동전/더미), 보석, 구슬 목걸이
import * as THREE from 'three';
import { make } from '../materials.js';
import { CFG } from '../quality.js';
import { lighten } from '../lib/lod.js';
import { L } from '../layout.js';
import { heapH } from './heap.js';
import { VESSELS, PROFILES } from './vessels.js';
import { rng } from '../lib/rng.js';

const GOLD_FS = /* glsl */`
varying vec3 vP, vN; flat varying float vM; varying vec4 vBake; uniform float uEye, uWorn;
#ifdef HEAP
// 켜켜이 쌓인 동전 면: 칸마다 원판 하나씩, 겹치면 위에 놓인 쪽이 이긴다
float coins(vec2 p, out vec3 n, out float id){ float best=-1.; n=vec3(0.,1.,0.); id=0.; vec2 i0=floor(p); for(int k=0;k<9;k++){ vec2 c=i0+vec2(k%3,k/3)-1.; float a=h13(vec3(c,1.7)),b=h13(vec3(c,9.2)),z=h13(vec3(c,23.1)); vec2 d=p-(c+.5+(vec2(a,b)-.5)*.95); float r=length(d); if(r<.63&&z>best){ best=z; id=a; vec2 t=(vec2(b,fract(a*7.3))-.5)*1.25; float e=smoothstep(.52,.63,r), f=exp(-pow((r-.46)/.045,2.)); n=vec3(t.x+d.x/max(r,.01)*(e*1.4-f*.35),1.,t.y+d.y/max(r,.01)*(e*1.4-f*.35)); } } return best; }
#endif
#ifdef VESSEL
varying vec2 vUvL;
vec3 bumpN(vec3 P, vec3 N, float h){ vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); return normalize(abs(det)*N-sign(det)*(dFdx(h)*r1+dFdy(h)*r2)); }
float band(float v, float a, float b){ return smoothstep(a-.006,a,v)*smoothstep(b+.006,b,v); }
float relief(vec2 u){ float h=0.; h-=.0022*(1.-abs(cos(u.x*3.14159*26.)))*band(u.y,.13,.30); float z=abs(fract(u.x*15.)-.5)*2., y=(u.y-.415)/.055; h+=.0024*smoothstep(.30,.12,abs(y-(z*2.-1.)*.8))*band(u.y,.35,.48); h+=.0020*(smoothstep(.007,.003,abs(u.y-.335))+smoothstep(.007,.003,abs(u.y-.495))+smoothstep(.006,.003,abs(u.y-.315))); vec2 g=vec2(fract(u.x*30.)-.5,(u.y-.53)*26.); h+=.0026*smoothstep(.34,.10,length(g*vec2(1.,.9))); return h; }
#endif
void main(){ vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 an=abs(N); vec2 u=an.y>max(an.x,an.z)?vP.xz:an.x>an.z?vP.zy:vP.xy; vec4 s=texture2D(tStone,u*1.9), s2=texture2D(tStone,u*6.1+.4), m=texture2D(tNoise,u*.9);
  vec4 bk=clamp(vBake,0.,1.); float ao=bk.w; float cr=smoothstep(.75,.15,ao);
  vec3 a=vec3(1.,.69,.275); float ro=.13+.17*m.g+.12*(1.-s2.a), me=1.; vec2 sl=((s.gb*2.-1.)*.16+(s2.gb*2.-1.)*.10)*(.6+uWorn);
  a*=mix(vec3(1.),vec3(.50,.27,.12),cr*.85); ro=mix(ro,.58,cr*.8); float du=smoothstep(.35,.95,N.y)*smoothstep(.45,.75,m.r)*.55*uWorn; a=mix(a,vec3(.33,.25,.15),du); ro=mix(ro,.8,du); me=mix(1.,.35,du);
  float th=0., hao=1.;
#ifdef HEAP
  { vec3 cn; float id; float z=coins(vP.xz*16.7,cn,id); N=normalize(mix(N,normalize(cn),.62)+N*.25); sl*=.3; hao=z<0.?.18:mix(.50,1.,z); a=vec3(1.,mix(.60,.70,id),mix(.20,.28,id))*mix(.62,1.,fract(id*13.7)); ro=.22+.26*fract(id*29.); me=1.; }
#endif
#ifdef VESSEL
  { float h=relief(vUvL); N=bumpN(vP,N,h); ro=mix(.13+.16*m.g,.40,smoothstep(.0005,-.0016,h)*.7); a*=mix(1.,.55,smoothstep(.0,-.002,h)); sl*=.55; }
#endif
  if(vM>.5){ sl*=.25; me=0.; ro=.14+.10*m.g; if(vM<1.5){ a=mix(vec3(.012,.155,.085),vec3(.060,.330,.200),sat(m.r*1.5-.3)); th=.35; } else if(vM<2.5){ a=vec3(.008); ro=.07; } else if(vM<3.5){ a=vec3(.62,.57,.47)*(.7+.4*m.g); ro=.32; } else { a=mix(vec3(.030,.270,.290),vec3(.085,.420,.400),m.g)*(.72+.5*s2.a); ro=.34; } a*=mix(.35,1.,ao); }
  Surf f; f.P=vP; vec3 T=normalize(cross(an.y>.9?vec3(1.,0.,0.):vec3(0.,1.,0.),N)), B=cross(N,T); f.N=normalize(N-T*sl.x-B*sl.y); f.V=normalize(uCam-vP); f.N=normalize(f.N+f.V*max(0.,.02-dot(f.N,f.V))); f.alb=a; f.rough=ro; f.metal=me; f.thin=th; f.bake=bk*bk; f.bake.w=bk.w; f.ao=(.14+.86*ao)*hao;
  vec3 c=shade(f);
#ifdef EYE_GLOW
  // 눈: 빛이 닿은 뒤 옥빛 홍채가 안쪽에서 살아난다
  if(vM>.5&&vM<1.5){ vec2 e=vec2(abs(vP.x-${L.mask.x.toFixed(3)})-.187,vP.y-${(L.mask.y + 0.086).toFixed(3)}); float g=exp(-dot(e,e)*900.); c+=vec3(.10,1.,.52)*g*uEye*(1.9+.35*sin(uT*9.)); }
#endif
  gl_FragColor=vec4(applyFog(c,vP),1.); }`;
const GOLD_VS = /* glsl */`
attribute float aMat; attribute vec4 aBake; varying vec3 vP, vN; flat varying float vM; varying vec4 vBake;
#ifdef VESSEL
varying vec2 vUvL;
#endif
void main(){
#ifdef VESSEL
  vUvL=uv;
#endif
  vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; vBake=aBake; vM=floor(aMat+.5); gl_Position=projectionMatrix*viewMatrix*w; }`;
export const EYE = { value: 0 };
export const goldMat = (worn = 0.3, kind = '', side = THREE.FrontSide) => make({ vs: GOLD_VS, fs: GOLD_FS, zone: 2, defines: kind ? { [kind]: 1, ...(kind === 'EYE_GLOW' ? { SH_N: CFG.SH_N > 4 ? 16 : 6 } : {}) } : {}, uniforms: { uEye: EYE, uWorn: { value: worn } }, side });

// ---- 동전 (인스턴스) ----
const COIN_VS = /* glsl */`
attribute vec3 iPos; attribute vec4 iQ; attribute float iV; varying vec3 vP, vN, vR; varying vec3 vL; varying float vV;
vec3 qr(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void main(){ vec4 q=normalize(iQ); float s=.90+.20*fract(iV*7.31); vL=position; vP=iPos+qr(q,position*vec3(s,1.,s)); vN=qr(q,normal); vR=qr(q,vec3(position.x,0.,position.z)); vV=iV; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const COIN_FS = /* glsl */`
varying vec3 vP, vN, vR, vL; varying float vV;
void main(){ vec3 N=normalize(vN); float r=length(vL.xz)/.037, a=atan(vL.z,vL.x)+vV*6.28; vec3 Rd=normalize(vR), Tn=cross(N,Rd); float cap=step(.5,abs(dot(N,N)))*step(.0036,abs(vL.y)); float fw=fwidth(r);
  float k=smoothstep(.35,.10,fw)*cap; float x=(r-.84)/.055, y=(r-.34)/.06; float sr=(-x*exp(-x*x)*1.1-y*exp(-y*y)*.9)*k; float sa=sin(a*(vV>.5?10.:8.))*smoothstep(.36,.46,r)*smoothstep(.78,.66,r)*.55*k; N=normalize(N-Rd*sr-Tn*sa+Rd*smoothstep(.90,1.,r)*.55*cap);
  float n=texture2D(tNoise,vL.xz*3.+vV*9.).g; vec3 al=mix(vec3(1.,.69,.27),vec3(1.,.60,.21),fract(vV*3.7)); float ti=fract(vV*13.7); al*=mix(.62,1.05,ti); al*=1.-.30*exp(-pow((r-.72)/.07,2.))*cap; float ro=.14+.24*fract(vV*29.)+.14*n;
  Surf f; f.P=vP; f.N=N; f.V=normalize(uCam-vP); f.N=normalize(f.N+f.V*max(0.,.02-dot(f.N,f.V))); f.alb=al; f.rough=ro; f.metal=1.; f.thin=0.; f.bake=vec4(.05,.45,.13,.72); f.ao=.80; gl_FragColor=vec4(applyFog(shade(f),vP),1.); }`;
export function addCoins(grp, u8, frac = 1, seg = 18) { // frac: 고르게 솎아 남길 비율, seg: 원둘레 분할
  const dv = new DataView(u8.buffer, u8.byteOffset); const all = dv.getUint32(0, true), keep = []; for (let i = 0; i < all; i++) if ((i * 0.6180339887) % 1 < frac) keep.push(i); const n = keep.length; const P = new Float32Array(n * 3), Qn = new Int8Array(n * 4), V = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = 4 + keep[i] * 12; P[i * 3] = dv.getUint16(p, true) / 65535 * 12 - 6; P[i * 3 + 1] = dv.getUint16(p + 2, true) / 65535 * 6 - 3; P[i * 3 + 2] = dv.getUint16(p + 4, true) / 65535 * 12 - 39; for (let c = 0; c < 4; c++) Qn[i * 4 + c] = dv.getInt8(p + 6 + c); V[i] = dv.getUint16(p + 10, true) / 65535; }
  const b = new THREE.CylinderGeometry(0.037, 0.037, 0.0084, seg, 1); const g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); g.setAttribute('iPos', new THREE.InstancedBufferAttribute(P, 3)); g.setAttribute('iQ', new THREE.InstancedBufferAttribute(Qn, 4, true)); g.setAttribute('iV', new THREE.InstancedBufferAttribute(V, 1)); g.instanceCount = n;
  const m = new THREE.Mesh(g, make({ vs: COIN_VS, fs: COIN_FS, zone: 2 })); m.frustumCulled = false; m.name = 'coins'; m.renderOrder = 2; grp.add(m); return m;
}
const bakeConst = (g, z, w) => { const n = g.attributes.position.count; const a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = 50; a[i * 4 + 1] = 180; a[i * 4 + 2] = z; a[i * 4 + 3] = w; } g.setAttribute('aBake', new THREE.BufferAttribute(a, 4, true)); if (!g.attributes.aMat) g.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(n), 1)); return g; };
export function addVessels(grp) {
  const mat = goldMat(0.35, 'VESSEL', THREE.DoubleSide); const cache = {};
  for (const v of VESSELS) {
    const g = (cache[v.k] ||= (() => { const pts = PROFILES[v.k].map((p) => new THREE.Vector2(Math.max(p[0], 0.0005), p[1])); const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, p.y, 0)), false, 'centripetal').getPoints(pts.length * 3).map((p) => new THREE.Vector2(Math.max(0.0005, p.x), p.y)); const q = new THREE.LatheGeometry(c, 40);
      const P = q.attributes.position; const a = new Uint8Array(P.count * 4); const H = v.h; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / H; a[i * 4] = 60; a[i * 4 + 1] = 190; a[i * 4 + 2] = 84; a[i * 4 + 3] = 130 + 105 * y; } q.setAttribute('aBake', new THREE.BufferAttribute(a, 4, true)); q.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(P.count), 1)); return lighten(q); })());
    const m = new THREE.Mesh(g, mat); m.position.set(...v.p); m.quaternion.set(...v.q); m.scale.setScalar(v.s); m.renderOrder = 2; grp.add(m);
  }
}
// ---- 보석 ----
const GEM_FS = /* glsl */`
varying vec3 vP, vN, vC; void main(){ vec3 N=normalize(cross(dFdx(vP),dFdy(vP))); vec3 V=normalize(uCam-vP); if(dot(N,V)<0.) N=-N; float c=beamCookie(vP); vec4 q=uBeamM*vec4(vP+N*.02,1.); c*=shadow4(tBeamS,q.xyz*.5+.5,.002,0.);
  vec3 r=refract(-V,N,.62), R=reflect(-V,N); float F=.05+.95*pow(1.-sat(dot(N,V)),5.); float k=pow(.5+.5*dot(r,normalize(vec3(.3,-.7,.4))),3.); vec3 pk=mix(vec3(.03,.055,.06)*uCoolI,vec3(1.),uOpen); vec3 in1=vC*(probe(vP,r,.15)*pk*1.5+BEAMC*uBeamI*c*(.05+.55*k*k)); vec3 H=normalize(V+uBeamDir); float sp=pow(sat(dot(N,H)),420.)*c*uBeamI*9.; vec3 col=in1+probe(vP,R,.05)*pk*F*1.4+sp; gl_FragColor=vec4(applyFog(col,vP),1.); }`;
const GEM_VS = /* glsl */`attribute vec3 iPos,iC; attribute vec4 iQ; attribute vec3 iS; varying vec3 vP,vN,vC; vec3 qr(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); } void main(){ vP=iPos+qr(normalize(iQ),position*iS); vN=qr(normalize(iQ),normal); vC=iC; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
function inst(base, n, fill, mat) { const g = new THREE.InstancedBufferGeometry(); g.index = base.index; for (const k of ['position', 'normal']) g.setAttribute(k, base.attributes[k]); const A = {}; fill(A, n); for (const k in A) g.setAttribute(k, new THREE.InstancedBufferAttribute(A[k][0], A[k][1])); g.instanceCount = n; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m; }
export function addGems(grp) {
  const R = rng(91), n = 64; const Z = L.isl.z; const cols = [[0.02, 0.62, 0.24], [0.75, 0.02, 0.06], [0.02, 0.62, 0.24], [0.04, 0.16, 0.80], [0.78, 0.03, 0.05], [0.9, 0.42, 0.06]];
  // 에메랄드 컷: 모서리를 깎은 팔각 기둥
  const g = new THREE.CylinderGeometry(0.62, 1, 0.45, 8, 1).toNonIndexed(); const g2 = new THREE.CylinderGeometry(1, 0.12, 0.8, 8, 1).toNonIndexed(); g.translate(0, 0.225, 0); g2.translate(0, -0.4, 0); const p = new Float32Array([...g.attributes.position.array, ...g2.attributes.position.array]), nn = new Float32Array([...g.attributes.normal.array, ...g2.attributes.normal.array]); const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
  const m = inst(b, n, (A) => { const P = new Float32Array(n * 3), C = new Float32Array(n * 3), Q = new Float32Array(n * 4), S = new Float32Array(n * 3); for (let i = 0; i < n; i++) { let x, z; for (let k = 0; k < 30; k++) { const a = R.range(0.15, Math.PI - 0.15), r = R.range(0.9, 2.5); x = L.isl.x + Math.cos(a) * r; z = Z + Math.sin(a) * r; if (heapH(x, z) > -1.15) break; } const s = R.range(0.020, 0.043); P.set([x, heapH(x, z) + 0.052, z], i * 3); C.set(R.pick(cols), i * 3); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(R.range(-0.9, 0.9), R() * 6.28, R.range(-0.9, 0.9))); Q.set([q.x, q.y, q.z, q.w], i * 4); S.set([s * 1.25, s, s], i * 3); } A.iPos = [P, 3]; A.iC = [C, 3]; A.iQ = [Q, 4]; A.iS = [S, 3]; }, make({ vs: GEM_VS, fs: GEM_FS, zone: 2, side: THREE.DoubleSide })); m.name = 'gems'; m.renderOrder = 2; grp.add(m);
}
// ---- 더미 위에 걸친 구슬 목걸이 ----
export function addBeads(grp) {
  const Z = L.isl.z; const strands = [[[-1.55, Z + 0.95], [-1.0, Z + 1.35], [-0.5, Z + 1.2], [0.0, Z + 1.62]], [[0.62, Z + 1.05], [1.0, Z + 1.55], [1.5, Z + 1.3], [1.75, Z + 1.7]], [[-0.3, Z + 1.95], [-0.85, Z + 2.05], [-1.3, Z + 1.75]]]; const pts = [];
  strands.forEach((st, k) => { const c = new THREE.CatmullRomCurve3(st.map((p) => new THREE.Vector3(p[0], 0, p[1]))); const n = Math.floor(c.getLength() / 0.034); for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n); pts.push([p.x, heapH(p.x, p.z) + 0.058 + 0.008 * Math.sin(i * 1.7), p.z, k === 1 ? 3 : i % 5 === 0 ? 4 : 0]); } });
  const b = new THREE.SphereGeometry(0.0165, 12, 8); const pos = [], nor = [], mat = [], idx = []; pts.forEach((q, j) => { const o = pos.length / 3; for (let i = 0; i < b.attributes.position.count; i++) { pos.push(b.attributes.position.getX(i) + q[0], b.attributes.position.getY(i) + q[1], b.attributes.position.getZ(i) + q[2]); nor.push(b.attributes.normal.getX(i), b.attributes.normal.getY(i), b.attributes.normal.getZ(i)); mat.push(q[3]); } for (const i of b.index.array) idx.push(i + o); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(mat, 1)); g.setIndex(idx); bakeConst(g, 115, 210); const m = new THREE.Mesh(g, goldMat(0.1)); m.renderOrder = 2; grp.add(m);
}
