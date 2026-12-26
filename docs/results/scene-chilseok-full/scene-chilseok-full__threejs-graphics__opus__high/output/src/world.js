// 세계: 은하 강(빛 알갱이의 흐름), 구름(담채 번짐 스프라이트), 구름 둑, 청사초롱, 베틀, 비.
import * as THREE from 'three';
import { NOISE_GLSL, NOISE_TEX_GLSL, LIGHT_UNIFORMS_GLSL, inkMaterial, mulberry32, shared } from './toon.js';
import { LOOP, BRIDGE, deckY, smooth } from './timeline.js';

// ───────────────────────── 은하 강 ─────────────────────────
function createRiver(scene) {
  const u = {
    uFlowA: { value: 0 }, uFlowB: { value: 0 }, uFlowW: { value: 0.5 },
    uClay: shared.uClay, uNoise: shared.uNoise,
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    extensions: { derivatives: true },
    vertexShader: /* glsl */ `
      varying vec3 vWP;
      void main(){ vec4 wp = modelMatrix*vec4(position,1.0); vWP = wp.xyz; gl_Position = projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: /* glsl */ `
      ${NOISE_GLSL}
      ${NOISE_TEX_GLSL}
      uniform float uFlowA, uFlowB, uFlowW, uClay;
      varying vec3 vWP;
      float grains(vec2 p, float scale, float density, float seed){
        vec2 g = p/scale; vec2 i = floor(g); vec2 f = fract(g);
        float h = hash12(i + seed);
        vec2 c = vec2(hash12(i + seed + 7.1), hash12(i + seed + 3.3))*0.56 + 0.22;
        float r = mix(0.06, 0.20, h*h);
        vec2 dd = (f - c)*vec2(1.0, 0.75);
        float on = step(1.0 - density, hash12(i + seed + 1.7));
        float k = on*(1.0 - smoothstep(r*0.35, r, length(dd)))*(0.35 + h);
        // 화소보다 작아지면 평균 밝기로 수렴(먼 곳 깜박임 방지)
        vec2 fw = fwidth(g);
        float lod = smoothstep(0.15, 0.6, max(fw.x, fw.y));
        return mix(k, density*0.06, lod);
      }
      void main(){
        if (uClay > 0.5) discard;
        vec2 p = vWP.xz;
        float meander = sin(p.y*0.012)*7.0 + sin(p.y*0.031 + 1.3)*3.0;
        float x = p.x - meander;
        float halfW = 15.0 + (tfbm(vec2(p.y*0.015, 3.1)) - 0.5)*14.0;
        float band = exp(-pow(x/halfW, 2.0)*1.7);
        float edge = exp(-pow((abs(x) - halfW*0.85)/3.0, 2.0));
        float dist = length(cameraPosition.xz - p);
        // 두 위상 흐름(5초 주기, 20초 루프에서 이음새 없음)
        vec2 pa = vec2(x, p.y - uFlowA);
        vec2 pb = vec2(x + 17.3, p.y - uFlowB + 41.1);
        float wash = mix(tfbm(pb*vec2(0.08,0.03)), tfbm(pa*vec2(0.08,0.03)), uFlowW);
        float g1 = mix(grains(pb, 0.75, band*0.75, 11.0), grains(pa, 0.75, band*0.75, 11.0), uFlowW);
        float g2 = mix(grains(pb, 2.1, band*0.55, 3.0), grains(pa, 2.1, band*0.55, 3.0), uFlowW);
        vec3 col = vec3(0.32,0.40,0.72)*band*(0.10 + 0.32*wash);
        col += vec3(0.55,0.60,0.85)*edge*0.05*wash;
        // 알갱이 색: 미색 바탕에 드문드문 황·청
        float hue = tvn(p*0.05);
        vec3 gc = mix(vec3(1.0,0.90,0.70), vec3(0.75,0.84,1.0), smoothstep(0.55,0.8,hue));
        col += gc*(g1*0.5 + g2*0.55);
        float far = 1.0 - smoothstep(500.0, 1250.0, dist);
        gl_FragColor = vec4(col*far, 1.0);
      }`,
  });
  const geo = new THREE.PlaneGeometry(110, 1700, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, -7, -550);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  scene.add(mesh);
  const T = 5, speed = 2.6;
  return {
    update(t) {
      const fA = (t / T) % 1, fB = (t / T + 0.5) % 1;
      u.uFlowA.value = fA * T * speed;
      u.uFlowB.value = fB * T * speed;
      u.uFlowW.value = 1 - Math.abs(1 - 2 * fA);
    },
  };
}

// ───────────────────────── 구름 ─────────────────────────
const cloudVS = /* glsl */ `
  uniform vec2 uSize;
  varying vec2 vUv; varying float vDist;
  void main(){
    vec3 c = (modelMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;
    vec3 toCam = cameraPosition - c; toCam.y *= 0.35;
    vec3 f = normalize(toCam);
    vec3 r = normalize(cross(vec3(0.0,1.0,0.0), f));
    vec3 up = cross(f, r);
    vec3 wp = c + r*position.x*uSize.x + up*position.y*uSize.y;
    vUv = position.xy; vDist = length(cameraPosition - c);
    gl_Position = projectionMatrix*viewMatrix*vec4(wp,1.0);
  }`;
const cloudFS = /* glsl */ `
  ${LIGHT_UNIFORMS_GLSL}
  ${NOISE_TEX_GLSL}
  uniform float uSeed, uFade, uTone, uOpacity;
  varying vec2 vUv; varying float vDist;
  void main(){
    vec2 p = vUv;
    float n1 = tfbm(p*vec2(1.7,2.5) + uSeed*13.1);
    float n2 = tfbm2(p*vec2(5.0,7.5) + uSeed*7.7);
    float shape = 1.0 - length(p*vec2(1.0, p.y < 0.0 ? 2.6 : 1.7));
    float m = shape + (n1 - 0.5)*0.95 + (n2 - 0.5)*0.28;
    m -= smoothstep(0.55, 0.98, max(abs(p.x), abs(p.y)))*1.6; // 사각 테두리가 드러나지 않게
    float th = mix(1.75, 0.02, uFade);
    float a = smoothstep(th, th + 0.09, m)*(0.6 + 0.4*smoothstep(0.3, 0.7, n2));
    if (a < 0.004) discard;
    if (uClay > 0.5) { gl_FragColor = vec4(vec3(0.6), a*0.5); return; }
    float rim = 1.0 - smoothstep(th, th + 0.08, m);
    float lit = smoothstep(-0.25, 0.65, p.y + (n1 - 0.5)*0.9);
    vec3 dark = mix(vec3(0.085,0.10,0.19), vec3(0.15,0.17,0.29), uTone);
    vec3 light = mix(vec3(0.30,0.34,0.50), vec3(0.55,0.60,0.76), uTone);
    vec3 col = mix(dark, light, lit*0.9);
    float dry = smoothstep(0.6, 0.85, tvn(vec2(p.x*3.0, p.y*24.0) + uSeed*5.0));
    col *= 1.0 + dry*0.12;
    col = mix(col, vec3(0.045,0.05,0.09), rim*0.6);
    float fog = smoothstep(uFogNear, uFogFar*1.6, vDist);
    col = mix(col, uFogCol*1.15, fog*0.75);
    gl_FragColor = vec4(col, a*uOpacity);
  }`;

function createClouds(scene) {
  const rnd = mulberry32(3301);
  const quad = new THREE.PlaneGeometry(2, 2, 1, 1);
  const clouds = [];
  const add = (opts) => {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        ...shared,
        uSize: { value: new THREE.Vector2(opts.w, opts.h) },
        uSeed: { value: rnd() * 10 }, uFade: { value: 1 }, uTone: { value: opts.tone }, uOpacity: { value: opts.opacity },
      },
      vertexShader: cloudVS, fragmentShader: cloudFS,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(quad, mat);
    m.frustumCulled = false;
    m.renderOrder = opts.order;
    scene.add(m);
    clouds.push({ m, ...opts, phase: rnd() });
  };
  // 북쪽 하늘 아래 띠(숏1 화면 하단에 흐르는 구름)
  for (let i = 0; i < 20; i++) {
    const az = (rnd() - 0.5) * 1.9;
    const d = 170 + rnd() * 240;
    const w = 45 + rnd() * 60;
    add({ x0: Math.sin(az) * d, y: -2 + rnd() * 20, z: -Math.cos(az) * d, w, h: w * (0.22 + rnd() * 0.12), span: 130, tone: 0.3 + rnd() * 0.6, opacity: 0.8, order: 0 });
  }
  // 사방의 먼 구름(지평선 근처에 낮게)
  for (let i = 0; i < 26; i++) {
    const az = rnd() * Math.PI * 2;
    const d = 140 + rnd() * 260;
    const w = 35 + rnd() * 55;
    add({ x0: Math.sin(az) * d, y: -9 + rnd() * 14, z: -Math.cos(az) * d, w, h: w * (0.2 + rnd() * 0.14), span: 120, tone: 0.2 + rnd() * 0.6, opacity: 0.7, order: 0 });
  }
  // 다리 아래 구름 바다
  for (let i = 0; i < 40; i++) {
    const a = rnd() * Math.PI * 2;
    const d = 12 + rnd() * 130;
    const w = 14 + rnd() * 30;
    add({ x0: Math.cos(a) * d, y: -18 + rnd() * 7, z: Math.sin(a) * d * 0.9, w, h: w * (0.24 + rnd() * 0.12), span: 40, tone: 0.05 + rnd() * 0.35, opacity: 0.8, order: -20 });
  }
  return {
    update(t, cycles) {
      for (const c of clouds) {
        // 수명 주기: 정상 바람(1회/루프) + 타임랩스(하늘 회전 3배) → 루프마다 정확히 정수 바퀴
        const s = (((c.phase + t / LOOP + 3 * cycles) % 1) + 1) % 1;
        c.m.position.set(c.x0 + c.span * (s - 0.5), c.y, c.z);
        c.m.material.uniforms.uFade.value = smooth(0, 0.2, s) * (1 - smooth(0.8, 1, s));
      }
    },
  };
}

// ───────────────────────── 구름 둑(다리 양 끝) ─────────────────────────
function createBanks(scene) {
  // 뭉게구름 둑: 크고 작은 덩어리를 겹쳐 가장자리가 물결치게 한다(겹친 경계마다 깊이 먹선이 생김)
  const g = new THREE.SphereGeometry(1, 28, 18);
  const mats = [inkMaterial({ color: 0x8a93b8, soft: 1 }), inkMaterial({ color: 0x737ea6, soft: 1 }), inkMaterial({ color: 0x9aa2c2, soft: 1 })];
  const rnd = mulberry32(5150);
  const key = [
    // 다리 끝을 받치는 덩어리, 소·베틀이 서는 덩어리
    [19.6, -0.92, 0.0, 1.7, 1.0, 2.3], [17.5, -0.8, -2.5, 1.75, 0.95, 1.35], [21.4, -0.7, -0.5, 2.0, 1.2, 2.2],
  ];
  for (const side of [-1, 1]) {
    const lumps = key.map((k) => [...k]);
    for (let i = 0; i < 26; i++) {
      const x = 18.2 + rnd() * 9.5;
      const z = -6.5 + rnd() * 10.5;
      const r = 0.6 + rnd() * 1.6;
      // 사람·소가 지나는 자리 위로는 솟지 않게
      const nearPath = x < 20.8 && z > -3.4 && z < 2.0;
      const top = nearPath ? 0.12 : (x < 21.5 ? 0.6 : 0.4 + rnd() * 2.2);
      const ry = r * (0.55 + rnd() * 0.25);
      lumps.push([x, top - ry, z, r * (1.1 + rnd() * 0.5), ry, r]);
    }
    for (let i = 0; i < 14; i++) { // 아래로 처지는 꼬리 구름
      const x = 17.8 + rnd() * 8, z = -4 + rnd() * 7, r = 0.7 + rnd() * 1.3;
      lumps.push([x, -1.6 - rnd() * 2.2, z, r * 1.4, r * 0.6, r]);
    }
    lumps.forEach((l, i) => {
      const m = new THREE.Mesh(g, mats[i % 3]);
      m.position.set(l[0] * side, l[1], l[2]);
      m.scale.set(l[3], l[4], l[5]);
      m.rotation.y = rnd() * 3;
      scene.add(m);
    });
  }
}

// ───────────────────────── 청사초롱 ─────────────────────────
function createLantern(scene) {
  const grp = new THREE.Group();
  const wood = inkMaterial({ color: 0x3a2a20 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.25, 8), wood);
  post.position.set(0, 1.12, 0);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6), wood);
  arm.rotation.z = Math.PI / 2; arm.position.set(0.24, 2.2, 0);
  grp.add(post, arm);
  const red = inkMaterial({ color: 0xff6a3c, emissive: 0.92 });
  const blue = inkMaterial({ color: 0x2c4f96, emissive: 0.35 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.24, 12), red);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.155, 0.08, 12), blue);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.12, 0.08, 12), blue);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.2, 4), wood);
  const lan = new THREE.Group();
  body.position.y = 0; top.position.y = 0.16; bot.position.y = -0.16; cord.position.y = 0.3;
  lan.add(body, top, bot, cord);
  lan.position.set(0.45, 1.8, 0);
  grp.add(lan);
  // 등불 번짐(가산 혼합 담채 후광)
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { ...shared, uS: { value: 1.3 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `uniform float uS; varying vec2 vUv;
      void main(){ vec4 c = modelViewMatrix*vec4(0.,0.,0.,1.); c.xy += position.xy*uS; vUv = position.xy; gl_Position = projectionMatrix*c; }`,
    fragmentShader: /* glsl */ `${NOISE_GLSL} uniform float uClay; varying vec2 vUv;
      void main(){ if(uClay>0.5) discard; float r = length(vUv); float n = fbm(vUv*3.0+2.0);
        float a = exp(-r*r*5.0)*0.55 + exp(-r*r*30.0)*0.5; a *= 0.75 + 0.5*n;
        gl_FragColor = vec4(vec3(1.0,0.62,0.30)*a, 1.0); }`,
  }));
  halo.position.copy(lan.position);
  halo.renderOrder = 6;
  grp.add(halo);
  grp.position.set(-17.65, 0.04, -1.55);
  scene.add(grp);
  const world = new THREE.Vector3();
  grp.updateMatrixWorld(true);
  lan.getWorldPosition(world);
  shared.uLanternPos.value.copy(world);
  const w = (2 * Math.PI) / LOOP; // 루프 주기의 정수배 주파수
  return { lan, update(t) { lan.rotation.z = Math.sin(t * 4 * w) * 0.06; lan.rotation.x = Math.sin(t * 3 * w + 1) * 0.04; } };
}

// ───────────────────────── 베틀(직녀의 자리) ─────────────────────────
function createLoom(scene) {
  const grp = new THREE.Group();
  const wood = inkMaterial({ color: 0x4a3426 });
  const box = (w, h, d, x, y, z, m = wood) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); grp.add(b); return b; };
  for (const z of [-0.5, 0.5]) {
    box(0.07, 1.35, 0.07, -0.6, 0.67, z); box(0.07, 0.8, 0.07, 0.6, 0.4, z);
    box(1.3, 0.06, 0.06, 0, 0.12, z); const s = box(1.45, 0.06, 0.06, 0.0, 1.0, z); s.rotation.z = -0.45;
  }
  box(0.07, 0.07, 1.15, -0.6, 1.32, 0); box(0.07, 0.07, 1.15, 0.55, 0.78, 0);
  const cloth = inkMaterial({ color: 0xf2ede2 });
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.0, 12), cloth);
  roll.rotation.x = Math.PI / 2; roll.position.set(0.55, 0.88, 0); grp.add(roll);
  // 날실
  const warp = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.9), new THREE.ShaderMaterial({
    uniforms: { ...shared }, transparent: true, side: THREE.DoubleSide, depthWrite: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 vUv; void main(){ float l = smoothstep(0.35,0.5,abs(fract(vUv.x*38.0)-0.5)); gl_FragColor = vec4(vec3(0.92,0.88,0.80), l*0.55); }`,
  }));
  warp.rotation.set(-Math.PI / 2 + 0.45, 0, Math.PI / 2);
  warp.position.set(0.0, 1.06, 0); grp.add(warp);
  grp.position.set(16.5, 0.18, -2.6);
  grp.rotation.y = Math.PI * 0.08;
  scene.add(grp);
}

// ───────────────────────── 비(16초부터) ─────────────────────────
function createRain(scene) {
  const N = 2400;
  const rnd = mulberry32(911);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
  geo.setAttribute('aCorner', new THREE.Float32BufferAttribute([-1, 0, 1, 0, -1, 1, 1, 1], 2));
  geo.setIndex([0, 1, 2, 1, 3, 2]);
  const seeds = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { seeds[i * 4] = rnd(); seeds[i * 4 + 1] = rnd(); seeds[i * 4 + 2] = rnd(); seeds[i * 4 + 3] = rnd(); }
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
  geo.instanceCount = N;
  const u = { ...shared, uRain: { value: 0 }, uCenter: { value: new THREE.Vector3(0, 2.4, 0) }, uRT: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uRain, uRT; uniform vec3 uCenter;
      attribute vec2 aCorner; attribute vec4 aSeed;
      varying float vA; varying float vHead; varying vec2 vC;
      void main(){
        vec3 box = vec3(16.0, 11.0, 16.0);
        float fall = 9.5;
        vec3 vel = vec3(0.9, -fall, 0.25);
        float h = fract(aSeed.w + uRT*fall/box.y);
        vec3 p = uCenter + vec3((aSeed.x - 0.5)*box.x, (0.55 - h)*box.y, (aSeed.y - 0.5)*box.z);
        p.xz += vel.xz/fall*(h*box.y);
        vec3 axis = normalize(vel);
        vec3 toCam = normalize(cameraPosition - p);
        vec3 side = normalize(cross(axis, toCam));
        float len = 0.32 + aSeed.z*0.25;
        float camD = length(cameraPosition - p);
        float w = 0.006 + camD*0.0009;
        vec3 wp = p + side*aCorner.x*w + axis*(aCorner.y - 0.5)*len;
        float on = step(aSeed.z, uRain);
        vA = on*smoothstep(0.6, 1.6, camD)*(1.0 - smoothstep(16.0, 22.0, camD));
        vHead = step(0.82, aSeed.x*7.0 - floor(aSeed.x*7.0));
        vC = aCorner;
        gl_Position = projectionMatrix*viewMatrix*vec4(wp,1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uClay;
      varying float vA; varying float vHead; varying vec2 vC;
      void main(){
        if (uClay > 0.5 || vA < 0.01) discard;
        float across = 1.0 - abs(vC.x);
        float a = across*smoothstep(0.0, 0.7, vC.y)*0.28;
        // 빗방울에 맺히는 빛: 일부 방울 머리의 반짝임
        float glint = vHead*smoothstep(0.82, 1.0, vC.y)*across*1.6;
        vec3 col = vec3(0.62,0.72,0.95)*a + vec3(1.0,0.92,0.75)*glint;
        gl_FragColor = vec4(col*vA, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  scene.add(mesh);
  return {
    update(t) {
      const ramp = smooth(16.0, 17.2, t) * (1 - smooth(19.0, 19.7, t));
      u.uRain.value = ramp * 0.98;
      u.uRT.value = Math.max(0, t - 16);
      mesh.visible = ramp > 0.001;
    },
  };
}

export function createWorld(scene) {
  const river = createRiver(scene);
  const clouds = createClouds(scene);
  createBanks(scene);
  const lantern = createLantern(scene);
  createLoom(scene);
  const rain = createRain(scene);
  return {
    update(t, sky) {
      river.update(t);
      clouds.update(t, sky.cycles);
      lantern.update(t);
      rain.update(t);
    },
  };
}
export { BRIDGE, deckY };
