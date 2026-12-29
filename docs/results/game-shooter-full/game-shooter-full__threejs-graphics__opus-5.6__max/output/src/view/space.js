// 갑판 밖의 우주: 발아래 천천히 흐르는 행성의 밤면, 지평선의 대기 빛, 별, 아래쪽 정거장 구조물
// 행성은 무한히 멀리 있으므로 카메라를 따라다니고, 갑판과 하부 구조만 시차를 만듭니다.

import * as THREE from 'three';
import { Rng } from '../util.js';
import { Kit, paint } from './kit.js';
import { hullMaterial, shared } from './materials.js';

export function createSpace() {
  const group = new THREE.Group();
  group.name = 'space';

  const elev = (-58 * Math.PI) / 180;
  const D = new THREE.Vector3(0.1, Math.sin(elev), -Math.cos(elev)).normalize();
  const T = new THREE.Vector3(1, 0, 0).addScaledVector(D, -D.x).normalize();
  const B = new THREE.Vector3().crossVectors(D, T);
  const sun = new THREE.Vector3(-0.42, 0.06, -0.9).normalize();

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(320, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: shared.uTime,
        uNoise: shared.uNoise,
        uD: { value: D },
        uT: { value: T },
        uB: { value: B },
        uSun: { value: sun },
      },
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vDir;
        uniform sampler2D uNoise; uniform float uTime;
        uniform vec3 uD; uniform vec3 uT; uniform vec3 uB; uniform vec3 uSun;
        float hash3( vec3 p ) {
          p = fract( p * 0.1031 );
          p += dot( p, p.zyx + 31.32 );
          return fract( ( p.x + p.y ) * p.z );
        }
        float lights( vec2 p, float n, float foot ) {
          vec2 g = p * n;
          float h = hash3( vec3( floor( g ), 3.0 ) );
          float d = length( fract( g ) - 0.5 + ( vec2( h, fract( h * 71.0 ) ) - 0.5 ) * 0.5 );
          return mix( smoothstep( 0.42, 0.04, d ) * step( 0.5, h ) * ( 0.4 + 1.2 * fract( h * 191.0 ) ), 0.14, smoothstep( 0.45, 1.1, foot * n ) );
        }
        void main() {
          vec3 dir = normalize( vDir );
          const float ALT = 1.07;
          vec3 C = uD * ALT;
          float b = dot( dir, C );
          float disc = b * b - ( ALT * ALT - 1.0 );
          float toSun = max( dot( dir, uSun ), 0.0 );
          float glow = 0.10 + 1.5 * pow( toSun, 5.0 ) + 7.0 * pow( toSun, 60.0 );
          vec3 col = vec3( 0.0 );
          if ( disc > 0.0 && b > 0.0 ) {
            vec3 n = dir * ( b - sqrt( disc ) ) - C;
            vec2 uv = vec2( dot( n, uT ), dot( n, uB ) );
            vec2 p = uv * 1.35 + vec2( uTime * 0.0012, uTime * 0.0007 );
            float c1 = texture2D( uNoise, p * 0.62 ).r;
            float c2 = texture2D( uNoise, p * 1.55 + c1 * 0.16 ).r;
            float c3 = texture2D( uNoise, p * 4.6 + c2 * 0.08 ).g;
            float cloud = smoothstep( 0.42, 0.86, c1 * 0.55 + c2 * 0.45 + ( c3 - 0.5 ) * 0.34 );
            float land = smoothstep( 0.50, 0.56, texture2D( uNoise, p * 0.41 + 0.37 ).r * 0.8 + c3 * 0.2 );
            float town = smoothstep( 0.55, 0.8, texture2D( uNoise, p * 0.9 + 0.11 ).g ) * land;
            // 도시 불빛: 점 격자를 도로망 모양 노이즈로 솎아 냅니다. 바로 아래는 고운 격자, 지평선 쪽은 성긴 격자.
            float roads = smoothstep( 0.45, 0.85, texture2D( uNoise, p * 23.0 ).b * 0.6 + texture2D( uNoise, p * 7.0 ).b * 0.5 );
            float foot = length( fwidth( p ) );
            float sparks = mix( lights( p, 2400.0, foot ), lights( p, 330.0, foot ), smoothstep( 1.5e-4, 5e-4, foot ) );
            sparks *= 0.12 + 1.6 * roads * roads;
            col = mix( vec3( 0.0040, 0.0068, 0.0118 ), vec3( 0.0080, 0.0092, 0.0100 ), land );
            col = mix( col, vec3( 0.030, 0.038, 0.050 ), cloud * 0.85 );
            col += vec3( 0.95, 0.60, 0.27 ) * sparks * town * ( 1.0 - cloud * 0.85 ) * 0.62;
            float graze = 1.0 - clamp( - dot( n, dir ), 0.0, 1.0 );
            // 지평선 부근: 대기를 비스듬히 통과하며 푸르게 밝아집니다.
            col += vec3( 0.05, 0.17, 0.46 ) * pow( graze, 7.0 ) * glow * 1.5;
            col += vec3( 0.30, 0.42, 0.62 ) * pow( graze, 30.0 ) * glow * 0.8;
          } else {
            float h = sqrt( max( ALT * ALT - b * b, 0.0 ) ) - 1.0;
            if ( b < 0.0 ) h = 1.0;
            col += vec3( 0.10, 0.30, 0.78 ) * exp( - h / 0.0105 ) * glow * 1.4;
            col += vec3( 0.75, 0.86, 1.0 ) * exp( - h / 0.0022 ) * glow * 0.9;
            vec3 g = dir * 120.0;
            vec3 id = floor( g );
            float s = hash3( id );
            vec3 off = fract( g ) - 0.5;
            float star = smoothstep( 0.24, 0.0, length( off ) ) * step( 0.9935, s );
            float m = fract( s * 7919.0 );
            col += mix( vec3( 0.75, 0.85, 1.0 ), vec3( 1.0, 0.86, 0.7 ), fract( m * 13.0 ) ) * star * ( 0.12 + 1.5 * m * m * m );
          }
          gl_FragColor = vec4( col, 1.0 );
        }`,
    }),
  );
  dome.renderOrder = 20; // 불투명 물체 중 마지막에 그려 가려진 픽셀은 계산하지 않습니다.
  dome.frustumCulled = false;
  group.add(dome);

  // 하부 구조물
  const k = new Kit();
  const rng = new Rng(23);
  const hull = paint('#22262b', 0.6, 0.55);
  const trim = paint('#31363c', 0.5, 0.6);
  const panel = paint('#10182a', 0.28, 0.6);
  const lamp = paint('#ffd9a0', 0.5, 0, 0.75);
  const nav = paint('#ff2a18', 0.5, 0, 1.8);

  const moduleTube = (x, y, z, yaw, len, r) =>
    k.at({ p: [x, y, z], r: [0, yaw, 0] }, () => {
      k.at({ r: [0, 0, Math.PI / 2] }, () => {
        k.use(hull).cyl(r, -len / 2, len / 2, 20, r * 0.16);
        for (let i = -1; i <= 1; i++) k.use(trim).cyl(r * 1.05, i * len * 0.3 - 0.35, i * len * 0.3 + 0.35, 20, 0.08);
      });
      const n = Math.floor(len / 0.9);
      for (let i = 0; i < n; i++) {
        if (rng.next() < 0.45) continue;
        k.use(lamp).at({ p: [(i - n / 2 + 0.5) * 0.9, r * 0.76, r * 0.66], r: [0.7, 0, 0] }, () => k.box(0.24, 0.02, 0.1, 0.005));
      }
      k.use(nav).at({ p: [len / 2 + 0.1, r * 0.4, 0] }, () => k.box(0.2, 0.3, 0.3, 0.04));
    });
  const wing = (x, y, z, yaw) =>
    k.at({ p: [x, y, z], r: [0, yaw, 0.1] }, () => {
      k.use(trim).box(1, 0.5, 34, 0.1);
      for (let i = 0; i < 4; i++)
        for (const s of [-1, 1]) {
          k.use(panel).at({ p: [s * 4.2, 0, -12.6 + i * 8.4] }, () => k.box(6.6, 0.12, 7.4, 0.03));
          k.use(trim).at({ p: [s * 4.2, 0.02, -12.6 + i * 8.4] }, () => k.box(6.9, 0.1, 0.22, 0.03));
          k.at({ p: [s * 4.2, 0.02, -12.6 + i * 8.4] }, () => k.box(0.2, 0.1, 7.6, 0.03));
        }
    });

  moduleTube(-4, -11, -37, 0.08, 44, 3.6);
  moduleTube(34, -15, -24, 1.2, 38, 4.2);
  moduleTube(-36, -13, -14, 1.42, 40, 3.8);
  moduleTube(6, -16, 36, -0.12, 46, 4);
  wing(-44, -24, 22, 0.35);
  wing(47, -27, 16, -0.4);
  wing(-30, -32, -52, 1.1);
  wing(28, -30, -58, 1.9);
  // 갑판을 받치는 트러스
  k.use(trim);
  for (const [x, z] of [
    [-16, -16],
    [16, -16],
    [16, 16],
    [-16, 16],
  ])
    k.at({ p: [x * 1.12, -7, z * 1.12], r: [z > 0 ? -0.24 : 0.24, 0, x > 0 ? 0.24 : -0.24] }, () => k.box(1.1, 13, 1.1, 0.15));
  const under = new THREE.Mesh(k.build(), hullMaterial({ dynamic: false, grime: 1.6 }));
  under.name = 'understructure';
  group.add(under);

  return {
    group,
    update(camera) {
      dome.position.copy(camera.position);
    },
  };
}
