import * as THREE from 'three';
import { box, chamferBox, cyl, PartBuilder, ring } from './geo.ts';
import { createHullMaterial } from './hull.ts';
import type { HullMaterial } from './hull.ts';
import { C } from './palette.ts';

/**
 * 가운데 반응로. 넓고 낮은 받침과 가는 기둥으로 만들어 뒤에 있는 로봇과 드론을 가리지 않는다.
 * 플라스마 기둥이 갑판의 푸른 색온도를 책임진다.
 */
export class Reactor {
  readonly group = new THREE.Group();
  /** 1이 평소. 승리하면 밝아지고 게임 오버에서는 꺼져 간다 */
  power = 1;
  /** 바닥에 번지는 푸른빛의 비율 */
  wash = 1;

  private readonly material: HullMaterial;
  private readonly plasma: THREE.ShaderMaterial;
  private readonly light: THREE.PointLight;
  private readonly rotor: THREE.Mesh;

  constructor() {
    this.material = createHullMaterial({ metalness: 0.55, roughness: 0.4 });
    const base = new PartBuilder();
    // 3단 받침
    base.add(cyl(2.52, 2.62, 0.3, 24), { color: '#343b45', at: [0, 0.15, 0] });
    base.add(cyl(2.2, 2.42, 0.24, 24), { color: '#59636f', at: [0, 0.42, 0] });
    base.add(cyl(1.5, 1.62, 0.26, 24), { color: '#2b3038', at: [0, 0.66, 0] });
    base.add(ring(2.31, 0.035, 48, 6), { color: '#5d8dff', glow: 1.5, at: [0, 0.55, 0] });
    base.add(ring(1.53, 0.05, 40, 6), { color: '#6f9bff', glow: 1.9, at: [0, 0.81, 0] });
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      // 방열판과 볼트
      base.add(chamferBox(0.5, 0.18, 0.3, 0.04), {
        color: i % 3 === 0 ? C.hazard : '#707b88', at: [c * 1.95, 0.6, s * 1.95], rot: [0, -a, 0],
      });
      base.add(cyl(0.05, 0.05, 0.08, 6), { color: '#a6b0bc', at: [c * 2.38, 0.34, s * 2.38] });
    }
    // 네 버팀 기둥과 관
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const c = Math.cos(a);
      const s = Math.sin(a);
      base.add(chamferBox(0.42, 1.55, 0.3, 0.07, [0.55, 0.8]), {
        color: '#8a95a2', at: [c * 1.22, 1.42, s * 1.22], rot: [0, -a, 0.2],
      });
      base.add(chamferBox(0.12, 0.9, 0.34, 0.03), {
        color: C.hazard, at: [c * 1.42, 1.2, s * 1.42], rot: [0, -a, 0.2],
      });
      base.add(cyl(0.1, 0.1, 1.05, 8), {
        color: '#454d58', at: [c * 1.95, 0.72, s * 1.95], rot: [0, -a, 1.15],
      });
      base.add(box(0.06, 0.62, 0.08), { color: '#7ba4ff', glow: 1.6, at: [c * 1.0, 1.5, s * 1.0], rot: [0, -a, 0.2] });
    }
    // 뚜껑
    base.add(cyl(0.82, 1.02, 0.24, 16), { color: '#59636f', at: [0, 2.24, 0] });
    base.add(cyl(0.5, 0.74, 0.2, 16), { color: '#343b45', at: [0, 2.44, 0] });
    base.add(ring(0.62, 0.03, 28, 6), { color: '#8fb2ff', glow: 1.8, at: [0, 2.55, 0] });
    base.add(cyl(0.2, 0.3, 0.12, 10), { color: '#8a95a2', at: [0, 2.58, 0] });
    const body = new THREE.Mesh(base.build(), this.material);
    body.castShadow = true;
    body.receiveShadow = true;
    this.group.add(body);

    // 도는 유도 고리
    const spin = new PartBuilder();
    for (const [y, r] of [[1.15, 0.98], [1.78, 0.9]]) {
      spin.add(ring(r, 0.05, 32, 6), { color: '#a6b0bc', at: [0, y, 0] });
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2 + y;
        spin.add(chamferBox(0.2, 0.17, 0.26, 0.03), {
          color: i % 2 === 0 ? '#5a6470' : '#c5ced8', at: [Math.cos(a) * r, y, Math.sin(a) * r], rot: [0, -a, 0],
        });
      }
    }
    this.rotor = new THREE.Mesh(spin.build(), this.material);
    this.rotor.castShadow = true;
    this.group.add(this.rotor);

    this.plasma = new THREE.ShaderMaterial({
      toneMapped: false,
      uniforms: {
        uTime: { value: 0 },
        uPower: { value: 1 },
        uDeep: { value: new THREE.Color('#0b2fd6') },
        uBlue: { value: new THREE.Color(C.reactor) },
        uHot: { value: new THREE.Color('#cfe4ff') },
      },
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = -mv.xyz; vP = position;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uPower; uniform vec3 uDeep, uBlue, uHot;
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float n(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0)), f.x), f.y);
        }
        void main() {
          float facing = clamp(dot(normalize(vN + 1e-5), normalize(vV + 1e-5)), 0.0, 1.0);
          float a = atan(vP.z, vP.x);
          float f1 = n(vec2(a * 2.6 + uTime * 0.6, vP.y * 3.2 - uTime * 2.6));
          float f2 = n(vec2(a * 5.0 - uTime * 1.1, vP.y * 7.0 - uTime * 4.4));
          float e = f1 * 0.65 + f2 * 0.35;
          float core = facing * facing;
          vec3 col = mix(uDeep * 0.7, uBlue * 1.25, smoothstep(0.25, 0.7, e));
          col = mix(col, uHot * 1.35, core * smoothstep(0.5, 0.92, e + core * 0.2) * 0.85);
          float pulse = 0.88 + 0.12 * sin(uTime * 3.1);
          gl_FragColor = vec4(col * pulse * uPower, 1.0);
        }`,
    });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 1.5, 24, 1, true), this.plasma);
    core.position.y = 1.5;
    this.group.add(core);

    this.light = new THREE.PointLight(C.reactor, 60, 22, 1.55);
    this.light.position.set(0, 3.1, 0);
    this.group.add(this.light);
  }

  update(time: number): void {
    this.plasma.uniforms.uTime.value = time;
    this.plasma.uniforms.uPower.value = this.power;
    this.material.userData.hull.uCharge.value = (this.power - 1) * 0.6 + Math.sin(time * 3.1) * 0.06;
    this.rotor.rotation.y = time * 1.4;
    this.light.intensity = 60 * this.power * this.wash * (0.92 + 0.08 * Math.sin(time * 3.1));
  }
}
