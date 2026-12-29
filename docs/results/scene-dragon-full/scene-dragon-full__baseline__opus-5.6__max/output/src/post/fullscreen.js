import * as THREE from 'three';

const geo = new THREE.BufferGeometry();
geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

export const VERT = /* glsl */ `precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv = position.xy*0.5+0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const HEAD = /* glsl */ `precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D; in vec2 vUv;`;

// 화면 전체를 한 번 그리는 패스
export class Pass {
  constructor(frag, uniforms = {}, { defines = {}, vert = VERT, out = 'layout(location=0) out vec4 o;', blending = THREE.NoBlending, extra = {} } = {}) {
    this.material = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vert, fragmentShader: `${HEAD}\n${out}\n${frag}`, uniforms, defines, depthTest: false, depthWrite: false, blending, ...extra });
    this.mesh = new THREE.Mesh(geo, this.material); this.mesh.frustumCulled = false;
    this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; this.scene.add(this.mesh);
    this.u = this.material.uniforms;
  }
  // 링크만 걸어 둔다(드라이버가 여러 스레드에서 컴파일하는 동안 다른 준비를 한다)
  static warm(renderer, list) { for (const p of list) renderer.compile(p.scene, cam); }
  dispose() { this.material.dispose(); }
  render(renderer, target, layer = 0) { renderer.setRenderTarget(target, layer); renderer.render(this.scene, cam); }
}

export const hdrTarget = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
