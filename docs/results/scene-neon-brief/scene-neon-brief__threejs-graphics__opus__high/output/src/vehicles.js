// 비행 차량: 로프트 동체 + 캐노피 + 덕티드 팬 4개 + 항법등/헤드라이트/탐조등
import * as THREE from 'three';
import { createBeamMaterial } from './materials.js';
import { smooth, clamp01, lerp, LOOP } from './util.js';

function hdr(hex, k) { return new THREE.Color(hex).multiplyScalar(k); }

export function buildHoverCar({ paint = 0x1b1e24, accent = 0x18d8ff, withSpot = false, scale = 1 } = {}) {
  const car = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: paint, metalness: 0.75, roughness: 0.28 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x0b0c0f, metalness: 0.5, roughness: 0.5 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x05070a, metalness: 0.9, roughness: 0.06 });
  const thrusterMat = new THREE.MeshBasicMaterial({ color: hdr(accent, 7) });
  const tailMat = new THREE.MeshBasicMaterial({ color: hdr(0xff1030, 9) });
  const headMat = new THREE.MeshBasicMaterial({ color: hdr(0xeaf2ff, 14) });
  const stripMat = new THREE.MeshBasicMaterial({ color: hdr(accent, 3.5) });

  // 동체: 위아래 비대칭 단면을 길이 방향으로 회전체 → 납작하게 스케일
  const prof = [[0, -2.9], [0.32, -2.75], [0.68, -2.3], [0.95, -1.4], [1.06, -0.3], [1.04, 0.9], [0.9, 2.0], [0.62, 2.65], [0.3, 2.9], [0, 2.95]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const hull = new THREE.LatheGeometry(prof, 32);
  hull.rotateX(Math.PI / 2); // 길이축 → z (기수는 -z)
  hull.scale(1, 0.4, 1);
  const hullMesh = new THREE.Mesh(hull, body);
  car.add(hullMesh);
  // 하부 스커트
  const keel = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 4.2), trim);
  keel.position.set(0, -0.38, 0.2);
  car.add(keel);
  // 캐노피
  const can = new THREE.SphereGeometry(0.72, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  can.scale(1, 0.62, 1.75);
  const canMesh = new THREE.Mesh(can, glass);
  canMesh.position.set(0, 0.22, -0.55);
  car.add(canMesh);
  // 측면 라이트 스트립
  for (const s of [-1, 1]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 3.2), stripMat);
    st.position.set(s * 1.02, 0.02, 0.1);
    car.add(st);
  }
  // 덕티드 팬 4개 (링 + 발광 디스크 + 암)
  const ring = new THREE.TorusGeometry(0.44, 0.1, 10, 28);
  ring.rotateX(Math.PI / 2);
  const disc = new THREE.CircleGeometry(0.38, 24);
  disc.rotateX(Math.PI / 2);
  const fans = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(sx * 1.45, -0.12, sz * 1.75);
    g.add(new THREE.Mesh(ring, trim));
    const d = new THREE.Mesh(disc, thrusterMat);
    d.position.y = -0.04;
    g.add(d);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.22), body);
    arm.position.set(-sx * 0.55, 0.05, 0);
    g.add(arm);
    car.add(g);
    fans.push(g);
  }
  // 꼬리 날개
  for (const s of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.9), body);
    fin.position.set(s * 0.45, 0.38, 2.4);
    fin.rotation.set(-0.5, 0, s * 0.25);
    car.add(fin);
  }
  // 후미등 / 헤드라이트
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.05), tailMat);
  tail.position.set(0, 0.02, 2.88);
  car.add(tail);
  for (const s of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.05), headMat);
    h.position.set(s * 0.45, -0.05, -2.75);
    car.add(h);
  }
  // 항법등 (깜빡임)
  const navR = new THREE.MeshBasicMaterial({ color: hdr(0xff2020, 10) });
  const navG = new THREE.MeshBasicMaterial({ color: hdr(0x20ff60, 10) });
  const navGeo = new THREE.SphereGeometry(0.05, 8, 6);
  const nl = new THREE.Mesh(navGeo, navR); nl.position.set(-1.9, -0.1, 1.75); car.add(nl);
  const nr = new THREE.Mesh(navGeo, navG); nr.position.set(1.9, -0.1, 1.75); car.add(nr);

  // 헤드라이트 빔 (가산 원뿔)
  const beamGeo = new THREE.ConeGeometry(2.6, 26, 24, 1, true);
  beamGeo.translate(0, -13, 0);
  const beam = new THREE.Mesh(beamGeo, createBeamMaterial(0xcfe0ff, 0.9));
  beam.position.set(0, -0.05, -2.8);
  beam.rotation.x = Math.PI / 2 - 0.2; // 원뿔의 -y 축을 앞쪽(-z) 약간 아래로
  car.add(beam);

  const ctl = { car, fans, beam, navR, navG, spot: null, under: null, spotBeam: null };

  // 팬 하부 발광이 주변 벽을 비춘다
  const under = new THREE.PointLight(accent, 0, 34, 2);
  under.position.set(0, -0.8, 0);
  car.add(under);
  ctl.under = under;

  if (withSpot) {
    const spot = new THREE.SpotLight(0xdde8ff, 0, 70, 0.32, 0.55, 2);
    spot.position.set(0, -0.5, -1.0);
    spot.castShadow = true;
    spot.shadow.mapSize.set(1024, 1024);
    spot.shadow.camera.near = 1; spot.shadow.camera.far = 60;
    spot.shadow.bias = -0.0004; spot.shadow.normalBias = 0.02;
    const tgt = new THREE.Object3D();
    tgt.position.set(0, -14, -5);
    car.add(tgt);
    spot.target = tgt;
    car.add(spot);
    ctl.spot = spot;
    const sbGeo = new THREE.ConeGeometry(4.6, 15, 28, 1, true);
    sbGeo.translate(0, -7.5, 0);
    const sb = new THREE.Mesh(sbGeo, createBeamMaterial(0xd8e4ff, 0.7));
    sb.position.copy(spot.position);
    sb.rotation.x = Math.atan2(4, 13.5);
    car.add(sb);
    ctl.spotBeam = sb;
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16).rotateX(Math.PI / 2), headMat);
    lens.position.set(0, -0.45, -1.0);
    car.add(lens);
  }
  car.scale.setScalar(scale);
  car.traverse((o) => { if (o.isMesh && !(o.material.isShaderMaterial)) o.castShadow = true; });
  return ctl;
}

// 차량 경로 (t: 0..LOOP). 활동 구간 밖에서는 화면 뒤쪽 멀리 대기.
export function createTraffic(scene) {
  const hero = buildHoverCar({ paint: 0x22262e, accent: 0x20d0ff, withSpot: true, scale: 0.8 });
  const v2 = buildHoverCar({ paint: 0x2a1a22, accent: 0xff3aa0, scale: 1.1 });
  const v3 = buildHoverCar({ paint: 0x1a1d22, accent: 0xffa040, scale: 1.0 });
  for (const v of [hero, v2, v3]) scene.add(v.car);

  const PARK = new THREE.Vector3(0, -200, 400);

  function blink(t, phase) { return ((t * 1.5 + phase) % 1) < 0.12 ? 1 : 0.05; }

  function place(ctl, t, t0, t1, a, b, { bankAmp = 0.05, heading, intensity = 1, spotI = 0 }) {
    const u = (t - t0) / (t1 - t0);
    if (u <= 0 || u >= 1) {
      ctl.car.position.copy(PARK);
      ctl.under.intensity = 0;
      if (ctl.spot) ctl.spot.intensity = 0;
      return null;
    }
    const p = new THREE.Vector3().lerpVectors(a, b, u);
    p.y += Math.sin(u * Math.PI) * 1.2 + Math.sin(t * 2.1) * 0.08;
    ctl.car.position.copy(p);
    ctl.car.rotation.set(Math.sin(t * 1.3) * 0.02 - 0.05, heading, Math.sin(u * 5.0) * bankAmp);
    ctl.fans.forEach((f, i) => { f.rotation.z = Math.sin(t * 3 + i) * 0.05; });
    const fade = smooth(0, 0.06, u) * smooth(1, 0.94, u);
    ctl.under.intensity = 120 * intensity * fade;
    if (ctl.spot) ctl.spot.intensity = spotI * fade;
    ctl.navR.color.setRGB(10 * blink(t, 0), 0.4 * blink(t, 0), 0.4 * blink(t, 0));
    ctl.navG.color.setRGB(0.4 * blink(t, 0.5), 10 * blink(t, 0.5), 1.2 * blink(t, 0.5));
    return u;
  }

  // 원경 차량 흐름: 점 스프라이트 차선, x 이동량이 LOOP 동안 차선 길이의 정수 배
  const lanes = [];
  const laneCount = 7, perLane = 26, L = 420;
  const pos = new Float32Array(laneCount * perLane * 3);
  const attr = new Float32Array(laneCount * perLane * 4);
  let n = 0;
  for (let l = 0; l < laneCount; l++) {
    const y = 34 + l * 11 + (l % 2) * 4;
    const z = -150 - l * 22;
    const dir = l % 2 ? 1 : -1;
    const k = 1 + (l % 3); // 20초에 차선 길이 k바퀴
    const speed = (dir * k * L) / LOOP;
    for (let i = 0; i < perLane; i++) {
      pos[n * 3] = ((i / perLane) + ((l * 0.37) % 1)) * L; pos[n * 3 + 1] = y; pos[n * 3 + 2] = z;
      attr[n * 4] = speed; attr[n * 4 + 1] = dir; attr[n * 4 + 2] = (i * 7 + l) % 5 === 0 ? 1 : 0; attr[n * 4 + 3] = (i * 13 % 7) / 7;
      n++;
    }
    lanes.push({ y, z, dir });
  }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  tg.setAttribute('aLane', new THREE.BufferAttribute(attr, 4));
  const tUniforms = { uTime: { value: 0 }, uL: { value: L }, uScale: { value: 400 } };
  const tm = new THREE.ShaderMaterial({
    uniforms: tUniforms,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uL; uniform float uScale;
      attribute vec4 aLane; varying vec3 vC; varying float vA;
      void main(){
        vec3 p = position;
        p.x = mod(p.x + aLane.x * uTime, uL) - uL * 0.5;
        p.y += sin(p.x * 0.05 + aLane.w * 6.0) * 1.5;
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float d = -mv.z;
        gl_PointSize = clamp(uScale * 0.55 / d, 1.5, 6.0);
        // 진행 방향 따라 앞은 흰색, 뒤는 붉은색으로 보이게 차선마다 색 교대
        vC = aLane.z > 0.5 ? vec3(1.0, 0.75, 0.35) : (aLane.y > 0.0 ? vec3(1.0, 0.92, 0.85) : vec3(1.0, 0.18, 0.2));
        vC *= 3.2;
        vA = exp(-d * 0.006);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vC; varying float vA;
      void main(){
        vec2 q = gl_PointCoord - 0.5;
        float a = smoothstep(0.5, 0.0, length(q));
        gl_FragColor = vec4(vC * a * vA, 1.0);
      }`,
  });
  const points = new THREE.Points(tg, tm);
  points.frustumCulled = false;
  points.layers.set(1); // 원경 점광: 반사 패스와 클레이 모드에서 제외
  scene.add(points);

  // 주인공 차량: 간판과 전선 사이 빈 통로(y≈10)를 따라 골목을 저공 비행
  const A1 = new THREE.Vector3(0.0, 9.4, 30), B1 = new THREE.Vector3(-0.2, 13.5, -110);
  const A2 = new THREE.Vector3(-90, 28, -50), B2 = new THREE.Vector3(90, 30, -50);
  const A3 = new THREE.Vector3(70, 12.5, -66), B3 = new THREE.Vector3(-70, 13.5, -66);

  return {
    hero,
    update(t, viewportH) {
      tUniforms.uTime.value = t;
      tUniforms.uScale.value = viewportH;
      place(hero, t, 7.2, 16.2, A1, B1, { heading: 0, bankAmp: 0.07, spotI: 1400 });
      place(v2, t, 0.6, 7.0, A2, B2, { heading: -Math.PI / 2, bankAmp: 0.03, intensity: 0.4 });
      place(v3, t, 12.8, 18.8, A3, B3, { heading: Math.PI / 2, bankAmp: 0.04, intensity: 0.8 });
    },
    lights: [hero.under, v3.under],
  };
}

export { clamp01, lerp };
