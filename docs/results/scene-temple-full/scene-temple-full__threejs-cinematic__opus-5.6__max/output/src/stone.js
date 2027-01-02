import * as THREE from 'three';
import { U, pick } from './core.js';
import { COMMON, BRDF, TORCH, SUN, SHAFT, ALTAR, STONE, STONE_VERT } from './glsl.js';

// ---- how each zone is lit --------------------------------------------------------------------------------
// every zone defines: vec3 shade(Surf f, float occ)   occ = joint / crevice occlusion
const LOOP = /* glsl */`
vec3 torches(Surf f, float occ, inout float bounce){                         // only burning lights are in the list, nearest first
  vec3 c=vec3(0.);
  for(int i=0;i<uCnt;i++){ vec4 t=uTL[i]; vec3 d=t.xyz-f.P; float d2=dot(d,d); bounce+=t.w/(d2+1.4);
    if(d2<T_R2){ vec3 L=d*inversesqrt(d2); float nl=dot(f.N,L), a=t.w*torchAtt(d2);
      if(nl>0.||f.tr.g>0.){ if(a*nl>.035) a*=TORCH_SHADOW(f,t.xyz,L,sqrt(d2)); c+=lit(f,L,uTCol*a); } } }
  return c*mix(occ,1.,.10);
}`;
const ZONE = {
  out: /* glsl */`
#ifndef RELIEF
#define TORCH_SHADOW(f,t,L,d) 1.
#endif
${LOOP}
uniform vec3 uAmbHi,uAmbLo;
vec3 shade(Surf f, float occ){
  float b=0.; vec3 c=vec3(0.);
  float ins=smoothstep(-5.95,-6.5,f.P.z);                                   // passage of the entrance: sky light dies
  float nl=dot(f.N,uSun);
  if(uJ>.001){ if(nl>0.||f.tr.g>0.) c+=lit(f,uSun,uSunCol*gobo(f.P,1.2)*sunShadowSoft(f.P,.0012)*mix(occ,1.,.3)*uJ); 
    float up=f.N.y*.5+.5; vec3 am=mix(uAmbLo,uAmbHi,up*up*.75+.25*(f.N.z*.5+.5)); c+=f.alb*am*f.ao*mix(1.,.10,ins)*uJ;
    c+=uAmbHi*pow(1.-abs(dot(f.N,f.V)),4.)*.10*(1.-f.r)*f.ao*uJ; }
  c+=torches(f,occ,b); c+=f.alb*uTCol*b*.05*f.ao;
  return c;
}`,
  cor: /* glsl */`
uniform vec3 uAmbHi; uniform vec4 uDoor;
#ifndef RELIEF
#define TORCH_SHADOW(f,t,L,d) 1.
#endif
${LOOP}
vec3 shade(Surf f, float occ){
  float b=0.; vec3 c=torches(f,occ,b);
  c+=f.alb*uTCol*vec3(1.,.80,.62)*(b/(1.+b*.75))*.040*f.ao;                              // warm bounce between the walls: kept low, the dark belongs to the temple
  float s=max(-f.P.z-5.9,0.); vec3 E=normalize(vec3(0.,1.5,-5.6)-f.P);      // green daylight from the entrance behind us
  c+=f.alb*uAmbHi*(.12+.88*sat(dot(f.N,E)))*f.ao*.95/(1.+s*s*.20);
  c+=f.alb*vec3(.0070,.0100,.0140)*f.ao;
  if(uDoor.z>0.&&f.P.z>uDoor.x){ // cold light through the gap of the door
    vec3 S=vec3(0.,1.9,uDoor.x-9.5); float k=(uDoor.x-f.P.z)/(S.z-f.P.z); vec2 q=mix(f.P.xy,S.xy,k); float so=.04+.9*k;
    float w=uDoor.y, m=sat((w+so-abs(q.x))/(2.*so))*min(1.,w/so)*smoothstep(-.1,.15,q.y)*(1.-smoothstep(2.3,2.75,q.y));
    vec3 L=normalize(S-f.P); float dz=f.P.z-uDoor.x; c+=f.alb*vec3(.72,.88,1.)*uDoor.z*m*(.03+.97*max(dot(f.N,L),0.))*mix(occ,1.,.4)/(1.+dz*dz*.05);
    vec3 H=normalize(L+f.V); c+=vec3(.72,.88,1.)*uDoor.z*m*pow(sat(dot(f.N,H)),mix(90.,9.,f.r))*(1.-f.r)*.5/(1.+dz*dz*.05);
  }
  return c;
}`,
  hall: /* glsl */`
float pillarShadow(vec3 P, vec3 T){ // each torch hangs in front of its pillar: the pillar shades what is behind it
  vec2 o=T.xz-uHallC.xz; float l=length(o); if(l<5.||l>6.9) return 1.; o/=l; vec2 C=T.xz+o*.74; vec2 d=P.xz-T.xz; float t=clamp(dot(C-T.xz,d)/max(dot(d,d),1e-4),0.,1.);
  return smoothstep(.40,.62,length(T.xz+d*t-C)); }
#ifndef RELIEF
#define TORCH_SHADOW(f,t,L,d) pillarShadow(f.P,t)
#endif
${LOOP}
uniform float uHush;
vec3 shade(Surf f, float occ){
  float b=0.; vec3 c=torches(f,occ,b);
  vec3 a=f.alb*uTCol*vec3(1.,.80,.64)*b*.060*f.ao;                                       // a = everything soft
  float m=shaftMask(f.P,1.5); if(m>0.) c+=lit(f,-uShD,uShC*.62*m*altarShadow(f.P)*mix(occ,1.,.25));
  { vec3 h=uShP+vec3(0.,1.15,0.)-f.P; float h2=dot(h,h); h*=inversesqrt(h2); a+=f.alb*uShC*sat(dot(f.N,h)*.85+.15)*sat(h.y*1.2)*f.ao*1.40/(h2+5.); }   // soft sky light around the hole
  { vec3 q=f.P-uShP, l=uShP+uShD*clamp(dot(q,uShD),.6,8.5)-f.P; float l1=length(l); a+=f.alb*uShC*(.15+.85*sat(dot(f.N,l)/l1))*f.ao*.034/(l1+.5); }          // the lit column of dust glows on whatever stands around it
  vec3 d=uPool.xyz-f.P; float d2=dot(d,d); a+=f.alb*vec3(.62,.78,1.)*uPool.w*(.25+.75*sat(dot(f.N,d*inversesqrt(d2))))*f.ao/(d2+2.2);   // bounce of the light pool
  a+=f.alb*vec3(.030,.042,.055)*(f.N.y*.35+.65)*f.ao*uPool.w*.085;
  return c+a*uHush;
}`,
};
const UNI = { out: ['uGx', 'uGy', 'uG0', 'uSun', 'uSunCol', 'uSunMat', 'uSunMap', 'uGobo', 'uJ', 'uAmbHi', 'uAmbLo'], cor: ['uAmbHi', 'uDoor', 'uClip'], hall: ['uHallC', 'uShP', 'uShD', 'uShC', 'uShX', 'uShY', 'uShR', 'uShMask', 'uPool', 'uHush'] };
export const zoneChunk = z => (z === 'out' ? '#define MOSS_TONE vec2(.80,.92)\n' : '') + (z === 'cor' ? '#define T_R2 13.5\n' : '') + (z === 'out' ? SUN : '') + (z === 'hall' ? SHAFT + ALTAR : '') + TORCH + BRDF;
export const zoneShade = z => ZONE[z];
export const zoneUniforms = z => ({ ...pick('uT', 'uCam', 'uNoise', 'uTCol', ...UNI[z]), uTL: z === 'hall' ? U.uTB : U.uTA, uCnt: z === 'hall' ? U.uNB : U.uNA });
export const STONE_U = () => pick('uStA', 'uStN', 'uStM', 'uMoss');

export function stoneMat(zone, o = {}) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, defines: { ZONE_COR: +(zone === 'cor'), ...(o.defines || {}) }, side: o.side ?? THREE.FrontSide,
    uniforms: { ...zoneUniforms(zone), ...STONE_U(), uOff: o.off ?? { value: new THREE.Vector3() }, uScale: { value: o.scale ?? 0.72 }, uTint: { value: new THREE.Vector3(...(o.tint || [1, 1, 1])) }, ...(o.uniforms || {}) },
    vertexShader: STONE_VERT,
    fragmentShader: COMMON + zoneChunk(zone) + STONE + ZONE[zone] + /* glsl */`
      in vec3 vW, vO, vN; in vec4 vA; out vec4 o0; uniform float uScale; uniform vec3 uTint;
      #if ZONE_COR
      uniform float uClip;
      #endif
      void main(){
        #if ZONE_COR
        if(vW.z<uClip) discard;
        #endif
        vec3 N=normalize(vN); Stone s=stone(vO,N,vA,uScale);
        Surf f; f.P=vW; f.N=s.N; f.V=normalize(uCam-vW); f.alb=s.alb*uTint; f.r=s.r; f.f0=.035; f.ao=vA.x*mix(.42,1.,s.cav); f.tr=vec3(0.);
        o0=vec4(hdr(shade(f,vA.x*mix(.5,1.,s.cav))),1.);
      }`,
  });
}

// ---- relief panels: a height map that is really displaced, lit, and throws its own moving shadows --------
const RELIEF_FN = /* glsl */`
uniform sampler2D uRel; uniform vec2 uRelSize; uniform float uHmax;
vec2 gUV; float gH, gLod, gJit; vec3 gT, gNb;
float reliefShadow(vec3 L, float dist){
  vec3 l=vec3(dot(L,gT),L.y,dot(L,gNb)); if(l.z<=.0) return 1.;
  float tz=max(l.z,.05), tE=min((uHmax-gH)/tz,min(dist*.92,.95)), sh=1.;
  for(int i=0;i<RSTEPS;i++){ float f=(float(i)+.55+.20*gJit)/float(RSTEPS); f*=f; float t=.004+tE*f; vec2 q=(gUV+l.xy*t)/uRelSize;
    float h=textureLod(uRel,q,gLod+.35+f*2.6).b*uHmax; sh=min(sh,1.-(h-gH-l.z*t-.0015)/(.0055+t*.095)); }
  return sat(sh);
}
`;
/** kind 'wall': straight panel. kind 'curve': bent to the hall. Vertex: position.xy = metres on the panel */
export function reliefMat(zone, rel, o = {}) {
  const sh = zone === 'hall' ? '(pillarShadow(f.P,t)*reliefShadow(L,d))' : 'reliefShadow(L,d)';
  const zoneSrc = ZONE[zone];
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, side: THREE.DoubleSide,
    defines: { RELIEF: 1, RSTEPS: o.steps ?? 5, VLOD: (o.vlod ?? 2.4).toFixed(1), ZONE_COR: +(zone === 'cor'), CURVED: +!!o.curved, 'TORCH_SHADOW(f,t,L,d)': sh, ...(o.defines || {}) },
    uniforms: { ...zoneUniforms(zone), ...STONE_U(), uOff: o.off ?? { value: new THREE.Vector3() }, uRel: { value: rel.tex }, uRelSize: { value: new THREE.Vector2(...rel.size) }, uHmax: { value: rel.hmax }, uMossA: { value: o.moss ?? 0.3 }, ...(o.uniforms || {}) },
    vertexShader: /* glsl */`
      uniform sampler2D uRel; uniform vec2 uRelSize; uniform float uHmax; uniform vec3 uOff; out vec3 vW,vO,vT,vNb; out vec2 vUV; out vec4 vA;
      in vec3 aT, aNb; 
      void main(){ vUV=uv; float h=textureLod(uRel,uv/uRelSize,VLOD).b*uHmax;
        vec3 p=position+aNb*h; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; vO=w.xyz-uOff; vT=mat3(modelMatrix)*aT; vNb=mat3(modelMatrix)*aNb; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: COMMON + zoneChunk(zone) + STONE + RELIEF_FN + zoneSrc + /* glsl */`
      in vec3 vW,vO,vT,vNb; in vec2 vUV; out vec4 o0; uniform float uMossA; uniform vec3 uOff;
      #if ZONE_COR
      uniform float uClip;
      #endif
      ${o.head || ''}
      void main(){
        #if ZONE_COR
        if(vW.z<uClip) discard;
        #endif
        vec2 st=vUV/uRelSize; vec4 R=texture(uRel,st); vec2 n2=R.xy*2.-1.; gT=normalize(vT); gNb=normalize(vNb);
        vec3 nt=vec3(n2,sqrt(max(.02,1.-dot(n2,n2)))); vec3 N=normalize(gT*nt.x+vec3(0.,1.,0.)*nt.y+gNb*nt.z);
        vec3 Ng=normalize(cross(dFdx(vW),dFdy(vW))); if(dot(Ng,uCam-vW)<0.) Ng=-Ng; float side=smoothstep(.40,.80,1.-abs(dot(Ng,gNb))); N=normalize(mix(N,Ng,side));   // flanks of pilasters: the map is stretched there, the mesh is not
        float ao=sat(R.a*1.28), edge=sat((R.a-.80)*5.);
        vec2 px=uRelSize/vec2(textureSize(uRel,0)); vec2 dx=dFdx(vUV)/px, dy=dFdy(vUV)/px; gLod=max(0.,.5*log2(min(dot(dx,dx),dot(dy,dy))+1e-6)); gUV=vUV; gH=R.b*uHmax; gJit=ign(gl_FragCoord.xy);
        float nA=texture(uNoise,vUV*.11+.3).r, y=vUV.y;
        vec4 A=vec4(ao, sat(.15+nA*.75+edge*.25), uMossA, sat((.30-y)*1.6+(texture(uNoise,vUV*.17+.6).a-.55)*1.4)*.75);
        ${o.tweak || ''}
        Stone s=stone(vO,N,A,.72);
        Surf f; f.P=vW; f.N=s.N; f.V=normalize(uCam-vW); f.alb=s.alb*mix(1.,1.28,edge); f.r=s.r; f.f0=.035; f.ao=ao*ao*mix(.5,1.,s.cav); f.tr=vec3(0.);
        ${o.paint || ''}
        o0=vec4(hdr(shade(f,mix(.35,1.,ao)*mix(.6,1.,s.cav))),1.);
      }`,
  });
}
/** grid for a relief panel. fn(u,v) -> {p:[x,y,z], t:[..], n:[..]}; us/vs are the grid lines in metres */
export function reliefGrid(us, vs, fn) {
  const n = us.length * vs.length, p = new Float32Array(n * 3), t = new Float32Array(n * 3), b = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
  let k = 0; for (const v of vs) for (const u of us) { const q = fn(u, v); p.set(q.p, k * 3); t.set(q.t, k * 3); b.set(q.n, k * 3); uv[k * 2] = u; uv[k * 2 + 1] = v; k++; }
  for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < us.length - 1; i++) { const a = j * us.length + i, c = a + us.length; idx.push(a, a + 1, c + 1, a, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aT', new THREE.BufferAttribute(t, 3)); g.setAttribute('aNb', new THREE.BufferAttribute(b, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(idx), 1) : new THREE.BufferAttribute(new Uint16Array(idx), 1)); g.computeBoundingSphere(); g.boundingSphere.radius += 0.4; return g;
}
/** grid lines: even spacing plus extra lines around steep edges */
export function lines(a, b, step, edges = [], e = 0.007) { const s = new Set(); const n = Math.round((b - a) / step); for (let i = 0; i <= n; i++) s.add(+(a + (b - a) * i / n).toFixed(4)); for (const x of edges) for (const d of [-e, e]) if (x + d > a && x + d < b) s.add(+(x + d).toFixed(4)); return [...s].sort((x, y) => x - y).filter((x, i, r) => i === 0 || x - r[i - 1] > 0.004 || i === r.length - 1); }
