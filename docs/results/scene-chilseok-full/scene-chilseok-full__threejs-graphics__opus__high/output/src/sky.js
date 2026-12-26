// 하늘: 짙은 남색 담채 바탕 + 은하수 붓 번짐 + 붓으로 흩뿌린 별 알갱이(일주 궤적) + 달.
import * as THREE from 'three';
import { NOISE_GLSL, mulberry32, shared } from './toon.js';

const LAT = (37.5 * Math.PI) / 180; // 한반도 위도 → 북극성 고도
export const POLE = new THREE.Vector3(0, Math.sin(LAT), -Math.cos(LAT)).normalize();
// 은하수 대원: 북·남 지평선 점을 지나고 서쪽으로 기울어짐(정지 상태에서 지상의 은하 강과 지평선에서 이어진다)
const BETA = (40 * Math.PI) / 180;
export const BAND_N = new THREE.Vector3(Math.cos(BETA), Math.sin(BETA), 0).normalize();
export const MOON_REST = new THREE.Vector3(0.8, 0.53, 0.28).normalize();

const ROT_GLSL = /* glsl */ `
vec3 rotAxis(vec3 v, vec3 k, float a){ float c=cos(a), s=sin(a); return v*c + cross(k,v)*s + k*dot(k,v)*(1.-c); }
float fbm3(vec3 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*vnoise3(p); p=p*2.07+vec3(3.1,1.7,5.3); a*=.5;} return s; }
`;

export function rotAxisJS(v, k, a, out = new THREE.Vector3()) {
  const c = Math.cos(a), s = Math.sin(a);
  const cr = new THREE.Vector3().crossVectors(k, v);
  return out.copy(v).multiplyScalar(c).addScaledVector(cr, s).addScaledVector(k, k.dot(v) * (1 - c));
}

export function createSky(scene) {
  const skyU = {
    uTheta: { value: 0 },
    uTrail: { value: 0 },
    uPole: { value: POLE },
    uBandN: { value: BAND_N },
    uMoonRest: { value: MOON_REST },
    uPixelAngle: { value: 0.001 },
    uClay: shared.uClay,
  };

  // ── 하늘 담채(정지 좌표계)를 등장방형 텍스처로 한 번 굽는다 ──
  // A: (은하수 색 ×2, 큰 얼룩)  B: (작은 얼룩, 암흑대)
  const EQ_W = 2048, EQ_H = 1024;
  const eqOpt = { type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, wrapS: THREE.RepeatWrapping };
  const eqA = new THREE.WebGLRenderTarget(EQ_W, EQ_H, eqOpt);
  const eqB = new THREE.WebGLRenderTarget(EQ_W, EQ_H, eqOpt);
  eqA.texture.wrapS = eqB.texture.wrapS = THREE.RepeatWrapping;
  skyU.tSkyA = { value: eqA.texture };
  skyU.tSkyB = { value: eqB.texture };
  const bakeMat = new THREE.ShaderMaterial({
    uniforms: { uBandN: skyU.uBandN, uMode: { value: 0 } },
    depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      ${NOISE_GLSL}
      ${ROT_GLSL}
      uniform vec3 uBandN; uniform float uMode;
      varying vec2 vUv;
      void main(){
        float lon = (vUv.x - 0.5)*6.2831853, lat = (vUv.y - 0.5)*3.1415927;
        vec3 r = vec3(cos(lat)*sin(lon), sin(lat), -cos(lat)*cos(lon));
        float b = dot(r, uBandN);
        float jag = (fbm3(r*3.5) - 0.5)*0.10;
        if (uMode < 0.5) {
          float w1 = fbm3(r*2.2);
          // 은하수: 붓으로 쓸어낸 옅은 빛 띠
          float band = exp(-pow((b + jag)/0.15, 2.0));
          float core = exp(-pow((b + jag*0.6)/0.05, 2.0));
          float tex = smoothstep(0.30, 0.85, fbm3(r*7.0 + vec3(1.3)));
          float streak = smoothstep(0.45, 0.9, vnoise3(r*30.0));
          vec3 mw = vec3(0.50, 0.58, 0.82)*0.30*band*(0.35 + 0.9*tex) + vec3(0.95,0.85,0.62)*0.10*core*tex;
          mw += vec3(0.6,0.65,0.85)*0.05*band*streak;
          gl_FragColor = vec4(mw*2.0, w1);
        } else {
          float w2 = smoothstep(0.55, 0.8, fbm3(r*6.0 + 4.0));
          // 먹으로 그은 암흑대
          float lane = exp(-pow((b - 0.025 + jag*0.5)/0.022, 2.0))*smoothstep(0.35,0.7,fbm3(r*9.0+2.0));
          gl_FragColor = vec4(w2, lane, 0.0, 1.0);
        }
      }`,
  });

  // ── 하늘 돔 ──
  const domeMat = new THREE.ShaderMaterial({
    uniforms: skyU,
    depthWrite: false,
    side: THREE.BackSide,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){ vDir = position; vec4 wp = vec4(position*1500.0 + cameraPosition, 1.0);
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: /* glsl */ `
      ${NOISE_GLSL}
      ${ROT_GLSL}
      uniform float uTheta; uniform vec3 uPole; uniform vec3 uMoonRest; uniform float uClay;
      uniform sampler2D tSkyA, tSkyB;
      varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        float el = d.y;
        vec3 zen = vec3(0.030, 0.045, 0.125);
        vec3 hor = vec3(0.115, 0.140, 0.255);
        vec3 col = mix(hor, zen, smoothstep(-0.02, 0.62, el));
        col = mix(col, vec3(0.05, 0.065, 0.14), smoothstep(-0.02, -0.35, el));
        if (uClay > 0.5) { gl_FragColor = vec4(vec3(0.5), 1.0); return; }
        vec3 r = rotAxis(d, uPole, -uTheta);
        vec2 euv = vec2(atan(r.x, -r.z)/6.2831853 + 0.5, asin(clamp(r.y, -1.0, 1.0))/3.1415927 + 0.5);
        vec4 sa = texture2D(tSkyA, euv);
        vec4 sb = texture2D(tSkyB, euv);
        // 담채 번짐 두 겹 + 은하수 + 암흑대
        col *= 0.86 + 0.32*sa.a;
        col += vec3(0.02,0.025,0.05)*sb.r;
        col += sa.rgb*0.5;
        col = mix(col, vec3(0.03,0.035,0.07), sb.g*0.35);
        // 달: 먹 테두리를 두른 담채 원
        float md = dot(r, uMoonRest);
        float ang = acos(clamp(md, -1., 1.));
        col += vec3(0.22,0.25,0.38)*exp(-ang*14.0)*0.9 + vec3(0.12,0.13,0.18)*exp(-ang*45.0);
        if (ang < 0.06) {
          float rr = 0.040 + (vnoise3(r*90.0)-0.5)*0.002;
          float disc = 1.0 - smoothstep(rr - 0.0015, rr, ang);
          float ring = smoothstep(rr - 0.004, rr - 0.0015, ang) * (1.0 - smoothstep(rr, rr + 0.0012, ang));
          vec3 moonCol = vec3(0.95, 0.92, 0.80) * (0.9 + 0.12*fbm3(r*160.0));
          col = mix(col, moonCol, disc);
          col = mix(col, vec3(0.28,0.27,0.30), ring*0.65);
        }
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), domeMat);
  dome.frustumCulled = false;
  dome.renderOrder = -100;
  scene.add(dome);

  // ── 별 알갱이(궤적 리본) ──
  const NSEG = 14; // 궤적 중간 정점 수
  const segs = [], sides = [];
  const idx = [];
  const nRows = NSEG + 2;
  for (let i = 0; i < nRows; i++) { segs.push(i, i); sides.push(-1, 1); }
  for (let i = 0; i < nRows - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const base = new THREE.InstancedBufferGeometry();
  base.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(nRows * 2 * 3), 3));
  base.setAttribute('aSeg', new THREE.Float32BufferAttribute(segs, 1));
  base.setAttribute('aSide', new THREE.Float32BufferAttribute(sides, 1));
  base.setIndex(idx);

  const rnd = mulberry32(7741);
  const dirs = [], sizes = [], bris = [], tints = [];
  const u1 = new THREE.Vector3(), u2 = new THREE.Vector3();
  // 은하 평면 기저
  u1.crossVectors(BAND_N, new THREE.Vector3(0, 0, 1)).normalize();
  u1.set(0, 0, -1); // 북 지평선 점은 대원 위에 있다
  u2.crossVectors(BAND_N, u1).normalize();
  const gauss = () => { let s = 0; for (let i = 0; i < 4; i++) s += rnd(); return (s - 2) / 1.15; };
  const tintOf = (r) => {
    // 대부분 미색 빛, 드물게 오방색(황·청·적) 알갱이
    if (r < 0.70) return [1.0, 0.95, 0.84];
    if (r < 0.84) return [1.0, 0.86, 0.52];
    if (r < 0.95) return [0.70, 0.82, 1.0];
    return [1.0, 0.62, 0.55];
  };
  const pushStar = (v, size, bri) => {
    dirs.push(v.x, v.y, v.z); sizes.push(size); bris.push(bri); tints.push(...tintOf(rnd()));
  };
  // 붓 털기 덩어리: 띠 위의 중심점 주변에 흩뿌림
  const nClumps = 120;
  for (let c = 0; c < nClumps; c++) {
    const a = rnd() * Math.PI * 2;
    const off = gauss() * 0.09;
    const cdir = new THREE.Vector3().addScaledVector(u1, Math.cos(a)).addScaledVector(u2, Math.sin(a)).addScaledVector(BAND_N, off).normalize();
    const n = 10 + Math.floor(rnd() * 26);
    const spread = 0.015 + rnd() * 0.05;
    const dirx = new THREE.Vector3().addScaledVector(u1, -Math.sin(a)).addScaledVector(u2, Math.cos(a));
    for (let i = 0; i < n; i++) {
      // 붓 방향으로 길게 늘어진 분포
      const v = cdir.clone().addScaledVector(dirx, gauss() * spread * 2.2).addScaledVector(BAND_N, gauss() * spread * 0.7).normalize();
      const s = Math.pow(rnd(), 3.0);
      pushStar(v, 0.0008 + s * 0.0024, 0.35 + s * 1.2);
    }
  }
  // 은하 띠 전체의 고운 가루
  for (let i = 0; i < 1500; i++) {
    const a = rnd() * Math.PI * 2;
    const v = new THREE.Vector3().addScaledVector(u1, Math.cos(a)).addScaledVector(u2, Math.sin(a)).addScaledVector(BAND_N, gauss() * 0.11).normalize();
    pushStar(v, 0.0007 + Math.pow(rnd(), 4) * 0.0016, 0.22 + rnd() * 0.5);
  }
  // 하늘 전체에 성기게
  for (let i = 0; i < 1300; i++) {
    const z = rnd() * 2 - 1, ph = rnd() * Math.PI * 2, rr = Math.sqrt(1 - z * z);
    const v = new THREE.Vector3(rr * Math.cos(ph), z, rr * Math.sin(ph));
    const s = Math.pow(rnd(), 5.0);
    pushStar(v, 0.0008 + s * 0.0030, 0.30 + s * 1.5);
  }
  // 견우성(알타이르)·직녀성(베가): 은하 띠 양쪽의 큰 별
  const vega = new THREE.Vector3().addScaledVector(u1, Math.cos(1.05)).addScaledVector(u2, Math.sin(1.05)).addScaledVector(BAND_N, 0.22).normalize();
  const altair = new THREE.Vector3().addScaledVector(u1, Math.cos(1.25)).addScaledVector(u2, Math.sin(1.25)).addScaledVector(BAND_N, -0.24).normalize();
  dirs.push(vega.x, vega.y, vega.z); sizes.push(0.0052); bris.push(2.2); tints.push(0.85, 0.9, 1.0);
  dirs.push(altair.x, altair.y, altair.z); sizes.push(0.0048); bris.push(2.0); tints.push(1.0, 0.9, 0.7);
  // 북극성
  dirs.push(POLE.x, POLE.y, POLE.z); sizes.push(0.0058); bris.push(2.6); tints.push(1.0, 0.97, 0.86);

  const count = sizes.length;
  base.setAttribute('aDir', new THREE.InstancedBufferAttribute(new Float32Array(dirs), 3));
  base.setAttribute('aSize', new THREE.InstancedBufferAttribute(new Float32Array(sizes), 1));
  base.setAttribute('aBri', new THREE.InstancedBufferAttribute(new Float32Array(bris), 1));
  base.setAttribute('aTint', new THREE.InstancedBufferAttribute(new Float32Array(tints), 3));
  base.instanceCount = count;

  const starMat = new THREE.ShaderMaterial({
    uniforms: skyU,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      ${ROT_GLSL.replace(/float fbm3[\s\S]*$/, '')}
      uniform float uTheta; uniform float uTrail; uniform vec3 uPole; uniform float uPixelAngle;
      attribute float aSeg; attribute float aSide;
      attribute vec3 aDir; attribute float aSize; attribute float aBri; attribute vec3 aTint;
      varying vec2 vL; varying float vLen; varying vec3 vCol; varying float vSeed;
      void main(){
        const float N = ${NSEG.toFixed(1)};
        float u = 0.0, cap = 0.0;
        if (aSeg < 0.5) { cap = -1.0; } else if (aSeg > N + 0.5) { u = 1.0; cap = 1.0; } else { u = (aSeg - 1.0)/(N - 1.0); }
        // 밝은 알갱이만 붓 궤적을 남기고, 고운 가루는 점으로 돈다
        float trail = uTrail*smoothstep(0.5, 1.1, aBri);
        float ang = uTheta - u*trail;
        vec3 d = rotAxis(aDir, uPole, ang);
        vec3 c = cross(uPole, d);
        float sd = length(c);
        vec3 tang = sd > 1e-4 ? c/sd : normalize(cross(uPole, vec3(1.0,0.0,0.0)));
        vec3 side = normalize(cross(d, tang));
        float w = max(aSize*1.25, uPixelAngle*1.4);
        float lenW = trail*sd / w;
        // 붓끝: 머리는 굵고 꼬리로 갈수록 가늘게
        float taper = mix(1.35, 0.45, u);
        vec3 p = d + side*aSide*w*taper - tang*cap*w*1.3;
        vL = vec2(cap < -0.5 ? -1.0 : (cap > 0.5 ? lenW + 1.0 : u*lenW), aSide);
        vLen = lenW;
        // 지평선 아래는 옅게, 너무 가는 별은 밝기 보정
        float hor = mix(0.25, 1.0, smoothstep(-0.10, 0.04, d.y));
        vCol = aTint * aBri * hor * (aSize / w);
        vSeed = fract(aDir.x*91.7 + aDir.z*37.1);
        gl_Position = projectionMatrix * viewMatrix * vec4(p*1400.0 + cameraPosition, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vL; varying float vLen; varying vec3 vCol; varying float vSeed;
      void main(){
        float s = vL.x;
        float dx = s < 0.0 ? -s : max(0.0, s - vLen);
        // 붓끝 알갱이: 살짝 찌그러진 타원 + 마른 붓 결
        float sy = vL.y * (1.0 + 0.35*vSeed);
        float dist = length(vec2(dx*(1.25 - 0.4*vSeed), sy));
        float a = 1.0 - smoothstep(0.30, 1.0, dist);
        float along = vLen > 0.5 ? clamp(s / vLen, 0.0, 1.0) : 0.0;
        float fade = pow(1.0 - along, 1.4);
        // 마른 붓(비백): 궤적 중간중간이 끊기고 먹이 고르지 않다
        float q = s*0.045 + vSeed*37.0;
        float n1 = mix(fract(sin(floor(q)*91.3)*43758.5), fract(sin((floor(q)+1.0)*91.3)*43758.5), smoothstep(0.0,1.0,fract(q)));
        float dry = mix(0.15, 1.0, smoothstep(0.25, 0.55, n1)) * (0.8 + 0.2*sin(s*0.9 + vSeed*40.0));
        float head = 1.0 - smoothstep(0.0, 2.5, s);
        float k = a * (fade*dry*0.7 + head*0.75);
        gl_FragColor = vec4(vCol * k, 1.0);
      }`,
  });
  const stars = new THREE.Mesh(base, starMat);
  stars.frustumCulled = false;
  stars.renderOrder = -50;
  scene.add(stars);

  return {
    uniforms: skyU,
    bake(renderer) {
      const sc = new THREE.Scene();
      const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bakeMat);
      q.frustumCulled = false; sc.add(q);
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      bakeMat.uniforms.uMode.value = 0; renderer.setRenderTarget(eqA); renderer.render(sc, cam);
      bakeMat.uniforms.uMode.value = 1; renderer.setRenderTarget(eqB); renderer.render(sc, cam);
      renderer.setRenderTarget(null);
      q.geometry.dispose();
    },
    update(state, cam, heightPx) {
      skyU.uTheta.value = state.theta;
      skyU.uTrail.value = state.trail;
      skyU.uPixelAngle.value = THREE.MathUtils.degToRad(cam.fov) / heightPx;
    },
    moonDirAt(theta, out) { return rotAxisJS(MOON_REST, POLE, theta, out); },
  };
}
