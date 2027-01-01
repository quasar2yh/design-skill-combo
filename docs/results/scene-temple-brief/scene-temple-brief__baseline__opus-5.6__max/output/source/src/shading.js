// 공용 셰이딩: 모든 재질이 같은 조명식(햇빛·횃불·석문 틈·천창 빛기둥·간접광)을 나눠 쓴다.
import { FrontSide, Matrix4, ShaderMaterial, Vector2, Vector3, Vector4 } from 'three';
import { L } from './layout.js';

const v = (value) => ({ value });
export const NT = 8; // 횃불 수

/** 전 재질이 공유하는 유니폼. 값만 바꾸면 모두에 반영된다. */
export const U = {
  uTime: v(0),
  // 바깥: 햇빛과 하늘
  uSunDir: v(new Vector3(-0.52, 0.78, 0.35).normalize()),
  uSunCol: v(new Vector3()),
  uSkyCol: v(new Vector3()),
  uGroundCol: v(new Vector3()),
  uSunMap: v(null),
  uSunMat: v(new Matrix4()),
  tGobo: v(null),
  // 횃불: xyz 위치, w 벽 방향(±1)
  uTorchP: v(Array.from({ length: NT }, () => new Vector4())),
  uTorchC: v(Array.from({ length: NT }, () => new Vector3())),
  uTorchMap: v(null),
  uTorchJit: v(new Vector3()),
  // 등 뒤 입구에서 계단으로 쏟아지는 낮빛
  uDayC: v(new Vector3()),
  // 석문: x 앞면 z, y 아랫변 높이, z 반폭, w 두께
  uDoor: v(new Vector4(L.slabZ, 9, L.doorW, 0.6)),
  // 석문 밑으로 새어 드는 횃불 빛: 위치와 색 (보물실 쪽에서만 쓴다)
  uSpillP: v(new Vector3(0, L.floorY + 0.66, -20.5)),
  uSpillC: v(new Vector3()),
  // 천창 빛기둥: 방향(빛 쪽), 색, 천창 중심·반지름, 덮개 이동량
  uBeamDir: v(new Vector3()),
  uBeamCol: v(new Vector3()),
  uOculus: v(new Vector4()),
  uCover: v(new Vector3(0, 0, 1)),
  uBeamMap: v(null),
  uBeamMat: v(new Matrix4()),
  // 보석·금에서 되튄 빛
  uFillP: v(Array.from({ length: 3 }, () => new Vector4())),
  uFillC: v(Array.from({ length: 3 }, () => new Vector3())),
  // 간접광 부피 (회랑 / 보물실)
  tGiA: v(null),
  tGiB: v(null),
  uGiMin: v(new Vector3()),
  uGiSize: v(new Vector3(1, 1, 1)),
  tGiC: v(null),
  tGiD: v(null),
  uGi2Min: v(new Vector3()),
  uGi2Size: v(new Vector3(1, 1, 1)),
  // 금속 반사용 환경
  tEnv: v(null),
  uEnvI: v(0),
  uEnvLod: v(5),
  tStoneN: v(null),
  tStoneC: v(null),
  tMossN: v(null),
  tMossC: v(null),
  tBarkN: v(null),
  tBarkC: v(null),
  tLitterN: v(null),
  tLitterC: v(null),
  tReliefN: v(null),
  tCoinN: v(null),
  tHoardN: v(null),
  tNoise2: v(null),
  tNoise3: v(null),
  uWater: v(new Vector2(L.waterY, 0)),
};

export const COMMON = /* glsl */ `
#define PI 3.14159265
float sat(float x){ return clamp(x, 0., 1.); }
vec3 sat3(vec3 x){ return clamp(x, 0., 1.); }
float lum(vec3 c){ return dot(c, vec3(.2126,.7152,.0722)); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))); }
`;

// 햇빛 가시성 = 정지 그림자맵 × 흔들리는 나뭇잎 가림판
export const SUN = /* glsl */ `
uniform vec3 uSunDir, uSunCol, uSkyCol, uGroundCol; uniform highp sampler2DShadow uSunMap; uniform mat4 uSunMat; uniform sampler2D tGobo;
float gobo(vec3 P){
  vec2 q = P.xz + uSunDir.xz*((15. - P.y)/uSunDir.y);
  q += vec2(sin(uTime*.55 + q.y*.35), cos(uTime*.43 + q.x*.3))*.09;
  float g = textureLod(tGobo, q*.043 + vec2(.385,.30), 1.).x;
  float hero = smoothstep(3.3, 1.5, length((q - vec2(-7.15, 7.5))*vec2(.95,.8))); // 돌 얼굴에 떨어지는 빛
  float calm = smoothstep(5.2, 2.2, abs(q.x + 7.9))*smoothstep(9.5, 12.5, q.y)*smoothstep(30., 22., q.y); // 카메라가 지나는 길은 어둑하게
  return max(g*(1. - .80*calm), hero*(.42 + .58*smoothstep(.1,.6,textureLod(tGobo, q*.11 + .2, 1.5).x)));
}
float sunShadow(vec3 P, float r, float ang){
  vec4 s = uSunMat*vec4(P,1.); vec3 c = s.xyz*.5+.5; if(c.x<0.||c.y<0.||c.x>1.||c.y>1.) return 1.;
  c.z -= .0006; if(r <= 0.) return textureGrad(uSunMap, c, vec2(0.), vec2(0.));
  float sh = 0.; for(int i=0;i<5;i++){ float a = ang + float(i)*2.39996, k = sqrt((float(i)+.5)/5.)*r; sh += textureGrad(uSunMap, vec3(c.xy + vec2(cos(a),sin(a))*k, c.z), vec2(0.), vec2(0.)); }
  return sh/5.;
}`;

// 횃불: 팔면체 지도 아틀라스(4×2)에 담은 거리 그림자
export const TORCH = /* glsl */ `
uniform vec4 uTorchP[${NT}]; uniform vec3 uTorchC[${NT}]; uniform highp sampler2DShadow uTorchMap; uniform vec3 uTorchJit; uniform vec4 uDoor;
#define TFAR ${L.torchFar.toFixed(1)}
vec2 octUv(vec3 n){ n /= abs(n.x)+abs(n.y)+abs(n.z); vec2 o = n.z >= 0. ? n.xy : (1.-abs(n.yx))*vec2(n.x>=0.?1.:-1., n.y>=0.?1.:-1.); return o*.5+.5; }
float torchShadow(int i, vec3 d, float dist, float ang, float soft){
  vec3 n = d + uTorchJit*(.35 + .1*dist)*sin(float(i)*2.3+vec3(0.,2.,4.)); float s = uTorchP[i].w;
  vec3 a = normalize(vec3(n.z, n.y, -s*n.x)); vec2 o = octUv(a); float ref = (dist - .045 - dist*.006)/TFAR;
  vec2 tile = vec2(float(i & 3), float(i >> 2)); float sh = 0.;
  for(int k=0;k<4;k++){ float t = ang + float(k)*1.5708; vec2 uv = clamp(o + vec2(cos(t),sin(t))*soft*(k<2?1.:.45), .003, .997); sh += textureGrad(uTorchMap, vec3((tile+uv)*vec2(.25,.5), ref), vec2(0.), vec2(0.)); }
  return sh*.25;
}
// 내려오는 석문이 횃불 빛을 자르는 정도 (해석적 부드러운 그림자)
float doorVis(vec3 Lp, vec3 P){
  if(P.z > uDoor.x - uDoor.w*.5) return 1.;
  float t = (uDoor.x - Lp.z)/(P.z - Lp.z); vec3 h = mix(Lp, P, t); float t2 = (uDoor.x - uDoor.w - Lp.z)/(P.z - Lp.z); vec3 h2 = mix(Lp, P, min(t2,1.));
  float w = .02 + .05*abs(P.z - uDoor.x);
  float top = min(smoothstep(w, -w, h.y - uDoor.y), smoothstep(w, -w, h2.y - uDoor.y));
  return top*smoothstep(w, -w, abs(h.x) - uDoor.z)*smoothstep(w,-w,abs(h2.x)-uDoor.z);
}`;

// 천창 빛기둥: 평행광이 원형 구멍을 지나며, 미끄러지는 덮개가 초승달 모양으로 가린다.
export const BEAM = /* glsl */ `
uniform vec3 uBeamDir, uBeamCol; uniform vec4 uOculus; uniform vec3 uCover; uniform highp sampler2DShadow uBeamMap; uniform mat4 uBeamMat;
float beamMask(vec3 P){
  float t = (uOculus.y - P.y)/uBeamDir.y; if(t < 0.) return 0.; vec2 q = P.xz + uBeamDir.xz*t - uOculus.xz; float w = .035 + .012*t;
  return smoothstep(w, -w, length(q) - uOculus.w)*smoothstep(-w, w, length(q - uCover.xy) - uOculus.w*1.04);
}
float beamShadow(vec3 P, float r, float ang){
  vec4 s = uBeamMat*vec4(P,1.); vec3 c = s.xyz*.5+.5; if(c.x<0.||c.y<0.||c.x>1.||c.y>1.) return 1.; c.z -= .0012;
  if(r <= 0.) return textureGrad(uBeamMap, c, vec2(0.), vec2(0.));
  float sh = 0.; for(int i=0;i<6;i++){ float a = ang + float(i)*2.39996, k = sqrt((float(i)+.5)/6.)*r; sh += textureGrad(uBeamMap, vec3(c.xy + vec2(cos(a),sin(a))*k, c.z), vec2(0.), vec2(0.)); }
  return sh/6.;
}`;

// 미리 구운 간접광(1차 구면조화). A: 방향 성분+밝기, B: 색
export const GI = (a, b, mn, sz) => /* glsl */ `
uniform highp sampler3D ${a}, ${b}; uniform vec3 ${mn}, ${sz};
vec3 giUv(vec3 P){ return (P - ${mn})/${sz}; }
vec3 giE(vec3 P, vec3 N){ vec3 u = giUv(P + N*.22); vec4 s = texture(${a}, u); vec3 c = texture(${b}, u).rgb; float l = max(s.w, 1e-4); return c*max(.12, 1. + dot(s.xyz/l, N)); }
vec3 giAmb(vec3 P){ return textureLod(${b}, giUv(P), 0.).rgb; }`;

const ENVMAP = /* glsl */ `
uniform samplerCube tEnv; uniform float uEnvI, uEnvLod;
vec3 envMap(vec3 R, float r){ return textureLod(tEnv, R, uEnvLod*r*(2.-r)).rgb*uEnvI; }`;

const BRDF = /* glsl */ `
struct Surf { vec3 albedo; float metal; float rough; vec3 N; float ao; vec3 emit; vec3 trans; float spec; float direct; };
vec3 lit(Surf s, vec3 V, vec3 Ld, vec3 E, vec3 dif, vec3 F0){
  float nl = dot(s.N, Ld); vec3 o = vec3(0.);
  #ifdef LEAF
  o += s.trans*E*(pow(sat(-nl*.75+.25), 1.4)*.9 + .35*pow(sat(dot(-V, Ld)), 6.)*sat(-nl+.3));
  #endif
  if(nl <= 0.) return o;
  vec3 H = normalize(Ld+V); float nh = sat(dot(s.N,H)), vh = sat(dot(V,H)), nv = max(dot(s.N,V), .02);
  float a = s.rough*s.rough, a2 = a*a, d = nh*nh*(a2-1.)+1., D = a2/(d*d), k = a*.5;
  float vis = .25/((nl*(1.-k)+k)*(nv*(1.-k)+k)); vec3 F = F0+(1.-F0)*pow(1.-vh,5.);
  return o + (dif + min(D*vis, 60.)*F)*E*nl;
}`;

const SHADE = /* glsl */ `
vec3 shade(Surf s, vec3 P, vec3 V, vec3 Ng){
  float ang = ign(gl_FragCoord.xy)*6.28318; vec3 dif = s.albedo*(1.-s.metal), F0 = mix(vec3(.04*s.spec), s.albedo, s.metal), o = s.emit; vec3 amb = vec3(0.);
  #ifdef Z_EXT
  { float vis = gobo(P); if(vis > .003 && dot(Ng,uSunDir) > -.35) vis *= sunShadow(P + Ng*.035, .00045, ang);
    vec3 E = uSunCol*vis*s.direct; if(vis > .003) o += lit(s, V, uSunDir, E, dif, F0);
    float deep = (abs(P.x) < 1.25 && P.y < 2.6) ? smoothstep(-6.5, 3.2, P.z) : 1.;
    amb = mix(uGroundCol, uSkyCol, s.N.y*.5+.5)*deep; amb += uSunCol*.05*sat(s.N.z*.5+.5)*gobo(P+vec3(0.,0.,1.5))*deep;
    #ifdef LEAF
    amb += s.trans*.5*uSkyCol;
    #endif
  }
  #endif
  #ifdef Z_INT
  float inK = mix(.40, 1., smoothstep(.6, -3.6, P.z)); // 입구 쪽은 바깥 밝기에 맞추고 안쪽은 어둠에 눈이 익은 만큼 살린다
  amb = giE(P, s.N)*inK + vec3(.0035,.0062,.0078);
  { float k = smoothstep(-10.5, -2., P.z)*inK*inK; if(k > 0.){ vec3 d = vec3(0.,1.7,1.4) - P; float d2 = dot(d,d); o += lit(s, V, d/sqrt(d2), uDayC*k*s.ao/(1. + d2*.15), dif, F0); } }
  for(int i=0;i<${NT};i++){
    vec3 d = uTorchP[i].xyz - P; float d2 = dot(d,d); if(d2 > TFAR*TFAR || uTorchC[i].x < .002) continue;
    float dist = sqrt(d2); vec3 Ld = d/dist; float w = sat(1. - d2/(TFAR*TFAR)); float att = w*w/(d2 + .55); // 불꽃은 점이 아니라 덩어리라 바로 곁이 하얗게 타지 않는다
    float sh = torchShadow(i, -d + Ng*.02, dist, ang, .006 + .004*dist)*s.direct;
    if(sh > .003) o += lit(s, V, Ld, uTorchC[i]*att*sh, dif, F0);
  }
  #endif
  #ifdef Z_CHB
  amb = giE(P, s.N) + vec3(.0022,.0036,.0042);
  if(uSpillC.x > .001){ vec3 d = uSpillP - P; float d2 = dot(d,d); float sh = doorVis(uSpillP, P); if(sh > .003) o += lit(s, V, d/sqrt(d2), uSpillC*sh/(1. + d2*.012), dif, F0); }
  { float b = beamMask(P); if(b > .003){ b *= beamShadow(P + Ng*.01, .0035, ang); o += lit(s, V, uBeamDir, uBeamCol*b*s.direct, dif, F0); } }
  for(int i=0;i<3;i++){ vec3 d = uFillP[i].xyz - P; float d2 = dot(d,d); o += lit(s, V, d/sqrt(d2), uFillC[i]*s.ao/(d2 + uFillP[i].w), dif, F0); }
  #endif
  o += amb*dif*s.ao;
  #ifdef ENV
  { vec3 R = reflect(-V, s.N); float nv = sat(dot(s.N,V)); vec3 F = F0 + (max(vec3(1.-s.rough),F0)-F0)*pow(1.-nv,5.);
    float so = sat(pow(nv + s.ao, exp2(-16.*s.rough-1.)) - 1. + s.ao); vec3 e = envMap(R, s.rough);
    o += F*so*(e*mix(1., min(lum(amb)*ENV, 1.6), .75) + amb*.55); }
  #else
  { vec3 R = reflect(-V, s.N); float nv = sat(dot(s.N,V)); vec3 F = F0 + (max(vec3(1.-s.rough),F0)-F0)*pow(1.-nv,5.); vec3 e = amb;
    #ifndef Z_EXT
    e = giE(P, R)*.8; // 반사 방향의 간접광
    #endif
    o += F*e*s.ao*(1.-s.rough*.6); }
  #endif
  return min(max(o, vec3(0.)), vec3(48.));
}`;

const zones = {
  ext: { def: 'Z_EXT', glsl: SUN, keys: ['uSunDir', 'uSunCol', 'uSkyCol', 'uGroundCol', 'uSunMap', 'uSunMat', 'tGobo'] },
  int: {
    def: 'Z_INT',
    glsl: TORCH + 'uniform vec3 uDayC;' + GI('tGiA', 'tGiB', 'uGiMin', 'uGiSize'),
    keys: ['uDayC', 'uTorchP', 'uTorchC', 'uTorchMap', 'uTorchJit', 'uDoor', 'tGiA', 'tGiB', 'uGiMin', 'uGiSize'],
  },
  chb: {
    def: 'Z_CHB',
    glsl: TORCH + BEAM + 'uniform vec4 uFillP[3]; uniform vec3 uFillC[3], uSpillP, uSpillC;' + GI('tGiC', 'tGiD', 'uGi2Min', 'uGi2Size'),
    keys: [
      'uTorchP',
      'uTorchC',
      'uTorchMap',
      'uTorchJit',
      'uDoor',
      'uBeamDir',
      'uBeamCol',
      'uOculus',
      'uCover',
      'uBeamMap',
      'uBeamMat',
      'uFillP',
      'uFillC',
      'uSpillP',
      'uSpillC',
      'tGiC',
      'tGiD',
      'uGi2Min',
      'uGi2Size',
    ],
  },
};

/** 정점 단계 공통 골격 */
export const vertexShader = ({ pars = '', object = '', world = '' } = {}) => /* glsl */ `
varying vec3 vP; varying vec3 vN; varying vec2 vUv; uniform float uTime;
#ifdef AUX
attribute vec4 aAux; varying vec4 vA;
#endif
${pars}
void main(){
  vec3 p = position, n = normal; vUv = uv;
  #ifdef AUX
  vA = aAux;
  #endif
  mat4 M = modelMatrix;
  #ifdef USE_INSTANCING
  M = modelMatrix*instanceMatrix;
  #endif
  ${object}
  vec4 wp = M*vec4(p, 1.); mat3 R = mat3(M); vec3 s2 = vec3(dot(R[0],R[0]), dot(R[1],R[1]), dot(R[2],R[2]));
  vec3 wn = normalize(R*(n/s2));
  ${world}
  vP = wp.xyz; vN = wn; gl_Position = projectionMatrix*viewMatrix*wp;
}`;

/**
 * 재질 만들기. surface 는 Surf s 를 채우는 GLSL.
 * zone: ext(바깥) | int(회랑) | chb(보물실)
 */
export function material({
  name,
  zone,
  surface,
  pars = '',
  vert,
  uniforms = {},
  use = [],
  defines = {},
  aux = false,
  env = 0,
  side = FrontSide,
  ...opt
}) {
  const z = zones[zone],
    uni = { uTime: U.uTime };
  for (const k of [...z.keys, ...use]) uni[k] = U[k];
  if (env) {
    uni.tEnv = U.tEnv;
    uni.uEnvI = U.uEnvI;
    uni.uEnvLod = U.uEnvLod;
  }
  Object.assign(uni, uniforms);
  const decl = use.map((k) => `uniform ${k.startsWith('t') ? 'sampler2D' : 'vec2'} ${k};`).join('');
  return new ShaderMaterial({
    name,
    side,
    uniforms: uni,
    defines: { [z.def]: '', ...(aux ? { AUX: '' } : {}), ...(env ? { ENV: env.toFixed(2) } : {}), ...defines },
    vertexShader: vertexShader(vert),
    fragmentShader: /* glsl */ `
varying vec3 vP; varying vec3 vN; varying vec2 vUv; uniform float uTime;
#ifdef AUX
varying vec4 vA;
#endif
${COMMON}${decl}${z.glsl}${env ? ENVMAP : ''}${BRDF}${SHADE}${pars}
void main(){
  Surf s; s.albedo = vec3(.4); s.metal = 0.; s.rough = .9; s.N = normalize(vN); s.ao = 1.; s.emit = vec3(0.); s.trans = vec3(0.); s.spec = 1.; s.direct = 1.;
  #ifdef DOUBLE_SIDED
  if(!gl_FrontFacing) s.N = -s.N;
  #endif
  vec3 Ng = s.N, V = normalize(cameraPosition - vP);
  #ifdef AUX
  vec4 auxc = clamp(vA, 0., 1.); // 카메라 바로 앞의 잎은 MSAA 가장자리에서 보간값이 튈 수 있어 가둔다
  #define vA auxc
  #endif
  ${surface}
  gl_FragColor = vec4(shade(s, vP, V, Ng), 1.);
}`,
    ...opt.opt,
    ...Object.fromEntries(Object.entries(opt).filter(([k]) => k !== 'opt')),
  });
}

// ---------------------------------------------------------------- 공용 표면 함수
export const TRI = /* glsl */ `
void tri(sampler2D tn, sampler2D tc, vec3 p, vec3 n, float bump, out vec4 C, out vec3 wn, out float cav, out float h){
  vec3 w = pow(abs(n), vec3(5.)); w /= w.x+w.y+w.z; vec2 a = p.zy, b = p.xz, c = p.xy;
  vec4 x = texture2D(tn,a), y = texture2D(tn,b), z = texture2D(tn,c); C = texture2D(tc,a)*w.x + texture2D(tc,b)*w.y + texture2D(tc,c)*w.z; C.rgb *= C.rgb;
  vec2 tx = x.xy*2.-1., ty = y.xy*2.-1., tz = z.xy*2.-1.;
  wn = normalize(n + bump*(vec3(0.,tx.y,tx.x)*w.x + vec3(ty.x,0.,ty.y)*w.y + vec3(tz.x,tz.y,0.)*w.z)); cav = x.w*w.x+y.w*w.y+z.w*w.z; h = x.z*w.x+y.z*w.y+z.z*w.z;
}
float n2(vec2 p){ return texture2D(tNoise2, p/256.).x; }
float fb2(vec2 p){ return n2(p)*.5 + n2(p*2.03+17.)*.27 + n2(p*4.1+31.)*.15 + n2(p*8.3+7.)*.08; }`;

/** 움직이는 물체용: 질감을 물체 좌표에 붙이는 정점 설정 (회전은 y축만 가정) */
export const OBJ_VERT = {
  pars: 'varying vec3 vO; varying vec3 vON; varying vec3 vRx;',
  world: 'vO = p; vON = n; vRx = normalize(M[0].xyz);',
};
const OBJ_PARS = 'varying vec3 vO; varying vec3 vON; varying vec3 vRx;';

// 돌 표면. vA: x 차폐, y 모서리(곡률), z 블록 난수, w 추가 이끼
export const stoneSurface = ({ scale = 0.62, moss = 0, wet = 0, tint = 'vec3(1.)', bump = 1.0, obj = false } = {}) => {
  const P = obj ? 'vO' : 'vP',
    G = obj ? 'normalize(vON)' : 'Ng',
    W = (n) => (obj ? `normalize(Ng + mat3(vRx, vec3(0.,1.,0.), cross(vRx, vec3(0.,1.,0.)))*(${n} - Gn))` : n);
  return /* glsl */ `
  float rnd = vA.z; vec4 C; vec3 n1, Gn = ${G}; float cav, h; vec3 q = ${P}*${scale.toFixed(3)} + floor(rnd*64.)*vec3(.37,.71,.53);
  tri(tStoneN, tStoneC, q, Gn, ${bump.toFixed(2)}, C, n1, cav, h);
  vec3 al = C.rgb*${tint}*(.74 + .5*fract(rnd*7.31)); float macro = fb2(${P}.xz*1.7 + ${P}.y*vec2(1.3,2.1)); al *= .62 + .76*macro;
  al = mix(al, al*vec3(1.08,.93,.76), fract(rnd*3.7)*.6);
  float edge = smoothstep(.53, .78, vA.y); al = mix(al, al*1.45 + .012, edge*.55); al *= mix(.32, 1., smoothstep(0., .75, vA.x))*mix(.7,1.,smoothstep(.2,.5,vA.y));
  float streak = fb2(vec2((abs(Gn.x) > abs(Gn.z) ? ${P}.z : ${P}.x)*6., ${P}.y*.55)); al *= mix(1., .55, smoothstep(.5,.72,streak)*(1.-abs(Gn.y))*.8);
  s.rough = clamp(C.a*.95 + .04, .35, 1.); s.N = ${W('n1')}; s.ao = vA.x*mix(.55,1.,cav); s.direct = mix(.55,1.,cav);
  ${
    moss
      ? `{ float m = ${moss.toFixed(2)}*(.35 + .9*Ng.y + vA.w) + (fb2(vP.xy*2.3+vP.z*1.7)-.5)*2.1 + (1.-vA.x)*.55 - h*.35; m = smoothstep(.12, .5, m);
    if(m > .01){ vec4 M; vec3 mn; float mc, mh; tri(tMossN, tMossC, ${P}*1.35, Gn, 1.3, M, mn, mc, mh); float mm = sat(m*1.7 - (1.-mh)*.75); al = mix(al, M.rgb*(.7+.6*macro), mm); s.N = normalize(mix(s.N, ${W('mn')}, mm)); s.rough = mix(s.rough, .97, mm); s.ao *= mix(1., mc, mm*.6); } }`
      : ''
  }
  ${wet ? `{ float wl = vP.y - uWater.x; float ww = smoothstep(.16, .0, wl + (macro-.5)*.12)*${wet.toFixed(2)}; al *= mix(1., .42, ww); s.rough = mix(s.rough, .22 + .2*(1.-cav), ww*.85); s.N = normalize(mix(s.N, Ng, ww*.45)); }` : ''}
  s.albedo = al;`;
};
export const STONE_USE = ['tStoneN', 'tStoneC', 'tMossN', 'tMossC', 'tNoise2', 'uWater'];
/** 돌 재질 */
export const stone = (name, zone, o = {}) =>
  material({
    name,
    zone,
    aux: true,
    use: STONE_USE,
    pars: TRI + (o.obj ? OBJ_PARS : ''),
    vert: o.obj ? OBJ_VERT : undefined,
    surface: stoneSurface(o) + (o.extra ?? ''),
    uniforms: o.uniforms,
    ...(o.opt ?? {}),
  });

/** 나무껍질 재질 (관의 uv 사용) */
export const bark = (name, zone, { moss = 0, tint = 'vec3(1.)', rep = 'vec2(1.)', opt = {} } = {}) =>
  material({
    name,
    zone,
    aux: true,
    use: ['tBarkN', 'tBarkC', 'tMossN', 'tMossC', 'tNoise2'],
    pars: TRI,
    surface: /* glsl */ `vec2 bu = vUv*${rep} + vA.z*vec2(3.7,9.1); vec4 B = texture2D(tBarkN, bu), C = texture2D(tBarkC, bu); vec3 dx = dFdx(vP), dy = dFdy(vP); vec2 ux = dFdx(vUv), uy = dFdy(vUv);
    vec3 T = normalize(dx*uy.y - dy*ux.y + 1e-6), Bt = normalize(dy*ux.x - dx*uy.x + 1e-6); vec2 nn = (B.xy*2.-1.)*1.1; s.N = normalize(Ng + T*nn.x + Bt*nn.y);
    vec3 al = C.rgb*C.rgb*${tint}*(.65+.7*fract(vA.z*5.3)); s.rough = C.a; s.ao = B.w*vA.x; s.direct = mix(.5,1.,B.w);
    ${moss ? `float m = smoothstep(.1,.6, ${moss.toFixed(2)}*(.25+Ng.y) + (fb2(vP.xz*2.1+vP.y*1.3)-.5)*2.2); if(m > .01){ vec4 M; vec3 mn; float mc, mh; tri(tMossN, tMossC, vP*1.5, Ng, 1.2, M, mn, mc, mh); m = sat(m*1.6-(1.-mh)*.7); al = mix(al, M.rgb, m); s.N = normalize(mix(s.N, mn, m)); s.rough = mix(s.rough,.95,m); }` : ''}
    s.albedo = al;`,
    ...opt,
  });

/** 부조판 재질: 높이맵으로 정점을 밀어 올린다 */
export const relief = (name, zone, o = {}) =>
  material({
    name,
    zone,
    use: [...STONE_USE, 'tReliefN'],
    vert: {
      pars: 'attribute vec4 aWin; attribute float aRnd; uniform sampler2D tReliefN; varying vec2 vW; varying vec3 vT; varying vec3 vB; varying float vR; varying float vAo;',
      object: `vW = aWin.xy + uv*aWin.zw; vR = aRnd; vec4 rl = textureLod(tReliefN, vW, 1.); vec2 ed = smoothstep(vec2(0.), vec2(.02), min(uv, 1.-uv)); float dp = ${(o.depth ?? 0.055).toFixed(3)}; p.z += (rl.z - .16)*dp*ed.x*ed.y/length(M[2].xyz); vAo = 1.;`,
      world: 'vT = normalize(M[0].xyz); vB = normalize(M[1].xyz);',
    },
    pars: 'varying vec2 vW; varying vec3 vT; varying vec3 vB; varying float vR; varying float vAo;\n' + TRI,
    surface: /* glsl */ `vec4 rl = texture2D(tReliefN, vW); vec4 vA = vec4(smoothstep(.1,.95,rl.w), .5 + (rl.z-.35)*.9*rl.w, vR, 0.);
    ${stoneSurface({ scale: 0.8, bump: 0.8, ...o })} vec2 rn = (rl.xy*2.-1.)*1.15; s.N = normalize(s.N + vT*rn.x + vB*rn.y); ${o.extra ?? ''}`,
  });
