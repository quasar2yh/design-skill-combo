import * as THREE from 'three';
import { NOISE, WORLD, HAZE } from './glsl.js';

// Azimuth is measured from -Z (upstream) toward +X. A 7th-night moon: first quarter, low in the south-west.
export const dirAE = (azDeg, elDeg) => {
  const a = azDeg * Math.PI / 180, e = elDeg * Math.PI / 180;
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
};
export const MOON_DIR = dirAE(13.0, 15.8);

export const U = {
  uT: { value: 0 },
  uSky: { value: null },
  uN: { value: null },
  uMoonDir: { value: MOON_DIR.clone() },
  uMoonCol: { value: new THREE.Color(0.74, 0.84, 1.0) },
  uHaze: { value: 1 },
  uPx: { value: 1 },            // render height / 1080
  uLantOn: { value: 0 },        // lanterns on the bridge, 0..1 front from the centre out
  uGather: { value: 0 },        // emotional peak pulse
};
export const bind = (names, extra = {}) => { const o = { ...extra }; for (const n of names) o[n] = U[n]; return o; };

const quad = new THREE.BufferGeometry();
quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
export const FSV = /* glsl */`out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
export class Pass {
  constructor(fragmentShader, uniforms, opts = {}) {
    this.mat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: FSV, fragmentShader: 'precision highp float; precision highp int; in vec2 vUv; out vec4 o;\n' + fragmentShader,
      uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending, ...opts,
    });
    this.u = uniforms;
    this.mesh = new THREE.Mesh(quad, this.mat); this.mesh.frustumCulled = false;
    this.scene = new THREE.Scene(); this.scene.add(this.mesh);
    this.scene.matrixWorldAutoUpdate = false; this.camera = FSCAM;
  }
  render(r, target) { r.setRenderTarget(target); r.render(this.scene, FSCAM); }
}
const FSCAM = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

export const hdr = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), {
  type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
  depthBuffer: false, stencilBuffer: false, generateMipmaps: false, ...o,
});

// One tileable noise texture for every runtime shader: R fbm, G fbm (other seed), B ridged, A fine value noise.
export function bakeNoise(renderer) {
  const S = 512;
  const rt = new THREE.WebGLRenderTarget(S, S, {
    type: THREE.UnsignedByteType, format: THREE.RGBAFormat, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping,
    minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false,
  });
  rt.texture.anisotropy = 8;
  const p = new Pass(NOISE + /* glsl */`
    float tv(vec2 p,float per,float s){ vec2 i=floor(p),f=p-i; f=f*f*f*(f*(f*6.-15.)+10.); vec2 a=mod(i,per),b=mod(i+1.,per);
      return mix(mix(h33(vec3(a,s)).x,h33(vec3(b.x,a.y,s)).x,f.x),mix(h33(vec3(a.x,b.y,s)).x,h33(vec3(b,s)).x,f.x),f.y); }
    float tf(vec2 u,float per,float s,int o,bool r){ float a=.5,t=0.,n=0.; for(int i=0;i<o;i++){ float v=tv(u*per,per,s+float(i)*3.); if(r) v=1.-abs(v*2.-1.); t+=a*v; n+=a; a*=.52; per*=2.; } return t/n; }
    void main(){ o=vec4(tf(vUv,5.,1.,7,false),tf(vUv,6.,40.,7,false),tf(vUv,5.,90.,6,true),tv(vUv*128.,128.,70.)); 
      o.rg=clamp((o.rg-.5)*1.7+.5,0.,1.); }`, {});
  p.render(renderer, rt); renderer.setRenderTarget(null);
  U.uN.value = rt.texture;
  return rt;
}

// Every lit material goes through patch(): shared haze, moon-lit cloth translucency, HDR cap.
let patchId = 0;
export function patch(mat, o = {}) {
  const key = 'p' + (o.key || patchId++);
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, bind(['uSky', 'uMoonDir', 'uMoonCol', 'uHaze', 'uT', 'uN']), o.uniforms || {});
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vOP;\n' + (o.vPars || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;\n' + (o.vMain || ''))
      .replace('#include <fog_vertex>', /* glsl */`
        { vec4 wq=vec4(transformed,1.); 
        #ifdef USE_INSTANCING
          wq=instanceMatrix*wq;
        #endif
        vWP=(modelMatrix*wq).xyz; }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vOP; uniform float uT; uniform sampler2D uN;\n' + (o.noise ? NOISE : '') + WORLD.replace('#define PI 3.14159265359', '') + HAZE + (o.fPars || ''))
      .replace('#include <map_fragment>', '#include <map_fragment>\n' + (o.fColor || ''))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (o.fRough || ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (o.fNormal || ''))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + (o.fLight || ''))
      .replace('#include <opaque_fragment>', (o.fOut || '') + '\n#include <opaque_fragment>')
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb=capLum(applyHaze(gl_FragColor.rgb,vWP));');
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}
