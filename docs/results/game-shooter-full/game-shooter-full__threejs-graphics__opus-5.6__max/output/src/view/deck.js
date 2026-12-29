// 정거장 갑판. 판금 이음매·볼트·미끄럼 방지 무늬·도색·마모를 월드 좌표에서 계산하므로
// 가까이서도 또렷하고, 픽셀보다 작은 무늬는 스스로 흐려져 반짝거리지 않습니다.

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { LIGHT_PARS, bakeLookup, lightsChunk, shared } from './materials.js';

const A = CONFIG.arena;

/**
 * 고정 조명의 가림을 한 번만 구워 둡니다(512², 로딩 때 1회).
 * R: 반응로 빛, G: 비상등 빛, B: 문 앞 붉은 등의 조도, A: 상자·반응로·난간 아래 접촉 그늘
 */
export function bakeArenaLight(renderer, arena) {
  const size = 512;
  const target = new THREE.WebGLRenderTarget(size, size, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
    magFilter: THREE.LinearFilter,
  });
  const boxes = arena.boxes;
  const material = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uBox: { value: boxes.map((b) => new THREE.Vector4(b.x, b.z, b.hx, b.hz)) },
      uRot: { value: boxes.map((b) => new THREE.Vector3(b.c, b.s, b.h)) },
      uLamp: { value: A.beacons.map((b) => new THREE.Vector2(b.x, b.z)) },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy * 2.0, 0.0, 1.0 ); }',
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform vec4 uBox[${boxes.length}];
      uniform vec3 uRot[${boxes.length}];
      uniform vec2 uLamp[4];
      vec2 toLocal( vec2 d, vec3 r ) { return vec2( d.x * r.x - d.y * r.y, d.x * r.y + d.y * r.x ); }
      // 광원 L(높이 h)에서 바닥 P까지의 광선이 상자에 막히는지
      float visible( vec2 L, float h, vec2 P ) {
        for ( int i = 0; i < ${boxes.length}; i ++ ) {
          vec2 o = toLocal( L - uBox[ i ].xy, uRot[ i ] );
          vec2 d = toLocal( P - L, uRot[ i ] );
          d += vec2( equal( d, vec2( 0.0 ) ) ) * 1e-5;
          vec2 e = uBox[ i ].zw;
          vec2 t0 = ( - e - o ) / d;
          vec2 t1 = ( e - o ) / d;
          vec2 a = min( t0, t1 );
          vec2 b = max( t0, t1 );
          float n = max( max( a.x, a.y ), 0.0 );
          float f = min( min( b.x, b.y ), 1.0 );
          if ( n < f && h * ( 1.0 - f ) < uRot[ i ].z ) return 0.0;
        }
        return 1.0;
      }
      void main() {
        vec2 P = ( vUv * 2.0 - 1.0 ) * 20.0;
        float core = 0.0;
        for ( int k = 0; k < 24; k ++ ) {
          float a = float( k ) * 2.39996;
          float r = sqrt( ( float( k ) + 0.5 ) / 24.0 ) * 1.0;
          core += visible( vec2( cos( a ), sin( a ) ) * r, 0.9 + 1.6 * fract( float( k ) * 0.618 ), P );
        }
        core /= 24.0;
        float lamp = 0.0;
        float total = 0.0;
        for ( int i = 0; i < 4; i ++ ) {
          vec2 d = P - uLamp[ i ];
          float w = 1.0 / ( dot( d, d ) + 6.0 );
          w *= w;
          float v = 0.0;
          for ( int k = 0; k < 10; k ++ ) {
            float a = float( k ) * 2.39996;
            float r = sqrt( ( float( k ) + 0.5 ) / 10.0 ) * 0.34;
            v += visible( uLamp[ i ] + vec2( cos( a ), sin( a ) ) * r, 3.25, P );
          }
          lamp += w * v / 10.0;
          total += w;
        }
        lamp /= total;
        float ao = 1.0;
        for ( int i = 0; i < ${boxes.length}; i ++ ) {
          vec2 l = abs( toLocal( P - uBox[ i ].xy, uRot[ i ] ) ) - uBox[ i ].zw;
          float sd = length( max( l, 0.0 ) );
          ao *= 1.0 - 0.6 * exp( - sd / 0.32 ) - 0.22 * exp( - sd / 1.1 );
        }
        float rd = max( length( P ) - 2.5, 0.0 );
        ao *= 1.0 - 0.6 * exp( - rd / 0.35 ) - 0.2 * exp( - rd / 1.1 );
        vec2 q = abs( P );
        float along = q.x > q.y ? q.y : q.x;
        float wall = 19.75 - max( q.x, q.y );
        ao *= 1.0 - ( 0.55 * exp( - max( wall, 0.0 ) / 0.35 ) + 0.2 * exp( - max( wall, 0.0 ) / 1.2 ) ) * smoothstep( 3.9, 4.6, along );
        float gate = 0.0;
        vec2 g0 = vec2( 4.5, 19.7 );
        gate += 1.0 / ( dot( q - g0, q - g0 ) + 1.1 ) + 1.0 / ( dot( q - g0.yx, q - g0.yx ) + 1.1 );
        gl_FragColor = vec4( core, lamp, clamp( gate * 0.9, 0.0, 1.0 ), clamp( ao, 0.0, 1.0 ) );
      }`,
  });
  const scene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  quad.frustumCulled = false;
  scene.add(quad);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const prev = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.setRenderTarget(prev);
  quad.geometry.dispose();
  material.dispose();
  return target.texture;
}

const DECK_GLSL = /* glsl */ `
varying vec2 vDeck;
uniform sampler2D uNoise;
uniform float uTime;
${LIGHT_PARS}
float hash2( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}
// 폭 w인 선. 한 픽셀보다 가늘어지면 사라지는 대신 비율만큼 옅어집니다.
float stroke( float d, float w, float px ) {
  return clamp( ( w * 0.5 + px * 0.5 - abs( d ) ) / px, 0.0, 1.0 ) * min( 1.0, w / px );
}
float stripes( float s, float px ) {
  float f = abs( fract( s ) - 0.5 ) * 2.0;
  return mix( smoothstep( 0.5 - px * 1.5, 0.5 + px * 1.5, f ), 0.5, smoothstep( 0.3, 0.7, px ) );
}
vec3 dAlbedo; float dRough; float dMetal; vec3 dNormal; vec3 dEmit; float dAo; vec4 bakeVis;

void deckSurface( vec2 p ) {
  float px = max( length( dFdx( p ) ), length( dFdy( p ) ) );
  bakeVis = ${bakeLookup('p')};

  // 4m 칸을 1~4장의 판으로 나눕니다.
  vec2 cell = floor( p / 4.0 );
  vec2 f = p - cell * 4.0;
  float h = hash2( cell + 17.0 );
  vec2 size = h < 0.26 ? vec2( 4.0 ) : h < 0.54 ? vec2( 2.0, 4.0 ) : h < 0.8 ? vec2( 4.0, 2.0 ) : vec2( 2.0 );
  vec2 sc = floor( f / size );
  vec2 q = f - sc * size;
  vec2 id = cell * 2.0 + sc + 0.5;
  float h1 = hash2( id * 1.7 + 3.1 );
  float h2 = hash2( id * 2.3 + 9.7 );
  float h3 = hash2( id + 31.0 );
  vec2 c = q - size * 0.5;
  vec2 b = size * 0.5 - abs( c );
  float edge = min( b.x, b.y );
  vec2 g = b.x < b.y ? vec2( sign( c.x ), 0.0 ) : vec2( 0.0, sign( c.y ) );

  vec4 macro = texture2D( uNoise, p * 0.031 );
  vec4 mid = texture2D( uNoise, p * 0.17 + h1 );
  vec4 fine = texture2D( uNoise, p * 0.83 );
  float streak = texture2D( uNoise, ( h2 > 0.5 ? p.yx : p ) * vec2( 0.13, 0.42 ) + id * 0.37 ).a;

  dNormal = vec3( 0.0, 1.0, 0.0 );
  float detail = 1.0 - smoothstep( 0.02, 0.055, px );
  dAlbedo = vec3( 0.043, 0.0465, 0.053 ) * mix( 0.72, 1.3, h1 ) * ( 0.72 + 0.56 * mid.r ) * ( 0.88 + 0.24 * streak );
  dRough = 0.65 + ( mid.g - 0.5 ) * 0.2 + ( streak - 0.5 ) * 0.2 + ( h2 - 0.5 ) * 0.12;
  dMetal = 0.32;
  dAo = 1.0;
  // 넓은 판이 미세하게 울어 반사가 일렁이게
  dNormal.xz += ( vec2( mid.r, mid.g ) - 0.5 ) * 0.05 + ( vec2( h1, h2 ) - 0.5 ) * 0.025;

  float seam = stroke( edge, 0.03, px );
  float bevel = smoothstep( 0.07, 0.02, edge ) * ( 1.0 - seam );
  dNormal.xz += g * bevel * 0.5 * detail;

  float small = step( size.x * size.y, 8.1 );
  if ( h3 < 0.13 * small ) {
    // 격자 바닥: 아래로 뚫린 홈
    float along = size.x < size.y ? q.y : q.x;
    float s = along / 0.17;
    float slot = 1.0 - stripes( s, px / 0.17 );
    float inside = smoothstep( 0.16, 0.18, edge );
    dAlbedo *= mix( 1.0, 0.16, slot * inside );
    dAo *= mix( 1.0, 0.35, slot * inside );
    dRough = mix( dRough, 0.8, slot * inside );
    dNormal.xz += ( size.x < size.y ? vec2( 0.0, 1.0 ) : vec2( 1.0, 0.0 ) ) * ( fract( s ) - 0.5 ) * 0.5 * inside * detail;
  } else if ( h3 < 0.36 ) {
    // 미끄럼 방지 무늬판
    vec2 t = p * 8.0;
    vec2 ti = floor( t );
    vec2 tf = fract( t ) - 0.5;
    float o = mod( ti.x + ti.y, 2.0 ) * 2.0 - 1.0;
    vec2 r = vec2( tf.x + o * tf.y, tf.y - o * tf.x ) * 0.7071;
    float dd = length( r * vec2( 1.0, 3.3 ) );
    float bump = smoothstep( 0.46, 0.2, dd ) * smoothstep( 0.1, 0.13, edge );
    float slope = smoothstep( 0.5, 0.34, dd ) * smoothstep( 0.16, 0.32, dd ) * smoothstep( 0.1, 0.13, edge );
    vec2 gr = normalize( r * vec2( 1.0, 10.0 ) + 1e-4 );
    dNormal.xz += vec2( gr.x - o * gr.y, gr.y + o * gr.x ) * 0.7071 * slope * 0.55 * detail;
    dAlbedo *= 1.0 + bump * 0.55 * detail + 0.12;
    dRough -= bump * 0.14 * detail;
  } else if ( h3 < 0.44 ) {
    // 점검구
    vec2 k = abs( c ) - ( size * 0.5 - 0.42 );
    float sd = length( max( k, 0.0 ) ) + min( max( k.x, k.y ), 0.0 ) - 0.1;
    float groove = stroke( sd, 0.035, px );
    dAlbedo *= mix( 1.0, 0.25, groove ) * ( sd < 0.0 ? 1.18 : 1.0 );
    dAo *= mix( 1.0, 0.5, groove );
  }

  // 볼트
  vec2 bb = b - 0.17;
  float bd = length( bb );
  float bolt = smoothstep( 0.040 + px * 0.5, 0.040 - px * 0.5, bd ) * step( 0.2, h2 );
  float ringed = stroke( bd - 0.052, 0.02, px ) * step( 0.2, h2 );
  dAlbedo = mix( dAlbedo, vec3( 0.15, 0.155, 0.165 ), bolt * 0.8 ) * ( 1.0 - ringed * 0.6 );
  dRough = mix( dRough, 0.4, bolt );
  dMetal = mix( dMetal, 0.8, bolt );
  dNormal.xz += - sign( c ) * bb / 0.04 * 0.5 * bolt * detail;

  // 얼룩: 기름기는 매끈하게, 먼지는 거칠게
  float stain = smoothstep( 0.56, 0.86, texture2D( uNoise, p * 0.057 + 0.31 ).g * 0.7 + mid.b * 0.3 );
  dAlbedo *= mix( 1.0, 0.72, stain );
  dRough = mix( dRough, 0.5, stain * 0.7 );

  // 도색
  float r = length( p );
  float ang = atan( p.y, p.x );
  vec2 ap = abs( p );
  float axis = min( ap.x, ap.y );
  float run = max( ap.x, ap.y );
  vec3 white = vec3( 0.26, 0.27, 0.26 );
  vec3 ochre = vec3( 0.29, 0.19, 0.04 );
  vec3 ink = vec3( 0.018, 0.018, 0.020 );
  vec3 paintCol = white;
  float paintK = 0.0;
  {
    float band = stroke( r - 3.72, 0.52, px );
    float s = ang * 30.0 / 6.28318 + ( r - 3.5 ) * 1.0;
    paintCol = mix( paintCol, mix( ink, ochre, stripes( s, px * 30.0 / 23.0 ) ), band );
    paintK = max( paintK, band );
    float thin = stroke( r - 4.16, 0.07, px );
    paintK = max( paintK, thin );
    // 문으로 이어지는 통로선
    float lane = stroke( axis - 3.0, 0.09, px ) * step( 5.2, run ) * step( run, 19.1 );
    paintK = max( paintK, lane * 0.9 );
    // 통로 화살표(반응로 쪽을 가리킴)
    float ch = run + axis * 0.62;
    float chev = stripes( ch * 0.62, px * 0.75 ) * step( 13.2, run ) * step( run, 17.6 ) * step( axis, 1.5 ) * smoothstep( 0.24, 0.28, axis );
    paintCol = mix( paintCol, ochre, chev );
    paintK = max( paintK, chev * 0.85 );
    // 갑판 끝 경고띠
    float rim = 20.0 - run;
    float hz = stroke( rim - 0.78, 0.42, px );
    paintCol = mix( paintCol, mix( ink, ochre * 0.85, stripes( ( p.x + p.y ) * 1.05, px * 1.5 ) ), hz );
    paintK = max( paintK, hz );
  }
  float chips = smoothstep( 0.30, 0.52, fine.g * 0.55 + mid.r * 0.55 );
  float wear = smoothstep( 0.66, 0.98, smoothstep( 0.13, 0.0, edge ) * 0.42 + mid.g * 0.42 + fine.r * 0.34 );
  paintK *= chips * ( 1.0 - seam ) * ( 1.0 - wear * 0.85 ) * 0.86;
  dAlbedo = mix( dAlbedo, paintCol * ( 0.7 + 0.5 * mid.r ), paintK );
  dRough = mix( dRough, 0.62, paintK );
  dMetal = mix( dMetal, 0.0, paintK );

  // 모서리 벗겨짐: 맨 금속이 드러나 빛을 받습니다.
  dAlbedo = mix( dAlbedo, vec3( 0.16, 0.168, 0.18 ), wear * 0.55 );
  dMetal = mix( dMetal, 0.7, wear );
  dRough = mix( dRough, 0.5, wear * 0.8 );

  dAlbedo *= mix( 1.0, 0.10, seam );
  dAo *= 1.0 - seam * 0.6;
  dAlbedo *= 0.82 + 0.36 * macro.r;

  // 반응로에서 문으로 뻗는 전력선
  float on = smoothstep( 4.35, 4.5, r ) * smoothstep( 19.3, 19.1, run );
  float trough = stroke( axis, 0.26, px ) * on;
  float core = stroke( axis, 0.07, px ) * on;
  dAlbedo *= mix( 1.0, 0.22, trough );
  dRough = mix( dRough, 0.4, trough );
  float flow = pow( 0.5 + 0.5 * sin( r * 0.95 - uTime * 3.4 ), 10.0 );
  dEmit = vec3( 0.035, 0.19, 0.95 ) * core * ( 0.32 + 1.7 * flow ) * uReactor;
  float spill = exp( - axis * 3.2 ) * on;
  dEmit += dAlbedo * vec3( 0.06, 0.28, 1.0 ) * spill * ( 0.35 + 1.5 * flow );

  dAo *= bakeVis.a;
  dEmit += dAlbedo * vec3( 1.0, 0.075, 0.035 ) * bakeVis.b * 1.9;
  dAlbedo *= mix( 0.42, 1.0, bakeVis.a );
  dRough = clamp( dRough, 0.42, 0.92 );
  dNormal = normalize( dNormal );
}`;

export function createDeck() {
  const material = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vDeck;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvDeck = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${DECK_GLSL}`)
      .replace('#include <map_fragment>', 'deckSurface( vDeck );\ndiffuseColor.rgb = dAlbedo;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = dRough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = dMetal;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize( ( viewMatrix * vec4( dNormal, 0.0 ) ).xyz );')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += dEmit;')
      .replace('#include <lights_fragment_begin>', lightsChunk(true))
      .replace(
        '#include <aomap_fragment>',
        // 반사는 줄여 둡니다. 바닥이 번들거리면 탄이 묻힙니다.
        'reflectedLight.indirectDiffuse *= dAo;\nreflectedLight.indirectSpecular *= dAo * dAo * 0.55;\nreflectedLight.directSpecular *= mix( 0.3, 0.8, dAo );',
      );
  };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(A.half * 2, A.half * 2).rotateX(-Math.PI / 2), material);
  mesh.receiveShadow = true;
  mesh.name = 'deck';
  return mesh;
}
