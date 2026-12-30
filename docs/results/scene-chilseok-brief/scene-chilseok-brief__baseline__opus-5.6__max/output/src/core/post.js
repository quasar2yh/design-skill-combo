// 후처리: 은은한 번짐(블룸) → 한지 위에 얹은 듯한 마감
import {
  WebGLRenderTarget, HalfFloatType, LinearFilter, ShaderMaterial, Mesh, PlaneGeometry, OrthographicCamera, Vector2,
  AdditiveBlending, NoBlending, Scene,
} from 'three';
import { U } from './paint.js';
import { hanjiTexture } from './textures.js';

const FS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export function createPost(renderer, samples) {
  const cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new Mesh(new PlaneGeometry(2, 2), null);
  quad.frustumCulled = false;
  const sc = new Scene();
  sc.add(quad);
  const draw = (mat, target, clear = true) => {
    quad.material = mat;
    renderer.setRenderTarget(target);
    if (clear) renderer.clear();
    renderer.render(sc, cam);
  };

  const rt = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples, depthBuffer: true, stencilBuffer: false });
  const L = 6;
  const down = [];
  for (let i = 0; i < L; i++)
    down.push(new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter }));

  const mk = (fragmentShader, uniforms, extra = {}) =>
    new ShaderMaterial({ vertexShader: FS, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: NoBlending, ...extra });

  const bright = mk(/* glsl */ `
    varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float th;
    vec3 s(vec2 o){ vec3 c = min(texture2D(t, vUv+o*px).rgb, vec3(6.0)); float l = max(c.r,max(c.g,c.b)); return c*smoothstep(th, th+0.70, l); }
    void main(){ gl_FragColor = vec4((s(vec2(-.5,-.5))+s(vec2(.5,-.5))+s(vec2(-.5,.5))+s(vec2(.5,.5)))*0.25, 1.0); }`,
    { t: { value: null }, px: { value: new Vector2() }, th: { value: 0.66 } });
  const dn = mk(/* glsl */ `
    varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
    vec3 s(float x,float y){ return texture2D(t, vUv+vec2(x,y)*px).rgb; }
    void main(){ vec3 c = s(0.,0.)*0.25; c += (s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*0.125; c += (s(-2.,0.)+s(2.,0.)+s(0.,-2.)+s(0.,2.))*0.0625; gl_FragColor = vec4(c,1.0); }`,
    { t: { value: null }, px: { value: new Vector2() } });
  const upm = mk(/* glsl */ `
    varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float k;
    vec3 s(float x,float y){ return texture2D(t, vUv+vec2(x,y)*px).rgb; }
    void main(){ vec3 c = s(0.,0.)*4.0 + (s(-1.,0.)+s(1.,0.)+s(0.,-1.)+s(0.,1.))*2.0 + s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.); gl_FragColor = vec4(c/16.0*k,1.0); }`,
    { t: { value: null }, px: { value: new Vector2() }, k: { value: 1 } }, { blending: AdditiveBlending, transparent: true });

  const final = mk(/* glsl */ `
    varying vec2 vUv; uniform sampler2D tScene, tBloom, uPaper, uNoise; uniform vec2 uRes; uniform float uBloom, uExp, uLoop;
    uniform float uSoft;
    #define T(q) texture2D(tScene, q).rgb
    float lum(vec3 c){ return sqrt(max(dot(c, vec3(0.30,0.59,0.11)), 0.0)); }
    vec3 along(vec2 uv){                                                      // 계단 지움 없이 그릴 때: 밝기가 꺾이는 경계를 따라 찍어 고른다
      vec2 p = 1.0/uRes; vec3 m = T(uv);
      vec2 g = vec2(lum(T(uv+vec2(p.x,0.0)))-lum(T(uv-vec2(p.x,0.0))), lum(T(uv+vec2(0.0,p.y)))-lum(T(uv-vec2(0.0,p.y))));
      float k = length(g);
      if (k < 0.05) return m;
      vec2 d = vec2(-g.y, g.x)/k*p;
      return m*0.28 + (T(uv+d*0.75)+T(uv-d*0.75))*0.22 + (T(uv+d*1.75)+T(uv-d*1.75))*0.14;
    }
    vec3 srgb(vec3 c){ return mix(c*12.92, 1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055, step(0.0031308,c)); }
    vec3 shoulder(vec3 c){ vec3 a = min(c,vec3(0.62)); vec3 b = max(c-0.62,vec3(0.0)); return a + 0.38*(1.0-exp(-b/0.38*0.86)); }
    float h12(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    void main(){
      vec2 sc = uRes/uRes.y;
      vec2 pc = vUv*sc;
      // 붓끝처럼 아주 조금 흔들리는 윤곽
      vec2 wob = vec2(texture2D(uNoise, pc*2.6).g, texture2D(uNoise, pc*2.6+0.37).g) - 0.5;
      vec2 uv = vUv + wob*vec2(1.0/sc.x,1.0)*0.0016;
      vec3 c = (uSoft > 0.5 ? along(uv) : T(uv)) + texture2D(tBloom, vUv).rgb*uBloom;
      c *= uExp;
      float v = length((vUv-0.5)*vec2(1.06,1.0));
      float pap = texture2D(uPaper, pc*1.02).r - 0.5;
      float blot = texture2D(uNoise, pc*0.55).r - 0.5;
      float vig = smoothstep(0.40,0.86, v + blot*0.10);
      c = mix(c, c*vec3(0.30,0.34,0.46), vig*0.72);
      c = shoulder(c);
      c = srgb(c);
      float lit = dot(c,vec3(0.3,0.5,0.2));
      // 한지 결: 어두운 곳엔 섬유가 희미하게, 밝은 곳엔 물감이 거칠게
      c += pap*mix(0.040,0.085,smoothstep(0.05,0.6,lit));
      c = max(c, vec3(0.022,0.030,0.070));
      c += (h12(gl_FragCoord.xy) - 0.5)/255.0*1.6;
      gl_FragColor = vec4(c,1.0);
    }`, {
    tScene: { value: null }, tBloom: { value: null }, uPaper: { value: hanjiTexture(1024) }, uNoise: U.uNoise, uRes: U.uRes, uLoop: U.uLoop,
    uBloom: { value: 0.62 }, uExp: { value: 1.0 }, uSoft: { value: 0 },
  });

  return {
    target: rt, final,
    /** 가볍게 그리기: 계단 지움(MSAA)을 끄고 마감 단계에서 경계만 고른다 */
    light() { rt.samples = 0; rt.dispose(); final.uniforms.uSoft.value = 1; },
    setSize(w, h) {
      rt.setSize(w, h);
      let x = w, y = h;
      for (const d of down) {
        x = Math.max(2, Math.round(x / 2)); y = Math.max(2, Math.round(y / 2));
        d.setSize(x, y);
      }
      U.uRes.value.set(w, h);
    },
    render(scene, camera) {
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, camera);
      const ac = renderer.autoClear;
      renderer.autoClear = false;
      bright.uniforms.t.value = rt.texture;
      bright.uniforms.px.value.set(1 / rt.width, 1 / rt.height);
      draw(bright, down[0]);
      for (let i = 1; i < L; i++) {
        dn.uniforms.t.value = down[i - 1].texture;
        dn.uniforms.px.value.set(1 / down[i - 1].width, 1 / down[i - 1].height);
        draw(dn, down[i]);
      }
      for (let i = L - 1; i > 0; i--) {
        upm.uniforms.t.value = down[i].texture;
        upm.uniforms.px.value.set(1 / down[i].width, 1 / down[i].height);
        upm.uniforms.k.value = 0.86;
        draw(upm, down[i - 1], false);
      }
      final.uniforms.tScene.value = rt.texture;
      final.uniforms.tBloom.value = down[0].texture;
      draw(final, null);
      renderer.autoClear = ac;
    },
  };
}
