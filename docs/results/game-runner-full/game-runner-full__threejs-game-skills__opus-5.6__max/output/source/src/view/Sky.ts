import * as THREE from 'three';
import { ATMOSPHERE_GLSL, shared } from './shading';
import { createMoonTexture } from './textures';

/** 달·별·겹겹의 산. 카메라를 따라다니므로 아무리 달려도 가까워지지 않는다. */
export class Sky {
  readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;
  private readonly moonMap = createMoonTexture();

  constructor() {
    this.material = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        ...shared,
        uMoonMap: { value: this.moonMap },
        /** 길이 휘는 만큼 배경도 함께 돌아가 정말 굽은 길을 달리는 느낌을 준다. */
        uTurn: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
          gl_Position = p.xyww; // 항상 가장 먼 곳에
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vDir;
        uniform float uTime;
        uniform float uTurn;
        uniform sampler2D uNoise;
        uniform sampler2D uMoonMap;
        ${ATMOSPHERE_GLSL}

        float hash21(vec2 p) {
          vec3 q = fract(vec3(p.xyx) * 0.1031);
          q += dot(q, q.yzx + 33.33);
          return fract((q.x + q.y) * q.z);
        }

        // 둥근 봉우리 하나의 높이
        float peak(float az, float center, float height, float width) {
          float k = abs(az - center) / width;
          return height * (1.0 - smoothstep(0.0, 1.0, k * 0.92)) ;
        }

        void main() {
          vec3 dir = normalize(vDir);
          float s = sin(uTurn);
          float c = cos(uTurn);
          vec3 look = vec3(dir.x * c - dir.z * s, dir.y, dir.x * s + dir.z * c);
          vec3 color = atmosphere(dir);

          float az = atan(look.x, -look.z);
          float el = look.y;

          // 별: 격자마다 하나씩, 크기와 깜빡임이 다르다
          vec2 cell = vec2(az * 26.0, el * 34.0);
          vec2 id = floor(cell);
          vec2 local = fract(cell) - 0.5;
          float seed = hash21(id);
          vec2 offset = vec2(hash21(id + 7.1), hash21(id + 3.7)) - 0.5;
          float star = smoothstep(0.075, 0.0, length(local - offset * 0.7)) * step(0.72, seed);
          float twinkle = 0.6 + 0.4 * sin(uTime * (1.0 + seed * 2.0) + seed * 40.0);
          color += uMoonColor * star * twinkle * (0.25 + seed * 0.45) * smoothstep(0.06, 0.3, el);

          // 달. 세로 화면 위쪽에서 원근으로 길쭉해지지 않도록, 화면에 투영된 자리에서 동그랗게 그린다.
          vec3 eye = mat3(viewMatrix) * dir;
          vec3 moonEye = mat3(viewMatrix) * uMoonDir;
          vec2 moonUv = (eye.xy / eye.z - moonEye.xy / moonEye.z) * moonEye.z / 0.083;
          float radius = length(moonUv);
          float disc = smoothstep(1.0, 0.965, radius) * step(0.0, dot(dir, uMoonDir));
          float marks = texture2D(uMoonMap, moonUv * 0.5 + 0.5).r;
          vec3 face = mix(vec3(0.42, 0.56, 0.86), vec3(0.84, 0.95, 1.12), marks);
          face *= 1.0 - 0.22 * radius * radius;
          color = mix(color, face, disc);
          color += uMoonColor * 0.2 * exp(-max(radius - 1.0, 0.0) * 2.6) * (1.0 - disc);

          // 얇은 구름 띠
          float veil = texture2D(uNoise, vec2(az * 0.24 + uTime * 0.0022, el * 0.62 + 0.13)).r * 0.6 + texture2D(uNoise, vec2(az * 0.5 - uTime * 0.0015, el * 1.4 + 0.4)).g * 0.4;
          veil = smoothstep(0.42, 0.78, veil) * smoothstep(0.02, 0.16, el) * smoothstep(0.7, 0.24, el);
          color = mix(color, uNight * 1.9 + uMoonColor * 0.05 * (1.0 + 2.0 * max(dot(dir, uMoonDir), 0.0)), veil * mix(0.5, 0.16, disc));

          // 일월오봉도의 다섯 봉우리와 앞산 두 겹
          float rough = texture2D(uNoise, vec2(az * 1.1, 0.31)).r - 0.5;
          float fine = texture2D(uNoise, vec2(az * 4.6, 0.77)).b - 0.5;
          float far = 0.045 + rough * 0.03 + fine * 0.006;
          far = max(far, peak(az, 0.03, 0.128, 0.24));
          far = max(far, peak(az, 0.36, 0.100, 0.22));
          far = max(far, peak(az, -0.36, 0.094, 0.22));
          far = max(far, peak(az, 0.74, 0.086, 0.24));
          far = max(far, peak(az, -0.78, 0.082, 0.24));
          far += fine * 0.010 + rough * 0.012;
          float px = fwidth(el) * 1.2;
          float mFar = smoothstep(far + px, far - px, el);
          vec3 haze = atmosphere(vec3(dir.x, 0.0, dir.z));
          vec3 farColor = mix(uNight * 0.62, haze, 0.55 + 0.35 * smoothstep(far, 0.0, el));
          // 달을 마주한 능선에 얇은 빛
          farColor += uMoonColor * 0.05 * smoothstep(0.016, 0.0, far - el) * max(dot(normalize(vec3(dir.x, 0.0, dir.z)), normalize(vec3(uMoonDir.x, 0.0, uMoonDir.z))), 0.0);
          color = mix(color, farColor, mFar);

          float mid = 0.030 + (texture2D(uNoise, vec2(az * 0.9 + 0.4, 0.62)).g - 0.5) * 0.075 + fine * 0.012;
          float mMid = smoothstep(mid + px, mid - px, el);
          color = mix(color, mix(uNight * 0.42, haze, 0.36 + 0.4 * smoothstep(mid, -0.04, el)), mMid);
          gl_FragColor = vec4(color, 1.0);
        }`,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), this.material);
    this.mesh.frustumCulled = false;
    // 불투명 물체를 다 그린 뒤 남은 픽셀만 칠한다.
    this.mesh.renderOrder = 5;
  }

  update(turn: number): void {
    this.material.uniforms.uTurn.value = turn;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.moonMap.dispose();
  }
}
