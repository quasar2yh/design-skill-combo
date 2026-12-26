// Film/lens post chain: MSAA HDR scene -> shadowed volumetric in-scattering (1/2 res) -> composite + camera
// motion blur (depth-aware reprojection) -> DOF (oval bokeh) -> bloom -> film pass (distortion, CA, halation,
// Hable, grade, vignette, grain, fade).
import * as THREE from 'three';
import { U, GLSL_COMMON } from './shared.js';

const VS = `varying vec2 vUv; varying vec3 vWPos; varying vec3 vWNrm;
void main(){ vUv = position.xy*0.5 + 0.5; vWPos = vec3(0.0); vWNrm = vec3(0.0); gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const LINZ = `uniform float uNear, uFar;
float linZ(float d){ float z = d*2.0 - 1.0; return 2.0*uNear*uFar/(uFar + uNear - z*(uFar - uNear)); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(0.06711056, 0.00583715)))); }`;

function mat(fs, uniforms, extra = {}) {
  return new THREE.ShaderMaterial(Object.assign({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false }, extra));
}
const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, o));

export class Post {
  constructor(renderer) {
    this.r = renderer;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.quad = new THREE.Mesh(geo);
    this.quad.frustumCulled = false;
    this.qs = new THREE.Scene(); this.qs.add(this.quad);
    this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.common = { uNear: { value: 0.08 }, uFar: { value: 400 }, uRes: { value: new THREE.Vector2(1, 1) } };
    const C = this.common;

    // --- volumetric in-scattering
    this.mVol = mat(GLSL_COMMON + LINZ + `
      uniform sampler2D tDepth; uniform mat4 uInvVP; uniform vec3 uCam; uniform float uMist, uDust, uVolK;
      varying vec2 vUv;
      void main(){
        float d = texture(tDepth, vUv).r;
        vec4 w = uInvVP*vec4(vUv*2.0 - 1.0, d*2.0 - 1.0, 1.0); w.xyz /= w.w;
        vec3 rd = w.xyz - uCam; float L = length(rd); rd /= L; L = min(L, 110.0);
        float jit = ign(gl_FragCoord.xy);
        float cv = dot(rd, uSunDir);
        float g = 0.62, hg = (1.0 - g*g)/(12.566*pow(1.0 + g*g - 2.0*g*cv, 1.5));
        float ph = mix(hg, 0.0796, 0.25);
        float acc = 0.0, tr = 1.0;
        const int N = 44;
        for (int i = 0; i < N; i++){
          float u = (float(i) + jit)/float(N);
          float t = L*u*u, dt = L*2.0*u/float(N);
          vec3 p = uCam + rd*t;
          bool ins = inBox(p, uCMin, uCMax, 0.05) || inBox(p, uRMin, uRMax, 0.05);
          float n = vnoise(p*vec3(1.1, 0.6, 1.1) + vec3(0.0, -uT*0.12, uT*0.05));
          float dens = ins ? uDust*(0.35 + 1.3*n*n) : uMist*exp(-max(p.y, 0.0)/14.0)*(0.45 + 1.1*n);
          float vis = sunVis(p);
          acc += tr*dens*vis*dt;
          tr *= exp(-dens*dt*0.35);
        }
        gl_FragColor = vec4(uSunCol*uSunI*ph*uVolK*acc, 1.0);
      }`, Object.assign({}, U, C, { tDepth: { value: null }, uInvVP: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uMist: { value: 0.017 }, uDust: { value: 0.32 }, uVolK: { value: 1 } }));

    this.mBlur = mat(LINZ + `
      uniform sampler2D tSrc, tDepth; uniform vec2 uDir; varying vec2 vUv;
      void main(){
        float zc = linZ(texture(tDepth, vUv).r);
        vec3 acc = vec3(0.0); float ws = 0.0;
        for (int i = -4; i <= 4; i++){
          vec2 uv = vUv + uDir*float(i);
          float zs = linZ(texture(tDepth, uv).r);
          float w = exp(-float(i*i)/8.0)*exp(-abs(zs - zc)/(0.08*zc + 0.05));
          acc += texture(tSrc, uv).rgb*w; ws += w;
        }
        gl_FragColor = vec4(acc/ws, 1.0);
      }`, Object.assign({}, C, { tSrc: { value: null }, tDepth: { value: null }, uDir: { value: new THREE.Vector2() } }));

    // --- composite + camera motion blur
    this.mComp = mat(LINZ + `
      uniform sampler2D tColor, tVol, tDepth; uniform mat4 uInvVP, uPrevVP; uniform vec2 uRes; uniform float uMB;
      varying vec2 vUv;
      vec3 fetch(vec2 uv){ return texture(tColor, uv).rgb + texture(tVol, uv).rgb; }
      void main(){
        float d = texture(tDepth, vUv).r;
        vec4 w = uInvVP*vec4(vUv*2.0 - 1.0, d*2.0 - 1.0, 1.0); w /= w.w;
        vec4 pc = uPrevVP*w; vec2 puv = pc.xy/pc.w*0.5 + 0.5;
        vec2 vel = (vUv - puv)*uMB;
        float lp = length(vel*uRes);
        if (lp > 64.0) { vel *= 64.0/lp; lp = 64.0; }
        vec3 c0 = fetch(vUv);
        if (lp < 0.6) { gl_FragColor = vec4(c0, 1.0); return; }
        float zc = linZ(d), jit = ign(gl_FragCoord.xy);
        vec3 acc = vec3(0.0); float ws = 0.0;
        for (int i = 0; i < 14; i++){
          vec2 uv2 = vUv + vel*((float(i) + jit)/14.0 - 0.5);
          float zs = linZ(texture(tDepth, uv2).r);
          float wt = step(zc*0.93, zs);
          acc += fetch(uv2)*wt; ws += wt;
        }
        gl_FragColor = vec4(ws > 0.5 ? acc/ws : c0, 1.0);
      }`, Object.assign({}, C, { tColor: { value: null }, tVol: { value: null }, tDepth: { value: null }, uInvVP: { value: new THREE.Matrix4() }, uPrevVP: { value: new THREE.Matrix4() }, uMB: { value: 1 } }));

    // --- depth of field
    this.mDof = mat(LINZ + `
      uniform sampler2D tColor, tDepth; uniform vec2 uRes; uniform vec3 uDof; uniform float uEdge;
      varying vec2 vUv;
      float cocAt(float z, vec2 uv){
        vec2 p = uv*2.0 - 1.0;
        float e = uEdge*smoothstep(0.28, 1.22, p.x*p.x + p.y*p.y*0.26);
        return min(uDof.x*abs(1.0/z - 1.0/uDof.y) + e, uDof.z)*uRes.y/1080.0;
      }
      void main(){
        float z0 = linZ(texture(tDepth, vUv).r);
        float c0 = cocAt(z0, vUv);
        float R = uDof.z*uRes.y/1080.0;
        vec3 acc = texture(tColor, vUv).rgb; float ws = 1.0;
        float rot = ign(gl_FragCoord.xy)*6.2832;
        const int N = 52;
        for (int i = 0; i < N; i++){
          float fi = float(i) + 0.5;
          float r = R*sqrt(fi/float(N));
          float a = fi*2.39996 + rot;
          vec2 o = vec2(cos(a)*0.72, sin(a))*r;
          vec2 uv = vUv + o/uRes;
          float zs = linZ(texture(tDepth, uv).r);
          float cs = cocAt(zs, uv);
          if (zs > z0) cs = min(cs, c0*2.0);
          float w = smoothstep(r - 1.5, r + 0.5, cs);
          acc += texture(tColor, uv).rgb*w; ws += w;
        }
        gl_FragColor = vec4(acc/ws, 1.0);
      }`, Object.assign({}, C, { tColor: { value: null }, tDepth: { value: null }, uDof: { value: new THREE.Vector3(30, 10, 12) }, uEdge: { value: 6.0 } }));

    // --- bloom
    this.mBright = mat(`
      uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uTh; varying vec2 vUv;
      vec3 k(vec3 c){ float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); return c/(1.0 + l*0.25); }
      void main(){
        vec3 a = texture(tSrc, vUv + uTexel*vec2(-1,-1)).rgb, b = texture(tSrc, vUv + uTexel*vec2(1,-1)).rgb;
        vec3 c = texture(tSrc, vUv + uTexel*vec2(-1,1)).rgb, d = texture(tSrc, vUv + uTexel*vec2(1,1)).rgb;
        vec3 m = (k(a) + k(b) + k(c) + k(d))*0.25;
        float l = dot(m, vec3(0.2126, 0.7152, 0.0722));
        float s = max(l - uTh, 0.0); s = s*s/(s + 0.5);
        gl_FragColor = vec4(m*s/max(l, 1e-4), 1.0);
      }`, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uTh: { value: 0.9 } });
    this.mDown = mat(`
      uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
      void main(){
        vec3 c = texture(tSrc, vUv).rgb*0.5;
        c += (texture(tSrc, vUv + uTexel*vec2(-1,-1)).rgb + texture(tSrc, vUv + uTexel*vec2(1,-1)).rgb
            + texture(tSrc, vUv + uTexel*vec2(-1,1)).rgb + texture(tSrc, vUv + uTexel*vec2(1,1)).rgb)*0.125;
        gl_FragColor = vec4(c, 1.0);
      }`, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });
    this.mUp = mat(`
      uniform sampler2D tSrc, tAdd; uniform vec2 uTexel; uniform float uW; varying vec2 vUv;
      void main(){
        vec3 c = vec3(0.0);
        c += texture(tSrc, vUv + uTexel*vec2(-1,-1)).rgb + texture(tSrc, vUv + uTexel*vec2(1,-1)).rgb;
        c += texture(tSrc, vUv + uTexel*vec2(-1,1)).rgb + texture(tSrc, vUv + uTexel*vec2(1,1)).rgb;
        c += 2.0*(texture(tSrc, vUv + uTexel*vec2(0,-1)).rgb + texture(tSrc, vUv + uTexel*vec2(0,1)).rgb
            + texture(tSrc, vUv + uTexel*vec2(-1,0)).rgb + texture(tSrc, vUv + uTexel*vec2(1,0)).rgb);
        c += 4.0*texture(tSrc, vUv).rgb;
        gl_FragColor = vec4(c/16.0*uW + texture(tAdd, vUv).rgb, 1.0);
      }`, { tSrc: { value: null }, tAdd: { value: null }, uTexel: { value: new THREE.Vector2() }, uW: { value: 1 } });

    // --- film pass
    this.mFinal = mat(`
      uniform sampler2D tColor, tBloom; uniform vec2 uRes; uniform float uExposure, uBloom, uT, uFade, uWarm, uPunch, uGrain;
      varying vec2 vUv;
      vec3 hable(vec3 x){ const float A=0.15,B=0.50,C=0.10,D=0.20,E=0.02,F=0.30; return ((x*(A*x+C*B)+D*E)/(x*(A*x+B)+D*F))-E/F; }
      float h1(float n, float s){ return fract(sin(n*12.9898 + s*78.233)*43758.5453); }
      float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        float a = fract(sin(dot(i, vec2(127.1,311.7)))*43758.5453), b = fract(sin(dot(i+vec2(1,0), vec2(127.1,311.7)))*43758.5453);
        float c = fract(sin(dot(i+vec2(0,1), vec2(127.1,311.7)))*43758.5453), d = fract(sin(dot(i+vec2(1,1), vec2(127.1,311.7)))*43758.5453);
        return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
      vec3 srgb(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
      void main(){
        vec2 p = vUv*2.0 - 1.0;
        float asp = uRes.x/uRes.y;
        float r2 = p.x*p.x + p.y*p.y*0.26;
        vec2 uvD = 0.5 + 0.5*p*(1.0 + 0.06*r2)/(1.0 + 0.06*1.1);
        vec2 ca = (uvD - 0.5)*0.0032*r2*2.0;
        vec3 col;
        col.r = texture(tColor, uvD + ca).r;
        col.g = texture(tColor, uvD).g;
        col.b = texture(tColor, uvD - ca).b;
        vec3 bl = texture(tBloom, uvD).rgb;
        float bll = dot(bl, vec3(0.2126, 0.7152, 0.0722));
        col += bl*uBloom;
        col += vec3(1.0, 0.33, 0.12)*max(bll - 0.6, 0.0)*0.08;
        col *= uExposure;
        float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = mix(col, vec3(l), smoothstep(2.5, 9.0, l)*0.35);
        col = hable(col*1.9)/hable(vec3(11.2));
        l = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col *= mix(vec3(0.98, 1.0, 1.03), vec3(1.045, 1.0, 0.91), smoothstep(0.12, 0.70, l));
        col = mix(col, col*vec3(0.90, 0.985, 1.10), (1.0 - smoothstep(0.0, 0.38, l))*0.65);
        col *= mix(vec3(1.0), vec3(1.05, 0.99, 0.90), uWarm*smoothstep(0.05, 0.6, l));
        col = col*(1.0 - 0.012) + vec3(0.006, 0.007, 0.008);
        col = pow(max(col, 0.0), vec3(0.97));
        col = mix(col, col*col*(3.0 - 2.0*col), 0.45 + 0.25*uPunch);
        col *= mix(1.0 - 0.16*uPunch, 1.0, smoothstep(0.0, 0.42, dot(col, vec3(0.2126, 0.7152, 0.0722))));
        col = max(mix(vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), col, 1.10), 0.0);
        float v = 1.0 - 0.32*smoothstep(0.35, 1.45, length(p*vec2(1.0, 0.85)));
        col *= v;
        col *= uFade;
        col = srgb(col);
        // film grain: frame-scaled grains, fresh every 1/24 s, densest in the mids
        float f24 = floor(uT*24.0);
        vec2 gp = gl_FragCoord.xy*(1080.0/uRes.y)/1.35 + vec2(h1(f24, 2.3), h1(f24, 7.9))*977.0;
        float a = gn(gp) + gn(gp*1.93 + 17.0)*0.62 + gn(gp*3.71 + 51.0)*0.38;
        float g = (a - 1.0)*1.35;
        float lg = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col += vec3(g)*uGrain*mix(0.35, 1.0, 4.0*lg*(1.0 - lg));
        gl_FragColor = vec4(col, 1.0);
      }`, Object.assign({}, { uRes: C.uRes, tColor: { value: null }, tBloom: { value: null }, uExposure: { value: 1 }, uBloom: { value: 0.06 }, uT: { value: 0 }, uFade: { value: 1 }, uWarm: { value: 0 }, uPunch: { value: 0 }, uGrain: { value: 0.045 } }));
  }

  setSize(w, h) {
    this.w = w; this.h = h;
    this.common.uRes.value.set(w, h);
    const dispose = (t) => t && t.dispose();
    [this.rtScene, this.rtVolA, this.rtVolB, this.rtComp, this.rtDof].forEach(dispose);
    (this.bloomDown || []).forEach(dispose); (this.bloomUp || []).forEach(dispose);
    const dt = new THREE.DepthTexture(w, h);
    dt.type = THREE.UnsignedIntType;
    this.rtScene = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthBuffer: true, depthTexture: dt });
    const hw = Math.max(2, Math.floor(w / 2)), hh = Math.max(2, Math.floor(h / 2));
    this.rtVolA = rt(hw, hh); this.rtVolB = rt(hw, hh);
    this.rtComp = rt(w, h); this.rtDof = rt(w, h);
    this.bloomDown = []; this.bloomUp = [];
    let bw = hw, bh = hh;
    for (let i = 0; i < 6; i++) {
      this.bloomDown.push(rt(bw, bh)); this.bloomUp.push(rt(bw, bh));
      bw = Math.max(2, Math.floor(bw / 2)); bh = Math.max(2, Math.floor(bh / 2));
    }
  }

  pass(m, target) {
    this.quad.material = m;
    this.r.setRenderTarget(target);
    this.r.render(this.qs, this.qc);
  }

  render(scene, cam, prm) {
    const r = this.r;
    const C = this.common;
    C.uNear.value = cam.near; C.uFar.value = cam.far;
    r.setRenderTarget(this.rtScene);
    r.render(scene, cam);
    const depth = this.rtScene.depthTexture;
    const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const inv = vp.clone().invert();

    // volumetric
    const v = this.mVol.uniforms;
    v.tDepth.value = depth; v.uInvVP.value.copy(inv); v.uCam.value.copy(cam.position);
    v.uVolK.value = prm.vol;
    this.pass(this.mVol, this.rtVolA);
    const b = this.mBlur.uniforms;
    b.tDepth.value = depth;
    b.tSrc.value = this.rtVolA.texture; b.uDir.value.set(1.5 / this.rtVolA.width, 0); this.pass(this.mBlur, this.rtVolB);
    b.tSrc.value = this.rtVolB.texture; b.uDir.value.set(0, 1.5 / this.rtVolA.height); this.pass(this.mBlur, this.rtVolA);

    // composite + motion blur
    const c = this.mComp.uniforms;
    c.tColor.value = this.rtScene.texture; c.tVol.value = this.rtVolA.texture; c.tDepth.value = depth;
    c.uInvVP.value.copy(inv); c.uPrevVP.value.copy(prm.prevVP); c.uMB.value = prm.mb;
    this.pass(this.mComp, this.rtComp);

    // DOF
    const d = this.mDof.uniforms;
    d.tColor.value = this.rtComp.texture; d.tDepth.value = depth;
    d.uDof.value.set(prm.K, prm.focus, prm.maxPx);
    this.pass(this.mDof, this.rtDof);

    // bloom
    const br = this.mBright.uniforms;
    br.tSrc.value = this.rtDof.texture; br.uTexel.value.set(0.5 / this.w, 0.5 / this.h); br.uTh.value = prm.bloomTh;
    this.pass(this.mBright, this.bloomDown[0]);
    for (let i = 1; i < this.bloomDown.length; i++) {
      const s = this.bloomDown[i - 1];
      this.mDown.uniforms.tSrc.value = s.texture; this.mDown.uniforms.uTexel.value.set(1 / s.width, 1 / s.height);
      this.pass(this.mDown, this.bloomDown[i]);
    }
    let src = this.bloomDown[this.bloomDown.length - 1];
    for (let i = this.bloomDown.length - 2; i >= 0; i--) {
      const u = this.mUp.uniforms;
      u.tSrc.value = src.texture; u.tAdd.value = this.bloomDown[i].texture; u.uTexel.value.set(1 / src.width, 1 / src.height); u.uW.value = 1.0;
      this.pass(this.mUp, this.bloomUp[i]);
      src = this.bloomUp[i];
    }

    // film
    const f = this.mFinal.uniforms;
    f.tColor.value = this.rtDof.texture; f.tBloom.value = src.texture;
    f.uExposure.value = prm.exposure; f.uT.value = prm.T; f.uFade.value = prm.fade; f.uWarm.value = prm.warm; f.uPunch.value = prm.punch; f.uGrain.value = prm.grain; f.uBloom.value = prm.bloom;
    this.pass(this.mFinal, null);
    return vp;
  }
}
