// 탄 · 바닥에 비친 빛 · 저격 조준선 · 보스 위험 구역.
// 색 규칙: 내 탄 = 시안 #3ee6ff, 적 탄 = 주황 #ff7a1a(어두운 테두리 포함), 예고 = 붉은색. 다른 곳에는 주황을 쓰지 않습니다.

import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { BULLET } from '../sim/bullets.js';
import { TYPE } from '../sim/enemies.js';
import { shared } from './materials.js';

const Y = CONFIG.weapon.muzzleHeight;

/** 색은 src.rgb를 그대로 더하고, 알파만큼 뒤를 가립니다(0이면 순수 가산). */
export const premultiplied = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
};

export function quadGeometry(capacity, attributes) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.instanceCount = 0;
  const out = {};
  for (const [name, size] of Object.entries(attributes)) {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(capacity * size), size);
    a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute(name, a);
    out[name] = a;
  }
  return [g, out];
}

/** 이번 프레임에 쓴 앞부분만 GPU로 올립니다. */
export function upload(attribute, count) {
  attribute.clearUpdateRanges();
  if (count > 0) {
    attribute.addUpdateRange(0, count * attribute.itemSize);
    attribute.needsUpdate = true;
  }
}

const COLORS = /* glsl */ `
  const vec3 CYAN = vec3( 0.048, 0.791, 1.0 );    // #3ee6ff
  const vec3 ORANGE = vec3( 1.0, 0.195, 0.0103 ); // #ff7a1a
  const vec3 RED = vec3( 1.0, 0.045, 0.02 );
`;

export class Projectiles {
  constructor(scene) {
    this.capacity = CONFIG.pools.bullets;
    this.createBullets(scene);
    this.createGlow(scene);
    this.createBeams(scene);
    this.createZone(scene);
  }

  createBullets(scene) {
    const [g, a] = quadGeometry(this.capacity, { iA: 4, iB: 3 });
    this.a = a;
    this.geo = g;
    this.mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        ...premultiplied,
        side: THREE.DoubleSide,
        uniforms: { uTime: shared.uTime },
        vertexShader: /* glsl */ `
          attribute vec4 iA; // x, z, 방향
          attribute vec3 iB; // 종류, 나이, 위상
          varying vec2 vQ; varying float vKind; varying float vPhase;
          void main() {
            vec3 c = vec3( iA.x, ${Y.toFixed(3)}, iA.y );
            vec3 d = vec3( iA.z, 0.0, iA.w );
            vec3 v = normalize( cameraPosition - c );
            vec3 p;
            vQ = position.xy;
            vKind = iB.x;
            vPhase = iB.z;
            if ( iB.x < 0.5 ) {
              // 내 탄: 머리는 둥글고 꼬리는 길게 늘어진 궤적
              float len = min( 1.55, 0.25 + iB.y * ${CONFIG.weapon.bulletSpeed.toFixed(1)} );
              vec3 s = normalize( cross( d, v ) );
              p = c + d * mix( - len, 0.26, position.y * 0.5 + 0.5 ) + s * position.x * 0.17;
            } else if ( iB.x < 1.5 ) {
              // 보스 탄막: 둥근 구슬
              vec3 r = vec3( viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0] );
              vec3 u = vec3( viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1] );
              float s = 0.40 * min( 1.0, 0.35 + iB.y * 7.0 );
              p = c + ( r * position.x + u * position.y ) * s;
            } else {
              // 저격탄: 굵고 짧은 창
              float len = min( 1.25, 0.2 + iB.y * ${CONFIG.enemies.sniper.bulletSpeed.toFixed(1)} );
              vec3 s = normalize( cross( d, v ) );
              p = c + d * mix( - len, 0.36, position.y * 0.5 + 0.5 ) + s * position.x * 0.25;
            }
            gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 );
          }`,
        fragmentShader: /* glsl */ `
          ${COLORS}
          uniform float uTime;
          varying vec2 vQ; varying float vKind; varying float vPhase;
          void main() {
            vec3 col; float a;
            if ( vKind < 0.5 ) {
              float t = vQ.y * 0.5 + 0.5;
              float head = 1.0 - smoothstep( 0.86, 1.0, t );
              float w = abs( vQ.x ) / mix( 0.25, 1.0, smoothstep( 0.0, 0.85, t ) );
              float body = exp( - w * w * 5.0 ) * t * t * head;
              float core = smoothstep( 0.42, 0.10, w ) * smoothstep( 0.35, 0.92, t ) * head;
              col = CYAN * body * 1.5 + vec3( 0.42, 0.80, 0.85 ) * core * 1.1;
              a = clamp( body * 0.5 + core * 0.6, 0.0, 1.0 );
            } else if ( vKind < 1.5 ) {
              float r = length( vQ );
              if ( r > 1.0 ) discard;
              float body = smoothstep( 0.76, 0.68, r );
              float pulse = 0.5 + 0.5 * sin( uTime * 16.0 + vPhase * 6.28 );
              col = ORANGE * body * ( 1.25 + 0.3 * pulse );
              col += vec3( 1.0, 0.70, 0.36 ) * smoothstep( 0.46, 0.12, r ) * 1.5;
              a = max( body, smoothstep( 1.0, 0.86, r ) * 0.82 ); // 어두운 테두리: 밝은 바닥 위에서도 읽힘
            } else {
              float t = vQ.y * 0.5 + 0.5;
              float w = abs( vQ.x ) / mix( 0.2, 1.0, smoothstep( 0.0, 0.8, t ) );
              float cap = 1.0 - smoothstep( 0.88, 1.0, t );
              float body = smoothstep( 0.62, 0.42, w ) * smoothstep( 0.0, 0.7, t ) * cap;
              float line = smoothstep( 1.0, 0.8, w ) * smoothstep( 0.25, 0.8, t ) * cap;
              col = ORANGE * body * 1.6 + vec3( 1.0, 0.72, 0.4 ) * smoothstep( 0.3, 0.05, w ) * smoothstep( 0.45, 0.95, t ) * cap * 1.7;
              a = max( body, line * 0.75 );
            }
            gl_FragColor = vec4( col, a );
          }`,
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 12;
    scene.add(this.mesh);
  }

  /** 탄 · 드론 · 로봇 · 보스가 바닥에 드리우는 빛 */
  createGlow(scene) {
    this.glowMax = this.capacity + CONFIG.enemies.poolSize + 8;
    const [g, a] = quadGeometry(this.glowMax, { iPos: 3, iCol: 3 });
    this.glowGeo = g;
    this.glow = a;
    this.glowMesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          attribute vec3 iPos; attribute vec3 iCol;
          varying vec2 vQ; varying vec3 vC;
          void main() {
            vQ = position.xy; vC = iCol;
            vec3 p = vec3( iPos.x + position.x * iPos.z, 0.03, iPos.y + position.y * iPos.z );
            gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 );
          }`,
        fragmentShader: /* glsl */ `
          varying vec2 vQ; varying vec3 vC;
          void main() {
            float r = dot( vQ, vQ );
            if ( r > 1.0 ) discard;
            float k = 1.0 - r;
            gl_FragColor = vec4( vC * k * k * k, 1.0 );
          }`,
      }),
    );
    this.glowMesh.frustumCulled = false;
    this.glowMesh.renderOrder = 2;
    scene.add(this.glowMesh);
  }

  /** 저격 예고: 1.2초 동안의 붉은 조준선 */
  createBeams(scene) {
    const [g, a] = quadGeometry(16, { iA: 4, iB: 2 });
    this.beamGeo = g;
    this.beam = a;
    this.beamMesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        ...premultiplied,
        side: THREE.DoubleSide,
        uniforms: { uTime: shared.uTime },
        vertexShader: /* glsl */ `
          attribute vec4 iA; // 시작 x,z / 끝 x,z
          attribute vec2 iB; // 예고 진행도, 고정 여부
          varying vec2 vQ; varying float vLen; varying vec2 vB;
          void main() {
            vec3 a = vec3( iA.x, ${Y.toFixed(3)}, iA.y );
            vec3 b = vec3( iA.z, ${Y.toFixed(3)}, iA.w );
            float t = position.y * 0.5 + 0.5;
            vec3 c = mix( a, b, t );
            vec3 d = normalize( b - a );
            vec3 s = normalize( cross( d, normalize( cameraPosition - c ) ) );
            float w = mix( 0.11, 0.17, iB.x ) + iB.y * 0.08;
            vQ = vec2( position.x, t );
            vLen = length( b - a );
            vB = iB;
            gl_Position = projectionMatrix * viewMatrix * vec4( c + s * position.x * w, 1.0 );
          }`,
        fragmentShader: /* glsl */ `
          ${COLORS}
          uniform float uTime;
          varying vec2 vQ; varying float vLen; varying vec2 vB;
          void main() {
            float w = abs( vQ.x );
            float m = vQ.y * vLen;
            float k = vB.x;
            // 추적 중에는 가는 선 위로 빛 조각이 흘러가고, 고정되면 굵고 하얗게 번쩍입니다.
            float line = 1.0 - smoothstep( 0.06, mix( 0.20, 0.34, k ) + vB.y * 0.12, w );
            float halo = exp( - w * w * 4.0 );
            float flow = 0.65 + 0.35 * sin( m * 5.0 - uTime * 22.0 );
            float strobe = 0.72 + 0.28 * sin( uTime * 75.0 );
            vec3 col = RED * ( line * ( 0.75 + 1.1 * k ) * mix( flow, 1.0, vB.y ) + halo * ( 0.10 + 0.28 * k ) );
            float hot = 1.0 - smoothstep( 0.05, 0.16, w );
            col += vB.y * strobe * ( vec3( 1.0, 0.5, 0.4 ) * hot * 1.6 + RED * ( line * 0.7 + halo * 0.45 ) );
            float tail = 0.65 + 0.35 * ( 1.0 - smoothstep( vLen - 1.6, vLen, m ) );
            float fade = smoothstep( 0.0, 0.25, m ) * mix( tail, 1.0, vB.y );
            gl_FragColor = vec4( col * fade, line * 0.45 * fade );
          }`,
      }),
    );
    this.beamMesh.frustumCulled = false;
    this.beamMesh.renderOrder = 11;
    scene.add(this.beamMesh);
  }

  /** 보스 위험 구역(바닥 표시): 돌진 통로 / 탄막 눈금 / 소환 지점 */
  createZone(scene) {
    this.zone = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        ...premultiplied,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
        uniforms: {
          uTime: shared.uTime,
          uMode: { value: 0 }, // 0 돌진 통로, 1 탄막, 2 소환
          uSize: { value: new THREE.Vector2(1, 1) },
          uK: { value: 0 },
          uLock: { value: 0 },
          uCount: { value: 18 },
          uYaw: { value: 0 },
        },
        vertexShader: /* glsl */ `
          uniform vec2 uSize; varying vec2 vP;
          void main() {
            vP = position.xz * uSize;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
          }`,
        fragmentShader: /* glsl */ `
          ${COLORS}
          uniform float uTime; uniform float uMode; uniform vec2 uSize; uniform float uK; uniform float uLock; uniform float uCount; uniform float uYaw;
          varying vec2 vP;
          const float TAU = 6.28318;
          float aa( float d ) { return clamp( 0.5 - d / max( fwidth( d ), 1e-4 ), 0.0, 1.0 ); }
          void main() {
            float k = uK; float a = 0.0; vec3 col = vec3( 0.0 );
            if ( uMode < 0.5 ) {
              float halfW = uSize.x * 0.5;
              float m = vP.y + uSize.y * 0.5; // 보스에서 떨어진 거리
              float side = abs( vP.x );
              float border = aa( abs( side - halfW + 0.09 ) - 0.06 );
              float chev = fract( ( m - side * 0.75 ) * 0.55 - uTime * ( 1.2 + 2.4 * k ) );
              float arrow = smoothstep( 0.46, 0.5, chev ) * ( 1.0 - smoothstep( 0.94, 1.0, chev ) );
              float filled = aa( m - uSize.y * smoothstep( 0.0, 1.0, k * 1.25 ) );
              float base = 0.10 + 0.20 * filled + 0.24 * arrow * ( 0.35 + 0.65 * filled );
              base *= 1.0 - 0.55 * side / halfW;
              float strobe = 0.6 + 0.4 * sin( uTime * 60.0 );
              float v = base + border * ( 0.55 + 0.6 * k ) + uLock * 0.35 * strobe;
              v *= smoothstep( 0.0, 1.2, m );
              col = RED * v * 1.15 + uLock * strobe * vec3( 0.5, 0.2, 0.16 ) * ( border + 0.25 * arrow );
              a = clamp( v * 0.42, 0.0, 0.7 );
            } else if ( uMode < 1.5 ) {
              // 탄이 나갈 방향마다 눈금이 하나씩 켜집니다.
              float r = length( vP );
              float s = ( atan( vP.x, vP.y ) / TAU + 0.5 ) * uCount;
              float cell = abs( fract( s ) - 0.5 );
              float on = step( floor( s ) / uCount, k * 1.08 );
              float len = 0.7 + 0.8 * k;
              float tick = aa( cell * r * TAU / uCount - 0.085 ) * aa( 2.45 - r ) * aa( r - 2.45 - len );
              float ring = aa( abs( r - 2.3 ) - 0.035 );
              float d = ( r - mix( 5.2, 2.3, fract( uTime * 1.6 ) ) ) * 2.4;
              float wave = exp( - d * d ) * ( 1.0 - smoothstep( 3.2, 5.4, r ) ) * step( 2.3, r );
              col = RED * ( tick * on * 1.6 + tick * 0.16 + ring * ( 0.4 + 0.8 * k ) + wave * 0.32 * k );
              a = clamp( ( tick * on + ring ) * 0.5, 0.0, 0.7 );
            } else {
              float s = ( atan( vP.x, vP.y ) - uYaw ) / TAU * uCount;
              float ai = ( floor( s ) + 0.5 ) / uCount * TAU + uYaw;
              vec2 c = vP - vec2( sin( ai ), cos( ai ) ) * 2.7;
              float d = length( c );
              float rad = mix( 1.0, 0.62, k );
              float ring = aa( abs( d - rad ) - 0.045 );
              float mark = aa( abs( abs( c.x ) - abs( c.y ) ) - 0.04 ) * aa( d - 0.34 );
              float fill = aa( d - rad ) * ( 0.12 + 0.3 * k * ( 0.6 + 0.4 * sin( uTime * 30.0 ) ) );
              col = RED * ( ring * ( 0.7 + 1.2 * k ) + mark * 0.9 + fill );
              a = clamp( ring * 0.6 + fill * 0.5, 0.0, 0.7 );
            }
            gl_FragColor = vec4( col, a );
          }`,
      }),
    );
    this.zone.position.y = 0.04;
    this.zone.visible = false;
    this.zone.renderOrder = 3;
    this.zone.frustumCulled = false;
    scene.add(this.zone);
  }

  pushGlow(x, z, r, cr, cg, cb) {
    const g = this.glowN;
    if (g >= this.glowMax) return;
    this.glow.iPos.setXYZ(g, x, z, r);
    this.glow.iCol.setXYZ(g, cr, cg, cb);
    this.glowN++;
  }

  update(world) {
    const b = world.bullets;
    const { iA, iB } = this.a;
    this.glowN = 0;
    const n = Math.min(b.n, this.capacity);
    for (let i = 0; i < n; i++) {
      const v = Math.hypot(b.vx[i], b.vz[i]) || 1;
      iA.setXYZW(i, b.x[i], b.z[i], b.vx[i] / v, b.vz[i] / v);
      iB.setXYZ(i, b.kind[i], b.age[i], (i * 0.618) % 1);
      if (b.kind[i] === BULLET.PLAYER) this.pushGlow(b.x[i], b.z[i], 1.15, 0.006, 0.1, 0.13);
      else this.pushGlow(b.x[i], b.z[i], 1.05, 0.2, 0.04, 0.004);
    }
    this.geo.instanceCount = n;
    this.mesh.visible = n > 0;
    upload(iA, n);
    upload(iB, n);

    let q = 0;
    const S = CONFIG.enemies.sniper;
    for (const e of world.enemies.list) {
      if (e.type === TYPE.SPLITTER) this.pushGlow(e.x, e.z, 1.7, 0.2, 0.018, 0.16);
      else if (e.type === TYPE.MINI) this.pushGlow(e.x, e.z, 0.9, 0.2, 0.016, 0.01);
      else this.pushGlow(e.x, e.z, 1.25, 0.2, 0.016, 0.01);
      if (e.state === 'aim' && q < 16) {
        const end = Math.max(e.aimEnd, 1.2);
        this.beam.iA.setXYZW(q, e.x + e.aimX, e.z + e.aimZ, e.x + e.aimX * end, e.z + e.aimZ * end);
        this.beam.iB.setXY(q, Math.min(1, e.t / S.telegraph), e.t > S.telegraph - S.lockTime ? 1 : 0);
        q++;
      }
    }
    this.beamGeo.instanceCount = q;
    this.beamMesh.visible = q > 0;
    upload(this.beam.iA, q);
    upload(this.beam.iB, q);

    const p = world.player;
    if (p.alive) this.pushGlow(p.x, p.z, 1.5, 0.012, 0.075, 0.09);
    const boss = world.boss;
    if (boss.active) this.pushGlow(boss.x, boss.z, 4.6, 0.3 + 0.25 * boss.charge, 0.024, 0.016 + 0.05 * boss.phase);
    this.glowGeo.instanceCount = this.glowN;
    this.glowMesh.visible = this.glowN > 0;
    upload(this.glow.iPos, this.glowN);
    upload(this.glow.iCol, this.glowN);

    this.updateZone(boss);
  }

  updateZone(boss) {
    const z = this.zone;
    const u = z.material.uniforms;
    z.visible = false;
    if (!boss.active) return;
    if (boss.lane.active) {
      const L = boss.lane;
      const len = L.len + boss.r;
      z.visible = true;
      u.uMode.value = 0;
      u.uK.value = boss.state === 'charge' ? 1 : L.k;
      u.uLock.value = L.locked ? 1 : 0;
      u.uSize.value.set(boss.r * 2, len);
      z.position.set(L.x + (L.dx * len) / 2, 0.04, L.z + (L.dz * len) / 2);
      z.rotation.y = Math.atan2(L.dx, L.dz);
      z.scale.set(boss.r * 2, 1, len);
    } else if (boss.state === 'barrageTell' || boss.state === 'summonTell') {
      const summon = boss.state === 'summonTell';
      z.visible = true;
      u.uMode.value = summon ? 2 : 1;
      u.uK.value = boss.charge;
      u.uLock.value = 0;
      u.uCount.value = summon ? CONFIG.boss.summon.count[boss.phase] : CONFIG.boss.barrage.count[boss.phase];
      u.uYaw.value = boss.yaw;
      u.uSize.value.set(12, 12);
      z.position.set(boss.x, 0.04, boss.z);
      z.rotation.y = 0;
      z.scale.set(12, 1, 12);
    }
  }
}
