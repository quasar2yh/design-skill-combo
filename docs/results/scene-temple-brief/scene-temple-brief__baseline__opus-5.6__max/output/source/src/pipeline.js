// 화면 합성: 물 반사 → 본 장면(HDR, MSAA) → 차폐 → 부피 안개·빛줄기 → 심도 → 흔들림 번짐 → 블룸 → 색보정
import {
  DepthTexture,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  Matrix4,
  NearestFilter,
  PerspectiveCamera,
  Plane,
  RGBAFormat,
  UnsignedIntType,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderTarget,
} from 'three';
import { draw, pass } from './gl.js';
import { BEAM, COMMON, GI, NT, SUN, TORCH, U } from './shading.js';

const hdr = (w, h, o = {}) =>
  new WebGLRenderTarget(w, h, {
    type: HalfFloatType,
    format: RGBAFormat,
    depthBuffer: false,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    ...o,
  });
const v = (value) => ({ value });

/** 장면 쪽에서 바꾸는 화면 효과 값 */
export const FX = {
  exposure: v(1),
  fogExt: v(0.03),
  fogInt: v(0.016),
  fogCh: v(0.03),
  fogCol: v(new Vector3()),
  dust: v(new Vector4(0, 0, 0, 0)),
  daylight: v(new Vector3()),
  focus: v(new Vector2(6, 0)),
  bloom: v(0.06),
  vignette: v(0.32),
  tint: v(new Vector3(1, 1, 1)),
  lift: v(new Vector3()),
  sat: v(1),
  fade: v(0),
  ghost: v(0),
  ao: v(1),
  shutter: v(1 / 50),
};

const RECON = /* glsl */ `uniform sampler2D tDepth; uniform mat4 uInvVP; uniform vec3 uCam; uniform vec2 uNF; varying vec2 vUv;
vec3 wpos(vec2 uv, float d){ vec4 p = uInvVP*vec4(vec3(uv, d)*2.-1., 1.); return p.xyz/p.w; }
float linz(float d){ return uNF.x*uNF.y/(uNF.y - d*(uNF.y - uNF.x)); }`;

const FOG = /* glsl */ `${COMMON}${RECON}
uniform float uTime, uFrame, uSteps; uniform highp sampler3D tNoise3; uniform float uFogExt, uFogInt, uFogCh; uniform vec3 uFogCol, uDay, uSpillP, uSpillC; uniform vec4 uDust;
${SUN}${TORCH}${BEAM}${GI('tGiA', 'tGiB', 'uGiMin', 'uGiSize')}
uniform highp sampler3D tGiD; uniform vec3 uGi2Min, uGi2Size;
float n3(vec3 p){ return textureLod(tNoise3, p/32., 0.).x; }
float fb3(vec3 p){ return n3(p)*.55 + n3(p*2.1+5.)*.3 + n3(p*4.3+11.)*.15; }
void main(){
  float d = textureLod(tDepth, vUv, 0.).x; vec3 P = wpos(vUv, d), rd = P - uCam; float len = length(rd); rd /= len; float tmax = min(len, 46.);
  float j = fract(ign(gl_FragCoord.xy) + uFrame*.61803); vec3 S = vec3(0.); float T = 1.; float N = uSteps; float prev = 0.;
  float mu = dot(rd, uSunDir); float ph = .34 + .9*pow(sat(mu*.5+.5), 5.); float muB = dot(rd, uBeamDir); float phB = .55 + .45*pow(sat(muB*.5+.5),3.);
  for(int k0=0; k0<32; k0++){
    float i = float(k0); if(i >= N) break; float a = (i + j)/N, t = tmax*a*(.35+.65*a), dt = t - prev; prev = t; vec3 p = uCam + rd*t; float sig; vec3 li;
    float out1 = smoothstep(-1.2, 2.2, p.z);
    if(p.z > -6.){ // 밀림 안개 + 햇살, 입구 안으로 스미는 낮빛
      float n = fb3(p*vec3(.42,.6,.42) + vec3(uTime*.16, -uTime*.03, uTime*.10)); sig = uFogExt*(exp(-max(p.y-.2,0.)*.13)*(.35 + 1.5*n*n*2.))*out1 + uFogInt*(1.-out1);
      float vis = out1 > .001 ? gobo(p)*sunShadow(p, 0., 0.) : 0.; li = uSunCol*vis*ph*1.25*out1 + uFogCol*mix(.02, 1., out1*out1) + uDay*smoothstep(-7., .5, p.z)*(1.-out1);
      if(p.z < 1.) li += textureLod(tGiB, giUv(p), 0.).rgb*.8*(1.-out1);
    } else if(p.z > uDoor.x - uDoor.w*.5){ float n = fb3(p*1.1 + vec3(0., uTime*.05, uTime*.12)); sig = uFogInt*(.45 + 1.1*n); li = textureLod(tGiB, giUv(p), 0.).rgb; }
    else { float n = fb3(p*.9 + vec3(uTime*.04, -uTime*.09, 0.)); sig = uFogCh*(.35 + 1.3*n); li = textureLod(tGiD, (p-uGi2Min)/uGi2Size, 0.).rgb*.8;
      if(uSpillC.x > .001){ vec3 q = uSpillP - p; li += uSpillC*doorVis(uSpillP, p)*.34/(1.+dot(q,q)*.02); } }
    if(uDust.w > .001){ vec3 q = p - uDust.xyz; float g = exp(-dot(q*vec3(.5,.62,1.05), q*vec3(.5,.62,1.05))); sig += uDust.w*g*(.25 + 1.5*fb3(p*2.1 + vec3(0., uTime*.35, uTime*.1))); }
    float k = exp(-sig*dt); S += T*(1.-k)*li; T *= k; if(T < .01) break;
  }
  if(uBeamCol.x > .01 && uCam.z < 8.){ // 빛기둥: 기둥과 만나는 구간만 촘촘히
    float R = uOculus.w + .12; vec2 sl = uBeamDir.xz/uBeamDir.y; vec3 oc = vec3(uCam.x - uOculus.x - sl.x*(uCam.y-uOculus.y), 0., uCam.z - uOculus.z - sl.y*(uCam.y-uOculus.y)); vec2 o2 = oc.xz, d2 = rd.xz - sl*rd.y; float A = dot(d2,d2), Bq = dot(o2,d2), Cq = dot(o2,o2) - R*R, D = Bq*Bq - A*Cq;
    if(D > 0.){ float q = sqrt(D), t0 = max((-Bq-q)/A, 0.), t1 = min((-Bq+q)/A, len); if(t1 > t0){ float K = floor(uSteps*.65); float dt = (t1-t0)/K; vec3 acc = vec3(0.);
      for(int k0=0; k0<20; k0++){ float i = float(k0); if(i >= K) break; vec3 p = uCam + rd*(t0 + (i+j)*dt); if(p.z > uDoor.x - uDoor.w) continue; float b = beamMask(p); if(b < .002) continue; b *= beamShadow(p, 0., 0.); float n = fb3(p*vec3(1.3,.7,1.3) + vec3(uTime*.05, -uTime*.16, uTime*.03)); acc += uBeamCol*b*(.25 + 1.7*n*n*1.6); }
      S += acc*dt*uFogCh*phB*.26; } } }
  if(uCam.z > uDoor.x){ // 횃불 둘레의 빛무리 (균질 매질 해석해)
    for(int i=0;i<${NT};i++){ if(uTorchC[i].x < .002) continue; vec3 q = uCam - uTorchP[i].xyz; float b = dot(rd,q), c = dot(q,q), s = inversesqrt(max(c - b*b, .012)); float I = s*(atan((len+b)*s) - atan(b*s)); S += uTorchC[i]*I*uFogInt*.42; } }
  gl_FragColor = vec4(min(S, vec3(30.)), T);
}`;

const AO = /* glsl */ `${COMMON}${RECON} uniform vec2 uRes; uniform float uProjY;
void main(){
  float d0 = textureLod(tDepth, vUv, 0.).x; vec3 P = wpos(vUv, d0); vec2 e = 1./uRes; float z = linz(d0); if(z > 40.){ gl_FragColor = vec4(1.); return; }
  vec3 r = wpos(vUv+vec2(e.x,0.), textureLod(tDepth, vUv+vec2(e.x,0.),0.).x)-P, l = P-wpos(vUv-vec2(e.x,0.), textureLod(tDepth, vUv-vec2(e.x,0.),0.).x);
  vec3 u = wpos(vUv+vec2(0.,e.y), textureLod(tDepth, vUv+vec2(0.,e.y),0.).x)-P, b = P-wpos(vUv-vec2(0.,e.y), textureLod(tDepth, vUv-vec2(0.,e.y),0.).x);
  vec3 N = normalize(cross(dot(r,r)<dot(l,l)?r:l, dot(u,u)<dot(b,b)?u:b)); float R = .55, rs = R*uProjY/z*.5; rs = min(rs, .16); float ang = ign(gl_FragCoord.xy)*6.28318, s = 0.; const int K = 11;
  for(int i=0;i<K;i++){ float a = (float(i)+.5)/float(K), t = ang + float(i)*2.39996*2.; vec2 uv = vUv + vec2(cos(t),sin(t)*uRes.x/uRes.y)*rs*a*vec2(uRes.y/uRes.x,uRes.y/uRes.x); vec3 v = wpos(uv, textureLod(tDepth, uv, 0.).x)-P; float vv = dot(v,v), vn = dot(v,N)-.012-.002*z; float f = max(R*R-vv, 0.); s += f*f*f*max(vn/(vv+.01), 0.)*smoothstep(0.,1.,1.); }
  float ao = max(0., 1. - s*(5./float(K))/(R*R*R*R*R)*1.0); gl_FragColor = vec4(ao, z, 0., 1.);
}`;
const AOBLUR = /* glsl */ `uniform sampler2D tA; uniform vec2 uPx; varying vec2 vUv; void main(){ vec2 c = texture2D(tA, vUv).xy; float s = c.x, w = 1.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ if(x==0&&y==0) continue; vec2 q = texture2D(tA, vUv+vec2(float(x),float(y))*uPx).xy; float k = exp(-abs(q.y-c.y)*9./(1.+c.y*.25)); s += q.x*k; w += k; } gl_FragColor = vec4(s/w, c.y, 0., 1.); }`;

const FOGBLUR = /* glsl */ `uniform sampler2D tF, tDepth; uniform vec2 uPx, uNF; varying vec2 vUv; float lz(vec2 u){ float d = textureLod(tDepth, u, 0.).x; return uNF.x*uNF.y/(uNF.y - d*(uNF.y-uNF.x)); }
void main(){ float z = lz(vUv); vec4 s = vec4(0.); float w = 0.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 u = vUv + vec2(float(x),float(y))*uPx; float k = exp(-float(x*x+y*y)*.22)*exp(-abs(lz(u)-z)*6./(.3+z*.2)); s += textureLod(tF, u, 0.)*k; w += k; } gl_FragColor = s/w; }`;

// 반해상도 안개를 깊이를 보고 원해상도로 올린다
const COMPOSE = /* glsl */ `${COMMON}${RECON} uniform sampler2D tMain, tFog, tAo; uniform vec2 uHalf; uniform float uAo;
void main(){
  vec4 m = texture2D(tMain, vUv); m.rgb = min(max(m.rgb, 0.), 64.); float d = linz(texture2D(tDepth, vUv).x); vec2 q = vUv*uHalf - .5, i = floor(q), f = q - i; vec4 fog = vec4(0.); float ao = 0., w = 0.;
  for(int k=0;k<4;k++){ vec2 o = vec2(float(k&1), float(k>>1)), uv = (i+o+.5)/uHalf; float b = (o.x>.5?f.x:1.-f.x)*(o.y>.5?f.y:1.-f.y) + .02; float dz = linz(textureLod(tDepth, uv, 0.).x); b *= 1./(.02 + abs(dz-d)/(d*.05+.05)); fog += texture2D(tFog, uv)*b; ao += texture2D(tAo, uv).x*b; w += b; }
  fog /= w; ao = mix(1., ao/w, uAo*exp(-lum(m.rgb)*.35)); gl_FragColor = vec4(m.rgb*ao*fog.a + fog.rgb, d);
}`;

const COC = 'uniform vec2 uFocus; float coc(float z){ return clamp(abs(z - uFocus.x)/z*uFocus.y, 0., 1.); }';
const DOF = /* glsl */ `${COMMON} uniform sampler2D tSrc; uniform vec2 uPx; uniform float uStep; varying vec2 vUv; ${COC}
void main(){ vec4 c = texture2D(tSrc, vUv); float cs = coc(c.a)*11.; vec3 s = c.rgb; float n = 1., r = .9; float a0 = ign(gl_FragCoord.xy)*6.28318;
  for(int i=0;i<46;i++){ float a = a0 + float(i)*2.39996; vec4 q = textureLod(tSrc, vUv + vec2(cos(a),sin(a))*uPx*r, 0.); float z = coc(q.a)*11.; if(q.a > c.a) z = min(z, cs*2.); float m = smoothstep(r-.6, r+.6, z); vec3 qc = min(q.rgb, vec3(14.)); s += mix(s/n, qc, m); n += 1.; r += uStep/r; if(r > 11.) break; }
  gl_FragColor = vec4(s/n, cs); }`;
const LENS = /* glsl */ `${COMMON} uniform sampler2D tSrc, tBlur, tDepth; uniform mat4 uInvVP, uPrevVP; uniform float uDofOn, uFrame; varying vec2 vUv; ${COC}
vec3 pick(vec2 uv){ vec4 c = texture2D(tSrc, uv); if(uDofOn < .5) return c.rgb; vec4 b = texture2D(tBlur, uv); float k = smoothstep(.06, .24, max(coc(c.a), b.a/11.*.9)); return mix(c.rgb, b.rgb, k); }
void main(){ float d = texture2D(tDepth, vUv).x; vec4 p = uInvVP*vec4(vec3(vUv,d)*2.-1.,1.); vec4 q = uPrevVP*vec4(p.xyz/p.w,1.); vec2 vel = (vUv - (q.xy/q.w*.5+.5)); float l = length(vel); if(l > .05) vel *= .05/l;
  vec3 s = pick(vUv); float n = 1.; if(l > .0006){ float j = fract(ign(gl_FragCoord.xy)+uFrame*.618); for(int i=0;i<8;i++){ float t = (float(i)+j)/8. - .5; s += pick(clamp(vUv + vel*t, .001, .999)); n += 1.; } }
  gl_FragColor = vec4(s/n, 1.); }`;

const DOWN = /* glsl */ `uniform sampler2D tSrc; uniform vec2 uPx; uniform float uFirst; varying vec2 vUv; float L(vec3 c){ return 1./(1.+max(c.r,max(c.g,c.b))*.25); }
void main(){ vec3 s = vec3(0.); float w = 0.; for(int i=0;i<4;i++){ vec2 o = vec2(float(i&1), float(i>>1))*2.-1.; vec3 c = texture2D(tSrc, vUv+o*uPx).rgb; float k = uFirst > .5 ? L(c) : 1.; s += c*k; w += k; } gl_FragColor = vec4(s/w, 1.); }`;
const UP = /* glsl */ `uniform sampler2D tSrc, tHi; uniform vec2 uPx; uniform float uMix; varying vec2 vUv; void main(){ vec3 s = vec3(0.); for(int i=0;i<4;i++) s += texture2D(tSrc, vUv+(vec2(float(i&1), float(i>>1))-.5)*1.34*uPx).rgb; gl_FragColor = vec4(mix(texture2D(tHi, vUv).rgb, s*.25, uMix), 1.); }`;

const FINAL = /* glsl */ `${COMMON} uniform sampler2D tSrc, tBloom, tGhost; uniform float uExp, uBloom, uVig, uSat, uFade, uGhost, uFrame; uniform vec3 uTint, uLift; uniform vec2 uRes; varying vec2 vUv;
vec3 film(vec3 x){ // ACES 근사(Hill)
  const mat3 A = mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777), B = mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
  x = A*x; vec3 a = x*(x+.0245786)-.000090537, b = x*(.983729*x+.4329510)+.238081; return clamp(B*(a/b), 0., 1.); }
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 c = vUv-.5; float r2 = dot(c*vec2(1.,.72), c*vec2(1.,.72)); vec2 ca = c*r2*.011; vec3 x; x.r = texture2D(tSrc, vUv-ca).r; x.g = texture2D(tSrc, vUv).g; x.b = texture2D(tSrc, vUv+ca).b;
  x = mix(x, texture2D(tBloom, vUv).rgb, uBloom); x *= uExp*uTint*mix(1., pow(sat(1.-r2*1.9), 2.), uVig*1.6); x += uLift; x = film(x);
  x = max(mix(vec3(lum(x)), x, uSat), 0.); x = pow(x, vec3(1./2.2)); x = mix(x, x*x*(3.-2.*x), .22);
  float g = h(gl_FragCoord.xy + fract(uFrame*.1379)*vec2(97.,53.)) + h(gl_FragCoord.yx + fract(uFrame*.2371)*vec2(31.,77.)) - 1.; x += g*.018*(1.-.55*lum(x));
  x *= 1.-uFade; if(uGhost > .001){ vec3 o = texture2D(tGhost, vUv).rgb; x = mix(x, max(o, x), uGhost); x = mix(x, o, uGhost*uGhost); } gl_FragColor = vec4(x, 1.); }`;

export class Pipeline {
  constructor(renderer, q) {
    this.r = renderer;
    this.q = q;
    this.frame = 0;
    this.w = this.h = 0;
    this.bloom = [];
    const cam = { uInvVP: v(new Matrix4()), uCam: v(new Vector3()), uNF: v(new Vector2()), tDepth: v(null) };
    this.cam = cam;
    this.prevVP = v(new Matrix4());
    this.uFrame = v(0);
    const pick = (...k) => Object.fromEntries(k.map((n) => [n, U[n]]));
    this.fog = pass(FOG, {
      ...cam,
      uSteps: v(q.steps),
      uTime: U.uTime,
      uFrame: this.uFrame,
      uFogExt: FX.fogExt,
      uFogInt: FX.fogInt,
      uFogCh: FX.fogCh,
      uFogCol: FX.fogCol,
      uDay: FX.daylight,
      uDust: FX.dust,
      ...pick(
        'tNoise3',
        'uSunDir',
        'uSunCol',
        'uSkyCol',
        'uGroundCol',
        'uSunMap',
        'uSunMat',
        'tGobo',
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
        'uSpillP',
        'uSpillC',
        'tGiA',
        'tGiB',
        'uGiMin',
        'uGiSize',
        'tGiD',
        'uGi2Min',
        'uGi2Size',
      ),
    });
    this.fog.name = 'fog';
    this.fogBlur = pass(FOGBLUR, { tF: v(null), tDepth: cam.tDepth, uPx: v(new Vector2()), uNF: cam.uNF });
    this.ao = pass(AO, { ...cam, uRes: v(new Vector2()), uProjY: v(1) });
    this.aoBlur = pass(AOBLUR, { tA: v(null), uPx: v(new Vector2()) });
    this.compose = pass(COMPOSE, { ...cam, tMain: v(null), tFog: v(null), tAo: v(null), uHalf: v(new Vector2()), uAo: FX.ao });
    this.dof = pass(DOF, { uStep: v(1.32), tSrc: v(null), uPx: v(new Vector2()), uFocus: FX.focus });
    this.lens = pass(LENS, {
      ...cam,
      tSrc: v(null),
      tBlur: v(null),
      uPrevVP: this.prevVP,
      uFocus: FX.focus,
      uDofOn: v(0),
      uFrame: this.uFrame,
    });
    this.down = pass(DOWN, { tSrc: v(null), uPx: v(new Vector2()), uFirst: v(0) });
    this.up = pass(UP, { tSrc: v(null), tHi: v(null), uPx: v(new Vector2()), uMix: v(0.6) });
    this.final = pass(FINAL, {
      tSrc: v(null),
      tBloom: v(null),
      tGhost: v(null),
      uExp: FX.exposure,
      uBloom: FX.bloom,
      uVig: FX.vignette,
      uSat: FX.sat,
      uFade: FX.fade,
      uGhost: FX.ghost,
      uTint: FX.tint,
      uLift: FX.lift,
      uRes: v(new Vector2()),
      uFrame: this.uFrame,
    });
    this.mirror = new PerspectiveCamera();
    this.reflMat = v(new Matrix4());
    this.reflTex = v(null);
    this.ghost = new WebGLRenderTarget(1280, 720, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter });
    this.final.uniforms.tGhost.value = this.ghost.texture;
    this.size(16, 9);
  }
  get materials() {
    return [this.fog, this.fogBlur, this.ao, this.aoBlur, this.compose, this.dof, this.lens, this.down, this.up, this.final];
  }
  /** 내부 해상도와 품질 단계를 정한다. 바뀐 것이 없으면 아무 일도 하지 않는다. */
  size(w, h, q = this.q) {
    w = Math.max(16, Math.round(w));
    h = Math.max(9, Math.round(h));
    this.fog.uniforms.uSteps.value = q.steps;
    if (w === this.w && h === this.h && q === this.q) return;
    this.w = w;
    this.h = h;
    this.q = q;
    this.free();
    const hw = Math.ceil(w / 2),
      hh = Math.ceil(h / 2);
    this.main = hdr(w, h, { depthBuffer: true, samples: q.msaa });
    this.main.depthTexture = new DepthTexture(w, h, UnsignedIntType);
    this.main.depthTexture.minFilter = this.main.depthTexture.magFilter = NearestFilter;
    this.rFog = hdr(hw, hh);
    this.rFog2 = hdr(hw, hh);
    this.rAo = hdr(hw, hh);
    this.rAo2 = hdr(hw, hh);
    this.rA = hdr(w, h);
    this.rB = hdr(w, h);
    this.rHalf = hdr(hw, hh);
    this.bloom = [];
    let bw = hw,
      bh = hh;
    for (let i = 0; i < 6 && bh > 4; i++) {
      this.bloom.push([hdr(bw, bh), hdr(bw, bh)]);
      bw = Math.ceil(bw / 2);
      bh = Math.ceil(bh / 2);
    }
    const rs = q.reflect || 0.02;
    this.refl = hdr(Math.ceil(w * rs), Math.ceil(h * rs), {
      depthBuffer: true,
      generateMipmaps: true,
      minFilter: LinearMipmapLinearFilter,
    });
    this.reflTex.value = this.refl.texture;
  }
  free() {
    for (const t of [this.main, this.rFog, this.rFog2, this.rAo, this.rAo2, this.rA, this.rB, this.rHalf, this.refl, ...this.bloom.flat()])
      t?.dispose();
  }

  /** 수면(y=level)에 비친 모습을 그린다 */
  reflect(scene, camera, level, hide) {
    const r = this.r,
      m = this.mirror,
      n = new Vector3(0, 1, 0),
      p = camera.position;
    m.copy(camera, false);
    m.position.set(p.x, 2 * level - p.y, p.z);
    const tgt = new Vector3(0, 0, -1).applyQuaternion(camera.quaternion).add(p);
    tgt.y = 2 * level - tgt.y;
    const up = new Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    up.y *= -1;
    up.multiplyScalar(-1);
    m.up.copy(up);
    m.lookAt(tgt);
    m.updateMatrixWorld();
    m.projectionMatrix.copy(camera.projectionMatrix);
    this.reflMat.value
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(m.projectionMatrix)
      .multiply(m.matrixWorldInverse);
    // 비스듬한 가까운 평면: 물 아래는 잘라 낸다
    const pl = new Plane().setFromNormalAndCoplanarPoint(n, new Vector3(0, level, 0)).applyMatrix4(m.matrixWorldInverse),
      cp = new Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant),
      e = m.projectionMatrix.elements;
    const q = new Vector4((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    cp.multiplyScalar(2 / cp.dot(q));
    e[2] = cp.x;
    e[6] = cp.y;
    e[10] = cp.z + 1 - 0.0005;
    e[14] = cp.w;
    m.projectionMatrixInverse.copy(m.projectionMatrix).invert();
    for (const o of hide) o.visible = false;
    r.setRenderTarget(this.refl);
    r.clear();
    r.render(scene, m);
    for (const o of hide) o.visible = true;
  }

  render(scene, camera, prevVP, out = null) {
    const r = this.r,
      { cam, w, h } = this;
    this.frame++;
    this.uFrame.value = this.frame % 64;
    r.setRenderTarget(this.main);
    r.clear();
    r.render(scene, camera);
    cam.tDepth.value = this.main.depthTexture;
    cam.uCam.value.copy(camera.position);
    cam.uNF.value.set(camera.near, camera.far);
    cam.uInvVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert();
    this.prevVP.value.copy(prevVP);
    draw(r, this.rFog, this.fog);
    this.fogBlur.uniforms.tF.value = this.rFog.texture;
    this.fogBlur.uniforms.uPx.value.set(1 / this.rFog.width, 1 / this.rFog.height);
    draw(r, this.rFog2, this.fogBlur);
    FX.ao.value = this.q.ao ? 1 : 0;
    if (this.q.ao) {
      this.ao.uniforms.uRes.value.set(this.rAo.width, this.rAo.height);
      this.ao.uniforms.uProjY.value = camera.projectionMatrix.elements[5];
      draw(r, this.rAo, this.ao);
      this.aoBlur.uniforms.tA.value = this.rAo.texture;
      this.aoBlur.uniforms.uPx.value.set(1 / this.rAo.width, 1 / this.rAo.height);
      draw(r, this.rAo2, this.aoBlur);
    }
    const c = this.compose.uniforms;
    c.tMain.value = this.main.texture;
    c.tFog.value = this.rFog2.texture;
    c.tAo.value = this.rAo2.texture;
    c.uHalf.value.set(this.rFog.width, this.rFog.height);
    draw(r, this.rA, this.compose);
    const dofOn = this.q.dof > 0 && FX.focus.value.y > 0.062;
    if (dofOn) {
      const d = this.dof.uniforms;
      d.tSrc.value = this.rA.texture;
      d.uPx.value.set(1 / this.rHalf.width, 1 / this.rHalf.height);
      d.uStep.value = this.q.dof;
      draw(r, this.rHalf, this.dof);
    }
    const l = this.lens.uniforms;
    l.tSrc.value = this.rA.texture;
    l.tBlur.value = this.rHalf.texture;
    l.uDofOn.value = dofOn ? 1 : 0;
    draw(r, this.rB, this.lens);
    const B = this.bloom,
      dn = this.down.uniforms,
      up = this.up.uniforms;
    let src = this.rB;
    for (let i = 0; i < B.length; i++) {
      dn.tSrc.value = src.texture;
      dn.uPx.value.set(1 / src.width, 1 / src.height);
      dn.uFirst.value = i === 0 ? 1 : 0;
      draw(r, B[i][0], this.down);
      src = B[i][0];
    }
    let low = B[B.length - 1][0];
    for (let i = B.length - 2; i >= 0; i--) {
      up.tSrc.value = low.texture;
      up.tHi.value = B[i][0].texture;
      up.uPx.value.set(1 / low.width, 1 / low.height);
      up.uMix.value = 0.62;
      draw(r, B[i][1], this.up);
      low = B[i][1];
    }
    const f = this.final.uniforms;
    f.tSrc.value = this.rB.texture;
    f.tBloom.value = low.texture;
    f.uRes.value.set(w, h);
    draw(r, out, this.final);
  }
  /** 마지막 화면을 저장해 두었다가 다음 바퀴 첫머리에 겹쳐 녹인다 */
  capture() {
    const g = FX.ghost.value,
      u = this.final.uniforms;
    FX.ghost.value = 0;
    u.tGhost.value = null;
    draw(this.r, this.ghost, this.final);
    u.tGhost.value = this.ghost.texture;
    FX.ghost.value = g;
  }
}
