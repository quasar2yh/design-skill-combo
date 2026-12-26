// 재질: MeshStandardMaterial 을 onBeforeCompile 로 확장 (비늘, 뿔, 날개막 투과광, 눈, 서리 바위)
import * as THREE from 'three';

// 전역 셰이딩 유니폼 (매 프레임/상태마다 갱신) — 지각 역할별 그룹
export const G = {
  uRimColor: { value: new THREE.Color(0.3, 0.35, 0.6) }, // 림 라이트 색 × 세기
  uRimDirV: { value: new THREE.Vector3(0, 0, -1) },       // 뷰 공간, 표면→림 광원 방향
  uSunDirV: { value: new THREE.Vector3(0, 1, 0) },        // 뷰 공간, 표면→해 방향
  uSunRad: { value: new THREE.Color(0, 0, 0) },           // 해 복사 휘도(가시성 포함)
  uEnvTint: { value: new THREE.Color(1, 1, 1) },          // 정적 환경맵 반사 틴트
  uClay: { value: 0 },                                    // 디버그: 클레이 모드
  uEyeOpen: { value: 0 },
  uPupil: { value: 0.4 },
  uEyeGlow: { value: 0 },
  uFrost: { value: 1 },
};

const GLSL_COMMON = /* glsl */`
uniform vec3 uRimColor; uniform vec3 uRimDirV; uniform vec3 uSunDirV; uniform vec3 uSunRad;
uniform vec3 uEnvTint; uniform float uClay;
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*.1031); p3 += dot(p3, p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
vec3 h33(vec3 p3){ p3 = fract(p3*vec3(.1031,.1030,.0973)); p3 += dot(p3, p3.yxz+33.33); return fract((p3.xxy+p3.yxx)*p3.zyx); }
float vn3(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
  float a=h33(i).x, b=h33(i+vec3(1,0,0)).x, c=h33(i+vec3(0,1,0)).x, d=h33(i+vec3(1,1,0)).x;
  float e=h33(i+vec3(0,0,1)).x, f1=h33(i+vec3(1,0,1)).x, g=h33(i+vec3(0,1,1)).x, h=h33(i+vec3(1,1,1)).x;
  return mix(mix(mix(a,b,f.x),mix(c,d,f.x),f.y), mix(mix(e,f1,f.x),mix(g,h,f.x),f.y), f.z); }
// 높이장 h 의 화면공간 미분으로 법선 섭동 (bump)
vec3 bumpN(vec3 surfPos, vec3 n, float h, float k, float faceDir){
  vec3 sx = dFdx(surfPos), sy = dFdy(surfPos);
  vec3 r1 = cross(sy, n), r2 = cross(n, sx);
  float det = dot(sx, r1) * faceDir;
  vec2 dh = vec2(dFdx(h), dFdy(h)) * k;
  vec3 grad = sign(det) * (dh.x * r1 + dh.y * r2);
  return normalize(abs(det) * n - grad);
}
`;

function patch(mat, { vertexPars = '', vertexMain = '', fragPars = '', color = '', rough = '', normal = '', emissive = '', ibl = '' }, extraUniforms = {}) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, G, extraUniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWPos; varying vec3 vOPos;\n${vertexPars}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>\n{ vec4 wp = vec4(transformed,1.0);\n#ifdef USE_INSTANCING\n wp = instanceMatrix * wp;\n#endif\n vWPos = (modelMatrix * wp).xyz; vOPos = transformed; }\n${vertexMain}`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWPos; varying vec3 vOPos;\n${GLSL_COMMON}\n${fragPars}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${color}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${rough}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${normal}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          float ndv = saturate(dot(normal, normalize(vViewPosition)));
          float fr = pow(1.0 - ndv, 4.0);
          float facing = saturate(dot(normal, uRimDirV) * 0.75 + 0.35);
          totalEmissiveRadiance += uRimColor * fr * facing * RIM_K;
        }
        ${emissive}`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\n iblIrradiance *= 0.0; radiance *= uEnvTint; ${ibl}`);
  };
  return mat;
}

// ---------------- 비늘 피부 ----------------
// body: uv = (몸길이 방향 비늘 셀 단위, 둘레 방향 셀 단위), aAround = 둘레 위상(0=배 중앙)
// head: 오브젝트 공간 3D 보로노이 페블 비늘
export function makeSkinMaterial(mode = 'body', headFreq = 58) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.18, envMapIntensity: 1.0 });
  mat.defines = { RIM_K: '1.0', SKIN_HEAD: mode === 'head' ? 1 : 0, HEAD_FREQ: headFreq.toFixed(1) };
  const isBody = mode === 'body';
  patch(mat, {
    vertexPars: isBody ? 'attribute float aAround; varying float vAround; varying vec2 vSUv;' : '',
    vertexMain: isBody ? 'vAround = aAround; vSUv = uv;' : '',
    fragPars: /* glsl */`
      ${isBody ? 'varying float vAround; varying vec2 vSUv;' : ''}
      uniform vec3 uColTop; uniform vec3 uColSide; uniform vec3 uColBelly; uniform vec3 uColEdge;
      float gH; float gRnd; float gBelly; float gFade;
      // 겹쳐진 기와형 비늘 (머리쪽 비늘이 위)
      vec2 shingle(vec2 uv){
        vec2 base = floor(uv); float best = -1e9; float h = 0.0; float rnd = 0.0;
        for (int i=-1;i<=1;i++) for (int j=-1;j<=1;j++){
          vec2 cell = base + vec2(float(i), float(j));
          float off = mod(cell.x, 2.0) * 0.5;
          vec2 c = vec2(cell.x + 0.5, cell.y + 0.5 + off);
          vec2 d = uv - c;
          float dist = length(d * vec2(0.82, 1.08) + vec2(-0.1, 0.0));
          if (dist < 0.6) { float pri = -cell.x; if (pri > best) { best = pri; h = sqrt(saturate(1.0 - dist / 0.6)); h += 0.15*exp(-abs(d.y)*14.0)*saturate(d.x+0.5); rnd = h12(cell + 7.0); } }
        }
        return vec2(h, rnd);
      }
      vec3 voro3(vec3 p){
        vec3 b = floor(p); float f1 = 9.0, f2 = 9.0; float id = 0.0;
        for (int i=-1;i<=1;i++) for (int j=-1;j<=1;j++) for (int k=-1;k<=1;k++){
          vec3 c = b + vec3(float(i),float(j),float(k));
          vec3 o = c + 0.15 + 0.7*h33(c);
          float d = length(p - o);
          if (d < f1) { f2 = f1; f1 = d; id = h33(c + 3.1).x; } else if (d < f2) { f2 = d; }
        }
        return vec3(f1, f2, id);
      }
    `,
    color: /* glsl */`
      {
      #if SKIN_HEAD == 1
        vec3 vp = vOPos * HEAD_FREQ;
        vec3 vr = voro3(vp);
        float edge = vr.y - vr.x;
        gH = smoothstep(0.0, 0.32, edge);
        gRnd = vr.z;
        gBelly = smoothstep(-0.05, -0.18, vOPos.y);
        float fw = length(fwidth(vp));
      #else
        vec2 sc = shingle(vSUv);
        gH = sc.x; gRnd = sc.y;
        float a = min(vAround, 1.0 - vAround);
        gBelly = 1.0 - smoothstep(0.11, 0.17, a);
        // 배 비늘판: 몸길이 방향 띠
        float band = fract(vSUv.x * 0.55);
        float plate = smoothstep(0.0, 0.12, band) * (1.0 - smoothstep(0.82, 1.0, band));
        gH = mix(gH, 0.35 + 0.65 * plate, gBelly);
        float fw = length(fwidth(vSUv));
      #endif
        gFade = 1.0 - smoothstep(0.12, 0.45, fw);
        float side = 0.0;
      #if SKIN_HEAD == 0
        side = smoothstep(0.17, 0.32, min(vAround, 1.0 - vAround));
        side = 1.0 - side; side = 0.0;
        float top = smoothstep(0.25, 0.48, min(vAround, 1.0 - vAround));
        vec3 base = mix(uColSide, uColTop, top);
      #else
        vec3 base = mix(uColTop, uColSide, smoothstep(0.05, -0.12, vOPos.y));
      #endif
        base *= 0.82 + 0.36 * gRnd;
        vec3 col = mix(base, uColEdge, smoothstep(0.55, 0.0, gH) * 0.55 * gFade);
        col *= mix(1.0, mix(0.45, 1.0, smoothstep(0.0, 0.3, gH)), gFade);
        col = mix(col, uColBelly * (0.9 + 0.2 * gRnd), gBelly);
        diffuseColor.rgb = mix(col, vec3(0.45), min(uClay, 1.0));
      #if SKIN_HEAD == 0
        if (uClay > 1.5) diffuseColor.rgb = vec3(vAround, gBelly, 0.0);
      #endif
      }
    `,
    rough: /* glsl */`
      roughnessFactor = mix(roughnessFactor, mix(0.85, 0.36, gH), gFade);
      roughnessFactor = mix(roughnessFactor, 0.6, gBelly);
      roughnessFactor = mix(roughnessFactor, 0.7, uClay);
    `,
    normal: /* glsl */`
      normal = bumpN(-vViewPosition, normal, gH * gFade * (1.0 - min(uClay, 1.0)), ${mode === 'head' ? '(0.35 / HEAD_FREQ)' : '0.018'}, faceDirection);
    `,
    emissive: '',
    ibl: 'radiance *= mix(0.3, 1.0, gH * gH);',
  }, {
    uColTop: { value: new THREE.Color(0x34494a) },
    uColSide: { value: new THREE.Color(0x46524a) },
    uColBelly: { value: new THREE.Color(0x6a5a44) },
    uColEdge: { value: new THREE.Color(0x9a7442) },
  });
  return mat;
}

// ---------------- 뿔/등지느러미 ----------------
export function makeHornMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.5, metalness: 0.0 });
  mat.defines = { RIM_K: '1.6' };
  patch(mat, {
    color: `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45), uClay);`,
    normal: `{ float rings = sin(vOPos.y * 0.0 + length(vOPos) * 140.0) * 0.5 + 0.5; normal = bumpN(-vViewPosition, normal, rings * (1.0-uClay), 0.002, faceDirection); }`,
  });
  return mat;
}
// 인스턴싱 지느러미용(단색 꼭짓점색 없음)
export function makeFinMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: 0x3a3226, roughness: 0.5, metalness: 0.05 });
  mat.defines = { RIM_K: '1.8' };
  patch(mat, { color: `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.45), uClay);` });
  return mat;
}

// ---------------- 날개막: 얇은 막 투과광 ----------------
export function makeMembraneMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0.0, side: THREE.DoubleSide });
  mat.defines = { RIM_K: '0.7' };
  patch(mat, {
    vertexPars: 'varying vec2 vMUv;',
    vertexMain: 'vMUv = uv;',
    fragPars: /* glsl */`
      varying vec2 vMUv; uniform vec3 uMemTop; uniform vec3 uMemTrans; float gVein;
    `,
    color: /* glsl */`
      {
        // 날개 혈관: 손가락뼈에서 갈라지는 가는 줄
        float v = vMUv.y; float u = vMUv.x;
        float vv = fract(v * 3.0 + 0.15 * sin(u * 9.0 + floor(v * 3.0) * 4.0));
        float vein1 = 1.0 - smoothstep(0.0, 0.035, abs(vv - 0.5));
        float vein2 = 1.0 - smoothstep(0.0, 0.02, abs(fract(u * 5.0 + v * 1.7) - 0.5));
        gVein = max(vein1 * 0.9, vein2 * 0.45 * smoothstep(0.2, 0.8, u));
        float edge = smoothstep(0.0, 0.06, fract(v)) ;
        vec3 col = uMemTop * (0.85 + 0.3 * vn3(vec3(vMUv * 14.0, 1.0)));
        col *= mix(1.0, 0.7, gVein);
        diffuseColor.rgb = mix(col, vec3(0.45), uClay);
      }
    `,
    emissive: /* glsl */`
      {
        vec3 V = normalize(vViewPosition);
        float back = saturate(-dot(normal, uSunDirV));
        float fwd = pow(saturate(dot(-V, uSunDirV)), 6.0);
        float thin = 1.0 - 0.75 * gVein;
        vec3 tr = uMemTrans * uSunRad * (0.55 * back + 2.2 * fwd * back + 0.12) * thin;
        totalEmissiveRadiance += (tr * back + uMemTrans * uSunRad * 0.012 * thin) * (1.0 - min(uClay, 1.0));
      }
    `,
  }, {
    uMemTop: { value: new THREE.Color(0x2c2422) },
    uMemTrans: { value: new THREE.Color(0xff5a1e).multiplyScalar(0.55) },
  });
  return mat;
}

// ---------------- 눈: 홍채 섬유 + 세로 동공 + 각막 광택 ----------------
export function makeEyeMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0.0, envMapIntensity: 1.6 });
  mat.defines = { RIM_K: '0.3' };
  patch(mat, {
    fragPars: /* glsl */`uniform float uPupil; uniform float uEyeGlow; uniform float uEyeOpen; float gIris;`,
    color: /* glsl */`
      {
        vec3 q = normalize(vOPos);
        vec2 ip = q.xy / 0.8;
        float r = length(ip);
        float ang = atan(ip.y, ip.x);
        float fib = 0.6 + 0.4 * vn3(vec3(ang * 9.0, r * 3.0, 2.0)) + 0.25 * vn3(vec3(ang * 31.0, r * 6.0, 5.0));
        vec3 irisIn = vec3(1.0, 0.55, 0.08);
        vec3 irisOut = vec3(0.65, 0.16, 0.02);
        vec3 iris = mix(irisIn, irisOut, smoothstep(0.15, 0.95, r)) * fib;
        float slit = length(vec2(ip.x / max(uPupil, 0.02), ip.y / 0.86));
        float pupil = 1.0 - smoothstep(0.82, 1.0, slit);
        float limb = smoothstep(0.78, 1.0, r);
        iris *= 1.0 - 0.85 * limb;
        iris *= 1.0 - smoothstep(1.0, 2.2, slit) * 0.0 ;
        iris *= mix(1.0, 0.35, smoothstep(1.6, 1.0, slit));
        gIris = (1.0 - pupil) * (1.0 - limb) * step(0.0, q.z);
        vec3 col = mix(iris, vec3(0.004), pupil);
        col = mix(vec3(0.05,0.02,0.01), col, step(0.0, q.z));
        diffuseColor.rgb = mix(col, vec3(0.45), uClay);
      }
    `,
    emissive: `totalEmissiveRadiance += vec3(1.0, 0.5, 0.08) * gIris * uEyeGlow * (1.0 - uClay);`,
  }, {});
  return mat;
}

// ---------------- 바위 (서리) ----------------
export function makeRockMaterial({ frost = 0.6, sparkle = 1.0, scale = 1.0 } = {}) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.92, metalness: 0.0 });
  mat.defines = { RIM_K: '0.35' };
  patch(mat, {
    fragPars: /* glsl */`uniform float uFrost; uniform float uFrostK; uniform float uSparkK; uniform float uRockScale; float gRk; float gFr; vec3 gWN;`,
    color: /* glsl */`
      {
        vec3 p = vWPos * uRockScale;
        float n = vn3(p * 2.0) * 0.5 + vn3(p * 5.1) * 0.3 + vn3(p * 13.0) * 0.2;
        float n2 = vn3(p * 31.0);
        gRk = n * 0.8 + n2 * 0.2;
        vec3 wn = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz);
        gWN = wn;
        gFr = smoothstep(0.55, 0.9, wn.y * 0.7 + n * 0.6) * uFrost * uFrostK;
        vec3 col = diffuseColor.rgb * (0.7 + 0.6 * n);
        col = mix(col, vec3(0.42, 0.47, 0.56), gFr);
        diffuseColor.rgb = mix(col, vec3(0.45), uClay);
      }
    `,
    rough: `roughnessFactor = mix(roughnessFactor, 0.55, gFr);`,
    normal: `normal = bumpN(-vViewPosition, normal, gRk * (1.0 - uClay), 0.06 / uRockScale, faceDirection);`,
    emissive: /* glsl */`
      {
        // 서리 결정의 반짝임: 셀마다 임의 방향 미세면, 하늘빛/림 방향으로 반사
        vec3 cell = floor(vWPos * 260.0 * uRockScale);
        vec3 hr = h33(cell);
        if (hr.x > 0.93) {
          vec3 fn = normalize(normal + (h33(cell + 1.7) - 0.5) * 1.6);
          vec3 V = normalize(vViewPosition);
          vec3 H = normalize(V + uRimDirV);
          float g = pow(saturate(dot(fn, H)), 60.0);
          totalEmissiveRadiance += (uRimColor * 6.0 + uSunRad * 2.0) * g * gFr * uSparkK * (1.0 - uClay);
        }
      }
    `,
  }, { uFrostK: { value: frost }, uSparkK: { value: sparkle }, uRockScale: { value: scale } });
  return mat;
}
