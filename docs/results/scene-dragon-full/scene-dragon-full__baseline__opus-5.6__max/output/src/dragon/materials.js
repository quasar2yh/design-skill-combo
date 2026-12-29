// 용의 재질. 표준 PBR 재질에 비늘·서리·하늘 반사·투과광을 끼워 넣는다.
import * as THREE from 'three';
import { atmo, SKY_GLSL } from '../film/look.js';
import { sampleBody } from './rig.js';

export const dragonU = {
  uFrost: { value: 1 }, // 천 년 쌓인 서리
  uRim: { value: 1 }, // 하늘 반사 림 세기
  uKey: { value: 1 }, // 키 라이트 배율(투과광 계산용)
  uTrans: { value: 1 }, // 날개막 투과광 세기
  uPupil: { value: 0.35 }, // 원경 눈동자 폭
  uEyeGlow: { value: 0.0 },
  uOpen: { value: 1 }, // 눈을 뜬 정도(원경)
  uFade: { value: 1 },
};
const SKY_KEYS = ['uSunDir', 'uKeyDir', 'uKeyCol', 'uSunTint', 'uZenith', 'uMid', 'uHorizon', 'uGlow', 'uCloudShade', 'uCloudLit', 'uHalo', 'uTime', 'uFog'];
export const skyUniforms = () => Object.fromEntries(SKY_KEYS.map((k) => [k, atmo[k]]));

// 하늘과 구름바다를 비춘 반사(환경맵 대신 하늘색 함수를 바로 읽는다)
export const ENV_GLSL = `${SKY_GLSL}
uniform float uRim;
vec3 envRadiance(vec3 R, float rough){
  float az=max(dot(normalize(R.xz+1e-5),normalize(uSunDir.xz)),0.0);
  vec3 s=skyColor(normalize(vec3(R.x,max(R.y,0.02+rough*0.12),R.z)));
  vec3 g=mix(uCloudShade*0.9,uCloudLit,0.22+0.55*pow(az,3.0));
  return mix(g,s,smoothstep(-0.18-rough*0.35,0.10+rough*0.30,R.y));
}
vec3 envSpec(vec3 N, vec3 V, vec3 f0, float rough){
  float nv=clamp(dot(N,V),0.0,1.0); vec3 F=f0+(max(vec3(1.0-rough*0.75),f0)-f0)*pow(1.0-nv,5.0);
  return envRadiance(reflect(-V,N),rough)*F*uRim;
}`;

export const VN = /* glsl */ `float hN(vec3 p){ p=fract(p*vec3(0.1031,0.1030,0.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vN(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(mix(hN(i),hN(i+vec3(1,0,0)),f.x),mix(hN(i+vec3(0,1,0)),hN(i+vec3(1,1,0)),f.x),f.y),mix(mix(hN(i+vec3(0,0,1)),hN(i+vec3(1,0,1)),f.x),mix(hN(i+vec3(0,1,1)),hN(i+vec3(1,1,1)),f.x),f.y),f.z); }`;

// 몸통 비늘 좌표: 굵기에 비례해 세로 간격을 줄여 비늘 비율을 지킨다
export function addScaleCoord(g) {
  const N = 900, z0 = -21.6, z1 = 13.6, lut = new Float32Array(N + 1), t = new Float64Array(5); let v = 0;
  for (let i = 0; i <= N; i++) { lut[i] = v; const z = z0 + ((z1 - z0) * i) / N; sampleBody(z, t); v += (z1 - z0) / N / Math.max(0.09, (t[1] + t[2] + t[3]) / 3); }
  const P = g.attributes.position, A = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { const f = Math.min(Math.max(((P.getZ(i) - z0) / (z1 - z0)) * N, 0), N - 1e-3), k = Math.floor(f); A[i] = lut[k] + (lut[k + 1] - lut[k]) * (f - k); }
  g.setAttribute('aV', new THREE.BufferAttribute(A, 1));
  return g;
}

function skin(tex, head) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.45, metalness: 0.0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, skyUniforms(), { uFrost: dragonU.uFrost, uRim: dragonU.uRim, tScales: { value: tex.scales } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aExtra; attribute float aV; varying vec3 vRP,vRN,vS0,vS1,vS2,vWP; varying vec3 vEx;')
      .replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\n vS0=skinMatrix[0].xyz; vS1=skinMatrix[1].xyz; vS2=skinMatrix[2].xyz; vRP=position; vRN=normal; vEx=vec3(aExtra,aV);')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ENV_GLSL}\n${VN}
      uniform sampler2D tScales; uniform float uFrost; varying vec3 vRP,vRN,vS0,vS1,vS2,vWP; varying vec3 vEx;
      vec3 gN,gW; float gOcc,gFrost,gRough;`)
      .replace('#include <map_fragment>', `
        vec3 rn=normalize(vRN), p=vRP; float limb=vEx.y; vec3 tn; float cav,idn; float belly=0.0;
        ${head ? `
        // 머리: 뒤로 누운 비늘을 삼면 투영
        vec3 bw=pow(abs(rn),vec3(4.0)); bw/=bw.x+bw.y+bw.z; float k=0.62;
        vec4 a=texture2D(tScales,vec2(p.y,-p.z)*k), b=texture2D(tScales,vec2(p.x,-p.z)*k+0.31), c=texture2D(tScales,vec2(p.x,-p.y)*k+0.17);
        vec2 na=a.xy*2.0-1.0, nb=b.xy*2.0-1.0, nc=c.xy*2.0-1.0;
        tn=vec3(0.0,na.x,-na.y)*bw.x+vec3(nb.x,0.0,-nb.y)*bw.y+vec3(nc.x,-nc.y,0.0)*bw.z; vec4 q=a*bw.x+b*bw.y+c*bw.z; cav=q.b; idn=q.a; float amt=0.85;`
      : `
        float th=atan(p.x,p.y), rr=max(length(p.xy),0.05); vec2 uv=vec2(th/6.2831853*5.0,-vEx.z*0.86);
        // 배 쪽 이음매에서 밉맵이 튀지 않게 미분을 직접 준다
        vec2 dx=vec2(dot(dFdx(p.xy),vec2(p.y,-p.x))/(rr*rr)/6.2831853*5.0,-dFdx(vEx.z)*0.86), dy=vec2(dot(dFdy(p.xy),vec2(p.y,-p.x))/(rr*rr)/6.2831853*5.0,-dFdy(vEx.z)*0.86);
        vec4 q=textureGrad(tScales,uv,dx,dy); vec2 n1=q.xy*2.0-1.0; vec3 tu=vec3(p.y,-p.x,0.0)/rr;
        tn=n1.x*tu+n1.y*vec3(0.0,0.0,-1.0); cav=q.b; idn=q.a;
        float ang=3.14159265-abs(th); belly=smoothstep(0.98,0.78,ang)*(1.0-limb)*smoothstep(-19.5,-14.0,p.z);
        if(limb>0.01){ // 팔다리: 아래로 흐르는 비늘
          vec3 bw=pow(abs(rn),vec3(4.0)); bw/=bw.x+bw.y+bw.z; float k=0.52;
          vec4 a=texture2D(tScales,vec2(p.z,-p.y)*k), b=texture2D(tScales,vec2(p.x,-p.z)*k+0.31), c=texture2D(tScales,vec2(p.x,-p.y)*k+0.17); vec2 na=a.xy*2.0-1.0, nb=b.xy*2.0-1.0, nc=c.xy*2.0-1.0;
          vec3 t2=vec3(0.0,-na.y,na.x)*bw.x+vec3(nb.x,0.0,-nb.y)*bw.y+vec3(nc.x,-nc.y,0.0)*bw.z; vec4 q2=a*bw.x+b*bw.y+c*bw.z; tn=mix(tn,t2,limb); cav=mix(cav,q2.b,limb); idn=mix(idn,q2.a,limb); }
        float amt=mix(0.95,0.12,belly);`}
        gW=normalize(rn+tn*amt);
        float up=rn.y, n3=vN(p*vec3(1.1,1.1,0.6)), n4=vN(p*5.3+7.0);
        vec3 back=vec3(0.016,0.024,0.034), side=vec3(0.040,0.056,0.066), warm=vec3(0.075,0.052,0.038), bel=vec3(0.235,0.170,0.112);
        vec3 al=mix(side,back,smoothstep(-0.25,0.75,up+(n3-0.5)*0.7)); al=mix(al,warm,smoothstep(0.55,0.9,n3)*0.55);
        al*=0.62+0.85*idn; al*=mix(0.28,1.0,cav); al=mix(al,bel*(0.7+0.5*n4),belly);
        gOcc=vEx.x*mix(0.42,1.0,mix(cav,1.0,belly)); gRough=mix(mix(0.72,0.34+0.16*idn,cav),0.55,belly);
        // 서리: 위를 보는 면과 비늘 골에 남아 있다
        vec3 wn=normalize(vS0*gW.x+vS1*gW.y+vS2*gW.z); float fr=wn.y*0.85+(n3-0.5)*0.9+(n4-0.5)*0.5+(1.0-cav)*0.25; gFrost=smoothstep(0.42,0.86,fr)*uFrost;
        al=mix(al,vec3(0.50,0.56,0.68),gFrost*0.8); gRough=mix(gRough,0.72,gFrost);
        diffuseColor.rgb=al; gN=wn;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=0.0;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.0)).xyz);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor=mix(vec3(0.045,0.052,0.060),vec3(0.04),gFrost); material.specularColorBlended=material.specularColor;')
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=gOcc; reflectedLight.directDiffuse*=mix(0.55,1.0,vEx.x);
        vec3 V=normalize(cameraPosition-vWP); vec3 gn=normalize(vS0*normalize(vRN).x+vS1*normalize(vRN).y+vS2*normalize(vRN).z);
        reflectedLight.indirectSpecular+=envSpec(normalize(mix(gn,gN,0.65)),V,material.specularColor,gRough)*gOcc;`);
  };
  m.customProgramCacheKey = () => 'skin' + head;
  return m;
}

function horn(tex, skinned) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, skyUniforms(), { uFrost: dragonU.uFrost, uRim: dragonU.uRim });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aHorn; varying vec3 vH,vWP,vRP,vWN;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP=(modelMatrix*vec4(transformed,1.0)).xyz; vH=aHorn; vRP=position; vWN=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ENV_GLSL}\n${VN}\nuniform float uFrost; varying vec3 vH,vWP,vRP,vWN; float gR;`)
      .replace('#include <map_fragment>', `
        float t=vH.x, kind=vH.y; float n=${skinned ? 'vN(vRP*vec3(9.0,9.0,4.0))' : 'vN(vec3(t*30.0,vH.z*50.0,1.0))'}, f=${skinned ? 'vN(vRP*31.0)' : '0.5'};
        vec3 dk=vec3(0.030,0.026,0.026), mdl=vec3(0.115,0.088,0.066), tp=vec3(0.40,0.33,0.245);
        vec3 al=mix(dk,mdl,smoothstep(0.05,0.55,t+(n-0.5)*0.25)); al=mix(al,tp,smoothstep(0.45,1.0,t+(n-0.5)*0.3)*0.85);
        if(kind>0.5&&kind<1.5) al=mix(vec3(0.022,0.026,0.032),vec3(0.20,0.155,0.115),smoothstep(0.25,1.0,t));
        if(kind>1.5&&kind<2.5) al=mix(vec3(0.05,0.045,0.042),vec3(0.018),smoothstep(0.1,0.8,t));
        if(kind>2.5&&kind<3.5) al=vec3(0.52,0.45,0.34)*mix(0.6,1.0,t);
        if(kind>3.5) al=mix(vec3(0.050,0.044,0.046),vec3(0.10,0.062,0.045),t);
        al*=0.72+0.5*f; gR=mix(0.55,0.36,t)+0.14*(f-0.5); vec3 wn0=normalize(vWN); float fr=smoothstep(0.45,0.9,wn0.y*0.9+(n-0.5)*0.9)*uFrost; al=mix(al,vec3(0.50,0.56,0.68),fr*0.75); gR=mix(gR,0.7,fr); diffuseColor.rgb=al;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <aomap_fragment>', 'vec3 V=normalize(cameraPosition-vWP); reflectedLight.indirectSpecular+=envSpec(wn0,V,vec3(0.05),gR);');
  };
  m.customProgramCacheKey = () => 'horn' + skinned;
  return m;
}

function membrane(tex) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, skyUniforms(), { uRim: dragonU.uRim, uKey: dragonU.uKey, uTrans: dragonU.uTrans, uFrost: dragonU.uFrost, tVein: { value: tex.vein } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMem; varying vec4 vM; varying vec3 vWP,vWN;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP=(modelMatrix*vec4(transformed,1.0)).xyz; vM=aMem; vWN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${ENV_GLSL}\nuniform sampler2D tVein; uniform float uKey,uTrans,uFrost; varying vec4 vM; varying vec3 vWP,vWN; vec3 gN,gT; float gV;`)
      .replace('#include <map_fragment>', `
        vec3 V=normalize(cameraPosition-vWP); gN=normalize(vWN); if(dot(gN,V)<0.0) gN=-gN;
        float u=vM.x, v=vM.y; vec2 q=vec2(u*0.62+vM.z*0.37+vM.w*0.13,v*1.15); vec4 a=texture2D(tVein,q), b=texture2D(tVein,q*2.7+0.4);
        float edge=min(u,1.0-u); float bone=exp(-edge*22.0), rim=smoothstep(0.93,1.0,v);
        gV=clamp(a.g*0.95+b.g*0.16,0.0,1.0); float thick=0.42+0.95*a.r+1.9*bone+0.8*rim+1.5*exp(-v*4.5)+gV*1.5+0.35*(b.r-0.5);
        gT=exp(-thick*vec3(0.42,1.55,3.1)); // 두꺼울수록 붉고 어둡게 비친다
        float w=(b.b-0.5)*0.5+(a.b-0.5)*0.35; gN=normalize(gN+w*vec3(0.35,0.25,0.35));
        vec3 al=mix(vec3(0.115,0.040,0.030),vec3(0.045,0.022,0.024),clamp(bone+gV*0.6+0.3*a.r,0.0,1.0)); float fr=smoothstep(0.55,0.95,gN.y+(a.r-0.5)*0.9)*uFrost; al=mix(al,vec3(0.42,0.47,0.58),fr*0.55); gT*=1.0-0.5*fr; diffuseColor.rgb=al;`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.0)).xyz);')
      .replace('#include <aomap_fragment>', `
        #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
          float sh=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,1.0,directionalLightShadows[0].shadowBias*3.0,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
        #else
          float sh=1.0;
        #endif
        float bl=max(-dot(gN,uKeyDir),0.0), fw=max(dot(-V,uKeyDir),0.0);
        vec3 tr=gT*uKeyCol*uKey*sh*(0.05+0.26*bl)*(0.30+0.95*pow(fw,7.0)+2.6*pow(fw,60.0));
        // 하늘빛도 막을 조금 통과한다
        tr+=gT*envRadiance(-gN,0.9)*0.30*(0.35+0.65*sh);
        reflectedLight.directDiffuse+=tr*uTrans; reflectedLight.indirectSpecular+=envSpec(gN,V,vec3(0.035),0.55)*0.8;`);
  };
  m.customProgramCacheKey = () => 'membrane';
  m.shadowSide = THREE.DoubleSide;
  return m;
}

// 멀리서 보는 눈(숏 2의 클로즈업 눈은 따로 만든다)
function eye() {
  return new THREE.ShaderMaterial({
    uniforms: { ...skyUniforms(), uRim: dragonU.uRim, uPupil: dragonU.uPupil, uEyeGlow: dragonU.uEyeGlow, uOpen: dragonU.uOpen },
    vertexShader: 'varying vec3 vP,vN,vW; void main(){ vP=position/0.2; vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `${ENV_GLSL} uniform float uPupil,uEyeGlow,uOpen; varying vec3 vP,vN,vW;
      void main(){ vec3 N=normalize(vN),V=normalize(cameraPosition-vW); float r=length(vP.xy); float ir=smoothstep(0.80,0.74,r);
        float sl=abs(vP.x)/max(uPupil*sqrt(max(1.0-pow(vP.y/0.70,2.0),0.0)),1e-3); float pu=smoothstep(0.85,1.1,sl); float fib=0.75+0.25*sin(atan(vP.y,vP.x)*46.0+r*9.0);
        vec3 c=mix(vec3(1.0,0.62,0.13),vec3(0.75,0.20,0.03),smoothstep(0.15,0.75,r))*fib*pu*ir+vec3(0.02,0.012,0.01)*(1.0-ir);
        vec3 amb=mix(uCloudShade,uMid,0.5)*0.9+uKeyCol*0.12; vec3 col=c*(amb+uEyeGlow)+envSpec(N,V,vec3(0.03),0.05)*0.8;
        float gap=0.62*uOpen*sqrt(max(1.0-vP.x*vP.x*0.9,0.0))-0.10, ly=vP.y+0.10; float lid=smoothstep(-0.03,0.03,abs(ly)-gap)*step(uOpen,0.98);
        vec3 lc=vec3(0.030,0.040,0.050)*(amb*1.1)*(0.55+0.45*N.y)*(0.8+0.35*sin(ly*34.0))*smoothstep(0.0,0.06,abs(abs(ly)-max(gap,0.0)))+envSpec(N,V,vec3(0.045),0.55); col=mix(col,lc,lid);
        gl_FragColor=vec4(col,1.0); }`,
  });
}

export function dragonMaterials(tex) {
  return { skin: skin(tex, false), skinHead: skin(tex, true), horn: horn(tex, true), finger: horn(tex, false), membrane: membrane(tex), eye: eye() };
}
