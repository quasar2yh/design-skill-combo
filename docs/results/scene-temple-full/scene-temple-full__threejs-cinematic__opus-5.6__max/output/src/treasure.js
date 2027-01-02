// 16–20초: 제단 위의 황금 태양과 공물. 금은 "비치는 것"으로 보이므로 홀을 큐브맵에 담아 반사시킨다
import * as THREE from 'three';
import * as L from './layout.js';
import * as TL from './timeline.js';
import { U, pick, rng, noise3 } from './core.js';
import { Geo, block, tube, normals } from './geo.js';
import { COMMON, TORCH, SHAFT, ALTAR } from './glsl.js';
import { bakeMask, MASK } from './bake.js';
import { stoneMat, lines, reliefGrid } from './stone.js';

const TAU = Math.PI * 2, CZ = -L.HALL_C, AT = L.ALTAR_TOP, FACE = 16 * L.RAD, LEAN = 11 * L.RAD, R = MASK.R;
export const ENV = { value: null };
const METAL = /* glsl */`
uniform samplerCube uEnv; uniform float uEnvK, uGlow;
float ggx(vec3 N, vec3 V, vec3 Ld, float r){ vec3 H=normalize(Ld+V); float nl=sat(dot(N,Ld)), nh=sat(dot(N,H)), nv=abs(dot(N,V))+.06, a=r*r, a2=a*a, d=nh*nh*(a2-1.)+1., k=a*.5; return a2/(PI*d*d)*.25/((nl*(1.-k)+k)*(nv*(1.-k)+k))*nl; }
// worn gold: a tight polished lobe over a broad, scratched one
vec3 metal(vec3 P, vec3 N, vec3 V, vec3 F0, float r, float ao){
  float nv=sat(dot(N,V)), so=mix(ao*ao,1.,.10); vec3 F=F0+(vec3(1.,.93,.78)-F0)*pow(1.-nv,5.)*.7, Rf=reflect(-V,N);
  vec3 c=(textureLod(uEnv,Rf,1.+r*7.5).rgb*.80+textureLod(uEnv,normalize(mix(Rf,N,.35)),5.2).rgb*.42)*F*uEnvK*so;
  for(int i=0;i<uCnt;i++){ vec3 d=uTL[i].xyz-P; float d2=dot(d,d); vec3 Ld=d*inversesqrt(d2); c+=uTCol*(uTL[i].w*.72/(d2+.15))*F0*(min(ggx(N,V,Ld,r),9.)+.45*ggx(N,V,Ld,.62))*so; }
  float m=shaftMask(P,1.5)*altarShadow(P); c+=uShC*m*F0*(min(ggx(N,V,-uShD,r),18.)+.50*ggx(N,V,-uShD,.60))*so;
  return c; }
vec3 stoneGem(vec3 P, vec3 N, vec3 V, vec3 body, float r, float ao, float clear){                     // turquoise, jade, garnet
  float nv=sat(dot(N,V)), fr=.05+.95*pow(1.-nv,5.); vec3 c=vec3(0.), sp=vec3(0.);
  for(int i=0;i<uCnt;i++){ vec3 d=uTL[i].xyz-P; float d2=dot(d,d); vec3 Ld=d*inversesqrt(d2); vec3 l=uTCol*(uTL[i].w/(d2+.15)); c+=l*body*(sat(dot(N,Ld))*.34+clear*pow(sat(dot(-N,Ld)*.6+.4),3.)*.55); sp+=l*min(ggx(N,V,Ld,r),30.)*.05; }
  float m=shaftMask(P,1.5)*altarShadow(P); c+=uShC*m*body*(sat(dot(N,-uShD))*.32+clear*pow(sat(dot(-N,-uShD)*.6+.4),2.)*.6); sp+=uShC*m*min(ggx(N,V,-uShD,r),30.)*.05;
  c+=body*textureLod(uEnv,N,5.).rgb*.5*uEnvK+body*clear*textureLod(uEnv,refract(-V,N,.66),2.5).rgb*1.2*uEnvK; return (c+sp+textureLod(uEnv,reflect(-V,N),1.+r*6.).rgb*fr*uEnvK)*mix(ao,1.,.2); }
const vec3 AU=vec3(1.0,.665,.215), AU2=vec3(.93,.50,.120);
`;
const metalU = () => ({ ...pick('uT', 'uCam', 'uNoise', 'uTCol', 'uShP', 'uShD', 'uShC', 'uShX', 'uShY', 'uShR', 'uShMask', 'uPool', 'uGlow', 'uHallC'), uTL: U.uTB, uCnt: U.uNB, uEnv: ENV, uEnvK: { value: 1.0 } });
const HEAD = COMMON + SHAFT + ALTAR + TORCH + METAL;

/** coins, cups, beads, rays. aMat = (ao, kind, roughness, variation). kind: 0 gold, 1 turquoise, 2 garnet, 3 bronze, 4 jade */
export function metalMat(o = {}) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: metalU(), defines: { COIN: +!!o.coin }, side: o.side ?? THREE.FrontSide,
    vertexShader: /* glsl */`in vec4 aMat; out vec3 vW,vN,vO; out vec4 vA; out vec2 vC; flat out mat3 vM;
      void main(){ vec4 p=vec4(position,1.); vec3 n=normal; vO=position; vC=position.xz; mat3 m=mat3(modelMatrix);
        #ifdef USE_INSTANCING
        p=instanceMatrix*p; m=m*mat3(instanceMatrix); vO+=instanceMatrix[3].xyz*7.;
        #endif
        vec4 w=modelMatrix*p; vW=w.xyz; vM=m; vN=m*n; vA=aMat; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: HEAD + /* glsl */`in vec3 vW,vN,vO; in vec4 vA; in vec2 vC; flat in mat3 vM; out vec4 o0;
      #if COIN
      float coinH(vec2 p){ p/=.0235; float r=length(p), a=atan(p.y,p.x); float h=.5*exp(-pow((r-.90)/.055,2.))+.35*exp(-pow((r-.76)/.018,2.)); h+=.55*smoothstep(.34,.30,r)+.5*smoothstep(.70,.40,r)*step(.36,r)*smoothstep(.10,.34,cos(a*12.)*(1.1-r));
        vec2 e=vec2(abs(p.x)-.11,p.y-.06); h-=.45*smoothstep(.055,.035,length(e)); h-=.4*smoothstep(.03,.01,abs(p.y+.12+p.x*p.x*-1.2))*step(abs(p.x),.14); return h; }
      #endif
      void main(){ vec3 N=normalize(vN), V=normalize(uCam-vW); float n=texture(uNoise,vO.xy*3.+vO.z*2.3).r, n2=texture(uNoise,vO.zy*17.+vO.x*9.).g, n3=texture(uNoise,vO.xz*41.).r;
        #if COIN
        { vec3 a=normalize(vM[1]); float fc=abs(dot(N,a)); if(fc>.9){ float e=.00035; vec2 g=vec2(coinH(vC+vec2(e,0.))-coinH(vC-vec2(e,0.)),coinH(vC+vec2(0.,e))-coinH(vC-vec2(0.,e)))/(2.*e)*.00085; N=normalize(N-vM[0]*g.x-vM[2]*g.y); } }
        #endif
        N=normalize(N+(vec3(n,n2,n3)-.5)*.16);
        float k=vA.y, r=vA.z+(n2-.5)*.14+(n-.5)*.10; vec3 c;
        if(k<.5){ float old=smoothstep(.45,.8,n*.6+(1.-vA.x)*.7); c=metal(vW,N,V,mix(mix(AU,AU2,vA.w),vec3(.42,.20,.07),old*.6),clamp(r,.16,.7),vA.x); }
        else if(k<1.5) c=stoneGem(vW,N,V,mix(vec3(.010,.230,.215),vec3(.020,.330,.260),n2)*mix(.6,1.1,n),.26,vA.x,.10);
        else if(k<2.5){ float rim=pow(sat(dot(N,V)),1.5); c=stoneGem(vW,N,V,mix(vec3(.060,.0015,.004),vec3(.34,.008,.012),rim),.09,vA.x,.75); }
        else if(k<3.5) c=metal(vW,N,V,mix(vec3(.105,.062,.036),vec3(.030,.036,.028),smoothstep(.40,.65,n2)),clamp(r+.2,.3,.8),vA.x);
        else c=stoneGem(vW,N,V,mix(vec3(.030,.200,.070),vec3(.070,.300,.120),n2),.20,vA.x,.35);
        o0=vec4(hdr(c),1.); }`,
  });
}

function discMat(rel) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { ...metalU(), uRel: { value: rel.tex }, uHmax: { value: rel.hmax } },
    vertexShader: /* glsl */`in vec3 aT,aNb; uniform sampler2D uRel; uniform float uHmax; out vec3 vW,vT,vB,vNb; out vec2 vUV; void main(){ vUV=uv; float h=textureLod(uRel,uv/${MASK.size[0].toFixed(3)},0.).b*uHmax; mat3 m=mat3(modelMatrix); vT=m*vec3(1.,0.,0.); vB=m*vec3(0.,1.,0.); vNb=m*vec3(0.,0.,1.); vec4 w=modelMatrix*vec4(position+vec3(0.,0.,h),1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: HEAD + /* glsl */`in vec3 vW,vT,vB,vNb; in vec2 vUV; out vec4 o0; uniform sampler2D uRel; uniform float uHmax;
      void main(){ vec2 q=(vUV-.17)/.235; float r=length(q); if(r>.704) discard; vec4 H=texture(uRel,vUV/.34); vec2 n2=H.xy*2.-1.; float n=texture(uNoise,vUV*5.).r, m=texture(uNoise,vUV*21.).g, s=texture(uNoise,vUV*vec2(90.,13.)).r, s2=texture(uNoise,vUV.yx*vec2(74.,17.)+.3).g;
        n2+=(vec2(m,texture(uNoise,vUV*21.+.5).r)-.5)*.10+(vec2(s,s2)-.5)*.035; vec3 N=normalize(vT*n2.x+vB*n2.y+vNb*sqrt(max(.03,1.-dot(n2,n2)))), V=normalize(uCam-vW); float ao=sat(H.a*1.28);
        float h=H.b*uHmax, band=smoothstep(.470,.474,r)*(1.-smoothstep(.632,.636,r)), tile=band*(1.-smoothstep(.0060,.0072,h));
        vec2 f=q/.432; vec2 e=vec2(abs(f.x)-.385,f.y-.055); float al=1.-pow(abs(e.x)/.240,2.), ins=min(.100*al-e.y,e.y+.080*al), ir=length(e-vec2(-.010,.016));
        float crev=1.-smoothstep(.30,.82,ao); vec3 F0=mix(mix(AU,AU2,smoothstep(.35,.75,n)*.55),vec3(.26,.115,.035),crev*.85);
        float rg=mix(.24,.40,smoothstep(.3,.8,n*.5+m*.5))+crev*.25;
        vec3 c=metal(vW,N,V,F0,rg,ao);
        if(tile>.01){ vec2 w=vec2(n-.5,m-.5)*.012; float rr=(r+w.x-.474)/.156*6., row=floor(rr), cnt=92.+row*7., aa=(atan(q.y+w.y,q.x)/6.28318+.5)*cnt+row*.37, col=floor(aa); vec2 f2=vec2(fract(aa),fract(rr)); float e=min(min(f2.x,1.-f2.x),min(f2.y,1.-f2.y)), h1=fract(sin(col*12.9+row*78.2)*43758.5), h2=fract(sin(col*39.3+row*11.1)*24634.6);
          vec3 tb=mix(vec3(.006,.105,.125),vec3(.022,.300,.245),h1); tb=mix(tb,vec3(.010,.055,.110),step(.90,h2)); tb=mix(tb,vec3(.10,.24,.16),step(h2,.07)); vec3 tn=normalize(mix(N,vNb,.5)+(vT*(h1-.5)+vB*(h2-.5))*.16); vec3 t=stoneGem(vW,tn,V,tb*mix(.7,1.1,m),.20,ao,.06); t=mix(vec3(.10,.065,.030)*lum(t),t,smoothstep(.02,.11,e)); c=mix(c,t,tile); }
        if(ins>0.){ vec3 Ng=normalize(mix(N,normalize(vNb+vT*(f.x>0.?1.:-1.)*e.x*1.8+vB*e.y*2.4),.75)); vec3 shell=stoneGem(vW,Ng,V,vec3(.40,.31,.20),.20,ao,.05), obs=stoneGem(vW,Ng,V,mix(vec3(.006,.045,.040),vec3(.0015),smoothstep(.088,.076,ir)),.07,ao,.0); c=mix(c,mix(obs,shell,smoothstep(.104,.112,ir)),smoothstep(.004,.014,ins)); }
        float dust=smoothstep(.45,.95,N.y)*smoothstep(.35,.75,n*.6+m*.4)*.30; c=mix(c,vec3(.20,.15,.10)*lum(c)*1.6,dust);
        o0=vec4(hdr(c),1.); }`,
  });
}

// ---- small geometry helpers ------------------------------------------------------------------------------
function lathe(geo, prof, n, M4, mat, bump = 0) { // prof [[r, y, mat?], ...] from the outside foot over the rim to the inside
  const pos = [], m = [], q = [], v = new THREE.Vector3(), P = prof.length;
  for (let i = 0; i < P; i++) for (let s = 0; s < n; s++) { const a = s / n * TAU, rr = prof[i][0] * (1 + bump * Math.cos(a * 12) * (prof[i][3] ?? 0)); v.set(Math.cos(a) * rr, prof[i][1], Math.sin(a) * rr).applyMatrix4(M4); pos.push(v.x, v.y, v.z); m.push(...(prof[i][2] || mat)); }
  for (let i = 0; i < P - 1; i++) for (let s = 0; s < n; s++) { const a = i * n + s, b = i * n + (s + 1) % n; q.push(a, a + n, b + n, a, b + n, b); }
  const nor = new Float32Array(pos.length); normals(pos, q, nor); geo.push(pos, nor, m, q);
}
function ball(geo, c, rad, mat, M4 = null, seg = 10) { const pos = [], nor = [], m = [], q = [], v = new THREE.Vector3(), h = seg >> 1, s3 = Array.isArray(rad) ? rad : [rad, rad, rad]; for (let j = 0; j <= h; j++) for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, b = j / h * Math.PI, x = Math.sin(b) * Math.cos(a), y = Math.cos(b), z = Math.sin(b) * Math.sin(a); v.set(c[0] + x * s3[0], c[1] + y * s3[1], c[2] + z * s3[2]); if (M4) v.applyMatrix4(M4); pos.push(v.x, v.y, v.z); v.set(x / s3[0], y / s3[1], z / s3[2]).normalize(); if (M4) v.transformDirection(M4); nor.push(v.x, v.y, v.z); m.push(...mat); } for (let j = 0; j < h; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; q.push(a, a + 1, b + 1, a, b + 1, b); } geo.push(pos, nor, m, q); }
function ring(geo, c, rad, th, mat, n = 40, M4 = null, sq = 1) { const pos = [], nor = [], m = [], q = [], v = new THREE.Vector3(), S = 8; for (let i = 0; i <= n; i++) { const a = i / n * TAU, ca = Math.cos(a), sa = Math.sin(a); for (let j = 0; j <= S; j++) { const b = j / S * TAU; v.set(c[0] + ca * (rad + th * Math.cos(b)), c[1] + sa * (rad * sq + th * Math.cos(b)), c[2] + th * Math.sin(b)); if (M4) v.applyMatrix4(M4); pos.push(v.x, v.y, v.z); v.set(ca * Math.cos(b), sa * Math.cos(b), Math.sin(b)); if (M4) v.transformDirection(M4); nor.push(v.x, v.y, v.z); m.push(...mat); } } for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; q.push(a, b, b + 1, a, b + 1, a + 1); } geo.push(pos, nor, m, q); }
/** one ray of the sun: a bent blade with a sharp ridge. Every facet has its own normal so that it flashes on its own */
function ray(geo, ang, r0, len, w0, wave, bend, ridge, mat) {
  const n = wave ? 14 : 7, c = Math.cos(ang), s = Math.sin(ang), row = [];
  for (let i = 0; i <= n; i++) { const t = i / n, w = wave ? w0 * (1 - Math.pow(t, 1.6)) * (1 + 0.25 * Math.sin(t * 9)) + 0.0006 : w0 * (t < 0.72 ? 1 - 0.18 * t / 0.72 : 0.82 * (1 - (t - 0.72) / 0.28)) + 0.0005, off = wave * Math.sin(t * 7.2) * (0.35 + t * 0.65), rr = r0 + len * t, z = 0.006 + bend * t * t; const P = (u, h) => [c * rr - s * u, s * rr + c * u, z + h]; row.push([P(off - w, 0), P(off, ridge * (1 - 0.55 * t)), P(off + w, 0), P(off - w, -0.0035), P(off + w, -0.0035)]); }
  const strip = (a, b) => { const pos = [], q = [], m = []; for (let i = 0; i <= n; i++) { pos.push(...row[i][a], ...row[i][b]); m.push(...mat, ...mat); } for (let i = 0; i < n; i++) { const k = i * 2; q.push(k, k + 2, k + 3, k, k + 3, k + 1); } const nor = new Float32Array(pos.length); normals(pos, q, nor); geo.push(pos, nor, m, q); };
  strip(0, 1); strip(1, 2); strip(2, 4); strip(3, 0); strip(4, 3);
}

export function buildTreasure(renderer, off) {
  const g = new THREE.Group(), r = rng(314), rel = bakeMask(renderer); g.position.set(0, 0, CZ);
  // ---- the sun
  const N = new THREE.Vector3(Math.cos(FACE) * Math.cos(LEAN), Math.sin(LEAN), Math.sin(FACE) * Math.cos(LEAN)), T = new THREE.Vector3(Math.sin(FACE), 0, -Math.cos(FACE)), B = new THREE.Vector3().crossVectors(N, T);
  const sunG = new THREE.Group(); sunG.matrixAutoUpdate = false; sunG.matrix.makeBasis(T, B, N).setPosition(0, L.TREASURE_Y, 0); g.add(sunG);
  const gl = lines(0, 0.34, 0.34 / 150), disc = new THREE.Mesh(reliefGrid(gl, gl, (u, v) => ({ p: [u - 0.17, v - 0.17, 0], t: [1, 0, 0], n: [0, 0, 1] })), discMat(rel)); sunG.add(disc);
  const gold = metalMat({ side: THREE.DoubleSide }), q = new Geo();
  for (let i = 0; i < 32; i++) { const a = (i + 0.5) / 32 * TAU, w = i % 2; w ? ray(q, a, R * 0.675, R * 0.275, 0.0066, 0.0050, 0.010, 0.0058, [1, 0, 0.26, 0.55 + 0.3 * r()]) : ray(q, a, R * 0.675, R * 0.335, 0.0118, 0, -0.006, 0.0088, [1, 0, 0.22, 0.25 * r()]); }
  for (let i = 0; i < 52; i++) { const a = i / 52 * TAU; ball(q, [Math.cos(a) * R * 0.670, Math.sin(a) * R * 0.670, 0.0068], 0.0054, [0.9, i % 4 === 0 ? 1 : 0, 0.20, 0.2], null, 10); }
  // gems: forehead, ears, four on the rim
  const FR = 0.432 * R; ball(q, [0, 0.655 * FR, 0.046], [0.0105, 0.0135, 0.0095], [1, 2, 0.1, 0], null, 18); ring(q, [0, 0.655 * FR, 0.0445], 0.0112, 0.0022, [0.95, 0, 0.2, 0.1], 30, null, 1.27);
  for (const s of [-1, 1]) { ball(q, [s * 0.440 * R, -0.03 * R, 0.0165], [0.0125, 0.0125, 0.0085], [1, 1, 0.1, 0], null, 18); ring(q, [s * 0.440 * R, -0.03 * R, 0.0160], 0.0140, 0.0032, [0.95, 0, 0.2, 0.1], 30); ring(q, [s * 0.440 * R, -0.03 * R, 0.0130], 0.0195, 0.0026, [0.9, 0, 0.22, 0.3], 34);
    for (let k = 0; k < 4; k++) { const y = -0.030 * R - 0.026 - k * 0.0125; ball(q, [s * 0.440 * R, y, 0.0185 - k * 0.0006], k === 3 ? [0.0050, 0.0085, 0.0050] : 0.0048, [1, k % 2 ? 4 : 0, 0.2, 0], null, 10); } }
  // plate behind
  lathe(q, [[0.02, -0.006], [R * 0.69, -0.006], [R * 0.705, -0.002], [R * 0.705, 0.005], [R * 0.69, 0.006]], 64, new THREE.Matrix4().makeRotationX(Math.PI / 2), [0.5, 0, 0.4, 0.7]);
  sunG.add(new THREE.Mesh(q.build(), gold));

  // ---- cradle of stone that holds it
  { const s = new Geo(), rot = new THREE.Matrix3().set(T.x, 0, N.x / Math.cos(LEAN), 0, 1, 0, T.z, 0, N.z / Math.cos(LEAN)); const at = (x, y, z) => [T.x * x + Math.cos(FACE) * z, AT + y, T.z * x + Math.sin(FACE) * z];
    for (const x of [-0.085, 0.085]) { block(s, r, { size: [0.050, 0.120, 0.155], at: at(x, 0.060, -0.015), rot, bevel: 0.010, seg: [2, 3, 3], chip: 0.6, chipSize: 0.018, rough: 0.003, mat: [1, 0.5, 0.05, 0.1] }); } block(s, r, { size: [0.30, 0.040, 0.19], at: at(0, 0.020, -0.01), rot, bevel: 0.008, seg: [6, 1, 3], chip: 0.7, chipSize: 0.018, rough: 0.003, mat: [1, 0.55, 0.05, 0.05] }); g.add(new THREE.Mesh(s.build(), stoneMat('hall', { off, scale: 2.4, tint: [0.50, 0.47, 0.43] }))); }

  // ---- offerings: everything is dropped on a height grid, so the heap rests on itself
  const HN = 96, HW = 1.20, H = new Float32Array(HN * HN).fill(AT), gi = x => Math.max(0, Math.min(HN - 1, Math.round((x / HW + 0.5) * (HN - 1)))), hAt = (x, z) => (Math.abs(x) > 0.57 || Math.abs(z) > 0.57) ? AT : H[gi(z) * HN + gi(x)];
  const raise = (x, z, rad, top) => { const c = HW / (HN - 1); for (let j = gi(z - rad); j <= gi(z + rad); j++) for (let i = gi(x - rad); i <= gi(x + rad); i++) { const X = (i / (HN - 1) - 0.5) * HW, Z = (j / (HN - 1) - 0.5) * HW; if (Math.hypot(X - x, Z - z) <= rad + c * 0.3) { const k = j * HN + i, t = top(X - x, Z - z); if (t > H[k]) H[k] = t; } } };
  const inv = new THREE.Matrix3().set(Math.cos(0.3), 0, -Math.sin(0.3), 0, 1, 0, Math.sin(0.3), 0, Math.cos(0.3));
  // stand of the sun blocks the middle
  raise(0, 0, 0.11, () => AT + 0.10); raise(T.x * 0.1, T.z * 0.1, 0.06, () => AT + 0.10); raise(-T.x * 0.1, -T.z * 0.1, 0.06, () => AT + 0.10);
  const o = new Geo(), M = new THREE.Matrix4(), E = new THREE.Euler(), vx = new THREE.Vector3(), F2 = (x, z) => [T.x * x + Math.cos(FACE) * z, T.z * x + Math.sin(FACE) * z];         // x to the viewer's right, z toward the viewer
  const cup = (x, z, k, tilt, yaw, kind = 0) => { const [X, Z] = F2(x, z), y = AT; M.makeRotationFromEuler(E.set(tilt, yaw, 0, 'YXZ')); const lift = tilt ? 0.050 * k : 0; M.setPosition(X, y + lift, Z); const w = [1, kind, 0.24, 0.3], d = [0.25, kind, 0.45, 0.7], tq = [0.9, 1, 0.2, 0];
    lathe(o, [[0.0005, 0.0005, d], [0.036, 0, w], [0.038, 0.004, w], [0.030, 0.010, w], [0.012, 0.020, w], [0.0085, 0.034, w], [0.0125, 0.041, w], [0.0125, 0.046, w], [0.0085, 0.053, w], [0.013, 0.062, w], [0.030, 0.070, w, 1], [0.042, 0.083, w, 1], [0.047, 0.099, w, 1], [0.0478, 0.103, tq], [0.0478, 0.113, tq], [0.0482, 0.116, w], [0.049, 0.132, w], [0.0515, 0.138, w], [0.0495, 0.1385, w], [0.0465, 0.130, d], [0.044, 0.098, d], [0.030, 0.078, d], [0.0005, 0.072, d]].map(p => [p[0] * k, p[1] * k, p[2], p[3]]), 48, M, w, 0.045);
    raise(X, Z, 0.055 * k, () => AT + (tilt ? 0.075 : 0.13) * k); };
  cup(-0.235, 0.085, 1.12, 0, 0.3); cup(0.265, 0.175, 1.0, 1.50, 2.3); cup(0.300, -0.13, 0.9, 0, 1.2);
  // bowl of jade beads and gems
  { const [X, Z] = F2(0.215, 0.015), w = [1, 0, 0.25, 0.35], d = [0.35, 0, 0.45, 0.7]; M.makeTranslation(X, AT, Z); lathe(o, [[0.0005, 0.0005, d], [0.034, 0, w], [0.036, 0.006, w], [0.034, 0.010, w], [0.058, 0.022, w, 0.6], [0.076, 0.044, w, 0.6], [0.083, 0.062, w], [0.0855, 0.064, w], [0.082, 0.066, w], [0.072, 0.045, d], [0.05, 0.026, d], [0.0005, 0.02, d]], 56, M, w, 0.03);
    for (let i = 0; i < 44; i++) { const a = r() * TAU, d2 = Math.sqrt(r()) * 0.062, s = 0.0075 + r() * 0.0055; ball(o, [X + Math.cos(a) * d2, AT + 0.050 + (0.062 - d2) * 0.42 + r() * 0.007, Z + Math.sin(a) * d2], [s * (1 + r() * 0.5), s, s], [0.95, [4, 1, 4, 2, 0][Math.floor(r() * 5)], 0.18, r()], null, 12); } raise(X, Z, 0.085, () => AT + 0.075); }
  // coins
  const C = [], cr = 0.0235, th = 0.0026, keep = [[...F2(0.215, 0.015), 0.098], [...F2(-0.235, 0.085), 0.050], [...F2(0.300, -0.13), 0.045]];
  for (let i = 0; i < 330; i++) { const front = i < 240, a = (r() - 0.5) * (front ? 3.0 : 5.6), d = front ? 0.135 + Math.pow(r(), 1.5) * 0.34 : 0.15 + Math.pow(r(), 0.8) * 0.34, [x, z] = F2(Math.sin(a) * d * 1.05, Math.cos(a) * d), s = 0.88 + r() * 0.22, rad = cr * s; if (Math.max(Math.abs(x), Math.abs(z)) > 0.535 || keep.some(k => Math.hypot(x - k[0], z - k[1]) < k[2])) continue;
    let sx = 0, sz = 0, sd = 0; const pts = [[0, 0]]; for (let k = 0; k < 10; k++) pts.push([Math.cos(k * TAU / 10) * rad * 0.92, Math.sin(k * TAU / 10) * rad * 0.92]); const hs = pts.map(p => hAt(x + p[0], z + p[1])), mean = hs.reduce((p, c) => p + c, 0) / hs.length; pts.forEach((p, k) => { sx += (hs[k] - mean) * p[0]; sz += (hs[k] - mean) * p[1]; sd += p[0] * p[0]; }); let gx = sx / sd + (r() - 0.5) * 0.05, gz = sz / sd + (r() - 0.5) * 0.05; const gm = Math.hypot(gx, gz); if (gm > 0.62) { gx *= 0.62 / gm; gz *= 0.62 / gm; }
    let y = -9; pts.forEach((p, k) => { y = Math.max(y, hs[k] - gx * p[0] - gz * p[1]); }); if (y > AT + 0.085) continue; C.push([x, y + th / 2 * s, z, gx, gz, s, r() * TAU]); raise(x, z, rad, (X, Z) => y + gx * X + gz * Z + th * s); }
  { const c = new Geo(), prof = [[0.0002, -th / 2], [cr * 0.95, -th / 2], [cr, -th * 0.28], [cr, th * 0.28], [cr * 0.95, th / 2], [0.0002, th / 2]], all = []; lathe(c, [[0.0002, -th / 2], [cr * 0.955, -th / 2]], 30, new THREE.Matrix4(), [0.8, 0, 0.30, 0.4]); lathe(c, [[cr * 0.955, -th / 2], [cr, -th * 0.26], [cr, th * 0.26], [cr * 0.955, th / 2]], 30, new THREE.Matrix4(), [0.9, 0, 0.26, 0.4]); lathe(c, [[cr * 0.955, th / 2], [0.0002, th / 2]], 30, new THREE.Matrix4(), [1, 0, 0.27, 0.35]);
    const im = new THREE.InstancedMesh(c.build(), metalMat({ coin: true, side: THREE.DoubleSide }), C.length), up = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3(); C.forEach(([x, y, z, gx, gz, s, a], i) => { up.set(-gx, 1, -gz).normalize(); X.set(Math.cos(a), 0, Math.sin(a)); X.addScaledVector(up, -X.dot(up)).normalize(); Z.crossVectors(X, up); M.makeBasis(X, up, Z).scale(vx.set(s, s, s)).setPosition(x, y, z); im.setMatrixAt(i, M); }); im.frustumCulled = false; g.add(im); }
  // a string of beads slides off the edge of the altar; loose stones between the coins
  { const P = []; for (let i = 0; i <= 90; i++) { const t = i / 90, [x, z] = F2(-0.13 - 0.10 * Math.sin(t * 5.0) - 0.06 * t, 0.17 + t * 0.40); P.push([x, z]); } let acc = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); acc += d; if (acc > 0.0165) { acc = 0; const [x, z] = P[i], s = 0.0078, y = hAt(x, z) + s; if (Math.max(Math.abs(x), Math.abs(z)) > 0.56) break; ball(o, [x, y, z], i % 3 === 0 ? s * 1.15 : s, [0.95, i % 3 === 0 ? 0 : i % 2 ? 1 : 4, 0.2, 0.2], null, 12); } } }
  for (let i = 0; i < 26; i++) { const a = (r() - 0.5) * 3.4, d = 0.17 + r() * 0.30, [x, z] = F2(Math.sin(a) * d, Math.cos(a) * d), s = 0.006 + r() * 0.007; if (Math.max(Math.abs(x), Math.abs(z)) > 0.53) continue; ball(o, [x, hAt(x, z) + s * 0.8, z], [s * 1.3, s * 0.85, s], [0.95, [2, 1, 4][i % 3], 0.14, 0], null, 14); }
  g.add(new THREE.Mesh(o.build(), gold));

  // ---- cards: soft lights that exist only in the reflections, the way a product shot is lit
  const cards = new THREE.Group(), card = (az, el, d, w, h, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Vector3(...c) } }, vertexShader: 'out vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'precision highp float; in vec2 u; out vec4 o; uniform vec3 c; void main(){ vec2 e=smoothstep(1.,.55,abs(u)); o=vec4(c*(.25+.75*e.x*e.y),1.); }' })); const a = FACE + az * L.RAD, e = el * L.RAD; m.position.set(Math.cos(a) * Math.cos(e) * d, L.TREASURE_Y + Math.sin(e) * d, Math.sin(a) * Math.cos(e) * d); m.lookAt(0, L.TREASURE_Y, 0); cards.add(m); };
  card(-38, 42, 2.4, 1.5, 0.9, [3.4, 2.5, 1.55]); card(52, 18, 2.6, 0.45, 2.1, [1.5, 1.9, 2.3]); card(8, 78, 2.6, 1.6, 1.6, [5.0, 5.6, 6.0]); card(-80, 5, 2.4, 0.5, 1.8, [3.0, 1.45, 0.55]); card(10, -22, 2.0, 1.8, 0.35, [1.3, 0.62, 0.22]); card(95, 25, 2.5, 0.4, 1.5, [2.2, 1.2, 0.5]);
  cards.visible = false; g.add(cards);

  const cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), cc = new THREE.CubeCamera(0.05, 40, cube); ENV.value = cube.texture;
  return {
    group: g, sun: sunG, normal: N,
    /** record what the gold sees. Called once, with the hall fully lit */
    capture(scene, S) { const vis = []; g.children.forEach(c => { vis.push(c.visible); c.visible = c === cards; }); cards.traverse(c => { c.visible = true; }); ENV.value = null; cc.position.set(0, L.TREASURE_Y, CZ - S); scene.add(cc); cc.updateMatrixWorld(true); cc.update(renderer, scene); scene.remove(cc); ENV.value = cube.texture; g.children.forEach((c, i) => { c.visible = vis[i]; }); cards.visible = false; },
    update(T) { g.visible = T > 11.5; U.uGlow.value = 0.16 * TL.ss(15.6, 17.0, T) * (1 + 0.5 * TL.ss(18.8, 19.7, T)); },
  };
}
