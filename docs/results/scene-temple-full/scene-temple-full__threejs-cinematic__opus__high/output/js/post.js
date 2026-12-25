// Film/lens post chain: MSAA HDR scene (depth in alpha) -> depth-aware camera motion blur ->
// gather DOF with oval bokeh -> bloom mip chain -> film pass (CA, halation, exposure, Hable, grade,
// vignette, grain, white bloom-out for the loop seam).
import * as THREE from 'three';

const VS = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const HASH = /* glsl */ `float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}`;

const MB_FS = /* glsl */ `
uniform sampler2D tC; uniform mat4 uPrevVP; uniform mat4 uCamWorld; uniform vec2 uProjXY; uniform float uShutter; uniform vec2 uRes;
varying vec2 vUv;
${HASH}
void main(){
  vec4 c = texture(tC, vUv); float z = c.a;
  vec2 ndc = vUv*2.0-1.0;
  vec3 vp = vec3(ndc.x*uProjXY.x*z, ndc.y*uProjXY.y*z, -z);
  vec3 wp = (uCamWorld*vec4(vp,1.0)).xyz;
  vec4 pc = uPrevVP*vec4(wp,1.0);
  vec2 puv = pc.xy/max(pc.w,1e-4)*0.5+0.5;
  vec2 vel = (vUv - puv)*uShutter;
  float lp = length(vel*uRes);
  if (lp > 48.0) { vel *= 48.0/lp; lp = 48.0; }
  if (lp < 0.6 || pc.w <= 0.0) { gl_FragColor = c; return; }
  float j = hash12(gl_FragCoord.xy);
  vec3 acc = vec3(0.0); float ws = 0.0;
  for (int i=0;i<10;i++){
    vec2 uv2 = vUv + vel*((float(i)+j)/10.0 - 0.5);
    vec4 s = texture(tC, uv2);
    float w = step(z*0.92, s.a);
    acc += s.rgb*w; ws += w;
  }
  gl_FragColor = vec4(ws > 0.5 ? acc/ws : c.rgb, z);
}`;

const DOF_FS = /* glsl */ `
uniform sampler2D tC; uniform vec2 uRes; uniform float uK; uniform float uFocusD; uniform float uMaxR; uniform float uEdge;
varying vec2 vUv;
${HASH}
float edgeCoc(vec2 uv){ vec2 p = uv*2.0-1.0; return uEdge*smoothstep(0.35, 1.3, p.x*p.x + p.y*p.y*0.3); }
float cocOf(float z, vec2 uv){ return min(uK*abs(1.0/max(z,0.04) - uFocusD) + edgeCoc(uv), uMaxR); }
#define NS 44
void main(){
  vec4 c0 = texture(tC, vUv); float z0 = c0.a; float r0 = cocOf(z0, vUv);
  vec3 acc = c0.rgb; float tot = 1.0;
  float j = hash12(gl_FragCoord.xy)*6.2831;
  for (int i=0;i<NS;i++){
    float fi = float(i)+0.5;
    float rr = sqrt(fi/float(NS))*uMaxR;
    float a = fi*2.39996 + j;
    vec2 o = vec2(cos(a)*0.80, sin(a))*rr;
    vec4 s = texture(tC, vUv + o/uRes);
    float rs = cocOf(s.a, vUv);
    if (s.a > z0) rs = min(rs, r0*2.0);
    float m = smoothstep(rr-1.0, rr+1.0, rs);
    acc += mix(acc/tot, s.rgb, m); tot += 1.0;
  }
  gl_FragColor = vec4(acc/tot, z0);
}`;

const PRE_FS = /* glsl */ `
uniform sampler2D tC; uniform vec2 uTexel; uniform float uTh;
varying vec2 vUv;
vec3 kar(vec3 c){ return c/(1.0+dot(c,vec3(0.2126,0.7152,0.0722))*0.25); }
void main(){
  vec3 a = texture(tC, vUv + uTexel*vec2(-1.0,-1.0)).rgb, b = texture(tC, vUv + uTexel*vec2(1.0,-1.0)).rgb;
  vec3 c = texture(tC, vUv + uTexel*vec2(-1.0,1.0)).rgb, d = texture(tC, vUv + uTexel*vec2(1.0,1.0)).rgb;
  vec3 m = (kar(a)+kar(b)+kar(c)+kar(d))*0.25;
  float l = dot(m, vec3(0.2126,0.7152,0.0722));
  float k = max(l - uTh, 0.0); k = k*k/(k + 0.5);
  gl_FragColor = vec4(m*(k/max(l,1e-4)), 1.0);
}`;
const DOWN_FS = /* glsl */ `
uniform sampler2D tC; uniform vec2 uTexel; varying vec2 vUv;
void main(){
  vec3 s = texture(tC, vUv).rgb*4.0;
  s += texture(tC, vUv + uTexel*vec2(-1.0,-1.0)).rgb + texture(tC, vUv + uTexel*vec2(1.0,-1.0)).rgb;
  s += texture(tC, vUv + uTexel*vec2(-1.0,1.0)).rgb + texture(tC, vUv + uTexel*vec2(1.0,1.0)).rgb;
  gl_FragColor = vec4(s/8.0, 1.0);
}`;
const UP_FS = /* glsl */ `
uniform sampler2D tC; uniform sampler2D tLow; uniform vec2 uTexel; uniform float uW; varying vec2 vUv;
void main(){
  vec3 s = vec3(0.0);
  s += texture(tLow, vUv + uTexel*vec2(-1.0,0.0)).rgb*2.0 + texture(tLow, vUv + uTexel*vec2(1.0,0.0)).rgb*2.0;
  s += texture(tLow, vUv + uTexel*vec2(0.0,-1.0)).rgb*2.0 + texture(tLow, vUv + uTexel*vec2(0.0,1.0)).rgb*2.0;
  s += texture(tLow, vUv + uTexel*vec2(-1.0,-1.0)).rgb + texture(tLow, vUv + uTexel*vec2(1.0,-1.0)).rgb;
  s += texture(tLow, vUv + uTexel*vec2(-1.0,1.0)).rgb + texture(tLow, vUv + uTexel*vec2(1.0,1.0)).rgb;
  s += texture(tLow, vUv).rgb*4.0;
  gl_FragColor = vec4(texture(tC, vUv).rgb + s/16.0*uW, 1.0);
}`;

const FINAL_FS = /* glsl */ `
uniform sampler2D tC; uniform sampler2D tB; uniform vec2 uRes;
uniform float uExp; uniform float uBloom; uniform float uWhite; uniform float uT; uniform vec3 uTint; uniform float uSat;
varying vec2 vUv;
${HASH}
vec3 hable(vec3 x){ float A=0.15,B=0.50,C=0.10,D=0.20,E=0.02,F=0.30; return ((x*(A*x+C*B)+D*E)/(x*(A*x+B)+D*F))-E/F; }
float gn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x), mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec2 p = vUv*2.0-1.0;
  float r2 = p.x*p.x + p.y*p.y*0.32;
  vec2 uv = 0.5 + (vUv-0.5)*(1.0 - 0.022*r2);
  vec2 ca = (uv-0.5)*0.0032*r2;
  vec3 col = vec3(texture(tC, uv+ca).r, texture(tC, uv).g, texture(tC, uv-ca).b);
  vec3 bl = texture(tB, uv).rgb;
  col += bl*uBloom;
  col += vec3(1.0,0.33,0.12)*max(bl - vec3(0.5), 0.0)*0.12;
  col *= uExp;
  col += vec3(1.0,0.975,0.93)*uWhite*uWhite*7.0;
  float lh = dot(col, vec3(0.2126,0.7152,0.0722));
  col = mix(col, vec3(lh), smoothstep(4.0, 16.0, lh)*0.5);
  col = hable(col*1.9)/hable(vec3(11.2));
  col = clamp(col, 0.0, 1.0);
  float l = dot(col, vec3(0.2126,0.7152,0.0722));
  col *= mix(vec3(0.98,1.0,1.03), vec3(1.045,1.0,0.91), smoothstep(0.12,0.70,l));
  col  = mix(col, col*vec3(0.90,0.985,1.10), (1.0-smoothstep(0.0,0.38,l))*0.65);
  col  = max(col - vec3(0.004), 0.0)*(1.0/(1.0-0.004));
  col  = pow(max(col,0.0), vec3(0.95));
  col  = mix(col, col*col*(3.0-2.0*col), 0.45);
  col  = max(mix(vec3(dot(col, vec3(0.2126,0.7152,0.0722))), col, uSat), 0.0);
  col *= uTint;
  float vig = smoothstep(1.45, 0.35, length(p*vec2(1.0,0.78)));
  col *= mix(0.62, 1.0, vig);
  col = clamp(col, 0.0, 1.0);
  col = mix(col*12.92, 1.055*pow(col, vec3(1.0/2.4)) - 0.055, step(0.0031308, col));
  float f24 = floor(uT*24.0);
  vec2 gp = gl_FragCoord.xy*(1080.0/uRes.y)/1.35 + vec2(hash12(vec2(f24,2.3)), hash12(vec2(f24,7.9)))*977.0;
  float a = gn(gp) + gn(gp*1.93+17.0)*0.62 + gn(gp*3.71+51.0)*0.38;
  float g = (a - 1.0)*1.35;
  float ll = clamp(dot(col, vec3(0.333)), 0.0, 1.0);
  col += vec3(g)*0.045*mix(0.35, 1.0, 4.0*ll*(1.0-ll));
  col += (hash12(gl_FragCoord.xy + f24) - 0.5)/255.0;
  col = mix(col, vec3(1.0, 0.995, 0.985), smoothstep(0.55, 1.0, uWhite));
  gl_FragColor = vec4(col, 1.0);
}`;

function rt(w, h, samples = 0) {
  const t = new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    depthBuffer: samples > 0, samples, colorSpace: THREE.LinearSRGBColorSpace,
  });
  t.texture.generateMipmaps = false;
  return t;
}

export class Post {
  constructor(renderer) {
    this.r = renderer;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.scene = new THREE.Scene(); this.scene.add(this.quad);
    const mk = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.mb = mk(MB_FS, { tC: { value: null }, uPrevVP: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() },
      uProjXY: { value: new THREE.Vector2() }, uShutter: { value: 0.8 }, uRes: { value: new THREE.Vector2() } });
    this.dof = mk(DOF_FS, { tC: { value: null }, uRes: { value: new THREE.Vector2() }, uK: { value: 1 }, uFocusD: { value: 0.2 },
      uMaxR: { value: 20 }, uEdge: { value: 2 } });
    this.pre = mk(PRE_FS, { tC: { value: null }, uTexel: { value: new THREE.Vector2() }, uTh: { value: 1.0 } });
    this.down = mk(DOWN_FS, { tC: { value: null }, uTexel: { value: new THREE.Vector2() } });
    this.up = mk(UP_FS, { tC: { value: null }, tLow: { value: null }, uTexel: { value: new THREE.Vector2() }, uW: { value: 1 } });
    this.fin = mk(FINAL_FS, { tC: { value: null }, tB: { value: null }, uRes: { value: new THREE.Vector2() }, uExp: { value: 1 },
      uBloom: { value: 0.1 }, uWhite: { value: 0 }, uT: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uSat: { value: 1.08 } });
    this.levels = 6;
  }
  setSize(w, h) {
    this.w = w; this.h = h;
    [this.sceneRT, this.a, this.b, ...(this.down1 || []), ...(this.up1 || [])].forEach(t => t && t.dispose());
    this.sceneRT = rt(w, h, 4);
    this.a = rt(w, h); this.b = rt(w, h);
    this.down1 = []; this.up1 = [];
    let lw = w, lh = h;
    for (let i = 0; i < this.levels; i++) {
      lw = Math.max(1, lw >> 1); lh = Math.max(1, lh >> 1);
      this.down1.push(rt(lw, lh)); this.up1.push(rt(lw, lh));
    }
  }
  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  run(p) {
    const { w, h } = this;
    // motion blur
    const mb = this.mb.uniforms;
    mb.tC.value = this.sceneRT.texture; mb.uRes.value.set(w, h);
    mb.uPrevVP.value.copy(p.prevVP); mb.uCamWorld.value.copy(p.camWorld); mb.uProjXY.value.copy(p.projXY);
    mb.uShutter.value = p.shutter;
    this.pass(this.mb, this.a);
    // DOF
    const d = this.dof.uniforms;
    d.tC.value = this.a.texture; d.uRes.value.set(w, h); d.uK.value = p.dofK; d.uFocusD.value = p.focusD;
    d.uMaxR.value = p.maxR; d.uEdge.value = p.edge;
    this.pass(this.dof, this.b);
    // bloom
    const pr = this.pre.uniforms; pr.tC.value = this.b.texture; pr.uTexel.value.set(0.5 / w, 0.5 / h); pr.uTh.value = p.bloomTh;
    this.pass(this.pre, this.down1[0]);
    for (let i = 1; i < this.levels; i++) {
      const src = this.down1[i - 1];
      this.down.uniforms.tC.value = src.texture; this.down.uniforms.uTexel.value.set(1 / src.width, 1 / src.height);
      this.pass(this.down, this.down1[i]);
    }
    let low = this.down1[this.levels - 1];
    for (let i = this.levels - 2; i >= 0; i--) {
      const u = this.up.uniforms;
      u.tC.value = this.down1[i].texture; u.tLow.value = low.texture; u.uTexel.value.set(1 / low.width, 1 / low.height); u.uW.value = 1.0;
      this.pass(this.up, this.up1[i]); low = this.up1[i];
    }
    const f = this.fin.uniforms;
    f.tC.value = this.b.texture; f.tB.value = low.texture; f.uRes.value.set(w, h);
    f.uExp.value = p.exposure; f.uBloom.value = p.bloom; f.uWhite.value = p.white; f.uT.value = p.t; f.uTint.value.copy(p.tint);
    this.pass(this.fin, null);
  }
}
