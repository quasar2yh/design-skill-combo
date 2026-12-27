import * as THREE from 'three';

/**
 * MeshStandardMaterial에 프레넬 림(달빛 하이라이트)을 더한다.
 * 실루엣 가장자리가 배경보다 밝아져 먼 거리에서도 모양이 읽힌다.
 */
export function addRim(material, { color = 0xcfe3ff, strength = 0.6, power = 2.6, topBoost = 0.0 } = {}) {
  const uniforms = {
    uRimColor: { value: new THREE.Color(color) },
    uRimStrength: { value: strength },
    uRimPower: { value: power },
    uTopBoost: { value: topBoost },
  };
  material.userData.rimUniforms = uniforms;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader =
      'uniform vec3 uRimColor;\nuniform float uRimStrength;\nuniform float uRimPower;\nuniform float uTopBoost;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          float facing = saturate(dot(normal, normalize(vViewPosition)));
          float rim = pow(1.0 - facing, uRimPower);
          // extra moonlight highlight on upward-facing faces
          float top = saturate(normal.y) * uTopBoost;
          totalEmissiveRadiance += uRimColor * (rim * uRimStrength + top);
        }`,
      );
  };
  material.customProgramCacheKey = () => `rim-${strength}-${power}-${topBoost}`;
  return material;
}

/** 지오메트리 전체에 단색 버텍스 컬러를 칠한다(병합 전용). */
export function paint(geometry, color) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.deleteAttribute('uv');
  const c = new THREE.Color(color);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
}

/** 버텍스마다 함수로 색을 정한다: fn(x,y,z) → THREE.Color */
export function paintBy(geometry, fn) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.deleteAttribute('uv');
  const p = g.attributes.position;
  const arr = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const c = fn(p.getX(i), p.getY(i), p.getZ(i));
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
}

/** 역방향 껍질(inverted hull) 윤곽선 지오메트리: 바운딩 박스 기준 축별로 두께만큼 키운다. */
export function hullGeometry(geometry, thickness = 0.06) {
  const g = geometry.clone();
  g.computeBoundingBox();
  const bb = g.boundingBox;
  const c = new THREE.Vector3();
  const s = new THREE.Vector3();
  bb.getCenter(c);
  bb.getSize(s);
  g.translate(-c.x, -c.y, -c.z);
  g.scale(1 + (2 * thickness) / Math.max(s.x, 0.01), 1 + (2 * thickness) / Math.max(s.y, 0.01), 1 + (2 * thickness) / Math.max(s.z, 0.01));
  g.translate(c.x, c.y, c.z);
  if (g.attributes.color) g.deleteAttribute('color');
  return g;
}

/** 부드러운 원형 글로우 스프라이트 텍스처 */
export function makeGlowTexture(size = 64) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.12)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 크기 감쇠 + 개별 색/알파를 가진 포인트 머티리얼(파티클, 반딧불 후광, 배경 반딧불 공용).
 * attributes: position, aColor(vec3, HDR 허용), aSize(m), aAlpha
 */
export function makePointsMaterial({ additive = true, flicker = 0 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uScale: { value: 400 },
      uTime: { value: 0 },
      uFlicker: { value: flicker },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aAlpha;
      uniform float uScale;
      uniform float uTime;
      uniform float uFlicker;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float f = 1.0 - uFlicker + uFlicker * (0.55 + 0.45 * sin(uTime * 3.1 + position.x * 7.3 + position.z * 3.7));
        vColor = aColor;
        vAlpha = aAlpha * f * smoothstep(1.5, 5.5, -mv.z);
        gl_PointSize = aSize * uScale / max(-mv.z, 0.1);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p) * 2.0;
        float a = smoothstep(1.0, 0.0, d);
        a *= a;
        if (a * vAlpha < 0.003) discard;
        ${additive ? 'gl_FragColor = vec4(vColor * a * vAlpha, 1.0);' : 'gl_FragColor = vec4(vColor, a * vAlpha);'}
      }`,
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}
