// Chilseok rain (the lovers' tears of joy) and rising motes of starlight after they meet.
import * as THREE from 'three';
import { rng, BR, deckY } from './util.js';

export function createFx(U) {
  const group = new THREE.Group();
  const r = rng(77);

  // ---- rain streaks ----
  const N = 2600;
  const seed = new Float32Array(N * 2 * 3), end = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const s = [r(), r(), r()];
    seed.set(s, i * 6);
    seed.set(s, i * 6 + 3);
    end[i * 2] = 0;
    end[i * 2 + 1] = 1;
  }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3));
  rg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
  rg.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  const rain = new THREE.LineSegments(
    rg,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: U.uTime, uRain: U.uRain },
      vertexShader: /* glsl */ `
        uniform float uTime, uRain; attribute vec3 aSeed; attribute float aEnd; varying float vA;
        void main(){
          const float H = 16.0;
          float y = 10.5 - mod(uTime * 8.5 + aSeed.z * H, H);
          vec3 p = vec3((aSeed.x - 0.5) * 30.0, y, (aSeed.y - 0.5) * 22.0 - 1.0);
          p += aEnd * vec3(0.03, 0.42, 0.015);
          vA = uRain * smoothstep(-5.5, -2.0, y) * smoothstep(10.5, 8.0, y) * (0.4 + 0.6 * fract(aSeed.x * 37.0));
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying float vA; void main(){ gl_FragColor = vec4(vec3(0.55, 0.66, 0.95) * vA * 0.26, 1.0); }`,
    })
  );
  rain.frustumCulled = false;
  group.add(rain);

  // ---- motes of light rising from the bridge ----
  const M = 420;
  const mp = new Float32Array(M * 3), ms = new Float32Array(M * 4);
  for (let i = 0; i < M; i++) {
    const x = (r() * 2 - 1) * Math.pow(r(), 0.6) * BR.L * 0.9;
    mp.set([x, deckY(x) - 0.1, (r() - 0.5) * 2.8], i * 3);
    ms.set([r(), 0.4 + r() * 0.9, Math.abs(x) / 10 + r() * 0.8, r()], i * 4);
  }
  const mg = new THREE.BufferGeometry();
  mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  mg.setAttribute('aS', new THREE.BufferAttribute(ms, 4));
  const motes = new THREE.Points(
    mg,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: U.uTime, uScale: U.uScale },
      vertexShader: /* glsl */ `
        uniform float uTime, uScale; attribute vec4 aS; varying float vA; varying vec3 vC;
        void main(){
          float t = uTime - 15.6 - aS.z;
          vec3 p = position;
          p.y += max(t, 0.0) * aS.y;
          p.x += 0.25 * sin(t * 1.3 + aS.w * 20.0);
          p.z += 0.25 * cos(t * 1.1 + aS.x * 20.0);
          vA = smoothstep(0.0, 0.4, t) * (1.0 - smoothstep(2.0, 4.5, t));
          vC = mix(vec3(1.0, 0.78, 0.45), vec3(0.75, 0.85, 1.0), aS.x);
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float px = 0.022 * uScale / max(0.1, -mv.z);
          vA *= clamp(px, 0.0, 1.0);
          gl_PointSize = clamp(px, 1.0, 14.0) * 2.0;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying float vA; varying vec3 vC;
        void main(){ vec2 c = gl_PointCoord - 0.5; float a = exp(-dot(c,c) * 26.0); gl_FragColor = vec4(vC * a * vA * 1.5, 1.0); }`,
    })
  );
  motes.frustumCulled = false;
  group.add(motes);

  return { group, update() {} };
}
