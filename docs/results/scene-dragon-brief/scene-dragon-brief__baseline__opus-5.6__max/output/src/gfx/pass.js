// 화면 전체 삼각형 하나로 그리는 패스
import { RawShaderMaterial, GLSL3, Mesh, BufferGeometry, BufferAttribute, Camera, Scene, NoBlending } from 'three';

const geo = new BufferGeometry();
geo.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const cam = new Camera();
const VERT = /* glsl */`precision highp float; in vec3 position; out vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export class Pass {
  constructor(frag, uniforms = {}, opts = {}) {
    this.uniforms = uniforms;
    this.material = new RawShaderMaterial({
      glslVersion: GLSL3, vertexShader: VERT, fragmentShader: `precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DShadow;\n${frag}`,
      uniforms, depthTest: false, depthWrite: false, blending: NoBlending, defines: opts.defines || {}, ...opts.material,
    });
    this.mesh = new Mesh(geo, this.material); this.mesh.frustumCulled = false;
    this.scene = new Scene(); this.scene.add(this.mesh);
  }
  render(renderer, target, layer) {
    renderer.setRenderTarget(target, layer);
    renderer.render(this.scene, cam);
  }
  dispose() { this.material.dispose(); }
}
