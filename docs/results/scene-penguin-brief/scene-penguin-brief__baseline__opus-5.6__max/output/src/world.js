// 무대: 얼음판, 얼음 구멍, 바다, 빙산, 하늘, 표지판, 눈발
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { DEG, TAU, lerp, rng, smooth } from './anim.js';
import { drawText } from './lettering.js';
import { ball, sdEllipsoid, sdfSurface, smin } from './shapes.js';
import { addInk, toon } from './toon.js';

export const HOLE = { x: 3.05, z: 0, r: 1.15 };
export const WATER_Y = -0.2;
export const PILE = { x: -4.55, z: -0.75, h: 0.62 };
const LOOP = 20;
const SEA_Y = -0.62;

const rimRadius = (a) =>
  HOLE.r * (1 + 0.03 * Math.sin(3 * a + 0.6) + 0.018 * Math.sin(5 * a + 2.1) + 0.01 * Math.sin(9 * a));
const shoreRadius = (a) => 13.4 + 1.5 * Math.sin(2 * a + 0.8) + 0.9 * Math.sin(3 * a + 2) + 0.4 * Math.sin(8 * a + 1);

/** 배우들이 다니는 길은 평평하고, 멀어질수록 눈밭이 완만하게 굽이친다 */
export function groundHeight(x, z) {
  const dx = Math.max(-5.6 - x, 0, x - 4.9);
  const d = Math.hypot(dx, Math.max(Math.abs(z) - 1.7, 0));
  const m = smooth(0.1, 4.2, d);
  const wave = 0.13 + 0.2 * Math.sin(x * 0.55 + 1.3) * Math.cos(z * 0.5 - 0.4) + 0.08 * Math.sin(x * 1.25 + z * 0.8);
  const berm = 0.42 * smooth(4, 9, -z) * (0.65 + 0.35 * Math.sin(x * 0.42 + 2));
  return Math.max(0, m * wave) + berm;
}

// 격자점마다 정해진 난수. 소수로 섞는 해시는 GPU 오차로 칸 경계가 어긋나 얼음 테두리가 끊겨서 정수로 섞는다
const NOISE = /* glsl */ `
  float hash21( vec2 p ) {
    uvec2 q = uvec2( ivec2( round( p ) ) ) * uvec2( 1597334673u, 3812015801u );
    return float( ( q.x ^ q.y ) * 1597334673u ) / 4294967295.0;
  }
  float vnoise( vec2 p ) {
    vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
    return mix( mix( hash21( i ), hash21( i + vec2( 1, 0 ) ), f.x ), mix( hash21( i + vec2( 0, 1 ) ), hash21( i + vec2( 1, 1 ) ), f.x ), f.y );
  }`;

// ── 얼음판 ────────────────────────────────────────────────
function floe() {
  const A = 176;
  // 구멍 안벽 → 둥근 턱 → 눈밭 → 바닷가 절벽
  const rim = [[0.955, -0.7], [0.975, -0.38], [0.99, -0.12], [1.0, -0.035], [1.025, 0.02], [1.075, 0.045], [1.14, 0.035], [1.24, 0.008], [1.36, 0]];
  const field = 40;
  const rows = rim.length + field + 3;
  const pos = [], idx = [];
  for (let r = 0; r < rows; r++) {
    for (let j = 0; j < A; j++) {
      const a = (j / A) * TAU;
      const R0 = rimRadius(a), R1 = shoreRadius(a);
      let rad, y;
      if (r < rim.length) {
        rad = R0 * rim[r][0];
        y = rim[r][1];
      } else if (r < rim.length + field) {
        const k = ((r - rim.length + 1) / field) ** 1.55;
        rad = lerp(R0 * 1.36, R1, k);
        y = groundHeight(HOLE.x + Math.cos(a) * rad, HOLE.z + Math.sin(a) * rad);
      } else {
        const k = r - rim.length - field;
        rad = R1 + [0.12, 0.16, 0.05][k];
        y = [groundHeight(HOLE.x + Math.cos(a) * R1, HOLE.z + Math.sin(a) * R1) - 0.06, -0.25, SEA_Y - 0.3][k];
      }
      pos.push(HOLE.x + Math.cos(a) * rad, y, HOLE.z + Math.sin(a) * rad);
    }
  }
  for (let r = 0; r < rows - 1; r++) {
    for (let j = 0; j < A; j++) {
      const a = r * A + j, b = r * A + ((j + 1) % A), c = a + A, d = b + A;
      idx.push(a, b, d, a, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const uniforms = { uFeet: { value: new THREE.Vector4(0, 0, 1, 0) } };
  const mat = toon({
    rim: 0,
    uniforms,
    patternHead: `${NOISE}\nuniform vec4 uFeet;`,
    // 펭귄이 딛고 선 자리의 그늘 (x, z, 반지름, 세기). 드리운 그림자와 같은 색으로 이어진다
    lit: /* glsl */ `
      { float d = length( vRest.xz - uFeet.xy ) / uFeet.z;
        reflectedLight.directDiffuse *= 1.0 - uFeet.w * smoothstep( 1.0, 0.88, d ) * step( -0.06, vRest.y ); }`,
    pattern: /* glsl */ `
      {
        vec2 p = vRest.xz;
        vec2 hole = vec2( ${HOLE.x.toFixed(2)}, ${HOLE.z.toFixed(2)} );
        // 더한 값은 얼음이 한 덩어리로 이어지고 무늬(iceMarks)가 모두 얼음 안에 들어오는 자리로 골랐다
        float n = vnoise( p * 0.95 + vec2( 11.4, -6.0 ) ) * 0.65 + vnoise( p * 2.6 + vec2( 25.5, -38.6 ) ) * 0.35;
        // 눈이 쓸려 나가 얼음이 드러난 길
        vec2 a = vec2( -1.35, 0.05 ), ba = hole - a, pa = p - a;
        float lane = length( pa - ba * clamp( dot( pa, ba ) / dot( ba, ba ), 0.0, 1.0 ) ) - 1.02;
        float ice = min( length( p - hole ) - 2.05, lane ) + ( n - 0.5 ) * 0.85;
        vec3 snow = mix( vec3( 0.955, 0.975, 1.0 ), vec3( 0.83, 0.9, 1.0 ), smoothstep( 0.52, 0.6, vnoise( p * vec2( 0.34, 0.62 ) + 3.7 ) ) * 0.65 );
        vec3 glass = mix( vec3( 0.43, 0.8, 0.93 ), vec3( 0.58, 0.88, 0.97 ), smoothstep( -0.1, -1.0, ice ) );
        glass = mix( vec3( 0.27, 0.63, 0.84 ), glass, smoothstep( -0.03, -0.1, ice ) );
        float w = fwidth( ice );
        vec3 top = mix( glass, snow, smoothstep( -w, w, ice ) );
        // 구멍 테두리의 도톰한 눈과 푸른 안벽
        float r = length( p - hole );
        float lip = smoothstep( 0.008, 0.02, vRest.y ) * step( r, 1.5 );
        top = mix( top, vec3( 0.97, 0.99, 1.0 ), lip );
        vec3 wall = mix( vec3( 0.42, 0.83, 0.94 ), vec3( 0.05, 0.36, 0.6 ), smoothstep( -0.05, -0.55, vRest.y ) );
        float under = smoothstep( -0.005, -0.03, vRest.y );
        diffuseColor.rgb = mix( top, wall, under );
      }`,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.receiveShadow = true;
  return { mesh, uniforms };
}

/** 얼음 위의 만화식 반사광 줄무늬와 금 */
function iceMarks() {
  const bars = [
    [-1.45, 0.5, 0.95, 0.07], [-1.2, 0.62, 0.5, 0.05], [0.02, -0.42, 1.0, 0.075], [0.27, -0.36, 0.55, 0.05],
    [1.28, 0.72, 0.8, 0.07], [1.5, 0.84, 0.42, 0.045], [4.5, 0.95, 0.75, 0.07], [4.72, 0.9, 0.4, 0.045],
    [2.1, -1.55, 0.7, 0.065], [2.32, -1.5, 0.36, 0.045], [-0.7, -0.68, 0.45, 0.05], [3.2, 1.62, 0.7, 0.06],
  ];
  const flat = (shape) => new THREE.ShapeGeometry(shape, 10).rotateX(-Math.PI / 2);
  const stadium = (len, w) => {
    const s = new THREE.Shape();
    s.absarc(len / 2, 0, w / 2, -Math.PI / 2, Math.PI / 2);
    s.absarc(-len / 2, 0, w / 2, Math.PI / 2, Math.PI * 1.5);
    return s;
  };
  const shine = new THREE.Mesh(
    mergeGeometries(bars.map(([x, z, len, w]) => flat(stadium(len, w)).rotateY(58 * DEG).translate(x, 0.006, z))),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.72, depthWrite: false }),
  );
  const cracks = [
    [[1.86, -0.55], [1.52, -0.72], [1.38, -0.62], [1.05, -0.86], [0.82, -0.84]],
    [[1.52, -0.72], [1.45, -0.98], [1.3, -1.1]],
    [[1.98, 0.62], [1.7, 0.92], [1.72, 1.1], [1.42, 1.34]],
    [[4.18, -0.5], [4.5, -0.62], [4.66, -0.5], [4.92, -0.66]],
    [[3.9, 0.9], [4.16, 1.2], [4.1, 1.38]],
  ];
  const ribbons = cracks.map((pts) => {
    const pos = [], idx = [];
    pts.forEach(([x, z], i) => {
      const [x0, z0] = pts[Math.max(0, i - 1)], [x1, z1] = pts[Math.min(pts.length - 1, i + 1)];
      const l = Math.hypot(x1 - x0, z1 - z0);
      const w = 0.022 * (1 - i / (pts.length - 0.4));
      pos.push(x - ((z1 - z0) / l) * w, 0.007, z + ((x1 - x0) / l) * w, x + ((z1 - z0) / l) * w, 0.007, z - ((x1 - x0) / l) * w);
      if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    return g;
  });
  const crack = new THREE.Mesh(
    mergeGeometries(ribbons),
    new THREE.MeshBasicMaterial({ color: '#4fa9d2', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }),
  );
  const g = new THREE.Group();
  g.add(shine, crack);
  return g;
}

// ── 구멍 속 물 ─────────────────────────────────────────────
function holeWater() {
  const rings = new THREE.RingGeometry(0.001, 1.24, 72, 26).rotateX(-Math.PI / 2);
  const uniforms = {
    uTime: { value: 0 },
    uWave: { value: 0 },
    uRing: { value: new THREE.Vector3(9, 9, 9) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      uniform float uTime, uWave;
      varying vec2 vP; varying float vH;
      void main() {
        vec3 p = position;
        float r = length( p.xz );
        float h = uWave * sin( r * 11.0 - uTime * 11.0 ) * 0.09 * smoothstep( 1.25, 0.5, r );
        h += 0.012 * sin( p.x * 4.0 + uTime * 1.2566 ) * sin( p.z * 3.0 + uTime * 1.885 );
        p.y += h; vH = h; vP = p.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uRing;
      varying vec2 vP; varying float vH;
      ${NOISE}
      float band( float d, float w ) { float a = fwidth( d ); return 1.0 - smoothstep( w - a, w + a, abs( d ) ); }
      void main() {
        float r = length( vP );
        float wob = ( vnoise( vP * 3.2 + vec2( sin( uTime * 0.6283 ), cos( uTime * 0.6283 ) ) * 0.5 ) - 0.5 );
        vec3 deep = vec3( 0.02, 0.17, 0.34 ), mid = vec3( 0.03, 0.34, 0.56 ), edge = vec3( 0.16, 0.66, 0.82 );
        float k = r + wob * 0.16;
        float aa = fwidth( k );
        vec3 col = mix( deep, mid, smoothstep( 0.5 - aa, 0.5 + aa, k ) );
        col = mix( col, edge, smoothstep( 0.93 - aa, 0.93 + aa, k ) );
        // 물가의 하얀 선과 잔물결
        col = mix( col, vec3( 0.86, 0.97, 1.0 ), band( r + wob * 0.05 - 1.075, 0.022 ) );
        col = mix( col, edge * 1.15, band( r + wob * 0.2 - 0.66, 0.018 ) * step( 0.45, vnoise( vP * 2.0 + 4.0 ) ) );
        for ( int i = 0; i < 3; i ++ ) {
          float q = uRing[ i ];
          if ( q < 1.4 ) col = mix( col, vec3( 0.9, 0.98, 1.0 ), band( r + wob * 0.06 - q, 0.035 * ( 1.0 - q / 1.5 ) + 0.006 ) * ( 1.0 - q / 1.4 ) );
        }
        col = mix( col, vec3( 0.25, 0.8, 0.94 ), smoothstep( 0.04, 0.1, vH ) );
        gl_FragColor = vec4( col, 1.0 );
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(rings, mat);
  mesh.position.set(HOLE.x, WATER_Y, HOLE.z);
  return { mesh, uniforms };
}

// ── 바다 ──────────────────────────────────────────────────
function sea() {
  const uniforms = { uTime: { value: 0 } };
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(160, 64).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */ `
        varying vec3 vW;
        void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */ `
        varying vec3 vW; uniform float uTime;
        ${NOISE}
        void main() {
          float d = length( vW.xz - vec2( 1.0, 0.0 ) );
          vec3 col = mix( vec3( 0.13, 0.56, 0.74 ), vec3( 0.3, 0.72, 0.86 ), smoothstep( 14.0, 34.0, d ) );
          col = mix( col, vec3( 0.66, 0.87, 0.97 ), smoothstep( 30.0, 95.0, d ) );
          // 느긋하게 흔들리는 물결 선
          vec2 p = vW.xz; float az = atan( p.y, p.x - 1.0 );
          vec2 cell = vec2( az * 26.0, d * 0.95 );
          float row = floor( cell.y );
          cell.x += hash21( vec2( row, 3.0 ) ) * 9.0 + sin( uTime * 0.314159 + row ) * 0.35;
          float on = step( 0.62, hash21( vec2( floor( cell.x ), row ) ) );
          vec2 f = vec2( fract( cell.x ) - 0.5, fract( cell.y ) - 0.5 );
          float dash = smoothstep( 0.42, 0.34, abs( f.x ) ) * smoothstep( 0.1 * ( 1.0 - 4.0 * f.x * f.x ), 0.0, abs( f.y ) );
          col = mix( col, vec3( 0.92, 0.98, 1.0 ), dash * on * 0.6 * smoothstep( 80.0, 30.0, d ) );
          gl_FragColor = vec4( col, 1.0 );
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.position.y = SEA_Y;
  return { mesh, uniforms };
}

function shoreFoam() {
  const A = 176, pos = [], idx = [];
  for (let j = 0; j < A; j++) {
    const a = (j / A) * TAU, r = shoreRadius(a) + 0.1;
    const w = 0.34 + 0.16 * Math.sin(a * 23) + 0.1 * Math.sin(a * 41);
    for (const k of [r, r + w]) pos.push(HOLE.x + Math.cos(a) * k, SEA_Y + 0.01, HOLE.z + Math.sin(a) * k);
    const n = ((j + 1) % A) * 2;
    idx.push(j * 2, n, n + 1, j * 2, n + 1, j * 2 + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#dff6ff', side: THREE.DoubleSide, fog: true }));
}

// ── 빙산과 얼음 조각 ──────────────────────────────────────────
function iceberg(seed, w, h, d) {
  const r = rng(seed);
  let g = mergeVertices(new THREE.IcosahedronGeometry(1, 1).deleteAttribute('uv').deleteAttribute('normal'));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const k = 0.8 + r() * 0.42;
    const taper = y > 0 ? 1 - y * 0.42 : 1.08;
    p.setXYZ(i, p.getX(i) * k * taper * w, (y > 0 ? y * (0.72 + r() * 0.5) : y * 0.25) * h, p.getZ(i) * k * taper * d);
  }
  g = g.toNonIndexed();
  g.computeVertexNormals();
  const n = g.attributes.normal, q = g.attributes.position;
  const col = new Float32Array(q.count * 3);
  const top = new THREE.Color('#ffffff'), side = new THREE.Color('#a9dcf4'), low = new THREE.Color('#6fbfe6'), c = new THREE.Color();
  for (let i = 0; i < q.count; i += 3) {
    const cy = (q.getY(i) + q.getY(i + 1) + q.getY(i + 2)) / 3 / h;
    c.copy(low).lerp(side, smooth(-0.05, 0.45, cy));
    c.lerp(top, smooth(0.3, 0.6, n.getY(i)) * smooth(0.02, 0.2, cy));
    for (let k = 0; k < 3; k++) c.toArray(col, (i + k) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

function bergs() {
  // [각도(0=카메라 뒤쪽 -z 방향 기준 오른쪽으로 +), 거리, 폭, 높이, 깊이]
  const list = [
    [-25, 25, 4.6, 4.9, 3.4], [-15.5, 33, 5.2, 7.6, 4], [1, 42, 8, 6.2, 5], [11.5, 26, 3.2, 3.1, 2.4], [22, 31, 5.4, 8.6, 4.4], [37, 26, 4.2, 4.4, 3.6],
    [58, 30, 6, 6.6, 4.6], [76, 27, 3.6, 4, 3], [92, 34, 6.4, 8.2, 5], [112, 28, 4.4, 4.2, 3.6], [140, 30, 6, 6, 5],
    [-48, 29, 5, 5.6, 4], [-66, 34, 6.4, 8.4, 5], [-82, 27, 3.6, 3.4, 3], [-97, 31, 5.6, 7, 4.4], [-116, 28, 4.6, 4.6, 3.6], [-145, 31, 6, 6.6, 5], [180, 32, 6, 6, 5],
  ];
  const mat = toon({ vertexColors: true, rim: 0 });
  return list.map(([deg, dist, w, h, d], i) => {
    const m = new THREE.Mesh(iceberg(11 + i * 7, w, h, d), mat);
    const a = deg * DEG;
    m.position.set(Math.sin(a) * dist, SEA_Y, -Math.cos(a) * dist);
    m.rotation.y = i * 1.7;
    m.userData.bob = { y: SEA_Y, phase: i * 1.3, turns: 1 + (i % 2) };
    return m;
  });
}

function crystals() {
  const group = new THREE.Group();
  const mat = toon({ vertexColors: true, rim: 0.3 });
  const shard = (r, h, seed) => {
    const rand = rng(seed);
    const g = mergeVertices(new THREE.CylinderGeometry(r * 0.62, r, h, 6, 1).deleteAttribute('uv').deleteAttribute('normal'));
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > 0) p.setY(i, p.getY(i) + (rand() - 0.35) * h * 0.28);
      p.setX(i, p.getX(i) * (0.9 + rand() * 0.2));
    }
    g.translate(0, h / 2 - 0.1, 0);
    g.computeVertexNormals();
    const flat = g.toNonIndexed();
    flat.computeVertexNormals();
    const q = flat.attributes.position, n = flat.attributes.normal;
    const col = new Float32Array(q.count * 3);
    const a = new THREE.Color('#58bfe4'), b = new THREE.Color('#a5e6f8'), t = new THREE.Color('#ffffff'), c = new THREE.Color();
    for (let i = 0; i < q.count; i++) {
      c.copy(a).lerp(b, smooth(0, h * 0.85, q.getY(i))).lerp(t, smooth(0.5, 0.7, n.getY(i)));
      c.toArray(col, i * 3);
    }
    flat.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return { flat, soft: g };
  };
  const put = (x, z, list, seed) => {
    list.forEach(([dx, dz, r, h, tx, tz], i) => {
      const { flat, soft } = shard(r, h, seed + i);
      const m = new THREE.Mesh(flat, mat);
      m.position.set(x + dx, groundHeight(x + dx, z + dz), z + dz);
      m.rotation.set(tx * DEG, i * 0.9, tz * DEG);
      m.castShadow = m.receiveShadow = true;
      const line = addInk(new THREE.Mesh(soft), { color: '#3f86bd', width: 0.8 }).children[0];
      m.add(line);
      group.add(m);
    });
  };
  put(5.35, -2.5, [[0, 0, 0.34, 1.35, 4, -9], [0.52, 0.16, 0.27, 0.86, 6, -22], [-0.44, 0.2, 0.23, 0.66, 8, 20], [0.16, 0.44, 0.17, 0.4, 16, -6]], 31);
  put(-2.35, -3.3, [[0, 0, 0.28, 0.95, -4, 8], [-0.42, 0.14, 0.22, 0.6, 5, 24], [0.38, 0.2, 0.18, 0.46, 10, -20]], 57);
  put(-7.4, -2.9, [[0, 0, 0.4, 1.6, 3, 7], [0.55, 0.1, 0.3, 1.0, 4, -18], [-0.5, 0.3, 0.26, 0.7, 8, 22]], 77);
  return group;
}

/** 둥근 눈더미. 작은 덩이는 성기게 빚어도 티가 나지 않는다 */
function drift(parts, small) {
  const sdf = (x, y, z) => parts.reduce((d, [cx, cz, rx, ry, rz]) => {
    const e = sdEllipsoid(x, y, z, [cx, 0, cz], [rx, ry, rz]);
    return d === null ? e : smin(d, e, 0.25);
  }, null);
  return sdfSurface({ sdf, bottom: [0, -0.05, 0], top: [0, 0.05, 0], segs: small ? 32 : 56, rows: small ? [2, 1, 11] : [4, 2, 20] });
}

function drifts() {
  const group = new THREE.Group();
  const mat = toon({ color: '#f6faff', rim: 0.15 });
  const put = (x, z, s, parts, rot = 0) => {
    const m = new THREE.Mesh(drift(parts, s < 0.5), mat);
    m.position.set(x, groundHeight(x, z) - 0.02, z);
    m.scale.setScalar(s);
    m.rotation.y = rot;
    m.castShadow = m.receiveShadow = true;
    group.add(m);
    return m;
  };
  const pile = put(PILE.x, PILE.z, 1, [[0, 0, 0.82, PILE.h, 0.66], [-0.55, 0.08, 0.5, 0.34, 0.45], [0.56, 0.1, 0.44, 0.27, 0.4]]);
  put(-6.6, -3.4, 1.5, [[0, 0, 0.9, 0.5, 0.6], [0.7, 0.1, 0.6, 0.32, 0.5]], 0.3);
  put(0.4, -4.9, 1.5, [[0, 0, 1.1, 0.4, 0.6], [-0.8, 0.1, 0.7, 0.26, 0.5]], -0.1);
  put(6.9, -3.4, 1.5, [[0, 0, 1, 0.5, 0.7], [0.6, 0.3, 0.6, 0.34, 0.5]], 0.2);
  // 화면 앞쪽 모서리를 받치는 둔덕
  put(-6.4, 4.6, 1.5, [[0, 0, 1.2, 0.42, 0.7], [0.8, 0.1, 0.6, 0.24, 0.5]], 0.2);
  put(6.3, 4.4, 1.4, [[0, 0, 1.2, 0.46, 0.7], [-0.8, 0.1, 0.6, 0.26, 0.5]], -0.2);
  // 작은 눈 덩이
  const r = rng(5);
  for (let i = 0; i < 16; i++) {
    const x = -6 + r() * 12, z = (r() < 0.6 ? -1 : 1) * (2 + r() * 2.2);
    if (z > 0 && Math.abs(x) < 4) continue;
    put(x, z, 0.14 + r() * 0.16, [[0, 0, 1, 0.75, 0.9]], r() * 6);
  }
  return { group, pile };
}

// ── "미끄럼 주의" 표지판 ────────────────────────────────────────
function signFace() {
  const w = 512, h = 700;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d');
  c.fillStyle = '#ffce2b';
  c.fillRect(0, 0, w, h);
  c.lineJoin = 'round';
  c.strokeStyle = '#26305c';
  c.lineWidth = 16;
  c.beginPath();
  c.roundRect(30, 30, w - 60, h - 60, 44);
  c.stroke();
  // 미끄러지는 펭귄 그림문자
  c.save();
  c.translate(262, 232);
  c.fillStyle = '#26305c';
  c.save();
  c.rotate(-0.72);
  c.beginPath();
  c.ellipse(0, 12, 66, 92, 0, 0, TAU);
  c.fill();
  c.beginPath();
  c.arc(0, -104, 46, 0, TAU);
  c.fill();
  c.beginPath();
  c.moveTo(38, -122);
  c.lineTo(84, -104);
  c.lineTo(38, -88);
  c.fill();
  c.lineWidth = 26;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-46, -30);
  c.lineTo(-112, -76);
  c.moveTo(50, -30);
  c.lineTo(104, -52);
  c.stroke();
  c.beginPath();
  c.moveTo(-18, 92);
  c.lineTo(-6, 146);
  c.moveTo(28, 88);
  c.lineTo(66, 122);
  c.stroke();
  c.restore();
  c.lineWidth = 15;
  c.lineCap = 'round';
  for (const [x, y, l] of [[-150, 150, 86], [-176, 112, 54], [40, 152, 110]]) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + l, y);
    c.stroke();
  }
  c.restore();
  drawText(c, '미끄럼', w / 2, 540, 128, { fill: '#26305c' });
  drawText(c, '주의!', w / 2, 650, 118, { fill: '#e2483d' });
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function sign() {
  const W = 0.66, H = 0.9, T = 0.035;
  const s = new THREE.Shape();
  const r = 0.06;
  s.moveTo(-W / 2 + r, 0);
  s.lineTo(W / 2 - r, 0).quadraticCurveTo(W / 2, 0, W / 2, r);
  s.lineTo(W / 2, H - r).quadraticCurveTo(W / 2, H, W / 2 - r, H);
  s.lineTo(-W / 2 + r, H).quadraticCurveTo(-W / 2, H, -W / 2, H - r);
  s.lineTo(-W / 2, r).quadraticCurveTo(-W / 2, 0, -W / 2 + r, 0);
  const board = new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
  const plain = toon({ color: '#ffce2b' });
  const soft = mergeVertices(board.clone().deleteAttribute('uv').deleteAttribute('normal'), 1e-3);
  soft.computeVertexNormals();
  const root = new THREE.Group();
  const hinge = new THREE.Group();
  hinge.position.y = H * 0.985;
  root.add(hinge);
  const face = new THREE.Mesh(new THREE.ShapeGeometry(s, 6), toon({ map: signFace(), rim: 0 }));
  const uv = face.geometry.attributes.uv, fp = face.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, fp.getX(i) / W + 0.5, fp.getY(i) / H);
  const plates = [1, -1].map((dir) => {
    const plate = new THREE.Group();
    const m = new THREE.Mesh(board, plain);
    m.position.set(0, -H, 0);
    m.castShadow = true;
    m.add(addInk(new THREE.Mesh(soft), { color: '#26305c' }).children[0]);
    plate.add(m);
    if (dir > 0) {
      face.position.set(0, -H, T + 0.0095);
      plate.add(face);
    } else {
      plate.rotation.y = Math.PI;
    }
    const arm = new THREE.Group();
    arm.add(plate);
    arm.rotation.x = -dir * 13 * DEG;
    hinge.add(arm);
    return arm;
  });
  root.position.set(1.05, 0, -1.72);
  root.rotation.y = 6 * DEG;
  return { root, plates };
}

// ── 하늘 ──────────────────────────────────────────────────
function sky() {
  const uniforms = {
    uTime: { value: 0 },
    uRays: { value: 0 }, // 생선이 눈부시게 빛나는 장면의 회전 광선
    uBurst: { value: 0 }, // 도약 장면의 집중선
    uCenter: { value: new THREE.Vector2(0.5, 0.5) },
    uAspect: { value: 16 / 9 },
    uRes: { value: new THREE.Vector2(1, 1) },
  };
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(190, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() { vDir = normalize( position ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uRays, uBurst, uAspect; uniform vec2 uCenter, uRes;
        varying vec3 vDir;
        ${NOISE}
        void main() {
          float h = normalize( vDir ).y;
          vec3 col = mix( vec3( 1.0, 0.87, 0.82 ), vec3( 0.66, 0.86, 1.0 ), smoothstep( -0.01, 0.13, h ) );
          col = mix( col, vec3( 0.3, 0.64, 0.98 ), smoothstep( 0.07, 0.5, h ) );
          // 낮게 뜬 해 주변의 따뜻한 빛
          float sun = max( dot( normalize( vDir ), normalize( vec3( -0.62, 0.2, -0.78 ) ) ), 0.0 );
          col += vec3( 1.0, 0.72, 0.42 ) * ( pow( sun, 14.0 ) * 0.2 + pow( sun, 90.0 ) * 0.25 );

          vec2 q = gl_FragCoord.xy / uRes - uCenter;
          q.x *= uAspect;
          float ang = atan( q.y, q.x ), rad = length( q );
          if ( uRays > 0.001 ) {
            float s = sin( ang * 9.0 + uTime * 1.2 );
            float aa = fwidth( s );
            float k = smoothstep( -aa, aa, s );
            k = mix( k, 0.5, smoothstep( 0.02, 0.0, rad ) );
            vec3 rays = mix( vec3( 1.0, 0.7, 0.36 ), vec3( 1.0, 0.86, 0.5 ), k );
            rays = mix( rays, vec3( 1.0, 0.97, 0.8 ), exp( -rad * rad * 7.0 ) );
            col = mix( col, rays, uRays );
          }
          if ( uBurst > 0.001 ) {
            // 선마다 다른 박자로 안팎으로 늘었다 줄었다 한다. 번쩍이지 않아서 눈이 편하다
            float a = ( ang + uTime * 0.05 ) / 6.28318 * 84.0;
            float id = mod( floor( a ), 84.0 );
            float r1 = hash21( vec2( id, 3.0 ) ), r2 = hash21( vec2( id, 11.0 ) ), r3 = hash21( vec2( id, 27.0 ) );
            float len = 0.34 + 0.34 * r1 + 0.085 * sin( uTime * ( 9.0 + 7.0 * r3 ) + r2 * 6.28 );
            float thin = abs( fract( a ) - 0.5 ) * 2.0;
            float line = step( 0.4, r2 ) * smoothstep( 0.0, 0.06, ( rad - len ) * 0.55 - ( thin * 0.16 - 0.03 ) );
            vec3 back = mix( vec3( 1.0, 0.83, 0.36 ), vec3( 1.0, 0.52, 0.36 ), smoothstep( 0.1, 1.05, rad ) );
            back = mix( back, vec3( 1.0, 0.98, 0.9 ), line );
            col = mix( col, back, uBurst );
          }
          gl_FragColor = vec4( col, 1.0 );
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

function clouds() {
  const r = rng(21);
  const round = ball();
  // 먼 구름은 조명을 받지 않고, 윗면은 희고 아랫면은 연보라인 두 톤으로 칠한다
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const white = new THREE.Color('#ffffff'), lilac = new THREE.Color('#d9dcf5'), c = new THREE.Color();
  const list = [[-31, 15, 62, 1.25], [-9, 21, 76, 1.5], [18, 16.5, 66, 1.15], [39, 21, 70, 1.5], [-58, 19, 70, 1.5], [-88, 14, 62, 1.4], [-118, 20, 70, 1.5], [70, 15, 66, 1.4], [98, 20, 70, 1.5], [150, 18, 70, 1.5]];
  return list.map(([deg, y, dist, s], i) => {
    const n = 6;
    const parts = [];
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1) - 0.5;
      const rad = (1.9 + r() * 0.9) * (1 - Math.abs(u) * 1.05);
      parts.push(round.clone().scale(rad * 1.25, rad, rad).translate(u * 10 + (r() - 0.5), rad * 0.45 + r() * 0.35, (r() - 0.5) * 1.2));
    }
    const g = mergeGeometries(parts);
    const p = g.attributes.position, nn = g.attributes.normal;
    const col = new Float32Array(p.count * 3);
    for (let k = 0; k < p.count; k++) {
      if (p.getY(k) < 0) p.setY(k, p.getY(k) * 0.18);
      c.copy(lilac).lerp(white, smooth(-0.35, 0.05, nn.getY(k)) * smooth(0.1, 0.9, p.getY(k)));
      c.toArray(col, k * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, mat);
    const a = deg * DEG;
    m.position.set(Math.sin(a) * dist, y, -Math.cos(a) * dist);
    m.scale.setScalar(s);
    m.lookAt(0, y, 0);
    m.userData.home = m.position.clone();
    m.userData.side = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    m.userData.phase = i * 2.1;
    return m;
  });
}

function snowfall() {
  const r = rng(99), n = 260;
  const pos = new Float32Array(n * 3), seed = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos.set([-9 + r() * 19, r() * 10, -9 + r() * 17], i * 3);
    seed.set([r(), r(), r()], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 3));
  const uniforms = { uTime: { value: 0 }, uScale: { value: 1 }, uAmount: { value: 1 }, uFocus: { value: 5 } };
  const m = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        attribute vec3 seed; uniform float uTime, uScale, uFocus;
        varying float vA;
        void main() {
          vec3 p = position;
          // 20초에 정확히 정수 바퀴를 돌아 반복 이음매가 보이지 않는다
          float laps = 1.0 + floor( seed.x * 2.0 );
          p.y = mod( p.y - uTime / 20.0 * 10.0 * laps, 10.0 );
          float k = 1.0 + floor( seed.y * 3.0 );
          p.x += sin( uTime * 0.314159 * k + seed.z * 6.28 ) * 0.5;
          p.z += cos( uTime * 0.314159 * k + seed.y * 6.28 ) * 0.35;
          vec4 mv = modelViewMatrix * vec4( p, 1.0 );
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uScale * ( 0.035 + 0.05 * seed.z ) * projectionMatrix[ 1 ][ 1 ] / -mv.z;
          // 배우보다 앞쪽에 있는 눈송이는 지워서 얼굴과 몸짓을 가리지 않는다
          vA = smoothstep( 0.5, 0.82, -mv.z / uFocus ) * smoothstep( 0.0, 0.8, p.y ) * smoothstep( 10.0, 8.5, p.y );
        }`,
      fragmentShader: /* glsl */ `
        uniform float uAmount; varying float vA;
        void main() {
          float d = length( gl_PointCoord - 0.5 );
          gl_FragColor = vec4( vec3( 1.0 ), smoothstep( 0.5, 0.32, d ) * 0.92 * vA * uAmount );
          #include <colorspace_fragment>
        }`,
    }),
  );
  m.frustumCulled = false;
  return { mesh: m, uniforms };
}

export function createWorld() {
  const group = new THREE.Group();
  const ground = floe(), water = holeWater(), ocean = sea(), dome = sky(), snow = snowfall(), board = sign(), heap = drifts();
  const ice = bergs(), cloud = clouds(), marks = iceMarks();
  const scenery = new THREE.Group(); // 상상 장면(광선, 집중선)에서는 치워 두는 배경
  scenery.add(ocean.mesh, shoreFoam(), board.root, heap.group, crystals(), ...ice, ...cloud);
  group.add(ground.mesh, marks, water.mesh, dome.mesh, snow.mesh, scenery);
  const signHome = board.root.position.clone();

  /** s: { focus, feet[4], wave, rings[3], rays, burst, center[2], signHop, signTilt, pileSquash } */
  function update(t, s, camera, size) {
    ground.uniforms.uFeet.value.fromArray(s.feet);
    water.uniforms.uTime.value = t;
    water.uniforms.uWave.value = s.wave;
    water.uniforms.uRing.value.fromArray(s.rings);
    ocean.uniforms.uTime.value = t;
    dome.uniforms.uTime.value = t;
    dome.uniforms.uRays.value = s.rays;
    dome.uniforms.uBurst.value = s.burst;
    dome.uniforms.uCenter.value.fromArray(s.center);
    dome.uniforms.uRes.value.copy(size);
    dome.mesh.position.copy(camera.position);
    snow.uniforms.uTime.value = t;
    snow.uniforms.uScale.value = size.y;
    snow.uniforms.uFocus.value = s.focus;
    snow.uniforms.uAmount.value = 1 - Math.max(s.rays, s.burst);
    for (const m of ice) {
      const b = m.userData.bob;
      m.position.y = b.y + Math.sin((t / LOOP) * TAU * b.turns + b.phase) * 0.08;
    }
    for (const m of cloud) {
      m.position.copy(m.userData.home).addScaledVector(m.userData.side, Math.sin((t / LOOP) * TAU + m.userData.phase) * 1.1);
    }
    scenery.visible = s.rays + s.burst < 0.5;
    marks.visible = s.burst < 0.5;
    board.root.position.y = signHome.y + s.signHop;
    board.root.rotation.z = s.signTilt;
    board.plates[0].rotation.x = (-13 - s.signHop * 40) * DEG;
    board.plates[1].rotation.x = (13 + s.signHop * 40) * DEG;
    heap.pile.scale.set(1 + s.pileSquash * 0.16, 1 - s.pileSquash * 0.3, 1 + s.pileSquash * 0.16);
  }
  return { group, update };
}
