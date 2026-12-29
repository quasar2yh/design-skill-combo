import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { createRng } from '../sim/rng.ts';

const NOISE = 32;

/**
 * 난수 상자. 노이즈를 셰이더 안에서 계산하면 윈도우(ANGLE)에서 컴파일만 2초가 걸려,
 * 값을 미리 채워 두고 GPU 보간으로 읽는다.
 */
function noiseVolume(): THREE.Data3DTexture {
  const rng = createRng(77);
  const data = new Uint8Array(NOISE ** 3);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.floor(rng() * 256);
  const t = new THREE.Data3DTexture(data, NOISE, NOISE, NOISE);
  t.format = THREE.RedFormat;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.wrapR = THREE.RepeatWrapping;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

/**
 * 갑판 밖 우주: 밤의 행성과 별.
 * 게임 카메라의 각도는 바뀌지 않으므로 한 번만 굽고, 카메라가 움직일 때 살짝 밀어 시차만 준다.
 */
export class Space {
  readonly mesh: THREE.Mesh;
  private readonly target: THREE.WebGLRenderTarget;
  private readonly material: THREE.ShaderMaterial;

  constructor(renderer: THREE.WebGLRenderer, width: number) {
    const height = Math.round(width * 0.625);
    this.target = new THREE.WebGLRenderTarget(width, height, {
      depthBuffer: false,
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    const noise = noiseVolume();
    const bake = new THREE.ShaderMaterial({
      toneMapped: false,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      uniforms: { tNoise: { value: noise } },
      fragmentShader: /* glsl */ `
        uniform highp sampler3D tNoise;
        varying vec2 vUv;
        float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float h3(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
        float n3(vec3 p) {
          vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return texture(tNoise, (i + f + 0.5) / ${NOISE}.0).r;
        }
        float fbm(vec3 p) {
          float v = 0.0, a = 0.5;
          for (int i = 0; i < 6; i++) { v += a * n3(p); p = p.yzx * 2.03 + 7.3; a *= 0.5; }
          return v;
        }
        /** 도시 불빛: 구면 위 작은 점. 큰 도시일수록 촘촘하고 밝다 */
        float lights(vec3 s, float scale, float keep) {
          vec3 g = s * scale, id = floor(g), f = fract(g) - 0.5;
          vec3 o = (vec3(h3(id + 1.7), h3(id + 5.3), h3(id + 9.1)) - 0.5) * 0.5;
          return step(keep, h3(id)) * smoothstep(0.34, 0.04, length(f - o));
        }
        float clouds(vec3 s) {
          vec3 q = s * vec3(2.6, 4.2, 2.6);
          vec3 w = vec3(fbm(q + 1.3), fbm(q + 5.1), fbm(q + 9.7)) - 0.5;
          float big = fbm(q * 1.1 + w * 3.1 + 2.0);
          float fine = fbm(q * 5.2 + w * 4.0);
          return smoothstep(0.43, 0.74, big + (fine - 0.5) * 0.42);
        }
        void main() {
          vec2 p = (vUv - 0.5) * vec2(1.6, 1.0) * 2.0;
          vec3 col = vec3(0.0032, 0.0045, 0.0085);
          // 성운과 별
          float neb = fbm(vec3(p * 1.3 + 4.0, 1.0));
          col += vec3(0.012, 0.014, 0.030) * smoothstep(0.42, 0.85, neb);
          for (int k = 0; k < 3; k++) {
            float s = 60.0 + float(k) * 55.0;
            vec2 g = p * s; vec2 id = floor(g);
            float r = h(id + float(k) * 17.0);
            vec2 o = vec2(h(id + 3.1), h(id + 9.7)) * 0.7 + 0.15;
            float d = length(fract(g) - o);
            float star = step(0.93, r) * smoothstep(0.16, 0.0, d) * (r - 0.93) / 0.07;
            col += mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.86, 0.7), h(id + 5.0)) * star * 0.55;
          }
          // 행성: 화면 왼쪽 아래를 크게 차지한다. 보이는 쪽은 밤이라 탄보다 어둡고, 가장자리만 햇빛을 받는다
          vec2 c = vec2(-1.35, -1.75); float R = 2.35;
          vec2 q = (p - c) / R; float d = length(q);
          vec3 sun = normalize(vec3(0.80, 0.46, -0.74));
          if (d < 1.0) {
            vec3 nrm = vec3(q, sqrt(max(1e-4, 1.0 - d * d)));
            // 노이즈를 구면 위에서 뽑아 가장자리로 갈수록 자연스럽게 눌려 보인다
            vec3 s = vec3(nrm.x * 0.86 + nrm.z * 0.51, nrm.y * 0.94 - nrm.x * 0.2, nrm.z * 0.86 - nrm.x * 0.51) + 0.6;
            float lit = dot(nrm, sun);
            float day = smoothstep(-0.12, 0.40, lit);
            float relief = fbm(s * 3.4 + 2.0);
            float land = smoothstep(0.500, 0.525, relief);
            float cloud = clouds(s);
            float shade = clouds(s - sun * 0.022);
            vec3 ground = mix(vec3(0.006, 0.016, 0.036), mix(vec3(0.026, 0.030, 0.031), vec3(0.046, 0.043, 0.038), fbm(s * 11.0)), land);
            // 밤에도 달빛만큼은 남겨 구름과 해안선이 읽히게 한다
            vec3 surface = ground * (0.34 + day * 2.2) * (1.0 - shade * 0.55);
            surface = mix(surface, vec3(0.034, 0.045, 0.068) + vec3(0.30, 0.34, 0.40) * day, cloud * (0.62 + day * 0.3));
            float town = smoothstep(0.50, 0.68, fbm(s * 13.0 + 5.0));
            float coast = smoothstep(0.10, 0.0, abs(relief - 0.525));
            float city = lights(s, 150.0, 0.72) * (0.35 + town * 1.5) + lights(s, 260.0, 0.66) * town + lights(s, 420.0, 0.6) * town * coast;
            city *= land * (0.25 + coast * 0.9 + town * 0.5);
            surface += vec3(1.0, 0.66, 0.34) * city * (1.0 - day) * (1.0 - cloud * 0.85) * 0.5;
            float rim = pow(max(1e-4, d), 11.0);
            surface += vec3(0.05, 0.15, 0.36) * rim * (0.22 + day * 1.1);
            col = surface;
          } else {
            float a = exp(-(d - 1.0) * 30.0);
            float lit = smoothstep(-0.35, 0.8, dot(normalize(vec3(q, 0.1)), sun));
            col += vec3(0.06, 0.17, 0.42) * a * (0.12 + lit * 0.8);
          }
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const quad = new FullScreenQuad(bake);
    renderer.setRenderTarget(this.target);
    quad.render(renderer);
    renderer.setRenderTarget(null);
    quad.dispose();
    bake.dispose();
    noise.dispose();

    this.material = new THREE.ShaderMaterial({
      toneMapped: false,
      depthWrite: false,
      uniforms: {
        tMap: { value: this.target.texture },
        uShift: { value: new THREE.Vector2() },
        uFit: { value: new THREE.Vector2(1, 1) },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform sampler2D tMap; uniform vec2 uShift, uFit; varying vec2 vUv;
        void main() {
          vec2 uv = (vUv - 0.5) * uFit * 0.92 + 0.5 + uShift;
          gl_FragColor = vec4(texture2D(tMap, uv).rgb, 1.0);
        }`,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 0;
  }

  update(x: number, z: number, aspect: number): void {
    const u = this.material.uniforms;
    u.uShift.value.set(x * 0.0011, -z * 0.0011);
    const bake = 1.6;
    if (aspect > bake) u.uFit.value.set(1, bake / aspect);
    else u.uFit.value.set(aspect / bake, 1);
  }

  dispose(): void {
    this.target.dispose();
    this.material.dispose();
    this.mesh.geometry.dispose();
  }
}
