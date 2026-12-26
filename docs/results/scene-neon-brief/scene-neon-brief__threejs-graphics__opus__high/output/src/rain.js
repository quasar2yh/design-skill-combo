// 비: 카메라를 감싸는 랩핑 볼륨의 인스턴스 빗줄기 + 리플과 같은 이벤트를 쓰는 스플래시 + 증기
// 모든 운동은 셰이더에서 uTime(0..LOOP)의 함수 → 20초 루프가 이음매 없이 반복된다.
import * as THREE from 'three';
import { NOISE_GLSL, LOOP } from './util.js';
import { RIPPLE_EVENT_GLSL } from './ground.js';

export const MAX_RAIN_LIGHTS = 12;

const LIGHT_GLSL = /* glsl */ `
uniform vec3 uLightPos[${MAX_RAIN_LIGHTS}];
uniform vec3 uLightCol[${MAX_RAIN_LIGHTS}];
uniform vec3 uAmbient;
vec3 gatherLight(vec3 p){
  vec3 L = uAmbient;
  for (int i = 0; i < ${MAX_RAIN_LIGHTS}; i++){
    vec3 d = uLightPos[i] - p;
    L += uLightCol[i] / (1.0 + dot(d, d) * 0.6);
  }
  return L;
}
`;

export function createLightUniforms() {
  return {
    uLightPos: { value: Array.from({ length: MAX_RAIN_LIGHTS }, () => new THREE.Vector3(0, -999, 0)) },
    uLightCol: { value: Array.from({ length: MAX_RAIN_LIGHTS }, () => new THREE.Vector3()) },
    uAmbient: { value: new THREE.Vector3(0.05, 0.055, 0.08) },
  };
}

function quadInstanced(count, attrs, translateY = 0) {
  const base = new THREE.PlaneGeometry(1, 1);
  base.translate(0, translateY, 0);
  const g = new THREE.InstancedBufferGeometry();
  g.index = base.index;
  g.setAttribute('position', base.getAttribute('position'));
  g.setAttribute('uv', base.getAttribute('uv'));
  for (const [name, arr, size] of attrs) g.setAttribute(name, new THREE.InstancedBufferAttribute(arr, size));
  g.instanceCount = count;
  return g;
}

export function createRain({ shared, params, lightU, rnd, count = 16000 }) {
  const vol = new THREE.Vector3(7.0, 15.0, 36.0);
  const seeds = new Float32Array(count * 3);
  const info = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    seeds[i * 3] = rnd(); seeds[i * 3 + 1] = rnd(); seeds[i * 3 + 2] = rnd();
    const k = 12 + Math.floor(rnd() * 5); // 20초 동안 볼륨 높이를 정확히 k번 통과 → 루프 이음매 없음
    info[i * 2] = (k * vol.y) / LOOP;
    info[i * 2 + 1] = 0.35 + 0.65 * rnd();
  }
  const geo = quadInstanced(count, [['aSeed', seeds, 3], ['aInfo', info, 2]], 0.5);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: shared.uTime, uDebug: shared.uDebug,
      uCamPos: { value: new THREE.Vector3() },
      uVol: { value: vol },
      uWind: params.wind,
      uOpacity: params.rainOpacity,
      uLen: params.rainLength,
      uWidth: { value: 0.006 },
      uPxScale: { value: 0.002 },
      ...lightU,
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime; uniform vec3 uCamPos; uniform vec3 uVol; uniform vec3 uWind;
      uniform float uLen; uniform float uWidth; uniform float uPxScale;
      attribute vec3 aSeed; attribute vec2 aInfo;
      varying vec2 vUv; varying vec3 vCol; varying float vA;
      ${LIGHT_GLSL}
      void main(){
        float speed = aInfo.x;
        vec3 origin = vec3(-uVol.x * 0.5, -0.3, uCamPos.z - uVol.z * 0.85);
        vec3 vel = vec3(uWind.x, -speed, uWind.z);
        vec3 p = mod(aSeed * uVol + vel * uTime - origin, uVol) + origin;
        vec3 axis = normalize(-vel);
        vec3 toCam = normalize(uCamPos - p);
        vec3 side = normalize(cross(axis, toCam));
        float dist = length(uCamPos - p);
        // 픽셀 이하 폭은 최소 폭으로 키우고 밝기를 면적비만큼 낮춘다 (에너지 보존)
        float wMin = uPxScale * dist;
        float w = max(uWidth, wMin);
        float energy = uWidth / w;
        float len = uLen * speed / 10.0;
        vec3 wp = p + axis * (position.y - 0.5) * len + side * position.x * w;
        vUv = uv;
        vCol = gatherLight(p) * aInfo.y;
        vA = energy * smoothstep(0.35, 1.6, dist) * exp(-dist * 0.035) * step(0.0, p.y);
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; uniform int uDebug;
      varying vec2 vUv; varying vec3 vCol; varying float vA;
      void main(){
        float x = vUv.x * 2.0 - 1.0;
        float prof = 1.0 - x * x;
        float along = smoothstep(0.0, 0.25, vUv.y) * (0.55 + 0.45 * vUv.y);
        vec3 c = vCol;
        if (uDebug == 4) c = vec3(0.3, 0.8, 1.0);
        gl_FragColor = vec4(c * prof * along * vA * uOpacity, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.layers.set(1);
  mesh.renderOrder = 5;
  mesh.name = 'rainStreaks';
  return {
    mesh,
    update(camera, viewportH) {
      mat.uniforms.uCamPos.value.copy(camera.position);
      // 1.2px 최소 폭
      const pxPerM = viewportH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
      mat.uniforms.uPxScale.value = 1.2 / pxPerM;
    },
  };
}

// 스플래시: 지면 리플 레이어 1과 동일한 (셀, 위상, 중심) 이벤트를 사용 → 왕관이 튀는 곳에 동심원이 퍼진다.
export function createSplashes({ shared, params, lightU }) {
  const cell = params.rippleCell.value;
  const xs = Math.ceil(6.0 / cell), zs = Math.ceil(52 / cell);
  const count = xs * zs;
  const cells = new Float32Array(count * 2);
  let n = 0;
  const x0 = Math.floor(-3.0 / cell), z0 = Math.floor(-46 / cell);
  for (let j = 0; j < zs; j++) for (let i = 0; i < xs; i++) { cells[n++] = x0 + i; cells[n++] = z0 + j; }
  const geo = quadInstanced(count, [['aCell', cells, 2]], 0.5);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: shared.uTime, uLoop: shared.uLoop, uDebug: shared.uDebug,
      uRate: params.rippleRate, uCell: params.rippleCell,
      uCamPos: { value: new THREE.Vector3() },
      uOpacity: params.splashOpacity,
      ...lightU,
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uLoop; uniform float uRate; uniform float uCell; uniform vec3 uCamPos;
      attribute vec2 aCell;
      varying vec2 vUv; varying float vLife; varying vec3 vCol; varying float vSeed; varying float vA;
      ${NOISE_GLSL}
      ${RIPPLE_EVENT_GLSL}
      ${LIGHT_GLSL}
      void main(){
        vec3 ev = rippleEvent(aCell, uTime, uRate, uLoop, 0.0);
        vec2 xz = ev.xy * uCell;
        vec3 p = vec3(xz.x, 0.0, xz.y);
        float life = ev.z;
        float alive = step(life, 0.22);
        vec3 toCam = uCamPos - p; toCam.y = 0.0;
        vec3 fwd = normalize(toCam + vec3(1e-4, 0.0, 0.0));
        vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
        float s = 0.11 * alive;
        vec3 wp = p + right * position.x * s * 1.6 + vec3(0.0, (position.y + 0.5) * s, 0.0);
        vUv = uv; vLife = life / 0.22; vSeed = hash12(aCell);
        vCol = gatherLight(p + vec3(0.0, 0.1, 0.0));
        float dist = length(uCamPos - p);
        vA = smoothstep(0.5, 1.5, dist) * exp(-dist * 0.05);
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uOpacity; uniform int uDebug;
      varying vec2 vUv; varying float vLife; varying vec3 vCol; varying float vSeed; varying float vA;
      void main(){
        // 포물선으로 튀는 작은 물방울 6개 + 바닥의 크라운 링
        vec2 q = vec2((vUv.x - 0.5) * 1.6, vUv.y);
        float acc = 0.0;
        for (int i = 0; i < 6; i++){
          float fi = float(i);
          float a = (fi + 0.5) / 6.0 * 2.0 - 1.0 + (vSeed - 0.5) * 0.3;
          float tt = vLife;
          vec2 dp = vec2(a * 0.55 * tt, (1.5 - fi * 0.08) * tt - 1.9 * tt * tt);
          float r = 0.055 * (1.0 - 0.5 * tt);
          acc += smoothstep(r, r * 0.3, length(q - dp));
        }
        float crown = smoothstep(0.08, 0.0, abs(q.y - 0.04)) * smoothstep(0.5 * vLife + 0.05, 0.0, abs(abs(q.x) - 0.35 * vLife));
        float a = (acc + crown * 0.6) * (1.0 - vLife);
        vec3 c = uDebug == 4 ? vec3(1.0, 0.6, 0.2) : vCol;
        gl_FragColor = vec4(c * a * vA * uOpacity, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.layers.set(1);
  mesh.renderOrder = 4;
  mesh.name = 'splashes';
  return { mesh, update(camera) { mat.uniforms.uCamPos.value.copy(camera.position); } };
}

// 하수구/환풍구 증기: 수명 4초(20초에 5회) 빌보드
export function createSteam({ shared, lightU, rnd, emitters }) {
  const per = 70;
  const count = per * emitters.length;
  const a = new Float32Array(count * 4);
  const e = new Float32Array(count * 4);
  for (let k = 0; k < emitters.length; k++) for (let i = 0; i < per; i++) {
    const idx = k * per + i;
    a[idx * 4] = rnd(); a[idx * 4 + 1] = rnd(); a[idx * 4 + 2] = rnd(); a[idx * 4 + 3] = i / per;
    const em = emitters[k];
    e[idx * 4] = em.pos.x; e[idx * 4 + 1] = em.pos.y; e[idx * 4 + 2] = em.pos.z; e[idx * 4 + 3] = em.dirX;
  }
  const geo = quadInstanced(count, [['aRnd', a, 4], ['aEm', e, 4]], 0);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: shared.uTime, uCamPos: { value: new THREE.Vector3() }, uCamUp: { value: new THREE.Vector3(0, 1, 0) }, uCamRight: { value: new THREE.Vector3(1, 0, 0) }, ...lightU },
    transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float uTime; uniform vec3 uCamPos; uniform vec3 uCamUp; uniform vec3 uCamRight;
      attribute vec4 aRnd; attribute vec4 aEm;
      varying vec2 vUv; varying float vAge; varying vec3 vCol; varying float vRnd;
      ${LIGHT_GLSL}
      void main(){
        float age = fract(uTime / 4.0 + aRnd.w);
        vec3 p = aEm.xyz;
        p.x += aEm.w * age * 1.2 + (aRnd.x - 0.5) * 0.3 + sin(age * 6.0 + aRnd.y * 6.28) * 0.12 * age;
        p.y += age * 3.2 + aRnd.y * 0.1;
        p.z += (aRnd.z - 0.5) * 0.5 + sin(age * 5.0 + aRnd.x * 6.28) * 0.15 * age;
        float s = 0.35 + age * 1.6;
        vec3 wp = p + (uCamRight * position.x + uCamUp * position.y) * s;
        vUv = uv; vAge = age; vRnd = aRnd.x;
        vCol = gatherLight(p);
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; varying float vAge; varying vec3 vCol; varying float vRnd;
      void main(){
        vec2 q = vUv - 0.5;
        float d = length(q) * 2.0;
        float puff = smoothstep(1.0, 0.0, d);
        puff *= 0.75 + 0.25 * sin(q.x * 9.0 + vRnd * 20.0) * sin(q.y * 7.0 - vRnd * 13.0);
        float a = puff * smoothstep(0.0, 0.12, vAge) * (1.0 - vAge) * 0.16;
        gl_FragColor = vec4(vCol * 0.9 + 0.02, a);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.layers.set(1);
  mesh.renderOrder = 3;
  mesh.name = 'steam';
  return {
    mesh,
    update(camera) {
      mat.uniforms.uCamPos.value.copy(camera.position);
      camera.matrixWorld.extractBasis(mat.uniforms.uCamRight.value, mat.uniforms.uCamUp.value, new THREE.Vector3());
    },
  };
}
