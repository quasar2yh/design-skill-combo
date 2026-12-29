// 하늘 배경: 그러데이션 + 해 + 별 + 노을에 물드는 권운
import { ShaderMaterial, Mesh, BufferGeometry, BufferAttribute } from 'three';
import { U, GLSL_BASE } from './common.js';

export function makeSky(tex) {
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = new ShaderMaterial({
    uniforms: { ...U, uNoise: { value: tex.noise } }, depthWrite: false,
    vertexShader: /* glsl */`uniform vec3 uRayF, uRayR, uRayU; varying vec3 vD; void main() { vD = uRayF + uRayR * position.x + uRayU * position.y; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
    fragmentShader: GLSL_BASE + /* glsl */`
    uniform sampler2D uNoise; uniform vec3 uCirrus; uniform float uStars, uSunDisc, uSunR; varying vec3 vD;
    float stars(vec3 d) {
      vec3 p = d * 170.0, i = floor(p), f = fract(p) - 0.5; float h = hash13(i); if (h < 0.982) return 0.0;
      vec3 o = (vec3(hash13(i + 7.1), hash13(i + 3.7), hash13(i + 9.3)) - 0.5) * 0.5; float r = length(f - o), b = (h - 0.982) / 0.018;
      return (1.0 - smoothstep(0.0, 0.16, r)) * (0.25 + 2.6 * b * b * b) * (0.75 + 0.25 * sin(uTime * (3.0 + 5.0 * b) + h * 900.0));
    }
    void main() {
      vec3 d = normalize(vD), col = skyGrad(d); float m = max(dot(d, uSunDir), 0.0);
      if (d.y > 0.005) {
        if (uStars > 0.001) col += uStars * stars(d) * vec3(0.80, 0.88, 1.0) * smoothstep(0.02, 0.30, d.y);
        // 높은 권운: 한 방향으로 길게 흩어진 결
        vec2 p = d.xz / (d.y + 0.10); p = mat2(0.94, 0.34, -0.34, 0.94) * p + vec2(uTime * 0.0035, 0.0);
        float w = textureLod(uNoise, p * 0.055, 0.0).r, a = texture(uNoise, p * vec2(0.050, 0.155) + w * 0.13).r, b = texture(uNoise, p * vec2(0.16, 0.52) + w * 0.10 + 0.4).r, c = texture(uNoise, p * vec2(0.42, 0.9) + 0.7).r;
        float f = smoothstep(0.46, 0.86, a * 0.62 + b * 0.32 + c * 0.12 + (w - 0.5) * 0.35) * smoothstep(0.02, 0.16, d.y) * (1.0 - smoothstep(0.45, 0.95, d.y));
        vec3 lit = uCirrus * (0.40 + 1.5 * pow(m, 3.0) + 2.2 * pow(m, 22.0)) + uMidA * 0.25;
        col = mix(col, lit, f * 0.62);
      }
      // 해
      float ang = acos(clamp(dot(d, uSunDir), -1.0, 1.0)), R = uSunR;
      float disc = 1.0 - smoothstep(R * 0.90, R, ang), limb = 0.55 + 0.45 * sqrt(max(1.0 - pow(ang / R, 2.0), 0.0));
      col += uSunDisc * disc * limb * smoothstep(-0.0035, 0.0025, d.y) * mix(vec3(1.0, 0.36, 0.09), vec3(1.0, 0.78, 0.48), sat(uSunDir.y * 9.0));
      gl_FragColor = vec4(col, 1.0);
    }`,
  });
  const mesh = new Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 100;
  return mesh;
}
