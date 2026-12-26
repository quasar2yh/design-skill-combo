// Film/lens post chain: MSAA HDR scene -> DOF (oval bokeh) -> bloom mip chain -> anamorphic streaks ->
// film pass (distortion, CA, halation, Hable, night grade, vignette, grain, fades).
import * as THREE from 'three';

const VS = /* glsl */`varying vec2 vUv; void main(){ vUv = position.xy*0.5+0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

class Pass {
  constructor(fs, uniforms) {
    this.mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false;
    this.scene = new THREE.Scene(); this.scene.add(this.mesh);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.u = this.mat.uniforms;
  }
  run(r, target) { r.setRenderTarget(target); r.render(this.scene, this.cam); }
}

const DOF_FS = /* glsl */`
uniform sampler2D tCol; uniform sampler2D tDepth; uniform vec2 uRes; uniform vec3 uDof; uniform float uNear; uniform float uFar; uniform float uScale;
varying vec2 vUv;
float linZ(float d){ return uNear*uFar/(uFar - d*(uFar-uNear)); }
float coc(float z, vec2 uv){ vec2 p = uv*2.0-1.0; float edge = 2.5*smoothstep(0.35, 1.3, p.x*p.x + p.y*p.y*0.3);
  return min(uDof.x*abs(1.0/z - 1.0/uDof.y) + edge, uDof.z)*uScale; }
void main(){
  vec3 c0 = min(texture2D(tCol, vUv).rgb, vec3(40.0));
  float z0 = linZ(texture2D(tDepth, vUv).r); float k0 = coc(z0, vUv);
  float R = uDof.z*uScale;
  if (R < 0.75) { gl_FragColor = vec4(c0, 1.0); return; }
  vec3 acc = c0; float ws = 1.0;
  for (int i=0;i<56;i++){
    float fi = float(i)+0.5;
    float r = sqrt(fi/56.0)*R; float a = fi*2.39996323;
    vec2 off = vec2(cos(a)*0.62, sin(a))*r;
    vec2 uv2 = vUv + off/uRes;
    float z = linZ(texture2D(tDepth, uv2).r); float k = coc(z, uv2);
    if (z > z0) k = min(k, k0*2.0 + 0.5);
    float w = smoothstep(r - 1.2, r + 0.4, k);
    vec3 s = min(texture2D(tCol, uv2).rgb, vec3(40.0));
    w *= 1.0 + 0.35*min(dot(s, vec3(0.3,0.5,0.2)), 6.0);
    acc += s*w; ws += w;
  }
  gl_FragColor = vec4(acc/ws, 1.0);
}`;

const PREFILTER_FS = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uTh;
varying vec2 vUv;
vec3 tap(vec2 uv){ vec3 c = texture2D(tSrc, uv).rgb; float l = max(c.r, max(c.g, c.b));
  float soft = clamp(l - uTh + 0.6, 0.0, 1.2); soft = soft*soft/(4.0*0.6 + 1e-4);
  float w = max(soft, l - uTh)/max(l, 1e-4); return c*w/(1.0 + l*0.15); }
void main(){
  vec2 o = uTexel*0.5;
  vec3 c = tap(vUv + vec2(-o.x,-o.y)) + tap(vUv + vec2(o.x,-o.y)) + tap(vUv + vec2(-o.x,o.y)) + tap(vUv + vec2(o.x,o.y));
  gl_FragColor = vec4(c*0.25, 1.0);
}`;

const DOWN_FS = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
void main(){
  vec2 t = uTexel;
  vec3 a = texture2D(tSrc, vUv + t*vec2(-2,-2)).rgb, b = texture2D(tSrc, vUv + t*vec2(0,-2)).rgb, c = texture2D(tSrc, vUv + t*vec2(2,-2)).rgb;
  vec3 d = texture2D(tSrc, vUv + t*vec2(-2,0)).rgb, e = texture2D(tSrc, vUv).rgb, f = texture2D(tSrc, vUv + t*vec2(2,0)).rgb;
  vec3 g = texture2D(tSrc, vUv + t*vec2(-2,2)).rgb, h = texture2D(tSrc, vUv + t*vec2(0,2)).rgb, i = texture2D(tSrc, vUv + t*vec2(2,2)).rgb;
  vec3 j = texture2D(tSrc, vUv + t*vec2(-1,-1)).rgb, k = texture2D(tSrc, vUv + t*vec2(1,-1)).rgb;
  vec3 l = texture2D(tSrc, vUv + t*vec2(-1,1)).rgb, m = texture2D(tSrc, vUv + t*vec2(1,1)).rgb;
  vec3 o = e*0.125 + (a+c+g+i)*0.03125 + (b+d+f+h)*0.0625 + (j+k+l+m)*0.125;
  gl_FragColor = vec4(o, 1.0);
}`;

const UP_FS = /* glsl */`
uniform sampler2D tSrc; uniform sampler2D tAdd; uniform vec2 uTexel; uniform float uW; varying vec2 vUv;
void main(){
  vec2 t = uTexel;
  vec3 s = texture2D(tSrc, vUv).rgb*4.0;
  s += (texture2D(tSrc, vUv + vec2(t.x,0)).rgb + texture2D(tSrc, vUv - vec2(t.x,0)).rgb + texture2D(tSrc, vUv + vec2(0,t.y)).rgb + texture2D(tSrc, vUv - vec2(0,t.y)).rgb)*2.0;
  s += texture2D(tSrc, vUv + t).rgb + texture2D(tSrc, vUv - t).rgb + texture2D(tSrc, vUv + vec2(t.x,-t.y)).rgb + texture2D(tSrc, vUv + vec2(-t.x,t.y)).rgb;
  gl_FragColor = vec4(s/16.0*uW + texture2D(tAdd, vUv).rgb, 1.0);
}`;

const STREAK_TH_FS = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uTh; varying vec2 vUv;
void main(){
  vec3 c = texture2D(tSrc, vUv).rgb*0.5 + (texture2D(tSrc, vUv + vec2(0, uTexel.y)).rgb + texture2D(tSrc, vUv - vec2(0, uTexel.y)).rgb)*0.25;
  float l = max(c.r, max(c.g, c.b));
  gl_FragColor = vec4(c*max(l - uTh, 0.0)/max(l, 1e-4), 1.0);
}`;

const HBLUR_FS = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uSpread; varying vec2 vUv;
void main(){
  vec3 s = vec3(0.); float ws = 0.;
  for (int i=-6;i<=6;i++){ float x = float(i); float w = exp(-x*x/18.0); s += texture2D(tSrc, vUv + vec2(x*uSpread*uTexel.x, 0.0)).rgb*w; ws += w; }
  gl_FragColor = vec4(s/ws, 1.0);
}`;

const FINAL_FS = /* glsl */`
uniform sampler2D tCol; uniform sampler2D tBloom; uniform sampler2D tStreak;
uniform vec2 uRes; uniform float uT; uniform float uExp; uniform float uFade; uniform float uBloomK; uniform float uStreakK; uniform float uGrain; uniform vec3 uTint;
varying vec2 vUv;
vec3 hable(vec3 x){ const float A=0.15,B=0.50,C=0.10,D=0.20,E=0.02,F=0.30; return ((x*(A*x+C*B)+D*E)/(x*(A*x+B)+D*F))-E/F; }
float gh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float gn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec2 p = vUv*2.0-1.0; float asp = uRes.x/uRes.y;
  vec2 pn = vec2(p.x, p.y/asp);
  float r2 = dot(pn, pn);
  float k = 0.07, kc = 1.0 + 1.0/(asp*asp);
  vec2 uv = 0.5 + 0.5*p*(1.0 + k*r2)/(1.0 + k*kc);
  vec2 dc = uv - 0.5;
  float ca = 0.0035*r2;
  vec3 col;
  col.r = texture2D(tCol, 0.5 + dc*(1.0+ca)).r;
  col.g = texture2D(tCol, uv).g;
  col.b = texture2D(tCol, 0.5 + dc*(1.0-ca)).b;
  vec3 bl = texture2D(tBloom, uv).rgb;
  vec3 st = texture2D(tStreak, uv).rgb;
  col += bl*uBloomK;
  col += vec3(1.0,0.33,0.12)*max(bl*uBloomK - 0.25, 0.0)*0.35;
  col += st*vec3(0.42,0.62,1.0)*uStreakK;
  col *= uExp*uTint;
  float lh = dot(col, vec3(0.2126,0.7152,0.0722));
  col = mix(col, vec3(lh), smoothstep(2.0, 12.0, lh)*0.5);
  col = hable(col*1.9)/hable(vec3(11.2));
  float lg = dot(col, vec3(0.2126,0.7152,0.0722));
  col *= mix(vec3(0.84,1.03,1.06), vec3(1.0), smoothstep(0.0, 0.40, lg));
  col = max(col - vec3(0.0025), 0.0)*(1.0/(1.0 - 0.0025));
  col = pow(max(col, 0.0), vec3(0.92));
  col = mix(col, col*col*(3.0-2.0*col), 0.55);
  col = max(mix(vec3(dot(col, vec3(0.2126,0.7152,0.0722))), col, 1.22), 0.0);
  float vig = 1.0 - 0.38*smoothstep(0.30, 1.50, length(p*vec2(1.0, 0.82)));
  col *= vig;
  col = clamp(col, 0.0, 1.0);
  col = mix(col*12.92, 1.055*pow(col, vec3(1.0/2.4)) - 0.055, step(0.0031308, col));
  float f24 = floor(uT*24.0);
  vec2 gp = gl_FragCoord.xy*(1080.0/uRes.y)/1.35 + vec2(gh(vec2(f24,2.3)), gh(vec2(f24,7.9)))*977.0;
  float a = gn(gp) + gn(gp*1.93+17.0)*0.62 + gn(gp*3.71+51.0)*0.38;
  float g = (a - 1.0)*1.35; float l = dot(col, vec3(0.299,0.587,0.114));
  col += g*uGrain*mix(0.45, 1.0, 4.0*l*(1.0-l));
  col *= uFade;
  gl_FragColor = vec4(col, 1.0);
}`;

export class Post {
  constructor(renderer) {
    this.r = renderer;
    this.dof = new Pass(DOF_FS, { tCol: { value: null }, tDepth: { value: null }, uRes: { value: new THREE.Vector2() }, uDof: { value: new THREE.Vector3(20, 10, 8) }, uNear: { value: 0.1 }, uFar: { value: 2000 }, uScale: { value: 1 } });
    this.pre = new Pass(PREFILTER_FS, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uTh: { value: 1.1 } });
    this.down = new Pass(DOWN_FS, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });
    this.up = new Pass(UP_FS, { tSrc: { value: null }, tAdd: { value: null }, uTexel: { value: new THREE.Vector2() }, uW: { value: 1 } });
    this.sth = new Pass(STREAK_TH_FS, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uTh: { value: 2.2 } });
    this.hb = new Pass(HBLUR_FS, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uSpread: { value: 1 } });
    this.fin = new Pass(FINAL_FS, { tCol: { value: null }, tBloom: { value: null }, tStreak: { value: null }, uRes: { value: new THREE.Vector2() }, uT: { value: 0 },
      uExp: { value: 1 }, uFade: { value: 1 }, uBloomK: { value: 0.22 }, uStreakK: { value: 0.35 }, uGrain: { value: 0.045 }, uTint: { value: new THREE.Vector3(1, 1, 1) } });
    this.targets = [];
  }
  rt(w, h, o = {}) {
    const t = new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
    this.targets.push(t); return t;
  }
  setSize(w, h) {
    for (const t of this.targets) t.dispose();
    this.targets = [];
    this.w = w; this.h = h;
    this.scene = this.rt(w, h, { samples: 4, depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    this.refl = this.rt(w / 2, h / 2, { depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.dofRT = this.rt(w, h);
    this.mips = []; this.ups = [];
    let mw = w / 2, mh = h / 2;
    for (let i = 0; i < 6; i++) { this.mips.push(this.rt(mw, mh)); this.ups.push(this.rt(mw, mh)); mw /= 2; mh /= 2; }
    this.stA = this.rt(w / 4, h / 4); this.stB = this.rt(w / 4, h / 4);
  }
  render(scene, camera, reflCam, hide, P) {
    const r = this.r;
    // 1. planar reflection for the wet ground
    for (const o of hide) o.visible = false;
    r.setRenderTarget(this.refl); r.clear(); r.render(scene, reflCam);
    for (const o of hide) o.visible = true;
    // 2. scene (MSAA x4, HDR)
    r.setRenderTarget(this.scene); r.clear(); r.render(scene, camera);
    // 3. depth of field
    const d = this.dof.u;
    d.tCol.value = this.scene.texture; d.tDepth.value = this.scene.depthTexture; d.uRes.value.set(this.w, this.h);
    d.uDof.value.set(P.dof[0], P.dof[1], P.dof[2]); d.uNear.value = camera.near; d.uFar.value = camera.far; d.uScale.value = this.h / 1080;
    this.dof.run(r, this.dofRT);
    // 4. bloom
    this.pre.u.tSrc.value = this.dofRT.texture; this.pre.u.uTexel.value.set(1 / this.w, 1 / this.h); this.pre.u.uTh.value = P.bloomTh ?? 1.1;
    this.pre.run(r, this.mips[0]);
    for (let i = 1; i < this.mips.length; i++) {
      const s = this.mips[i - 1]; this.down.u.tSrc.value = s.texture; this.down.u.uTexel.value.set(1 / s.width, 1 / s.height);
      this.down.run(r, this.mips[i]);
    }
    let src = this.mips[this.mips.length - 1];
    for (let i = this.mips.length - 2; i >= 0; i--) {
      this.up.u.tSrc.value = src.texture; this.up.u.tAdd.value = this.mips[i].texture; this.up.u.uTexel.value.set(1 / src.width, 1 / src.height); this.up.u.uW.value = 0.85;
      this.up.run(r, this.ups[i]); src = this.ups[i];
    }
    // 5. anamorphic streaks from the quarter-res level
    this.sth.u.tSrc.value = this.mips[1].texture; this.sth.u.uTexel.value.set(1 / this.stA.width, 1 / this.stA.height); this.sth.u.uTh.value = P.streakTh ?? 1.6;
    this.sth.run(r, this.stA);
    let a = this.stA, b = this.stB;
    for (const sp of [1.5, 5, 16]) { this.hb.u.tSrc.value = a.texture; this.hb.u.uTexel.value.set(1 / a.width, 1 / a.height); this.hb.u.uSpread.value = sp; this.hb.run(r, b); [a, b] = [b, a]; }
    // 6. film pass
    const f = this.fin.u;
    f.tCol.value = this.dofRT.texture; f.tBloom.value = this.ups[0].texture; f.tStreak.value = a.texture;
    f.uRes.value.set(this.w, this.h); f.uT.value = P.T; f.uExp.value = P.exp; f.uFade.value = P.fade;
    f.uBloomK.value = P.bloom ?? 0.22; f.uStreakK.value = P.streak ?? 0.35; f.uTint.value.set(...(P.tint || [1, 1, 1]));
    this.fin.run(r, null);
  }
}
