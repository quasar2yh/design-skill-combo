// 바위 조각을 쌓아 만든 정상과 봉우리들, 그리고 먼 능선
import * as THREE from 'three';
import { atmo } from '../film/look.js';
import { coarser, creased } from '../dragon/mesh-data.js';

// 활짝 편 날개가 정상에 드리우는 그늘. x, y: 중심(xz), z: 반경, w: 세기
export const wingShade = { value: new THREE.Vector4(0, 0, 14, 0) };
const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
const rng = (s) => () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// 세계 좌표 삼면 투영으로 바위 결과 눈을 입힌다
function rockMaterial(tex, { snow = 1, scale = 1, color = '#4a4644', light = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0 });
  const u = { tRock: { value: tex.rock }, uSnow: { value: snow }, uRS: { value: scale }, uGlow: atmo.uGlow, uShade: wingShade };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aAO; attribute vec4 aSoft; varying vec3 vWP, vWN; varying float vAO, vUp;`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 wpR=vec4(transformed,1.0); vec3 wnR=objectNormal, wsR=aSoft.xyz;
        #ifdef USE_INSTANCING
          wpR=instanceMatrix*wpR; mat3 iR=mat3(instanceMatrix); vec3 qR=1.0/vec3(dot(iR[0],iR[0]),dot(iR[1],iR[1]),dot(iR[2],iR[2])); wnR=iR*(wnR*qR); wsR=iR*(wsR*qR);
        #endif
        mat3 mR=mat3(modelMatrix); vWP=(modelMatrix*wpR).xyz; vWN=normalize(mR*(wnR/vec3(dot(mR[0],mR[0]),dot(mR[1],mR[1]),dot(mR[2],mR[2])))); vUp=normalize(wsR).y; vAO=aAO;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D tRock; uniform float uSnow,uRS; uniform vec3 uGlow; uniform vec4 uShade; varying vec3 vWP,vWN; varying float vAO,vUp;
        void tri3(vec3 p, out vec4 a, out vec4 b, out vec4 c){ a=texture2D(tRock,p.zy); b=texture2D(tRock,p.xz); c=texture2D(tRock,p.xy); }
        vec3 bumpR(vec4 a, vec4 b, vec4 c, vec3 w, vec3 n, float k){ a=a*2.0-1.0; b=b*2.0-1.0; c=c*2.0-1.0; return normalize(n+k*(vec3(0.0,a.y,a.x)*w.x+vec3(b.x,0.0,b.y)*w.y+vec3(c.x,c.y,0.0)*w.z)); }
        vec3 gWN; vec4 gR1,gR2; float gSnow;`)
      .replace('#include <map_fragment>', `
        vec3 n0=normalize(vWN); vec3 bw=pow(abs(n0),vec3(5.0)); bw/=bw.x+bw.y+bw.z;
        vec3 rp=vWP*uRS; vec4 a1,b1,c1,a2,b2,c2; tri3(rp/9.0,a1,b1,c1); tri3(rp/2.3+0.37,a2,b2,c2);
        gR1=a1*bw.x+b1*bw.y+c1*bw.z; gR2=a2*bw.x+b2*bw.y+c2*bw.z; gWN=bumpR(a2,b2,c2,bw,bumpR(a1,b1,c1,bw,n0,1.15),0.7);
        float cav=gR1.b*0.6+gR2.b*0.4;
        vec3 alb=diffuseColor.rgb*mix(0.55,1.45,cav)*mix(vec3(0.86,0.92,1.02),vec3(1.18,1.0,0.84),gR1.a);
        // 눈과 서리: 위를 보는 면에 쌓이고 틈으로 스며든다
        ${light ? 'float hB=0.62;' : 'vec3 q9=rp/9.0; float hB=texture2D(tRock,q9.zy,3.2).b*bw.x+texture2D(tRock,q9.xz,3.2).b*bw.y+texture2D(tRock,q9.xy,3.2).b*bw.z; // 흐린 높이: 실금은 눈에 덮인다'}
        float up=mix(n0.y,min(n0.y,vUp),0.6); // 면이 꺾이는 가장자리에서는 눈이 물러난다
        gSnow=smoothstep(0.62,0.80,gWN.y*0.16+up*0.84+(gR1.a-0.5)*0.90+(gR2.a-0.5)*0.42+(0.62-hB)*0.60)*uSnow;
        gSnow=max(gSnow,0.30*uSnow*smoothstep(0.62,0.95,gR2.a+gWN.y*0.35));
        diffuseColor.rgb=mix(alb,vec3(0.70,0.76,0.86),gSnow);
        gWN=normalize(mix(gWN,n0,gSnow*0.8));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(0.93-0.18*gR2.b,0.62,gSnow);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gWN,0.0)).xyz);')
      .replace('#include <aomap_fragment>', `float wsh=uShade.w*exp(-dot(vWP.xz-uShade.xy,vWP.xz-uShade.xy)/(uShade.z*uShade.z))*smoothstep(-9.0,-1.0,vWP.y); float occ=vAO*mix(0.6,1.0,cav)*(1.0-0.72*wsh); reflectedLight.indirectDiffuse*=occ; reflectedLight.indirectSpecular*=occ; reflectedLight.directDiffuse*=mix(0.7,1.0,vAO)*(1.0-0.42*wsh);`);
  };
  m.customProgramCacheKey = () => 'rock';
  return m;
}

// light: 약한 그래픽 장치용 거친 모델
export function createTerrain(geo, tex, light = false) {
  const group = new THREE.Group(); group.matrixAutoUpdate = false;
  const sets = Object.fromEntries(Object.keys(geo).map((k) => [k, { near: [], far: [] }]));
  const topY = {}; for (const k in geo) { geo[k].computeBoundingBox(); topY[k] = geo[k].boundingBox.max.y; }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  const put = (kind, x, top, z, s, yaw, tx = 0, tz = 0, lay = 'near', sy = 1) => {
    // top: 조각 윗면 높이
    const S = typeof s === 'number' ? [s, s * sy, s] : s;
    E.set(tx, yaw, tz, 'YXZ'); Q.setFromEuler(E);
    M.compose(new THREE.Vector3(x, top - topY[kind] * S[1] * 0.93, z), Q, new THREE.Vector3(...S));
    sets[kind][lay].push(M.clone());
  };
  const R = rng(20);
  const pickOf = (a) => a[Math.floor(R() * a.length)];

  // ---- 정상 ----
  // 용이 누운 바닥: 넓적한 판석
  for (const [x, z, t] of [[0, 0.4, -0.04], [3.6, 0.9, -0.08], [-3.6, 0.8, -0.06], [1.2, 3.6, -0.12], [0.4, -3.2, 0.02], [4.4, -2.0, -0.05], [-3.8, -2.2, 0.02], [-3.4, 3.8, -0.16], [4.6, 3.6, -0.16], [5.6, 1.0, -0.2], [-5.4, 1.4, -0.16], [0.6, 5.0, -0.5]])
    put('slab', x, t, z, [1.75 + R() * 0.35, 1.9, 1.75 + R() * 0.35], R() * 6.28, (R() - 0.5) * 0.04, (R() - 0.5) * 0.04);
  // 절벽: 바깥으로 갈수록 가파르게 떨어지는 기둥들. 왼쪽 뒤와 오른쪽에 곁봉
  const lean = 0.09;
  for (const [r, n, drop] of [[6.7, 11, 0.7], [7.9, 11, 3.7], [9.3, 12, 7.6], [10.9, 12, 11.2], [12.9, 12, 14.5]]) for (let i = 0; i < n; i++) {
    const a = ((i + (R() - 0.5) * 0.7) / n) * Math.PI * 2, x = Math.cos(a) * r * 1.06 + 0.2, z = Math.sin(a) * r * 0.9 + 0.7;
    const ridge = 3.6 * Math.exp(-Math.pow((a - 3.5) / 0.4, 2)) + 3.2 * Math.exp(-Math.pow((a - 0.3) / 0.34, 2)) + 2.4 * Math.exp(-Math.pow((a - 2.3) / 0.3, 2));
    const front = Math.max(Math.sin(a), 0) * 0.45;
    const top = -drop - front + ridge * clamp01((r - 7) / 3) + (R() - 0.5) * 2.6 * clamp01((r - 6) / 2);
    const s = 1.3 + R() * 0.95 + r * 0.05;
    put(pickOf(['colA', 'colB', 'fin', 'colA', 'colB']), x, top, z, [s, s * (1.6 + R() * 0.6), s], R() * 6.28, Math.sin(a) * 0.07 * R(), -Math.cos(a) * 0.06 * R() + lean);
  }
  for (const [x, t, z, s, k] of [[-11.6, -4.4, -4.5, 1.9, 'colB'], [-14.6, -8.2, -3.4, 2.1, 'fin'], [-17.6, -11.4, -5.5, 2.4, 'colA'], [11.8, -5.6, 0.6, 1.8, 'fin'], [14.4, -9.4, 2.2, 2.2, 'colB'], [8.0, -9.0, 8.8, 1.9, 'fin'], [-8.0, -8.6, 8.4, 2.0, 'colA'], [17.8, -12.0, -1.0, 2.6, 'colA']])
    put(k, x, t, z, [s, s * 2.2, s], R() * 6.28, (R() - 0.5) * 0.12, lean + (R() - 0.5) * 0.1);
  // 정상 가장자리에 선 바위 날: 평평한 윤곽을 깨고 용을 감싼다
  for (const [x, t, z, s, y, k] of [[-7.7, 1.5, -2.6, 0.95, 0.5, 'fin'], [-8.7, -0.7, -0.2, 0.9, 1.4, 'colB'], [-6.6, 0.5, -4.6, 0.85, 2.3, 'colA'], [7.6, 1.1, -3.4, 0.9, 2.7, 'fin'], [8.6, -1.2, -1.2, 0.95, 0.2, 'colA'], [5.6, 0.5, -5.2, 0.8, 1.2, 'colB'], [-7.4, -0.5, 4.2, 0.75, 0.8, 'colB']])
    put(k, x, t, z, [s, s * 1.7, s], y, (R() - 0.5) * 0.12, lean + (R() - 0.5) * 0.12);
  // 선반 위 돌덩이
  for (let i = 0; i < 34; i++) { const a = R() * 6.28, r = 6.5 + R() * 1.7, s = 0.2 + R() * R() * 0.7; const x = Math.cos(a) * r, z = Math.sin(a) * r + 0.6; put(pickOf(['boulA', 'boulB']), x, -0.3 - Math.max(r - 6.8, 0) * 0.9 + s * 0.4, z, s, R() * 6.28, (R() - 0.5) * 0.5, (R() - 0.5) * 0.5); }

  // ---- 곁 봉우리들 ----
  const spire = (cx, cz, top, S, n, seed) => {
    const q = rng(seed);
    for (let i = 0; i < n; i++) {
      const f = i / n, r = Math.pow(f, 0.8) * S * 5.2, a = i * 2.4 + q() * 0.8, k = ['colA', 'colB', 'fin'][Math.floor(q() * 3)];
      const s = S * (0.85 + 0.55 * f + q() * 0.35), t = top - Math.pow(f, 1.15) * S * 11 + (q() - 0.5) * S * 1.6;
      put(k, cx + Math.cos(a) * r, t, cz + Math.sin(a) * r * 0.8, [s, s * (1.7 + q() * 0.5), s], q() * 6.28, (q() - 0.5) * 0.14, lean * 0.8 + (q() - 0.5) * 0.16, 'far');
    }
  };
  spire(-88, -118, 9, 6.0, 15, 3); spire(-128, -176, 4, 7.0, 13, 4); spire(74, -150, 13, 6.6, 15, 5); spire(118, -205, 20, 9.0, 16, 6);
  spire(-46, -240, -1, 6.5, 11, 7); spire(38, -330, 17, 10, 14, 8); spire(-250, -330, 30, 15, 17, 9); spire(232, -380, 34, 16, 17, 10); spire(-62, -66, -8, 3.4, 9, 11); spire(58, -58, -7.5, 3.2, 9, 12); spire(170, -110, -2, 6.5, 10, 13); spire(-190, -150, 2, 8, 12, 14);

  const nearM = rockMaterial(tex, { light }), farM = rockMaterial(tex, { scale: 0.32, light });
  // 가까운 조각부터 그려 가려질 화소의 계산을 아낀다(모든 숏이 대체로 같은 쪽을 본다)
  const depthOf = (m) => m.elements[12] * -0.25 + m.elements[14] * -0.97;
  for (const k in sets) for (const lay of ['near', 'far']) {
    const L = sets[k][lay]; if (!L.length) continue; L.sort((a, b) => depthOf(a) - depthOf(b));
    const im = new THREE.InstancedMesh(creased(lay === 'near' ? (light ? coarser(geo[k], 0.12) : geo[k]) : coarser(geo[k], light ? 0.42 : 0.17), 34), lay === 'near' ? nearM : farM, L.length);
    L.forEach((m, i) => im.setMatrixAt(i, m)); im.frustumCulled = false; im.matrixAutoUpdate = false;
    im.receiveShadow = lay === 'near'; im.castShadow = lay === 'near'; im.renderOrder = lay === 'near' ? 1 : 2; group.add(im);
  }

  // ---- 먼 능선 ----
  const h2 = (x) => { const s = Math.sin(x * 127.1 + 74.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x) => { const i = Math.floor(x), f = x - i, w = f * f * (3 - 2 * f); return h2(i) * (1 - w) + h2(i + 1) * w; };
  const ridgeN = (x, o) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { const n = 1 - Math.abs(vn(x * f + i * 17.3) * 2 - 1); s += a * n * n; a *= 0.5; f *= 2.07; } return s; };
  const rangeMat = new THREE.MeshStandardMaterial({ color: '#3a3a44', roughness: 1 });
  const uR = { tRock: { value: tex.rock } };
  rangeMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uR);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP,vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=position; vWN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRock; varying vec3 vWP,vWN;').replace('#include <map_fragment>', `vec4 rr=texture2D(tRock,vWP.xy/260.0+vWP.z/900.0); float sn=smoothstep(0.42,0.72,normalize(vWN).y+(rr.b-0.5)*0.7+(rr.a-0.5)*0.4); diffuseColor.rgb=mix(diffuseColor.rgb*(0.5+rr.b),vec3(0.66,0.72,0.84),sn);`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(viewMatrix*vec4((rr.x-0.5)*1.3,0.0,(rr.y-0.5)*1.3,0.0)).xyz);');
  };
  const range = (rad, base, amp, freq, seed, sunPeak = 0) => {
    const NA = 420, NR = 14, P = [], I = [];
    for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) {
      const az = -1.35 + (2.7 * i) / NA, v = j / NR, w = 1 - Math.abs(v * 2 - 1);
      const sunK = Math.exp(-Math.pow((az - 0.40) / 0.17, 2));
      const crest = base + amp * ridgeN(az * freq + seed, 6) + sunPeak * sunK * (0.72 + 0.28 * ridgeN(az * freq * 2.2 + seed, 4));
      const spur = ridgeN(az * freq * 5 + seed * 3 + v * 1.7, 4);
      const y = -60 + (crest + 60) * Math.pow(w, 0.62) * (1 - 0.34 * (1 - w) * spur * 2);
      const r = rad + (v - 0.5) * rad * 0.34 + (spur - 0.4) * rad * 0.05;
      P.push(-Math.sin(az) * r, y, -Math.cos(az) * r);
    }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + 1, c = a + NA + 1, d = c + 1; I.push(a, b, d, a, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, rangeMat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 3; group.add(m);
  };
  range(780, -16, 62, 3.1, 1.3, 74);
  range(1350, 6, 96, 3.7, 9.1, 24);
  range(2300, 30, 150, 4.3, 5.7, 0);
  return group;
}
