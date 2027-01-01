import * as THREE from 'three';
import { HEAD } from '../ink/glsl.js';
import { PIGMENT } from './sky.js';

// 젖은 종이에 번진 불빛. 등불과 두 사람의 빛에 쓴다
const VERT = /* glsl */`
${HEAD}
in vec3 position; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uAt; uniform float uSize;
out vec2 vP; out float vZ;
void main(){ vec4 mv = viewMatrix * vec4(uAt, 1.); mv.xy += position.xy * uSize; vZ = -mv.z; vP = position.xy; gl_Position = projectionMatrix * mv; }`;
const FRAG = /* glsl */`
${HEAD}
in vec2 vP; in float vZ; uniform sampler2D tNoise, tInfo; uniform vec3 uCol; uniform float uAmt, uBack; out vec4 o;
void main(){
  float z = texelFetch(tInfo, ivec2(gl_FragCoord.xy), 0).a;
  float r = length(vP); if (r > 1.) discard;
  float n = texture(tNoise, gl_FragCoord.xy / 900.).r, n2 = texture(tNoise, vP * .17 + .5).b;
  float a = pow(1. - smoothstep(.0, 1., r + (n2 - .5) * .22 * r), 2.2) * (.75 + .5 * n) * uAmt;
  a *= smoothstep(.02, uBack, z - vZ); // 불빛은 등 뒤로만 번져 등롱의 색을 덮지 않는다
  o = vec4(uCol * a, a * .25);
}`;
export class Glow {
  constructor(stage, back = 0.5) {
    const c = stage.common;
    this.u = { tNoise: c.tNoise, tInfo: c.tInfo, uAt: { value: new THREE.Vector3() }, uSize: { value: 1 }, uCol: { value: new THREE.Vector3(1, 0.62, 0.28) }, uAmt: { value: 1 }, uBack: { value: back } };
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, ...PIGMENT }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 5;
  }
}
