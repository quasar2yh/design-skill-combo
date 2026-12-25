// Film/lens post chain: DOF (oval bokeh) -> depth-aware camera motion blur -> bloom + streaks -> god rays -> film pass.
import * as THREE from 'three';
import { Pass, U } from './core.js';
import { cloudFrag } from './world.js';
import { SOFT } from './fx.js';

const RT = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, o));

const DEPTH = /* glsl */`
uniform sampler2D tDepth; uniform vec2 uNF;
float linZ(float d){ float z = d*2.0-1.0; return 2.0*uNF.x*uNF.y/(uNF.y + uNF.x - z*(uNF.y-uNF.x)); }
`;

export class Post {
  constructor(renderer) {
    this.r = renderer;
    this.scene = null;
    this.prevVP = new THREE.Matrix4(); this.hasPrev = false;
    this.dtS = 1 / 60;

    this.cloud = new Pass(cloudFrag(), Object.assign({ tScene: { value: null }, tDepth: { value: null }, uInvVP: { value: new THREE.Matrix4() } }, U));
    this.dof = new Pass(/* glsl */`
      precision highp float;
      uniform sampler2D tColor; uniform vec2 uRes; uniform vec3 uDof; uniform float uEdge;
      ${DEPTH}
      in vec2 vUv; out vec4 o;
      float edgeCoc(vec2 uv){ vec2 p = uv*2.0-1.0; return uEdge*smoothstep(0.28, 1.22, p.x*p.x + p.y*p.y*0.26); }
      float coc(float z, vec2 uv){ return min(uDof.x*abs(1.0/z - 1.0/uDof.y) + edgeCoc(uv), uDof.z); }
      void main(){
        float z0 = linZ(textureLod(tDepth, vUv, 0.0).r);
        float c0 = coc(z0, vUv);
        vec4 cen = textureLod(tColor, vUv, 0.0);
        if (c0 < 0.6){ o = vec4(cen.rgb, 1.0); return; }
        vec3 acc = vec3(0.0); float ws = 0.0;
        float ga = 2.39996;
        for (int i = 0; i < 48; i++){
          float fi = float(i) + 0.5;
          float rr = sqrt(fi/48.0);
          float a = fi*ga;
          vec2 off = vec2(cos(a)*0.62, sin(a))*rr*c0/uRes;
          vec2 uv = vUv + off;
          float zs = linZ(textureLod(tDepth, uv, 0.0).r);
          float cs = coc(zs, uv);
          if (zs > z0) cs = min(cs, c0*2.0);
          float w = smoothstep(rr*c0 - 1.5, rr*c0 + 0.5, cs);
          vec3 c = textureLod(tColor, uv, 0.0).rgb;
          float l = dot(c, vec3(0.2126,0.7152,0.0722));
          w *= 1.0 + 0.25*smoothstep(1.0, 6.0, l); // bright bokeh
          acc += c*w; ws += w;
        }
        o = vec4(ws > 0.0 ? acc/ws : cen.rgb, 1.0);
      }`, { tColor: { value: null }, tDepth: { value: null }, uNF: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2() }, uDof: { value: new THREE.Vector3(30, 100, 11) }, uEdge: { value: 6 } });

    this.mb = new Pass(/* glsl */`
      precision highp float;
      uniform sampler2D tColor; uniform mat4 uInvVP; uniform mat4 uPrevVP; uniform float uShutter; uniform vec2 uRes;
      ${DEPTH}
      in vec2 vUv; out vec4 o;
      float h12(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        float d = textureLod(tDepth, vUv, 0.0).r;
        vec4 wp = uInvVP*vec4(vUv*2.0-1.0, min(d, 0.99999)*2.0-1.0, 1.0); wp /= wp.w;
        vec4 pp = uPrevVP*wp; vec2 puv = pp.xy/pp.w*0.5+0.5;
        vec2 vel = (vUv - puv)*uShutter;
        float lp = length(vel*uRes);
        vec3 cen = textureLod(tColor, vUv, 0.0).rgb;
        if (lp < 0.5){ o = vec4(cen, 1.0); return; }
        vel *= min(1.0, 60.0/lp);
        float zc = linZ(d);
        float j = h12(gl_FragCoord.xy);
        vec3 acc = vec3(0.0); float ws = 0.0;
        for (int i = 0; i < 14; i++){
          vec2 uv2 = vUv + vel*((float(i) + j)/14.0 - 0.5);
          float w = step(zc*0.93, linZ(textureLod(tDepth, uv2, 0.0).r));
          acc += textureLod(tColor, uv2, 0.0).rgb*w; ws += w;
        }
        o = vec4(ws > 0.5 ? acc/ws : cen, 1.0);
      }`, { tColor: { value: null }, tDepth: { value: null }, uNF: { value: new THREE.Vector2() }, uInvVP: { value: new THREE.Matrix4() }, uPrevVP: { value: new THREE.Matrix4() }, uShutter: { value: 0 }, uRes: { value: new THREE.Vector2() } });

    this.bright = new Pass(/* glsl */`
      precision highp float; uniform sampler2D tColor; uniform vec2 uTexel; uniform float uTh; in vec2 vUv; out vec4 o;
      vec3 s(vec2 uv){ vec3 c = textureLod(tColor, uv, 0.0).rgb; float l = max(max(c.r,c.g),c.b); return c*smoothstep(uTh, uTh*2.2, l)/(1.0 + l*0.04); }
      void main(){ vec2 t = uTexel; vec3 c = s(vUv)*0.5 + (s(vUv+vec2(t.x,t.y)) + s(vUv+vec2(-t.x,t.y)) + s(vUv+vec2(t.x,-t.y)) + s(vUv-t))*0.125; o = vec4(c,1.0); }`,
      { tColor: { value: null }, uTexel: { value: new THREE.Vector2() }, uTh: { value: 1.0 } });
    this.down = new Pass(/* glsl */`
      precision highp float; uniform sampler2D tColor; uniform vec2 uTexel; in vec2 vUv; out vec4 o;
      void main(){ vec2 t = uTexel;
        vec3 c = textureLod(tColor, vUv, 0.0).rgb*0.125*4.0*0.25
          + (textureLod(tColor, vUv+vec2(-t.x,-t.y), 0.0).rgb + textureLod(tColor, vUv+vec2(t.x,-t.y), 0.0).rgb + textureLod(tColor, vUv+vec2(-t.x,t.y), 0.0).rgb + textureLod(tColor, vUv+vec2(t.x,t.y), 0.0).rgb)*0.125
          + (textureLod(tColor, vUv+vec2(-2.0*t.x,0), 0.0).rgb + textureLod(tColor, vUv+vec2(2.0*t.x,0), 0.0).rgb + textureLod(tColor, vUv+vec2(0,-2.0*t.y), 0.0).rgb + textureLod(tColor, vUv+vec2(0,2.0*t.y), 0.0).rgb)*0.0625
          + (textureLod(tColor, vUv+vec2(-2.0*t.x,-2.0*t.y), 0.0).rgb + textureLod(tColor, vUv+vec2(2.0*t.x,-2.0*t.y), 0.0).rgb + textureLod(tColor, vUv+vec2(-2.0*t.x,2.0*t.y), 0.0).rgb + textureLod(tColor, vUv+vec2(2.0*t.x,2.0*t.y), 0.0).rgb)*0.03125;
        o = vec4(c, 1.0); }`, { tColor: { value: null }, uTexel: { value: new THREE.Vector2() } });
    this.up = new Pass(/* glsl */`
      precision highp float; uniform sampler2D tColor; uniform sampler2D tLow; uniform vec2 uTexel; uniform float uW; in vec2 vUv; out vec4 o;
      void main(){ vec2 t = uTexel;
        vec3 b = textureLod(tLow, vUv, 0.0).rgb*4.0 + (textureLod(tLow, vUv+vec2(t.x,0), 0.0).rgb + textureLod(tLow, vUv-vec2(t.x,0), 0.0).rgb + textureLod(tLow, vUv+vec2(0,t.y), 0.0).rgb + textureLod(tLow, vUv-vec2(0,t.y), 0.0).rgb)*2.0
          + textureLod(tLow, vUv+t, 0.0).rgb + textureLod(tLow, vUv-t, 0.0).rgb + textureLod(tLow, vUv+vec2(t.x,-t.y), 0.0).rgb + textureLod(tLow, vUv+vec2(-t.x,t.y), 0.0).rgb;
        o = vec4(textureLod(tColor, vUv, 0.0).rgb + b/16.0*uW, 1.0); }`, { tColor: { value: null }, tLow: { value: null }, uTexel: { value: new THREE.Vector2() }, uW: { value: 1 } });
    this.streak = new Pass(/* glsl */`
      precision highp float; uniform sampler2D tColor; uniform vec2 uTexel; uniform float uStep; uniform float uTh; in vec2 vUv; out vec4 o;
      void main(){ vec3 a = vec3(0.0); float ws = 0.0;
        for (int i = -6; i <= 6; i++){ float fi = float(i); float w = exp(-fi*fi/18.0); vec3 c = textureLod(tColor, vUv + vec2(fi*uStep*uTexel.x, 0.0), 0.0).rgb;
          if (uTh > 0.0){ float l = max(max(c.r,c.g),c.b); c *= smoothstep(uTh, uTh*3.0, l); }
          a += c*w; ws += w; }
        o = vec4(a/ws, 1.0); }`, { tColor: { value: null }, uTexel: { value: new THREE.Vector2() }, uStep: { value: 1 }, uTh: { value: 0 } });
    this.rays = new Pass(/* glsl */`
      precision highp float; uniform sampler2D tColor; uniform vec2 uSun; uniform float uTh; uniform vec2 uAsp;
      ${DEPTH}
      in vec2 vUv; out vec4 o;
      float h12(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      uniform mat4 uInvVP; uniform vec3 uCam;
      vec3 src(vec2 uv){ float d = textureLod(tDepth, uv, 0.0).r; float sky = step(0.99999, d);
        vec4 wp = uInvVP*vec4(uv*2.0-1.0, 1.0, 1.0); vec3 dir = normalize(wp.xyz/wp.w - uCam); sky *= smoothstep(-0.004, 0.006, dir.y);
        vec3 c = textureLod(tColor, uv, 0.0).rgb; float l = dot(c, vec3(0.3,0.5,0.2));
        vec2 dd = (uv - uSun)*uAsp;
        return c*smoothstep(uTh, uTh*2.5, l)*min(sky,1.0)*exp(-dot(dd,dd)*2.5); }
      void main(){
        vec2 dir = (uSun - vUv); float j = h12(gl_FragCoord.xy);
        vec3 acc = vec3(0.0); float decay = 1.0;
        vec2 st = dir/40.0*0.9;
        vec2 uv = vUv + st*j;
        for (int i = 0; i < 40; i++){ acc += src(uv)*decay; decay *= 0.955; uv += st; }
        o = vec4(acc/40.0*3.0, 1.0);
      }`, { tColor: { value: null }, tDepth: { value: null }, uNF: { value: new THREE.Vector2() }, uSun: { value: new THREE.Vector2(0.5, 0.5) }, uInvVP: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uTh: { value: 1.0 }, uAsp: { value: new THREE.Vector2(1.78, 1) } });

    this.final = new Pass(/* glsl */`
      precision highp float;
      uniform sampler2D tColor; uniform sampler2D tBloom; uniform sampler2D tStreak; uniform sampler2D tRays;
      uniform vec2 uRes; uniform float uExposure; uniform float uTime; uniform float uFade; uniform vec3 uTint;
      uniform float uBloom; uniform float uStreakK; uniform float uRaysK; uniform float uVig; uniform float uPunch;
      uniform sampler2D tDepth;
      float uRayMask(vec2 uv){ return 0.3 + 0.7*step(0.99999, textureLod(tDepth, uv, 0.0).r); }
      in vec2 vUv; out vec4 o;
      vec3 hable(vec3 x){ const float A=0.15,B=0.50,C=0.10,D=0.20,E=0.02,F=0.30; return ((x*(A*x+C*B)+D*E)/(x*(A*x+B)+D*F))-E/F; }
      float h(float n, float s){ return fract(sin(n*12.9898 + s*78.233)*43758.5453); }
      float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        float a = h(dot(i, vec2(1.0,57.0)), 1.0), b = h(dot(i+vec2(1,0), vec2(1.0,57.0)), 1.0), c = h(dot(i+vec2(0,1), vec2(1.0,57.0)), 1.0), d = h(dot(i+vec2(1,1), vec2(1.0,57.0)), 1.0);
        return mix(mix(a,b,f.x), mix(c,d,f.x), f.y); }
      void main(){
        vec2 p = vUv*2.0-1.0;
        float r2 = p.x*p.x + p.y*p.y*0.26*2.0;
        vec2 uv = 0.5 + 0.5*p*(1.0 - 0.035*r2);
        vec2 ca = (uv-0.5)*0.0030*r2;
        vec3 col;
        col.r = textureLod(tColor, uv + ca, 0.0).r; col.g = textureLod(tColor, uv, 0.0).g; col.b = textureLod(tColor, uv - ca, 0.0).b;
        vec3 bl = textureLod(tBloom, uv, 0.0).rgb;
        col += bl*uBloom;
        col += vec3(1.0,0.33,0.12)*max(bl - 1.0, 0.0)*0.085;   // halation
        col += textureLod(tStreak, uv, 0.0).rgb*vec3(0.85,0.75,1.0)*uStreakK;
        col += textureLod(tRays, uv, 0.0).rgb*vec3(1.0,0.86,0.68)*uRaysK*uRayMask(uv);
        col *= uExposure;
        float lum = dot(col, vec3(0.2126,0.7152,0.0722));
        col = mix(col, vec3(lum), smoothstep(2.0, 12.0, lum)*0.45);   // highlight desaturation
        col = hable(col*1.9)/hable(vec3(11.2));
        float l = dot(col, vec3(0.2126,0.7152,0.0722));
        col *= mix(vec3(0.98,1.0,1.03), vec3(1.045,1.0,0.91), smoothstep(0.12,0.70,l));
        col  = mix(col, col*vec3(0.90,0.985,1.10), (1.0-smoothstep(0.0,0.38,l))*0.65);
        col  = col*(1.0-0.012) + vec3(0.009,0.010,0.012);
        col  = pow(max(col,0.0), vec3(0.97));
        col  = mix(col, col*col*(3.0-2.0*col), 0.45);
        col  = max(mix(vec3(dot(col, vec3(0.2126,0.7152,0.0722))), col, 1.12), 0.0);
        col *= uTint;
        if (uPunch > 0.0){ // hazy into-the-sun frames: deeper shadows, firmer contrast, a little more colour
          float lp = dot(col, vec3(0.2126,0.7152,0.0722));
          col = mix(col, col*col*(3.0-2.0*col), 0.45*uPunch);
          col *= mix(1.0 - 0.18*uPunch, 1.0, smoothstep(0.0, 0.5, lp));
          col = max(mix(vec3(dot(col, vec3(0.2126,0.7152,0.0722))), col, 1.0 + 0.12*uPunch), 0.0);
        }
        float vig = 1.0 - uVig*smoothstep(0.35, 1.45, length(p*vec2(1.0, 0.82)));
        col *= vig;
        col = pow(max(col, 0.0), vec3(1.0/2.2));
        // film grain, 24 fps cadence, frame-relative size
        float f24 = floor(uTime*24.0);
        vec2 gp = gl_FragCoord.xy*(1080.0/uRes.y)/1.35 + vec2(h(f24,2.3), h(f24,7.9))*977.0;
        float a = gn(gp) + gn(gp*1.93+17.0)*0.62 + gn(gp*3.71+51.0)*0.38;
        float g = (a - 1.0)*1.35;
        float lc = clamp(dot(col, vec3(0.3333)), 0.0, 1.0);
        col += vec3(g)*0.045*mix(0.35, 1.0, 4.0*lc*(1.0-lc));
        col *= uFade;
        o = vec4(col, 1.0);
      }`, {
      tColor: { value: null }, tDepth: { value: null }, tBloom: { value: null }, tStreak: { value: null }, tRays: { value: null }, uRes: { value: new THREE.Vector2() }, uExposure: { value: 1 },
      uTime: { value: 0 }, uFade: { value: 1 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uBloom: { value: 0.06 }, uPunch: { value: 0 }, uStreakK: { value: 0.085 }, uRaysK: { value: 1.0 }, uVig: { value: 0.2 },
    });
  }

  setSize(w, h) {
    this.w = w; this.h = h;
    for (const k of ['sceneRT', 'c', 'a', 'b', 'bloomRTs', 'streakA', 'streakB', 'raysRT']) { const t = this[k]; if (Array.isArray(t)) t.forEach(x => x.dispose()); else if (t) t.dispose(); }
    this.sceneRT = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.sceneRT.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.a = RT(w, h); this.b = RT(w, h); this.c = RT(w, h);
    this.bloomRTs = [];
    let bw = w >> 1, bh = h >> 1;
    for (let i = 0; i < 6; i++) { this.bloomRTs.push(RT(Math.max(bw, 2), Math.max(bh, 2))); bw >>= 1; bh >>= 1; }
    this.bloomUp = this.bloomRTs.map(t => RT(t.width, t.height));
    this.streakA = RT(w >> 2, h >> 3); this.streakB = RT(w >> 2, h >> 3);
    this.raysRT = RT(w >> 2, h >> 2);
  }

  render(scene, cam, opt) {
    const r = this.r, w = this.w, h = this.h;
    r.setRenderTarget(this.sceneRT); r.clear(); r.render(scene, cam);
    const depth = this.sceneRT.depthTexture;
    const nf = new THREE.Vector2(cam.near, cam.far);
    const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    // sea of clouds, marched against the scene depth
    this.cloud.u.tScene.value = this.sceneRT.texture; this.cloud.u.tDepth.value = depth; this.cloud.u.uInvVP.value.copy(vp).invert();
    this.cloud.render(r, this.c);
    if (opt.fxScene) { // particles after the clouds, soft-tested against the scene depth
      SOFT.tDepth.value = depth; SOFT.uNF.value.copy(nf); SOFT.uRes.value.set(w, h);
      r.setRenderTarget(this.c); r.render(opt.fxScene, cam);
    }
    // DOF
    let src = this.c.texture;
    if (opt.dof) {
      Object.assign(this.dof.u, {}); this.dof.u.tColor.value = src; this.dof.u.tDepth.value = depth; this.dof.u.uNF.value.copy(nf);
      this.dof.u.uRes.value.set(w, h); this.dof.u.uDof.value.set(opt.dof[0] * h / 822, opt.dof[1], opt.dof[2] * h / 822); this.dof.u.uEdge.value = (opt.edge ?? 6) * h / 822;
      this.dof.render(r, this.a); src = this.a.texture;
    }
    // motion blur
    this.dtS += (Math.min(opt.dt, 0.1) - this.dtS) * 0.06;
    if (this.hasPrev && !opt.cut && opt.mb > 0) {
      const u = this.mb.u; u.tColor.value = src; u.tDepth.value = depth; u.uNF.value.copy(nf);
      u.uInvVP.value.copy(vp).invert(); u.uPrevVP.value.copy(this.prevVP);
      u.uShutter.value = Math.min(8, (1 / 48) / Math.max(this.dtS, 1e-3) * opt.mb); u.uRes.value.set(w, h);
      const dst = src === this.a.texture ? this.b : this.a;
      this.mb.render(r, dst); src = dst.texture;
    }
    this.prevVP.copy(vp); this.hasPrev = true;
    // bloom
    const B = this.bloomRTs;
    this.bright.u.tColor.value = src; this.bright.u.uTexel.value.set(1 / w, 1 / h); this.bright.u.uTh.value = opt.bloomTh ?? 1.2;
    this.bright.render(r, B[0]);
    for (let i = 1; i < B.length; i++) { this.down.u.tColor.value = B[i - 1].texture; this.down.u.uTexel.value.set(1 / B[i - 1].width, 1 / B[i - 1].height); this.down.render(r, B[i]); }
    let low = B[B.length - 1];
    for (let i = B.length - 2; i >= 0; i--) {
      this.up.u.tColor.value = B[i].texture; this.up.u.tLow.value = low.texture; this.up.u.uTexel.value.set(1 / low.width, 1 / low.height); this.up.u.uW.value = 1.0;
      this.up.render(r, this.bloomUp[i]); low = this.bloomUp[i];
    }
    // anamorphic streak from the bright source
    this.streak.u.tColor.value = B[1].texture; this.streak.u.uTexel.value.set(1 / this.streakA.width, 1 / this.streakA.height); this.streak.u.uStep.value = 1; this.streak.u.uTh.value = 2.2;
    this.streak.render(r, this.streakA);
    let sa = this.streakA, sb = this.streakB;
    for (const st of [3, 9, 27]) { this.streak.u.tColor.value = sa.texture; this.streak.u.uStep.value = st; this.streak.u.uTh.value = 0; this.streak.render(r, sb); [sa, sb] = [sb, sa]; }
    // god rays
    const sunP = opt.sunScreen;
    let raysOn = 0;
    if (sunP && sunP.z < 1 && Math.abs(sunP.x) < 1.8 && Math.abs(sunP.y) < 1.8) {
      raysOn = 1;
      const u = this.rays.u; u.tColor.value = src; u.tDepth.value = depth; u.uNF.value.copy(nf); u.uSun.value.set(sunP.x * 0.5 + 0.5, sunP.y * 0.5 + 0.5); u.uInvVP.value.copy(vp).invert(); u.uCam.value.copy(cam.position); u.uTh.value = opt.shth ?? 1.4; u.uAsp.value.set(w / h, 1);
      this.rays.render(r, this.raysRT);
    } else { r.setRenderTarget(this.raysRT); r.clear(); }
    // film
    const f = this.final.u;
    f.tColor.value = src; f.tDepth.value = depth; f.tBloom.value = low.texture; f.tStreak.value = sa.texture; f.tRays.value = this.raysRT.texture;
    f.uRes.value.set(w, h); f.uExposure.value = opt.exposure; f.uTime.value = opt.time; f.uFade.value = opt.fade; f.uTint.value.set(...(opt.tint || [1, 1, 1]));
    f.uBloom.value = opt.bloom ?? 0.08; f.uPunch.value = opt.punch || 0; f.uStreakK.value = opt.streak ?? 0.085; f.uRaysK.value = (opt.shaft ?? 1) * raysOn; f.uVig.value = opt.vig ?? 0.2;
    this.final.render(r, null);
  }
}
