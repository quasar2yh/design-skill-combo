import * as THREE from 'three';
import { UNI, LIB, LIGHT, STONE_FN, SUN } from './glsl/common.js';
import { CFG } from './quality.js';

export const U = { // 전 재질이 같은 객체를 참조하는 공용 유니폼
  uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uRes: { value: new THREE.Vector2(1, 1) },
  uSunI: { value: 0 }, uSkyI: { value: 1 }, uTorchI: { value: 0 }, uShaftI: { value: 0 }, uBeamI: { value: 0 }, uOpen: { value: 0 }, uCoolI: { value: 0 }, uDoorI: { value: 0 }, uDoorY: { value: 1.43 },
  uSunDir: { value: new THREE.Vector3(...SUN).normalize() }, uTorchPos: { value: new THREE.Vector3() }, uTorchDir: { value: new THREE.Vector3(0, 0, -1) }, uBeamDir: { value: new THREE.Vector3(0, 1, 0) },
  uHole: { value: new THREE.Vector4() }, uLid: { value: new THREE.Vector3(0, 0, 1.42) },
  uSunM: { value: new THREE.Matrix4() }, uTorchM: { value: new THREE.Matrix4() }, uBeamM: { value: new THREE.Matrix4() },
  tSunS: { value: null }, tTorchS: { value: null }, tBeamS: { value: null }, tNoise: { value: null }, tStone: { value: null }, tMoss: { value: null }, tCanopy: { value: null }, tProbe: { value: null }, uProbeI: { value: 1 }, uEyeS: { value: 0 },
};

const HEAD = UNI + LIB + LIGHT;
const all = [];
export function make({ vs, fs, zone = 0, defines = {}, uniforms = {}, side = THREE.FrontSide, depth = true, ...rest }) {
  const d = { ZONE: zone, SH_N: CFG.SH_N, ...defines }; const uni = { ...U, ...uniforms };
  const m = new THREE.ShaderMaterial({ vertexShader: UNI + vs, fragmentShader: HEAD + fs, defines: d, uniforms: uni, side, ...rest });
  // 깊이 전용 짝(그림자 지도용)
  if (depth) m.userData.depth = new THREE.ShaderMaterial({ vertexShader: '#define DEPTH_ONLY\n' + UNI + vs, fragmentShader: 'void main(){ gl_FragColor=vec4(1.); }', defines: d, uniforms: uni, side: THREE.DoubleSide, colorWrite: false });
  all.push(m); return m;
}
export const allMaterials = all;

const VS_BLOCK = /* glsl */`
attribute vec4 aTan, aUVH, aSeed, aBake; varying vec3 vP, vN; varying vec4 vT, vUV, vSeed, vBake;
void main(){ vP=position; vN=normal; vT=aTan; vUV=aUVH*4.; vSeed=aSeed; vBake=aBake; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const FRET = /* glsl */`
// 계단 뇌문: 소용돌이 갈고리와 층계가 맞물린 12x8 문양
float frc(ivec2 c){ c.x=((c.x%12)+12)%12; if(c.y<0||c.y>7) return 0.; const int R0[8]=int[8](0x000,0xFFE,0xF02,0xE7A,0xC4A,0x85A,0x042,0x07E); return float((R0[c.y]>>c.x)&1); }
float fret(vec2 p){ vec2 q=p-.5, i=floor(q), f=q-i; f=smoothstep(.22,.78,f); ivec2 c=ivec2(i); return mix(mix(frc(c),frc(c+ivec2(1,0)),f.x),mix(frc(c+ivec2(0,1)),frc(c+ivec2(1,1)),f.x),f.y); }
`;
const FS_BLOCK = STONE_FN + FRET + /* glsl */`
varying vec3 vP, vN; varying vec4 vT, vUV, vSeed, vBake;
void main(){ vec3 N=normalize(vN), T=normalize(vT.xyz-N*dot(vT.xyz,N)), B=cross(N,T)*sign(vT.w); vec2 uv=vUV.xy+vSeed.xy*7.3; bool rt=vSeed.x>.5; if(rt) uv=uv.yx;
  vec4 s=texture2D(tStone,uv*.60), s2=texture2D(tStone,uv*2.7+.37), ms=texture2D(tMoss,uv*1.7);
  float de=min(vUV.z-abs(vUV.x),vUV.w-abs(vUV.y))+(s.r-.5)*.035; float joint=1.-smoothstep(.0,.060,de);
  vec3 a; float ro,cav; vec2 sl; stoneMat(vP,N,s,s2,ms,joint,vSeed.x,vSeed.y,a,ro,sl,cav); if(rt) sl=sl.yx;
  float hao=1.;
#if ZONE==2
  if(vSeed.w>.2){ // 새긴 무늬: 천장 아래 띠(w .3/.4)와 제단(w .8/1)
    bool al=vSeed.w>.7; float cs=al?.0212:.062; vec2 p=vec2(vUV.x+vUV.z,vUV.y)/cs+vec2(0.,4.); if(!al) p.y+=vSeed.w>.35?-5.:5.; float on=(al?1.:smoothstep(.0,.02,vUV.w-abs(vUV.y)))*step(abs(N.y),.5); const float e=.35; float h0=fret(p), hx=fret(p+vec2(e,0.))-fret(p-vec2(e,0.)), hy=fret(p+vec2(0.,e))-fret(p-vec2(0.,e)); float k=on*(al?1.:.8)*smoothstep(1.6,.5,fwidth(p.x)); sl=mix(sl,sl*.4,on*(al?1.:.3)); sl-=vec2(hx,hy)*k*.85; hao=mix(1.,mix(.42,1.,h0),k); a*=mix(1.,mix(.62,1.08,h0),k); if(al) a=mix(a,vec3(.40,.345,.26)*mix(.55,1.05,h0),.55); }
#endif
  Surf f; f.P=vP; f.N=normalize(N-(T*sl.x+B*sl.y)*.85); f.V=normalize(uCam-vP); f.N=normalize(f.N+f.V*max(0.,.02-dot(f.N,f.V))); f.alb=a; f.rough=ro; f.metal=0.; f.thin=0.; vec4 bk=clamp(vBake,0.,1.); f.bake=bk*bk; f.bake.w=bk.w; f.ao=(.10+.90*bk.w)*mix(.45,1.,cav)*(1.-.55*joint*joint)*hao;
  gl_FragColor=vec4(applyFog(shade(f),vP),1.); }`;

const VS_SCULPT = /* glsl */`
attribute float aMat; attribute vec4 aBake; varying vec3 vP, vN; varying vec4 vBake; flat varying float vM;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; vBake=aBake; vM=floor(aMat+.5); gl_Position=projectionMatrix*viewMatrix*w; }`;
// 축 투영 텍스처: 가중치가 있는 축만 샘플
export const TRIP = /* glsl */`
void trip(vec3 P, vec3 N, float seed, out vec4 s, out vec4 s2, out vec4 ms, out mat3 ax, out vec3 w){
  vec3 dx=dFdx(P), dy=dFdy(P); w=max(pow(abs(N),vec3(5.))-.015,0.); w/=(w.x+w.y+w.z); s=vec4(0); s2=vec4(0); ms=vec4(0);
  for(int k=0;k<3;k++){ float q=k==0?w.x:k==1?w.y:w.z; if(q>0.){ vec2 u=k==0?P.zy:k==1?P.xz:P.xy, a=k==0?dx.zy:k==1?dx.xz:dx.xy, b=k==0?dy.zy:k==1?dy.xz:dy.xy; u+=seed;
    vec4 t=textureGrad(tStone,u*.60,a*.60,b*.60), t2=textureGrad(tStone,u*2.7+.37,a*2.7,b*2.7), t3=textureGrad(tMoss,u*1.7,a*1.7,b*1.7); s+=t*q; s2+=t2*q; ms+=t3*q; } } }
vec3 slopeN(vec3 N, vec3 w, vec2 sl){ return normalize(N-(w.x*vec3(0.,sl.y,sl.x)+w.y*vec3(sl.x,0.,sl.y)+w.z*vec3(sl.x,sl.y,0.))*.85); }
`;
const FS_SCULPT = STONE_FN + TRIP + /* glsl */`
varying vec3 vP, vN; varying vec4 vBake; flat varying float vM; uniform float uSeed, uEyeS;
void main(){ vec3 N=normalize(vN); vec4 s,s2,ms; mat3 ax; vec3 w; trip(vP,N,uSeed,s,s2,ms,ax,w);
  float joint=0., t1=fract(uSeed*.731), t2=fract(uSeed*.387);
#ifdef FACADE
  { float row=floor(vP.y/.78); float cx=(vP.x+.55*mod(row,2.))/1.34; vec2 b=vec2((.5-abs(fract(cx)-.5))*1.34,(.5-abs(fract(vP.y/.78)-.5))*.78); vec2 id=vec2(floor(cx),row); float fz=smoothstep(.35,.7,abs(N.z)); t1=mix(.5,fract(sin(dot(id,vec2(12.9,78.2)))*437.5),fz); t2=mix(.4,fract(t1*57.3),fz); float d=min(b.x,b.y)+(s.r-.5)*.05; joint=(1.-smoothstep(.006,.050,d))*smoothstep(.45,.75,abs(N.z))*.9; }
#endif
  vec3 a; float ro,cav; vec2 sl; stoneMat(vP,N,s,s2,ms,joint,t1,t2,a,ro,sl,cav);
#ifdef EYES
  float ey=vM>.5&&vM<1.5?1.:0.; a=mix(a,vec3(.010,.009,.008),ey); ro=mix(ro,.13,ey); sl*=1.-ey; cav=mix(cav,1.,ey);
#endif
  Surf f; f.P=vP; f.N=slopeN(N,w,sl); f.V=normalize(uCam-vP); f.N=normalize(f.N+f.V*max(0.,.02-dot(f.N,f.V))); f.alb=a; f.rough=ro; f.metal=0.; f.thin=0.; vec4 bk=clamp(vBake,0.,1.); f.bake=bk*bk; f.bake.w=bk.w; f.ao=(.06+.94*bk.w)*mix(.45,1.,cav)*(1.-.5*joint);
  vec3 c=shade(f);
#ifdef EYES
  c+=ey*uTorchI*.05*vec3(1.,.55,.18)*pow(sat(dot(reflect(-f.V,N),normalize(uTorchPos-vP))),60.);
#if ZONE==2
  c+=ey*uEyeS*vec3(.07,1.,.55)*.42*pow(sat(dot(N,f.V)),7.); // 거상의 눈
#endif
#endif
  gl_FragColor=vec4(applyFog(c,vP),1.); }`;

export const block = (zone) => make({ vs: VS_BLOCK, fs: FS_BLOCK, zone });
export const sculpt = (zone, seed, defines = {}) => make({ vs: VS_SCULPT, fs: FS_SCULPT, zone, defines, uniforms: { uSeed: { value: seed } } });
