import * as THREE from 'three';
import { NOISE } from './glsl.js';

// A tile of silver grain: white noise, softened a little, normalised.
function filmGrain(N = 512) {
  let s = 0x2f6e2b1; const rnd = () => { s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) | 0; let x = s; x = Math.imul(x ^ (x >>> 13), 3266489917); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  const a = Float32Array.from({ length: N * N }, () => rnd() + rnd() + rnd() - 1.5), b = new Uint8Array(N * N), at = (x, y) => a[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = at(x, y) + 0.5 * (at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1)) + 0.2 * (at(x - 1, y - 1) + at(x + 1, y - 1) + at(x - 1, y + 1) + at(x + 1, y + 1));
    b[y * N + x] = Math.max(0, Math.min(255, 127.5 + v * 0.44 * 106));
  }
  const t = new THREE.DataTexture(b, N, N, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

// Lens + film chain: scene (MSAA, HDR, alpha = 100/depth) -> depth of field -> bloom -> film pass.
export class Post {
  constructor(renderer, q) {
    this.r = renderer; this.q = q;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.tri = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
    this.tri.frustumCulled = false;
    this.scene = new THREE.Scene(); this.scene.add(this.tri);
    const rt = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false, ...o });
    this.rtScene = rt({ depthBuffer: true, samples: q.msaa });
    this.rtRefl = rt({ depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const mir = { wrapS: THREE.MirroredRepeatWrapping, wrapT: THREE.MirroredRepeatWrapping };
    this.rtHalf = rt({ ...mir, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.rtDof = rt(mir); this.rtSoft = rt(mir); this.rtLens = rt();
    this.levels = 6;
    this.down = Array.from({ length: this.levels }, () => rt()); this.up = Array.from({ length: this.levels - 1 }, () => rt());

    const V = `out vec2 vUv; void main(){ vUv = position.xy*0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
    const mk = (frag, uniforms, defines = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: V, fragmentShader: 'precision highp float; in vec2 vUv; out vec4 o;\n' + frag, uniforms, defines, depthTest: false, depthWrite: false });
    const t = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() }), n = (x = 0) => ({ value: x });

    // half res, keeps the signed circle of confusion (half-res pixels, + = nearer than focus)
    this.mHalf = mk(`uniform sampler2D tA; uniform vec2 uPx; uniform vec3 uLens;
      float coc(float iz){ return clamp(uLens.x*(iz*0.01 - uLens.y), -uLens.z, uLens.z); }
      void main(){
        vec4 s = vec4(0.0); float w = 0.0; float cn = -1e3, cf = 0.0;
        for (int i = 0; i < 4; i++) { vec4 c = texture(tA, vUv + (vec2(i & 1, i >> 1) - 0.5)*uPx*HALF); float k = 1.0/(1.0 + max(c.r, max(c.g, c.b))); s.rgb += c.rgb*k; w += k; float z = coc(c.a); cn = max(cn, z); cf += z*0.25; }
        o = vec4(s.rgb/w, cn > 0.5 ? cn : cf);
      }`, { tA: t(), uPx: v2(), uLens: { value: new THREE.Vector3() } }, { HALF: q.dof < 0.9 ? '1.0' : '0.0' });

    // golden-spiral gather. Nearer, blurred samples spill over; farther ones cannot cover a sharp edge.
    this.mDof = mk(`uniform sampler2D tA; uniform vec2 uPx; uniform float uMax;
      void main(){
        vec4 c0 = textureLod(tA, vUv, 0.0); float s0 = abs(c0.a), r = 0.6, tot = 1.0, near = 0.0, n = 1.0; vec3 acc = c0.rgb;
        float lod = max(log2(uMax*1.7725/sqrt(float(TAPS))) - 0.7, 0.0); // each tap covers the gap to the next one
        float rs = uMax*uMax/(2.0*float(TAPS)), a = (mod(gl_FragCoord.x, 3.0) + 3.0*mod(gl_FragCoord.y, 3.0) - 1.0)/9.0*2.39996323;
        for (int i = 0; i < TAPS; i++) {
          r = sqrt(2.0*rs*(float(i) + 0.5 + (mod(gl_FragCoord.x*2.0 + gl_FragCoord.y, 3.0) - 1.0)*0.3)); a += 2.39996323;
          vec2 d = vec2(cos(a)*0.94, sin(a))*r;
          vec4 s = textureLod(tA, vUv + d*uPx, lod);
          float cs = abs(s.a);
          if (s.a < c0.a) cs = min(cs, s0*2.0);
          float m = smoothstep(r - 0.75, r + 0.75, cs);
          acc += mix(acc/tot, s.rgb, m); tot += 1.0;
          near += m*step(0.5, s.a - c0.a);
        }
        float spill = uMax*0.5*clamp(near*3.0/float(TAPS), 0.0, 1.0); // blur of something nearer reaching this pixel
        o = vec4(acc/tot, c0.a > 0.0 ? max(c0.a, spill) : spill > s0 ? spill : c0.a);
      }`, { tA: t(), uPx: v2(), uMax: n(8) }, { TAPS: q.taps });

    this.mSoft = mk(`uniform sampler2D tA; uniform vec2 uPx;
      void main(){
        vec4 c0 = texture(tA, vUv), s = vec4(0.0); float w = 0.0, k = clamp(abs(c0.a)*0.5, 0.0, 1.0);
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec4 c = texture(tA, vUv + vec2(x, y)*uPx); float a = (x == 0 && y == 0) ? 1.0 : k*min(abs(c.a), 1.0); s += vec4(c.rgb, max(c.a, 0.0))*a; w += a; }
        o = s/w; // alpha: blur in front of the focus only
      }`, { tA: t(), uPx: v2() });

    // sharp picture and lens blur together; without MSAA the edges are smoothed here (FXAA on tone-mapped values)
    this.mLens = mk(`uniform sampler2D tA, tB; uniform vec3 uLens; uniform float uUp; uniform vec2 uPx;
      #if EDGE
      vec3 T(vec2 uv){ vec3 c = texture(tA, uv).rgb; return c/(1.0 + max(c.r, max(c.g, c.b))); }
      float L(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
      vec3 smoothed(vec3 c){ // what edge smoothing adds to this pixel
        float m = L(T(vUv)), a = L(T(vUv - uPx)), b = L(T(vUv + vec2(uPx.x, -uPx.y))), d = L(T(vUv + vec2(-uPx.x, uPx.y))), e = L(T(vUv + uPx));
        float lo = min(m, min(min(a, b), min(d, e))), hi = max(m, max(max(a, b), max(d, e)));
        if (hi - lo < 0.04) return vec3(0.0);
        vec2 dir = vec2(d + e - a - b, a + d - b - e);
        dir = clamp(dir/(min(abs(dir.x), abs(dir.y)) + max((a + b + d + e)*0.03, 0.008)), -6.0, 6.0)*uPx;
        vec3 x = 0.5*(T(vUv - dir/6.0) + T(vUv + dir/6.0)), y = 0.5*x + 0.25*(T(vUv - dir*0.5) + T(vUv + dir*0.5));
        float l = L(y); if (l < lo || l > hi) y = x;
        return y/max(1.0 - max(y.r, max(y.g, y.b)), 0.02) - c;
      }
      #else
      vec3 smoothed(vec3 c){ return vec3(0.0); }
      #endif
      float coc(float iz){ return uUp*clamp(uLens.x*(iz*0.01 - uLens.y), -uLens.z, uLens.z); } // full-size pixels, minus = behind the focus
      float blur(float c){ return smoothstep(0.7, 2.4, abs(c)); }
      void main(){
        vec4 a = texture(tA, vUv), b = texture(tB, vUv); vec3 far = a.rgb;
        float c = coc(a.a), lo = c, hi = c;
        for (int i = 0; i < 4; i++) { vec4 n = texture(tA, vUv + vec2(ivec2(i & 1, 1 - (i & 1))*(i < 2 ? 1 : -1))*uPx); float k = coc(n.a); if (k < lo) { lo = k; far = n.rgb; } hi = max(hi, k); }
        // a pixel shared by a sharp edge and the blurred distance: only the share of the distance is exchanged
        float e = smoothstep(1.5, 4.0, hi - lo)*(1.0 - blur(hi)), cover = (c - lo)/max(hi - lo, 1e-3);
        vec3 x = mix(mix(a.rgb, b.rgb, blur(c)), max(a.rgb + (b.rgb - far)*(1.0 - cover), b.rgb*(1.0 - cover)), e) + smoothed(a.rgb)*(1.0 - blur(hi));
        x = mix(x, b.rgb, blur(uUp*b.a)); // something nearer spills over
        o = vec4(any(isnan(x)) ? vec3(0.0) : max(x, 0.0), 1.0);
      }`, { tA: t(), tB: t(), uLens: { value: new THREE.Vector3() }, uUp: n(1 / q.dof), uPx: v2() }, { EDGE: q.msaa > 0 ? 0 : 1 });

    this.mDown = mk(`uniform sampler2D tA; uniform vec2 uPx; uniform float uFirst;
      vec3 f(vec2 d){ vec3 c = texture(tA, vUv + d*uPx).rgb; if (uFirst > 0.5) { float l = max(c.r, max(c.g, c.b)); c *= max(l - 0.55, 0.0)/(l + 1e-4); c /= 1.0 + 0.12*l; } return c; }
      void main(){
        vec3 c = f(vec2(0))*0.125;
        c += (f(vec2(-1, -1)) + f(vec2(1, -1)) + f(vec2(-1, 1)) + f(vec2(1, 1)))*0.125;
        c += (f(vec2(-2, 0)) + f(vec2(2, 0)) + f(vec2(0, -2)) + f(vec2(0, 2)))*0.0625;
        c += (f(vec2(-2, -2)) + f(vec2(2, -2)) + f(vec2(-2, 2)) + f(vec2(2, 2)))*0.03125;
        o = vec4(c, 1.0);
      }`, { tA: t(), uPx: v2(), uFirst: n() });
    this.mUp = mk(`uniform sampler2D tA, tB; uniform vec2 uPx; uniform float uK;
      void main(){
        vec3 c = texture(tA, vUv).rgb*4.0;
        c += (texture(tA, vUv + vec2(-1, 0)*uPx).rgb + texture(tA, vUv + vec2(1, 0)*uPx).rgb + texture(tA, vUv + vec2(0, -1)*uPx).rgb + texture(tA, vUv + vec2(0, 1)*uPx).rgb)*2.0;
        c += texture(tA, vUv + vec2(-1, -1)*uPx).rgb + texture(tA, vUv + vec2(1, -1)*uPx).rgb + texture(tA, vUv + vec2(-1, 1)*uPx).rgb + texture(tA, vUv + vec2(1, 1)*uPx).rgb;
        o = vec4(texture(tB, vUv).rgb + c/16.0*uK, 1.0);
      }`, { tA: t(), tB: t(), uPx: v2(), uK: n(1) });

    this.mFilm = mk(`uniform sampler2D tA, tB, tW; uniform sampler2D tN; uniform vec2 uRes, uSrc; uniform float uTime, uExp, uFade, uGrain, uBloom, uVig, uHal; ${NOISE}
      // Catmull-Rom (5 taps): keeps detail when the scene is rendered below the canvas size
      vec3 tap(vec2 uv){
        vec4 s;
        if (uSrc.x == uRes.x) s = vec4(texture(tA, uv).rgb, 1.0);
        else {
          vec2 p = uv*uSrc, c = floor(p - 0.5) + 0.5, f = p - c;
          vec2 w0 = f*(-0.5 + f*(1.0 - 0.5*f)), w1 = 1.0 + f*f*(-2.5 + 1.5*f), w2 = f*(0.5 + f*(2.0 - 1.5*f)), w3 = f*f*(-0.5 + 0.5*f), w12 = w1 + w2;
          vec2 a = (c - 1.0)/uSrc, b = (c + w2/w12)/uSrc, d = (c + 2.0)/uSrc;
          s = vec4(texture(tA, vec2(b.x, a.y)).rgb, 1.0)*(w12.x*w0.y) + vec4(texture(tA, vec2(a.x, b.y)).rgb, 1.0)*(w0.x*w12.y)
            + vec4(texture(tA, b).rgb, 1.0)*(w12.x*w12.y) + vec4(texture(tA, vec2(d.x, b.y)).rgb, 1.0)*(w3.x*w12.y) + vec4(texture(tA, vec2(b.x, d.y)).rgb, 1.0)*(w12.x*w3.y);
        }
        return max(s.rgb/s.a, 0.0);
      }
      vec3 curve(vec3 x){ x = max(x, 0.0); return clamp((x*(2.51*x + 0.03))/(x*(2.43*x + 0.59) + 0.14), 0.0, 1.0); }
      void main(){
        vec2 p = vUv*2.0 - 1.0; float r2 = p.x*p.x*0.76 + p.y*p.y*0.24;
        vec3 c = tap(vUv), b = texture(tB, vUv).rgb, wd = texture(tW, vUv).rgb; // no colour fringing: it turns fine lines pink
        c += b*uBloom + wd*uBloom*0.8;
        c += vec3(1.0, 0.36, 0.14)*max(wd - 0.02, 0.0)*uHal;                       // halation
        c *= uExp*(1.0 - uVig*smoothstep(0.25, 1.35, r2));
        float pk = max(c.r, max(c.g, c.b)); c = mix(c, vec3(pk), smoothstep(1.2, 7.0, pk)*0.55); // hot highlights go white
        c = curve(c);
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
        c *= mix(vec3(0.93, 0.99, 1.07), vec3(1.03, 1.0, 0.95), smoothstep(0.04, 0.62, l));       // cool shadows, warm lights
        c = pow(max(c, 0.0), vec3(1.0/2.2));
        // film grain: a share of the frame, strongest in the mids, new every 1/24 s
        float f24 = floor(uTime*24.0);
        float g = texture(tN, gl_FragCoord.xy*(1080.0/uRes.y)/486.0 + vec2(h12(vec2(f24, 2.3)), h12(vec2(f24, 7.9)))).r*2.4 - 1.2, lg = dot(c, vec3(0.333));
        c += g*uGrain*mix(0.30, 1.0, clamp(4.0*lg*(1.0 - lg), 0.0, 1.0));
        c += (h12(gl_FragCoord.xy + f24*3.1) - 0.5)/255.0;                                       // dither: no banding in the dark
        o = vec4(c*uFade, 1.0);
      }`, { tA: t(), tB: t(), tW: t(), tN: { value: filmGrain() }, uRes: v2(), uSrc: v2(), uTime: n(), uExp: n(1), uFade: n(1), uGrain: n(0.035), uBloom: n(0.1), uVig: n(0.35), uHal: n(0.05) });
  }
  setSize(w, h, cw, ch) { // scene size, canvas size
    this.w = w; this.h = h; this.cw = cw; this.ch = ch;
    this.rtScene.setSize(w, h); this.rtLens.setSize(w, h);
    const ds = this.q.dof, hw = Math.max(2, Math.round(w * ds)), hh = Math.max(2, Math.round(h * ds));
    this.rtHalf.setSize(hw, hh); this.rtDof.setSize(hw, hh); this.rtSoft.setSize(hw, hh); this.rtRefl.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
    for (let i = 0; i < this.levels; i++) { const s = 2 << i; this.down[i].setSize(Math.max(2, Math.round(w / s)), Math.max(2, Math.round(h / s))); if (i < this.levels - 1) this.up[i].setSize(this.down[i].width, this.down[i].height); }
  }
  pass(mat, target) { this.tri.material = mat; this.r.setRenderTarget(target); this.r.render(this.scene, this.cam); }
  programs() { // all passes as one scene, to build them before the first frame
    const s = new THREE.Scene(); for (const m of [this.mHalf, this.mDof, this.mSoft, this.mLens, this.mDown, this.mUp, this.mFilm]) s.add(new THREE.Mesh(this.tri.geometry, m));
    return s;
  }
  render(lens, film) {
    const { w, h } = this, hw = this.rtHalf.width, hh = this.rtHalf.height;
    const ds = this.q.dof, L = [lens.x * ds, lens.y, lens.z * ds];
    const a = this.mHalf.uniforms; a.tA.value = this.rtScene.texture; a.uPx.value.set(1 / w, 1 / h); a.uLens.value.set(...L); this.pass(this.mHalf, this.rtHalf);
    const d = this.mDof.uniforms; d.tA.value = this.rtHalf.texture; d.uPx.value.set(1 / hw, 1 / hh); d.uMax.value = Math.max(1.5, L[2]); this.pass(this.mDof, this.rtDof);
    const q = this.mSoft.uniforms; q.tA.value = this.rtDof.texture; q.uPx.value.set(1 / hw, 1 / hh); this.pass(this.mSoft, this.rtSoft);
    const c = this.mLens.uniforms; c.tA.value = this.rtScene.texture; c.tB.value = this.rtSoft.texture; c.uLens.value.set(...L); c.uPx.value.set(1 / w, 1 / h); this.pass(this.mLens, this.rtLens);
    const b = this.mDown.uniforms;
    for (let i = 0; i < this.levels; i++) { const src = i ? this.down[i - 1] : this.rtLens; b.tA.value = src.texture; b.uPx.value.set(1 / src.width, 1 / src.height); b.uFirst.value = i ? 0 : 1; this.pass(this.mDown, this.down[i]); }
    const u = this.mUp.uniforms;
    for (let i = this.levels - 2; i >= 0; i--) { const src = i === this.levels - 2 ? this.down[i + 1] : this.up[i + 1]; u.tA.value = src.texture; u.tB.value = this.down[i].texture; u.uPx.value.set(1 / src.width, 1 / src.height); u.uK.value = 0.85; this.pass(this.mUp, this.up[i]); }
    const f = this.mFilm.uniforms; f.tA.value = this.rtLens.texture; f.tB.value = this.up[0].texture; f.tW.value = this.up[2].texture; f.uRes.value.set(this.cw, this.ch); f.uSrc.value.set(w, h);
    for (const k in film) f[k].value = film[k];
    this.pass(this.mFilm, null);
  }
}
