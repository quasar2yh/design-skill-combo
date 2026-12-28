/**
 * 실행할 때 만드는 텍스처. 외부 이미지 파일은 쓰지 않는다.
 *  - 땅, 나무껍질, 달: GPU에서 타일형 노이즈로 굽는다(밉맵 포함).
 *  - 솔잎, 고사리, 잎사귀: 캔버스에 그린 알파 카드.
 */
import * as THREE from 'three';
import { Rng, lerp } from '../core/math.js';

const NOISE_GLSL = /* glsl */ `
precision highp float;
precision highp int;
varying vec2 vUv;
uvec3 pcg(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
vec3 hash3(ivec2 c, int seed) { return vec3(pcg(uvec3(c.x + 8192, c.y + 8192, seed + 64))) / 4294967295.0; }
ivec2 wrapCell(ivec2 c, ivec2 p) { return ivec2(mod(vec2(c), vec2(p))); }
float vnoise(vec2 p, ivec2 per, int seed) {
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash3(wrapCell(i, per), seed).x;
  float b = hash3(wrapCell(i + ivec2(1, 0), per), seed).x;
  float c = hash3(wrapCell(i + ivec2(0, 1), per), seed).x;
  float d = hash3(wrapCell(i + ivec2(1, 1), per), seed).x;
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 uv, ivec2 per, int oct, int seed) {
  float s = 0.0, a = 0.5, n = 0.0;
  for (int i = 0; i < oct; i++) {
    s += a * vnoise(uv * vec2(per), per, seed + i * 17);
    n += a; a *= 0.5; per *= 2;
  }
  return s / n;
}
// x: F1, y: F2, z: 가장 가까운 칸의 난수
vec3 worley(vec2 uv, ivec2 per, int seed) {
  vec2 p = uv * vec2(per);
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  vec3 r = vec3(9.0, 9.0, 0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 g = ivec2(x, y);
    vec3 h = hash3(wrapCell(i + g, per), seed);
    float d = length(vec2(g) + h.xy * 0.86 + 0.07 - f);
    if (d < r.x) { r.y = r.x; r.x = d; r.z = h.z; } else if (d < r.y) r.y = d;
  }
  return r;
}
`;

const QUAD_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const FRAG = {
  // R,G: 부드러운 fbm 두 종류, B: 세포 노이즈, A: 잔 노이즈
  noise: /* glsl */ `
    void main() {
      float a = fbm(vUv, ivec2(6), 5, 3);
      float b = fbm(vUv, ivec2(9), 5, 71);
      vec3 w = worley(vUv, ivec2(9), 11);
      float c = fbm(vUv, ivec2(48), 3, 131);
      gl_FragColor = vec4(a, b, clamp(w.x, 0.0, 1.0), c);
    }`,

  // 다져진 흙길: 잔돌과 마른 솔잎이 박혀 있다. 출력 (톤, 솔잎, 잔돌, 높이)
  dirt: /* glsl */ `
    void main() {
      float soil = fbm(vUv, ivec2(5), 6, 5);
      float fine = fbm(vUv, ivec2(40), 4, 23);
      float h = 0.34 + 0.26 * (soil - 0.5) + 0.16 * (fine - 0.5);
      float tone = 0.5 + 0.55 * (soil - 0.5) + 0.35 * (fine - 0.5);
      float stones = 0.0;
      for (int l = 0; l < 3; l++) {
        ivec2 per = ivec2(l == 0 ? 11 : l == 1 ? 23 : 47);
        vec2 p = vUv * vec2(per);
        ivec2 i = ivec2(floor(p));
        vec2 f = fract(p);
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
          ivec2 g = ivec2(x, y);
          ivec2 c = wrapCell(i + g, per);
          vec3 r = hash3(c, 40 + l * 7);
          vec3 q = hash3(c, 90 + l * 7);
          if (r.z > (l == 0 ? 0.16 : l == 1 ? 0.24 : 0.34)) continue;
          vec2 d = vec2(g) + 0.2 + r.xy * 0.6 - f;
          float an = q.x * 6.2831;
          d = mat2(cos(an), -sin(an), sin(an), cos(an)) * d;
          d.y *= 1.25 + q.y * 0.7;
          float R = 0.17 + q.z * 0.2;
          float k = 1.0 - dot(d, d) / (R * R);
          if (k > 0.0) {
            float dome = sqrt(k) * R / float(l == 0 ? 3 : l == 1 ? 5 : 9);
            h = max(h, 0.34 + dome * 3.4);
            float m = smoothstep(0.0, 0.25, k);
            stones = max(stones, m);
            tone = mix(tone, 0.42 + q.y * 0.45, m * 0.8);
          }
        }
      }
      float needle = 0.0;
      ivec2 per = ivec2(17);
      vec2 p = vUv * vec2(per);
      ivec2 i = ivec2(floor(p));
      vec2 f = fract(p);
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) for (int n = 0; n < 3; n++) {
        ivec2 g = ivec2(x, y);
        vec3 r = hash3(wrapCell(i + g, per), 200 + n);
        if (fract(r.z * 7.0) < 0.35) continue;
        float an = r.z * 6.2831;
        vec2 dir = vec2(cos(an), sin(an));
        vec2 d = f - vec2(g) - r.xy;
        float t = clamp(dot(d, dir), -0.42, 0.42);
        float dist = length(d - dir * t);
        needle = max(needle, smoothstep(0.03, 0.012, dist));
      }
      needle *= 0.9 - stones * 0.6;
      h += needle * 0.06;
      gl_FragColor = vec4(clamp(tone, 0.0, 1.0), needle, stones, clamp(h, 0.0, 1.0));
    }`,

  // 숲 바닥: 이끼 방석 위에 낙엽이 겹쳐 있다. 출력 (톤, 낙엽, 이끼, 높이)
  floor: /* glsl */ `
    void main() {
      vec3 w = worley(vUv, ivec2(8), 7);
      float cushion = sqrt(clamp(1.0 - w.x * 1.05, 0.0, 1.0));
      float fuzz = fbm(vUv, ivec2(64), 3, 31);
      float broad = fbm(vUv, ivec2(4), 5, 51);
      float moss = smoothstep(0.38, 0.62, broad + (cushion - 0.5) * 0.35);
      float h = 0.24 + moss * (0.24 * cushion + 0.08) + 0.2 * (fuzz - 0.5) * (0.4 + moss * 0.6);
      float tone = 0.32 + 0.34 * cushion * moss + 0.42 * (fuzz - 0.5);
      float leaf = 0.0;
      for (int l = 0; l < 4; l++) {
        ivec2 per = ivec2(9 + l * 3);
        vec2 p = vUv * vec2(per);
        ivec2 i = ivec2(floor(p));
        vec2 f = fract(p);
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
          ivec2 g = ivec2(x, y);
          ivec2 c = wrapCell(i + g, per);
          vec3 r = hash3(c, 300 + l);
          vec3 q = hash3(c, 340 + l);
          if (q.z < 0.3 + moss * 0.42) continue;
          vec2 d = f - vec2(g) - r.xy;
          float an = r.z * 6.2831;
          d = mat2(cos(an), -sin(an), sin(an), cos(an)) * d;
          float L = 0.3 + q.x * 0.24;
          float t = d.x / L;
          float width = L * 0.42 * (1.0 - t * t) * (1.0 - 0.35 * t);
          float s = width - abs(d.y);
          if (abs(t) < 1.0 && s > 0.0) {
            float edge = smoothstep(0.0, 0.035, s);
            float rib = smoothstep(0.022, 0.0, abs(d.y));
            float curl = 0.5 + 0.5 * sin(t * 2.4 + q.y * 6.0);
            h = mix(h, 0.46 + float(l) * 0.05 + curl * 0.13 - rib * 0.05, edge);
            tone = mix(tone, 0.24 + q.y * 0.6 - rib * 0.12, edge);
            leaf = mix(leaf, 0.35 + q.x * 0.65, edge);
          }
        }
      }
      gl_FragColor = vec4(clamp(tone, 0.0, 1.0), leaf, moss * (1.0 - leaf), clamp(h, 0.0, 1.0));
    }`,

  // 소나무 껍질: 세로로 길게 갈라진 거북등. 가장자리는 해지고, 조각끼리 군데군데 이어진다.
  // 출력 (톤, 이끼 자리, 갈라진 틈, 높이)
  bark: /* glsl */ `
    void main() {
      vec2 warp = vec2(fbm(vUv, ivec2(3, 3), 4, 9), fbm(vUv, ivec2(3, 3), 4, 19)) - 0.5;
      vec2 fray = vec2(fbm(vUv, ivec2(17, 13), 3, 101), fbm(vUv, ivec2(17, 13), 3, 111)) - 0.5;
      vec2 uv = vUv + warp * vec2(0.24, 0.1) + fray * vec2(0.06, 0.055);
      vec3 plate = worley(uv, ivec2(6, 7), 13);
      vec3 flake = worley(uv + warp * 0.05, ivec2(17, 18), 29);
      float joined = smoothstep(0.46, 0.64, fbm(vUv, ivec2(7, 6), 3, 57));
      float crack = smoothstep(0.0, 0.26, plate.y - plate.x + joined * 0.2);
      float layer = smoothstep(0.0, 0.34, flake.y - flake.x);
      float grain = fbm(uv, ivec2(34, 9), 4, 43);
      float h = 0.1 + crack * (0.44 + 0.24 * plate.z) + crack * layer * 0.16 + (grain - 0.5) * 0.36 * crack;
      float tone = 0.14 + crack * (0.27 + 0.36 * plate.z) + (grain - 0.5) * 0.66 + layer * 0.09 * crack;
      float lichen = smoothstep(0.55, 0.75, fbm(vUv, ivec2(4, 5), 5, 77));
      gl_FragColor = vec4(clamp(tone, 0.0, 1.0), lichen, 1.0 - crack, clamp(h, 0.0, 1.0));
    }`,

  // 쓰러진 나무: 길이를 따라 깊게 갈라진 껍질과, 껍질이 벗겨져 드러난 속살. 출력 (톤, 이끼 자리, 속살, 높이)
  log: /* glsl */ `
    void main() {
      vec2 warp = vec2(fbm(vUv, ivec2(4, 5), 4, 9), fbm(vUv, ivec2(5, 4), 4, 19)) - 0.5;
      vec2 uv = vUv + warp * vec2(0.13, 0.12);
      vec3 ridge = worley(uv, ivec2(15, 6), 13);
      vec3 flake = worley(uv + warp * 0.05, ivec2(26, 23), 29);
      float fiber = fbm(uv, ivec2(72, 9), 4, 43);
      float furrow = smoothstep(0.02, 0.36, ridge.y - ridge.x);
      float check = smoothstep(0.0, 0.18, flake.y - flake.x);
      float h = 0.14 + furrow * (0.46 + 0.22 * ridge.z) * (0.84 + 0.16 * check) + (fiber - 0.5) * 0.36;
      float tone = 0.08 + furrow * (0.26 + 0.34 * ridge.z) + (fiber - 0.5) * 0.75 - (1.0 - check) * 0.07;

      float grain = fbm(uv, ivec2(88, 5), 4, 87);
      vec3 split = worley(uv, ivec2(8, 2), 91);
      float dry = smoothstep(0.0, 0.05, split.y - split.x);
      float torn = fbm(vUv, ivec2(3, 5), 5, 61) + (fiber - 0.5) * 0.16;
      float bare = smoothstep(0.572, 0.594, torn);
      h = mix(h, 0.17 + (grain - 0.5) * 0.18 - (1.0 - dry) * 0.13, bare);
      tone = mix(tone, 0.56 + (grain - 0.5) * 1.1 - (1.0 - dry) * 0.42, bare);
      // 벗겨진 자리의 가장자리에는 껍질 두께만큼 그늘이 진다.
      tone *= 1.0 - 0.6 * smoothstep(0.545, 0.575, torn) * (1.0 - smoothstep(0.594, 0.63, torn));

      float lichen = smoothstep(0.52, 0.74, fbm(vUv, ivec2(5, 6), 5, 77)) * (1.0 - bare);
      gl_FragColor = vec4(clamp(tone, 0.0, 1.0), lichen, bare, clamp(h, 0.0, 1.0));
    }`,

  // 자작나무 껍질: 흰 바탕에 가로로 찢어진 검은 눈
  birch: /* glsl */ `
    void main() {
      float paper = fbm(vUv, ivec2(5, 30), 4, 5);
      float broad = fbm(vUv, ivec2(3, 5), 4, 15);
      float mark = 0.0;
      for (int l = 0; l < 2; l++) {
        ivec2 per = l == 0 ? ivec2(5, 26) : ivec2(3, 9);
        vec2 p = vUv * vec2(per);
        ivec2 i = ivec2(floor(p));
        vec2 f = fract(p);
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
          ivec2 g = ivec2(x, y);
          vec3 r = hash3(wrapCell(i + g, per), 60 + l * 9);
          if (r.z < (l == 0 ? 0.42 : 0.62)) continue;
          vec2 d = f - vec2(g) - r.xy;
          float L = (l == 0 ? 0.2 : 0.42) + r.z * 0.28;
          float t = d.x / L;
          float th = (l == 0 ? 0.13 : 0.2) * (1.0 - t * t);
          if (abs(t) < 1.0) mark = max(mark, smoothstep(th, th * 0.35, abs(d.y + 0.1 * t * t)));
        }
      }
      float h = 0.6 + (paper - 0.5) * 0.3 - mark * 0.35;
      float tone = clamp(0.78 + (paper - 0.5) * 0.3 + (broad - 0.5) * 0.4, 0.0, 1.0) * (1.0 - mark * 0.86);
      gl_FragColor = vec4(tone, 0.0, mark, h);
    }`,

  // 보름달: 바다(어두운 평원)와 광조가 있는 원반
  moon: /* glsl */ `
    float blob(vec2 p, vec2 c, vec2 r, float n) {
      vec2 d = (p - c) / r;
      return smoothstep(1.15, 0.55, length(d) + (n - 0.5) * 0.9);
    }
    void main() {
      vec2 p = vUv * 2.0 - 1.0;
      float r = length(p);
      vec2 s = p / max(sqrt(max(1.0 - r * r, 0.0)) * 0.55 + 0.6, 0.2);
      float n = fbm(s * 0.5 + 0.5, ivec2(5), 6, 4);
      float n2 = fbm(s * 0.5 + 0.5, ivec2(14), 5, 44);
      float mare = 0.0;
      mare = max(mare, blob(p, vec2(-0.38, 0.40), vec2(0.36, 0.30), n));
      mare = max(mare, blob(p, vec2(0.10, 0.44), vec2(0.22, 0.20), n));
      mare = max(mare, blob(p, vec2(0.32, 0.20), vec2(0.27, 0.23), n));
      mare = max(mare, blob(p, vec2(0.52, -0.02), vec2(0.18, 0.22), n));
      mare = max(mare, blob(p, vec2(0.40, -0.24), vec2(0.15, 0.13), n) * 0.8);
      mare = max(mare, blob(p, vec2(-0.52, 0.02), vec2(0.34, 0.42), n) * 0.92);
      mare = max(mare, blob(p, vec2(-0.26, -0.34), vec2(0.24, 0.18), n) * 0.85);
      mare = max(mare, blob(p, vec2(0.70, 0.30), vec2(0.10, 0.13), n) * 0.9);
      float tone = 0.90 - 0.42 * mare + (n2 - 0.5) * 0.20;
      vec2 ty = p - vec2(-0.08, -0.66);
      float a = atan(ty.y, ty.x);
      float rays = pow(0.5 + 0.5 * sin(a * 9.0 + n * 5.0), 3.0) * smoothstep(0.75, 0.05, length(ty)) * smoothstep(0.03, 0.09, length(ty));
      tone += rays * 0.13 + smoothstep(0.06, 0.02, length(ty)) * 0.12;
      for (int l = 0; l < 2; l++) {
        vec3 w = worley(s * 0.5 + 0.5, ivec2(9 + l * 9), 21 + l);
        float rim = smoothstep(0.30, 0.22, w.x) * smoothstep(0.12, 0.2, w.x) * step(0.55, w.z);
        tone += rim * 0.07 * (1.0 - mare * 0.6);
      }
      tone *= mix(0.80, 1.0, sqrt(max(1.0 - r * r, 0.0)));
      float alpha = smoothstep(1.0, 0.985, r);
      gl_FragColor = vec4(vec3(tone) * vec3(1.0, 0.985, 0.95), alpha);
    }`,
};

// 높이에서 법선, 오목함(AO), 거칠기 보정을 뽑는다.
const NORMAL_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uSrc;
uniform vec2 uTexel;
uniform vec2 uStrength;
float H(vec2 o) { return texture2D(uSrc, vUv + o * uTexel).a; }
void main() {
  float c = H(vec2(0.0));
  float dx = (H(vec2(1.0, 0.0)) - H(vec2(-1.0, 0.0))) * uStrength.x;
  float dy = (H(vec2(0.0, 1.0)) - H(vec2(0.0, -1.0))) * uStrength.y;
  float avg = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.7854;
    avg += H(vec2(cos(a), sin(a)) * 5.0) + H(vec2(cos(a), sin(a)) * 13.0);
  }
  float ao = clamp(1.0 - (avg / 16.0 - c) * 2.6, 0.25, 1.0);
  vec3 n = normalize(vec3(-dx, -dy, 1.0));
  gl_FragColor = vec4(n.xy * 0.5 + 0.5, ao, clamp(0.5 + (c - 0.5) * 0.8, 0.0, 1.0));
}`;

class Baker {
  constructor(renderer, anisotropy) {
    this.renderer = renderer;
    this.anisotropy = Math.min(anisotropy, renderer.capabilities.getMaxAnisotropy());
    this.scene = new THREE.Scene();
    this.camera = new THREE.Camera();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  draw(fragmentShader, uniforms, target) {
    const material = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    });
    this.quad.material = material;
    const previous = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(previous);
    material.dispose();
  }

  target(width, height, type, mipmaps) {
    const rt = new THREE.WebGLRenderTarget(width, height, {
      type,
      depthBuffer: false,
      generateMipmaps: mipmaps,
      minFilter: mipmaps ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
    });
    rt.texture.anisotropy = mipmaps ? this.anisotropy : 1;
    return rt;
  }

  color(name, width, height = width) {
    const rt = this.target(width, height, THREE.UnsignedByteType, true);
    this.draw(NOISE_GLSL + FRAG[name], {}, rt);
    return rt.texture;
  }

  /** 색/마스크 맵과 법선 맵을 한 쌍으로 굽는다. */
  surface(name, width, height, strength) {
    const source = this.target(width, height, THREE.HalfFloatType, false);
    this.draw(NOISE_GLSL + FRAG[name], {}, source);
    const map = this.target(width, height, THREE.UnsignedByteType, true);
    this.draw(
      'precision highp float; varying vec2 vUv; uniform sampler2D uSrc; void main() { gl_FragColor = texture2D(uSrc, vUv); }',
      { uSrc: { value: source.texture } },
      map,
    );
    const normal = this.target(width, height, THREE.UnsignedByteType, true);
    this.draw(
      NORMAL_FRAG,
      {
        uSrc: { value: source.texture },
        uTexel: { value: new THREE.Vector2(1 / width, 1 / height) },
        uStrength: { value: new THREE.Vector2(strength[0], strength[1]) },
      },
      normal,
    );
    source.dispose();
    return { map: map.texture, normal: normal.texture };
  }

  dispose() {
    this.quad.geometry.dispose();
  }
}

/** 캔버스 그림을 (톤, 톤, 톤, 알파) 텍스처로 바꾼다. 투명한 곳에도 톤을 채워 검은 테두리를 막는다. */
function cardTexture(width, height, draw, anisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  draw(ctx, width, height);
  const image = ctx.getImageData(0, 0, width, height);
  const px = image.data;
  let sum = 0;
  let weight = 0;
  for (let i = 0; i < px.length; i += 4) {
    sum += px[i] * px[i + 3];
    weight += px[i + 3];
  }
  const mean = weight ? sum / weight : 128;
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 8) px[i] = px[i + 1] = px[i + 2] = mean;
  }
  const texture = new THREE.DataTexture(new Uint8Array(px.buffer), width, height, THREE.RGBAFormat);
  texture.flipY = true;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

const gray = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;

/** 솔가지: 짧은 가지 끝마다 솔잎이 부채처럼 퍼진다. 2x2 아틀라스. */
function drawPine(ctx, W, H) {
  const rng = new Rng(77);
  ctx.lineCap = 'round';
  for (let v = 0; v < 4; v++) {
    const ox = (v % 2) * (W / 2);
    const oy = Math.floor(v / 2) * (H / 2);
    const S = W / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, S, S);
    ctx.clip();
    ctx.translate(ox + S / 2, oy + S * 0.97);
    const bursts = [];
    const arms = 5 + rng.int(0, 1);
    for (let i = 0; i < arms; i++) {
      const a = -Math.PI / 2 + (i - (arms - 1) / 2) * 0.46 + rng.range(-0.1, 0.1);
      const len = S * rng.range(0.4, 0.6) * (1 - Math.abs(i - (arms - 1) / 2) * 0.05);
      const mx = Math.cos(a) * len * 0.5 + rng.range(-8, 8);
      const my = Math.sin(a) * len * 0.5;
      const x = Math.cos(a) * len;
      const y = Math.sin(a) * len * 0.95;
      ctx.strokeStyle = gray(60);
      ctx.lineWidth = S * 0.014;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(mx, my, x, y);
      ctx.stroke();
      bursts.push([x, y, a], [mx * 1.15, my * 1.1, a]);
    }
    for (const [bx, by, a] of bursts) {
      const count = 40;
      for (let n = 0; n < count; n++) {
        const spread = rng.range(-1.9, 1.9);
        const dir = a + spread;
        const len = S * rng.range(0.17, 0.27) * (1 - Math.abs(spread) * 0.14);
        const bend = rng.range(-0.22, 0.22);
        ctx.strokeStyle = gray(rng.range(110, 255));
        ctx.lineWidth = S * rng.range(0.008, 0.0125);
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(
          bx + Math.cos(dir + bend) * len * 0.55,
          by + Math.sin(dir + bend) * len * 0.55,
          bx + Math.cos(dir) * len,
          by + Math.sin(dir) * len,
        );
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

/** 잎 한 장(끝이 뾰족한 타원) */
function leafPath(ctx, len, width) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(width, -len * 0.25, width * 0.8, -len * 0.7, 0, -len);
  ctx.bezierCurveTo(-width * 0.8, -len * 0.7, -width, -len * 0.25, 0, 0);
  ctx.closePath();
}

/** 활엽 가지: 자작나무와 덤불이 함께 쓴다. */
function drawTwig(ctx, W, H) {
  const rng = new Rng(19);
  for (let v = 0; v < 4; v++) {
    const S = W / 2;
    ctx.save();
    ctx.translate((v % 2) * S + S / 2, Math.floor(v / 2) * (H / 2) + S * 0.98);
    ctx.lineCap = 'round';
    for (let b = 0; b < 4; b++) {
      const a = (b - 1.5) * 0.42 + rng.range(-0.1, 0.1);
      const len = S * rng.range(0.72, 0.92);
      const ex = Math.sin(a) * len;
      const ey = -Math.cos(a) * len;
      ctx.strokeStyle = gray(48);
      ctx.lineWidth = S * 0.01;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(ex * 0.35, ey * 0.55, ex, ey);
      ctx.stroke();
      for (let l = 0; l < 13; l++) {
        const t = 0.16 + (l / 13) * 0.84;
        const x = 2 * (1 - t) * t * ex * 0.35 + t * t * ex;
        const y = 2 * (1 - t) * t * ey * 0.55 + t * t * ey;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a + (l % 2 ? 1 : -1) * rng.range(0.5, 1.25));
        const tone = rng.range(105, 250);
        ctx.fillStyle = gray(tone);
        leafPath(ctx, S * rng.range(0.1, 0.15), S * rng.range(0.034, 0.05));
        ctx.fill();
        ctx.strokeStyle = gray(tone * 0.66);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -S * 0.1);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }
}

/** 고사리 잎: 가운데 줄기 양쪽으로 깃꼴 조각이 줄어든다. */
function drawFern(ctx, W, H) {
  const rng = new Rng(5);
  ctx.translate(W / 2, H);
  ctx.strokeStyle = gray(90);
  ctx.lineWidth = W * 0.026;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -H * 0.985);
  ctx.stroke();
  const pairs = 25;
  for (let i = 0; i < pairs; i++) {
    const t = i / pairs;
    const y = -H * (0.1 + t * 0.88);
    const len = W * 0.49 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.82)), 0.72);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(0, y);
      ctx.rotate(side * (1.22 - t * 0.35));
      ctx.fillStyle = gray(rng.range(135, 240));
      const lobes = 9;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let l = 0; l < lobes; l++) {
        const u = (l + 0.5) / lobes;
        const w = H * 0.017 * (1 - u * 0.72);
        ctx.quadraticCurveTo(w * 1.7, -len * (u - 0.03), w * 0.5, -len * (u + 0.05));
      }
      ctx.lineTo(0, -len);
      for (let l = lobes - 1; l >= 0; l--) {
        const u = (l + 0.5) / lobes;
        const w = H * 0.017 * (1 - u * 0.72);
        ctx.quadraticCurveTo(-w * 1.7, -len * (u - 0.03), -w * 0.5, -len * (u - 0.06));
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}

/** 댓잎 다발: 길고 뾰족한 잎이 아래로 처진다. */
function drawBamboo(ctx, W, H) {
  const rng = new Rng(41);
  for (let v = 0; v < 4; v++) {
    const S = W / 2;
    ctx.save();
    ctx.translate((v % 2) * S + S / 2, Math.floor(v / 2) * (H / 2) + S * 0.98);
    for (let i = 0; i < 26; i++) {
      const t = rng.next();
      const a = rng.range(-1, 1) * (0.55 + t * 0.75);
      const base = S * t * 0.62;
      ctx.save();
      ctx.translate(Math.sin(a * 0.5) * base * 0.8, -Math.cos(a * 0.4) * base);
      ctx.rotate(a * 1.35);
      ctx.fillStyle = gray(rng.range(95, 250));
      leafPath(ctx, S * rng.range(0.26, 0.38), S * rng.range(0.02, 0.031));
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

/**
 * 억새 이삭: 줄기 끝에서 긴 가락이 부채처럼 솟아 한쪽으로 휘고, 가락마다 솜털이 비스듬히 일어난다.
 * 카드 한 장의 실제 크기(0.29 x 0.7 m)에 맞춘 미터 좌표로 그려 늘어나 보이지 않게 한다.
 */
function drawPlume(ctx, W, H) {
  const rng = new Rng(63);
  ctx.lineCap = 'round';
  const line = (tone, alpha, width, x0, y0, x1, y1) => {
    ctx.strokeStyle = gray(tone, alpha);
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x0, -y0);
    ctx.lineTo(x1, -y1);
    ctx.stroke();
  };
  for (let v = 0; v < 2; v++) {
    ctx.save();
    ctx.translate((v + 0.36) * (W / 2), H * 0.995);
    ctx.scale(W / 2 / 0.29, H / 0.7);
    line(95, 1, 0.006, 0, 0, 0.012, 0.36);
    const spikes = 13;
    for (let i = 0; i < spikes; i++) {
      const low = i / (spikes - 1);
      let x = 0.012;
      let y = lerp(0.37, 0.2, low);
      let angle = (i % 2 ? 1 : -1) * rng.range(0.04, 0.34) * (0.4 + low);
      const length = rng.range(0.2, 0.3) * lerp(1, 0.86, low);
      const sweep = rng.range(0.55, 1.25);
      const steps = 34;
      for (let k = 0; k < steps; k++) {
        const u = k / steps;
        const nx = x + (Math.sin(angle) * length) / steps;
        const ny = y + (Math.cos(angle) * length) / steps;
        line(rng.range(110, 160), 1, 0.0032, x, y, nx, ny);
        const fluff = Math.min(1, 0.45 + u * 2) * (1 - 0.45 * u);
        for (const side of [-1, 1, rng.sign()]) {
          const a = angle + side * rng.range(0.2, 0.75);
          const l = rng.range(0.016, 0.034) * fluff;
          line(rng.range(165, 255), 0.8, rng.range(0.0018, 0.0028), x, y, x + Math.sin(a) * l, y + Math.cos(a) * l);
        }
        x = nx;
        y = ny;
        angle += (sweep * 2 * (u + 0.5 / steps)) / steps;
      }
    }
    ctx.restore();
  }
}

/** 나무에서 늘어진 덩굴과 이끼 가닥 */
function drawVine(ctx, W, H) {
  const rng = new Rng(8);
  for (let i = 0; i < 9; i++) {
    let x = W * (0.12 + 0.76 * (i / 8)) + rng.range(-8, 8);
    const len = H * rng.range(0.45, 0.97);
    ctx.strokeStyle = gray(95);
    ctx.lineWidth = W * 0.012;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    const points = [];
    for (let y = 0; y < len; y += 14) {
      x += rng.range(-2.4, 2.4);
      ctx.lineTo(x, y);
      points.push([x, y]);
    }
    ctx.stroke();
    points.forEach(([px, py], k) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.PI + (k % 2 ? 1 : -1) * rng.range(0.5, 1.2));
      ctx.fillStyle = gray(rng.range(110, 230));
      leafPath(ctx, W * rng.range(0.06, 0.1), W * rng.range(0.026, 0.042));
      ctx.fill();
      ctx.restore();
    });
  }
}

/** anisotropy: 비스듬히 보이는 길바닥을 또렷하게 하는 정도. CPU로 그릴 때는 1로 두어야 빠르다. */
export function createTextures(renderer, anisotropy = 8) {
  const baker = new Baker(renderer, anisotropy);
  const card = (width, height, draw) => cardTexture(width, height, draw, Math.min(4, baker.anisotropy));
  const textures = {
    noise: baker.color('noise', 256),
    moon: baker.color('moon', 512),
    dirt: baker.surface('dirt', 1024, 1024, [7, 7]),
    floor: baker.surface('floor', 1024, 1024, [6, 6]),
    bark: baker.surface('bark', 512, 1024, [5, 5]),
    log: baker.surface('log', 512, 1024, [4.6, 5]),
    birch: baker.surface('birch', 512, 1024, [2.2, 2.2]),
    pine: card(512, 512, drawPine),
    twig: card(512, 512, drawTwig),
    bamboo: card(512, 512, drawBamboo),
    fern: card(128, 512, drawFern),
    plume: card(256, 512, drawPlume),
    vine: card(256, 512, drawVine),
  };
  baker.dispose();
  return textures;
}
