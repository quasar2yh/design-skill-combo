// 생선: 누워 있을 땐 눈이 X, 아무도 안 볼 땐 꼬리로 벌떡 서는 녀석.
// 기준 자세는 "꼬리로 선" 자세다 (위 = 주둥이 +y, 배 = +z, 옆구리 = ±x).
import * as THREE from 'three';
import { DEG, clamp, smooth } from './anim.js';
import { addInk, toon } from './toon.js';
import { blob, puffy, rayToSurface, ring, sdEllipsoid, sdfNormal, sdfSurface, skinBy, smin, smoothShape } from './shapes.js';

export const FISH_COLORS = {
  back: '#ff6f5e',
  ridge: '#e8504f',
  belly: '#ffe7c4',
  fin: '#ffb648',
  lip: '#ff9c8a',
  ink: '#5a1d38',
};

const CENTER_Y = 0.64; // 몸 중심 높이 (위치를 잡는 기준점)

const fishSDF = (x, y, z) => {
  let d = sdEllipsoid(x, y, z, [0, 0.74, -0.005], [0.19, 0.4, 0.25]);
  d = smin(d, sdEllipsoid(x, y, z, [0, 0.68, 0.06], [0.175, 0.27, 0.215]), 0.1);
  d = smin(d, sdEllipsoid(x, y, z, [0, 0.99, 0.035], [0.145, 0.19, 0.16]), 0.12);
  return smin(d, sdEllipsoid(x, y, z, [0, 0.35, -0.01], [0.072, 0.2, 0.098]), 0.16);
};

const fishWeights = (_x, y) => {
  const a = smooth(0.3, 0.52, y), b = smooth(0.52, 0.74, y), c = smooth(0.74, 0.96, y);
  return [[0, 1 - a], [1, a - b], [2, b - c], [3, c]];
};

export const FISH_REST = {
  // x, z 는 몸 중심의 위치. y 는 바닥에서 뜬 높이, cy 는 공중에 있을 때 몸 중심 높이
  x: 0, z: 0, y: 0, cy: 0, yaw: 90,
  tip: 90, // 0 = 꼬리로 섬, 90 = 앞으로 누움
  roll: -58, // 누웠을 때 옆구리를 카메라 쪽으로 보이는 각도
  spin: 0, // 공중제비
  lean: 0, // 섰을 때 옆으로 기우뚱
  sq: 1,
  bend: 0, // 앞뒤로 굽히기 (+ = 앞으로 숙임)
  curl: 0, // 옆으로 휘기 (팔딱)
  headTurn: 0,
  finL: 0, finR: 0, // 가슴지느러미 앞으로 들기
  finOutL: 12, finOutR: 12,
  finLong: 1, // 왼 지느러미를 만화처럼 늘이기
  tail: 0, tailFan: 1,
  dead: 1, // 1 = 눈이 X
  lid: 0, lookX: 0, lookY: 0, eyeS: 1,
  tongue: 1,
};

export function createFish() {
  const C = FISH_COLORS;
  const inkOpt = { color: C.ink };
  const root = new THREE.Group();
  root.name = 'fish';
  const pose = new THREE.Group(); // 중심점을 기준으로 도는 묶음
  const body = new THREE.Group();
  body.position.y = -CENTER_Y;
  root.add(pose);
  pose.add(body);

  const bones = Array.from({ length: 4 }, () => new THREE.Bone());
  const [b0, b1, b2, b3] = bones;
  b0.position.set(0, 0.3, 0);
  b1.position.set(0, 0.2, 0);
  b2.position.set(0, 0.2, 0);
  b3.position.set(0, 0.2, 0);
  b0.add(b1);
  b1.add(b2);
  b2.add(b3);
  body.add(b0);
  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  const restInverse = body.matrixWorld.clone().invert();

  const solid = (geo, mat, parent, inkOptions = inkOpt) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    parent.add(m);
    if (inkOptions) addInk(m, inkOptions);
    return m;
  };

  // ── 몸통 ──
  const bodyGeo = skinBy(
    sdfSurface({ sdf: fishSDF, bottom: [0, 0.32, -0.005], top: [0, 0.95, 0.02], segs: 56, rows: [12, 22, 18] }),
    fishWeights,
  );
  const bodyMat = toon({
    gloss: 0.26,
    glossEdge: 0.976,
    uniforms: {
      uBack: { value: new THREE.Color(C.back) },
      uRidge: { value: new THREE.Color(C.ridge) },
      uUnder: { value: new THREE.Color(C.belly) },
    },
    patternHead: /* glsl */ `
      uniform vec3 uBack; uniform vec3 uRidge; uniform vec3 uUnder;
      float cut( float d ) { float w = fwidth( d ) * 0.9; return 1.0 - smoothstep( -w, w, d ); }`,
    pattern: /* glsl */ `
      {
        vec3 p = vRest;
        vec3 skin = uBack;
        skin = mix( skin, uRidge, cut( p.z + 0.145 - 0.02 * cos( p.y * 24.0 ) ) );
        // 비늘
        vec2 g = vec2( p.z, p.y ) * 12.5;
        float row = floor( g.y );
        vec2 f = vec2( fract( g.x + 0.5 * mod( row, 2.0 ) ) - 0.5, fract( g.y ) );
        float scale = abs( length( f - vec2( 0.0, 0.92 ) ) - 0.6 ) - 0.065;
        float zone = smoothstep( 0.36, 0.44, p.y ) * smoothstep( 0.84, 0.78, p.y );
        skin = mix( skin, uRidge, cut( scale ) * zone * 0.75 );
        // 아가미
        float gill = abs( length( vec2( p.z - 0.02, p.y - 0.98 ) ) - 0.185 ) - 0.011;
        gill = max( gill, p.y - 0.915 );
        gill = max( gill, abs( p.z - 0.01 ) - 0.13 );
        skin = mix( skin, uRidge * 0.86, cut( gill ) );
        // 배
        float under = 0.088 + 0.012 * sin( p.y * 22.0 ) - p.z;
        skin = mix( skin, uUnder, cut( under ) );
        // 볼터치
        float cheek = length( vec2( p.z - 0.1, p.y - 0.85 ) );
        skin = mix( skin, vec3( 1.0, 0.32, 0.34 ), smoothstep( 0.055, 0.03, cheek ) * 0.5 );
        diffuseColor.rgb = skin;
      }`,
  });
  const bodyMesh = new THREE.SkinnedMesh(bodyGeo, bodyMat);
  body.add(bodyMesh);
  bodyMesh.bind(skeleton);
  bodyMesh.frustumCulled = false;
  bodyMesh.castShadow = true;
  addInk(bodyMesh, inkOpt);

  // ── 지느러미 (그림을 그려 도톰하게 부풀린 뒤 세로 평면으로 세운다) ──
  const finMat = toon({
    color: C.fin,
    uniforms: { uStripe: { value: new THREE.Color('#ff8f3c') } },
    patternHead: 'uniform vec3 uStripe;',
    pattern: /* glsl */ `
      {
        float a = atan( vRest.z, -vRest.y + 0.08 );
        float s = abs( fract( a * 2.6 + 0.5 ) - 0.5 ) - 0.13;
        float w = fwidth( s );
        float reach = length( vRest.zy );
        diffuseColor.rgb = mix( diffuseColor.rgb, uStripe, ( 1.0 - smoothstep( -w, w, s ) ) * smoothstep( 0.1, 0.14, reach ) * 0.8 );
      }`,
  });
  const upright = (shape, options) => puffy(shape, options).rotateY(-Math.PI / 2);

  const tail = new THREE.Group();
  tail.position.set(0, -0.03, -0.005);
  b0.add(tail);
  const tailShape = smoothShape([
    [0, 0.03], [0.07, -0.01], [0.17, -0.11], [0.27, -0.235], [0.245, -0.275], [0.14, -0.235],
    [0.055, -0.165], [0, -0.14],
    [-0.055, -0.165], [-0.14, -0.235], [-0.245, -0.275], [-0.27, -0.235], [-0.17, -0.11], [-0.07, -0.01],
  ]);
  solid(upright(tailShape, { depth: 0.03, bevel: 0.022 }), finMat, tail);

  const dorsal = new THREE.Group();
  dorsal.position.set(0, 0.04, -0.2);
  b2.add(dorsal);
  const dorsalShape = smoothShape([
    [0.07, 0.19], [-0.05, 0.2], [-0.1, 0.13], [-0.145, 0.1], [-0.13, 0.02], [-0.155, -0.04],
    [-0.11, -0.1], [-0.1, -0.17], [-0.02, -0.18], [0.07, -0.2], [0.1, 0],
  ]);
  solid(upright(dorsalShape, { depth: 0.022, bevel: 0.018 }), toon({ color: C.fin }), dorsal);

  const armShape = smoothShape([
    [0, 0.03], [0.055, 0], [0.085, -0.09], [0.07, -0.19], [0.015, -0.235], [-0.045, -0.2], [-0.07, -0.1], [-0.045, 0],
  ]);
  const armGeo = upright(armShape, { depth: 0.016, bevel: 0.016 });
  const arms = {};
  for (const [name, side] of [['L', -1], ['R', 1]]) {
    const x = rayToSurface(fishSDF, [0, 0.72, 0.05], [side, 0, 0]);
    const g = new THREE.Group();
    g.position.set(side * (x + 0.004), 0.72 - 0.7, 0.05);
    g.rotation.order = 'XZY';
    b2.add(g);
    solid(armGeo, finMat, g);
    arms[name] = { g, side };
  }

  // ── 눈 ──
  const white = toon({ color: '#ffffff', rim: 0 });
  const black = new THREE.MeshBasicMaterial({ color: '#1a1733' });
  const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const lidMat = toon({ color: '#f45f55', rim: 0.1 });
  const ball = new THREE.SphereGeometry(1, 28, 20);
  const dome = new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const bar = new THREE.CapsuleGeometry(0.0155, 0.1, 6, 12);
  const eyes = [-1, 1].map((side) => {
    const ey = 0.955, ez = 0.055;
    const x = side * rayToSurface(fishSDF, [0, ey, ez], [side, 0, 0]);
    const g = new THREE.Group();
    g.position.set(x - side * 0.012, ey - 0.9, ez);
    const n = sdfNormal(fishSDF, x, ey, ez).lerp(new THREE.Vector3(side, 0, 0), 0.45).normalize();
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(n, new THREE.Vector3(), new THREE.Vector3(0, 1, 0)));
    b3.add(g);
    const sclera = solid(ball, white, g);
    sclera.scale.set(0.095, 0.095, 0.05);
    const pupil = new THREE.Mesh(ball, black);
    pupil.scale.set(0.05, 0.056, 0.02);
    g.add(pupil);
    const glint = new THREE.Mesh(ball, glintMat);
    glint.scale.set(0.3, 0.3, 0.5);
    glint.position.set(-0.3, 0.38, 0.85);
    pupil.add(glint);
    // 눈꺼풀: 납작한 눈 모양 안에서 반구가 돌며 덮는다
    const lidHolder = new THREE.Group();
    lidHolder.scale.set(0.105, 0.105, 0.076); // 눈동자가 뚫고 나오지 않을 만큼 볼록하게
    g.add(lidHolder);
    const lid = solid(dome, lidMat, lidHolder);
    const cross = new THREE.Group();
    cross.position.z = 0.047;
    for (const r of [45, -45]) {
      const m = new THREE.Mesh(bar, black);
      m.rotation.z = r * DEG;
      m.scale.z = 0.7;
      cross.add(m);
    }
    g.add(cross);
    return { g, pupil, lid, cross, side };
  });

  // ── 입 ──
  const snout = new THREE.Group();
  const top = rayToSurface(fishSDF, [0, 0.99, 0.04], [0, 0.9, 0.44]);
  snout.position.set(0, 0.99 - 0.9 + 0.9 * top, 0.04 + 0.44 * top);
  snout.rotation.x = 64 * DEG - Math.PI / 2;
  b3.add(snout);
  // 도톰한 입술 고리 (구멍이 위를 본다)
  solid(
    ring((u, v) => {
      const fat = 0.03 + 0.006 * Math.cos(u * 2);
      const r = 0.05 + Math.cos(v) * fat;
      return [Math.cos(u) * r * 1.18, Math.sin(v) * fat, Math.sin(u) * r * 0.86];
    }, 36, 12),
    toon({ color: C.lip, gloss: 0.25, glossEdge: 0.95 }), snout,
  );
  const throat = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: '#7d1f3c' }));
  throat.scale.set(0.045, 0.012, 0.035);
  snout.add(throat);
  const tongue = solid(
    blob((s, a) => {
      const k = Math.sqrt(clamp(s * 8)) * Math.sqrt(clamp((1 - s) * 3.2));
      return [Math.cos(a) * 0.033 * k, 0.15 * s - 0.02, Math.sin(a) * 0.014 * k + 0.055 * s * s];
    }, 12, 14),
    toon({ color: '#ff7f96', rim: 0 }), snout, { color: C.ink, width: 0.8 },
  );

  // ── 바닥 붙이기: 대표 점들의 가장 낮은 높이를 구해 땅에 맞춘다 ──
  const samples = [];
  {
    const p = bodyGeo.attributes.position, si = bodyGeo.attributes.skinIndex, sw = bodyGeo.attributes.skinWeight;
    for (let i = 0; i < p.count; i += 17) {
      const at = new THREE.Vector3().fromBufferAttribute(p, i);
      samples.push({
        at,
        parts: [0, 1, 2, 3].map((k) => [si.getComponent(i, k), sw.getComponent(i, k)]).filter(([, wt]) => wt > 0.01),
      });
    }
  }
  const tailTips = [[0.255, -0.27], [-0.255, -0.27], [0.14, -0.25], [-0.14, -0.25]].map(([z, y]) => new THREE.Vector3(0, y, z));
  const boneRest = bones.map((b) => b.matrixWorld.clone().premultiply(restInverse).invert());
  const v = new THREE.Vector3(), acc = new THREE.Vector3();

  function lowest() {
    let min = Infinity;
    for (const s of samples) {
      let y = 0;
      for (const [b, wt] of s.parts) {
        v.copy(s.at).applyMatrix4(boneRest[b]).applyMatrix4(bones[b].matrixWorld);
        y += v.y * wt;
      }
      min = Math.min(min, y);
    }
    for (const t of tailTips) min = Math.min(min, acc.copy(t).applyMatrix4(tail.matrixWorld).y - 0.008);
    return min;
  }

  const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);

  function apply(p) {
    root.position.set(p.x, 0, p.z);
    root.rotation.y = p.yaw * DEG;
    qa.setFromAxisAngle(AX, (p.tip + p.spin) * DEG);
    qb.setFromAxisAngle(AZ, p.lean * DEG);
    qa.premultiply(qb);
    qb.setFromAxisAngle(AY, p.roll * DEG);
    pose.quaternion.copy(qa).multiply(qb);
    const inv = 1 / Math.sqrt(p.sq);
    pose.scale.set(inv, p.sq, inv);

    const nod = (p.bend / 3) * DEG, side = (p.curl / 3) * DEG;
    b0.rotation.set(-nod * 0.4, 0, -side * 0.5);
    b1.rotation.set(nod, 0, side);
    b2.rotation.set(nod, 0, side);
    b3.rotation.set(nod, p.headTurn * DEG, side);
    tail.rotation.set(0, 0, p.tail * DEG);
    tail.scale.set(1, 1, p.tailFan);

    arms.L.g.rotation.set(-p.finL * DEG, 0, -p.finOutL * DEG);
    arms.R.g.rotation.set(-p.finR * DEG, 0, p.finOutR * DEG);
    arms.L.g.scale.y = p.finLong;

    const dead = p.dead > 0.5;
    for (const e of eyes) {
      e.g.scale.setScalar(p.eyeS);
      e.cross.visible = dead;
      e.pupil.visible = e.lid.visible = !dead;
      // lookX: + 는 배 쪽(앞), lookY: + 는 주둥이 쪽(위)
      e.pupil.position.set(-e.side * p.lookX * 0.036, p.lookY * 0.03, 0.043 - 0.008 * (p.lookX ** 2 + p.lookY ** 2));
      e.lid.rotation.x = (-62 + 152 * clamp(p.lid)) * DEG;
    }
    tongue.visible = p.tongue > 0.03;
    tongue.scale.set(1, p.tongue, p.tongue);

    root.updateMatrixWorld(true);
    const lift = Math.max(p.y - lowest(), p.cy - 0);
    root.position.y = lift;
    root.updateMatrixWorld(true);
  }

  apply(FISH_REST);
  return { root, body, head: b3, apply };
}
