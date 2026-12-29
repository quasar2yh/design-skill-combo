// 갑판 위 구조물: 화물 상자, 반응로, 비상등, 난간과 문, 바닥·상자 글자

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { Rng } from '../util.js';
import { Kit, paint } from './kit.js';
import { LIGHT_PARS, bakeLookup, hullMaterial, lightsChunk, shared } from './materials.js';

const A = CONFIG.arena;

const PAINT = {
  steel: paint('#4b5057', 0.46, 0.85),
  dark: paint('#23262a', 0.6, 0.6),
  black: paint('#121315', 0.72, 0.3),
  rubber: paint('#17181a', 0.95, 0.0),
  bone: paint('#b9b4a4', 0.52, 0.05),
  ochre: paint('#a27a24', 0.55, 0.05),
  gun: paint('#363b42', 0.42, 0.9),
};

const TONES = ['#46545f', '#55584a', '#5f4a42', '#7c7d78'];

function buildCrate(k, size, tone, rng) {
  const { w, d, h } = size;
  const body = paint(TONES[tone], 0.56, 0.12);
  const lid = paint(new THREE.Color(TONES[tone]).multiplyScalar(1.16), 0.54, 0.12);
  const frame = paint(new THREE.Color(TONES[tone]).multiplyScalar(0.72), 0.5, 0.35);
  k.shade = (x, y) => 0.62 + 0.38 * Math.min(1, Math.max(0, y / 0.7));

  k.use(body).at({ p: [0, h / 2, 0] }, () => k.box(w - 0.16, h - 0.14, d - 0.16, 0.03));
  // 뼈대
  k.use(frame);
  const px = w / 2 - 0.08;
  const pz = d / 2 - 0.08;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) k.at({ p: [sx * px, h / 2, sz * pz] }, () => k.box(0.16, h - 0.1, 0.16, 0.035));
  for (const y of [0.13, h - 0.09]) {
    for (const s of [-1, 1]) {
      k.at({ p: [0, y, s * pz] }, () => k.box(w - 0.24, 0.15, 0.16, 0.035));
      k.at({ p: [s * px, y, 0] }, () => k.box(0.16, 0.15, d - 0.24, 0.035));
    }
  }
  // 모서리 쇠붙이
  k.use(PAINT.steel);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      for (const y of [0.1, h - 0.08]) k.at({ p: [sx * (w / 2 - 0.12), y, sz * (d / 2 - 0.12)] }, () => k.box(0.27, 0.2, 0.27, 0.035));
  // 옆면 골
  k.use(body);
  const ribs = (len, off, along) => {
    const n = Math.max(3, Math.round((len - 0.5) / 0.32));
    for (let i = 0; i < n; i++) {
      const t = (i - (n - 1) / 2) * ((len - 0.62) / (n - 1));
      for (const s of [-1, 1])
        k.at({ p: along ? [t, h / 2, s * off] : [s * off, h / 2, t] }, () => k.box(along ? 0.12 : 0.08, h - 0.42, along ? 0.08 : 0.12, 0.028));
    }
  };
  ribs(w, d / 2 - 0.06, true);
  ribs(d, w / 2 - 0.06, false);
  // 뚜껑: 위에서 가장 많이 보이는 면
  k.use(lid).at({ p: [0, h - 0.045, 0] }, () => k.box(w - 0.36, 0.07, d - 0.36, 0.03));
  k.use(frame);
  for (const s of [-1, 1]) k.at({ p: [0, h + 0.005, s * (d / 2 - 0.44)] }, () => k.box(w - 0.62, 0.05, 0.14, 0.02));
  const straps = w > 3 ? [-w * 0.33, w * 0.33] : [];
  k.use(PAINT.dark);
  for (const x of straps) k.at({ p: [x, h + 0.01, 0] }, () => k.box(0.17, 0.06, d - 0.1, 0.02));
  k.use(PAINT.steel);
  for (const s of [-1, 1]) {
    k.at({ p: [s * (w / 2 - 0.42), h + 0.035, 0] }, () => k.box(0.07, 0.07, 0.42, 0.02));
    k.at({ p: [s * (w > 3 ? 0.85 : 0.4), h * 0.62, d / 2 + 0.01] }, () => k.box(0.16, 0.24, 0.07, 0.02));
  }
  // 뚜껑 한쪽의 황토색 경고 줄
  k.use(PAINT.ochre);
  k.at({ p: [(rng.next() < 0.5 ? -1 : 1) * (w / 2 - 0.66), h - 0.004, 0] }, () => k.box(0.1, 0.02, d - 0.62, 0.006));
  k.shade = null;
}

export function createCrates(arena) {
  const k = new Kit();
  const rng = new Rng(11);
  A.crates.forEach((crate, i) => {
    const b = arena.boxes[i];
    k.at({ p: [b.x, 0, b.z], r: [0, b.yaw, 0] }, () => buildCrate(k, A.crateSize[crate.kind], crate.tone, rng));
  });
  const mesh = new THREE.Mesh(k.build(), hullMaterial({ dynamic: false, grime: 1.5 }));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.name = 'crates';
  return mesh;
}

/** 반응로: 네 개의 죔쇠가 푸른 플라스마 기둥을 붙들고, 두 고리가 서로 반대로 돕니다. */
export function createReactor() {
  const group = new THREE.Group();
  group.name = 'reactor';
  const k = new Kit();
  const shell = paint('#6d7276', 0.5, 0.25);
  k.shade = (x, y) => 0.6 + 0.4 * Math.min(1, y / 1.2);
  k.use(PAINT.dark).lathe(
    [
      [0, 0],
      [2.5, 0],
      [2.5, 0.2],
      [2.38, 0.32],
      [2.02, 0.32],
      [1.9, 0.5],
      [1.5, 0.5],
      [1.4, 0.62],
      [0, 0.62],
    ],
    48,
  );
  // 받침 둘레의 방열판
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    if (Math.abs(Math.sin(a * 2 + Math.PI / 2)) > 0.94) continue;
    k.use(i % 2 ? PAINT.steel : PAINT.gun).at({ r: [0, a, 0] }, () => k.at({ p: [0, 0.36, 2.2] }, () => k.box(0.2, 0.1, 0.3, 0.025)));
  }
  k.use(paint('#2a6dff', 0.4, 0, 1.5)).ring(1.93, 2.0, 0.42, 0.5, 48, 0.01);
  // 죔쇠 4개(대각선 방향이라 통로와 겹치지 않음)
  const rib = [
    [2.42, 0.28],
    [2.44, 0.9],
    [2.2, 1.75],
    [1.72, 2.55],
    [1.2, 2.95],
    [1.08, 2.8],
    [1.12, 2.55],
    [1.5, 2.2],
    [1.78, 1.6],
    [1.86, 0.95],
    [1.74, 0.5],
  ];
  for (let i = 0; i < 4; i++) {
    k.at({ r: [0, Math.PI / 4 + (i * Math.PI) / 2, 0] }, () => {
      k.use(shell).at({ r: [-Math.PI / 2, 0, 0] }, () => k.prism(rib, -0.2, 0.2, { c: 0.045 }));
      k.use(PAINT.dark).at({ r: [-Math.PI / 2, 0, 0] }, () => k.prism(rib.map(([r, y]) => [r + 0.02 + (y < 1 ? 0.03 : 0), y - 0.06]), -0.09, 0.09, { c: 0.02 }));
      k.use(PAINT.ochre).at({ p: [2.37, 0.62, 0] }, () => k.box(0.2, 0.16, 0.46, 0.03));
      k.use(PAINT.black).at({ p: [2.37, 0.8, 0] }, () => k.box(0.2, 0.1, 0.46, 0.03));
      k.use(PAINT.ochre).at({ p: [2.35, 0.94, 0] }, () => k.box(0.2, 0.1, 0.46, 0.03));
      k.use(paint('#2f74ff', 0.4, 0, 2.2)).at({ p: [1.94, 1.3, 0], r: [0, 0, 0.16] }, () => k.box(0.05, 0.62, 0.07, 0.01));
      k.use(PAINT.steel).at({ p: [2.2, 0.33, 0] }, () => k.box(0.62, 0.12, 0.62, 0.03));
    });
  }
  // 윗뚜껑
  k.use(PAINT.gun).lathe(
    [
      [0, 2.74],
      [1.12, 2.74],
      [1.26, 2.84],
      [1.26, 3.0],
      [1.12, 3.1],
      [0.86, 3.1],
      [0.8, 3.04],
      [0.62, 3.04],
      [0.56, 3.12],
      [0.42, 3.22],
      [0, 3.22],
    ],
    40,
  );
  k.use(paint('#3b82ff', 0.4, 0, 2.6)).ring(0.64, 0.78, 3.03, 3.065, 40, 0.008);
  for (let i = 0; i < 8; i++) {
    k.use(shell).at({ r: [0, (i * Math.PI) / 4, 0] }, () => k.at({ p: [0, 3.1, 1.0] }, () => k.box(0.12, 0.07, 0.24, 0.02)));
  }
  k.use(PAINT.ochre).cyl(0.17, 3.2, 3.3, 16, 0.03);
  k.shade = null;
  const body = new THREE.Mesh(k.build(), hullMaterial({ dynamic: false, rim: [0.02, 0.06, 0.16], rimPower: 2.4 }));
  body.castShadow = body.receiveShadow = true;
  group.add(body);

  const makeRing = (r, y, n) => {
    const q = new Kit();
    q.use(PAINT.steel).ring(r, r + 0.17, -0.07, 0.07, 48, 0.02);
    for (let i = 0; i < n; i++)
      q.use(i % 3 ? PAINT.dark : paint('#5d9bff', 0.4, 0, 2.4)).at({ r: [0, (i / n) * Math.PI * 2, 0] }, () =>
        q.at({ p: [0, 0, r + 0.13] }, () => q.box(0.2, i % 3 ? 0.2 : 0.09, 0.16, 0.02)),
      );
    const m = new THREE.Mesh(q.build(), hullMaterial({ dynamic: false }));
    m.position.y = y;
    m.castShadow = true;
    group.add(m);
    return m;
  };
  const ringA = makeRing(1.2, 1.12, 12);
  const ringB = makeRing(1.12, 2.02, 9);

  // 플라스마 기둥
  const plasma = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.62, 2.14, 32, 1, true),
    new THREE.ShaderMaterial({
      uniforms: { uTime: shared.uTime, uNoise: shared.uNoise, uReactor: shared.uReactor },
      vertexShader: /* glsl */ `
        varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4( position, 1.0 );
          vN = normalMatrix * normal;
          vV = - mv.xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uNoise; uniform float uTime; uniform float uReactor;
        varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main() {
          float f = abs( dot( normalize( vN ), normalize( vV ) ) );
          float a = texture2D( uNoise, vec2( vUv.x * 2.0 + uTime * 0.06, vUv.y * 0.55 - uTime * 0.42 ) ).r;
          float b = texture2D( uNoise, vec2( vUv.x * 3.0 - uTime * 0.11, vUv.y * 0.8 - uTime * 0.71 ) ).b;
          float n = a * 0.65 + b * 0.6;
          float coreK = pow( f, 1.6 ) * ( 0.55 + n * 0.9 );
          vec3 col = mix( vec3( 0.02, 0.10, 0.62 ), vec3( 0.16, 0.55, 1.9 ), smoothstep( 0.1, 0.8, coreK ) );
          col += vec3( 0.55, 0.95, 1.5 ) * pow( smoothstep( 0.62, 1.35, coreK ), 2.0 ) * 1.6;
          float ends = smoothstep( 0.0, 0.07, vUv.y ) * smoothstep( 1.0, 0.93, vUv.y );
          gl_FragColor = vec4( col * ( 0.7 + 0.3 * ends ) * uReactor * 1.25, 1.0 );
        }`,
    }),
  );
  plasma.position.y = 1.68;
  group.add(plasma);

  // 유리 보호관
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.96, 0.96, 2.14, 40, 1, true),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uReactor: shared.uReactor },
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV;
        void main() {
          vec4 mv = modelViewMatrix * vec4( position, 1.0 );
          vN = normalMatrix * normal; vV = - mv.xyz;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; uniform float uReactor;
        void main() {
          float f = clamp( 1.0 - abs( dot( normalize( vN ), normalize( vV ) ) ), 0.0, 1.0 );
          float glint = smoothstep( 0.62, 0.66, f ) * smoothstep( 0.78, 0.74, f ) * 0.10;
          vec3 c = vec3( 0.05, 0.20, 0.72 ) * ( 0.08 + 0.95 * pow( f, 3.0 ) ) * uReactor + vec3( 0.7, 0.85, 1.0 ) * glint;
          gl_FragColor = vec4( c, 1.0 );
        }`,
    }),
  );
  glass.position.y = 1.68;
  glass.renderOrder = 3;
  group.add(glass);

  return {
    group,
    update(dt) {
      ringA.rotation.y += dt * 0.55;
      ringB.rotation.y -= dt * 0.8;
    },
  };
}

/** 비상등 기둥 + 회전하는 옅은 빛줄기 */
export function createBeacons() {
  const group = new THREE.Group();
  group.name = 'beacons';
  const k = new Kit();
  for (const b of A.beacons) {
    k.at({ p: [b.x, 0, b.z] }, () => {
      k.use(PAINT.dark).at({ p: [0, 0.05, 0] }, () => k.box(0.5, 0.1, 0.5, 0.03));
      k.use(PAINT.ochre).cyl(0.085, 0.1, 0.75, 12, 0.02);
      k.use(PAINT.steel).cyl(0.06, 0.75, 2.86, 12, 0.02);
      k.use(PAINT.dark).cyl(0.19, 2.84, 2.96, 16, 0.02);
      k.use(paint('#ff2414', 0.35, 0, 3.4)).lathe(
        [
          [0, 2.96],
          [0.145, 2.96],
          [0.15, 3.14],
          [0.11, 3.24],
          [0, 3.27],
        ],
        16,
      );
      k.use(PAINT.dark);
      for (let i = 0; i < 4; i++) k.at({ r: [0, (i * Math.PI) / 2, 0] }, () => k.at({ p: [0, 3.1, 0.165] }, () => k.box(0.03, 0.3, 0.03, 0.008)));
      k.use(PAINT.dark).cyl(0.17, 3.25, 3.31, 16, 0.02);
    });
  }
  const poles = new THREE.Mesh(k.build(), hullMaterial({ dynamic: false }));
  poles.castShadow = true;
  group.add(poles);

  // 빛줄기: 등마다 앞뒤로 두 갈래
  const beamGeo = new THREE.PlaneGeometry(1, 1, 1, 1).translate(0.5, 0, 0);
  const beamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.y *= mix( 0.10, 1.0, uv.x );
        gl_Position = projectionMatrix * modelViewMatrix * vec4( p.x, 0.0, p.y, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        float side = 1.0 - abs( vUv.y - 0.5 ) * 2.0;
        // MSAA 가장자리에서는 uv가 1을 살짝 넘을 수 있어 음수의 거듭제곱(NaN)을 막습니다.
        float a = smoothstep( 0.0, 0.9, side ) * pow( max( 1.0 - vUv.x, 0.0 ), 1.8 );
        gl_FragColor = vec4( vec3( 0.95, 0.07, 0.035 ) * a * 0.62, 1.0 );
      }`,
  });
  const beams = A.beacons.map((b) => {
    const pivot = new THREE.Group();
    pivot.position.set(b.x, 3.1, b.z);
    for (const dir of [0, Math.PI]) {
      const m = new THREE.Mesh(beamGeo, beamMat);
      m.scale.set(dir ? 2.8 : 4.6, 1, dir ? 1.1 : 1.9);
      m.rotation.y = dir;
      m.renderOrder = 4;
      pivot.add(m);
    }
    group.add(pivot);
    return pivot;
  });

  return {
    group,
    /** angle: 비상등 회전각. 바닥을 훑는 빛(셰이더)과 눈에 보이는 빛줄기를 같은 각도로 맞춥니다. */
    update(angle) {
      beams.forEach((beam, i) => {
        const a = angle * (i % 2 ? -1 : 1) + i * 1.9;
        beam.rotation.y = a;
        shared.uBeaconDir.value[i].set(Math.cos(a), -Math.sin(a));
      });
    },
  };
}

/** 난간, 네 방향 문, 갑판 밖 연결 다리와 하부 구조 */
export function createPerimeter() {
  const k = new Kit();
  const H = A.half;
  const wallPaint = paint('#3c4147', 0.55, 0.4);
  const capPaint = paint('#50565d', 0.5, 0.5);
  const gate = A.gateWidth / 2;
  const redGlow = paint('#ff2a18', 0.4, 0, 2.3);
  for (let side = 0; side < 4; side++) {
    k.at({ r: [0, (side * Math.PI) / 2, 0] }, () => {
      // 이 좌표계에서 문은 -z(북쪽) 방향
      for (const s of [-1, 1]) {
        const len = H - gate - 0.9;
        const cx = s * (gate + 0.9 + len / 2);
        k.use(wallPaint).at({ p: [cx, 0.3, -H - 0.02] }, () => k.box(len, 0.72, 0.42, 0.05));
        k.use(capPaint).at({ p: [cx, 0.72, -H - 0.02] }, () => k.box(len, 0.14, 0.56, 0.04));
        const n = Math.round(len / 2.5);
        for (let i = 0; i <= n; i++) {
          const x = cx - len / 2 + (i / n) * len;
          k.use(PAINT.steel).at({ p: [x, 0.44, -H + 0.02] }, () => k.box(0.24, 0.98, 0.7, 0.05));
        }
        // 난간 안쪽의 흐린 안내등
        for (let i = 0; i < n; i++) {
          const x = cx - len / 2 + ((i + 0.5) / n) * len;
          k.use(paint('#9fb4c8', 0.5, 0, 0.5)).at({ p: [x, 0.5, -H + 0.2] }, () => k.box(0.7, 0.045, 0.03, 0.008));
        }
        // 문기둥
        k.at({ p: [s * (gate + 0.45), 0, -H - 0.1] }, () => {
          k.use(PAINT.gun).at({ p: [0, 1.2, 0] }, () => k.box(0.86, 2.4, 0.94, 0.08));
          k.use(PAINT.ochre).at({ p: [0, 0.32, 0] }, () => k.box(0.92, 0.26, 1.0, 0.05));
          k.use(PAINT.black).at({ p: [0, 0.58, 0] }, () => k.box(0.9, 0.2, 0.98, 0.05));
          k.use(PAINT.ochre).at({ p: [0, 0.82, 0] }, () => k.box(0.92, 0.2, 1.0, 0.05));
          k.use(capPaint).at({ p: [0, 2.42, 0] }, () => k.box(1.0, 0.16, 1.08, 0.05));
          k.use(redGlow).at({ p: [0, 1.6, 0.48] }, () => k.box(0.12, 0.95, 0.05, 0.015));
          k.use(redGlow).at({ p: [-s * 0.44, 1.6, 0] }, () => k.box(0.05, 0.95, 0.12, 0.015));
          k.use(redGlow).cyl(0.13, 2.5, 2.62, 14, 0.03);
        });
      }
      // 문턱과 바깥 다리
      k.use(PAINT.steel).at({ p: [0, -0.02, -H - 0.24] }, () => k.box(A.gateWidth + 0.1, 0.09, 0.5, 0.03));
      k.use(paint('#2b2f34', 0.6, 0.5)).at({ p: [0, -0.24, -H - 3.6] }, () => k.box(A.gateWidth + 1.2, 0.34, 6.4, 0.05));
      for (let i = 0; i < 6; i++) k.use(PAINT.dark).at({ p: [0, -0.05, -H - 1.05 - i * 1.05] }, () => k.box(A.gateWidth + 0.4, 0.06, 0.16, 0.02));
      for (const s of [-1, 1]) {
        k.use(capPaint).at({ p: [s * (gate + 0.5), 0.04, -H - 3.6] }, () => k.box(0.24, 0.3, 6.4, 0.05));
        for (let i = 0; i < 3; i++) k.use(redGlow).at({ p: [s * (gate + 0.5), 0.22, -H - 1.5 - i * 2] }, () => k.box(0.1, 0.06, 0.34, 0.015));
      }
      // 갑판 옆구리
      k.use(PAINT.gun).at({ p: [0, -0.62, -H - 0.05] }, () => k.box(H * 2 + 0.3, 1.2, 0.5, 0.08));
      k.use(PAINT.dark);
      for (let i = -4; i <= 4; i++) k.at({ p: [i * 4.4, -0.7, -H - 0.36] }, () => k.box(0.5, 1.3, 0.3, 0.05));
    });
  }
  // 네 모퉁이 기둥
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      k.at({ p: [sx * H, 0, sz * H] }, () => {
        k.use(PAINT.gun).at({ p: [0, 0.4, 0] }, () => k.box(1.1, 1.5, 1.1, 0.1));
        k.use(capPaint).at({ p: [0, 1.2, 0] }, () => k.box(1.24, 0.14, 1.24, 0.05));
        k.use(redGlow).cyl(0.16, 1.26, 1.4, 14, 0.03);
      });
  const mesh = new THREE.Mesh(k.build(), hullMaterial({ dynamic: false, grime: 1.3 }));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.name = 'perimeter';
  return mesh;
}

/** 바닥과 상자 위에 스텐실로 찍은 글자 */
export function createDecals(arena, fontFamily) {
  const W = 2048;
  const H = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const positions = [];
  const uvs = [];
  const tint = [];
  let cx = 0;
  let cy = 0;
  let row = 0;

  const label = (text, px, { sub = '', box = false } = {}) => {
    ctx.font = `${px}px ${fontFamily}`;
    const pad = box ? px * 0.34 : 8;
    const tw = Math.max(ctx.measureText(text).width, 1);
    ctx.font = `${px * 0.42}px ${fontFamily}`;
    const sw = sub ? ctx.measureText(sub).width : 0;
    const w = Math.ceil(Math.max(tw, sw) + pad * 2);
    const h = Math.ceil(px * (sub ? 1.62 : 1.12) + (box ? pad : 8));
    if (cx + w > W) {
      cx = 0;
      cy += row + 6;
      row = 0;
    }
    row = Math.max(row, h);
    ctx.fillStyle = ctx.strokeStyle = '#fff';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `${px}px ${fontFamily}`;
    ctx.fillText(text, cx + pad, cy + px * 0.92 + (box ? pad * 0.4 : 0));
    if (sub) {
      ctx.font = `${px * 0.42}px ${fontFamily}`;
      ctx.fillText(sub, cx + pad, cy + px * 1.45 + (box ? pad * 0.4 : 0));
    }
    if (box) {
      ctx.lineWidth = px * 0.07;
      ctx.strokeRect(cx + px * 0.06, cy + px * 0.06, w - px * 0.12, h - px * 0.12);
    }
    const r = { u0: cx / W, u1: (cx + w) / W, v0: 1 - (cy + h) / H, v1: 1 - cy / H, aspect: w / h };
    cx += w + 6;
    return r;
  };

  const place = (r, x, y, z, height, yaw = 0, color = [1, 1, 1]) => {
    const hw = (height * r.aspect) / 2;
    const hh = height / 2;
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const P = (lx, lz) => [x + lx * c + lz * s, y, z - lx * s + lz * c];
    const a = P(-hw, hh);
    const b = P(hw, hh);
    const d = P(hw, -hh);
    const e = P(-hw, -hh);
    positions.push(...a, ...b, ...d, ...a, ...d, ...e);
    uvs.push(r.u0, r.v0, r.u1, r.v0, r.u1, r.v1, r.u0, r.v0, r.u1, r.v1, r.u0, r.v1);
    for (let i = 0; i < 6; i++) tint.push(...color);
  };

  const white = [0.27, 0.28, 0.27];
  const ochre = [0.3, 0.2, 0.045];
  place(label('정비 갑판 07', 210), -8.6, 0.012, -2.3, 1.75, 0, white);
  place(label('반응로 구역', 150, { sub: '관계자 외 접근 금지' }), 7.4, 0.012, 3.0, 1.75, 0, ochre);
  const gates = ['북문', '동문', '남문', '서문'];
  const spots = [
    [5.1, -17.4],
    [16.9, -4.4],
    [5.1, 17.2],
    [-17.0, 4.6],
  ];
  gates.forEach((t, i) => place(label(t, 130), spots[i][0], 0.012, spots[i][1], 1.15, 0, white));
  A.crates.forEach((crate, i) => {
    const b = arena.boxes[i];
    const size = A.crateSize[crate.kind];
    // 세로로 놓인 상자는 글자를 눕혀 카메라에서 바로 읽히게 합니다.
    const upright = Math.abs(b.yaw) > 0.8;
    const yaw = upright ? b.yaw - (Math.PI / 2) * Math.sign(b.yaw) : b.yaw;
    const height = upright ? 0.5 : crate.kind === 'long' ? 0.74 : 0.62;
    place(label(crate.tag, 120), b.x, size.h + 0.004, b.z, height, yaw, [0.62, 0.62, 0.57]);
    const lx = 0;
    const lz = b.hz + 0.62;
    if (Math.abs(b.yaw) < 1)
      place(label(`적재 ${String(i + 1).padStart(2, '0')}`, 64), b.x + lx * b.c + lz * b.s, 0.012, b.z - lx * b.s + lz * b.c, 0.4, b.yaw, white);
  });

  // 닳은 자국
  ctx.globalCompositeOperation = 'destination-out';
  const rng = new Rng(5);
  for (let i = 0; i < 2600; i++) {
    ctx.globalAlpha = rng.range(0.15, 0.8);
    const r = rng.range(0.6, 4.2);
    ctx.beginPath();
    ctx.ellipse(rng.range(0, W), rng.range(0, H), r * rng.range(1, 3.4), r, rng.range(0, 3), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < 190; i++) {
    ctx.globalAlpha = rng.range(0.2, 0.7);
    ctx.lineWidth = rng.range(0.6, 2.2);
    const x = rng.range(0, W);
    const y = rng.range(0, H);
    const a = rng.range(-0.5, 0.5);
    const l = rng.range(20, 160);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  const n = new Float32Array(positions.length);
  for (let i = 1; i < n.length; i += 3) n[i] = 1;
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3));

  const mat = new THREE.MeshStandardMaterial({
    alphaMap: null,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    roughness: 0.66,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, { tMask: { value: tex } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vDeck; varying vec2 vMask;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvDeck = ( modelMatrix * vec4( transformed, 1.0 ) ).xz; vMask = uv;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vDeck; varying vec2 vMask; uniform sampler2D tMask;\n${LIGHT_PARS}`)
      .replace(
        '#include <map_fragment>',
        `vec4 bakeVis = ${bakeLookup('vDeck')}; diffuseColor.a *= texture2D( tMask, vMask ).a * 0.8;`,
      )
      .replace('#include <lights_fragment_begin>', lightsChunk(true));
  };
  const mesh = new THREE.Mesh(g, mat);
  mesh.receiveShadow = true;
  mesh.renderOrder = 1;
  mesh.name = 'decals';
  return mesh;
}
