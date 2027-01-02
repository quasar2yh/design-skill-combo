// 표면 텍스처를 시작할 때 GPU 에서 한 번 굽는다. 내려받는 이미지 파일이 없다.
import * as THREE from 'three';
import { NOISE, PRECISION } from './glsl.js';

const VS = /* glsl */ `out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

// 타일링되는 잡음들 + 층별 표면 함수
const SURF = /* glsl */ `
${PRECISION}
${NOISE}
in vec2 vUv;
uniform float uRes;

float vn(vec2 p, float per) {
  vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
  #define H(a) hash12(mod(i + a, per) + 17.3)
  return mix(mix(H(vec2(0, 0)), H(vec2(1, 0)), f.x), mix(H(vec2(0, 1)), H(vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p, float per, int o) { float a = .5, s = 0., n = 0.; for (int i = 0; i < o; i++) { s += a * vn(p, per); n += a; p *= 2.; per *= 2.; a *= .5; } return s / n; }
// 셀 잡음: x 가장 가까운 거리, y 두번째와의 차, z 셀 난수
vec3 cell(vec2 p, float per) {
  vec2 i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y); vec2 h = hash22(mod(i + g, per) + 3.1); float d = length(g + h - f);
    if (d < a) { b = a; a = d; id = hash12(mod(i + g, per) + 9.7); } else if (d < b) b = d;
  }
  return vec3(a, b - a, id);
}
float line(float d, float w) { return 1. - smoothstep(w * .5, w, abs(d)); }

// 알베도(rgb), 거칠기, 높이
void surf(vec2 u, out vec3 al, out float ro, out float h) {
  al = vec3(.4); ro = .8; h = .5;
  #if LAYER == 0
  { // 콘크리트: 거푸집 줄, 기포, 물때
    float big = fbm(u * 3., 3., 5), fine = fbm(u * 40., 40., 4);
    float pores = smoothstep(.17, .05, cell(u * 46., 46.).x) * step(.72, cell(u * 46., 46.).z);
    float seam = max(line(fract(u.y * 2.) - .5, .004), line(fract(u.x * 2. + .25) - .5, .003));
    float crack = smoothstep(.02, .0, abs(fbm(u * 5. + 3.7, 5., 5) - .5)) * smoothstep(.52, .62, fbm(u * 3. + 9., 3., 3));
    vec2 tie = abs(fract(u * vec2(2., 4.) + vec2(.0, .25)) - .5); float hole = smoothstep(.03, .02, length(tie * vec2(1., .5)));
    float streak = fbm(vec2(u.x * 24., u.y * 2.), 24., 4) * .6 + fbm(vec2(u.x * 60., u.y * 1.), 60., 2) * .4;
    float stain = smoothstep(.45, .75, streak) * smoothstep(.3, .7, big);
    al = vec3(.36, .355, .34) * (.72 + .5 * big) * (.88 + .24 * fine);
    al *= 1. - .38 * stain - .5 * crack - .35 * pores - .3 * seam - .6 * hole;
    al = mix(al, al * vec3(.82, .9, .78), smoothstep(.55, .8, fbm(u * 4. + 5., 4., 4)) * .6);
    h = .6 + .16 * (big - .5) + .1 * (fine - .5) - .28 * pores - .3 * seam - .3 * crack - .5 * hole;
    ro = .86 - .3 * stain + .08 * fine;
  }
  #elif LAYER == 1
  { // 타일 외벽: 낱장마다 기울기가 달라 반사가 부서진다
    vec2 n = vec2(6., 20.); vec2 p = u * n; p.x += step(1., mod(p.y, 2.)) * .5;
    vec2 id = mod(floor(p), n); vec2 f = fract(p); vec3 r = hash32(id + 5.);
    vec2 e = min(f, 1. - f) / vec2(n.y / n.x, 1.) * vec2(3.333, 1.); e = min(f, 1. - f) * vec2(1.2 / n.x, 1.2 / n.y);
    float g = smoothstep(.0022, .0048, min(e.x, e.y));
    float dirt = fbm(u * 5., 5., 5); float fine = fbm(u * 50., 50., 3);
    float chip = step(.965, r.z);
    vec3 t = mix(vec3(.5), vec3(.62), r.x) * mix(vec3(1.), vec3(1.05, .97, .9), r.y);
    t *= .86 + .2 * fine;
    al = mix(vec3(.16, .155, .145), t, g);
    al *= mix(1., .6, smoothstep(.45, .8, dirt) * .7);
    al = mix(al, vec3(.2, .19, .18), chip * g);
    h = .35 + g * (.42 + (f.x - .5) * (r.x - .5) * .34 + (f.y - .5) * (r.y - .5) * .3) - chip * g * .3;
    ro = mix(.92, .2 + .22 * smoothstep(.4, .8, dirt) + .08 * fine, g); ro = mix(ro, .9, chip);
  }
  #elif LAYER == 2
  { // 벽돌
    vec2 n = vec2(8., 24.); vec2 p = u * n; p.x += step(1., mod(p.y, 2.)) * .5;
    vec2 id = mod(floor(p), n); vec2 f = fract(p); vec3 r = hash32(id + 31.);
    float wob = (fbm(u * 60., 60., 3) - .5) * .004;
    vec2 e = min(f, 1. - f) * vec2(1.64 / n.x, 1.64 / n.y);
    float g = smoothstep(.004, .0085, min(e.x, e.y) + wob);
    float fine = fbm(u * 64., 64., 4), dirt = fbm(u * 4. + 2., 4., 5);
    vec3 b = mix(vec3(.27, .115, .075), vec3(.38, .19, .12), r.x); b = mix(b, vec3(.16, .085, .07), step(.82, r.y) * .8);
    b *= .72 + .5 * fine;
    al = mix(vec3(.25, .24, .22) * (.7 + .5 * fine), b, g);
    al *= 1. - .42 * smoothstep(.42, .78, dirt);
    float eff = smoothstep(.6, .8, fbm(u * vec2(7., 3.) + 11., 7., 4)); al = mix(al, vec3(.4, .38, .35), eff * .18);
    h = .3 + g * (.4 + .16 * (r.z - .5)) + .2 * (fine - .5);
    ro = mix(.95, .8, g) - .22 * smoothstep(.5, .8, dirt);
  }
  #elif LAYER == 3
  { // 셔터: 가로 골
    float n = 18.; float y = u.y * n; float f = fract(y);
    float prof = sqrt(max(0., 1. - pow(abs(f - .5) * 2., 2.4)));
    float seam = smoothstep(.07, .0, min(f, 1. - f));
    float fine = fbm(u * 50., 50., 3), big = fbm(u * 3., 3., 4);
    float scr = smoothstep(.66, .72, fbm(vec2(u.x * 90., u.y * 4.), 90., 3)) * .5;
    float rust = smoothstep(.58, .74, fbm(u * 7. + 3., 7., 5)) * .8 + seam * .25 * big;
    al = vec3(.5) * (.8 + .3 * fine); al *= 1. - .3 * smoothstep(.4, .8, big);
    al = mix(al, vec3(.28, .13, .06), clamp(rust, 0., 1.) * .55); al *= 1. - seam * .55;
    h = .2 + .6 * prof + .05 * fine; ro = .46 + .2 * big + .3 * rust - .1 * scr;
  }
  #elif LAYER == 4
  { // 칠한 철판: 긁힘, 녹, 물자국
    float fine = fbm(u * 70., 70., 3), big = fbm(u * 3. + 7., 3., 5);
    float chip = smoothstep(.64, .68, fbm(u * 12., 12., 5));
    float scr = smoothstep(.7, .74, fbm(vec2(u.x * 9. + u.y * 30., u.y * 120. - u.x * 20.), 120., 2)) * .35;
    float run = fbm(vec2(u.x * 40., u.y * 2.), 40., 4);
    al = vec3(.52) * (.86 + .22 * fine); al *= 1. - .3 * smoothstep(.45, .75, run) * smoothstep(.3, .7, big);
    al = mix(al, mix(vec3(.3, .14, .065), vec3(.12, .07, .05), fine), chip * .85); al = mix(al, vec3(.62), scr * .5);
    h = .5 + .05 * (fine - .5) - .22 * chip + .1 * (big - .5) - .06 * scr; ro = .42 + .18 * big + .36 * chip;
  }
  #elif LAYER == 5
  { // 고무/비닐/천
    float w = fbm(u * 6. + .7 * fbm(u * 5., 5., 3), 6., 5); float fine = fbm(u * 90., 90., 2);
    float cr = pow(1. - abs(2. * fbm(u * 8. + 4., 8., 4) - 1.), 3.);
    al = vec3(.5) * (.85 + .3 * fine) * (.8 + .35 * w); h = .4 + .32 * w + .2 * cr + .03 * fine; ro = .55 + .2 * w;
  }
  #elif LAYER == 6
  { // 나무판
    float n = 8.; float x = u.x * n; float id = mod(floor(x), n); float f = fract(x); float r = hash11(id + 2.);
    float gr = fbm(vec2(u.x * 70. + r * 20., u.y * 3. + fbm(u * 4., 4., 3) * 2.), 70., 4);
    float gap = smoothstep(.0, .05, min(f, 1. - f));
    al = mix(vec3(.34, .24, .15), vec3(.56, .42, .28), gr) * (.75 + .4 * r); al *= .35 + .65 * gap;
    h = .3 + .5 * gap + .16 * gr; ro = .6 + .25 * gr;
  }
  #elif LAYER == 7
  { // 아스팔트: 골재 알갱이와 잔금
    vec3 c = cell(u * 300., 300.), c2 = cell(u * 170. + 4., 170.);
    float big = fbm(u * 4., 4., 5), fine = fbm(u * 200., 200., 2);
    float st = smoothstep(.6, .15, c.x), st2 = smoothstep(.55, .12, c2.x) * step(.5, c2.z);
    float crack = smoothstep(.013, .0, abs(fbm(u * 3. + 1.7, 3., 6) - .52)) * smoothstep(.5, .6, fbm(u * 2. + 6., 2., 3));
    al = vec3(.058, .059, .062) * (.55 + .5 * big + .5 * fine); al += vec3(.07, .066, .06) * st2 * c2.z + vec3(.03) * st * c.z;
    al *= 1. - .6 * crack;
    h = .3 + .24 * st * c.z + .3 * st2 * c2.z + .2 * (big - .5) + .1 * fine - .4 * crack; ro = .74 + .16 * fine;
  }
  #endif
}
`;

// 1단계: 층마다 반사색+거칠기와 높이를 한 번에 그린다
const FS_SURF = /* glsl */ `
layout(location = 0) out vec4 o;
layout(location = 1) out vec4 oH;
void main() { vec3 a; float r, h; surf(vUv, a, r, h); o = vec4(sqrt(clamp(a, 0., 1.)), clamp(r, 0., 1.)); oH = vec4(clamp(h, 0., 1.), 0., 0., 1.); }`;

// 2단계: 높이의 차분으로 법선을, 주변 평균과의 차로 오목한 곳의 그늘을 만든다
const FS_NRM = /* glsl */ `
${PRECISION}
in vec2 vUv;
uniform sampler2D uH;
uniform float uScale;
uniform float uRes;
out vec4 o;
float ht(vec2 u) { return textureLod(uH, u, 0.).r; }
void main() {
  float e = 1. / uRes;
  float c = ht(vUv), l = ht(vUv - vec2(e, 0)), r = ht(vUv + vec2(e, 0)), d = ht(vUv - vec2(0, e)), u = ht(vUv + vec2(0, e));
  vec3 n = normalize(vec3((l - r) * uScale, (d - u) * uScale, 1.));
  float far = (ht(vUv + vec2(5. * e, 0)) + ht(vUv - vec2(5. * e, 0)) + ht(vUv + vec2(0, 5. * e)) + ht(vUv - vec2(0, 5. * e))) * .25;
  o = vec4(n.xy * .5 + .5, c, clamp(1. - (far - c) * 1.5, .35, 1.));
}`;

const FS_COPY = /* glsl */ `
${PRECISION}
in vec2 vUv;
uniform sampler2D uH;
out vec4 o;
void main() { o = textureLod(uH, vUv, 0.); }`;

// 2D 잡음 모음: R 큰 fbm, G 다른 fbm, B 세로 물자국, A 백색 잡음
const FS_NOISE = /* glsl */ `
out vec4 o;
void main() {
  float a = fbm(vUv * 4., 4., 7), b = fbm(vUv * 4. + 13., 4., 7);
  float s = fbm(vec2(vUv.x * 64., vUv.y * 3.), 64., 4) * .65 + fbm(vec2(vUv.x * 128., vUv.y * 5.) + 5., 128., 3) * .35;
  o = vec4(a, b, s, hash12(vUv * uRes + .5));
}`;

// 높이 차분의 세기 (층별로 m 당 굴곡이 다르다)
const BUMP = [2.6, 3.2, 3.4, 9.0, 2.2, 6.0, 3.0, 2.2];

// 컴파일을 먼저 걸어 두고, 다른 준비를 하는 동안 드라이버가 끝내면 bake() 로 굽는다
export function prepareTextures(renderer, size) {
  const scene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  scene.add(quad);
  const cam = new THREE.Camera();
  const mk = (fs, defines = {}) => new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false, defines,
    uniforms: { uRes: { value: size }, uScale: { value: 1 }, uH: { value: null } },
  });
  const layers = BUMP.length;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const opt = {
    format: THREE.RGBAFormat, type: THREE.UnsignedByteType, depthBuffer: false,
    wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping,
    minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter,
    generateMipmaps: true, anisotropy: aniso,
  };
  const A = new THREE.WebGLArrayRenderTarget(size, size, layers, opt);
  const N = new THREE.WebGLArrayRenderTarget(size, size, layers, opt);
  const Z = new THREE.WebGLRenderTarget(512, 512, opt);
  const tmp = new THREE.WebGLRenderTarget(size, size, { count: 2, depthBuffer: false, type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const surf = BUMP.map((_, i) => mk(SURF + FS_SURF, { LAYER: i }));
  const mN = mk(FS_NRM), mC = mk(FS_COPY), mZ = mk(SURF + FS_NOISE, { LAYER: 99 });
  const all = [...surf, mN, mC, mZ];
  // 셰이더 컴파일을 드라이버에 한꺼번에 맡겨 기다리는 시간을 줄인다
  const compiled = Promise.all(all.map((m) => {
    const q = quad.clone();
    q.material = m;
    return renderer.compileAsync(q, cam);
  }));
  const draw = (m, target, layer = 0) => {
    quad.material = m;
    renderer.setRenderTarget(target, layer);
    renderer.render(scene, cam);
  };
  const bake = async () => {
    await compiled;
    for (let i = 0; i < layers; i++) {
      A.texture.mipmapsAutoUpdate = N.texture.mipmapsAutoUpdate = i === layers - 1;
      draw(surf[i], tmp);
      mC.uniforms.uH.value = tmp.textures[0];
      draw(mC, A, i);
      mN.uniforms.uH.value = tmp.textures[1];
      mN.uniforms.uScale.value = (BUMP[i] * size) / 1024;
      draw(mN, N, i);
    }
    mZ.uniforms.uRes.value = 512;
    draw(mZ, Z);
    renderer.setRenderTarget(null);
    all.forEach((m) => m.dispose());
    tmp.dispose();
    quad.geometry.dispose();
  };
  return { albedo: A.texture, normal: N.texture, noise: Z.texture, bake };
}
