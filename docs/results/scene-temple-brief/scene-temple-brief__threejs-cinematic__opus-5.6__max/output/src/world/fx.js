// 살아 있는 것들과 가루: 박쥐 떼, 떠다니는 먼지, 불티, 낙석과 모래, 먼지구름, 떨어지는 잎.
// 상태를 쌓지 않고 전부 시간 T에서 바로 계산하므로 어느 시점으로 건너뛰어도 같은 그림이 나온다.
import * as THREE from 'three';
import { make, U } from '../materials.js';
import { UNI, LIB } from '../glsl/common.js';
import { rng, mix, clamp } from '../lib/rng.js';
import { L, floorY, levelAt } from '../layout.js';

const LIT = /* glsl */`
vec3 litP(vec3 P){ vec3 c=SKYC*uSkyI*.07*smoothstep(-3.,4.,P.z);
  if(uSunI>0.&&P.z>1.){ c+=SUNC*uSunI*canopy(P)*.16; /* 정점 셰이더에서는 비교 샘플러를 쓸 수 없다(D3D) */ }
  if(uTorchI>0.){ vec3 l=uTorchPos-P; c+=TORCHC*uTorchI/(dot(l,l)+.40)*.16; }
  if(uShaftI>0.) c+=SHAFTC*uShaftI*shaftCookie(P)*2.2;
  if(uDoorI>0.&&P.z<-3.) c+=COOLC*uDoorI*.22*exp(-max(P.z+20.,0.)*.25);
  if(P.z<-20.8){ c+=COOLC*uCoolI*.030+vec3(1.,.80,.50)*uOpen*.07; if(uOpen>0.) c+=BEAMC*uBeamI*beamCookie(P)*.17; }
  return c; }
float px1(float d){ return 2.*d/(projectionMatrix[1][1]*uRes.y); } // 거리 d에서 1픽셀의 크기(m)
`;
const fxMat = (vs, fs, o = {}) => new THREE.ShaderMaterial({ vertexShader: UNI + LIB + LIT + vs, fragmentShader: 'precision highp float; precision highp int; uniform sampler2D tNoise; uniform float uT;\n' + fs, defines: { ZONE: 3 }, uniforms: o.uniforms ? { ...U, ...o.uniforms } : U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: o.over ? THREE.OneMinusSrcAlphaFactor : THREE.OneFactor, blendEquation: THREE.AddEquation });
const QUAD = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; })();
function quads(A, mat, name) { const g = new THREE.InstancedBufferGeometry(); g.index = QUAD.index; g.setAttribute('position', QUAD.attributes.position); let n = 0; for (const k in A) { const [d, s] = A[k]; g.setAttribute(k, new THREE.InstancedBufferAttribute(d instanceof Float32Array ? d : new Float32Array(d), s)); n = d.length / s; } g.instanceCount = n; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.name = name; m.userData.noShadow = true; m.userData.noRefl = true; m.renderOrder = 10; return m; }

export function addFX(grp, torchAt, topY, q = { motes: 1 }) {
  const out = []; const add = (m, a, b, r = 10) => { m.renderOrder = r; grp.add(m); out.push([m, a, b]); return m; };
  const R = rng(4242);

  // ---------------------------------------------------------------- 탄도 입자: 모래, 불티, 물방울
  const a = [], b = [], c = [], d = []; // a: 시작점+t0, b: 초속+수명, c: 중력, 저항, 크기, 밝기, d: 바닥 y, 자체발광, -, -
  const P = (p, t0, v, life, g, k, size, br, fl = -99, em = 0) => { a.push(...p, t0); b.push(...v, life); c.push(g, k, size, br); d.push(fl, em, R(), 0); };
  // 불티: 횃불이 지나간 자리에서 피어오른다
  for (let i = 0; i < 270; i++) { const t = i < 40 ? mix(3.3, 4.7, R()) : mix(4.6, 12.7, R()); const p = torchAt(t), run = t > 10 ? 1 : 0; P([p[0] + R.range(-0.05, 0.05), p[1] + R.range(-0.02, 0.1), p[2] + R.range(-0.05, 0.05)], t, [R.range(-0.5, 0.15), R.range(0.3, 1.2), R.range(-0.4, 0.3) - run * 1.5], R.range(0.5, 1.5), -0.7, 1.3, R.range(0.0016, 0.0036), R.range(0.5, 1.4), -99, 1); }
  // 진동에 천장 이음새에서 쏟아지는 모래: 카메라가 닿기 조금 전부터 줄기마다
  const ST = []; for (let i = 0; i < 17; i++) ST.push([R.range(-1.05, 1.05), R.range(-8.2, -19.4)]); ST.push([-0.3, -9.2], [0.45, -8.4], [-0.7, -7.9]);
  for (const [x, z] of ST) { const near = clamp(9.25 + (-z - 7.5) * 0.17, 9.22, 11.6), y = levelAt(z) + 4.28 - Math.max(0, Math.abs(x) - 0.33) / 0.236 * 0.4; for (let i = 0; i < 62; i++) P([x + R.range(-0.07, 0.07), y, z + R.range(-0.16, 0.16)], near + Math.pow(R(), 1.6) * 1.5, [R.range(-0.16, 0.16), R.range(-0.4, 0), R.range(-0.16, 0.16)], 1.4, 9.8, 1.1, R.range(0.002, 0.0055), R.range(0.5, 1.3), floorY(z)); }
  // 석문이 바닥을 때릴 때 튀는 돌가루
  for (let i = 0; i < 170; i++) { const s = R.sign(); P([R.range(-1.2, 1.2), L.lv[2] + 0.03, -20.75], 12.71 + R() * 0.03, [R.range(-1.2, 1.2), R.range(0.4, 3.2), -R.range(1.5, 6.0)], 1.2, 9.8, 1.4, R.range(0.002, 0.006), R.range(0.5, 1.2), L.water); }
  // 이빨 끝과 천장에서 떨어지는 물방울
  for (const [x, z, y, t] of [[-0.62, 3.2, 3.15, 3.0], [0.55, 3.1, 3.2, 3.35], [-0.2, 3.3, 3.3, 3.7], [0.9, 2.9, 3.0, 2.6], [0.2, 1.4, 4.2, 4.3], [-0.5, -6.0, 3.9, 5.6], [0.4, -8.0, 3.6, 7.2], [-0.45, -9.3, 3.6, 8.0]]) P([x, y, z], t, [0, 0, 0], 1.1, 9.8, 0.05, 0.005, 5, floorY(z));
  for (const [x, z, t] of [[-2.2, -27.6, 13.4], [1.9, -26.2, 14.7], [-1.5, -25.4, 16.1], [2.4, -28.4, 17.4], [-2.9, -30.2, 18.5]]) P([x, L.water + 8.4, z], t - 1.325, [0, 0, 0], 1.33, 9.8, 0.02, 0.006, 7, L.water);
  // 돌뚜껑이 밀리며 구멍 둘레에서 흘러내리는 모래
  for (let i = 0; i < 1500; i++) { const s = Math.floor(R() * 7), an = [1.35, 1.9, 0.75, 2.5, 4.4, 5.3, 0.1][s] + R.range(-0.10, 0.10) * (s < 3 ? 1.6 : 1); const t0 = (R() < 0.16 ? 13.40 : 13.90) + (s < 3 ? Math.pow(R(), 1.35) * 3.2 : 0.35 + Math.pow(R(), 1.2) * 2.6); const r = L.holeR * R.range(0.93, 1.0); P([L.hole[0] + Math.cos(an) * r, topY + 0.05, L.hole[2] + Math.sin(an) * r], t0, [R.range(-0.16, 0.16) - Math.cos(an) * 0.10, R.range(-0.5, 0), R.range(-0.16, 0.16) - Math.sin(an) * 0.10], 1.9, 9.8, 0.75, R.range(0.0025, 0.0075), R.range(0.5, 1.5), L.water); }
  const spark = fxMat(/* glsl */`attribute vec4 aA,aB,aC,aD; varying vec2 vQ; varying vec3 vC;
    void main(){ float t=uT-aA.w; vQ=position.xy; vC=vec3(0.); gl_Position=vec4(2.,2.,2.,1.); if(t<0.||t>aB.w) return; float k=max(aC.y,.02), e=exp(-k*t); vec3 g=vec3(0.,-aC.x,0.)/k; vec3 p=aA.xyz+(aB.xyz-g)*(1.-e)/k+g*t, v=(aB.xyz-g)*e+g;
      if(aD.y>.5){ float w=aD.z*40.; p+=vec3(sin(t*7.+w),sin(t*5.+w*2.)*.5,cos(t*6.+w*3.))*.035*t; } if(p.y<aD.x) return;
      float ds=length(p-uCam); float px=px1(ds), r=max(aC.z,px*.75), gain=min(1.,(aC.z*aC.z)/(r*r)*1.6+.10); vec4 c0=projectionMatrix*viewMatrix*vec4(p,1.), c1=projectionMatrix*viewMatrix*vec4(p-v*.020,1.); if(c0.w<.08||c1.w<.05) return;
      vec2 a0=c0.xy/c0.w, a1=c1.xy/c1.w, asp=vec2(uRes.x/uRes.y,1.); vec2 dv=(a0-a1)*asp; float l=length(dv); vec2 T=l>1e-5?dv/l:vec2(0.,1.), N=vec2(-T.y,T.x); float h=r/(ds)*projectionMatrix[1][1]; vec2 o=T*(position.y*(l*.5+h)-l*.5)+N*position.x*h; gl_Position=vec4(c0.xy+o/asp*c0.w,c0.zw);
      float fade=smoothstep(0.,.04,t)*(aD.y>.5?pow(1.-t/aB.w,1.3)*(.6+.6*sin(t*50.+aD.z*60.)):smoothstep(aB.w,aB.w-.25,t))*smoothstep(.12,.5,ds); vC=(aD.y>.5?mix(vec3(1.,.50,.14),vec3(1.,.20,.03),t/aB.w)*7.*step(.02,uTorchI+.5):litP(p)*1.5)*aC.w*gain*fade*h/(h+l*.5*.65); }`,
    `varying vec2 vQ; varying vec3 vC; void main(){ float d=dot(vQ,vQ); gl_FragColor=vec4(vC*exp(-d*2.6)*smoothstep(1.,.6,max(abs(vQ.x),abs(vQ.y))),0.); }`);
  add(quads({ aA: [a, 4], aB: [b, 4], aC: [c, 4], aD: [d, 4] }, spark, 'sparks'), 2.5, 19);

  // ---------------------------------------------------------------- 모래 줄기: 세로로 흐르는 얇은 장막
  { const A = [], B = []; const Q = rng(515); const fall = (x, y0, z, y1, w, t0, t1, al) => { A.push(x, y0, z, y1); B.push(w, t0, t1, al); };
    for (const [x, z] of ST) fall(x, levelAt(z) + 4.28 - Math.max(0, Math.abs(x) - 0.33) / 0.236 * 0.4, z, floorY(z), Q.range(0.03, 0.10), clamp(9.25 + (-z - 7.5) * 0.17, 9.22, 11.6), clamp(9.25 + (-z - 7.5) * 0.17, 9.22, 11.6) + Q.range(1.2, 2.4), Q.range(0.5, 1));
    for (const [an, w, t0, t1, al] of [[1.25, 0.13, 13.42, 16.3, 1], [1.72, 0.08, 13.90, 15.6, 0.9], [0.86, 0.10, 13.98, 15.9, 0.8], [2.15, 0.06, 14.25, 15.8, 0.8], [0.35, 0.06, 14.6, 16.0, 0.7], [2.75, 0.07, 14.9, 15.9, 0.6]]) fall(L.hole[0] + Math.cos(an) * L.holeR * 0.97, topY + 0.05, L.hole[2] + Math.sin(an) * L.holeR * 0.97, L.water, w, t0, t1, al);
    const N = 26, g = new THREE.InstancedBufferGeometry(), ps = [], ix = []; for (let j = 0; j <= N; j++) { ps.push(-1, j / N, 0, 1, j / N, 0); if (j < N) ix.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); } g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setIndex(ix); g.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.instanceCount = A.length / 4;
    const m = new THREE.Mesh(g, fxMat(/* glsl */`attribute vec4 aA,aB; varying vec3 vC; varying vec4 vF; varying float vQx; // vF: 가로, 낙하 시간, 줄기 위 거리, 씨
      void main(){ vC=vec3(0.); vF=vec4(0.); vQx=position.x*1.25; gl_Position=vec4(2.,2.,2.,1.); float t=uT-aB.y; if(t<0.||uT>aB.z+1.6) return; float H=aA.y-aA.w, h=H*position.y*position.y, tf=sqrt(2.*h/9.8)*1.08; // 그 높이까지 떨어지는 데 걸리는 시간
        vec3 p=vec3(aA.x,aA.y-h,aA.z); vec3 to=p-uCam; vec2 s=normalize(vec2(-to.z,to.x)+1e-5); float ds=length(to); float w=aB.x*(.55+.75*position.y); p.xz+=s*position.x*max(w,px1(ds)*1.5); vF=vec4(position.x*w,uT-tf,h,aA.x*7.+aA.z); float env=smoothstep(0.,.12,t-tf)*(1.-smoothstep(aB.z-.5,aB.z,uT-tf))*smoothstep(1.1,2.9,ds)*smoothstep(0.,.03,position.y)*(1.-.45*position.y); vC=litP(p)*aB.w*env; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      `varying vec3 vC; varying vec4 vF; varying float vQx; void main(){ // 떨어지는 시간이 같은 알갱이는 같은 순간에 출발했다 → 무늬가 중력대로 늘어난다
        float a=textureLod(tNoise,vec2(vF.x*2.6+vF.w*.31,vF.y*1.15),0.).r, b=textureLod(tNoise,vec2(vF.x*7.+vF.w*.17,vF.y*2.7),0.).g, c=textureLod(tNoise,vec2(vF.x*19.,vF.y*5.2+vF.w),0.).r; float e=abs(vQx); float d=(.30+.95*smoothstep(.36,.80,a*.40+b*.32+c*.34))*exp(-e*e*3.2); gl_FragColor=vec4(vC*d*.72,d*.30*step(1e-5,dot(vC,vC))); }`, { over: true }));
    m.frustumCulled = false; m.userData.noShadow = true; m.userData.noRefl = true; m.name = 'sand'; add(m, 9.2, 19.6, 9); }

  // ---------------------------------------------------------------- 떠다니는 먼지: 카메라 둘레 상자 안에서 감긴다
  const nM = Math.round(1100 * q.motes), mo = new Float32Array(nM * 4); for (let i = 0; i < nM * 4; i++) mo[i] = R();
  const mote = fxMat(/* glsl */`attribute vec4 aM; uniform vec3 uDofP; varying vec2 vQ; varying vec4 vC;
    void main(){ vQ=position.xy; vC=vec4(0.); vec3 B=vec3(7.,4.6,8.); vec3 w=vec3(sin(uT*.31+aM.y*40.)*.25+uT*.05,sin(uT*.23+aM.x*30.)*.20-uT*.035,cos(uT*.27+aM.z*50.)*.25); vec3 fw=-vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z); vec3 cc=uCam+fw*3.2; vec3 p=cc+(fract(aM.xyz+(w-cc)/B)-.5)*B; gl_Position=vec4(2.,2.,2.,1.);
      vec3 e=abs(p-cc)/B*2.; float ef=smoothstep(1.,.75,max(e.x,max(e.y,e.z))); float ds=length(p-uCam); vec4 c0=projectionMatrix*viewMatrix*vec4(p,1.); if(c0.w<.15) return; vec3 L0=litP(p); if(dot(L0,L0)<1e-5) return;
      float s=mix(.0011,.0034,aM.w*aM.w), px=px1(ds), co=abs(uDofP.x*(1./uDofP.y-1./c0.w)); co=min(co,uDofP.z*.9)*px*.42; float r=sqrt(s*s+co*co+px*px*.45); gl_Position=c0; gl_Position.xy+=position.xy*vec2(uRes.y/uRes.x,1.)*r*projectionMatrix[1][1]; L0=L0/(1.+luma(L0)*1.6); vC=vec4(L0*2.1*ef*min(1.,s*s/(r*r)*1.8)*smoothstep(.35,1.3,ds)*(.7+.5*sin(uT*3.+aM.x*90.)),co/r); }`,
    `varying vec2 vQ; varying vec4 vC; void main(){ float d=length(vQ); float a=mix(exp(-d*d*3.),smoothstep(1.,.85,d)*.75,vC.a); gl_FragColor=vec4(vC.rgb*a,0.); }`, { uniforms: { uDofP: { value: new THREE.Vector3(20, 5, 20) } } });
  const mm = add(quads({ aM: [mo, 4] }, mote, 'motes'), 0, 20, 11); out.mote = mm.material.uniforms.uDofP;

  // ---------------------------------------------------------------- 먼지구름
  const pa = [], pb = [], pc = []; const puff = (p, t0, v, life, r0, r1, al) => { pa.push(...p, t0); pb.push(...v, life); pc.push(r0, r1, al, R() * 10); };
  for (const [x, z] of ST) { const t0 = clamp(9.25 + (-z - 7.5) * 0.17, 9.22, 11.6), y = levelAt(z) + 3.7 - Math.abs(x) * 0.9; puff([x, y, z], t0 + 0.05, [0, -0.9, 0], 2.4, 0.22, 0.80, 0.13); }
  for (let i = 0; i < 12; i++) puff([R.range(-1, 1), floorY(-7.1) + 0.1, -7.1 - R() * 0.9], 9.21 + R() * 0.06, [R.range(-0.7, 0.7), R.range(0.2, 0.7), R.range(-0.9, 0.7)], 2.0, 0.15, 0.85, 0.34); // 바닥판이 주저앉은 자리
  for (let i = 0; i < 30; i++) { const s = R.range(-1, 1); puff([s * 1.1, L.lv[2] + R.range(0.02, 0.5), -20.8 - R() * 0.2], 12.70 + R() * 0.10, [s * 1.6, R.range(0.2, 1.3), -R.range(2.0, 6.0)], R.range(1.8, 2.8), 0.20, R.range(0.9, 1.6), 0.42); }
  for (let i = 0; i < 9; i++) { const an = 0.4 + i * 0.28; puff([L.hole[0] + Math.cos(an) * 1.15, topY - 0.1, L.hole[2] + Math.sin(an) * 1.15], 13.9 + i * 0.06, [0, -1.1, 0], 3.0, 0.30, 1.25, 0.030); }
  for (let i = 0; i < 14; i++) puff([R.range(-1.0, 1.0), R.range(0.4, 2.6), R.range(0.6, 2.6)], 0.95 + i * 0.07, [R.range(-0.9, 0.9), R.range(0.1, 1.0), R.range(3.0, 6.5)], R.range(2.6, 3.6), 0.5, R.range(1.3, 2.3), 0.16); // 박쥐와 함께 입에서 터져 나오는 묵은 먼지
  const cloud = fxMat(/* glsl */`attribute vec4 aA,aB,aC; varying vec2 vQ; varying vec4 vC; varying float vS;
    void main(){ float t=uT-aA.w; vQ=position.xy; vC=vec4(0.); vS=aC.w; gl_Position=vec4(2.,2.,2.,1.); if(t<0.||t>aB.w) return; float k=1.7; vec3 p=aA.xyz+aB.xyz*(1.-exp(-k*t))/k; float u=t/aB.w, r=mix(aC.x,aC.y,1.-exp(-2.2*u)/1.); vec4 c=viewMatrix*vec4(p,1.); float ds=-c.z; float an=aC.w+t*.25; vec2 o=mat2(cos(an),sin(an),-sin(an),cos(an))*position.xy*r; c.xy+=o; gl_Position=projectionMatrix*c; float al=aC.z*smoothstep(0.,aA.w<9.?.7:.10,t)*pow(1.-u,1.6)*smoothstep(.1,.9,ds); vec3 lc=litP(p)*1.25; vC=vec4(aA.w<9.?lc/(1.+luma(lc)*9.):lc,al); }`,
    `varying vec2 vQ; varying vec4 vC; varying float vS; void main(){ float d=length(vQ); vec2 w=vQ*.16+vS*.37; float n=textureLod(tNoise,w+uT*.012,0.).r*.55+textureLod(tNoise,w*2.3-uT*.02,0.).g*.45; float a=vC.a*smoothstep(1.15,.0,d+(.5-n)*1.25)*smoothstep(1.,.35,d); gl_FragColor=vec4(vC.rgb*a,a); }`, { over: true });
  add(quads({ aA: [pa, 4], aB: [pb, 4], aC: [pc, 4] }, cloud, 'puffs'), 0.9, 17.5, 9);

  // ---------------------------------------------------------------- 낙석: 한 번 튀고 멈춘다
  { const g0 = new THREE.IcosahedronGeometry(1, 1); const pp = g0.attributes.position, Q = rng(77); for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i); const k = 1 + 0.22 * Math.sin(x * 5 + y * 3) * Math.cos(z * 4 + 1) - 0.12 * Math.sin(y * 7 + z); pp.setXYZ(i, x * k, y * k * 0.72, z * k * 0.9); } g0.computeVertexNormals();
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', pp); g.setAttribute('normal', g0.attributes.normal); const A = [], B = []; for (let i = 0; i < 64; i++) { const z = Q.range(-7.4, -19.3), x = Q.range(-1.15, 1.15); const t = clamp(9.3 + (-z - 7.5) * 0.17 + Q.range(-0.1, 0.9), 9.25, 12.4); A.push(x, levelAt(z) + 4.1 - Math.abs(x) * 1.5, z, t); B.push(Q.range(0.012, 0.055), floorY(z), Q.range(-0.5, 0.5), Q.range(4, 14)); } g.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.instanceCount = 64;
    const m = new THREE.Mesh(g, make({ zone: 1, vs: /* glsl */`attribute vec4 aA,aB; varying vec3 vP,vN; void main(){ float t=uT-aA.w; vP=vec3(0.); vN=normal; gl_Position=vec4(2.,2.,2.,1.); if(t<0.) return; float h=aA.y-aB.y-aB.x*.6, th=sqrt(2.*h/9.8), v=9.8*th*.28, t2=2.*v/9.8; float y=t<th?h-4.9*t*t:t<th+t2?v*(t-th)-4.9*(t-th)*(t-th):0.; float tm=min(t,th+t2), a=aB.w*tm; float lat=aB.z*(t<th?t*.3:th*.3+(tm-th)*1.4); vec3 q=position*aB.x*smoothstep(.55,1.05,distance(vec3(aA.x+lat,aB.y+y,aA.z+lat*.5),uCam)); /* 렌즈에 바짝 붙는 돌은 그리지 않는다 */ q=vec3(cos(a)*q.x+sin(a)*q.y,-sin(a)*q.x+cos(a)*q.y,q.z); vN=vec3(cos(a)*vN.x+sin(a)*vN.y,-sin(a)*vN.x+cos(a)*vN.y,vN.z); vP=q+vec3(aA.x+lat,aB.y+aB.x*.6+y,aA.z+lat*.5); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fs: /* glsl */`varying vec3 vP,vN; void main(){ Surf f; f.P=vP; f.N=normalize(vN); f.V=normalize(uCam-vP); f.alb=vec3(.085,.074,.058); f.rough=.95; f.metal=0.; f.thin=0.; f.bake=vec4(.02,.1,0.,.8); f.ao=.9; gl_FragColor=vec4(applyFog(shade(f),vP),1.); }` })); m.frustumCulled = false; m.name = 'pebbles'; m.userData.noRefl = true; add(m, 9.2, 13.4, 0); }

  // ---------------------------------------------------------------- 박쥐 떼: 입에서 쏟아져 카메라를 스쳐 밀림으로 흩어진다
  { const p = [], w = []; const V = (x, y, z, k) => { p.push(x, y, z); w.push(k); return p.length / 3 - 1; }; const idx = []; // k: 0 몸통, 1 팔, 2 날개끝
    const ring = [[-0.10, 0.012], [-0.06, 0.034], [0.02, 0.040], [0.08, 0.030], [0.115, 0.022], [0.135, 0.008]]; ring.forEach(([z, r], j) => { for (let i = 0; i < 6; i++) { const an = (i / 6) * 6.283; V(Math.cos(an) * r, Math.sin(an) * r * 0.9, z, 0); } if (j) for (let i = 0; i < 6; i++) { const A = (j - 1) * 6 + i, B = (j - 1) * 6 + (i + 1) % 6; idx.push(A, B, A + 6, B, B + 6, A + 6); } });
    for (const s of [-1, 1]) { const e = V(s * 0.016, 0.022, 0.108, 0), f = V(s * 0.030, 0.026, 0.100, 0), h = V(s * 0.030, 0.064, 0.100, 0); idx.push(e, f, h); // 귀
      const sh = V(s * 0.03, 0.01, 0.05, 0), el = V(s * 0.15, 0.015, 0.025, 1), wr = V(s * 0.27, 0.01, 0.078, 1), t1 = V(s * 0.60, 0, -0.005, 2), m1 = V(s * 0.45, -0.012, -0.022, 2), t2 = V(s * 0.44, 0, -0.072, 2), m2 = V(s * 0.325, -0.014, -0.036, 1), t3 = V(s * 0.28, 0, -0.100, 1), m3 = V(s * 0.155, -0.012, -0.050, 1), hp = V(s * 0.025, 0, -0.075, 0);
      for (const [A, B, C] of [[sh, el, hp], [sh, wr, el], [el, m3, hp], [el, t3, m3], [el, wr, t3], [wr, m2, t3], [wr, t2, m2], [wr, m1, t2], [wr, t1, m1]]) idx.push(A, B, C); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(w, 1)); g.setIndex(idx);
    const Q = rng(1313), n = 230, A = [], B = [], C = [], D = []; for (let i = 0; i < n; i++) { const t0 = 0.85 + Math.pow(Q(), 1.25) * 2.2, dur = Q.range(1.6, 2.3), low = Q() < 0.26, side = Q.sign(); // 입에서 나오자마자 얼굴 앞으로 부채처럼 퍼져 어두운 윤곽으로 보인다
      const sx = Q.range(-0.7, 0.7), mx = clamp(sx * 0.7 + side * Q.range(0, 0.75), -1.1, 1.1); A.push(sx, Q.range(0.9, 2.6), Q.range(-5.0, -2.4), t0); B.push(mx, Q.range(1.3, 3.1), 3.4, dur);
      C.push(low ? side * Q.range(1.3, 2.8) : mx + side * Q.range(0.2, 3.4), low ? Q.range(1.2, 2.6) : Q.range(3.2, 7.2), Q.range(5.4, 7.6), Q.range(0.44, 0.80)); D.push(low ? side * Q.range(3.0, 6.5) : side * Q.range(1.5, 8.5), low ? Q.range(1.6, 4.5) : Q.range(6.5, 13), Q.range(12, 17), Q()); }
    const NS = 5, K = []; for (let k = 0; k < NS; k++) for (let i = 0; i < n; i++) K.push(k / (NS - 1)); for (const [k, v] of [['aA', A], ['aB', B], ['aC', C], ['aD', D]]) { const w = []; for (let j = 0; j < NS; j++) w.push(...v); g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(w), 4)); } g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(K), 1)); g.instanceCount = n * NS;
    const m = new THREE.Mesh(g, make({ zone: 0, side: THREE.DoubleSide, depth: false, transparent: true, depthWrite: false, vs: /* glsl */`attribute float aW,aK; attribute vec4 aA,aB,aC,aD; varying vec3 vP; varying float vW; varying vec2 vO;
      vec3 pth(float u){ float f=1.-u; vec3 c1=aB.xyz+(aB.xyz-aA.xyz)*.35, c2=aC.xyz; vec3 a=mix(aA.xyz,aB.xyz,u*3.33), q=mix(mix(mix(aB.xyz,c1,0.),c2,0.),aC.xyz,0.); // 세 구간을 부드럽게 잇는 캣멀롬
        float s=u*3.; int i=int(min(floor(s),2.)); float t=s-float(i); vec3 p0,p1,p2,p3; vec3 A0=aA.xyz*2.-aB.xyz, A4=aD.xyz*2.-aC.xyz; if(i==0){p0=A0;p1=aA.xyz;p2=aB.xyz;p3=aC.xyz;} else if(i==1){p0=aA.xyz;p1=aB.xyz;p2=aC.xyz;p3=aD.xyz;} else {p0=aB.xyz;p1=aC.xyz;p2=aD.xyz;p3=A4;}
        return .5*(2.*p1+(p2-p0)*t+(2.*p0-5.*p1+4.*p2-p3)*t*t+(3.*p1-p0-3.*p2+p3)*t*t*t); }
      vec3 part(vec3 p, float sd){ vec2 d=p.xy-uCam.xy; float w=exp(-pow((p.z-uCam.z+.5)/2.4,2.)), r=length(d)+1e-3; float R=1.25+.9*fract(sd*7.3); p.xy=uCam.xy+d/r*sqrt(r*r+R*R*w); return p; } // 카메라에 가까워지면 둘레로 갈라진다
      void main(){ float tm=uT-aK*.0032; float u=(tm-aA.w)/aB.w; vW=aW; vO=vec2(abs(position.x),position.z); vP=vec3(0.); gl_Position=vec4(2.,2.,2.,1.); if(u<0.||u>1.) return; float sd=aD.w; vec3 c=part(pth(u),sd), c2=part(pth(min(u+.02,1.)),sd); vec3 F=normalize(c2-c+vec3(0.,0.,1e-4)); { vec3 r0=normalize(cross(vec3(0.,1.,0.),F)), u0=cross(F,r0); float tl=.38+.42*sin(tm*3.+sd*50.); F=F*cos(tl)+u0*sin(tl); } c+=vec3(sin(tm*9.+sd*40.)*.10,sin(tm*11.+sd*70.)*.09,0.); vec3 Rr=normalize(cross(vec3(0.,1.,0.),F)+vec3(1e-4,0.,0.)), Up=cross(F,Rr); { float bk=sin(sd*90.+tm*3.)*.85; vec3 r1=Rr*cos(bk)+Up*sin(bk); Up=Up*cos(bk)-Rr*sin(bk); Rr=r1; }
        float ph=tm*(62.+18.*sd)+sd*30.; float a1=sin(ph)*.98+.16, a2=sin(ph-.95)*.80; vec3 q=position; float sx=sign(q.x), ax=abs(q.x); if(aW>.5){ float r=min(ax,.25)-.03; vec2 j=vec2(.03+cos(a1)*r,sin(a1)*r); if(ax>.25){ float r2=ax-.25; j+=vec2(cos(a1+a2),sin(a1+a2))*r2; } float ty=q.y; q=vec3(sx*j.x,j.y+ty,q.z); } q.y+=-sin(ph)*.035; q*=aC.w;
        vP=c+Rr*q.x+Up*q.y+F*q.z; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fs: /* glsl */`varying vec3 vP; varying float vW; varying vec2 vO;
      float sg(vec2 p, vec2 a, vec2 b, float r0, float r1){ vec2 d=b-a; float h=clamp(dot(p-a,d)/dot(d,d),0.,1.); return smoothstep(1.,.35,length(p-a-d*h)/mix(r0,r1,h)); }
      void main(){ vec3 N=normalize(cross(dFdx(vP),dFdy(vP))); Surf f; f.P=vP; f.N=N; f.V=normalize(uCam-vP); if(dot(f.N,f.V)<0.) f.N=-f.N; float w=step(.06,vO.x);
        float bo=max(max(sg(vO,vec2(.03,.05),vec2(.15,.025),.017,.012),sg(vO,vec2(.15,.025),vec2(.27,.078),.013,.011)),max(max(sg(vO,vec2(.27,.078),vec2(.60,-.005),.011,.005),sg(vO,vec2(.27,.078),vec2(.44,-.072),.009,.005)),sg(vO,vec2(.27,.078),vec2(.28,-.100),.009,.005)));
        float n=textureLod(tNoise,vO*1.7,1.).r, tr=smoothstep(.07,-.10,vO.y); vec3 fur=vec3(.066,.050,.039)*(.55+.9*n), mem=mix(vec3(.030,.023,.019),vec3(.080,.058,.045),tr)*(.6+.8*n); f.alb=mix(fur,mix(mem,vec3(.016,.012,.010),bo),w); f.rough=.5; f.metal=0.; f.thin=.55*w*(1.-bo); f.bake=vec4(smoothstep(-3.,4.,vP.z)*(.55+.25*f.N.y+.20*f.N.z),0.,0.,1.); f.ao=1.; gl_FragColor=vec4(applyFog(shade(f),vP),.60); }` })); m.frustumCulled = false; m.name = 'bats'; m.userData.noShadow = true; add(m, 0.85, 5.4, 8);
    // 셔터 가운데 한 장만 깊이에 따로 새긴다: 렌즈 앞을 스치는 박쥐가 초점 밖으로 흐려지게
    const gz = new THREE.InstancedBufferGeometry(); gz.index = g.index; for (const k of ['position', 'aW']) gz.setAttribute(k, g.attributes[k]); for (const [k, v] of [['aA', A], ['aB', B], ['aC', C], ['aD', D]]) gz.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(v), 4)); gz.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(n).fill(0.5), 1)); gz.instanceCount = n;
    const mz = new THREE.Mesh(gz, new THREE.ShaderMaterial({ vertexShader: m.material.vertexShader, fragmentShader: 'void main(){ gl_FragColor=vec4(0.); }', defines: m.material.defines, uniforms: U, side: THREE.DoubleSide, transparent: true, colorWrite: false })); mz.frustumCulled = false; mz.name = 'batsZ'; mz.userData.noShadow = mz.userData.noRefl = true; add(mz, 0.85, 5.4, 8.5); }

  // ---------------------------------------------------------------- 떨어지는 잎: 밀림과 보물실 빛기둥
  { const Q = rng(99), A = [], B = []; for (let i = 0; i < 16; i++) { A.push(Q.range(-3.4, 3.4), Q.range(4.5, 8.5), Q.range(4.8, 11.5), Q.range(-3.5, 1.5)); B.push(Q.range(0.05, 0.10), Q.range(0.55, 0.9), Q(), 0); } for (let i = 0; i < 13; i++) { const an = Q() * 6.28, r = Q.range(0.2, 1.05); A.push(L.hole[0] + Math.cos(an) * r, topY + 0.1, L.hole[2] + Math.sin(an) * r, 14.6 + i * 0.34); B.push(Q.range(0.045, 0.085), Q.range(0.85, 1.3), Q(), 1); }
    const m = quads({ aA: [A, 4], aB: [B, 4] }, new THREE.ShaderMaterial({ vertexShader: UNI + LIB + LIT + /* glsl */`attribute vec4 aA,aB; varying vec2 vQ; varying vec3 vC; varying float vS;
      void main(){ float t=uT-aA.w; vQ=position.xy; vC=vec3(0.); vS=aB.z; gl_Position=vec4(2.,2.,2.,1.); if(t<0.||t>9.) return; float w=aB.z*30.; float ph=t*2.3+w; vec3 p=aA.xyz+vec3(sin(ph)*.28,-aB.y*(t+.10*sin(ph*2.)),cos(ph*.8)*.22); if(aB.w>.5) p+=vec3(.17,0.,-.42)*t; if(p.y<(aB.w>.5?-1.5:.05)) return;
        float a=sin(ph)*1.1, b=t*1.7+w, cc=cos(ph*.7)*.9; vec3 q=vec3(position.x*.42,position.y,0.)*aB.x; q.z=(position.y*position.y-.3)*.35*aB.x; q=vec3(q.x*cos(a)+q.z*sin(a),q.y,-q.x*sin(a)+q.z*cos(a)); q=vec3(q.x,q.y*cos(cc)-q.z*sin(cc),q.y*sin(cc)+q.z*cos(cc)); q=vec3(q.x*cos(b)+q.z*sin(b),q.y,-q.x*sin(b)+q.z*cos(b)); p+=q; vC=litP(p); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: /* glsl */`precision highp float; varying vec2 vQ; varying vec3 vC; varying float vS; void main(){ float w=.92*pow(max(1.-vQ.y*vQ.y,0.),.8)*(1.-.25*vQ.y); if(abs(vQ.x)>w) discard; vec3 a=mix(vec3(.30,.34,.06),vec3(.42,.22,.05),step(.5,vS))*(.7+.3*smoothstep(.06,.0,abs(vQ.x))); gl_FragColor=vec4(a*vC*2.6,1.); }`, defines: { ZONE: 3 }, uniforms: U, side: THREE.DoubleSide }), 'fall'); add(m, 0, 20, 0); }

  out.update = (t) => { for (const [m, t0, t1] of out) m.visible = t >= t0 && t <= t1; };
  return out;
}
