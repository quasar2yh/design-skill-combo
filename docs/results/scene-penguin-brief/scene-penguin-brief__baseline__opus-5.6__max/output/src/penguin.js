// 꼬마 펭귄: 모델, 뼈대, 포즈 적용
import * as THREE from 'three';
import { DEG, clamp, smooth } from './anim.js';
import { createFace, FACE_RECT, HEAD_Y } from './face.js';
import { addInk, toon } from './toon.js';
import { blob, rayToSurface, ring, sdEllipsoid, sdSphere, sdfNormal, sdfSurface, skinBy, smin } from './shapes.js';

export const PENGUIN_COLORS = {
  cap: '#303e78',
  body: '#6c8fd8',
  white: '#fffaf3',
  orange: '#ffa62e',
  bib: '#ffd53d',
  mouth: '#a62c44',
  tongue: '#ff8b98',
};

// 아기 비율: 머리가 몸만큼 크다. 얼굴 요소는 모두 머리 중심 높이(HEAD_Y)를 기준으로 놓는다
const NECK_Y = 0.815;

// 몸 전체를 하나의 찰흙 덩어리로 정의한다 (앞 = +z, 위 = +y, 발바닥 = 0)
const bodySDF = (x, y, z) => {
  let d = sdEllipsoid(x, y, z, [0, 0.5, 0], [0.48, 0.42, 0.43]);
  d = smin(d, sdSphere(x, y, z, [0, 0.4, -0.1], 0.405), 0.18); // 엉덩이
  d = smin(d, sdSphere(x, y, z, [0, 0.43, 0.1], 0.41), 0.18); // 배
  let h = sdEllipsoid(x, y, z, [0, HEAD_Y, 0.02], [0.515, 0.45, 0.455]);
  h = smin(h, sdSphere(Math.abs(x), y, z, [0.26, HEAD_Y - 0.15, 0.16], 0.225), 0.16); // 볼살
  return smin(d, h, 0.17);
};

const BONE = { hips: 0, chest: 1, head: 2, l0: 3, l1: 4, l2: 5, r0: 6, r1: 7, r2: 8 };
const SHOULDER = [0.42, 0.71, 0.0];

const torsoWeights = (_x, y) => {
  const head = smooth(0.72, 0.9, y);
  const hips = 1 - smooth(0.24, 0.62, y);
  return [[BONE.hips, hips], [BONE.chest, 1 - head - hips], [BONE.head, head]];
};

// 배와 턱받이가 함께 출렁이는 정점 변형
const BELLY_HEAD = /* glsl */ `
  uniform vec4 uBelly;
  float bellyMass( vec3 p ) {
    vec3 q = ( p - vec3( 0.0, 0.4, 0.22 ) ) / vec3( 0.42, 0.32, 0.42 );
    return exp( -dot( q, q ) * 1.3 );
  }`;
const BELLY_MOVE = /* glsl */ `
  transformed += bellyMass( position ) * ( uBelly.xyz + normal * uBelly.w );`;

function bibTexture() {
  const w = 640, h = 480;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  const cx = w / 2, cy = 96, rx = 236, ry = 284;
  const cloth = (grow) => {
    c.beginPath();
    c.moveTo(cx - rx - grow, -40);
    c.lineTo(cx - rx - grow, cy);
    c.ellipse(cx, cy, rx + grow, ry + grow, 0, Math.PI, 0, true);
    c.lineTo(cx + rx + grow, -40);
    c.closePath();
  };
  // 레이스 가장자리: 같은 크기 동그라미를 천 둘레에 고르게 두른다
  const bumps = [];
  const n = 13;
  const arc = Array.from({ length: 400 }, (_, i) => {
    const a = Math.PI * (i / 399);
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const walk = [0];
  for (let i = 1; i < arc.length; i++) walk.push(walk[i - 1] + Math.hypot(arc[i][0] - arc[i - 1][0], arc[i][1] - arc[i - 1][1]));
  for (let k = 0; k < n; k++) {
    const want = (walk[walk.length - 1] * k) / (n - 1);
    bumps.push(arc[walk.findIndex((d) => d >= want - 1e-6)]);
  }
  const lace = (r) => {
    for (const [x, y] of bumps) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  };
  c.fillStyle = '#1f2850';
  lace(56);
  c.fillStyle = '#fffdf6';
  lace(41);
  cloth(0);
  c.fill();
  cloth(-22);
  c.fillStyle = PENGUIN_COLORS.bib;
  c.fill();
  // 턱받이 무늬: 먹고 싶은 생선
  c.save();
  c.translate(cx - 4, 218);
  c.rotate(-0.12);
  c.scale(1.06, 1.06);
  c.fillStyle = '#ff7263';
  c.beginPath();
  c.ellipse(-16, 0, 96, 60, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.moveTo(56, 0);
  c.quadraticCurveTo(104, -64, 134, -56);
  c.quadraticCurveTo(118, 0, 134, 56);
  c.quadraticCurveTo(104, 64, 56, 0);
  c.fill();
  c.fillStyle = '#fffdf6';
  c.beginPath();
  c.arc(-66, -12, 15, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#fffdf6';
  c.lineWidth = 9;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(-50, 2, 40, -0.85, 0.85);
  c.stroke();
  c.restore();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const bibHingeZ = () => rayToSurface(bodySDF, [0, NECK_Y - 0.02, 0], [0, 0, 1]);

function bibGeometry() {
  const nx = 18, ny = 16, x0 = 0.33, yTop = NECK_Y - 0.008, yBot = NECK_Y - 0.465;
  const pos = [], nor = [], uv = [], idx = [];
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const x = -x0 + (2 * x0 * i) / nx;
      const y = yTop + ((yBot - yTop) * j) / ny;
      const z = rayToSurface(bodySDF, [x, y, 0], [0, 0, 1]);
      const n = sdfNormal(bodySDF, x, y, z);
      pos.push(x + n.x * 0.022, y + n.y * 0.022, z + n.z * 0.022);
      nor.push(n.x, n.y, n.z);
      uv.push(i / nx, 1 - j / ny);
    }
  }
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

function flipperGeometry(side) {
  const L = 0.52;
  return blob(
    (q, a) => {
      // 끝으로 갈수록 촘촘하게 나눠 둥근 날개 끝이 각지지 않게 한다
      const s = q < 0.4 ? 0.42 * (q / 0.4) : 0.42 + 0.58 * Math.sin(((q - 0.4) / 0.6) * (Math.PI / 2));
      const root = Math.sqrt(clamp(s / 0.07));
      const wide = s < 0.42 ? 0.62 + 0.38 * smooth(0, 0.42, s) : Math.sqrt(Math.max(0, 1 - ((s - 0.42) / 0.58) ** 2));
      const w = 0.125 * wide * root;
      const t = 0.062 * (1 - 0.35 * s) * wide ** 0.7 * root;
      return [
        side * (SHOULDER[0] + 0.05 * s * s + Math.cos(a) * t),
        SHOULDER[1] + 0.03 - L * s,
        SHOULDER[2] - 0.02 * s + Math.sin(a) * w,
      ];
    },
    26,
    20,
  );
}

function footGeometry() {
  const toes = [-0.56, 0, 0.56];
  const reach = (a) => {
    let m = 0;
    toes.forEach((c, i) => {
      const d = Math.atan2(Math.sin(a - c), Math.cos(a - c));
      m = Math.max(m, (i === 1 ? 0.15 : 0.13) * Math.exp(-((d / 0.24) ** 2)));
    });
    return 0.118 + m;
  };
  return blob(
    (s, a) => {
      const r = reach(a);
      if (s < 0.62) {
        const k = (s / 0.62) * (Math.PI / 2);
        return [Math.sin(a) * r * Math.sin(k), 0.012 + 0.075 * Math.cos(k) * (1 - 0.25 * Math.sin(k)), Math.cos(a) * r * Math.sin(k)];
      }
      const k = 1 - (s - 0.62) / 0.38;
      return [Math.sin(a) * r * k * 0.98, 0, Math.cos(a) * r * k * 0.98];
    },
    16,
    54,
  );
}

const beakHalf = (len, wide, up, down, droop) =>
  blob(
    (s, a) => {
      const k = Math.sqrt(clamp(s * 7)) * (1 - s) ** 0.52;
      const sy = Math.sin(a);
      return [Math.cos(a) * wide * k, (sy > 0 ? up : down) * sy * k - droop * s * s, -0.07 + (len + 0.07) * s];
    },
    18,
    24,
  );

const strand = (len, lean, curl, r) =>
  blob((s, a) => {
    const k = r * Math.sqrt(clamp(s * 9)) * (1 - s) ** 0.7;
    return [lean * s + Math.cos(a) * k, len * s, -curl * s * s + Math.sin(a) * k];
  }, 12, 10);

export const PENGUIN_REST = {
  // 위치와 방향 (도). yaw 0 = 카메라 정면(+z), 90 = 화면 오른쪽(+x)
  x: 0, y: 0, z: 0, yaw: 0,
  // 몸 전체 기울기와 그 중심
  pitch: 0, roll: 0, pivotY: 0, pivotZ: 0,
  // 늘이기와 찌그러뜨리기
  sq: 1, fx: 1, fz: 1, lift: 0.05, bx: 0, bz: 0,
  // 척추
  hipsPitch: 0, hipsYaw: 0, hipsRoll: 0,
  chestPitch: 0, chestYaw: 0, chestRoll: 0,
  headPitch: 0, headYaw: 0, headRoll: 0, headSq: 1,
  // 날개 (raise: 옆으로 들기, swing: 앞으로 들기, bend: 휘기, long: 만화처럼 늘이기)
  lRaise: 26, lSwing: 0, lTwist: 42, lBend: 5, lLong: 1,
  rRaise: 26, rSwing: 0, rTwist: 42, rBend: 5, rLong: 1,
  // 발
  lfx: 0, lfy: 0, lfz: 0, lfPitch: 0, lfYaw: 14,
  rfx: 0, rfy: 0, rfz: 0, rfPitch: 0, rfYaw: 14,
  // 1 이면 몸이 기울어도 발은 땅에 붙어 있다
  plant: 1,
  // 1 이면 몸에서 가장 낮은 곳을 땅(y)에 맞춘다 (배로 미끄러질 때)
  ground: 0,
  // 부리
  beak: 0, beakS: 1,
  // 표정
  eyeMode: 'open', eyeOpen: 1, eyeS: 1, eyeY: 0, pupil: 1, lookX: 0, lookY: 0, sparkle: 0,
  lid: 0, lidTilt: 0, brow: 0, browTilt: 0, browA: 0, blush: 0.75, spin: 0,
  // 침 방울 크기
  drool: 0,
  // 따라오는 움직임 (스프링이 채운다)
  tuftX: 0, tuftZ: 0, bib: 0, tailX: 0, tailY: 0, flapLag: 0,
  bellyX: 0, bellyY: 0, bellyZ: 0, bellyW: 0,
};

export function createPenguin() {
  const C = PENGUIN_COLORS;
  const face = createFace();
  const uBelly = { value: new THREE.Vector4() };
  const uBib = { value: 0 };

  const root = new THREE.Group();
  root.name = 'penguin';
  const tilt = new THREE.Group();
  const body = new THREE.Group();
  root.add(tilt);
  tilt.add(body);

  // ── 뼈대 ──
  const bones = Array.from({ length: 9 }, () => new THREE.Bone());
  const [hips, chest, head, l0, l1, l2, r0, r1, r2] = bones;
  hips.position.set(0, 0.26, 0);
  chest.position.set(0, 0.28, 0);
  head.position.set(0, NECK_Y - 0.54, 0.02);
  hips.add(chest);
  chest.add(head);
  for (const [side, a, b, c] of [[1, l0, l1, l2], [-1, r0, r1, r2]]) {
    a.position.set(side * SHOULDER[0], SHOULDER[1] - 0.54, SHOULDER[2]);
    b.position.set(side * 0.006, -0.17, 0);
    c.position.set(side * 0.016, -0.16, 0);
    a.rotation.order = 'XZY';
    chest.add(a);
    a.add(b);
    b.add(c);
  }
  body.add(hips);
  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);

  const skinned = (geo, mat, inkOptions) => {
    const m = new THREE.SkinnedMesh(geo, mat);
    m.bind(skeleton);
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    body.add(m);
    if (inkOptions) addInk(m, inkOptions);
    return m;
  };
  const solid = (geo, mat, parent, inkOptions) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = false;
    parent.add(m);
    if (inkOptions) addInk(m, inkOptions);
    return m;
  };

  // ── 몸통 + 머리 ──
  const bodyGeo = skinBy(
    sdfSurface({ sdf: bodySDF, bottom: [0, 0.41, 0], top: [0, HEAD_Y, 0.02], segs: 80, rows: [18, 16, 26] }),
    torsoWeights,
  );
  const bodyMat = toon({
    uniforms: {
      uBelly,
      uFace: { value: face.texture },
      uCap: { value: new THREE.Color(C.cap) },
      uCoat: { value: new THREE.Color(C.body) },
      uWhite: { value: new THREE.Color(C.white) },
      uRect: { value: new THREE.Vector4(FACE_RECT.x0, FACE_RECT.y0, FACE_RECT.w, FACE_RECT.h) },
    },
    vertexHead: BELLY_HEAD,
    vertexMove: BELLY_MOVE,
    patternHead: /* glsl */ `
      uniform sampler2D uFace; uniform vec3 uCap; uniform vec3 uCoat; uniform vec3 uWhite; uniform vec4 uRect;
      float oval( vec2 p, vec2 c, vec2 r ) { return ( length( ( p - c ) / r ) - 1.0 ) * min( r.x, r.y ); }
      float blend( float a, float b, float k ) { float h = max( k - abs( a - b ), 0.0 ) / k; return min( a, b ) - h * h * k * 0.25; }
      float inside( float d ) { float w = fwidth( d ) * 0.9; return 1.0 - smoothstep( -w, w, d ); }`,
    pattern: /* glsl */ `
      {
        vec3 p = vRest;
        vec2 m = vec2( abs( p.x ), p.y );
        float front = step( 0.0, p.z );
        // 머리와 몸의 색 경계는 늘 목줄 뒤에 숨는다
        float neck = ${(NECK_Y - 0.012).toFixed(3)} - 0.03 * p.z / max( length( p.xz ), 0.001 );
        vec3 coat = mix( uCoat, uCap, inside( neck - p.y ) );
        // 흰 털: 앞가슴에서 배를 지나 엉덩이 밑까지 한 줄로 이어진다
        float fluff = p.y - 0.25 - 0.76 * ( p.z + 0.5 ) + 3.6 * p.x * p.x;
        coat = mix( coat, uWhite, inside( fluff ) * step( p.y, 0.9 ) );
        float mask = oval( m, vec2( 0.2, ${(HEAD_Y + 0.03).toFixed(3)} ), vec2( 0.245, 0.26 ) );
        mask = blend( mask, oval( m, vec2( 0.0, ${(HEAD_Y - 0.17).toFixed(3)} ), vec2( 0.42, 0.18 ) ), 0.07 );
        coat = mix( coat, uWhite, inside( mask ) * front );
        vec2 fuv = ( p.xy - uRect.xy ) / uRect.zw;
        vec3 drawn = texture2D( uFace, clamp( fuv, 0.001, 0.999 ) ).rgb;
        float area = front * step( 0.0, fuv.y ) * step( fuv.y, 1.0 );
        coat *= mix( vec3( 1.0 ), drawn, area );
        diffuseColor.rgb = coat;
      }`,
  });
  const bellyInk = { vertexHead: BELLY_HEAD, vertexMove: BELLY_MOVE, uniforms: { uBelly }, key: 'belly' };
  skinned(bodyGeo, bodyMat, bellyInk);

  // ── 날개 ──
  const coatMat = toon({ color: C.body });
  for (const side of [1, -1]) {
    const first = side > 0 ? BONE.l0 : BONE.r0;
    const geo = skinBy(flipperGeometry(side), (_x, y) => {
      const d = SHOULDER[1] - y;
      const w2 = smooth(0.24, 0.44, d);
      const w1 = smooth(0.07, 0.26, d) * (1 - w2);
      return [[first, 1 - w1 - w2], [first + 1, w1], [first + 2, w2]];
    });
    skinned(geo, coatMat, {});
  }

  // ── 턱받이 ──
  const bibMat = toon({
    map: bibTexture(),
    transparent: true,
    side: THREE.DoubleSide,
    rim: 0,
    uniforms: { uBelly, uBib },
    vertexHead: `${BELLY_HEAD}
      uniform float uBib;
      vec3 swingBib( vec3 v, float s ) {
        float a = uBib * ( 0.12 + 0.88 * smoothstep( 0.0, 0.55, s ) );
        float c = cos( a ), n = sin( a );
        return vec3( v.x, v.y * c + v.z * n, v.z * c - v.y * n );
      }`,
    vertexNormal: /* glsl */ `
      float bibS = clamp( ( ${(NECK_Y - 0.02).toFixed(3)} - position.y ) / 0.42, 0.0, 1.0 );
      objectNormal = swingBib( objectNormal, bibS );`,
    vertexMove: /* glsl */ `
      {
        vec3 hinge = vec3( 0.0, ${(NECK_Y - 0.02).toFixed(3)}, ${(bibHingeZ() + 0.02).toFixed(3)} - 0.9 * position.x * position.x );
        vec3 swung = hinge + swingBib( position - hinge, bibS );
        transformed = mix( position, swung, smoothstep( 0.0, 0.06, bibS ) );
        transformed += bellyMass( position ) * ( uBelly.xyz + normal * uBelly.w ) * 1.02;
      }`,
  });
  // 목줄과 같은 뼈를 따라야 고개를 젖혀도 목줄 위로 삐져나오지 않는다
  const bibWeights = (x, y) => {
    const [[, hips], [, chest], [, head]] = torsoWeights(x, y);
    return [[BONE.hips, hips], [BONE.chest, chest + head]];
  };
  const bib = skinned(skinBy(bibGeometry(), bibWeights), bibMat);
  bib.castShadow = false;
  bib.renderOrder = 2;

  const bandY = (u) => NECK_Y - 0.03 * Math.cos(u);
  const bandR = (u) => rayToSurface(bodySDF, [0, bandY(u), 0], [Math.sin(u), 0, Math.cos(u)]);
  const bandGeo = ring((u, v) => {
    const r = bandR(u) + 0.004 + Math.cos(v) * 0.026;
    return [Math.sin(u) * r, bandY(u) + Math.sin(v) * 0.036, Math.cos(u) * r];
  }, 64, 10);
  const bandMat = toon({ color: C.bib });
  skinned(skinBy(bandGeo, () => [[BONE.chest, 1]]), bandMat, { width: 0.8, lift: 0.032 });

  // 목 뒤의 리본 매듭
  const bow = new THREE.Group();
  bow.position.set(0, bandY(Math.PI) - 0.54, -bandR(Math.PI) - 0.03);
  chest.add(bow);
  for (const side of [1, -1]) {
    const loop = solid(
      blob((s, a) => {
        const k = Math.sin(Math.PI * Math.min(1, s * 1.02)) ** 0.75;
        return [s * 0.17, Math.sin(a) * 0.066 * k * (0.5 + 0.7 * s), Math.cos(a) * 0.03 * k];
      }, 12, 14),
      bandMat, bow, { width: 0.8 },
    );
    loop.scale.x = side;
    loop.rotation.z = side * 0.35;
    const tail = solid(
      blob((s, a) => {
        const k = Math.sqrt(clamp(s * 6)) * Math.sqrt(clamp((1 - s) * 7));
        return [Math.sin(a) * 0.03 * k * (0.7 + 0.5 * s), -0.17 * s, Math.cos(a) * 0.014 * k];
      }, 10, 12),
      bandMat, bow, { width: 0.8 },
    );
    tail.rotation.z = side * 0.42;
    tail.rotation.x = -0.14;
  }
  solid(new THREE.SphereGeometry(0.036, 14, 10), bandMat, bow, { width: 0.8 });

  // ── 머리 장식: 부리, 정수리 깃털 ──
  const orange = toon({ color: C.orange, gloss: 0.22, glossEdge: 0.965 });
  const beak = new THREE.Group();
  beak.position.set(0, HEAD_Y - 0.105 - NECK_Y, 0.455 - 0.02);
  head.add(beak);
  const beakTop = new THREE.Group();
  const beakLow = new THREE.Group();
  beak.add(beakTop, beakLow);
  const beakInk = { color: '#5a2a1c', lift: 0.008 };
  solid(beakHalf(0.18, 0.128, 0.086, 0.016, 0.03), orange, beakTop, beakInk).castShadow = false;
  solid(beakHalf(0.15, 0.108, 0.012, 0.052, 0.004), orange, beakLow, beakInk).castShadow = false;
  const tongue = solid(new THREE.SphereGeometry(1, 28, 18), toon({ color: C.tongue, rim: 0 }), beakLow);
  tongue.castShadow = false;
  tongue.scale.set(0.058, 0.022, 0.078);
  tongue.position.set(0, 0.012, 0.035);
  const mouth = solid(new THREE.SphereGeometry(1, 40, 28), toon({ color: C.mouth, rim: 0 }), beak, { color: '#5a1a2c', width: 0.8, lift: 0.04 });
  mouth.castShadow = false;

  const tuft = new THREE.Group();
  tuft.position.set(0, HEAD_Y + 0.435 - NECK_Y, -0.02);
  head.add(tuft);
  const capMat = toon({ color: C.cap });
  const strands = [
    [0.25, 0.02, 0.1, 0.034, 0],
    [0.19, 0.075, 0.06, 0.028, -0.32],
    [0.18, -0.08, 0.05, 0.027, 0.36],
  ].map(([len, lean, curl, r, rz]) => {
    const m = solid(strand(len, lean, curl, r), capMat, tuft, { width: 0.8 });
    m.rotation.z = rz;
    return m;
  });

  // ── 꼬리 ──
  const tail = new THREE.Group();
  tail.position.set(0, -0.005, -0.47);
  hips.add(tail);
  solid(
    blob((s, a) => {
      const k = Math.sqrt(clamp(s * 5)) * (1 - s ** 2.2) ** 0.6;
      return [Math.cos(a) * 0.105 * k * (1 - 0.35 * s), Math.sin(a) * 0.055 * k + 0.1 * s ** 1.5, 0.09 - 0.25 * s];
    }, 14, 16),
    capMat, tail, {},
  );

  // ── 발과 다리 ──
  const footGeo = footGeometry();
  const legGeo = new THREE.CylinderGeometry(0.052, 0.05, 1, 14, 1, true).translate(0, -0.5, 0);
  const makeFoot = () => {
    const foot = new THREE.Group();
    foot.rotation.order = 'YXZ';
    tilt.add(foot);
    const mesh = solid(footGeo, orange, foot, { color: '#5a2a1c' });
    mesh.position.z = 0.02;
    const leg = solid(legGeo, orange, tilt, { color: '#5a2a1c' });
    return { foot, leg };
  };
  const footL = makeFoot();
  const footR = makeFoot();

  // ── 침 ──
  const drool = solid(
    blob((s, a) => {
      const k = Math.sqrt(clamp(s * 1.05)) * Math.sin(Math.PI * Math.min(1, 0.16 + s * 0.84)) ** 0.6;
      return [Math.cos(a) * 0.034 * k, 0.02 - 0.12 * s, Math.sin(a) * 0.034 * k];
    }, 14, 14),
    toon({ color: '#bfefff', gloss: 0.5, glossEdge: 0.93 }), beakLow, { color: '#4a9cc4', width: 0.7 },
  );
  drool.position.set(0.062, -0.01, 0.085);
  drool.castShadow = false;

  // 효과가 붙을 자리
  const anchors = {
    belly: new THREE.Object3D(),
    crown: new THREE.Object3D(),
    beakTip: new THREE.Object3D(),
  };
  anchors.belly.position.set(0, 0.16, 0.48);
  hips.add(anchors.belly);
  anchors.crown.position.set(0, HEAD_Y + 0.45 - NECK_Y, 0);
  head.add(anchors.crown);
  anchors.beakTip.position.set(0, 0, 0.2);
  beak.add(anchors.beakTip);

  // 몸 표면의 대표 점으로 가장 낮은 높이를 잰다
  const samples = [];
  {
    const at = bodyGeo.attributes.position, si = bodyGeo.attributes.skinIndex, sw = bodyGeo.attributes.skinWeight;
    for (let i = 0; i < at.count; i += 23) {
      const parts = [0, 1, 2].map((k) => [si.getComponent(i, k), sw.getComponent(i, k)]).filter(([, wt]) => wt > 0.01);
      samples.push({ p: new THREE.Vector3().fromBufferAttribute(at, i), parts });
    }
  }
  function lowest() {
    let min = Infinity;
    for (const s of samples) {
      let y = 0;
      for (const [b, wt] of s.parts) y += w.copy(s.p).applyMatrix4(skeleton.boneInverses[b]).applyMatrix4(bones[b].matrixWorld).y * wt;
      if (y < min) min = y;
    }
    for (const f of [footL, footR]) {
      for (const z of [-0.1, 0.25]) min = Math.min(min, w.set(0, 0, z).applyMatrix4(f.foot.matrixWorld).y);
    }
    return min;
  }

  const qi = new THREE.Quaternion();
  const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), w = new THREE.Vector3();
  const down = new THREE.Vector3(0, -1, 0);

  function apply(p, withFace = true) {
    root.position.set(p.x, p.y, p.z);
    root.rotation.y = p.yaw * DEG;

    q.setFromEuler(e.set(p.pitch * DEG, 0, p.roll * DEG, 'XZY'));
    tilt.quaternion.copy(q);
    v.set(0, p.pivotY, p.pivotZ);
    tilt.position.copy(v).sub(v.applyQuaternion(q));

    const inv = 1 / Math.sqrt(p.sq);
    body.scale.set(inv * p.fx, p.sq, inv * p.fz);
    body.position.set(p.bx, p.lift, p.bz);

    hips.rotation.set(p.hipsPitch * DEG, p.hipsYaw * DEG, p.hipsRoll * DEG);
    chest.rotation.set(p.chestPitch * DEG, p.chestYaw * DEG, p.chestRoll * DEG);
    head.rotation.set(p.headPitch * DEG, p.headYaw * DEG, p.headRoll * DEG, 'YXZ');
    const hs = 1 / Math.sqrt(p.headSq);
    head.scale.set(hs, p.headSq, hs);

    for (const [side, a, b, c, raise, swing, twist, bend, long] of [
      [1, l0, l1, l2, p.lRaise, p.lSwing, p.lTwist, p.lBend, p.lLong],
      [-1, r0, r1, r2, p.rRaise, p.rSwing, p.rTwist, p.rBend, p.rLong],
    ]) {
      a.scale.set(1, long, 1);
      a.rotation.set(-swing * DEG, side * twist * DEG, side * raise * DEG);
      b.rotation.z = side * (bend - p.flapLag * 0.6) * DEG;
      c.rotation.z = side * (bend - p.flapLag) * DEG;
    }

    const o = clamp(p.beak);
    beak.scale.setScalar(p.beakS);
    beakTop.rotation.x = -o * 0.42;
    beakTop.position.y = o * 0.02;
    beakLow.rotation.x = o * 0.78;
    beakLow.position.y = -o * 0.022;
    mouth.visible = o > 0.03;
    mouth.scale.set(0.092 + 0.012 * o, 0.012 + 0.088 * o, 0.07);
    mouth.position.set(0, -0.042 * o, 0.0);

    tuft.rotation.set(p.tuftX, 0, p.tuftZ);
    strands.forEach((m, i) => (m.rotation.x = p.tuftX * (0.3 + 0.25 * i)));
    tail.rotation.set(p.tailX, p.tailY, 0);
    uBib.value = p.bib;
    uBelly.value.set(p.bellyX, p.bellyY, p.bellyZ, p.bellyW);

    for (const [side, f, x, y, z, pitch, yaw] of [
      [1, footL, p.lfx, p.lfy, p.lfz, p.lfPitch, p.lfYaw],
      [-1, footR, p.rfx, p.rfy, p.rfz, p.rfPitch, p.rfYaw],
    ]) {
      f.foot.position.set(side * (0.215 + x), y, 0.1 + z);
      f.foot.rotation.set(pitch * DEG, side * yaw * DEG, 0);
      if (p.plant > 0) {
        qi.copy(tilt.quaternion).invert();
        v.copy(f.foot.position).sub(tilt.position).applyQuaternion(qi);
        f.foot.position.lerp(v, p.plant);
        f.foot.quaternion.slerp(qi.multiply(f.foot.quaternion), p.plant);
      }
      // 다리는 엉덩이와 발목 사이를 매번 이어 준다
      v.set(side * 0.19, 0.2, 0.02).multiply(body.scale).add(body.position);
      w.set(0, 0.05, -0.05).applyEuler(f.foot.rotation).add(f.foot.position);
      f.leg.position.copy(v);
      w.sub(v);
      const len = w.length();
      f.leg.quaternion.setFromUnitVectors(down, w.divideScalar(len || 1));
      f.leg.scale.set(1, len, 1);
      f.leg.visible = len > 0.05;
    }

    drool.visible = p.drool > 0.02;
    drool.scale.set(0.7 + 0.3 * p.drool, p.drool, 0.7 + 0.3 * p.drool).multiplyScalar(1.15);

    if (p.ground > 0) {
      root.updateMatrixWorld(true);
      root.position.y += (p.y - lowest()) * p.ground;
    }

    if (withFace) face.draw(p);
  }

  apply(PENGUIN_REST);
  return { root, tilt, body, head, chest, hips, anchors, apply };
}
